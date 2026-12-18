#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
tools_image="codeverdict-tools:${CV_TOOLS_TAG:-a2}"
docker build -f backend/Dockerfile --target tools -t "$tools_image" .
work=$(mktemp -d /tmp/cvverifyXXXXXXXXXXXX)
project=$(basename "$work" | tr '[:upper:]' '[:lower:]')
verify_compose() {
  docker compose --env-file "$work/env" -p "$project" -f compose.yaml -f infra/verify.yaml --profile '*' "$@"
}
cleanup_fixture() {
  if [[ -d "$work/previous" ]]; then
    find "$work/previous" -type f -exec unlink {} \;
    find "$work/previous" -depth -type d -exec rmdir {} \;
  fi
  if [[ -f "$work/env" ]]; then unlink "$work/env"; fi
  rmdir "$work"
}
trap cleanup_fixture EXIT
# Never use development values or a developer's environment file.
unset POSTGRES_USER POSTGRES_PASSWORD POSTGRES_DB POSTGRES_MIGRATION_USER POSTGRES_MIGRATION_PASSWORD POSTGRES_APP_USER POSTGRES_APP_PASSWORD
unset TEST_POSTGRES_USER TEST_POSTGRES_PASSWORD TEST_POSTGRES_MIGRATION_USER TEST_POSTGRES_MIGRATION_PASSWORD TEST_POSTGRES_APP_USER TEST_POSTGRES_APP_PASSWORD
unset AUTH_MAC_KEY MAIL_KEY CASE_KEY ADMIN_PASSWORD DEMO_CODE DEMO_OPENS DEMO_CLOSES DEMO_TEACHER_{1..2} DEMO_STUDENT_{1..10}
docker run --rm -i --pull never --network none --read-only --user node --cap-drop ALL --security-opt no-new-privileges "$tools_image" node --input-type=module < infra/delivery-env.mjs > "$work/env"
verify_compose config --quiet
trap 'verify_compose down; cleanup_fixture' EXIT
run_job() {
  verify_compose run --rm -T --no-deps "$@" </dev/null
}
query_fixture() {
  verify_compose exec -T db-test psql -XAt -v ON_ERROR_STOP=1 -U codeverdict_test -d codeverdict_test -c "$1"
}
mkdir "$work/previous"
cp backend/prisma/migrations/migration_lock.toml "$work/previous"
for migration in backend/prisma/migrations/2026121[56]*; do
  cp -R "$migration" "$work/previous"
done

verify_compose up -d --wait db-test
run_job db-test-provision
run_job -v "$work/previous:/app/backend/prisma/migrations:ro" deploy-test
run_job seed-test
relation_count="SELECT count(*) FROM pg_class WHERE relnamespace='app'::regnamespace AND relkind IN ('r','v')"
admin_query="SELECT id FROM app.account WHERE role='Admin'"
[[ "$(query_fixture "$relation_count")" == 37 ]]
admin_before=$(query_fixture "$admin_query")
[[ -n "$admin_before" ]]
run_job check-runtime node scripts/check-migration.mjs runtime reject
run_job db-test-provision
run_job deploy-test
run_job deploy-test
run_job db-test-provision
run_job check-runtime
[[ "$(query_fixture "$relation_count")" == 38 ]]
[[ "$(query_fixture "$admin_query")" == "$admin_before" ]]
[[ "$(query_fixture "SELECT count(*) FROM app._prisma_migrations WHERE migration_name='202612170001_activation' AND finished_at IS NOT NULL AND rolled_back_at IS NULL")" == 1 ]]
echo 'Previous 37-relation schema upgraded to 38 with its Admin preserved.'
verify_compose down

verify_compose up -d --wait db-test mailpit
for job in db-test-provision check-migration deploy-test deploy-test check-runtime seed-test seed-test demo-test demo-test integration db-test-provision; do
  run_job "$job"
done
docker run --rm --pull never --network none --read-only --user node --cap-drop ALL --security-opt no-new-privileges \
  --tmpfs /tmp "$tools_image" node node_modules/vitest/vitest.mjs run --configLoader native --no-cache --maxWorkers=1
