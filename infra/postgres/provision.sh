#!/bin/sh
set +x
set -eu
fail() {
    echo 'Provisioning rejected. Check target, policy and authentication.' >&2
    exit 1
}
[ "$#" = 1 ] || fail
case "$1" in
    development) host=db; admin=codeverdict; migration=cv_migrator; app=cv_app ;;
    test) host=db-test; admin=codeverdict_test; migration=cv_test_migrator; app=cv_test_app ;;
    *) fail ;;
esac
[ "${ADMIN_USER-}" = "$admin" ] && [ "${TARGET_DB-}" = "$admin" ] &&
    [ "${MIGRATOR-}" = "$migration" ] && [ "${RUNTIME-}" = "$app" ] || fail
for value in "${ADMIN_SECRET-}" "${MIGRATION_SECRET-}" "${RUNTIME_SECRET-}"; do
    case "$value" in *[!0123456789abcdef]*) fail ;; esac
    [ "${#value}" = 64 ] || fail
done
[ "$ADMIN_SECRET" != "$MIGRATION_SECRET" ] &&
    [ "$ADMIN_SECRET" != "$RUNTIME_SECRET" ] &&
    [ "$MIGRATION_SECRET" != "$RUNTIME_SECRET" ] || fail

# Refuse client routing overrides, including service files and options.
if env | grep -Ev '^PG(DATA|_MAJOR|_VERSION|_SHA256)=' | grep -q '^PG[A-Z_]*='; then
    fail
fi
export PGHOST="$host" PGPORT=5432 PGDATABASE="$admin" PGCONNECT_TIMEOUT=5
export PGREQUIREAUTH=scram-sha-256 PGPASSFILE=/dev/null
export PGOPTIONS='-c search_path=pg_catalog -c statement_timeout=15000 -c lock_timeout=10000'
client() {
    PGPASSWORD="$1" PGUSER="$2" psql -X -w -qAt -v ON_ERROR_STOP=1 -f "$3"
}
# psql's password prompts must consume only the private pipe, never a tty.
[ ! -t 0 ] || fail
cd /policy || fail
{
    printf '%s\n' "$MIGRATION_SECRET" "$MIGRATION_SECRET" "$RUNTIME_SECRET" "$RUNTIME_SECRET"
} | client "$ADMIN_SECRET" "$admin" provision.sql >/dev/null 2>&1 || fail
client "$ADMIN_SECRET" "$admin" verify-privileges.sql >/dev/null 2>&1 || fail
client "$MIGRATION_SECRET" "$migration" /dev/null >/dev/null 2>&1 || fail
client "$RUNTIME_SECRET" "$app" /dev/null >/dev/null 2>&1 || fail
echo 'Provisioning policy and authentication verified.'
