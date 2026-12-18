#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PROBE_SECRET=$(openssl rand -hex 24)
pg=$(docker run --pull never -d --rm --tmpfs /var/lib/postgresql/data -e POSTGRES_PASSWORD="$PROBE_SECRET" -e POSTGRES_DB=probe -p 127.0.0.1::5432 postgres:17.12-bookworm)
trap 'docker stop "$pg" ${redis:+"$redis"} >/dev/null' EXIT
redis=$(docker run --pull never -d --rm -p 127.0.0.1::6379 "$(awk '/image:/ {print $2}' infra/queue.yaml)" redis-server --save "" --appendonly no)
export PROBE_DB=$(docker port "$pg" 5432 | cut -d: -f2)
export PROBE_REDIS=$(docker port "$redis" 6379 | cut -d: -f2)
for i in {1..30}; do docker exec "$pg" pg_isready -h 127.0.0.1 -U postgres -d probe >/dev/null && break; sleep 1; done
{
 echo 'CREATE TABLE problem_version(id uuid PRIMARY KEY);'
 sed -n '/^CREATE TABLE execution_job (/,/^CREATE UNIQUE INDEX execution_job_kind_logical_key_key/p' backend/prisma/migrations/*/migration.sql
} | docker exec -i "$pg" psql -v ON_ERROR_STOP=1 -U postgres probe
node backend/scripts/live-queue.mjs
