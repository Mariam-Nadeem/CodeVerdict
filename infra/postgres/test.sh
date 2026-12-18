set +x
set -euo pipefail
umask 077
test -z "${DOCKER_HOST-}${DOCKER_CONTEXT-}"
test "$(docker context show)" = default
test "$(docker context inspect default --format '{{.Endpoints.docker.Host}}')" = unix:///var/run/docker.sock
docker image inspect postgres:17.12-bookworm --format '{{.Id}}'
work=$(mktemp -d /tmp/cv2b-XXXXXXXXXXXX)
project=${work##*/}
project=${project,,}
network=${project}_testing
node backend/scripts/verify-db-target.mjs prepare-test "$work"
fixture_compose() {
  docker compose --env-file /dev/null -p "$project" -f "$work/test.json" \
    --profile test --profile test-provision "$@"
}
fixture_compose config --quiet
test "$(fixture_compose config --services | sort)" = $'db-test\ndb-test-provision\nmailpit'
test -z "$(fixture_compose config --volumes)"
label="label=com.docker.compose.project=$project"
existing=$(docker ps -aq --filter "$label")
nets=$(docker network ls -q --filter "$label")
vols=$(docker volume ls -q --filter "$label")
test -z "$existing$nets$vols"
if docker network inspect "$network" >/dev/null 2>&1; then exit 1; fi
cleanup_fixture() {
  if fixture_compose down --timeout 10; then
    rm -f -- "$work/test.json" "$work/.env"
    rmdir -- "$work"
  else
    echo 'Cleanup failed. Preserve the private fixture for scoped review.' >&2
    return 1
  fi
}
trap cleanup_fixture EXIT
fixture_compose up -d --no-deps --pull never --wait --wait-timeout 60 db-test
cid=$(fixture_compose ps -q db-test)
test -n "$cid"
test "$(docker inspect -f '{{.Config.Image}}' "$cid")" = postgres:17.12-bookworm
test "$(docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}}{{end}}' "$cid")" = "$network"
test "$(docker network inspect -f '{{.Internal}} {{len .Containers}}' "$network")" = 'true 1'
test "$(docker inspect -f '{{index .HostConfig.Tmpfs "/var/lib/postgresql/data"}}' "$cid")" != '<no value>'
docker inspect -f '{{json .HostConfig.Tmpfs}} {{json .Mounts}}' "$cid" |
  python3 -c 'import sys,json
s=sys.stdin.read()
v,i=json.JSONDecoder().raw_decode(s)
assert list(v)==["/var/lib/postgresql/data"]
assert all(m["Type"]=="tmpfs" and m["Destination"] in v for m in json.loads(s[i:]))'
test "$(docker inspect -f '{{with index .HostConfig.PortBindings "5432/tcp"}}{{range .}}{{.HostIp}}:{{.HostPort}}{{end}}{{end}}' "$cid")" = 127.0.0.1:5433
provision_fixture() {
  test "$(fixture_compose ps -q db-test)" = "$cid"
  test "$(docker network inspect -f '{{.Internal}} {{len .Containers}}' "$network")" = 'true 1'
  fixture_compose run --rm -T --no-deps --pull never db-test-provision </dev/null
}
fixture_snapshot() {
  fixture_compose exec -T db-test psql -X -w -qAt -v ON_ERROR_STOP=1 \
    -U codeverdict_test -d codeverdict_test <<'SQL'
SELECT oid,rolname,rolsuper,rolinherit,rolcreatedb,rolcreaterole,rolreplication,rolbypassrls,
 has_database_privilege(oid,current_database(),'CONNECT'),
 has_database_privilege(oid,current_database(),'TEMPORARY'),
 has_database_privilege(oid,current_database(),'CREATE'),
 has_schema_privilege(oid,'app','USAGE'),has_schema_privilege(oid,'app','CREATE')
 FROM pg_roles WHERE rolname IN ('cv_test_migrator','cv_test_app') ORDER BY oid;
SELECT oid,nspowner::regrole,nspacl FROM pg_namespace WHERE nspname='app';
SELECT datname,datacl FROM pg_database ORDER BY datname;
SELECT oid,defaclrole::regrole,defaclobjtype,defaclacl FROM pg_default_acl ORDER BY oid;
SQL
}
provision_fixture
first=$(fixture_snapshot)
test -n "$first"
printf '%s\n' "$first"
provision_fixture
second=$(fixture_snapshot)
test "$first" = "$second"
fixture_compose run --rm -T --no-deps --pull never --entrypoint /bin/sh db-test-provision -s <<'CHECK'
set +x
set -eu
export PGHOST=db-test PGPORT=5432 PGDATABASE=codeverdict_test PGREQUIREAUTH=scram-sha-256 PGCONNECT_TIMEOUT=5
export PGUSER="$ADMIN_USER" PGPASSWORD="$ADMIN_SECRET"
psql -X -w -qAt -f /policy/verify-privileges.sql
for PGUSER in codeverdict_test cv_test_migrator cv_test_app; do
  case "$PGUSER" in
    codeverdict_test) PGPASSWORD=$ADMIN_SECRET; wrong=$RUNTIME_SECRET ;;
    cv_test_migrator) PGPASSWORD=$MIGRATION_SECRET; wrong=$ADMIN_SECRET ;;
    cv_test_app) PGPASSWORD=$RUNTIME_SECRET; wrong=$MIGRATION_SECRET ;;
  esac
  test "$(psql -X -w -qAt -c 'select current_user,current_database()')" = "$PGUSER|codeverdict_test"
  if reason=$(PGPASSWORD="$wrong" psql -X -w -qAt -c 'select 1' 2>&1); then exit 1; fi
  case "$reason" in *'password authentication failed'*) ;; *) exit 1 ;; esac
done
expect_denial() {
  state=$(printf 'BEGIN;\n%s;\n\\echo :SQLSTATE\nROLLBACK;\n' "$1" |
    psql -X -w -qAt 2>/dev/null)
  test "$state" = 42501
}
expect_denial 'SET ROLE cv_test_migrator'
expect_denial 'CREATE TABLE app.blocked(i integer)'
for PGUSER in cv_test_app cv_test_migrator; do
  if [ "$PGUSER" = cv_test_app ]; then PGPASSWORD=$RUNTIME_SECRET; else PGPASSWORD=$MIGRATION_SECRET; fi
  expect_denial 'SET ROLE codeverdict_test'
  expect_denial 'CREATE SCHEMA blocked'
  expect_denial 'CREATE TABLE public.blocked(i integer)'
  expect_denial 'CREATE TEMP TABLE blocked(i integer)'
  expect_denial 'CREATE ROLE blocked'
done
psql -X -w -qAt -v ON_ERROR_STOP=1 <<'SQL'
BEGIN;
CREATE TABLE app.probe(i integer);
CREATE SEQUENCE app.seq;
CREATE FUNCTION app.f() RETURNS integer LANGUAGE sql AS 'SELECT 1';
DO $probe$
BEGIN
 IF has_table_privilege('cv_test_app','app.probe','SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN')
 OR has_sequence_privilege('cv_test_app','app.seq','USAGE,SELECT,UPDATE')
 OR has_function_privilege('cv_test_app','app.f()','EXECUTE')
 THEN RAISE EXCEPTION 'Unexpected default access'; END IF;
END
$probe$;
ROLLBACK;
SQL
echo 'Test authentication and privilege probes passed.'
CHECK
test "$(fixture_snapshot)" = "$first"
test "$(fixture_compose ps -q db-test)" = "$cid"
test "$(docker network inspect -f '{{.Internal}} {{len .Containers}}' "$network")" = 'true 1'
fixture_compose up -d --no-deps --pull never --wait --wait-timeout 60 mailpit
test "$(docker network inspect -f '{{.Internal}} {{len .Containers}}' "$network")" = "true 2"
node backend/scripts/fixture-check.mjs "$work" "$network"
fixture_compose stop mailpit
test "$(fixture_compose exec -T db-test psql -X -w -qAt -U codeverdict_test -d codeverdict_test -c "select count(*) from pg_stat_activity where usename in ('cv_test_app','cv_test_migrator')")" = 0
provision_fixture
fixture_compose exec -T db-test psql -X -w -qAt -v ON_ERROR_STOP=1 \
  -U codeverdict_test -d codeverdict_test <<'SQL'
DO $check$
BEGIN
 IF (SELECT count(DISTINCT migration_name) FROM app._prisma_migrations) <> 10
 OR EXISTS (SELECT FROM app._prisma_migrations WHERE finished_at IS NULL OR rolled_back_at IS NOT NULL OR migration_name NOT IN ('202612150001_identity','202612150002_management','202612150003_mail','202612150004_bank','202612150005_exams','202612160001_execution','202612160002_participation','202612160003_background','202612170001_activation','202612180001_rejudge_versions'))
 OR NOT EXISTS (SELECT FROM app._prisma_migrations WHERE migration_name='202612150001_identity'
    AND finished_at IS NOT NULL AND rolled_back_at IS NULL)
 OR EXISTS (SELECT FROM app.audit_event WHERE action NOT IN
    ('seed','register','login','admin_login','logout','verify','reset','invite','account_create','account_update','account_delete','account_restore','invitation','settings_update','draft_save','archive','exam_create','exam_edit','exam_assign')
    OR target_kind<>CASE WHEN action IN ('exam_create','exam_edit','exam_assign') THEN 'exam' WHEN action='settings_update' THEN 'settings' WHEN action IN ('archive','draft_save') THEN 'problem' ELSE 'account' END OR detail<>'{}'::jsonb)
 OR NOT EXISTS (SELECT FROM app.audit_event WHERE action='login' AND outcome='denied')
 OR (SELECT count(*) FROM app.audit_event WHERE action='seed')<>1
 THEN RAISE EXCEPTION 'Migration or audit evidence failed'; END IF;
END
$check$;
SQL
echo 'Migration history and sanitized audit assertions passed.'
cleanup_fixture
trap - EXIT
remaining=$(docker ps -aq --filter "$label")
nets=$(docker network ls -q --filter "$label")
vols=$(docker volume ls -q --filter "$label")
test -z "$remaining$nets$vols"
echo 'Fixture cleanup verified.'
