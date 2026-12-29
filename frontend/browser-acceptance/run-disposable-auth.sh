#!/usr/bin/env bash
set -euo pipefail
umask 077

backend='/mnt/d/AI Driven/CodeVerdict-Backend-Integration'
frontend='/mnt/d/AI Driven/CodeVerdict-Complete/frontend'
runner=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
target=9f4449cc55992f94b627bf6b14e24a94bd56fa29
browser_image=${CV_AUTH_BROWSER_IMAGE:-}
if [[ ! "$browser_image" =~ ^codeverdict-auth-browser:[a-z0-9]+$ && "$browser_image" != mcr.microsoft.com/playwright:v1.66.1-noble ]]; then
  echo 'BLOCKED: provide the verified Playwright browser image.' >&2
  exit 1
fi
if [[ "$(git -C "$backend" rev-parse HEAD)" != "$target" || ! -f "$frontend/dist/index.html" ]]; then
  echo 'BLOCKED: wrong backend revision or frontend build missing.' >&2
  exit 1
fi
work=$(mktemp -d /tmp/cvauth.XXXXXXXXXXXX)
project="cvauth$(basename "$work" | cut -d. -f2 | tr '[:upper:]' '[:lower:]')"
[[ "$project" =~ ^cvauth[a-z0-9]{12}$ ]]
docker_local() { docker --host unix:///var/run/docker.sock "$@"; }
image="codeverdict-auth-backend:$project"
compose_ready=false
built=false
fixture_started=false
dc() {
  env -i PATH="$PATH" HOME="$HOME" docker --host unix:///var/run/docker.sock compose \
    --project-directory "$work/src" --env-file "$work/acceptance.env" -p "$project" \
    -f "$work/src/compose.yaml" -f "$work/src/infra/backend.yaml" -f "$work/overlay.yaml" "$@"
}
cleanup() {
  local status=$?
  trap - EXIT
  if [[ "$compose_ready" == true && "$fixture_started" == true ]]; then
    if dc down --timeout 10 >"$work/cleanup.log" 2>&1; then
      if [[ -z "$(docker_local ps -aq --filter "label=com.docker.compose.project=$project")" &&
            -z "$(docker_local network ls -q --filter "label=com.docker.compose.project=$project")" &&
            -z "$(docker_local volume ls -q --filter "label=com.docker.compose.project=$project")" ]]; then
        echo "Cleaned disposable project $project."
      else
        echo "BLOCKED: disposable project $project still has resources; retained private workspace." >&2
        return 1
      fi
    else
      echo "BLOCKED: cleanup of $project failed; retained private workspace." >&2
      return 1
    fi
  fi
  if [[ "$built" == true && "$(docker_local image inspect --format '{{index .Config.Labels "cv.acceptance.project"}}' "$image")" == "$project" ]]; then
    docker_local image rm "$image" >/dev/null || status=1
  fi
  [[ "$work" == /tmp/cvauth.* && -d "$work" && ! -L "$work" ]]
  rm -rf -- "$work"
  return "$status"
}
trap cleanup EXIT
echo "Disposable project: $project"
label="label=com.docker.compose.project=$project"
[[ -z "$(docker_local ps -aq --filter "$label")" ]]
[[ -z "$(docker_local network ls -q --filter "$label")" ]]
[[ -z "$(docker_local volume ls -q --filter "$label")" ]]
for port in 5174 3001 8026; do
  if ss -H -ltn "sport = :$port" | grep -q .; then echo "BLOCKED: port $port is already in use."; exit 1; fi
done
echo 'Verifying browser HTTPS in a network-isolated container before fixture setup.'
docker_local run --rm --pull never --network none --read-only --user pwuser \
  --cap-drop ALL --security-opt no-new-privileges --tmpfs /tmp:exec,mode=1777 \
  -e HOME=/tmp --mount "type=bind,src=$runner,dst=/acceptance,readonly" \
  "$browser_image" node /acceptance/linux-trust-probe.mjs
mkdir "$work/src"
git -C "$backend" archive "$target" .env.example backend infra compose.yaml | tar -x -C "$work/src"

echo "Building only disposable backend image from $target"
if ! docker_local build --target tools --label "cv.acceptance.project=$project" \
    --label "org.opencontainers.image.revision=$target" -t "$image" \
    -f "$work/src/backend/Dockerfile" "$work/src" >"$work/build.log" 2>&1; then
  echo 'BLOCKED: pinned backend image build failed.'
  grep -oE 'ENOSPC|ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT|no space left on device|manifest unknown|certificate signed by unknown authority|failed to solve' "$work/build.log" | sort -u || true
  exit 1
fi
built=true
[[ "$(docker_local image inspect --format '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$image")" == "$target" ]]
docker_local run --rm -i --pull never --network none --read-only --user node \
  --cap-drop ALL --security-opt no-new-privileges "$image" node --input-type=module \
  < "$work/src/infra/delivery-env.mjs" > "$work/acceptance.env"
cat > "$work/overlay.yaml" <<EOF
services:
  db:
    volumes: !reset []
    tmpfs: ["/var/lib/postgresql/data"]
  mailpit:
    tmpfs: ["/tmp"]
  api:
    image: "$image"
    command: ["node", "dist/server.js"]
    environment:
      AUTH_ORIGIN: https://localhost:5174
  background:
    image: "$image"
    environment:
      AI_ENDPOINT: ""
      AI_MODEL: ""
      AI_KEY: ""
      AI_APPROVED_SHA256: ""
      QUEUE_URL: ""
  gateway:
    image: "$image"
    networks: [development, loopback, browser_only]
    ports: !override ["127.0.0.1:3001:3000", "127.0.0.1:8026:8025"]
  migrate:
    image: "$image"
  seed:
    image: "$image"
  browser:
    image: "$browser_image"
    user: pwuser
    networks: [browser_only]
    read_only: true
    tmpfs: ["/tmp:exec,mode=1777"]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    shm_size: 256m
    volumes:
      - "$runner:/acceptance:ro"
      - "$frontend/dist:/frontend:ro"
    environment:
      HOME: /tmp
      CV_AUTH_PROJECT: "$project"
      CV_ACCEPT_ADMIN_PASSWORD: \${ADMIN_PASSWORD:?fixture credential required}
    command: ["node", "/acceptance/linux-trust-probe.mjs", "--accept"]
networks:
  browser_only:
    internal: true
volumes:
  postgres_data: !reset null
EOF
dc config --quiet
[[ -z "$(dc config --volumes)" ]]
compose_ready=true
fixture_started=true
dc up -d --no-build --pull never --wait db
db=$(dc ps -q db)
[[ -n "$db" ]]
[[ "$(docker_local inspect --format '{{index .Config.Labels "com.docker.compose.project"}} {{index .Config.Labels "com.docker.compose.service"}}' "$db")" == "$project db" ]]
[[ "$(docker_local inspect --format '{{range .Mounts}}{{if eq .Destination "/var/lib/postgresql/data"}}{{.Type}}{{end}}{{end}}' "$db")" == tmpfs ]]
[[ -z "$(docker_local port "$db")" ]]
[[ "$(dc exec -T db psql -XAt -U codeverdict -d codeverdict -c 'SELECT current_database()')" == codeverdict ]]
echo 'Verified database identity, tmpfs storage, and absence of a host database port.'
job() {
  if ! dc --profile tools run --rm -T --no-deps --pull never "$1" >"$work/$1.log" 2>&1; then
    echo "BLOCKED: disposable job $1 returned nonzero." >&2
    exit 1
  fi
}
job db-provision
job migrate
job db-provision
job seed
dc up -d --no-build --pull never --wait api background mailpit gateway
gateway=$(dc ps -q gateway)
for service in api background mailpit gateway; do
  cid=$(dc ps -q "$service")
  [[ "$(docker_local inspect --format '{{index .Config.Labels "com.docker.compose.project"}} {{index .Config.Labels "com.docker.compose.service"}}' "$cid")" == "$project $service" ]]
done
[[ "$(docker_local port "$gateway" 3000/tcp)" == 127.0.0.1:3001 ]]
[[ "$(docker_local port "$gateway" 8025/tcp)" == 127.0.0.1:8026 ]]
[[ "$(docker_local network inspect --format '{{.Internal}} {{index .Labels "com.docker.compose.project"}}' "${project}_browser_only")" == "true $project" ]]
curl --noproxy '*' -fsS http://127.0.0.1:3001/api/v1/health | grep -q '"runner":"disabled"'
curl --noproxy '*' -fsS http://127.0.0.1:8026/api/v1/messages >/dev/null
echo 'Verified isolated gateway, mail catcher, and internal-only browser network.'
dc run --rm -T --no-deps --pull never browser
