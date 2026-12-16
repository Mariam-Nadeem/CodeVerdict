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
USER node
FROM base AS runtime
COPY backend/package*.json ./
RUN npm ci --omit=dev --no-fund --no-audit
COPY --from=tools /app/backend/dist ./dist
COPY backend/scripts/loopback.mjs ./scripts/
USER node
CMD ["node","dist/server.js"]
