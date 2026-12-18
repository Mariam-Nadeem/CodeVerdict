# Assignment 2 delivery check · 16 December 2026

Scope follows the current backend checkpoint and PBL §§1–9. The source specifies whole-project acceptance. This remaining checklist groups those requirements for the team.

## Current handoff

For a fresh synthetic demo use `bash infra/assignment2.sh`. For Kinza's existing database, keep the original project and credentials and use the [in-place upgrade](api-contract.md#kinzas-backend-update). The full backend regression command is `bash infra/check-delivery.sh`. See [database evidence](evidence/startup-upgrade.txt), [abrupt recovery and API journey evidence](evidence/assignment2-journey.txt) and [mock AI prompt evidence](assignment2-ai-evidence.md).

Current Assignment 2 backend gap closure (18 December): use the documented [aggregate Docker suite](../README.md#assignment-2-backend-automated-tests), the [backend requirement checklist](assignment2-backend-checklist.md), and the [new test evidence](evidence/assignment2-backend-completion.txt). The older phase checklist below tracks wider final-PBL work and should not be read as the Assignment 2 backend status.

## Isolated reproduction

From the repository root with Docker Desktop running in WSL, Bash and a clean shell without Compose or application overrides. Reserve 3100 and 8125 on loopback. Stop if the project name or volume already exists. Use the README's pinned Node container instead of the local Node generator below on Docker-only hosts. Never point these commands at persistent data.

```bash
set -e
umask 077
w=$(mktemp -d /tmp/cva2XXXXXXXX)
node infra/delivery-env.mjs > "$w/env"
unset AI_ENDPOINT AI_MODEL AI_KEY AI_APPROVED_SHA256
cv_delivery() {
  docker compose --env-file "$w/env" -p cva216verify -f compose.yaml -f infra/queue.yaml -f infra/backend.yaml "$@"
}
cv_delivery build api migrate
cv_delivery up -d --wait db redis mailpit
cv_delivery exec -T redis redis-cli ping
cv_delivery run --rm -T db-provision </dev/null
for job in migrate db-provision seed seed demo demo; do
  cv_delivery run --rm -T "$job" </dev/null
done
cv_delivery up -d --wait
cv_delivery ps
curl -fsS http://127.0.0.1:3100/api/v1/health
curl -fsS http://127.0.0.1:8125/livez
node infra/check-delivery-api.mjs "$w/env"
docker run --rm -i --network none --read-only codeverdict-api:a2 node --input-type=module < infra/check-runtime.mjs
cv_delivery run --rm -T unit
bash infra/check-delivery.sh
# Only for this fresh, disposable project
cv_delivery down -v
unlink "$w/env"
rmdir "$w"
```

## Observed results

Both images built with the reviewed lockfile. The API, gateway and background worker use the same runtime. Keep the tools image private because it contains test fixtures and the seed source. The runtime check scans /app for selected demo markers, private key headers, sensitive filenames and seed modules. It verifies non-root execution and tests provider construction offline. This targeted check cannot rule out arbitrary embedded secrets. This branch tracks only frontend/.gitkeep. Check Kinza's built assets during joint integration.

All 117 unit and 20 integration tests passed after the build. An earlier run overlapping the build had two timeouts and a readiness failure. Run suites sequentially. Eight migrations applied on the fresh test DB, zero pending on repeat. Both seed modes ran twice and database assertions covered the single essential seed and unpublished demo. The pg concurrent-query deprecation warning remains.

DB, Redis, Mailpit and API reported healthy. Redis returned PONG on its own internal network. No queue consumer or execution was tested. Gateway and background were running without dedicated health probes. API health and Mailpit liveness passed through the gateway. The smoke script uses disposable credentials over loopback, exercises CSRF bootstrap, login and identity for all roles, reads Admin settings and Teacher tests and checks Student denial on Admin settings. The worker had no live AI settings. Synthetic configuration validation cannot confirm provider credentials or availability.

## 16 December acceptance checklist

This checklist records the scope at the first delivery checkpoint. The dated test results below record later verification and current gaps.

- [ ] OPS-01/02, JOB-01–03, SEC-02/03. Use decision 37 on Docker Desktop, verify isolation, resource limits, teardown and recovery for all three languages, then integrate queue and execution. Include frontend, runner and health checks in one-command Compose startup.
- [ ] REF-01, DATA-01/02. Verify all ten problem references and 2 public plus 8 hidden cases per problem, approve cases, publish a timed assigned test with code and generate varied real submissions. Repeat the full seed.
- [ ] ADM-01, SUB-02. Resolve [Q12 retention and Q2/Q3 expiry](university-clarifications.md), including missing drafts, active submissions and exhausted caps. Verify deletion and expiry against the agreed rules.
- [ ] AUTH-01/02, EDU-01/02, STU-01, UI-01, RUN-01, GRADE-01/02, STAT-01, MAIL-01. Coordinate frontend integration with Kinza. Exercise the complete browser journey, scoring, overrides, release, standings, exports and mail.
- [ ] AI-01–05. Verify approved generation, reference checks, grading, flags, audit and fallback end to end with mocks. Keep live evaluation separate pending privacy review and authorization.
- [ ] QA-01–15, PERF-01, CI-01. Complete endpoint and hidden leak matrix, hostile execution and verdict suites, Playwright, ZAP, dependency and image scans, 50-student simulation and reports. Enforce ≥70% backend line coverage and mock-only AI in push and PR CI, with an AI step and main-only image publication.
- [ ] DOC-01/02, LOG-01/02, REP-01–03, DEL-01–03. Review evidence and test case table, record corrections, finish setup and troubleshooting, responsible AI and security reports, CI link and live demo.

## 16 December checkpoint handoff

Mariam accepted b42bf57 and 2894b9c within verified scope and reported 137 passing Docker backend tests. Kinza reported 77 frontend passes and ongoing integration. Published c974690 predates the reported scope. See the [results link discrepancy](api-contract.md) and [blocked VM preflight](assignment2-vm.md). No browser acceptance or fresh-clone proof. The checklist above spans the whole PBL. Defer coverage targets, full CI/CD, ZAP and 50-student simulation to the weekend.

AI-01–05 live evaluation remains separate from mock-only tests. For an approved isolated development worker use NODE_ENV=development, AI_ENDPOINT (full HTTPS chat completions URL without credentials, query or fragment), AI_MODEL (exact deployed model supporting JSON object mode and temperature zero), AI_KEY (private bearer token) and AI_APPROVED_SHA256 (comma-separated lowercase 64-hex fingerprint values without spaces for individually reviewed synthetic prompts). Enable Admin AI and authorize restricted egress and spend first. No provider or model selected. Keep credentials out of Git, screenshots and chat. Review synthetic correct, incorrect, hard-coded and generation payloads individually. Verify structured responses and flags, simulate outages offline and retain execution-only scoring. Inputs remain proposals until Judge approval and reference verification.

### 17 December isolated queue evidence

JOB-01–03 partial. `bash infra/live-queue.sh` exited 0 with cached images, host Node 24 and installed backend dependencies. The trusted host worker used BullMQ, Redis, Prisma and a temporary PostgreSQL execution_job table with a minimal version fixture. Captured rows below.

    state         fence  verdict
    succeeded     2      Accepted
    exhausted     3      Internal Error
    succeeded     2      Wrong Answer

Python recovered from one injected fault. Oversized source exhausted retries. C++ recovered from a manually expired lease. Temporary services stopped successfully. No process kill, full schema, student route, grade or per-case persistence proof. Keep execution gated.

## 17 December 2026 • Verified backend evidence

Mariam accepted e99935e within its tested scope. Checkpoint 71c721a connects the disposable API fixture to BullMQ and Docker. Later runs extend the fixture with mock-only AI and expiry. See [journey output](evidence/extended-journey.txt), [regression summaries](evidence/regression.txt) and [runner output](evidence/runner.txt). The text files contain selected command output with terminal color and temporary resource names excluded. Human review pending.

* QA-04/05, JOB-01–03, SEC-02/03. `node runner/verdicts.ts` and `node runner/check.ts` passed. All seven program verdicts in Python, JavaScript and C++ plus an invalid worker request. Restriction probes include bounded child processes and disk writes. These controlled examples do not certify arbitrary hostile execution.
* QA-01–09, SUB-01/02, AI-01–05, MAIL-01. `CV_RECOVERY=yes bash infra/academic.sh` passed. Real Express routes through Supertest, PostgreSQL, Redis, BullMQ, Docker, Mailpit and a local model double. SIGTERM during a lease and a successful retry were verified. The test updates the disposable participant deadline and expiry schedule, calls the expiry handler twice and checks exactly one new submission. It advances the assessment close time before release. It directly invokes the AI and mail handlers. Student response checks include a hidden sentinel, role denial and unreleased results. Full browser, logging and prompt leakage coverage remains open.
* QA-15. Docker tools image built from current backend sources. Serial Vitest with `--configLoader native --no-cache --maxWorkers=1` passed all 120 unit tests. `CV_TOOLS_TAG=delivery bash infra/check-delivery.sh` passed 20 integration tests plus repeated migration, draft seed and privilege checks. Existing 137 tests included. TypeScript, ESLint and targeted Prettier checks passed. The PostgreSQL adapter emitted a concurrent-query deprecation warning.

### Synthetic stack test • DATA-01/02, OPS-01, AI-01–05

`CV_SMOKE_ONLY=yes bash infra/assignment2.sh` exited 0. [Output excerpts](evidence/seed.txt) cover the unchanged a4130e4 frontend build served over HTTPS, API sessions, Mailpit readiness, ten published problems, one five-problem assessment, three sample submissions and a second activation with the same counts. Two frontend entry assets also returned non-HTML content and lacked the checked key and protected-field names. The disposable project was removed after testing.

Each Python reference passed two public checks, produced expectations for eight hidden inputs and passed the complete revision before publication. The demo uses an 80% execution and 20% mock weighting. Samples run on the first problem and include one constant-output flag. No live model was contacted. Additional JavaScript and C++ seed variants were not exhaustively verified. Case review and the 11-case reverification in the journey are separate from the ten seeded exercises.

The launcher uses Docker Compose for application services and a WSL process for Docker control. Docker-only startup still requires an approved runner boundary. Do not mount a daemon socket into the API, web gateway or background process. The end-to-end API journey uses a disposable fixture and is separate from the HTTPS login checks. QA-08 browser acceptance remains pending frontend integration. The restart exercise covers SIGTERM. Hard process death, aggregate resource protection, hostile workloads, full leak analysis and performance remain open.

### Kinza handoff at d684046 • 17 December

Commands checked against scripts. Use the [README prerequisites](../README.md#assignment-2-local-integration) and run from the repository root in clean WSL with live provider variables unset. Stop on errors. Choose one stack at a time.

* For a fresh private integration project only, run `(cd backend && npm run db:generate)`, then `node backend/scripts/integration.mjs init` and `node backend/scripts/integration.mjs setup`. Setup migrates, seeds essentials and starts services. For an existing project use the [upgrade sequence](api-contract.md#kinzas-backend-update). Routine startup is `node backend/scripts/integration.mjs start`. Execution stays disabled.
* For the disposable graded demo run `bash infra/assignment2.sh`. It provisions, runs deploy-test, seed-test and demo-test, then activates samples with the worker. No manual database commands. Open https://localhost:5173 after activation. Use Ctrl+C to stop. For automatic smoke and teardown use `CV_SMOKE_ONLY=yes bash infra/assignment2.sh` instead.
* Run serially with installed backend dependencies. Unit suite `(cd backend && node_modules/.bin/vitest run --configLoader native --no-cache --maxWorkers=1)`. Disposable DB suite after the demo build `CV_TOOLS_TAG=delivery bash infra/check-delivery.sh`. For the separate journey build `docker build -f backend/Dockerfile --target tools -t codeverdict-tools:activation .` then run `CV_RECOVERY=yes bash infra/academic.sh`.

[New QA-02 evidence](evidence/access.txt) covers wrong roles and two ownership checks. Docker access was denied during this review. Earlier stack results above remain historical. The 16 December checklist predates the verified seed and journey.

Remaining acceptance priorities for this handoff

1. QA-08/03. Coordinate Run and Submit with Kinza, then exercise login through release in-browser and scan failed hidden cases, errors and assets for leaks.
2. QA-02/03. Complete positive and negative route coverage with real DB sessions, including cross-student drafts, results and submissions. Check prompt and log isolation.
3. QA-05/07. Check peer survival, abrupt worker loss and mail retry recovery in disposable infrastructure. Confirm outstanding expiry and retention decisions before acceptance.
4. QA-15, REP-01–03. Review evidence together and record actual reviewers. Whole-project requirements remain separate from this handoff.

### Database upgrade checkpoint · OPS-01/02, REF-01, QA-13/15

The 37-relation schema matches the first eight migrations. `202612170001_activation` adds the checked `app.verified_publication` view and its runtime grant, Run request/result columns and the assessment publication grant. Building a backend image does not deploy this migration. The provisioning audit accepts the old inventory for maintenance. API startup correctly rejects it.

`CV_TOOLS_TAG=delivery bash infra/check-delivery.sh` passed the in-place upgrade with an existing Admin, then started a separate tmpfs database and deployed all nine migrations. A repeat deploy found zero pending migrations in both fixtures. Repeated seeds and all 20 database integration tests passed. Keep Kinza's existing project and credentials and use the [upgrade commands for its launcher](api-contract.md#kinzas-backend-update). See [test output](evidence/startup-upgrade.txt).

### Dedicated runner checkpoint · Decision 37, JOB-01–03, SEC-02/03

At d684046 the synthetic demo reached the real runner through `backend/scripts/academic-worker.mjs`, a host WSL process. `infra/assignment2.sh` now builds and starts the `runner` service declared in `infra/runner.yaml`. The service runs `runner/service.ts` and uses the pinned Docker client through its sole daemon socket mount. BullMQ carries job UUIDs over internal Redis. PostgreSQL owns lease and result state. The API, web, background worker and student containers have no socket mount.

The synthetic Compose deployment brought the services up healthy, verified all ten references, ran seed activation twice without duplicates and stored Accepted, Wrong Answer and Compilation Error with mock AI. The first extended HTTPS test stopped on a CSRF client error after the seed and role checks passed. The subsequent parallel run stopped during reference seeding. See [captured results](evidence/compose-runner.txt).

### Academic journey and abrupt recovery

`CV_RECOVERY=yes bash infra/academic.sh` exited 0. After SIGKILL during a live reference lease, the dedicated runner restarted, recovered one accepted job with a higher fence and left no project sandboxes behind. The same API journey passed database-backed authorization, reference and assessment publication, Run and Submit, grading, rejudge, override, expiry, results release and Mailpit delivery. The hidden sentinel check covered Student responses, including the hardcoded submission that echoed other inputs. See [captured output](evidence/assignment2-journey.txt) and [mock AI evidence](assignment2-ai-evidence.md).

### 18 December delivery verification

| Requirements | Check | Observed result |
| --- | --- | --- |
| OPS-01/02, DATA-01/02 | Docker-only startup and repeated demo seed from a clean checkout | All nine migrations applied. Ten reference problems verified, two seed passes with the same inventory, and three real sample verdicts with mock assessments. |
| RUN-01, SUB-01, SEC-03, QA-02/03 | Real HTTPS API on the seeded stack | Admin, Teacher and Student session checks passed. Python Run passed both public cases and C++ Submit passed all ten cases. The student could not access unreleased grades. Checked built assets for protected markers. Only the dedicated runner had a Docker socket mount. |
| OPS-02, QA-13 | In-place upgrade in a separate disposable database | Activation migration promoted the audited 37-relation schema to 38 and kept the same Admin. A second deploy had no pending migrations. |
| JOB-03, QA-02/03/06/07 | Dedicated runner recovery and academic API journey | SIGKILL recovery, authorization, hidden sentinel checks, AI case approval, expiry, rejudge, override, release and Mailpit passed. |
| QA-04/05/07/15 | Container regression and runner probes | 20 database integration tests and 179 unit tests passed, including SMTP retry. All seven student verdicts passed in Python, JavaScript and C++, plus the platform fault check. Containment and concurrent peer checks passed. TypeScript, ESLint, Prettier and build passed. |

See [final test output](evidence/assignment2-final.txt). Browser acceptance with Kinza, university policy clarifications and any approved live AI evaluation are open. The demo serves the pinned frontend build and verifies execution through HTTPS API requests. CI/CD, ZAP, 50-user simulation and coverage remain final-PBL work.

### Admin diagnostics, CSV export and whole-problem rejudge

The consolidated run verified the upgrade from c529d11, 179 unit and 20 database integration tests, and the dedicated-runner journey. Admin-only diagnostics read live queue and runner status. An owner exported final grades with formula text neutralized and scoped a batch rejudge to the corrected published revision. Concurrent duplicate requests created three jobs total, and the original override remained in effect. See the [current API contract](api-contract.md#admin-judging-and-teacher-operations--adm-01-rel-01-edu-02) and [test output](evidence/assignment2-operations.txt).

### Kinza integration handoff · checkpoint 932db6a

Apply `202612180001_rejudge_versions` through the existing migration runner before restarting services. Preserve the current project volume, private environment files and credentials; the migration preserves existing rows. For the `integration.mjs` project, use `node backend/scripts/integration.mjs stop`, `(cd backend && npm run db:generate)`, `node backend/scripts/integration.mjs migrate`, then `node backend/scripts/integration.mjs start`; confirm `curl -fsS http://127.0.0.1:3000/api/v1/health`. For the delivery overlay, use its existing `cv_delivery` function: `cv_delivery stop gateway api background`, `cv_delivery build api migrate`, `cv_delivery up -d --wait db`, `cv_delivery run --rm -T db-provision </dev/null`, `cv_delivery run --rm -T migrate </dev/null`, `cv_delivery run --rm -T db-provision </dev/null`, `cv_delivery up -d --wait`, then `curl -fsS http://127.0.0.1:3100/api/v1/health`. Full sequence is documented in [Kinza's backend update](api-contract.md#kinzas-backend-update).

Teacher submission detail now returns `publishedVersionId` (UUID, the assessment's pinned published problem version). Pass it directly as `targetVersion` to POST `/api/v1/teacher/submissions/{id}/rejudge` or POST `/api/v1/teacher/tests/{id}/problems/{problemId}/rejudge`; existing ownership and verified-publication validation still applies. New operation endpoints include GET `/api/v1/admin/judging`, GET `/api/v1/teacher/tests/{id}/results.csv`, POST `/api/v1/teacher/tests/{id}/problems/{problemId}/rejudge`, and GET the same rejudge path with `?targetVersion={uuid}` for progress. See the response shapes in the [API contract](api-contract.md#admin-judging-and-teacher-operations--adm-01-rel-01-edu-02).
