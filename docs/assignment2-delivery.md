# Assignment 2 delivery check · 16 December 2026

Scope follows the current backend checkpoint and PBL §§1–9. The source specifies whole-project acceptance. This remaining checklist groups those requirements for the team.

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

## Remaining acceptance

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
