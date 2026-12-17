#!/usr/bin/env bash
# Run the Playwright suite in Docker (Linux, pinned Node and Chromium), the same way CI does.
# Arguments go to `playwright test`, e.g. scripts/e2e-docker.sh --update-snapshots
set -euo pipefail
cd "$(dirname "$0")/.."

node_version=$(tr -d '[:space:]' < .nvmrc)
playwright_version=$(node -p 'require("./apps/docs/package.json").devDependencies["@playwright/test"]')
pnpm_version=$(node -p 'require("./package.json").packageManager.split("@")[1]')
image=snootui-e2e

cache=()
if [ -n "${GITHUB_ACTIONS:-}" ]; then
  cache=(--cache-from type=gha,scope=e2e --cache-to type=gha,scope=e2e,mode=max)
fi
# amd64 everywhere: CI runners are amd64, and Chromium can rasterise a pixel differently on arm64.
docker buildx build --load --platform linux/amd64 -f docker/e2e.Dockerfile -t "$image" \
  ${cache[@]+"${cache[@]}"} \
  --build-arg NODE_VERSION="$node_version" \
  --build-arg PLAYWRIGHT_VERSION="$playwright_version" \
  --build-arg PNPM_VERSION="$pnpm_version" \
  .

docs=apps/docs
mkdir -p "$docs/test-results" "$docs/playwright-report"
tty=()
[ -t 1 ] && tty=(-t)
exec docker run --rm ${tty[@]+"${tty[@]}"} --platform linux/amd64 --ipc=host --init \
  -e CI \
  -v "$PWD/$docs/e2e/__screenshots__:/app/$docs/e2e/__screenshots__" \
  -v "$PWD/$docs/test-results:/app/$docs/test-results" \
  -v "$PWD/$docs/playwright-report:/app/$docs/playwright-report" \
  "$image" "$@"
