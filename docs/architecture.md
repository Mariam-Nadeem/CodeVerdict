# Phase 1 architecture

The [decision register](decision-register.md) records conditional design approval for all 95 decisions, including Mariam’s 22 and the 73 [joint decisions](joint-review.md). All row conditions and Q1–Q12 remain open. The services, controls and directories below describe future work. No implementation or verification is claimed.

## Authentication responsibilities

- Kinza owns the complete authentication frontend, including login, registration, separate Admin login, forgot/reset password and email verification pages, form validation, protected routes, role-based navigation and authentication API integration.
- Mariam owns authentication APIs, password hashing, sessions and tokens, database operations, email verification and password reset logic, email delivery infrastructure, backend validation and authorization.
- Both own end-to-end authentication integration testing (AUTH-01/02, STU-01, MAIL-01, QA-02/07/08/09). Backend authorization is authoritative. Frontend route guards cannot enforce server permissions.

## Repository and services

| Path | Responsibility |
| --- | --- |
| frontend/ | React, TypeScript, Vite and Tailwind UI with Monaco editing, autosave and submission status. |
| backend/ | Express API, server authorization, timing, grading and release rules, Prisma schema, migrations and seeds. |
| worker/ | BullMQ consumers for execution orchestration, external comparison, AI assessment and Nodemailer delivery. |
| runner/ | Private execution service controlling disposable Docker sandboxes. |
| shared/ | TypeScript contracts and validation schemas. Expose only browser-safe types to the frontend. |
| prompts/ | Versioned judge and test assistant templates without private case data. |
| tests/ | Cross-service fixtures, Playwright flows, security and load checks. |
| docs/ | Requirements, decisions, API contract and AI usage history. |
| .github/workflows/ | GitHub Actions checks under CI-01 and QA-14. |

Docker Compose should start the UI, API, worker, runner, PostgreSQL, Redis and development Mailpit with health checks. Plan for migrations and idempotent essential seeding before accepting work. Run a documented migration command in a one-shot container as part of startup. Provide separate repeatable essentials and explicitly requested demo seed commands in containers. Enforce DATA-01/02 including production password refusal. Configure services through environment settings and provide a mock provider for tests. Use named PostgreSQL storage, multi-stage non-root web images, prebuilt runner images and an exhaustive placeholder .env.example. No host application tools or outsourced execution.

## Data and integration

PostgreSQL is the authoritative persistent store in the approved design. Store identities and roles, problem versions, protected cases and references, starter code, test assignments and timing, drafts, immutable submitted source, attempts, verdicts, scoring configuration, AI audit metadata, teacher changes, release state and delivery records. Restrict access by service responsibility. Redis carries BullMQ work identifiers. Losing queue state should leave enough database state to recover pending work.

Kinza's UI and Mariam's API should agree on [request and response shapes](api-contract.md) before integration. The browser sends language, source and resource IDs. The API derives identity from authentication, checks access and server time, and returns only allowed fields. The integration design uses revision checks on autosave and polling for asynchronous status. A stale draft must never replace submitted source.

## Server and browser boundaries

- Express owns email verification, password reset, Argon2id with parameters pending benchmarking, revocable secure sessions, CSRF checks, login throttling, server role and object checks. Separate Admin login UI. Invalidate sessions on deactivation. Audit logins, user mutations, settings, releases, overrides and rejudges without secrets. Admin sets policy ceilings and non-secret email options, SMTP credentials stay in environment.
- Use parameterized Prisma operations, schema and upload limits, safe archive extraction, sanitized Markdown, escaped diagnostics and AI text, security headers and CSV formula protection. Review the full OWASP Top 10. Show friendly errors and structured leveled logs with opaque IDs. Health probes cover DB, queue and runner. Admin sees worker heartbeats, backlog and failures.
- Teacher bank versions include PROB-01, marking notes, comparison and judging settings. Validate limits against platform policy and case counts at publication. Execute reference on every case within limits, bypass early stop for verification. Bind success to immutable problem, cases, limits and reference versions. Edits invalidate verification. Pin test versions and explicitly target corrected versions on rejudge.
- Students see AI-use notice, assigned/available tests and join by eligibility or validated code and optional hashed password. Rate-limit joins. Proposed states are upcoming before opening, eligible before explicit start within the window, active after start and finished at deadline or close. Use database time, proposed deadline min(close, start + duration). UI counts down from server timestamps and refreshes on reconnect. Derive attempted from submission and solved from Accepted provisionally. Render UI-01 and RUN-01 responsively.
- Save drafts by student, test, problem and language with revisions. Under the Q1 proposal, authorized Teachers can inspect unsubmitted drafts during and after. Persist deadlines and schedule expiry work with a restart sweep. Lock participation at expiry, capture the latest eligible saved revision for the persisted active language per problem at cutoff and deduplicate auto-submit using a durable key. Propose reserving one automatic attempt inside the cap, deduplicating unchanged work and deferring eligible snapshots behind active submissions. Recheck admission through a server-only expiry path. Resolve Q2–Q4 before implementation.

### Proposed ZIP controls

CMP-01 requires ZIP alongside JSON and CSV for bulk test case imports. For Decision 20, propose limiting compressed upload bytes and entry count, then enforcing per-file and total decompressed byte limits while streaming. Abort on overflow even if archive metadata understates sizes. Reject absolute paths, traversal segments and links before writing any files. Allow only expected regular files, validate their names, types, contents and case fields, and reject invalid archives without exposing case data in errors. Archive layout and numerical limits remain open.

## Jobs, results and recovery

1. Transactionally check membership, window, language and limits. Throttle runs per minute. Serialize submission admission per student/problem with a unique active slot and atomic attempt count. Save immutable source and config with pending outbox record. Public runs include optional custom stdin and never access hidden cases.
2. Dispatch IDs to separate BullMQ queues for runs, submissions, reference checks, rejudges, AI, expiry and delivery. Bound concurrency per pool to preserve HTTP capacity. Use leases, heartbeats, fenced writes and unique completion keys per logical judgment. Reconcile pending and expired work after crashes or Redis loss. Retry Internal Error with bounded backoff, then expose infrastructure failure to staff for recovery without charging attempts or grading as wrong. Rejudge batches track progress per submission and retain prior results and overrides for review.
3. Private runner compiles if needed and executes once per selected case per JOB-01 and SEC-02. Collect bounded streams, exit status and resource metrics. Trusted worker compares stdout with expected output per CMP-01, maps JOB-02, stops early only when configured and records skipped cases separately. Persist execution before AI. Poll queued/running/finished and show SUB-01 independent of release.
4. The interim policy (Q9) skips provider calls when Admin disables AI or weights are 100/0. Otherwise after execution send only AI-01 fields to the configured judge. Minimize source metadata, screen all free text including notes, comments and literals for identifiers and protected case content. Withhold unsafe payloads and use execution-only scoring with manual review when unavailable. Separate instructions from untrusted data, use versioned CLEAR, role and few-shot prompts. Validate schema, enums, ranges and lengths before accepting an assessment. Keep model, template version and raw response in restricted audit storage separate from accepted data. No provider tools or grading authority. Retry transient failures and invalid output finitely, mark unavailable and use execution alone with manual review on exhaustion. Respect Admin disable and 100/0 scoring.
5. Compute execution points from weighted eligible passes or full marks only for all required passes. Subject to Q5–Q7, apply the planned normalization and problem weights to combine AI and execution, retain both and a separate combined verdict. Flag any AI-02 finding or strong disagreement even on all passes. Track best/last selection and optional wrong-attempt penalty. Teacher resolves flags, overrides and adds feedback with audited history. Recompute STAT-01 and staff standings from versioned results. Separate release switches for results and enabled standings, AI feedback requires additional permission. Export authorized CSV only.
6. For AI authoring, use statement and screened verified reference to request inputs only. Validate constraints and size, ignore offered answers and derive expectations through isolated reference runs. Require individual judge approval and visibility choice, then repeat publication checks. Apply AI-04 validation and unavailability handling. Keep existing cases and reference outputs out of prompts.
7. Persist mail intent alongside each triggering event (see [mail matrix](api-contract.md#mail-matrix)). Nodemailer sends asynchronously via environment SMTP to Mailpit in development. Deduplicate intents, retry transient failures, record sent/failed attempts and allow staff recovery. Ambiguous SMTP acknowledgments can cause duplicate delivery. Never roll back the action or log tokens.

## Trust boundaries and open risks

- Treat browsers as untrusted. Enforce ownership, role, timing and release on every relevant API request. Use separate student projections even after release.
- Only the runner should control Docker. Never grant the web application socket access or a generic Docker proxy. Propose an authenticated worker-only interface accepting bounded jobs with fixed language profiles. The runner chooses images, commands, mounts and limits. Docker control can grant host-level power. Compromise could expose other services and data. Prefer a dedicated restricted daemon. Verify privileges, compilation isolation, bounded artifact transfer, limits and performance before acceptance.
- Treat compilation and execution as hostile. Require fresh disposable non-root, network-disabled containers, CPU and wall-clock limits, memory and process caps, bounded output, dropped capabilities, read-only base filesystem and limited writable scratch space. Exclude secrets, host control sockets and shared writable state. Enforce termination and cleanup on failure.
- A program can echo hidden input. Suppress hidden stdout, stderr, detailed diagnostics and private case-level signals. Students may see only failure and verdict for a failed hidden case. Providers receive no hidden case-level signals. Exclude private payloads from logs, email and CI AI steps. Assess timing and aggregate verdict leakage before choosing result granularity.
- External LLMs receive only approved fields. Decide source-sharing policy before enabling live providers. AI responses have no authority to release grades or execute actions.

## Verification and delivery design

Propose Vitest, Supertest and Playwright for §6 alongside the required ZAP baseline. Mock all LLM calls and block live test egress. Use fake transport for mail unit/integration tests. Propose one Compose command running a parameterized Playwright simulation against the website with mock judge and real Mailpit. Correlate QA-10–12 with persisted IDs, enqueue/claim/submit/verdict timestamps and catcher messages. Collect container metrics from trusted infrastructure outside web and sandbox. Run small in CI and report the 50-student scenario separately.

GitHub Actions on every push and PR follows CI-01 with containerized suites, coverage gate, static analysis and candidate image scanning before final build. Verify the published artifact matches the scanned build, rescan on change. Publish only on passing main. Proposed separate AI step suggests missing tests from sanitized coverage metadata, isolated from test execution and untrusted PR secrets.

## Remaining conditions

Use the [joint review](joint-review.md) for shared workflows and [university clarifications](university-clarifications.md) for Q1–Q12. The register governs ownership and conditions. Decision 69 requires an approved privacy-safe procedure and any necessary university clarification before separate real-model evaluation. Automated AI tests remain mock-only.

## Phase 2 local credential boundary

Mariam approved the [backend implementation direction](database-design.md#phase-2-backend-implementation-decisions--2026-12-15) separately from the conditional design register. Stage 1 covers configuration only (SEC-04/05, OPS-01/02, QA-01).

The trusted setup process generates 32 random bytes per password, encoded as 64 lowercase hexadecimal characters. Fresh files use the complete template. Legacy extension accepts the original generated layout and checks both stored bootstrap URLs before discarding them in memory. Other layouts require review. A trusted loader checks all six passwords for reuse. It derives one runtime or migration connection per environment. Production is unsupported.

| Target | Development | Test |
| --- | --- | --- |
| wsl | 127.0.0.1 port 5432 | 127.0.0.1 port 5433 |
| compose | db port 5432 | db-test port 5432 |
| Database | codeverdict | codeverdict_test |

Pool and timing values must be positive canonical decimal integers. Stage 1 implementation ceilings for review are 20/10 connections, 30000 ms connect, 60000 ms statement, 120000 ms idle, 5000 ms per health setting and 60000 ms each for shutdown and startup. These validation limits are separate from the approved provisional defaults. The driver consumes these bounds at runtime.

Unit, watch and offline Prisma child processes receive only a fixed PATH and test NODE_ENV from the launcher. The scoped database environment builder rejects inherited overrides. The launcher passes one validated connection to each live child. Prisma config accepts only the scoped migration URL for online work. Runtime uses the app adapter schema and search path. Startup checks effective identity, database, ownership and permissions before serving. Development requires separate cutover permission. Same-user filesystem access and Docker administration remain trusted boundaries. Separate internal bridges were configured and the test bridge was inspected live. Host publication failed on this engine. See the [verification procedure](../infra/postgres/README.md).

Startup retries recognized transient failures with exponential delays from 100 to 1000 ms within the configured window. SIGINT and SIGTERM cancel startup and close HTTP intake. After 75% of the shutdown budget remaining connections are forcibly closed to leave time for database cleanup. A hard deadline bounds shutdown. The internal probe helper coalesces checks and caches bounded responses. It is tested separately and has no public route. REL-01 and shared health decisions remain open.

## Implemented backend identity slice

Mariam accepted Stages 2B–4 within their prior verified scope, including provisional 100–1000 ms retry, 75% drain cutoff and 500 ms query margin. The [identity migration](database-design.md) and [authentication handoff](auth-integration.md) describe the backend milestone Mariam accepted on 2026-12-15 within its tested scope. Decisions 9–13, 16–17 and 79 remain conditional.

The web process receives runtime credentials only. Node crypto uses asynchronous Argon2id (64 MiB, three passes, one lane, 16-byte random salt), with a dummy computation on missing identities. Benchmark before production. Session and purpose tokens use 32 random bytes and SHA-256 lookup digests. Provisional lifetimes are eight hours and 30 minutes. Login rechecks the account revision under lock. Consumption locks account then token, checks database time, advances the revision and invalidates sibling tokens and sessions. Future credential and status writers must follow this protocol. Authorization rechecks active state and revision per request. Resource checks remain the responsibility of each new feature.

Atomic 15-minute windows use HMAC subjects for email and connection IP. Six email attempts or 60 IP attempts per scope precede progressive pauses. Successful attempts also count. Review reverse proxy trust and shared campus NAT before deployment. The server requires exact HTTPS Origin and double-submit CSRF on mutations. Use a same-origin proxy and keep proxy logging free of cookies, tokens and payloads. See [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) and [CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

MAIL-01 now persists encrypted delivery intents with account changes. A background task in the API process claims them through PostgreSQL and sends through Nodemailer. Mailpit handles isolated simulation. The test collector remains injectable. Dedicated worker deployment, general job dispatch, external SMTP, key rotation, recovery UI and browser verification remain pending. See the [implementation status](database-design.md#assignment-2-backend-increment) and [integration details](staff-integration.md).

### Assessment draft boundary · EDU-01, MAIL-01, SEC-02/03

Teacher writes lock the owner account, check revision on PATCH, share the settings policy lock and lock eligible Student accounts. PostgreSQL commits the draft, version pins, assignments, encrypted mail intents and audit together. Only the owner detail response includes the decrypted access code. Assignment delivery waits for publication and rechecks live assignment, window, recipient and account eligibility. No assignment can currently reach SMTP.

Runner gate stopped on 2026-12-15. Compose has no dedicated restricted daemon or runner. Available Docker contexts were default and desktop-linux. No user Docker socket or dockerd-rootless.sh was found. The fixture daemon controls unrelated resources and cannot be trusted to isolate hostile execution. Establish a separate restricted daemon with enforced resource controls and a worker-only runner interface before execution. Keep its control endpoint away from API and sandbox containers. No sandbox, queue, verdict or reference execution evidence exists. Health remains unchanged.

### Execution checkpoint, 2026-12-16

See [runner preflight and installation proposal](runner-setup.md) for SEC-02/03 and OPS-01. Backend execution modules provide the database lease operations, an ID-only queue adapter interface, reference preparation, comparison and safe summary helpers. The standalone Redis Compose proposal disables persistence because PostgreSQL owns rediscovery. No live transport, worker loop, runner or new API is enabled. Publication remains gated.

JOB-02/03 update, 2026-12-16. BullMQ 6.7.15 is installed. The reference processor claims a PostgreSQL lease, renews every 15 seconds, aborts on renewal failure and fences completion. Only mock tests cover the processor. No live consumer, per-case persistence or publication is enabled. See the WSL blocker in runner-setup.md.

### Assignment 2 queue verification · JOB-03, OPS-01

See [engine comparison](engine-review.md). From the repository root run `bash infra/check-queue.sh` after backend dependencies, Node 24 and postgres:17.12-bookworm are available. The script starts only the cvqueue Redis service on its internal bridge and uses a disposable non-root client with read-only mounts. This is a development check requiring host dependencies. No port is published. Redis is ephemeral and PostgreSQL remains authoritative. The new pool reconciles one job kind every two seconds, uses bounded concurrency, discards queue results and closes on explicit shutdown. It is deliberately unstarted pending a verified processor. Production startup, real restart recovery under load and fresh-machine Docker-only delivery remain open.

### AI-01–05 and DATA-01 · isolated components

The internal adapter in backend/src/ai/provider.ts accepts trusted HTTPS chat-completion configuration and an explicit allowlist of reviewed prompt hashes. No endpoint, credentials, digest approvals or live calls are configured. Fail closed on new free text. A pattern check cannot establish anonymity. No student-supplied approvals. Keep the audit callback private. Persistence and worker wiring remain pending. Tests use a mock only.

CLEAR templates clear-judge-v1 and clear-input-v1 in backend/src/ai/judge.ts separate instructions and untrusted JSON with examples. The judge normalizes to 0–100, retries up to three attempts, preserves execution-only points on failure and flags review. A 40-point gap is a provisional threshold. AI issue codes and local constant-output or instruction patterns are review signals only. Human confirmation is required. Individual input review binds teacher and version but persistence, verification and addition to the bank remain pending. No generated expectations.

Demo proposal for Kinza, awaiting joint review. backend/src/db/demo.ts defines two teachers, ten students, ten integer-pair tasks and a five-problem assessment for the first teacher. Each task has three starters, two authored examples, a Python reference and eight unverified private input candidates. Render only the public examples. Use the API contract for payloads. Credentials, access code and demo window must be supplied at explicit seed time. The plan is separate from the working essentials seed. The sample sources have no verdicts until verified execution. No data was loaded into the shared environment.

### Assignment 2 background services · 202612160003_background

This supersedes the isolated-component status above. Human and frontend review pending. For SUB-02 and JOB-03 the transaction saving a draft also upserts one expiry schedule per participant and bank. The saved language is the active selection, with latest eligible edit fallback for legacy rows. The student account lock serializes saves and admissions. The database deadline freezes eligible drafts, with no browser timer or Redis dependency. The worker skips busy accounts, defers active submissions by ten seconds and writes an expiry outcome with the unique request key, pending job and encrypted receipt in one transaction. No submission consumer runs. One in-flight submission per student and bank spans exams. Successful platform completions consume the exam's cap. Exhausted platform jobs do not. A fixed one-minute run quota applies even to admitted requests that later return 503. Manual work remains gated. Q2–Q4 still require a switch-only selection contract and a policy for reserved capacity, especially cap one. No additional attempt is granted.

AI-01–05. The trusted finalizeSubmission adapter expects ordered IDs and verdicts, verifies the lease, derives weights from the pin and queues assessment within the caller's transaction. It is disconnected from live execution. PostgreSQL owns AI leases, encrypted outcomes, validated results, individual proposals and append-only encrypted raw replies. A worker runs one AI task at a time, independently of expiry. Each claim lasts 60 seconds. Reclaims increment a fence. After three interrupted claims the next claim uses no provider. The existing judge makes at most three calls per claim, with five-second timeouts, retry on invalid output and execution-only fallback. Only replies that reach the content validator have raw audit rows. Transport errors have no raw response. A crash after a provider call can lead to repeat billing. Repeated database or decryption failures require operator investigation. Monitor unavailable work before release.

AI_ENDPOINT, AI_MODEL, AI_KEY and AI_APPROVED_SHA256 are optional worker-only settings. Each comma-separated SHA-256 must cover the exact reviewed version, instructions and JSON data via fingerprint in backend/src/ai/provider.ts. Approve only synthetic prompts after reviewing all free text for identifiers, hidden material and credentials. The digest is an exact match control, not an anonymizer. No real provider approval or credentials exist in the repo. Local Compose and integration use internal networks with no provider egress. Enabling outbound service requires explicit approval, reviewed network access and admin AI enabled. No student content, audit or credential belongs in a provider test fixture. Teacher review uses the owner-only submission and grade routes. The provisional 40-point threshold remains. No automatic publication, AI-provided answer or student-facing raw assessment.

DATA-01. The encrypted migrator-only demo_bundle retains the extra language references, unverified inputs, draft links and sample sources. Active problem drafts have two public examples and one Python reference each. The draft exam has ten assignments, a sealed code and three languages. It deliberately has zero publication pins. A future verified conversion must create hidden expectations from the isolated reference, verify all cases, publish and pin. MAIL-01 assignment notices stay held until publication. Result links recheck participation and release at delivery.

ADM-01 review against PBL paragraph 13 and Q12. The Admin must be able to delete Teacher and Student accounts, separately from deactivation. The existing edit path revokes sessions and tokens. It cannot satisfy deletion. No DELETE or anonymization is enabled. Confirm historical identity, ownership transfer, submissions, audit, retention periods, email reuse and destruction policy before irreversible changes. Administrator self-deletion is outside this requirement.

### Recovery refinements · SUB-02, JOB-03, AI-04/05, DATA-01

The expiry claim now locks both the account and schedule with SKIP LOCKED. The worker sets a savepoint before admission. A recoverable error rolls back the entire attempt including job, submission and receipt, leaves the outcome pending and moves only this schedule 30 seconds forward. Busy slots retain the ten-second delay. Connection loss or transaction timeout still rolls back the whole transaction. Investigate repeated deferrals. A permanently broken schedule keeps its exam's release blocked.

The provider adapter cancels unsuccessful response bodies. HTTP 408, 429 and 5xx remain retryable. Permanent HTTP rejection, failed prompt approval and audit write failure stop further provider attempts for this claim. An unaudited response cannot influence a score or proposal. If the fallback itself cannot be stored, the existing lease recovery applies. A missing audit row is possible after failed storage. The integration worker remains offline.

Demo seed validates distinct demo passwords, join code, authentication and encryption keys before opening its transaction. The isolated demo command does not receive the essential seed's administrator password. Generate all credentials independently. The repeated seed preserves the original credentials and schedule.

## 17 December 2026 · decision 37 supersedes the dedicated daemon gate

SEC-02/03, JOB-01/02, OPS-01. Controlled member-authored demonstrations only on existing WSL and Desktop. Only the trusted runner may control Docker. Socket access allows control of other containers, their credentials, volumes and accessible host shares. A compromised runner or container escape can affect the entire development environment. Keep the runner offline except for a private worker channel, with fixed images and commands. Never accept public or real student code. Stop on failed isolation checks.

The standalone prototype uses pinned images, a separate compile container and bounded binary transfer through pipes. Run node runner/check.ts after staging the three digests listed in runner/docker.ts. No API activation. Peak memory telemetry, crash recovery and worker integration remain open.

### Academic execution • JOB-01–03, RUN-01, SUB-01/02, SEC-02/03

At d684046 the demo and API fixture launched `backend/scripts/academic-worker.mjs` on WSL. It configured loopback PostgreSQL and Redis, then loaded `runner/service.ts`. The service uses `backend/src/execution/pool.ts` to consume BullMQ tickets and calls `runner/docker.ts` to manage the fixed sandbox containers. `runner/reference-worker.ts` is the earlier reference-only factory.

The supported synthetic demo declares `runner` in `infra/runner.yaml`. The runner image contains a pinned Docker CLI and joins only the internal PostgreSQL and Redis networks. It has no published ports. The Docker socket is mounted solely into that service under the daemon socket's group. A read-only bind still permits Docker control, including access to sibling services and host shares. Use an isolated team demonstration machine and synthetic data. The API, web, background worker and sandboxes have no socket access.

Redis carries only UUID tickets. PostgreSQL fences each claim and stores encrypted Run requests and public outputs. Submission outputs are discarded after comparison. The sealed grading payload stores only verdicts, visibility and execution percentage. A checked view permits publication of the owner's current accepted reference and the runtime role lacks direct INSERT on the publication table. Ordinary development keeps execution disabled. The test fixture advances disposable assessment timestamps to exercise release.

Each synthetic Compose project labels its sandbox containers with its generated project name. On startup the runner removes surviving containers with that label before it consumes tickets. PostgreSQL lease expiry and fencing govern the abandoned job's retry. The abrupt recovery test kills the runner during a reference case and checks the new fence and sandbox inventory.
