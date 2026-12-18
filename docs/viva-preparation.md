# CodeVerdict viva preparation

Use these answers as a concise guide; distinguish verified synthetic behavior from unfinished acceptance. No live AI provider has been called.

## Project explanations

- **Purpose and architecture:** A university online programming assessment system. React/TypeScript UI calls an Express/TypeScript API; PostgreSQL/Prisma stores accounts, immutable problem publications, tests, attempts, jobs and grades; Redis/BullMQ carries background work; a dedicated trusted runner controls disposable Docker sandboxes.
- **Stack and database:** React, TypeScript, Vite, Tailwind and Monaco; Node.js, Express, TypeScript, PostgreSQL, Prisma, Redis/BullMQ, Docker, Vitest/Supertest and Nodemailer/Mailpit. PostgreSQL is the durable source of truth; queue messages carry work references.
- **Authentication and authorization:** Passwords are hashed, accounts have Admin, Teacher or Student roles, and session cookies identify the caller. Backend route and resource ownership checks are authoritative; frontend navigation is not a security boundary. Cookie writes use Origin/CSRF checks.
- **Runner boundary:** API, frontend and student containers do not mount the Docker socket. The dedicated Compose runner is the only trusted component with daemon control. It receives job identifiers over internal Redis and obtains durable job state through PostgreSQL. This privileged control path remains a trust boundary.
- **Sandbox controls:** Each job runs in a fresh disposable non-root container with no network, dropped capabilities, read-only root, bounded CPU/memory/processes/output/time and a small temporary workspace. Current test input goes through stdin; expected outputs and case files are not mounted. The host compares output and removes the container. Probes passed, but do not certify all hostile code.
- **Run and Submit lifecycle:** Student joins or is assigned, starts within the server time window, edits a language-specific draft, then either runs public/custom input or submits. API checks scope, time and limits and persists/enqueues a job. Runner executes cases; API stores verdicts and returns safe polling data. Submit also triggers AI assessment when enabled and weighted; grades are separately released.
- **Scoring and rejudging:** Execution contributes case-based score under partial or all-or-nothing rules, attempt selection and optional penalty. AI can contribute the configured weight. Teacher override and feedback are versioned. Rejudge replays against a verified published version and preserves original grades/overrides. `publishedVersionId` indicates the assessment's original pinned version.
- **AI and CLEAR:** Versioned CLEAR prompts provide clear task/context, explicit constraints, expected format and examples/role guidance. Inputs are screened and hidden cases/expected values and student identity are excluded. Strict structured output validation, bounded retries, review flags and execution-only fallback handle invalid/unavailable answers. Tests use deterministic `mock-pairs-v1`; live provider use awaits explicit approval.
- **Workflows:** Admin manages accounts/settings and sees judging/runner diagnostics; Teacher authors and verifies problems, publishes an assessment, reviews code and case details, rejudges/grades and releases results; Student joins, solves, runs/submits and sees only own released results.
- **AI-assisted development:** The log records a comparator change that first accessed tolerance before narrowing the comparison type; the correction limited it to the float branch. Review also found an untyped runtime verdict could bypass TypeScript's union and leak arbitrary hidden-failure text; a runtime verdict allowlist fixed that. These are logged review findings, not proof of a sandbox escape. Human review remains pending.

## 30 likely viva questions

1. **What problem does CodeVerdict solve?** It manages programming assessments with server-side execution, teacher grading authority and controlled result release.
2. **Who are the users?** Admin, Teacher (also called Judge), and Student; role checks run on the server.
3. **Why PostgreSQL?** It gives durable relational data and transactions for publication, attempts, grades and audit events.
4. **What is Prisma used for?** Typed database access and ordered schema migrations.
5. **What is Redis/BullMQ for?** Delivering background work to workers; PostgreSQL remains authoritative for job state.
6. **Why use Docker for code execution?** Each student program runs in a disposable isolated environment with resource limits.
7. **Who may access the Docker socket?** Only the dedicated trusted runner service; never the API, frontend or student job container.
8. **How does a runner receive work?** Internal queue messages identify persisted jobs; it fetches/claims work and records results durably.
9. **How are hidden tests protected?** They remain server-side; only current input is sent to stdin, expected values stay outside the sandbox, and student responses are allowlisted.
10. **What if student code is malicious?** Network, privileges, filesystem, CPU, memory, processes and time are restricted; containment evidence is bounded and not a proof against every attack.
11. **What is the difference between Run and Submit?** Run evaluates public or custom input for feedback; Submit evaluates the assessment's public and hidden cases and becomes a grading attempt.
12. **How is assessment timing enforced?** API validates server-side opening, deadline, membership, limits and attempt rules; browser time is informational.
13. **What happens when a student submits?** The API authorizes and persists the attempt, queues execution, runner executes, and the student polls a safe summary.
14. **How is a problem published?** A reference solution must pass verification against its cases; the published problem version is immutable.
15. **What version does an assessment use?** It pins a published problem version; Teacher detail now exposes that identifier as `publishedVersionId`.
16. **How does rejudging use the version?** The frontend submits it as `targetVersion`; backend verifies same owned problem, publication and assessment scope.
17. **Does rejudging erase a grade override?** No. Replays retain original grades and overrides; Teacher reviews and applies any new override deliberately.
18. **How is execution score calculated?** From passed case weights or all-or-nothing settings, with assessment attempt-selection and penalty policy.
19. **What does the AI judge contribute?** A structured estimate of correctness/quality and suspicious indicators, within Teacher-configured scoring weight.
20. **Does AI have final grading authority?** No. Teacher retains final authority and can review or override.
21. **What does CLEAR mean here?** The repository's prompts apply a clear task/context, constraints, output requirements and examples, with instructions separated from untrusted code/data.
22. **What is the mock provider?** Deterministic `mock-pairs-v1` used for controlled tests and synthetic demos; it is not evidence of live model behavior.
23. **What if AI is disabled or fails?** No live call when disabled; failed/invalid assessment falls back to execution-based score and flags manual review.
24. **Is live AI configured?** No. Provider configuration, credentials and spending require approval; no external call has been made.
25. **How are generated test inputs made safe?** They are suggestions only; expected outputs come from a verified reference and Teacher approves cases individually before reverification/publication.
26. **How does authentication protect sessions?** Hashed passwords, secure cookies, session validation, role checks, CSRF/Origin protection and account recovery controls.
27. **How are results released?** Teacher releases after closure and completed grading; Student routes return only that student's released results.
28. **How does the CSV export reduce spreadsheet risk?** It quotes CSV fields and neutralizes formula-leading content; owner and assessment-state checks apply.
29. **What have you tested?** Checkpoint evidence records unit/database tests, migrations, real runner execution, role checks, rejudge/CSV, mail and Docker-only synthetic deployment. Browser, 50-user performance and ZAP acceptance remain open.
30. **What remains before final PBL acceptance?** Kinza's end-to-end browser integration, broader security/leak and recovery work, live-AI approval/evidence, 50-user performance, CI coverage, ZAP, reports and human review.
