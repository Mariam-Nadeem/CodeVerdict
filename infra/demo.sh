#!/usr/bin/env bash
# All state belongs to this invocation. Never use a developer's environment file.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
unset POSTGRES_USER POSTGRES_DB POSTGRES_PASSWORD POSTGRES_MIGRATION_USER POSTGRES_MIGRATION_PASSWORD POSTGRES_APP_USER POSTGRES_APP_PASSWORD
unset TEST_POSTGRES_USER TEST_POSTGRES_PASSWORD TEST_POSTGRES_MIGRATION_USER TEST_POSTGRES_MIGRATION_PASSWORD TEST_POSTGRES_APP_USER TEST_POSTGRES_APP_PASSWORD
unset CASE_KEY MAIL_KEY ADMIN_PASSWORD AUTH_MAC_KEY DEMO_OPENS DEMO_CLOSES DEMO_CODE DEMO_TEACHER_{1..2} DEMO_STUDENT_{1..10}
export CV_TOOLS_TAG=delivery
work=$(mktemp -d /tmp/cvshowXXXXXXXXXX)
project=$(basename "$work" | tr '[:upper:]' '[:lower:]')
export CV_TLS_DIR="$work/tls"
mkdir "$CV_TLS_DIR"
demo_compose(){
  docker compose --env-file "$work/env" -p "$project" -f compose.yaml -f infra/verify.yaml -f infra/queue.yaml -f infra/academic.yaml -f infra/demo-stack.yaml --profile '*' "$@"
}
cleanup_demo(){
  if [[ -n "${worker:-}" ]]; then kill "$worker" || true; wait "$worker" || true; fi
  if [[ -s "$work/env" ]]; then demo_compose down; fi
  for file in "$work/env" "$CV_TLS_DIR/cert.pem" "$CV_TLS_DIR/key.pem"; do
    if [[ -f "$file" ]]; then unlink "$file"; fi
  done
  rmdir "$CV_TLS_DIR" "$work"
}
trap cleanup_demo EXIT
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=localhost' -addext 'subjectAltName=DNS:localhost' -keyout "$CV_TLS_DIR/key.pem" -out "$CV_TLS_DIR/cert.pem" 2>/dev/null
node infra/delivery-env.mjs > "$work/env"
demo_compose up -d --wait db-test redis mailpit
for step in db-test-provision deploy-test seed-test demo-test; do demo_compose run --rm -T "$step"; done
node backend/scripts/academic-worker.mjs "$work/env" &
worker=$!
# Wait for a successful build and a fresh DB before exposing the loopback interface.
demo_compose up -d --wait api web
curl --retry 8 --retry-connrefused --cacert "$CV_TLS_DIR/cert.pem" -fsS https://localhost:5173/api/v1/health
curl --cacert "$CV_TLS_DIR/cert.pem" -fsS https://localhost:5173/ | grep -q 'type="module"'
curl -fsS http://127.0.0.1:8125/livez >/dev/null
NODE_EXTRA_CA_CERTS="$CV_TLS_DIR/cert.pem" node infra/check-delivery-api.mjs "$work/env" academic
echo 'HTTPS web, API and Mailpit ready'
node backend/scripts/academic-worker.mjs "$work/env" seed
demo_compose up -d --wait background
echo "Synthetic demo ready at https://localhost:5173. Mailpit at http://127.0.0.1:8125. Private temporary credentials in $work/env."
if [[ "${CV_SMOKE_ONLY:-}" != yes ]]; then wait "$worker"; fi
