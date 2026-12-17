# CodeVerdict
AI-powered online code judge platform for programming assessments, automated code execution and intelligent evaluation.

## Assignment 2 local integration

Use this checkout for the backend and a separate frontend checkout for Kinza. Each developer creates their own private state once. The existing development database remains unauthorized. Never set the activation flag for this workflow.

From the repository root on Ubuntu WSL, use Linux Node 24.24, npm 11, OpenSSL and local Docker Compose with the default Unix socket. Reserve loopback ports 3000, 8025 and 5173, plus 5433 for disposable tests. On a fresh checkout only, with install approval, prepare the pinned dependencies and images. Skip installation if already present.

```bash
docker pull postgres:17.12-bookworm
docker pull axllent/mailpit:v1.35.1
(cd backend && npm ci)
```

Run once, stopping on any error. Setup explicitly provisions a fresh, project-specific volume, deploys migrations, seeds essentials and starts the services. Keep the ignored `.env.integration/` directory private and together with its volume. Never copy it to another machine.

```bash
(cd backend && npm run db:generate)
node backend/scripts/integration.mjs init
node backend/scripts/integration.mjs setup
curl -fsS http://127.0.0.1:3000/api/v1/health
```

| Operation from repository root | Command |
| --- | --- |
| Start after stop | `node backend/scripts/integration.mjs start` |
| Stop, preserve data | `node backend/scripts/integration.mjs stop` |
| Restart after backend source edits | `node backend/scripts/integration.mjs restart` |
| Audit provisioned roles with API stopped | `node backend/scripts/integration.mjs provision` |
| Deploy with API stopped | `node backend/scripts/integration.mjs migrate` |
| Repeat essential seed with API stopped | `node backend/scripts/integration.mjs seed` |
| Unit tests | `(cd backend && npm test)` |
| Disposable DB and mail tests | `bash infra/postgres/test.sh` |
| HTTPS smoke after [TLS preparation](docs/auth-integration.md#local-https-for-assignment-2) | `node backend/scripts/check-https.mjs` |

For maintenance run stop → migrate → seed → start. Start and restart never migrate or seed. Use [Mailpit](http://127.0.0.1:8025/) only for synthetic mail on a trusted local machine. Browser calls go through [Kinza's HTTPS proxy](docs/auth-integration.md#local-https-for-assignment-2). The API base is `http://127.0.0.1:3000/api/v1`. Health reports process availability after startup checks. The smoke test exercises live database access.

See [isolation, prerequisites and recovery limits](infra/postgres/README.md#persistent-assignment-2-integration). This local workflow still uses host tooling. Full Docker-only PBL startup and demo data remain pending.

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

Use the locked backend packages and have both fixture images available locally, including `axllent/mailpit:v1.35.1`. The root verification command above starts a private catcher with no published ports. The separate development model declares loopback ports 1025 and 8025. The persistent integration gateway publishes only the viewer for mail. Use synthetic recipients only. Never forward this inbox or its links.

For a future authorized development launch, supply two independent cryptographically random 32-byte keys encoded as 64 hex characters in the server environment as `MAIL_KEY` and `CASE_KEY`. Keep them separate from `AUTH_MAC_KEY`. Preserve them securely across restarts. Missing keys disable the corresponding features. Set `SMTP_HOST=127.0.0.1`, `SMTP_PORT=1025` and `SMTP_FROM=service@example.test` for the WSL catcher if reachable. In Compose use host `mailpit`. Omit SMTP credentials for the catcher. External SMTP requires authenticated TLS on 465 or STARTTLS on 587 with environment-only `SMTP_USER` and `SMTP_PASSWORD`. Verify network reachability separately before use. Do not add these runtime values to the strict database settings files.

### Teacher assessment drafts · 2026-12-15

Teacher draft configuration, assignments and held mail intents are available under `/api/v1/teacher/tests`. See [Kinza’s handoff](docs/staff-integration.md#teacher-assessment-drafts) and [implementation status](docs/database-design.md#assessment-implementation-status). Use the disposable fixture above. Keep AUTH_MAC_KEY stable because assessment code recovery depends on it. Assignment writes require MAIL_KEY. Publication and Student participation remain blocked pending isolated execution and verified problem versions.

## Assignment 2 background checkpoint

Use [the route inventory and migration handoff](docs/api-contract.md#kinzas-backend-update) for existing integrations. The [VM proposal](docs/assignment2-vm.md) is pending. No public test, runner or external AI call is enabled. For isolated database verification with the local prerequisites above run `bash infra/check-background.sh`. It generates a fresh project and private credentials, verifies provisioning and migrations, seeds twice, runs tests and removes only that fixture.

### Fresh container delivery preview · OPS-01/02, DATA-01

Separate from integration and development. Requires modern Docker Compose supporting !reset, a Linux shell, unused project name cvdelivery, ports 3100 and 8125 and permission to download images and build dependencies. The overlay removes DB port publishing. Keep the generated file private and stable. Never run Compose config without --quiet or --services on it. Use a fresh private directory outside the repository. Stop if it already exists. See the [tested disposable commands and acceptance checklist](docs/assignment2-delivery.md).

~~~bash
set -eu
umask 077
mkdir -m 700 "$HOME/.cvdelivery"
docker run --rm -i --network none node:24-bookworm-slim@sha256:987aaf3d2df4ec9686fff519d7a4f88b30843b1eed8576c14a045db49fcced96 node --input-type=module < infra/delivery-env.mjs > "$HOME/.cvdelivery/env"
cv_delivery() {
  docker compose --env-file "$HOME/.cvdelivery/env" -p cvdelivery -f compose.yaml -f infra/queue.yaml -f infra/backend.yaml "$@"
}
cv_delivery --profile tools config --quiet
cv_delivery build api migrate
cv_delivery up -d --wait db
cv_delivery run --rm -T db-provision </dev/null
cv_delivery run --rm -T migrate
cv_delivery run --rm -T db-provision </dev/null
cv_delivery run --rm -T seed
cv_delivery run --rm -T unit
# Only for a dedicated demo database
cv_delivery run --rm -T demo
cv_delivery up -d --wait
curl -fsS http://127.0.0.1:3100/api/v1/health
~~~

On subsequent starts reuse the function and file, then run `cv_delivery up -d --wait`. Use `cv_delivery stop` to preserve data. Mailpit viewer uses 8125. Set the frontend proxy target to 3100 only for this preview. The normal integration ports remain unchanged. The optional demo creates teacher1 through teacher2 and student1 through student10 at example.test with individual DEMO_TEACHER_1 … 2 and DEMO_STUDENT_1 … 10 passwords. Adjust DEMO_OPENS and DEMO_CLOSES before first seed if necessary. The generator uses a one-day window. Reruns do not rotate secrets or move the exam. No verified cases, sample grades or published exams are implied. Frontend and verified execution images remain missing. This preview does not satisfy complete Docker-only startup.

### Disposable container integration tests · QA-02/07/08/09/13

After building the tools target with `cv_delivery build migrate` above, run `bash infra/check-delivery.sh` from the repository root. Requires Docker Compose with !override support, Bash, the built codeverdict-tools:a2 image, PostgreSQL and Mailpit images. This preview uses no host Node or npm. The script generates separate throwaway secrets, creates a random project, removes test port bindings, uses a tmpfs database and an internal Mailpit service, checks database roles, deploys twice, seeds twice, runs the PostgreSQL suite and rechecks provisioning. Use the script only for disposable data. Never attach the verification overlay to an existing project. Use `cv_delivery run --rm -T unit` separately for unit tests. The container suites passed 117 unit and 20 integration tests on 16 December 2026. The local alternative remains `bash infra/check-background.sh`.

### Assignment 2 academic execution

See [the backend journey and API requests](docs/api-contract.md#academic-api-exercise-for-kinza--17-december-2026). Use only team-authored programs and throwaway accounts. The WSL worker controls Docker Desktop, which grants broad host authority. The Express container has no Docker socket. The fixture uses temporary PostgreSQL storage and loops back to Redis on 6379 and PostgreSQL on 5433. Stop if those ports are occupied. Never point the fixture at the development database.

### Full synthetic demo launcher

From WSL, run `bash infra/assignment2.sh`. It builds the locked backend and the unmodified frontend at a4130e4, then starts a disposable Compose project and a trusted WSL runner. Prerequisites include Docker Desktop, the cached sandbox images, Git access to the frontend branch, OpenSSL, curl, Node 24 and installed backend dependencies. Reserve 5173, 8125, 5433 and 6379 on loopback. Do not run the journey fixture at the same time.

The launcher generates private credentials and a temporary self-signed certificate. It reports the temporary environment file location after processing the seed. Use https://localhost:5173 and Mailpit at http://127.0.0.1:8125. Sign in as fixture@example.test with ADMIN_PASSWORD or teacher1@example.test and student1@example.test with DEMO_TEACHER_1 and DEMO_STUDENT_1. Use a student from 4 through 10 for a fresh attempt. Wait for verification and sample grading before using the accounts. Ctrl+C stops the disposable demo and removes its temporary files.

The mock AI is for integer pairs. The WSL runner has host Docker authority. The launcher does not mount the Docker socket into Compose. The published frontend still disables Run and Submit. See the API exercise for the execution path.
