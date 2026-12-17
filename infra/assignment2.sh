#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
docker build -f backend/Dockerfile --target tools -t codeverdict-tools:delivery .
bash infra/build-frontend.sh
exec bash infra/demo.sh
