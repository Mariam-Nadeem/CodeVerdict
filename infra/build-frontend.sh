#!/usr/bin/env bash
# Build the reviewed revision without switching branches or copying untracked files.
set -euo pipefail
cd "$(dirname "$0")/.."
revision=a4130e49fa47646dcdb0c947b41001f4493a5035
git cat-file -e "$revision^{commit}" || git fetch --no-tags origin feature/frontend-foundation
work=$(mktemp -d)
trap 'unlink "$work/Dockerfile"; rmdir "$work"' EXIT
cp infra/Frontend.Dockerfile "$work/Dockerfile"
git archive --add-file="$work/Dockerfile" "$revision" frontend | docker build -t codeverdict-ui:a4130e4 -
