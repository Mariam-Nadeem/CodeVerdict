# Phase 2 database isolation

Stage 2A implements policy for OPS-01/02, SEC-04/05 and partial QA-01. Live test permissions verified on the disposable fixture only. No routine startup should run these jobs. The test service still uses the test profile. Each explicit job requires its own profile and a healthy corresponding database. Development execution and credential cutover require separate approval.

| Target | Bootstrap and database | Migration owner | Runtime | Compose host | Host loopback port |
| --- | --- | --- | --- | --- | --- |
| Development | codeverdict | cv_migrator | cv_app | db | 5432 |
| Test | codeverdict_test | cv_test_migrator | cv_test_app | db-test | 5433 |

Use Node 24 from the repository root. The offline preflight accepts `node backend/scripts/verify-db-target.mjs test DIRECTORY` or `development DIRECTORY`. DIRECTORY must contain Stage 1 protected settings. It checks both credential families for conflicts and validates the selected rendered service pair in memory. It cannot authenticate a live server. Only the trusted setup process and Compose renderer handle both families. A successful check does not constrain subsequent arbitrary Compose commands. Use the isolated generated model below for Stage 2B.

Each job receives only its three credentials and fixed identifiers. No connection strings, env-file mounts, socket or shared application process. Use noninteractive input with tracing disabled. The wrapper rejects routing overrides, uses libpq SCRAM authentication and feeds psql password prompts through a private pipe. Never enable debug logging, dump environment or inspect full container metadata. The image, Docker administrators, host account, PostgreSQL administrator, trusted scripts and private setup directory remain trusted. Compose environment values are visible to Docker administrators. Internal bridges do not guarantee host connectivity or prevent host access. Verify loopback behavior separately before WSL activation.

## State and recovery

The transaction serializes cooperating jobs in the selected database. The first audit accepts a stock empty PostgreSQL 17 cluster with the expected identities, templates, maintenance database and catalog ACLs. The initial transaction creates both logins and schema, removes PUBLIC database privileges across this dedicated cluster and PUBLIC access to public in the target. Only the bootstrap keeps maintenance access. Both logins receive target CONNECT. Runtime receives only app USAGE. No memberships, inheritance, elevated attributes, database CREATE or TEMP. Global migrator defaults remove PUBLIC routine execution and type usage. Tables and sequences retain creator-only defaults. System functions remain available under PostgreSQL defaults. Future migrations need individual grant review.

A complete existing installation takes the audit-only path. Partial roles, changed memberships, unexpected objects, conflicting ownership, defaults or failed authentication stop the job. No rotation, ownership transfer, grants to repair drift, drop or volume replacement. A standalone admin audit uses a read-only transaction. The same assertions run before commit. Separate SCRAM connections after commit check the actual passwords. Failure at that point can leave committed state. Stop, preserve evidence without secrets and investigate before any retry. The catalog checks assume stock initialization, including normal OID allocation, and cannot attest to tampering by a superuser or inventory objects inside other databases. Quiesce competing DDL. The lock cannot exclude unrelated administrators.

Never point the test procedure at an existing installation. Before development work require separate permission, inventory and backup with verified restoration, disposable persistent compatibility and interruption tests, and review of maintenance access. Unexpected state needs explicit human resolution. No development recovery commands are approved.

## Stage 2B — isolated verification

Run the following blocks together in a fresh Bash session from the repository root on the reviewed local Docker engine. Require an already available reviewed image, free port 5433 and no unrelated users on the fixture network. Stop on any failure. Do not free occupied ports by stopping other containers. No root dotenv loading, application commands, existing project, persistent fixtures or development configuration. Keep the temporary paths private. Record only check outcomes and nonsecret identity and privilege rows.

### Prepare and check isolation

```bash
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
test "$(fixture_compose config --services | sort)" = $'db-test\ndb-test-provision'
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
```

### First and repeated run

```bash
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
```

Require two successful audits, identical snapshots, both CONNECT and USAGE, only migrator schema CREATE, and all listed elevated flags false. The snapshot uses the image-local administrator socket. The following checks use TCP with mandatory SCRAM.

### Authentication, effective privileges and rollback-only probes

```bash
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
cleanup_fixture
trap - EXIT
remaining=$(docker ps -aq --filter "$label")
nets=$(docker network ls -q --filter "$label")
vols=$(docker volume ls -q --filter "$label")
test -z "$remaining$nets$vols"
```

Only the disposable project may be cleaned up. Never use global prune, volume removal or orphan removal. If preparation fails before the trap, remove only the two generated files in the confirmed fresh work directory and remove that empty directory. If teardown fails, inspect project labels and request review before further action. Preserve failures as evidence. Do not loosen checks to accommodate unexpected catalog or Docker behavior.

PostgreSQL 17 references cover [client password handling](https://www.postgresql.org/docs/17/app-psql.html), [connection controls](https://www.postgresql.org/docs/17/libpq-envars.html), [privilege inspection](https://www.postgresql.org/docs/17/functions-info.html) and [global creator defaults](https://www.postgresql.org/docs/17/sql-alterdefaultprivileges.html).


## Restricted Prisma verification

On this engine the configured loopback binding was present in HostConfig but Compose reported :0 for the live port. Direct WSL attempts failed. Keep internal bridges and fixed URLs. From WSL use the following in the same reviewed disposable procedure after the final snapshot comparison, before cleanup. Run the blocks as a script with a separate stdin. The helper needs the existing Linux Node 24 binary, generated client and installed backend dependencies. It runs disposable non-root clients on the verified testing bridge, mounts selected code and dependencies read-only and sends one scoped environment at a time via stdin. Only the trusted host launcher accesses Docker. Use a trusted local engine and private fixture only.

```sh
test "$(fixture_compose ps -q db-test)" = "$cid"
test "$(docker network inspect -f '{{.Internal}} {{len .Containers}}' "$network")" = 'true 1'
node backend/scripts/fixture-check.mjs "$work" "$network"
test "$(fixture_compose exec -T db-test psql -X -w -qAt -U codeverdict_test -d codeverdict_test -c "select count(*) from pg_stat_activity where usename in ('cv_test_app','cv_test_migrator')")" = 0
```

## Development activation

1. Obtain separate explicit authorization for persistent compatibility and interruption fixtures. Pass those tests and review restoration, maintenance access and recovery before requesting development authorization.
2. Obtain specific development inventory, backup and provisioning permission. Identify the actual cluster, volume, version, owners, roles, settings, objects, ACLs and existing consumers. Verify a backup restoration in isolation. Stop on drift or unknown state. Quiesce other DDL.
3. Validate owner-only settings, independent secrets, protected legacy extension if required, no inherited overrides, exact development-only rendering and a working isolated network path. Verify actual loopback publication before selecting WSL. Otherwise require a reviewed in-network application launch. Never loosen the bridge or change to an arbitrary destination.
4. Under approval run only the explicit development job, confirm SCRAM, repeat audit, stable ownership and ACLs, default denial, negative probes, restricted Prisma connectivity and recovery. Review any post-commit failure before retry. Obtain cutover approval before acknowledging activation to the launcher. Never use bootstrap or migration credentials for application startup.

## Identity migration runbook

From the root use `bash infra/postgres/test.sh` for the complete disposable check, in place of manually assembling Stage 2B snippets. Same prerequisites as above. It verifies a private tmpfs project, probes both restricted logins, then invokes the trusted fixture launcher. Its one-shot read-only clients run with the host Linux Node binary and existing dependencies. Prisma CLI runs `migrate deploy --config prisma.config.ts` under the scoped migrator twice. The explicit `node scripts/seed.mjs` job uses only the scoped migration connection and ADMIN_EMAIL and ADMIN_PASSWORD passed privately via stdin to the child environment. The test launcher generates disposable credentials once for both seed runs. No credentials go to the runtime test job except its own database connection. Only the trusted bootstrap checks migration history and audit contents at the end. Cleanup targets this new project only.

For the first diff use the following from backend/scripts, reviewing stdout before creating a new migration file. Never overwrite an applied migration. For subsequent changes use a saved prior Prisma schema with `--from-schema` instead of `--from-empty`. Preserve SQL-only constraints and privileges through separate review. This offline config uses a placeholder and requires no database or CREATEDB.

```sh
env -i PATH="$PATH" HOME=/tmp \
  PRISMA_SCHEMA_ENGINE_BINARY="$PWD/../node_modules/@prisma/engines/schema-engine-debian-openssl-3.0.x" \
  node ../node_modules/prisma/build/index.js migrate diff --from-empty \
  --to-schema ../prisma/schema.prisma --script --config diff.config.ts
```

Review generated SQL for schema placement (remove public schema creation), transaction safety, rollback and backfill needs. Set transaction-local search_path to app. Update both catalog checks with the migration. Include SQL, migration_lock.toml and schema together in review. No automatic deployment to persistent targets.

The historical identity-only policy accepted a pristine cluster or a provisioned schema with zero or all nine ordinary tables. The current four-migration policy supersedes that inventory. Only migrator-owned application relations and associated indexes, TOAST and generated types are expected. The audit checks the table and column grant matrix, not the full semantic definition of every constraint or index. History stays owner-only. Runtime can read languages and settings, append audit events, and read/insert account, identity, session, token and throttle rows. UPDATE is limited to account revision/state/verification, password hash, session revocation, token consumption/invalidation and throttle counters/window/block. Runtime has no DDL, role elevation or default privileges on new objects. The auth service is trusted with base credential tables. Introduce separate projections before exposing student academic paths.

Essential seed uses a transaction and advisory lock. Supply a generated independent Admin password (20–128 characters with at least ten distinct characters, no placeholder patterns) and a valid email. No automatic password rotation or role promotion. This launch path remains test-only during deferred development activation. The CLI uses existing scoped test/development configuration, with production configuration still blocked. No demo rows are seeded.

## Current isolated workflow

Use the scripted runbook with both PostgreSQL and axllent/mailpit:v1.35.1 already present. Only the fresh project runs. The script starts the isolated catcher after database-only provisioning probes and stops it before repeating the single-container audit. The SQL audit accepts an empty target or the complete inventory of 20 tables including migration history and two managed views. The runtime requires the complete inventory. The views have scoped column updates for non-Admin edits. See [current privileges](../../docs/database-design.md#assignment-2-backend-increment). The prior nine-table state needs a separately reviewed upgrade path before persistent activation. Never point this disposable workflow at it.

## Persistent Assignment 2 integration

Follow the [root commands](../../README.md#assignment-2-local-integration) on a trusted local Docker engine. This supersedes the test-only seed guidance for this separate project only. OPS-01/02, DATA-01/02 and SEC-04/05 remain partial. The existing development activation checklist above still applies in full to the original database.

- The wrapper creates a random cvint project, owner-only directory (0700), exclusive settings files (0600), six independent database credentials and separate Admin, authentication, case and mail secrets. Consult the ADMIN fields in the private file locally with a trusted editor. Never share the file, inspect full Compose output, enable tracing or place secrets in frontend settings. Docker administrators can read container settings.
- It validates the repository service pair, reuses the development role names **inside a new cluster**, removes DB publication, scopes a named volume to the project and checks its label and database mount. It passes the model over stdin. No root dotenv, development volume, host database URL, external SMTP, Docker socket mount or test database access. Run one command at a time. Keep other workloads off these networks.
- The API and Mailpit remain on the internal bridge. A credential-free TCP relay joins a second bridge to publish only API and Mailpit HTTP on IPv4 loopback. The relay can reach both networks. It forwards only fixed destinations and does not preserve client IP. All proxied clients can share throttle buckets. Trust local users and use synthetic data only.
- As in the disposable fixture, the Linux Node binary and backend files are mounted read-only into the PostgreSQL Bookworm image. Use the Linux Debian OpenSSL 3 Prisma engine and stable checkout and Node paths. Node clients run under the non-root host UID. The provision job checks SCRAM and catalog policy. Only one-shot migration and seed jobs use cv_migrator. Runtime uses cv_app. The seed adds the Admin, initial settings and three languages without rotating credentials. No demo accounts.
- Setup runs the existing provision job, Prisma migrate deploy, a second policy audit and scripts/seed.mjs. Maintenance commands recheck provisioning. The inventory allows empty or current complete schema only. A future partial upgrade needs separate review. Stop on failures or unexpected state. Preserve private files, volume and containers for diagnosis. Never reset, prune, use down -v, change the project ID, replace credentials or redirect this workflow at an existing database. Start reuses containers and does not refresh their environment. Mailpit storage is temporary.
- There is no verified backup, restore, interruption or cutover procedure for the original database. No activation requested. The disposable mutation suite is separate and removes only its own new fixture.

### Integration dependency maintenance (MAIL-01, AUTH-02)

The backend pins Effect 3.22.1 only under @prisma/config 7.10.1. Recheck the override when upgrading Prisma. Keep pg 8.23.1 pending investigation of the concurrent-query deprecation before pg 9. The earlier intermittent registration failure remains unexplained.

After isolated verification, integration start reconciles the Mailpit image separately. Replacement discards synthetic inbox contents. Database, API and gateway retain the no-recreate guard. On Docker Desktop, replacing a bind-mounted file such as backend/package.json can invalidate an existing API mount. If restart reports that exact mount failure, check the project against the private initialized marker, confirm the API container is stopped and inspect its mount destinations. Remove only that stopped API container with docker rm without volume flags, then run the integration start command and repeat health and HTTPS checks. Preserve all volumes, including anonymous volumes from the PostgreSQL base image. Never target the development project.
