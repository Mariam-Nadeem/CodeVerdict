#!/usr/bin/env bash
# All state belongs to this invocation. Never use a developer's environment file.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
unset POSTGRES_USER POSTGRES_DB POSTGRES_PASSWORD POSTGRES_MIGRATION_USER POSTGRES_MIGRATION_PASSWORD POSTGRES_APP_USER POSTGRES_APP_PASSWORD
unset TEST_POSTGRES_USER TEST_POSTGRES_PASSWORD TEST_POSTGRES_MIGRATION_USER TEST_POSTGRES_MIGRATION_PASSWORD TEST_POSTGRES_APP_USER TEST_POSTGRES_APP_PASSWORD
unset CASE_KEY MAIL_KEY ADMIN_PASSWORD AUTH_MAC_KEY DEMO_OPENS DEMO_CLOSES DEMO_CODE DEMO_TEACHER_{1..2} DEMO_STUDENT_{1..10}
export CV_DOCKER_SOCKET_GID
CV_DOCKER_SOCKET_GID=$(stat -Lc '%g' /var/run/docker.sock)
export CV_TOOLS_TAG=delivery
work=$(mktemp -d /tmp/cvshowXXXXXXXXXX)
project=$(basename "$work" | tr '[:upper:]' '[:lower:]')
export CV_SANDBOX_SCOPE="$project"
export CV_TLS_DIR="$work/tls"
mkdir "$CV_TLS_DIR"
demo_compose(){
  docker compose --env-file "$work/env" -p "$project" -f compose.yaml -f infra/verify.yaml -f infra/queue.yaml -f infra/runner.yaml -f infra/demo-stack.yaml --profile '*' "$@"
}
cleanup_demo(){
  if [[ -s "$work/env" ]]; then demo_compose down; fi
  for file in "$work/env" "$CV_TLS_DIR/cert.pem" "$CV_TLS_DIR/key.pem"; do
    if [[ -f "$file" ]]; then unlink "$file"; fi
  done
  rmdir "$CV_TLS_DIR" "$work"
}
trap cleanup_demo EXIT
docker run --rm --pull never --network none --read-only --user "$(id -u):$(id -g)" --cap-drop ALL --security-opt no-new-privileges \
  --mount "type=bind,src=$CV_TLS_DIR,dst=/tls" codeverdict-tools:delivery \
  openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=localhost' \
  -addext 'subjectAltName=DNS:localhost' -keyout /tls/key.pem -out /tls/cert.pem 2>/dev/null
docker run --rm -i --pull never --network none --read-only --user node --cap-drop ALL --security-opt no-new-privileges codeverdict-tools:delivery node --input-type=module < infra/delivery-env.mjs > "$work/env"
demo_compose up -d --wait db-test redis mailpit
for step in db-test-provision deploy-test seed-test demo-test; do demo_compose run --rm -T "$step"; done
# Wait for a successful build and a fresh DB before exposing the loopback interface.
demo_compose up -d --wait runner api web
sed -n 's/^MAIL_KEY=//p' "$work/env" | demo_compose exec -T runner node --input-type=module -e \
  'import { readFileSync } from "node:fs"; process.env.MAIL_KEY = readFileSync(0, "utf8").trim(); await import("../runner/seed.ts");'
demo_compose up -d --wait background
web=$(demo_compose ps -q web)
if [[ "${CV_SMOKE_ONLY:-}" == yes ]]; then
  runner=$(demo_compose ps -q runner)
  [[ "$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/var/run/docker.sock"}}{{.RW}}{{end}}{{end}}' "$runner")" == false ]]
  for service in api background web db-test redis mailpit; do
    container=$(demo_compose ps -q "$service")
    mounts=$(docker inspect -f '{{range .Mounts}}{{println .Source .Destination}}{{end}}' "$container")
    [[ "$mounts" != *docker.sock* ]]
  done
  echo 'Docker socket mount restricted to the dedicated runner.'
fi
sed -n '/^ADMIN_PASSWORD=/p; /^DEMO_TEACHER_1=/p; /^DEMO_STUDENT_4=/p' "$work/env" |
  docker run --rm -i --pull never --network "container:$web" --read-only --user node --cap-drop ALL --security-opt no-new-privileges \
    --env "CV_SMOKE_ONLY=${CV_SMOKE_ONLY:-}" --env NODE_EXTRA_CA_CERTS=/cert.pem \
    --mount "type=bind,src=$CV_TLS_DIR/cert.pem,dst=/cert.pem,readonly" \
    --mount "type=bind,src=$PWD/infra/check-delivery-api.mjs,dst=/smoke.mjs,readonly" \
    codeverdict-tools:delivery node /smoke.mjs /dev/stdin academic
echo "Synthetic demo ready at https://localhost:5173. Mailpit at http://127.0.0.1:8125. Private temporary credentials in $work/env."
if [[ "${CV_SMOKE_ONLY:-}" != yes ]]; then demo_compose logs --follow runner; fi
