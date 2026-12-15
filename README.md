# CodeVerdict
AI-powered online code judge platform for programming assessments, automated code execution and intelligent evaluation.

## Phase 2 backend foundation

**Compose supplies PostgreSQL and a development Mailpit catcher.** Development targets Ubuntu WSL with Node.js 24, npm 11 and Docker Compose v2 or later. This implements part of OPS-01 and OPS-02. The identity migration and explicit essential seed run in isolated Compose verification. See the [authentication handoff](docs/auth-integration.md).

### Versions

Use the pinned `postgres:17.12-bookworm` image ([PostgreSQL support](https://www.postgresql.org/support/versioning/)) with Prisma CLI, Client and PostgreSQL adapter 7.10.1. [Prisma 7](https://www.prisma.io/docs/orm/reference/system-requirements) supports Node 24 and TypeScript 5.4+. This backend uses Node 24.24.0, TypeScript 5.9.3 and Express 5.3.0. The [ESM generator](https://www.prisma.io/docs/orm/prisma-schema/overview/generators) emits TypeScript imports for direct Node execution. The existing NodeNext build rewrites them to JavaScript. Regenerate after changing the schema or upgrading Prisma.

### Local configuration

**Development cutover remains unauthorized.** The launcher requires an explicit per-invocation CV_ACTIVATE_DEVELOPMENT=approved acknowledgment for `npm run dev` and `npm start` plus validated private settings. The flag cannot establish approval or provision roles. Never put it in the settings files. Use only after the [activation checklist](infra/postgres/README.md#development-activation). The public health handler still reports application availability only (REL-01 pending).

For future authorized setup, choose one command from inside `backend/` with database and port overrides unset.

- On a fresh checkout, `npm run env:init` creates the root `.env` with six independent random credentials and the defaults from `.env.example`.
- For the original generated `.env`, `npm run env:extend` validates the legacy bootstrap settings and both loopback URLs, then creates only `.env.roles`. The old URLs stay in place and are excluded from the new child environment. **Leave existing installations unchanged pending review.**

Both commands refuse overwrite. Use private owner-only regular files (0600), one unquoted KEY=value per line, no interpolation or duplicate keys. Keep the files out of Git and browser bundles. Unexpected formats, shell conflicts or mismatched legacy settings require private review. Never print resolved settings or replace an existing volume's credentials. Generating files does not rotate passwords or create database roles.

### Offline verification

With backend dependencies already installed, run inside `backend/`.

```sh
npm run db:validate
npm run db:generate
npm run typecheck
npm run lint
npm run format:check
npm run build
npm test
```

Validation and generation use the schema without database credentials. Prisma config no longer reads dotenv files. Only a scoped migration URL can supply its datasource. Keep dotenv files outside `backend/`. Unit and watch commands use a clean child environment. Supertest needs temporary loopback listeners. The build emits `backend/dist/`.

### Activation dependencies

The [isolated runbook](infra/postgres/README.md) passed live provisioning and restricted Prisma verification on the testing bridge. Use its fixture helper for database tests on this Docker engine. Direct `npm run test:db` requires an already provisioned, isolated test target reachable from the launcher in the configured mode. The WSL target is fixed to loopback. Docker reported no effective published port here, so direct host connectivity failed. Keep both networks internal. No privileged fallback exists.

Startup checks role, database, server, search path, ownership and effective privileges before serving requests. Runtime startup requires all five migrations, including the restricted management views. See [implementation status](docs/database-design.md#phase-2-backend-implementation-decisions--2026-12-15).

The [architecture](docs/architecture.md) describes the target system. Other service directories are placeholders. Kinza owns frontend development. The [API contract](docs/api-contract.md) remains a draft. All 95 [design decisions](docs/decision-register.md) have conditional approval, including 73 shared decisions covered by [Kinza’s eight responses](docs/joint-review.md). [Q1–Q12](docs/university-clarifications.md) remain pending.

## Isolated backend verification

Use the existing backend dependencies and Node 24.24 (native Argon2id). From backend run `npm run db:validate`, `npm run db:generate`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `npm test`. From the repository root, with the [fixture prerequisites](infra/postgres/README.md), run `bash infra/postgres/test.sh`. This creates a fresh isolated test project, deploys twice, explicitly seeds twice and runs database, authentication, Admin, SMTP and Teacher bank tests. Do not run the mutation suite against persistent databases.

The standalone server requires an externally supplied random AUTH_MAC_KEY (at least 32 characters) and an exact HTTPS AUTH_ORIGIN without a trailing slash. Keep private settings outside Git. The fixture uses ephemeral values. Direct WSL database access, development activation, external SMTP and full application Compose startup remain deferred. Health behavior is unchanged.

## Assignment 2 backend increment

Admin account and settings operations, durable authentication mail and Teacher draft authoring are implemented for review. See the [frontend handoff](docs/staff-integration.md) and [database limitations](docs/database-design.md#assignment-2-backend-increment). No execution workers, publication, AI judgments, assessments or student submission routes run yet.

Use the locked backend packages and have both fixture images available locally, including `axllent/mailpit:v1.27.8`. The root verification command above starts a private catcher with no published ports. Only the separate development service publishes SMTP and the viewer on loopback ports 1025 and 8025. Use synthetic recipients only. Never forward this inbox or its links.

For a future authorized development launch, supply two independent cryptographically random 32-byte keys encoded as 64 hex characters in the server environment as `MAIL_KEY` and `CASE_KEY`. Keep them separate from `AUTH_MAC_KEY`. Preserve them securely across restarts. Missing keys disable the corresponding features. Set `SMTP_HOST=127.0.0.1`, `SMTP_PORT=1025` and `SMTP_FROM=service@example.test` for the WSL catcher if reachable. In Compose use host `mailpit`. Omit SMTP credentials for the catcher. External SMTP requires authenticated TLS on 465 or STARTTLS on 587 with environment-only `SMTP_USER` and `SMTP_PASSWORD`. Verify network reachability separately before use. Do not add these runtime values to the strict database settings files.

### Teacher assessment drafts · 2026-12-15

Teacher draft configuration, assignments and held mail intents are available under `/api/v1/teacher/tests`. See [Kinza’s handoff](docs/staff-integration.md#teacher-assessment-drafts) and [implementation status](docs/database-design.md#assessment-implementation-status). Use the disposable fixture above. Keep AUTH_MAC_KEY stable because assessment code recovery depends on it. Assignment writes require MAIL_KEY. Publication and Student participation remain blocked pending isolated execution and verified problem versions.
