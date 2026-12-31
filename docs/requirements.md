# CodeVerdict requirements and acceptance register

Authority is the local university Online Code Judge Platform brief for AI-Driven Software Development (`docs/reference/PBL.docx`). Headings identify source sections. P numbers count body paragraphs from zero, including headings. IDs replace the provisional brief numbering. Each row requires every listed condition unless explicitly qualified. Acceptance evidence is proposed. Implementation checks and human acceptance remain pending. See [architecture](architecture.md) and [draft API](api-contract.md) for the conditionally approved design. No separate grading rubric appears in the source.

## Overview and §1 Project rules

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| SYS-01 | 2–4 | Containerized web platform supports teacher publication, browser solving with visible examples, server-only hidden grading and combined execution and AI verdict and score covering correctness, quality and honesty. Teacher has final say. Use, verify and correct AI assistance throughout. | Trace one solution through both judges and override, inspect development log |
| TEAM-01 | 6,12 | Exactly two students, each contributing meaningful Git commits via branches and PRs. | History and PR links per member |
| OPS-01 | 7–11 | Any web stack with a real DB (PostgreSQL recommended). Docker alone and `docker compose up` start everything. Self-host execution within Compose, never public compilers or paid execution APIs. Custom sandbox preferred, self-hosted open source alternative requires configured, documented and tested limits. | Clean-host startup, DB persistence and runner network/config review |
| DOC-01 | 13 | Any development AI tool permitted. Log every significant use under §7. | Reconcile work sessions with entries |
| SEC-05 | 14 | No repository secrets, including passwords and API keys. Use environment variables and .env.example. | Secret scan and config inventory |

## §2 Users and roles

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| AUTH-01 | 16–19 | Exactly Admin, Teacher (Judge) and Student with server enforcement. Separate Admin login page. Admin creates, edits, deactivates and deletes both other account types. Student CSV bulk import expected. | Role matrix, separate page, import and disabled-session checks |
| ADM-01 | 20–22 | Admin controls enabled languages, time and memory ceilings, AI switch and email settings. Monitor queued/running/failed submissions, workers and runner health. View all problems, tests, submissions and audit log including logins, account changes, releases, mark overrides and rejudges. | Toggle settings, reject over-limit jobs, inspect cross-owner lists and event records |
| EDU-01 | 24–25 | Judge creates, edits, publishes and archives problems with public and hidden cases. Create tests selecting problems, opening, closing, duration, allowed languages, submission caps, scoring mode, access code and optional password. Assign students or allow code join. | Lifecycle and assignment, valid and invalid join tests |
| EDU-02 | 26–29 | Judge sees all submissions including student code, verdict, per-case results, staff-only hidden details and AI assessment. See unsubmitted drafts during and after test. Rejudge one submission or entire problem, override marks, give feedback, control results and standings release and export results CSV. | Staff views before/after close, corrected-case rejudge, release and CSV comparison |
| STU-01 | 31–34 | Student registers or accepts email invitation, logs in, lists assigned and available tests, joins by code where required, solves, runs public cases, submits against all, sees own history and released results and feedback. | Two-user browser journey and cross-user denials |

## §3.1 Authentication and accounts

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| AUTH-02 | 37–39 | Email/password login with secure password hashes, email verification and emailed forgot/reset flow, secure sessions and rate limiting or lockout after repeated failures. | Inspect hashes, cookie flags, verification/reset replay rejection and failed login burst |

## §3.2 Problems and test cases

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| PROB-01 | 41,49 | Reusable bank stores title, Markdown statement, input/output formats, constraints, difficulty, tags, time and memory limits, marks, per-language starters and draft/published status. | Round-trip fields and reuse in two tests |
| SEC-01 | 42–43 | Per problem show ≥2 public input/expected pairs in solve view. Store ≥8 hidden cases server-side including edges and maximum-size inputs. Never expose hidden inputs or expectations in any form including API, page source, bundles, errors, student logs or sandbox files. | Count and inspect fixtures, QA-03 and sandbox inspection |
| CMP-01 | 44–47 | stdin/stdout. Judge selects exact, ignore trailing whitespace (default), token-by-token or floating-point tolerance per problem. Point weight per case, public scoring switch. Single entry and bulk upload (ZIP, JSON or CSV). | Boundary pairs for each comparator, default, imports and weighted totals |
| REF-01 | 48 | Judge uploads correct reference. Block publication unless platform runs it on every case and all pass within limits. | Failed, timed-out and passing real runs, invalidate stale verification |

## §3.3 Student solve view

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| UI-01 | 51–52 | Split statement/examples and Monaco or CodeMirror with syntax highlighting, language selector loading starters, test problem list with not attempted/attempted/solved and visible server-clock countdown. | Laptop browser checks, language changes and skewed client clock |
| RUN-01 | 53 | Run public cases and optional custom input. Show input, expected and actual output, verdict, time, memory and compile/errors per applicable case. | Browser comparisons and errors, resolve custom oracle |
| SUB-01 | 54–55 | Submit against public and hidden. Live queued/running/finished via polling or WebSockets. Show overall verdict, passed count out of total, time, memory and safe compile/runtime messages. For failed hidden cases show only failure and verdict. | Observe state transitions and failed hidden echo fixture |
| SUB-02 | 56–57 | Autosave per problem and language, restore on reload, automatically submit saved work at expiry. Cap runs/minute and judge-set submissions/problem, only one in progress per student/problem. | Reload, deadline race, parallel requests and quota boundaries |

## §3.4 Code execution engine

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| JOB-01 | 59–60,67 | ≥3 of C, C++, Java, JavaScript, Python including Python and ≥1 compiled language. Save, queue, dispatch to worker, compile if needed and run once per case in sandbox via stdin. Collect stdout/stderr, exit code, time and memory. Compare outside and store verdict/results. Per problem stop on first failure or run all. | Per-language job traces and case counts in both modes |
| JOB-02 | 61 | Accepted, Wrong Answer, Compilation Error, Runtime Error, Time Limit Exceeded, Memory Limit Exceeded, Output Limit Exceeded and Internal Error. Retry platform faults without blaming student. | QA-04 plus injected runner fault and grade check |
| SEC-02 | 62–64 | Each execution in fresh disposable non-root container, no network, dropped Linux capabilities, read-only root and small writable temp space. Bound wall and CPU time, memory, output size, processes and compile time. No host, DB, secrets or case files. Only current input via stdin, no staged hidden inputs or expected outputs of any kind. Kill and remove after run. | Inspect runtime settings, streams and cleanup under QA-05 |
| SEC-03 | 65 | Web app cannot access Docker socket. Document runner control risks and mitigations if used. | Mount and access audit, threat model |
| JOB-03 | 66 | Configurable background concurrency, retry internal errors, recover stuck jobs, lose no submissions on restart. Load may slow judging but site must survive. | Kill worker, restart stack, reconcile IDs under backlog |

## §3.5 Scoring and results

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| GRADE-01 | 69–71 | Judge chooses partial (sum passed weights) or all-or-nothing, best or last submission and optional penalty per wrong attempt. Combine execution and AI with judge-set per-problem weights. 80/20 illustrative, 100/0 disables AI contribution. | Hand-calculated mixed, zero-AI, public excluded and penalty fixtures |
| GRADE-02 | 72–75 | Flag strong disagreement for teacher review even on full pass with hard-coding. Judge overrides any score and adds feedback. Students see results only after release, AI feedback only if also permitted. Student leaderboard optional with judge toggle and release control. | Disagreement, override and all visibility combinations |
| STAT-01 | 76 | Per test and per problem show acceptance rate, average score, score distribution and most common verdicts. | Recompute from known submissions |

## §3.6 AI judge and AI features

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| AI-01 | 78–80 | Mandatory background judge after execution. Send statement, constraints, marking notes, student code, language and summary restricted to overall verdict, passed count and public case outcomes. JSON returns likely correct/partially correct/likely incorrect, score, short reasoning, issues list, time and space complexity estimates, readability and quality notes and confidence. | Capture mock request keys and validate complete response |
| AI-02 | 81 | Detect hard-coded outputs, public example special cases, ignored constraints, inefficiency masked by small tests and cheating attempts. Each finding triggers review even if all pass. | Flagged full-pass fixtures per issue |
| AI-03 | 82–83 | Mandatory assistant uses statement and reference to suggest extra inputs including applicable empty, maximum, duplicate and negative edges. Only reference runs supply expectations. Judge approves each before public/hidden addition. Optional hints must nudge without solution, be limited and logged. | Trace candidates to reference output and individual approval, check hint limits if enabled |
| AI-04 | 84–86,90 | All AI features admin-switchable. Any provider or local model. Version templates in repo using CLEAR, few-shot, role and instruction prompting. Validate JSON shape and values before saving, retry invalid output then mark unavailable. | Template history, invalid responses and switch tests |
| AI-05 | 87–89 | On slow/down/rate-limited judge keep execution verdict, retry finitely then mark unavailable, score by cases only and flag manual review. Demonstrate resistance to injection in student code. Audit model, prompt version and raw response. Never send student names/emails or hidden inputs/expectations to provider (also P79). | Mock outage, malicious comments, audit and outbound marker checks |

## §3.7 Email and §3.8 recommended integrity monitoring

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| MAIL-01 | 92–95 | SMTP via environment. Invitation or welcome, verification, password reset, assignment or pre-start reminder, submission receipt and results release mail. Background retries, sent/failed log, no blocked user action on failure. Compose Mailpit or MailHog for dev/demo. | QA-07 and catcher inspection |
| OPT-01 | 96–97 | Recommended only. Clearly notify students if monitoring, record tab switches, lost focus, pastes and fullscreen exits during test and show judge on submission page. | Notice and four event traces if adopted |

## §4 Non-functional requirements

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| SEC-04 | 99 | Protect against OWASP Top 10 including SQL injection, XSS, CSRF, broken access control and IDOR, plus sandbox escape. Input validation, security headers and server-only API keys. | Threat/control matrix, header and bundle review, QA-05/09 |
| REL-01 | 100,102 | Health endpoint includes DB, queue and runner status. Structured leveled logs, friendly errors, clean responsive UI and usable laptop solve view. | Dependency outage probes, logs and viewport review |
| PERF-01 | 101 | 50 simultaneous students solving and submitting, site responsive and typical-problem median submit-to-verdict target strictly under 10 seconds. | QA-10–12 report with workload and measured latency |

## §5 Containerization and DevOps

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| OPS-02 | 104–107 | Multi-stage non-root web Dockerfile. Compose web, DB, judge worker, runner and catcher minimum, Redis optional. Prebuilt language images expected. Named DB volumes, service health checks, every setting in .env.example and explicit documented in-container migration step. | Inspect image user, cold start, migrate and restart with persistent data |
| DATA-01 | 108–110 | Repeatable in-container seed command for fresh DB. Essentials alone (first admin and settings) or explicit demo with ≥2 judges, ≥10 students, ≥10 problems each with ≥2 public and ≥8 hidden cases, starters for every supported language and reference. ≥1 usable test with time window, code and assignments, a few sample submissions with varied verdicts. No duplicates. | QA-13 and demo login |
| DATA-02 | 111 | Admin email/password from environment, refuse production seed without admin password, no hard-coded default passwords, demo accounts only by explicit request. | Missing-password refusal and essentials-only inventory |
| CI-01 | 112–113 | Every push and PR installs, lints, runs all tests, checks coverage, scans dependencies and image for vulnerabilities then builds Docker image. Publish only from main after all pass. ≥1 AI-powered step. | PR, branch and main logs including blocked publish on failure |
| DOC-02 | 114 | README covers fresh setup, running, testing and troubleshooting entire system. | Independent clean-host walkthrough |

## §6 Testing (all mandatory)

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| QA-01 | 116–117 | Unit-test comparison modes, verdict mapping, scoring modes, timer and test status calculation, permissions and AI validation. | Boundary and decision tables |
| QA-02 | 118 | Integration/API success, failure and wrong-role checks on every endpoint. Deny student access to staff functions and other students’ code/submissions. | Route inventory mapped to tests including ID substitution |
| QA-03 | 119 | Automatically exercise every student-accessible endpoint and page including errors and failed hidden results. No hidden input or expected output anywhere. | Marker scan of responses, rendered data, source, bundles and diagnostics |
| QA-04 | 120 | For every supported language produce all seven student verdicts in JOB-02 with small programs. Internal Error tested separately as platform fault. | Language × verdict matrix |
| QA-05 | 121 | Test infinite loop, fork bomb, memory bomb, huge output, host file and environment reads, network requests, disk filling and case file discovery/read attempts. Each must yield correct verdict, platform survival and unaffected peers. | Isolated test report with parallel controls, denied access and cleanup |
| QA-06 | 122 | Mock LLM for valid, malformed JSON, invalid values, timeout, provider error, rate limit and in-code injection. Judge correct, wrong, hard-coded public pass with flag and flagged execution disagreement. No test may call real AI. | Mock transcripts and blocked external calls |
| QA-07 | 123 | Fake mail transport checks recipient, subject, content and failure behavior for each type. | Message assertions, retry and nonblocking failure records |
| QA-08 | 124 | Playwright, Cypress or Selenium journey from Admin creating Judge and Student through Judge creating problem with both case types and test, Student run/submit and verdict, Judge release and Student viewing results. | Browser trace |
| QA-09 | 125 | OWASP ZAP baseline with documented findings and fixes plus automated XSS, SQL injection, access control and rate limit tests. | Scan, remediation and regression reports |
| QA-10 | 126 | Automated parameterized concurrent website users (10/50/100 examples). Each student logs in, joins by code, opens problems, autosaves, runs public cases and submits. Mix correct, wrong, compilation/runtime errors, timeouts and malicious code. Concurrent judges view submissions and standings. | Per-user traces and mix counts |
| QA-11 | 127 | Every final verdict matches expectation, no response leaks hidden data, no lost or double judging, stored mock AI result for every submission and expected mail in catcher. | Reconcile requests, responses, DB attempts, assessments and mail by ID |
| QA-12 | 128 | One-command Compose simulation, small CI mode. Report users, requests, success rate, median and p95 for both queue wait and time to verdict, errors, container CPU/memory and short analysis. | Script invocation and report including PERF-01 run |
| QA-13 | 129 | Seed empty DB, check entire inventory, run every seeded reference through real engine on all its cases and verify second seed creates no duplicates. | Counts, stable keys and real verdicts |
| QA-14 | 130,132 | ≥70% backend line coverage automatically reported in CI. All tests run in CI and inside container. | CI threshold gate and container suite logs |
| QA-15 | 131 | Test case table with ID, requirement covered, steps, expected result, actual result, pass/fail, AI-generated marker and corrections. | Review completed table against suite |

## §7 AI Usage Log and §8 Responsible AI and Security Report

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| LOG-01 | 134–135 | Running entry per significant interaction with date, tool, task, prompt, output summary, omissions/errors and changes. Include ≥5 real wrong, insecure or hallucinated AI code examples with detection and fixes. | Prompt records and before/after checks |
| LOG-02 | 136–137 | Compare ≥2 AI tools on same task with conclusions. Show judge prompt evolution with sample submission results. | Side-by-side outputs and versioned evaluations |
| REP-01 | 139–141 | 3–5 pages total. Test fairness across correct solutions varying style, language, comments and verbosity, measure AI/execution agreement and show evidence. Explain detection of wrong/missing generated edges and reference-derived expectations. | Agreement counts by variant and corrected cases |
| REP-02 | 142–144 | Explain student AI notice, AI as one scoring input, disagreement flags and teacher override authority, exact provider data and minimization including hidden exclusion, and learning safeguards for hints, feedback and monitoring. | UI, payload inventory and policy evidence |
| REP-03 | 145–146 | Map malicious attempts to sandbox controls, report ZAP and static analysis findings and fixes. | Threat matrix, scans and retests |

## §9 Deliverables

| ID | P | Acceptance | Suggested evidence |
|---|---|---|---|
| DEL-01 | 148–150 | Repository link and both contributors’ history, running Compose system, full setup README, seed command/data including ten complete problems with references, demo accounts, usable test and sample submissions. | Links and clean demo rehearsal |
| DEL-02 | 151–152 | Automated suite, coverage report, test case document, CI config and successful run link. | Open each artifact and run URL |
| DEL-03 | 153–155 | AI Usage Log, Responsible AI and Security Report with ZAP and simulation reports attached, live final demo including safely contained malicious submission. | Submission inventory and live observation |

## Interpretation pending review

The detailed public-scoring switch qualifies the overview’s emphasis on hidden grading. Staff standings are needed for QA-10 even if student standings stay disabled. Treat student account CSV import (AUTH-01) and prebuilt images as planned expectations. Preserve the strict performance target despite “should” wording. Section 6 requires mock-only tests, so agree how to gather meaningful §8 model evidence separately from the automated suite. See [remaining conditions](architecture.md#remaining-conditions) before treating any design default as policy.

## PBL source reconciliation — 2026-12-31

The original PBL text supplied for this review is authoritative. The repository copy `docs/reference/PBL.docx` is not present, so paragraph-level DOCX checksum and pagination cannot be independently verified from this worktree. The register above is the available mapped requirements source and contains 65 grouped IDs.

The register preserves the substantive PBL requirements, but several source bullets are grouped under one ID rather than represented as separate rows. Human review should specifically confirm these grouped areas:

- **OPS-01/OPS-02/DATA-01:** single-command Docker startup, self-hosted execution, in-container migration, complete demo seed, repeatable seed and no hard-coded credentials remain delivery requirements; the current evidence does not establish all of them.
- **AUTH-01/ADM-01:** the source expects Admin lifecycle operations, CSV student import, settings and judging/runner monitoring; several mounted Admin inventory routes remain unavailable and CSV/lifecycle completeness is not fully evidenced.
- **EDU-01/02, STU-01, UI-01, RUN-01, SUB-01/02:** the source requires the connected browser journey, server-clock timer, autosave/expiry submission, public/custom runs, hidden-data-safe submission results and release-gated feedback. Historical candidate evidence is partial; latest Student live acceptance remains blocked.
- **AI-01–05:** the source requires a mandatory product AI judge, reference-derived AI test suggestions, structured validation, outage fallback, injection resistance, audit metadata and provider minimization. Automated evidence is mock-only; production-provider evaluation is not claimed.
- **QA-08–14, PERF-01 and CI-01:** the source requires the complete browser journey, ZAP/security regression, 10/50/100-user simulation, result reconciliation, seed verification, ≥70% backend line coverage, all tests in CI/container and a qualifying CI pipeline. These remain incomplete; measured backend coverage is 53.21% and fails the 70% threshold.
- **QA-15, LOG-02 and REP-01:** the controlled QA matrix and six-Python LOG-02 pilot are prepared with provisional evidence. REP-01 still requires a reviewed 3–5 page report, cross-language/style/comment/verbosity variants and measured AI/execution agreement beyond the pilot.
- **DEL-01–03:** the source requires both contributors’ history, clean Compose demonstration, complete seed/demo evidence, coverage/test-case/CI artifacts, reports with ZAP and simulation attachments and a final live malicious-submission demo. Human review and several artifacts remain pending.

These are evidence-status discrepancies and delivery gaps, not changes to the source requirements. No requirement is downgraded or treated as optional by this reconciliation.
