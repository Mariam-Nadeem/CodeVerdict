#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
work=$(mktemp -d /tmp/cvverifyXXXXXXXXXXXX)
project=$(basename "$work" | tr '[:upper:]' '[:lower:]')
verify_compose() {
  docker compose --env-file "$work/env" -p "$project" -f compose.yaml -f infra/verify.yaml --profile '*' "$@"
}
cleanup_fixture() {
  if [[ -f "$work/env" ]]; then unlink "$work/env"; fi
  rmdir "$work"
}
trap cleanup_fixture EXIT
# Never use development values or a developer's environment file.
unset POSTGRES_USER POSTGRES_PASSWORD POSTGRES_DB POSTGRES_MIGRATION_USER POSTGRES_MIGRATION_PASSWORD POSTGRES_APP_USER POSTGRES_APP_PASSWORD
unset TEST_POSTGRES_USER TEST_POSTGRES_PASSWORD TEST_POSTGRES_MIGRATION_USER TEST_POSTGRES_MIGRATION_PASSWORD TEST_POSTGRES_APP_USER TEST_POSTGRES_APP_PASSWORD
unset AUTH_MAC_KEY MAIL_KEY CASE_KEY ADMIN_PASSWORD DEMO_CODE DEMO_OPENS DEMO_CLOSES DEMO_TEACHER_{1..2} DEMO_STUDENT_{1..10}
docker run --rm -i --pull never --network none --read-only --user node --cap-drop ALL --security-opt no-new-privileges codeverdict-tools:a2 node --input-type=module < infra/delivery-env.mjs > "$work/env"
verify_compose config --quiet
trap 'verify_compose down; cleanup_fixture' EXIT
verify_compose up -d --wait db-test mailpit
for job in db-test-provision check-migration deploy-test deploy-test check-migration seed-test seed-test demo-test demo-test integration db-test-provision; do
  verify_compose run --rm -T "$job" </dev/null
done
