#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
export CV_TOOLS_TAG=activation
work=$(mktemp -d /tmp/cvacademicXXXXXXXX)
project=$(basename "$work" | tr '[:upper:]' '[:lower:]')
node infra/delivery-env.mjs > "$work/env"
academic_compose() {
  docker compose --env-file "$work/env" -p "$project" -f compose.yaml -f infra/verify.yaml -f infra/queue.yaml -f infra/academic.yaml --profile '*' "$@"
}
cleanup_academic() {
  if [[ -n "${worker:-}" ]]; then kill "$worker" || true; wait "$worker" || true; fi
  academic_compose down
  unlink "$work/env"
  rmdir "$work"
}
trap cleanup_academic EXIT
academic_compose up -d --wait db-test redis mailpit
for step in db-test-provision deploy-test seed-test; do academic_compose run --rm -T "$step"; done
node backend/scripts/academic-worker.mjs "$work/env" &
worker=$!
if [[ "${CV_SEED:-}" == yes ]]; then
  academic_compose run --rm -T demo-test
  academic_compose run --rm -T demo-test
  node backend/scripts/academic-worker.mjs "$work/env" seed
  exit
fi
academic_compose run --rm -T integration &
journey=$!
if [[ "${CV_RECOVERY:-}" == yes ]]; then
  for ((i=0;i<120;i++)); do
    kill -0 "$journey" || break
    state=$(academic_compose exec -T db-test psql -At -U codeverdict_test -d codeverdict_test -c "SELECT state FROM app.execution_job WHERE kind='reference' LIMIT 1")
    if [[ "$state" == leased ]]; then
      kill -TERM "$worker"
      wait "$worker"
      node backend/scripts/academic-worker.mjs "$work/env" &
      worker=$!
      echo 'Restarted trusted worker during reference execution'
      break
    fi
    sleep 1
  done
fi
wait "$journey"
if [[ "${CV_RECOVERY:-}" == yes ]]; then
  recovered=$(academic_compose exec -T db-test psql -At -U codeverdict_test -d codeverdict_test -c "SELECT count(*) FROM app.execution_job WHERE kind='reference' AND fence>1 AND verdict='Accepted'")
  [[ "$recovered" == 1 ]]
  echo 'Verified successful retry after SIGTERM'
fi
