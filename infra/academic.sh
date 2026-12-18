#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
CV_TOOLS_TAG=${CV_TOOLS_TAG:-delivery}
socket_gid=$(stat -Lc '%g' /var/run/docker.sock)
work=$(mktemp -d /tmp/cvacademicXXXXXXXX)
project=$(basename "$work" | tr '[:upper:]' '[:lower:]')
docker run --rm -i --pull never --network none --read-only --user node --cap-drop ALL --security-opt no-new-privileges "codeverdict-tools:$CV_TOOLS_TAG" node --input-type=module < infra/delivery-env.mjs > "$work/env"
academic_compose() {
  env -i PATH="$PATH" HOME="$HOME" CV_TOOLS_TAG="$CV_TOOLS_TAG" CV_DOCKER_SOCKET_GID="$socket_gid" CV_SANDBOX_SCOPE="$project" \
    docker compose --env-file "$work/env" -p "$project" -f compose.yaml -f infra/verify.yaml -f infra/queue.yaml -f infra/runner.yaml -f infra/academic.yaml --profile '*' "$@"
}
cleanup_academic() {
  academic_compose down
  unlink "$work/env"
  rmdir "$work"
}
trap cleanup_academic EXIT
academic_compose up -d --wait db-test redis mailpit
for step in db-test-provision deploy-test seed-test; do academic_compose run --rm -T "$step"; done
academic_compose up -d --wait runner
academic_compose exec -T runner node ../runner/verdicts.ts
academic_compose exec -T runner node ../runner/check.ts
docker run --rm --pull=never --network=none --read-only --user node --cap-drop ALL --security-opt no-new-privileges --tmpfs /tmp "codeverdict-tools:$CV_TOOLS_TAG" node node_modules/vitest/vitest.mjs run tests/access.test.ts tests/ai.test.ts tests/execution.test.ts tests/participation.test.ts --configLoader native --no-cache --maxWorkers=1
academic_compose run --rm -T integration &
journey=$!
if [[ "${CV_RECOVERY:-}" == yes ]]; then
  for ((i=0;i<240;i++)); do
    kill -0 "$journey" || break
    state=$(academic_compose exec -T db-test psql -At -U codeverdict_test -d codeverdict_test -c "SELECT state FROM app.execution_job WHERE kind='reference' LIMIT 1")
    if [[ "$state" == leased ]] && [[ -n "$(docker ps -q --filter "label=codeverdict.academic.project=$project")" ]]; then
      academic_compose kill -s KILL runner
      academic_compose up -d --wait runner
      echo 'Restarted trusted runner after SIGKILL during a reference lease with a running sandbox'
      break
    fi
    sleep 0.25
  done
fi
wait "$journey"
if [[ "${CV_RECOVERY:-}" == yes ]]; then
  recovered=$(academic_compose exec -T db-test psql -At -U codeverdict_test -d codeverdict_test -c "SELECT count(*) FROM app.execution_job WHERE kind='reference' AND fence>1 AND verdict='Accepted'")
  [[ "$recovered" == 1 ]]
  [[ -z "$(docker ps -aq --filter "label=codeverdict.academic.project=$project")" ]]
  echo 'Verified one successful fenced retry after SIGKILL and no remaining project sandboxes'
fi
