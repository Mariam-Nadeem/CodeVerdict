#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
docker build -f backend/Dockerfile --target tools -t codeverdict-tools:delivery .
docker build -f backend/Dockerfile --target runtime -t codeverdict-api:a2 .
docker build -f backend/Dockerfile --target runner -t codeverdict-runner:a2 .
images=$(docker run --rm --pull never --network none --read-only --user node --cap-drop ALL --security-opt no-new-privileges \
  codeverdict-runner:a2 node --input-type=module -e 'import { images } from "../runner/docker.ts"; console.log(Object.values(images).join("\n"));')
while IFS= read -r image; do
  docker image inspect "$image" >/dev/null 2>&1 || docker pull "$image"
done <<< "$images"
bash infra/build-frontend.sh
exec bash infra/demo.sh
