#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
docker compose -p cvqueue -f infra/queue.yaml up -d --wait redis
test "$(docker network inspect cvqueue_queue --format '{{.Internal}}')" = true
docker run --rm --pull never --network cvqueue_queue --read-only --cap-drop ALL --security-opt no-new-privileges --user "$(id -u):$(id -g)" \
 -v "$(command -v node):/node:ro" -v "$PWD/backend/node_modules:/backend/node_modules:ro" \
 -v "$PWD/backend/scripts/queue-check.mjs:/backend/check.mjs:ro" \
 --entrypoint /node postgres:17.12-bookworm /backend/check.mjs
