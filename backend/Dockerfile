FROM node:24-bookworm-slim@sha256:987aaf3d2df4ec9686fff519d7a4f88b30843b1eed8576c14a045db49fcced96 AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app/backend
FROM base AS tools
COPY backend/package*.json ./
RUN npm ci --no-fund --no-audit
COPY .env.example ../
COPY infra/postgres/ ../infra/postgres/
COPY backend/ ./
RUN npm run db:generate && npm run build
# Seed scripts use TypeScript in tools. Keep draft cases and references out of runtime layers.
RUN rm dist/db/demo.js dist/db/persist.js dist/db/seed.js
USER node
FROM base AS runtime
COPY backend/package*.json ./
# Reuse the locked downloads without copying the npm cache into runtime.
RUN --mount=type=bind,from=tools,source=/root/.npm,target=/root/.npm,rw npm ci --offline --omit=dev --no-fund --no-audit
COPY --from=tools /app/backend/dist ./dist
COPY backend/scripts/loopback.mjs ./scripts/
USER node
CMD ["node","dist/server.js"]

FROM docker:28.5.2-cli@sha256:625d9431a9f54c5a2bc90f24f0e1c3d55b1349fd857dd85035f98c2c9acbdd4d AS docker-cli
FROM tools AS runner
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker
COPY runner/ /app/runner/
CMD ["node","../runner/service.ts"]
