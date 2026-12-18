#!/usr/bin/env bash
# Full Assignment 2 backend automated suite. Uses isolated throwaway Compose projects.
set -euo pipefail
cd "$(dirname "$0")/.."
bash infra/check-delivery.sh
docker build -f backend/Dockerfile --target runner -t codeverdict-runner:a2 .
CV_TOOLS_TAG=a2 CV_RECOVERY=yes bash infra/academic.sh
