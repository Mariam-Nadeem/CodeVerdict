# Phase 1 decision register

Mariam approved 22 designs on 2026-12-14. The 73 joint decisions belong to Mariam and Kinza and remain pending joint approval. No Kinza approval is recorded. Approval covers the design direction only. All implementation, feasibility, security and performance evidence remains outstanding. Numerical defaults are proposals unless required by the university.

The [requirements](requirements.md) govern all rows. See [joint review](joint-review.md) and [open university questions](university-clarifications.md). No interim interpretation waives a requirement.

| # | Requirement | Decision | Owner | Status | Remaining conditions |
|---|---|---|---|---|---|
| 1 | OPS-01 UI-01 | React, TypeScript, Vite, Tailwind and Monaco | Mariam and Kinza | Pending joint approval | Confirm laptop usability and browser support. |
| 2 | OPS-01 | PostgreSQL with Prisma is authoritative for persistent state | Mariam | Design-approved | Test transaction boundaries, access restrictions and recovery. |
| 3 | JOB-03 OPS-02 | Redis and BullMQ carry work IDs | Mariam | Design-approved | Rebuild lost queue state from PostgreSQL. |
| 4 | OPS-01 SEC-02 SEC-03 | Custom Docker runner inside Compose | Mariam | Design-approved | Prove isolation, limits, compilation safety and performance. Never expose Docker socket to web. |
| 5 | OPS-02 | Separate UI, API, worker, runner, PostgreSQL, Redis and Mailpit | Mariam | Design-approved | Validate network privileges and service health. |
| 6 | SEC-01 SEC-04 | Shared browser-safe TypeScript contracts and runtime validation | Mariam and Kinza | Pending joint approval | Agree schema ownership and check bundle contents. |
| 7 | SEC-04 | Same-origin proxy and /api/v1 | Mariam and Kinza | Pending joint approval | Agree HTTPS and cookie handling. |
| 8 | OPS-01 | Docker-only startup, optional editor tooling | Mariam | Design-approved | Prove clean-host Compose startup. |
| 9 | AUTH-02 | Revocable server sessions with secure HttpOnly cookies | Mariam and Kinza | Pending joint approval | Agree restoration, expiry and logout. |
| 10 | AUTH-02 | Argon2id and progressive throttling | Mariam | Design-approved | Benchmark parameters and tune expiry and abuse controls. |
| 11 | AUTH-01 | Separate Admin page and login endpoint | Mariam and Kinza | Pending joint approval | Reject wrong roles on both login paths. |
| 12 | STU-01 AUTH-02 | Registration for Students and invitation activation | Mariam and Kinza | Pending joint approval | Agree verification gate and resend states. |
| 13 | AUTH-01 ADM-01 | Immediate revocation on deactivation, deletion with historical anonymization | Mariam and Kinza | Pending joint approval | Q12 retention and deletion scope. |
| 14 | EDU-02 ADM-01 | Teacher access to owned or explicitly authorized resources, Admin oversight | Mariam and Kinza | Pending joint approval | Q1 scope for submissions, hidden details and drafts. |
| 15 | AUTH-01 | Validate student CSV before atomic import | Mariam and Kinza | Pending joint approval | Set size, encoding and duplicate rules. |
| 16 | ADM-01 MAIL-01 | Admin edits non-secret email policy, SMTP via environment | Mariam and Kinza | Pending joint approval | Specify fields and preserve required events. |
| 17 | ADM-01 EDU-01 | Version Admin settings and enforce current safety ceilings | Mariam and Kinza | Pending joint approval | Agree treatment of incompatible tests. |
| 18 | PROB-01 REF-01 | Pin immutable published versions, edit as drafts | Mariam and Kinza | Pending joint approval | Define history and version selection. |
| 19 | SEC-01 REF-01 | Check counts and references, require judge confirmation of edge and maximum-size cases | Mariam and Kinza | Pending joint approval | Agree authoring evidence. |
| 20 | CMP-01 | Single entry plus JSON and CSV imports | Mariam and Kinza | Pending joint approval | Decide ZIP support and safe limits. |
| 21 | CMP-01 | Exact, per-line trailing spaces/tabs by default, tokens, absolute/relative float tolerance | Mariam and Kinza | Pending joint approval | Set newline, invalid number and tolerance rules. |
| 22 | REF-01 | Preliminary verification and mandatory current full pass before publication | Mariam and Kinza | Pending joint approval | Bind to version, limits, reference and cases. |
| 23 | RUN-01 | Verified reference supplies custom expectations | Mariam and Kinza | Pending joint approval | Q8 define unavailable behavior and safe limits. |
| 24 | EDU-01 PROB-01 | Draft, published and archived lifecycle | Mariam and Kinza | Pending joint approval | Preserve pinned versions. |
| 25 | EDU-01 STU-01 | Assignment, code or both, optional password for code joins | Mariam and Kinza | Pending joint approval | Agree eligibility, discovery and generic denial. |
| 26 | UI-01 EDU-01 | Explicit one-time start after eligibility | Mariam and Kinza | Pending joint approval | Joining alone does not start time. |
| 27 | UI-01 SUB-02 | Server UTC deadline is earlier of close and start plus duration | Mariam and Kinza | Pending joint approval | Agree inclusive start, exclusive cutoff and reconnect. |
| 28 | SUB-02 | Uninterrupted timer, defer pause/resume | Mariam and Kinza | Pending joint approval | Agree handling of interruptions. |
| 29 | UI-01 | Attempted on valid submission, solved on any valid Accepted execution | Mariam and Kinza | Pending joint approval | Decide correction behavior. |
| 30 | SUB-02 | Revision saves, two-second debounce and flush on switch | Mariam and Kinza | Pending joint approval | Define initial revision, offline and conflict handling. |
| 31 | SUB-02 | Persist active language per problem and capture its latest eligible saved draft at cutoff | Mariam and Kinza | Pending joint approval | Q2 confirm fallback to latest eligible edit if selection missing. |
| 32 | SUB-02 | Reserve one automatic attempt within cap and deduplicate unchanged work | Mariam and Kinza | Pending joint approval | Q3–Q4 resolve cap of one, unused reserve and exhausted caps. |
| 33 | SUB-02 | Defer eligible expiry work while another submission is active | Mariam and Kinza | Pending joint approval | Q3 recheck duplicate, slot and cap after completion. |
| 34 | SUB-02 JOB-03 | Transactional acceptance before cutoff, durable expiry snapshot and recovery | Mariam and Kinza | Pending joint approval | Define race and restart tests. |
| 35 | SUB-02 | Configurable ten runs/minute per student and judge caps per test problem | Mariam and Kinza | Pending joint approval | Agree quota feedback and load validation. |
| 36 | JOB-01 | Python, C++ and JavaScript, defer more languages | Mariam and Kinza | Pending joint approval | Agree pinned versions, images and editor IDs. |
| 37 | SEC-02 SEC-03 | Prefer isolated restricted runner daemon, rootless where feasible | Mariam | Design-approved | Prove Compose compatibility and document control risks. The web application must never have Docker socket access. |
| 38 | SEC-02 JOB-01 | Isolate compilation and transfer bounded artifacts to fresh per-case containers | Mariam | Design-approved | Verify hostile compilation, artifact safety, cleanup and latency. |
| 39 | SEC-02 | Per-language profiles below hard ceilings | Mariam | Design-approved | Benchmark and test CPU, wall, compile, memory, processes, output and scratch limits. |
| 40 | JOB-02 QA-04 | Syntax validation maps interpreted syntax failures to Compilation Error | Mariam and Kinza | Pending joint approval | Agree bounded diagnostics. |
| 41 | JOB-02 | Evidence-based deterministic verdict precedence | Mariam and Kinza | Pending joint approval | Define simultaneous failures and protect students from platform faults. |
| 42 | JOB-01 SUB-01 | Total includes skipped cases, report skipped separately | Mariam and Kinza | Pending joint approval | Agree safe aggregates and early-stop grading. |
| 43 | JOB-03 | Transactional outbox, leases, fenced writes and idempotent results | Mariam | Design-approved | Prove recovery without lost or duplicate effective judgments. |
| 44 | JOB-02 JOB-03 | Three bounded retries then staff recovery without attempt charge | Mariam and Kinza | Pending joint approval | Agree retry states, refunds and recovery permissions. |
| 45 | JOB-03 PERF-01 | Separate worker capacity by workload | Mariam | Design-approved | Tune concurrency under measured mixed load. |
| 46 | SEC-01 SUB-01 QA-03 | Aggregate metrics and hidden failure/verdict only | Mariam and Kinza | Pending joint approval | Test indirect disclosure and assess inference risks. |
| 47 | GRADE-01 CMP-01 | Normalize eligible passed weights to marks, reject zero denominator | Mariam and Kinza | Pending joint approval | Agree decimal precision and final rounding. |
| 48 | GRADE-01 | All scoring-eligible cases must pass for full execution credit in all-or-nothing mode | Mariam and Kinza | Pending joint approval | Q5 confirm AI and excluded examples. |
| 49 | GRADE-01 | Per-problem execution and AI percentages sum to 100 | Mariam and Kinza | Pending joint approval | Q5 confirm blend and normalized AI scale. |
| 50 | GRADE-01 | Best effective combined score, earliest tie, or last valid submission by submission time | Mariam and Kinza | Pending joint approval | Confirm selection before penalty. |
| 51 | GRADE-01 | Optional fixed points for qualifying wrong attempts before selected submission, deduct after blending, floor zero | Mariam and Kinza | Pending joint approval | Define qualifying failures, exclude platform faults. |
| 52 | SYS-01 GRADE-01 | Keep execution verdict, full/partial/zero credit classification and review flag separate | Mariam and Kinza | Pending joint approval | Q6 agree final mapping. |
| 53 | GRADE-02 AI-02 | Flag every suspicious finding, categorical contradiction or gap of at least 30 percentage points | Mariam and Kinza | Pending joint approval | Calibrate threshold and review reasons. |
| 54 | GRADE-02 | Audited submission and effective problem overrides | Mariam and Kinza | Pending joint approval | Q7 confirm total override and preserve Teacher authority. |
| 55 | EDU-02 | Rejudge one submission or whole problem against verified target version | Mariam and Kinza | Pending joint approval | Agree affected tests and override review. |
| 56 | EDU-02 GRADE-02 | Stage post-release corrections for Teacher confirmation and notify on confirmed changes | Mariam and Kinza | Pending joint approval | Agree release history and withdrawal rules. |
| 57 | SUB-01 GRADE-02 | Immediate execution summary, separately released grades and feedback | Mariam and Kinza | Pending joint approval | Gate safe AI feedback on additional Teacher permission. |
| 58 | STAT-01 | Verdicts and acceptance by valid judgments, grade distributions and means by participant | Mariam and Kinza | Pending joint approval | Define repeat and missing attempts. |
| 59 | EDU-02 QA-10 GRADE-02 | Staff standings, optional separately released student aliases with shared ties | Mariam and Kinza | Pending joint approval | Withhold totals until results release. |
| 60 | EDU-02 | Formula-safe effective grade CSV | Mariam and Kinza | Pending joint approval | Agree columns and any detailed export. |
| 61 | AI-01 AI-04 QA-06 | Configurable provider adapter and deterministic mock | Mariam | Design-approved | Mock all automated AI tests. Require privacy approval before live use. |
| 62 | AI-05 REP-02 | Screen all outbound free text, withhold unsafe requests and show AI notice | Mariam and Kinza | Pending joint approval | Approve source-sharing policy and residual privacy risk. |
| 63 | AI-01 AI-04 | Strict complete assessment schema, score 0–100 and confidence 0–1 | Mariam and Kinza | Pending joint approval | Agree enums and length bounds. |
| 64 | AI-04 AI-05 | Initial call plus two bounded retries for retryable failures, then unavailable | Mariam and Kinza | Pending joint approval | Preserve execution-only score and manual review. |
| 65 | AI-04 GRADE-01 | Skip provider calls when disabled or weighted 100/0 | Mariam and Kinza | Pending joint approval | Q9 distinguish intentional skip from outage. |
| 66 | AI-05 | Restricted raw response, model and prompt-version audit separate from accepted data | Mariam | Design-approved | Set retention and access policy. |
| 67 | AI-03 REF-01 | Version candidates, derive outputs by reference, approve individually and reverify | Mariam and Kinza | Pending joint approval | Define stale candidates and visibility. |
| 68 | AI-02 AI-05 | Versioned prompts, separate untrusted content, validate and restrict capabilities | Mariam | Design-approved | Demonstrate injection resistance and human review. |
| 69 | REP-01 QA-06 LOG-02 | Separate supervised fairness evaluation using synthetic submissions | Mariam | Design-approved | Requires approved privacy-safe procedure and university clarification where needed. No live automated AI tests. |
| 70 | SEC-04 QA-02 | Versioned REST, JSON and documented upload/export exceptions | Mariam and Kinza | Pending joint approval | Freeze methods and paths. |
| 71 | QA-02 REL-01 | Opaque string IDs, UTC ISO timestamps, explicit units and nonnegative counts | Mariam and Kinza | Pending joint approval | Agree nullability. |
| 72 | SUB-01 | Poll about every two seconds then back off, defer WebSockets | Mariam and Kinza | Pending joint approval | Load-test and handle reconnect. |
| 73 | JOB-03 SUB-01 AI-05 | Distinct job, execution, assessment, review and release states | Mariam and Kinza | Pending joint approval | Agree retry and failure transitions. |
| 74 | SEC-04 REL-01 | Stable error codes, safe field errors and request ID | Mariam and Kinza | Pending joint approval | Agree frontend mappings. |
| 75 | JOB-03 SUB-02 | Caller-bound idempotency keys and resource versions | Mariam and Kinza | Pending joint approval | Set replay lifetime and conflict behavior. |
| 76 | SEC-04 ADM-01 | Cursor lists, proposed default 25 and maximum 100 | Mariam and Kinza | Pending joint approval | Agree filters and ordering. |
| 77 | REL-01 ADM-01 | Coarse dependency health and detailed Admin diagnostics | Mariam and Kinza | Pending joint approval | Agree probe access and degradation. |
| 78 | SEC-01 QA-03 | Separate allowlisted student and staff projections | Mariam and Kinza | Pending joint approval | Scan nested responses, errors and bundles. |
| 79 | AUTH-02 SEC-04 | CSRF bootstrap for cookie sessions | Mariam and Kinza | Pending joint approval | Agree acquisition, refresh and expiry flow. |
| 80 | EDU-02 QA-02 | Authorized staff job polling and separate student run/submission polling | Mariam and Kinza | Pending joint approval | Define typed results and failure shapes. |
| 81 | MAIL-01 QA-07 | Seven proposed mail events including assignment | Mariam and Kinza | Pending joint approval | Agree recipients, templates, links and release transitions. |
| 82 | MAIL-01 | Durable asynchronous mail intents, bounded retries and delivery history | Mariam | Design-approved | Test failure isolation and document ambiguous SMTP acknowledgments. |
| 83 | OPS-01 OPS-02 | Documented one-shot migration container during startup | Mariam | Design-approved | Verify ordering, permissions and reruns. |
| 84 | DATA-01 DATA-02 | Repeatable essentials and explicit demo seeding with environment credentials | Mariam | Design-approved | Verify production refusal and clean setup. |
| 85 | DATA-01 QA-13 | Full demo inventory with varied pipeline-generated submissions | Mariam | Design-approved | Verify references in real engine and no duplicates. Use mock AI in tests. |
| 86 | CI-01 | Scan candidate and verify final image matches, rescan changes | Mariam | Design-approved | Publish only passing main artifact. |
| 87 | CI-01 QA-06 | Separate AI missing-test suggestions from sanitized metadata | Mariam | Design-approved | Resolve safe external PR operation without privileged secrets or live AI in tests. |
| 88 | QA-14 CI-01 | Aggregate backend line coverage gate of at least 70% including worker, runner orchestration and grading | Mariam | Design-approved | Audit exclusions and publish package detail. |
| 89 | PERF-01 QA-12 | Measure submission to execution and to combined grade separately | Mariam and Kinza | Pending joint approval | Q11 confirm assessed median under ten seconds. |
| 90 | PERF-01 QA-10 | Document typical workload with at least two public and eight hidden cases | Mariam and Kinza | Pending joint approval | Agree workload and proposed non-judging API p95 of 500 ms. |
| 91 | QA-10 QA-11 QA-12 QA-14 | Parameterized Compose Playwright simulation, small CI and evidenced 50-student run | Mariam and Kinza | Pending joint approval | Mock AI for every submission and check catcher, correctness and metrics. |
| 92 | QA-15 LOG-01 LOG-02 REP-01 DEL-03 | Trace tests, AI use, reports and deliverables to evidence and contributors | Mariam and Kinza | Pending joint approval | Human review required across REP-01–03 and DEL-01–03. |
| 93 | REP-03 QA-09 | Static analysis alongside ZAP, dependency scans and regression tests | Mariam and Kinza | Pending joint approval | Select tooling and document fixes. |
| 94 | AI-03 | Defer optional hints | Mariam and Kinza | Pending joint approval | Require limits, logging and learning safeguards if added. |
| 95 | OPT-01 | Plan recommended integrity monitoring after mandatory functionality is secured | Mariam and Kinza | Pending joint approval | Confirm scope, advance notice, four events, retention and advisory Teacher view. |
