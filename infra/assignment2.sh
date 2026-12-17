#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
docker build -f backend/Dockerfile --target tools -t codeverdict-tools:delivery .
docker build -f backend/Dockerfile --target runner -t codeverdict-runner:a2 .
bash infra/build-frontend.sh
exec bash infra/demo.sh
