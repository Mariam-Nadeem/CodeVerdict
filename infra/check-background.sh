#!/usr/bin/env bash
set -euo pipefail
umask 077
work=$(mktemp -d /tmp/cv2b-XXXXXXXXXXXX)
project=$(basename "$work" | tr '[:upper:]' '[:lower:]')
node backend/scripts/verify-db-target.mjs prepare-test "$work"
fixture_compose() {
 docker compose --env-file /dev/null -p "$project" -f "$work/test.json" --profile '*' "$@"
}
trap 'fixture_compose down --volumes; unlink "$work/test.json"; unlink "$work/.env"; rmdir "$work"' EXIT
fixture_compose up --wait db-test mailpit
fixture_compose run --rm -T db-test-provision </dev/null
node backend/scripts/fixture-check.mjs "$work" "${project}_testing"
fixture_compose run --rm -T db-test-provision </dev/null
