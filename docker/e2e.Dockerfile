# syntax=docker/dockerfile:1
# Playwright e2e in a fixed Linux + Chromium, so visual snapshots match between laptops and CI.
# Build and run through scripts/e2e-docker.sh, which passes NODE_VERSION (.nvmrc) and
# PLAYWRIGHT_VERSION (apps/docs/package.json) so neither is written down twice.
ARG NODE_VERSION
FROM node:${NODE_VERSION}-bookworm-slim

ARG PLAYWRIGHT_VERSION
ARG PNPM_VERSION
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    PW_DOCKER=1

# Chromium and its system libraries, in their own layer: rebuilt only when Playwright changes.
RUN npx -y playwright@${PLAYWRIGHT_VERSION} install --with-deps chromium \
 && npm install -g pnpm@${PNPM_VERSION} \
 && rm -rf /root/.npm /var/lib/apt/lists/*

WORKDIR /app

# Dependencies from the lockfile alone, so source edits reuse this layer.
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch

COPY . .
RUN pnpm install --offline --frozen-lockfile

ENTRYPOINT ["pnpm", "turbo", "run", "e2e", "--"]
