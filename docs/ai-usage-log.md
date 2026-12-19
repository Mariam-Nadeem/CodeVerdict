# AI usage log

Keep entries chronological. Label summaries and excerpts. Redact sensitive material. Never invent mistakes, checks or approvals.

## Reusable entry

- Date, contributor, branch, assistant and model if known
- Task and prompt, with any omissions marked
- Output and affected files
- Actual mistakes or limitations observed
- Verification evidence including commands, results and skipped checks
- Human reviewer, review status and date
- Corrections and follow-up evidence

## 2026-12-14 — Phase 1 documentation

- Context — Codex assisting on `feature/project-foundation`. Human reviewer pending.
- Prompt excerpt — “Do not scaffold the application yet. Do not create application code, install packages, start containers or create Git commits.”
- Remaining prompt summary — Inspect the repository and stop on branch or working-tree discrepancies. Document the team rules, proposed stack, security boundaries, 20 mandatory items, architecture, draft API and AI use. Report changes and uncertainties for human review.
- Output summary — Created `AGENTS.md` and four documents under `docs/` covering architecture, traceable requirements, proposed API routes and this log.
- Observations — No specific AI mistake identified so far. The university document was unavailable for comparison. API routes, job recovery design and data visibility choices need review.
- Evidence — Initial `git status --short --branch --untracked-files=all` showed the expected branch and no changes. `git ls-files` listed only README.md and .gitignore. Both were read. No application tests were run during this documentation task.
- Verification — Pending human review.
- Corrections — Pending human review.

## 2026-12-14 — Phase 1 university source reconciliation

- Context — Mariam’s working branch `feature/project-foundation`, Codex, Ubuntu WSL. Human review pending. Earlier entry preserved as a contemporary record.
- Prompt excerpt — “Treat the original university document as the authoritative requirements source.” “Stop after completing the documentation correction and wait for human review.”
- Prompt summary (not full transcript) — Inspect branch, untracked files and complete local DOCX. Compare all requirements, correct only the five documentation files, preserve exact conditions and distinguish proposals. Report omissions, evidence, decisions, ownership and status. No application work, installs, containers, branch or Git changes or source edits. Retain original conversation for full prompt evidence under LOG-01. The first entry also contains only excerpts and summary.
- Baseline — The first pass explicitly lacked the university source. Its 20 brief items plus team row were provisional. They captured the proposed stack, security principles, asynchronous work, basic roles and coverage target but did not establish source coverage.
- §§1–3 gaps — Missing exact team size and self-hosting restrictions, Admin page, account lifecycle/import, settings, monitoring and audit, student registration/invites and recovery. Assignment alone missed code/password joins. Judge draft access, rejudge, CSV, analytics and standings were absent. Problem fields, comparison modes, weights, imports, reusable bank and publication gate were incomplete. The draft lacked language-keyed restore, expiry submission, custom runs, quotas, timer/status rules and required immediate execution details. Verdict names were provisional and Internal Error handling lacked explicit protection from penalties.
- Other product gaps — Missing best/last and penalty rules, public scoring choice, per-problem AI weights, specific cheating flags, AI schema and raw audit, manual review on outage, reference context and individual case approval. Generic mail retries omitted event types and sent/failed history. Monitoring and hints were not distinguished as recommended/optional.
- §§4–6 gaps — Incomplete web defenses, sandbox controls, health and performance criteria, container migration and seed safeguards, CI triggers, image scanning and publication controls. Broad QA labels missed exact hostile workloads, every-page leak checks, mocked-only AI and fake mail matrices, browser journey, security regressions, full simulation assertions/metrics, real seed verification and test case table.
- §§7–9 gaps — Missing authentic code-error quota, tool comparison, prompt evolution, report length and topics, attachments, successful CI evidence and live malicious demo. These documentation omissions do not count as wrong AI-generated code examples.
- Output summary — Updated `AGENTS.md` workflow and checks, `docs/requirements.md` with 65 source-mapped IDs, `docs/architecture.md` with services, boundaries, recovery and decisions, `docs/api-contract.md` with provisional role workflows, projections and mail matrix, and `docs/ai-usage-log.md` with this record.
- Evidence — `git status -buall`, `wc -l AGENTS.md docs/*.md` and `cat AGENTS.md docs/*.md` confirmed expected branch and five untracked files and supplied the baseline. `git check-ignore -v docs/reference/PBL.docx` showed local exclusion. `sha256sum docs/reference/PBL.docx` before and after matched fd1519a31dfccd638aacc4f53c7b6bb0140fdbb3fc0427eda62e7052ee44d622.
- Verification — Inline `python3` with zipfile.testzip and ElementTree inspected package parts, all 156 body paragraphs, bold headings and empty note separators. No tables or separate rubric. Initial checker missed comma-separated references and rejected spaced table separators. Corrected parsing and reran uniqueness, paragraph mapping, links, table widths and trailing whitespace checks successfully. Only title, course and headings outside mapped ranges. Mapping checks cannot establish semantic correctness. `git diff --check` and `git diff --cached --check` clean but exclude untracked work. Direct baseline comparison and `git status --short --branch --untracked-files=all` used for scope.
- Pending — Joint review of API and architecture decisions including scope, expiry, scoring, privacy, fairness evidence and deployment. No application, CI, load, security or container tests performed. Full prompts, five genuine code examples, tool comparison, prompt trials, reports and acceptance evidence still need collection or review. No human approval recorded.

## 2026-12-14 — Phase 1 read-only architecture and API review

Codex on `feature/project-foundation`. Recorded retrospectively at Mariam's next authorization because this prompt prohibited edits. Full user task prompt, no redactions or omissions.

```text
Continue Phase 1 of CodeVerdict.

The original university PBL document and updated project documentation have undergone an additional requirements review.

Do not start implementation or scaffolding.

1. Read AGENTS.md, docs/reference/PBL.docx, docs/requirements.md, docs/architecture.md, docs/api-contract.md and docs/ai-usage-log.md.
2. Extract every unresolved architecture and API decision.
3. For each decision, provide the relevant university requirement, available options, recommended option, justification, security implications and impact on frontend/backend integration.
4. Identify any remaining contradictions, missing requirements or incorrect requirement references.
5. Clearly distinguish mandatory university requirements from proposed technical decisions and optional features.
6. Identify which decisions require Mariam's approval and which require joint approval from Mariam and Kinza.

Do not modify files, install dependencies, commit, push, merge or implement anything.

Present a numbered decision table and stop for human approval.
```

- Output summary — 95 proposals, 22 Mariam-owned and 73 joint, with 12 clarification questions. Found the incorrect QA-03 CI reference, zero-count and session-rule inconsistencies and open API policies including expiry, grading, privacy and release. No files changed in that interaction.
- Evidence — Read AGENTS.md and all four existing Markdown documents, used Python zipfile and ElementTree for the 156 DOCX paragraphs and checked 65 distinct IDs. The first paragraph extraction returned no text and the subsequent combined display was truncated. Repeated extraction with descendant matching and inspected the missing tail separately. Used `git status -buall`, `git check-ignore -v docs/reference/PBL.docx` and `sha256sum docs/reference/PBL.docx`. No application tests.
- Follow-up — Mariam approved the 22 listed designs conditionally in the next prompt and revised the expiry proposal to reserve an attempt. No joint acceptance or implementation evidence. Documentation findings do not count toward LOG-01 code examples.

## 2026-12-14 — Phase 1 conditional design approvals and joint proposal

Codex on `feature/project-foundation`. Full user task prompt, no redactions or omissions.

```text
Continue Phase 1 of CodeVerdict using your existing 95-decision architecture and API review.

I, Mariam, approve the following 22 backend and infrastructure decisions at the design level:

2, 3, 4, 5, 8, 10, 37, 38, 39, 43, 45, 61, 66, 68, 69, 82, 83, 84, 85, 86, 87 and 88.

Approval is subject to the following conditions:

- Custom Docker runner isolation, resource limits, compilation isolation and performance must be verified through implementation and security testing.
- The web application must never have access to the Docker socket.
- PostgreSQL remains the authoritative source of persistent state.
- Automated AI tests must use mocked providers.
- Separate real-model fairness evaluation requires an approved privacy-safe evaluation procedure and university clarification where necessary.
- No proposed security or performance control may be marked as implemented or verified without actual evidence.

For the remaining joint decisions, prepare a consolidated proposal using your existing recommendations, with these adjustments:

- Prefer authorized Teacher resource access rather than unrestricted platform-wide access, pending university clarification.
- Persist the active language and capture the latest eligible saved draft at expiry.
- Propose reserving an automatic submission attempt, subject to joint approval and university clarification.
- Deduplicate unchanged submissions and defer eligible expiry submissions when another submission is active.
- Skip AI provider calls when AI is disabled or the execution/AI weights are 100/0.
- Preserve execution-only scoring and manual review when AI is unavailable.
- Separate immediate execution verdicts from released academic results.
- Defer optional AI hints, additional languages, WebSockets and pause/resume.
- Plan recommended integrity monitoring after mandatory functionality is secured.
- Keep all mandatory university requirements intact.

You are now authorized to perform documentation-only updates:

1. Create docs/decision-register.md containing all 95 decisions, their owners, approval status and remaining conditions.
2. Record the 22 Mariam-owned decisions as design-approved, with feasibility and clarification conditions where applicable.
3. Keep the 73 joint decisions explicitly pending joint approval. Do not claim Kinza has approved anything.
4. Correct the confirmed incorrect requirement reference in docs/architecture.md.
5. Correct unambiguous documentation inconsistencies identified in your previous review. Mark policy-dependent corrections as proposed.
6. Create docs/university-clarifications.md containing the 12 clarification questions, recommended interim interpretations and their implementation impact.
7. Create docs/joint-review.md containing a concise, grouped review for Mariam and Kinza. Avoid repeating the entire 95-row register. Highlight shared workflows, frontend/backend integration, API behavior and decisions requiring explicit agreement.
8. Update docs/ai-usage-log.md with the actual review interaction, full prompt evidence, findings, human decisions and remaining limitations. Do not invent AI mistakes or human approvals.
9. Preserve the original PBL document unchanged and excluded from Git.
10. Verify consistency between all documentation files.

Do not start application scaffolding or implementation.

Do not install dependencies, create containers, stage files, commit, push, merge or change branches.

At the end, report:
- Files created and modified
- Documentation corrections
- Approved and pending decisions
- Remaining blockers
- Git status
- The concise joint review that Kinza needs to approve

Stop for human review. Do not generate another expanded architecture decision review.
```

- Output summary — Created the [register](decision-register.md), [clarifications](university-clarifications.md) and [joint review](joint-review.md). Updated architecture, draft API and this log. Corrected the CI reference to CI-01 and QA-14, clarified testing tool choices, API exceptions, nonnegative counts, PATCH versions and response conventions. Policy choices remain proposals.
- Human decision — Mariam approved only the 22 enumerated designs under the stated conditions. The 73 shared decisions remain pending joint approval. No Kinza approval or human acceptance of this documentation is recorded.
- Limits — A reserved attempt at cap one could eliminate manual submission. Q1–Q12 remain open. No application, container, performance, security or model evaluation was run. Earlier log excerpts still need their original prompt evidence. LOG-01/02, QA-15, REP-01–03 and DEL-01–03 evidence remains outstanding.
- Evidence — Inline Python checked eight Markdown files including AGENTS.md for links, requirement IDs, table widths and trailing whitespace. Confirmed 95 consecutive rows, exact approval membership against the prompt, all 73 pending IDs grouped once and Q1–Q12 present. Reviewed policy alignment manually. `git diff --check` and `git diff --cached --check` passed but exclude untracked files. `git status -buall` showed eight untracked Markdown files and nothing staged. `git check-ignore -v docs/reference/PBL.docx` confirmed local exclusion. `sha256sum docs/reference/PBL.docx` matched the earlier hash before and after.

## 2026-12-14 — Phase 2 backend foundation

Codex assisting Mariam on `feature/backend-foundation` in Ubuntu WSL. Full task prompt, no omissions or redactions.

```text
Start Phase 2 — Backend Foundation of the CodeVerdict project.

Current branch: feature/backend-foundation.

Read AGENTS.md and all existing project documentation before making changes.

Phase 1 documentation has been committed and pushed. However, Kinza's joint approval and the university clarification answers are still pending. Do not mark them as approved.

I authorize initial backend scaffolding and dependency installation for this step.

Implement only the following:

1. Create the initial project directory structure consistent with docs/architecture.md. Preserve frontend ownership for Kinza and do not implement frontend code.

2. Initialize the backend using Node.js, Express and TypeScript.

3. Configure npm, TypeScript, ESLint and Prettier with appropriate development and production scripts.

4. Create a modular backend structure that supports future routes, controllers, services, middleware, configuration and utilities.

5. Implement a minimal GET /api/v1/health endpoint that reports application availability. Do not claim database, queue or runner health has been verified.

6. Add basic centralized error handling and safe environment configuration.

7. Create an .env.example file without real credentials or secrets.

8. Review and update .gitignore to exclude dependencies, build artifacts, local environment files and the original docs/reference/PBL.docx document.

9. Configure Vitest and Supertest and implement initial automated tests for the health endpoint and unknown routes.

10. Install only the dependencies required for this step and retain the dependency lockfile.

11. Run linting, TypeScript type checking, automated tests and the production build. Fix any errors found.

12. Update README.md with the current setup and verification instructions. Clearly state that full Docker Compose startup is not implemented yet.

13. Update docs/ai-usage-log.md with the actual prompt, generated changes, test results, genuine mistakes if any, and remaining limitations.

Important restrictions:

- Work entirely inside Ubuntu WSL.
- Do not implement frontend functionality.
- Do not implement authentication, grading, AI judging or automatic submission yet.
- Do not finalize any pending joint or university decisions.
- Do not initialize PostgreSQL, Prisma, Redis or Docker Compose in this step.
- Preserve the original university PBL document unchanged.
- Do not expose credentials or secrets.
- Do not stage, commit, push, merge or change branches.
- Do not fabricate successful test results or AI mistakes.

At the end, report:

- Files and directories created or modified.
- Final project directory structure.
- Dependencies installed and their purpose.
- Commands executed.
- Actual lint, type-check, test and build results.
- Any errors encountered and corrections made.
- Remaining limitations.
- Git status.
- Recommended next implementation step.

Stop for human review.
```

Follow-up message — “y”.

- Output summary — Added backend npm package and lockfile, strict TypeScript, ESLint, Prettier, Vitest, Supertest, loopback server, validated PORT, application health route, centralized errors and tests. Added architecture placeholders, root .env.example and ignore rules. Updated README for interim WSL use (DOC-02, SEC-05, partial REL-01).
- Second follow-up — “y”.
- Evidence — Node 24.24.0, npm 11.21.3. Sandbox DNS blocked `npm install --ignore-scripts --fetch-retries=0` (EAI_AGAIN). Authorized retry added 233 packages, npm reported zero vulnerabilities. `npm ls --depth=0` listed ten direct packages. First `npm test` passed the port test but loopback EPERM blocked three HTTP tests. Both authorized reruns passed 4/4 with unchanged assertions. `npm run format:check` flagged middleware/errors.ts after initial formatting. Repeated `npm run format` corrected line wrapping. Final format:check, lint, typecheck and build via npm run passed. Inline Node smoke checks started src/server.ts and dist/server.js separately on loopback port 38147, asserted 200 and exact health JSON, then stopped both. No functional AI code mistake identified.
- Source protection — git check-ignore confirmed exclusions and sha256sum matched the Phase 1 hash before and after scaffolding.

### QA-15 initial test evidence

| ID | Requirement | Step | Expected | Actual | Result | AI-generated | Corrections |
|---|---|---|---|---|---|---|---|
| BF-01 | QA-02, REL-01 partial | GET /api/v1/health | 200 JSON with only status ok | 200, exact body | Pass | Yes | None |
| BF-02 | QA-02, SEC-04 partial | GET missing route with marker | 404 generic response | 404 NOT_FOUND, no marker | Pass | Yes | None |
| BF-03 | REL-01 partial | Throw marker in fixture route | 500 generic response | 500 INTERNAL_ERROR, no marker | Pass | Yes | None |
| BF-04 | SEC-05 configuration | Check default, maximum and five invalid ports | 3000, 65535 and five exceptions | All matched | Pass | Yes | None |

Human review pending. Decisions 7, 70, 74 and 77 remain provisional along with all other joint proposals and Q1–Q12. No dependency probes, Compose, CI, coverage measurement, roles, private cases or recovery workflows. QA-01–14 remain incomplete, including future container, leak, security and 50-student checks. LOG-01/02, REP-01–03 and DEL-01–03 evidence remains incomplete.

## 2026-12-15 — Backend foundation review and correction

Codex on `feature/backend-foundation`. Both task prompts below are verbatim without redactions. The review is recorded retrospectively because it prohibited edits.

### Review prompt

```text
Perform a read-only review of the existing CodeVerdict backend foundation on branch feature/backend-foundation.

Read AGENTS.md, the project documentation, backend source code, configuration files, package.json, tests, README.md and .env.example.

Mariam has independently rerun lint, TypeScript checking, automated tests and the production build. All passed, including 4/4 automated tests.

Review the following:

1. Compliance with the existing architecture and draft API contract.
2. Backend folder structure and code quality.
3. Health endpoint correctness.
4. Error handling and environment validation.
5. Security risks, information leakage and dependency configuration.
6. Test quality and missing important test cases.
7. Readiness for PostgreSQL and Prisma integration.
8. Any genuine AI-generated mistakes in the existing implementation.

Classify findings as Critical, High, Medium or Low. Provide exact file paths, line references, explanations and recommended corrections.

Distinguish confirmed defects from future improvements and intentionally unimplemented functionality.

Kinza's joint approval and all 12 university clarification answers remain pending.

Do not modify any files, install dependencies, implement features, change branches, stage, commit, push or merge.

Keep the review concise and actionable. Do not repeat the entire architecture review.

Stop for human review.
```

### Correction prompt

```text
Proceed with the targeted correction of the backend foundation review findings on branch feature/backend-foundation.

I, Mariam, authorize the following limited changes.

1. Fix BF-R01 in backend/src/server.ts:
   - Handle Express 5 listen callback errors correctly.
   - Report a sanitized startup failure.
   - Ensure startup failure results in a non-zero exit code.
   - Print the successful startup message only after successful binding.
   - Preserve the existing loopback-only binding.
   - Add a reliable regression test that reproduces the binding failure and verifies the correction.

2. Address BF-R02:
   - Add health endpoint test assertions for Cache-Control: no-store and the absence of X-Powered-By.

3. Address BF-R03:
   - Extend environment validation tests to cover port boundaries, whitespace, negative values and leading zeros.
   - Preserve existing valid behavior unless a genuine defect is identified.

4. Defer BF-R04 until request parsing and database operations are introduced. Record it as a future improvement, not a confirmed defect.

5. Run lint, TypeScript checking, formatting verification, all automated tests and the production build.

6. Update docs/ai-usage-log.md with:
   - The actual original AI-generated startup mistake.
   - File path and original incorrect code.
   - How the defect was detected and reproduced.
   - Corrected code and explanation.
   - Regression test evidence.
   - Actual verification results.
   - Mariam's human review and authorization.
   - The actual review and correction prompts.

Record BF-R01 as the first genuine AI-generated coding mistake for the university PBL evidence. Mark it as corrected only if the regression test and verification succeed.

Do not fabricate additional AI mistakes.

Kinza's joint approval and all 12 university clarification answers remain pending.

Do not implement PostgreSQL, Prisma, Docker Compose, frontend functionality or other new features in this step.

Do not install new dependencies unless absolutely necessary; request approval first if required.

Do not stage, commit, push, merge or change branches.

At the end, report the original defect, corrected implementation, files modified, actual test results, remaining limitations and Git status.

Stop for human review.
```

### Review and correction summary

Mariam reported independently passing lint, type checking, 4/4 tests and the build on the original foundation. She reviewed the findings and authorized the targeted correction on 2026-12-15. Human review of the amended code and evidence remains pending.

#### LOG-01 — AI coding mistake 1 of 5 required · BF-R01 · Medium · corrected

The Phase 2 Codex implementation in `backend/src/server.ts:5–7` assumed the Express 5 callback always meant success. The original tests exercised the app without starting this entry point. This finding updates the earlier assessment that no functional mistake had been identified.

Original code

```ts
app.listen(port, '127.0.0.1', () => {
  console.log(`CodeVerdict listening on http://127.0.0.1:${port}`);
});
```

Inspection of `backend/node_modules/express/lib/application.js:598–605` showed that Express also invokes the callback on a server error. During review, an in-memory Node simulation replaced HTTP server listen with an EADDRINUSE emission and imported the entry point. It printed `CodeVerdict listening on http://127.0.0.1:3000` and exited 0 despite never binding.

Corrected code in `backend/src/server.ts:5–12`

```ts
app.listen(port, '127.0.0.1', (error) => {
  if (error) {
    console.error('CodeVerdict failed to start.');
    process.exitCode = 1;
    return;
  }
  console.log(`CodeVerdict listening on http://127.0.0.1:${port}`);
});
```

The error branch writes a fixed message to stderr, sets exit code 1 and returns before the success log. Loopback binding remains unchanged.

### Verification evidence · QA-15

On Node 24.24.0 from `backend/`, the sandbox initially denied loopback access (EPERM). With loopback access, `npm test -- tests/server.test.ts` against the original implementation failed as expected (received exit 0, expected 1). After correction, `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test` (5/5 across two files, Vitest 4.1.12) and `npm run build` all passed. Existing BF-02 and BF-03 passed unchanged.

| ID | Requirement | Steps | Expected | Actual | Result | AI-generated | Correction |
|---|---|---|---|---|---|---|---|
| BF-05 | REL-01 partial | In backend/tests/server.test.ts reserve an OS-selected loopback port and spawn src/server.ts on it | Exit 1, empty stdout, only CodeVerdict failed to start. on stderr | Exit 0 before fix, then 1 with both streams matching | Pass | Yes | BF-R01 callback fix |
| BF-01 extended | QA-02, REL-01 partial | GET health in backend/tests/app.test.ts | 200, exact status JSON, no-store, no X-Powered-By | All matched | Pass | Yes | BF-R02 assertions only |
| BF-04 extended | SEC-05 | Exercise readPort in backend/tests/app.test.ts | Default 3000, accept 1 and 65535, reject 11 invalid strings including whitespace, negatives and leading zeros | All matched | Pass | Yes | BF-R03 tests only |

BF-R04 remains a future improvement for request parsing and database error classification. Only BF-R01 counts as a coding mistake. Kinza’s joint approval and Q1–Q12 remain pending. LOG-01/02, REP-01–03 and DEL-01–03 remain incomplete.

## 2026-12-15 — Phase 2 database design and ERD

Codex assisting Mariam on `feature/backend-foundation` at `72783de`. Full task prompt without redactions or omissions.

```text
Start Phase 2 — Database Design and ERD for CodeVerdict.

Current branch: feature/backend-foundation.
Latest verified commit: 72783de.

The backend foundation and startup failure correction have been committed and pushed successfully. Mariam independently verified that all 5 automated tests and the production build passed.

Read AGENTS.md, the original docs/reference/PBL.docx, all project documentation, the decision register, university clarification questions and existing backend implementation.

Design a comprehensive PostgreSQL database using Prisma as the planned ORM.

I authorize database design documentation only in this step.

1. Identify all database entities required for the mandatory university requirements, including:
   - Users, roles, sessions and account verification.
   - Problems, problem versions, starter code and reference solutions.
   - Public and hidden test cases.
   - Tests, problem assignments, student participation and access codes.
   - Student drafts, active language and submission attempts.
   - Code execution jobs and execution results.
   - AI assessments, generated test case candidates and AI audit records.
   - Scoring, teacher overrides, rejudging and result releases.
   - Email notifications, system settings and audit logs.

2. Define proposed tables, fields, data types, primary keys, foreign keys, relationships, unique constraints, indexes and validation constraints.

3. Design appropriate transaction boundaries and concurrency controls for future implementation.

4. Explain how the design protects hidden test cases, student information, credentials and sensitive AI audit data.

5. Preserve PostgreSQL as the authoritative source of persistent state.

6. Support immutable published problem versions, historical submissions, reliable background jobs and recovery.

7. Map database entities to existing requirement IDs.

8. Create docs/database-design.md containing the proposed database design, constraints, security considerations and implementation notes.

9. Create docs/erd.md containing a readable Mermaid Entity Relationship Diagram. Split it into logical modules if necessary.

10. Clearly distinguish approved backend decisions from provisional joint decisions and unresolved university requirements.

11. Keep schema choices affected by Q1–Q12 reversible or explicitly pending. Do not finalize policies without approval.

12. Update docs/ai-usage-log.md with the actual prompt, generated design, decisions, limitations and Mariam's independently verified previous test results.

13. Check consistency between the proposed database design, requirements, architecture and draft API contract.

Restrictions:

- Kinza's joint approval and all 12 university clarification answers remain pending.
- Do not install Prisma or PostgreSQL yet.
- Do not create an executable Prisma schema or migrations yet.
- Do not create or start Docker containers.
- Do not modify existing application source code.
- Do not implement frontend functionality.
- Do not alter the original university PBL document.
- Do not stage, commit, push, merge or change branches.
- Do not fabricate AI mistakes, test results or approvals.

At the end, report:
- Files created or modified.
- Proposed database entities and their purpose.
- ERD summary.
- Important relationships and constraints.
- Security and concurrency considerations.
- Pending design decisions.
- Readiness for Prisma implementation.
- Git status.

Keep the report concise and actionable.

Stop for human review.
```

Mariam reported independent verification of the corrected foundation, 5/5 automated tests and production build passed. This is prior application evidence only.

- Output summary — [Database design](database-design.md) proposes 53 tables with PostgreSQL constraints, Prisma handoff, access boundaries and transaction/recovery plans. [ERD](erd.md) groups principal relationships in eight diagrams. Proposed immutable content, durable expiry and work claims, restricted AI evidence and versioned release snapshots preserve history.
- Decisions — Only the existing 22 design directions have Mariam's conditional approval. All 73 joint decisions and Q1–Q12 remain pending. Review active-language persistence, job versus resource IDs, attempt scope, score adjustments, correction releases and deletion policy before implementation. No contract or approval changed.
- Evidence — Checked branch and HEAD with Git, read project docs, backend and local PBL via Python zipfile and ElementTree. Initial wildcard iterator returned no paragraphs. Re-read with descendant matching and recovered truncated sections separately. Compared requirements, architecture and draft routes manually. Inline Python checked all 53 table names against diagram entities, 97 diagram edges against FK pairs, eight Mermaid blocks, question rows, requirement references, relative links, table widths and whitespace. Corrected the checker’s initial assumption of three columns everywhere to validate each table independently. These are documentation checks, with no new LOG-01 coding mistake.
- Limits — No Mermaid renderer available on PATH. No schema, migration, backend tests, build, containers, security or load trials in this step. Human review pending. QA-15, LOG-01/02, REP-01–03 and DEL-01–03 evidence remains incomplete.

## 2026-12-15 — Codex, Phase 2 PostgreSQL and Prisma infrastructure

Prompt (verbatim, no redactions)

```text
Continue Phase 2 of CodeVerdict — PostgreSQL and Prisma Infrastructure Setup.

Current branch: feature/backend-foundation.
Latest verified commit: ea55303.

Read AGENTS.md, the original university PBL, requirements, architecture, draft API contract, decision register, university clarifications, database-design.md, erd.md and existing backend implementation.

The proposed database design and ERD have been committed and pushed successfully.

I, Mariam, authorize the initial database infrastructure implementation.

Complete the following tasks:

1. Select mutually compatible, stable PostgreSQL and Prisma versions compatible with the existing Node.js, TypeScript and Express configuration. Verify compatibility and document the selected versions.

2. Install the required Prisma dependencies in the backend and update the package lockfile.

3. Create an initial Docker Compose configuration for PostgreSQL with:
   - A pinned PostgreSQL image version.
   - Persistent named database volume.
   - Database health check.
   - Environment-based credentials.
   - No hardcoded passwords or committed secrets.
   - No unnecessary public network exposure.

4. Update .env.example with the required database configuration placeholders. Keep actual local credentials in an ignored environment file. Never print or log credentials.

5. Configure Prisma according to the selected version's supported configuration conventions.

6. Create a reusable Prisma client and validate DATABASE_URL safely.

7. Implement appropriate database connection lifecycle and graceful shutdown handling.

8. Verify PostgreSQL connectivity through Prisma using a simple database query.

9. Add database connection integration tests with an isolated test database. Preserve the existing five automated tests.

10. Document the setup, startup, shutdown and testing commands in README.md.

11. Run the existing lint, TypeScript, formatting, automated tests and production build checks. Run the database integration tests separately and report actual results.

12. Update docs/ai-usage-log.md with the actual prompt, implementation, verification results, human decisions and limitations.

Restrictions:

- Do not implement all 53 proposed database tables yet.
- Do not finalize policies affected by pending joint decisions or university clarifications.
- Do not implement authentication, grading, execution, AI or frontend functionality.
- Do not expose PostgreSQL publicly.
- Do not delete existing Docker volumes or unrelated containers.
- Do not expose database credentials in logs, reports or Git.
- Preserve existing backend startup failure protections.
- Do not claim that the complete application is Dockerized.
- Do not stage, commit, push, merge or change branches.
- Do not fabricate AI mistakes or testing evidence.

Kinza's joint approval and all 12 university clarification answers remain pending.

At the end, report:
- Selected versions and compatibility.
- Dependencies installed.
- Files created or modified.
- Docker container and database health status.
- Prisma connectivity results.
- Actual automated test and build results.
- Security considerations.
- Remaining limitations.
- Git status.

Stop for human review.
```

## 2026-12-15 — Phase 1 shared foundation documentation

### Phase 1 approval evidence

Codex on `feature/project-foundation` at `c7e6342`. Full user task prompt including Kinza’s supplied message, no omissions or redactions. Earlier approval statuses describe those earlier sessions.

```text
Finalize Phase 1 shared foundation documentation for CodeVerdict.

Current branch: feature/project-foundation.
Current commit: c7e6342.

The working tree is clean. Mariam's unfinished PostgreSQL and Prisma implementation and generated files are safely stored in two separate Git stashes. Do not access, apply, pop, drop or modify either stash.

Read AGENTS.md, the original docs/reference/PBL.docx and all existing project documentation on the current branch.

### Human approval evidence

Mariam previously conditionally approved all 22 backend and infrastructure design decisions.

Kinza has now provided the following explicit approval:

"I've completed my review of all 8 groups of the CodeVerdict decision register.

I approve all the recommendations, subject to the university clarifications Q1–Q12 remaining pending.

Please compare my responses with your proposed decisions and let me know if there are any disagreements.

Before we start coding, we also need to confirm that the shared foundation documentation is finalized and merged. Please tell me the correct foundation branch name that I should use as the base for my frontend branch.

I haven't created my feature branch or started implementation yet because I want us to finalize the shared foundation first."

No disagreements or exceptions were explicitly reported. Individual group-wise responses have not been provided, so do not claim that they were independently compared.

### Agreed authentication responsibilities

Kinza owns:
- Complete authentication frontend.
- Login and registration pages.
- Separate Admin login interface.
- Forgot/reset password pages.
- Email verification pages.
- Frontend form validation.
- Protected frontend routes.
- Role-based navigation.
- Frontend authentication API integration.

Mariam owns:
- Authentication backend APIs.
- Password hashing.
- Session and token management.
- Database operations.
- Email verification and password reset logic.
- Email delivery infrastructure.
- Backend validation and authorization.

Both developers own end-to-end authentication integration testing.

Backend authorization remains authoritative. Frontend route protection is not a substitute for backend security.

### Authorized documentation updates

1. Update docs/decision-register.md to record the conditional approval of all 73 joint decisions while preserving the existing conditions on all 95 decisions.
2. Update docs/joint-review.md to record Kinza's approval and remaining limitations.
3. Update docs/architecture.md to reflect the agreed architecture and responsibilities.
4. Update docs/api-contract.md to reflect joint design approval without prematurely finalizing university-dependent policies.
5. Update AGENTS.md with the agreed authentication work division.
6. Update docs/ai-usage-log.md with the actual approval evidence, this prompt, documentation changes and remaining limitations.
7. Update any stale approval-status references in other existing documentation.
8. Preserve all 12 university clarification questions as pending.
9. Verify consistency across all documentation and preserve every mandatory university requirement.

### Branch and collaboration workflow

- Shared foundation branch: feature/project-foundation.
- Backend branch: feature/backend-foundation.
- Planned frontend branch: feature/frontend-foundation.
- The shared foundation must be reviewed through a pull request and merged into main.
- Kinza will create her frontend branch from updated main after the merge.
- Mariam will synchronize her backend branch with updated main before restoring her saved work.

### Restrictions

- Documentation updates only.
- Do not implement application functionality.
- Do not install dependencies or start containers.
- Do not modify the original university PBL document.
- Do not import unfinished backend changes.
- Do not access or modify Git stashes.
- Do not change branches, stage, commit, push or merge.
- Do not fabricate approvals, test results or teacher answers.
- Do not mark proposed security controls as implemented or verified.

At the end, report:
- Files modified.
- Approval status of all 95 decisions.
- Authentication responsibilities.
- Remaining university clarifications.
- Documentation consistency checks.
- Readiness for the shared foundation pull request.
- Git status.

Keep the report concise and actionable.

Stop for human review.
```

- Approval summary — Mariam’s 22 earlier approvals stand. Kinza accepted the eight groups covering 73 shared decisions without reported exceptions. No individual responses were available to compare. All 95 approvals cover design only, with existing conditions and Q1–Q12 pending.
- Output summary — Updated the decision register, joint review and branch handoff, architecture and AGENTS.md authentication responsibilities, draft API policy caveats and requirements status. Preserved historical entries.
- Limitations and corrections — The first XML query returned no paragraphs. Descendant matching recovered the source and separate reads covered truncated output. This is not a LOG-01 code failure. No application, security, performance, container or CI tests ran. LOG-01/02, QA-15, REP-01–03 and DEL-01–03 evidence remains outstanding. Human review of these edits and PR merge are pending.
- Evidence — Read the DOCX with Python zipfile and ElementTree. Inline Python compared tables with `git show HEAD`, confirming 65 unchanged requirement rows, 95 consecutive decisions unchanged except approval status, 73 joint IDs covered once across eight groups and 12 unchanged questions. Markdown links, anchors, table widths and current approval wording checks passed. Reviewed diffs. `git diff --check` passed and `git status -buall` showed seven unstaged documentation edits. `git check-ignore -v docs/reference/PBL.docx` confirmed exclusion and `sha256sum docs/reference/PBL.docx` matched the prior recorded hash before and after.

## 2026-12-15 — PR #1 documentation corrections

OpenAI Codex · CMP-01, Decisions 20–21 · LOG-01/02, QA-15, REP-01–03, DEL-01–03

### User prompt (verbatim, no redactions)

```text
Perform a targeted documentation correction for CodeVerdict Pull Request #1 following Kinza's human review.

Current branch: feature/project-foundation.
Latest known commit: d353438.

Read AGENTS.md, the original docs/reference/PBL.docx and all relevant project documentation.

Kinza identified the following issues:

1. Decision 21: Ignore trailing whitespace must be the default output comparison mode. Exact comparison must remain an optional mode.
2. Decision 20: ZIP, JSON and CSV bulk test case uploads must be retained as university requirements.
3. The AI usage log should reflect her actual eight group-wise responses.
4. University clarification questions Q1–Q12 must remain pending.

Authorized tasks:

- Independently verify the first two findings against the original PBL.
- Correct Decision 21 and retain all four comparison modes.
- Correct Decision 20 to include ZIP, JSON and CSV bulk imports.
- Document proposed ZIP security controls, including archive size limits, decompression limits, path traversal prevention and file validation.
- Check requirements.md, decision-register.md, architecture.md, api-contract.md, joint-review.md and other relevant documentation for inconsistencies.
- Make only necessary documentation corrections.
- Record Kinza's review message, confirmed documentation mistakes, their detection and corrections in docs/ai-usage-log.md.
- Do not fabricate individual group-wise responses. Their complete evidence is still awaiting receipt.
- Preserve all other design approvals and conditions.
- Keep Kinza's formal GitHub PR approval pending.
- Preserve all 12 university clarification questions as pending.

Restrictions:

- Documentation changes only.
- Do not modify application code.
- Do not access or modify either Git stash.
- Do not install dependencies or start containers.
- Do not modify the original PBL document.
- Do not change branches, stage, commit, push or merge.
- Do not create another pull request.
- Do not fabricate approvals, test results or AI-generated code mistakes.

At the end, report:

- Original PBL evidence.
- Confirmed mistakes and corrections.
- Files modified.
- Documentation consistency checks.
- Remaining approval evidence required.
- Git status.

Stop for human review.
```

### Review and output summary

- Kinza’s follow-up, relayed in the prompt above, requested the PBL default and all bulk formats, actual group responses in the log and continued deferral of Q1–Q12. Her [earlier aggregate message](#phase-1-approval-evidence) remains the available design approval evidence. All eight individual responses await receipt and comparison.
- Detection — The first XML query returned no paragraph text. Repeated with descendant matching in the original DOCX and compared §3.2 against CMP-01 and the PR documents using the register’s zero-based numbering.
- P45 — Decision 21 narrowed the default to per-line spaces/tabs. It did not explicitly make exact match the default. Restored “ignore trailing whitespace” as the default, kept exact, token and floating-point modes optional and separated proposed semantics. The draft API already defaulted to trimTrailing.
- P47 — Decision 20 and the draft import route incorrectly deferred ZIP. Restored required ZIP, JSON and CSV bulk imports alongside single entry. Clarified the separate student CSV expectation, updated the joint summary and proposed archive and expansion limits, traversal protection and file validation.
- Both findings concern documentation and contribute zero AI-generated code failures to LOG-01. No application or security tests ran. All 95 conditional design approvals stand. Q1–Q12, human review of these edits and Kinza’s formal GitHub PR #1 approval remain pending.
- Verification — Inline Python compared the register and questions with git show HEAD and checked Markdown tables, links and anchors. Only Decisions 20 and 21 changed, with all owners and approval statuses preserved. All 12 questions were unchanged. git diff --check passed, git status -sb showed six unstaged documentation edits and sha256sum confirmed the original PBL was unchanged.

## 2026-12-15 — PR #1 group approval evidence

OpenAI Codex · LOG-01/02, QA-15, REP-01–03, DEL-01–03

### Group responses and full user prompt

Verbatim prompt with Kinza’s responses as relayed by Mariam, without redactions.

```text
Complete the remaining human approval evidence update for CodeVerdict Pull Request #1.

Current branch: feature/project-foundation.
Current HEAD: d353438.

The six documentation files containing the Decision 20 and Decision 21 corrections are currently modified and unstaged. Preserve all these corrections.

Kinza has now provided her complete group-wise responses. The following is the actual human approval evidence relayed by Mariam:

---

**Group 1 – Foundation and Access**

Agree with all Group 1 recommendations, subject to Q1 and Q12 remaining pending.

I approve decisions 1, 6–7, 9 and 11–17. Q1 and Q12 remain pending university clarification.

**Group 2 – Authoring**

Agree with all recommendations, subject to Q8 remaining pending.

I agree with decisions 18–22. I agree with decisions 23–24 subject to Q8 remaining pending and the stated safeguards.

**Group 3 – Participation**

Agree with all recommendations, subject to Q2, Q3 and Q4 remaining pending.

I agree with the proposed participation workflow. Q2, Q3 and Q4 remain pending university clarification. Pause/resume stays deferred.

**Group 4 – Execution**

I approve decisions 36, 40–42, 44 and 46.

Hidden-test information must remain protected across all student-facing interfaces and outputs.

**Group 5 – Grades**

Agree with all recommendations, subject to Q5, Q6 and Q7 remaining pending.

Q5, Q6 and Q7 remain pending university clarification. Execution results, assessment grades and released feedback must remain separate.

**Group 6 – AI**

Agree with all recommendations, subject to Q9 remaining pending.

I approve decisions 62–65 and 67. Q9 remains pending university clarification. AI-generated test candidates require human approval before becoming trusted tests.

**Group 7 – API and Email**

Agree with all recommendations.

I approve decisions 70–81. The frontend and backend should follow the shared API contract, use safe error responses, and protect authentication, submission and email data.

**Group 8 – Evidence and Scope**

Agree with all recommendations, subject to Q11 remaining pending.

I approve decisions 89–95. Q11 remains pending university clarification. Both execution and combined grading timings should be measured separately. Hints remain deferred, and integrity monitoring must be transparent.

**Overall approval summary**

- All 73 joint decisions across the eight groups were approved subject to their stated conditions.
- Q1–Q12 remain pending university clarification.
- My approvals are conditional design approvals, not confirmation that implementation, feasibility, security or performance have been verified.
- Please update the AI usage log with these actual group-wise responses and preserve the pending questions and conditions accurately.

---

Authorized tasks:

1. Compare these actual responses against all eight groups and all 73 joint decisions in the existing decision register.
2. Identify any disagreements, omissions or additional conditions without inventing approvals.
3. Record the complete verbatim group-wise responses in docs/ai-usage-log.md.
4. Update docs/joint-review.md to reflect that the complete group-wise evidence has now been received and reviewed.
5. Correct stale current-status references stating that individual group responses are unavailable. Preserve historical records showing that they were unavailable at the time of earlier reviews.
6. Note that Q10 is not individually mentioned in the group responses but remains pending under Kinza's explicit overall statement covering Q1–Q12.
7. Preserve the corrected Decision 20 requiring ZIP, JSON and CSV bulk imports.
8. Preserve the corrected Decision 21 specifying ignore trailing whitespace as the default comparison mode.
9. Preserve all 95 conditional design approvals and their existing safeguards. Do not interpret the earlier group responses as formal acceptance of the newly corrected PR.
10. Keep Kinza's formal GitHub PR #1 approval pending.
11. Record this actual prompt, comparison results and remaining limitations in the AI usage log.
12. Verify documentation consistency and run git diff --check.

Restrictions:

- Documentation updates only.
- Make only necessary approval-evidence corrections.
- Do not overwrite or revert existing unstaged corrections.
- Do not modify application code.
- Do not access, apply, pop, drop or modify either Git stash.
- Do not install dependencies or start containers.
- Do not modify the original PBL document.
- Do not change branches, stage, commit, push or merge.
- Do not create another pull request.
- Do not fabricate approvals, university answers, implementation evidence or test results.

At the end, report:

- Comparison results for all eight groups.
- Coverage of all 73 joint decisions.
- Any disagreements or omissions.
- Files modified.
- Confirmation that Decisions 20 and 21 remain corrected.
- Confirmation that Q1–Q12 remain pending.
- Documentation verification results.
- Readiness for updating the existing PR #1.
- Git status.

Keep the report concise and actionable.

Stop for human review.
```

### Comparison and limitations

- The eight responses are now available. Earlier entries describe the evidence available at those reviews. Updated the [joint review](joint-review.md) and compared each group with the register. Groups 1–8 cover 11, 7, 11, 6, 14, 5, 12 and 7 decisions respectively. Groups 3 and 5 approve their full groups without enumerating IDs. The other six list matching IDs.
- No missing joint decisions or disagreements found. Group 2 explicitly applies Q8 and safeguards to both 23 and 24, while the register names Q8 on 23. Preserve that qualification alongside pinned versions on 24. The other stated safeguards align with the existing design. Q10 concerns Mariam’s Decision 69 and remains pending through the overall Q1–Q12 statement alone.
- All 95 approvals remain conditional and limited to design. The responses establish no technical verification or acceptance of the corrected Decisions 20–21 in PR #1. Human review of the update and Kinza’s formal GitHub approval remain pending. No application tests ran.
- Verification — Inline Python confirmed 73 unique joint IDs, matching explicit ranges, 95 design approvals, the historical log checksum, Markdown table widths and local links. SHA-256 checks confirmed unchanged register, requirements, architecture, draft API, questions and PBL. git diff --check passed. git status -sb showed the same six unstaged documentation files.

## 2026-12-15 — Backend foundation merge log reconciliation

OpenAI Codex · feature/backend-foundation · LOG-01/02, QA-15, REP-01–03, DEL-01–03

### User prompt (verbatim, no redactions)

```text
Resolve the current Git merge conflict in CodeVerdict.

Current branch: feature/backend-foundation.
An ongoing merge from main is in progress.

The only conflicted file is docs/ai-usage-log.md.

Tasks:

1. Read AGENTS.md and inspect the merge conflict.
2. Compare the common ancestor, backend branch version and incoming main version of docs/ai-usage-log.md.
3. Preserve all legitimate AI usage records from both branches.
4. Preserve Kinza's eight group-wise responses, conditional design approvals, PR review corrections and university clarification status.
5. Preserve Mariam's existing backend scaffolding and development records.
6. Remove conflict markers and avoid duplicate log entries.
7. Maintain accurate chronology, prompt evidence and actual verification results.
8. Do not fabricate or alter historical evidence.
9. Verify that the resolved log contains all unique records from both branches.
10. Run git diff --check and inspect git status.

Restrictions:

- Modify only docs/ai-usage-log.md.
- Do not modify any other staged or unstaged files.
- Do not access, apply, pop, drop or modify either Git stash.
- Do not abort the merge.
- Do not change branches.
- Do not stage, commit or push.
- Do not install dependencies or start containers.
- Do not resume PostgreSQL or Prisma implementation yet.

Report the conflict cause, records preserved from each branch, resolution details, verification results and Git status.

Stop for human review.
```

- Summary — Both branches appended to the same 132 lines. Kept the common history once, followed by the backend and main additions in commit order. Restored the prompt ending shared by two distinct requests in each request. Only this log changed.
- Evidence — Compared index stages 1–3 with Git and Python. Both versions retained the exact ancestor. After combining the histories, git diff --check passed and git status -sb showed this log as UU with six other paths staged.
- Limits — The first DOCX iterator yielded no paragraphs. Descendant matching recovered §7. No application checks ran or new AI coding failure was identified. The index remains unmerged for human review.
- Verification correction — The first record checker used a non-ASCII dash in a Python bytes literal and failed to parse. The corrected check uses the byte length of the two combined histories.

## 2026-12-15 — Backend foundation stash conflict resolution

OpenAI Codex · feature/backend-foundation · 6b60e62 · LOG-01/02, QA-15, REP-01–03, DEL-01–03

### User prompt (verbatim, no redactions)

```text
Resolve the current stash application conflict in CodeVerdict.

Current branch: feature/backend-foundation.
Current HEAD: 6b60e62.

The command `git stash apply 'stash@{1}'` restored the PostgreSQL and Prisma setup but produced a content conflict in docs/ai-usage-log.md.

This is a stash application conflict, not an ongoing branch merge.

Tasks:

1. Read AGENTS.md and inspect the current Git status.
2. Inspect the three conflict-stage versions of docs/ai-usage-log.md using the Git index.
3. Preserve all existing AI usage records from the current backend branch.
4. Preserve Kinza's eight group-wise responses, conditional design approvals, PR #1 corrections and university clarification status.
5. Preserve the unique PostgreSQL and Prisma development records from the incoming stashed version.
6. Preserve the previous merge conflict resolution record.
7. Remove all conflict markers and avoid duplicate historical records.
8. Maintain accurate chronology, original prompt evidence and actual verification results.
9. Record this stash conflict resolution accurately in the AI usage log.
10. Verify that all unique historical records from both versions have been preserved.
11. Run git diff --check and inspect git status.
12. Verify that the restored PostgreSQL and Prisma files remain unchanged during this task.

Restrictions:

- Modify only docs/ai-usage-log.md.
- Do not modify any restored application or configuration files.
- Do not apply either stash again.
- Do not pop, drop, clear or modify either stash.
- Do not restore the generated Prisma files yet.
- Do not stage, unstage, commit or push any files.
- Do not change branches.
- Do not run git merge --abort or git reset.
- Do not install dependencies.
- Do not start Docker containers.
- Do not generate Prisma files or run migrations.
- Do not fabricate historical records, approvals or test results.

At the end, report:

- Conflict cause.
- Records preserved from both versions.
- Duplicate records avoided.
- Conflict resolution details.
- Verification results.
- Current Git status.
- Confirmation that both original stashes remain preserved.

Stop for human review.
```

### Resolution and evidence

- Both sides appended to the same 442 lines. Kept that history once, then the 77 lines saved at 11:58 PKT, then the branch’s 356 additional lines beginning with the 12:13 shared foundation commit. Only this log changed.
- The stash supplied the infrastructure prompt alone. No implementation results or approvals were inferred. The initial DOCX iterator returned no paragraphs. Descendant matching recovered §7.
- Python compared the combined history against Git index stages 1–3. Both versions were recoverable byte for byte, each shared or unique block occurred once and no conflict markers remained. `git diff --check` passed. `git status -sb` retained UU for the unstaged resolution. SHA-256 comparisons of other tracked and non-ignored untracked files, index entries and both stash IDs showed no changes.
- No application checks ran. No new AI coding failure identified. Human review pending.

## 2026-12-15 · Phase 2 review follow-up and verification · Codex

OPS-01/02, LOG-01/02, QA-15, REP-01–03 and DEL-01–03. Human review of this entry and current work pending.

### Earlier review and human evidence (retrospective summary)

Mariam confirmed completion and her review of the earlier read-only PostgreSQL and Prisma technical review. Its original prompt, date and detailed findings were unavailable in the repository and current conversation. The earlier infrastructure prompt and stash resolution do not establish those findings. The checks below are new evidence.

Mariam independently verified Docker Client and Server 29.10.1, Docker Desktop 4.102.0, Compose v5.8.1, local availability of postgres:17.12-bookworm and working engine connectivity in her normal Ubuntu WSL terminal. These are her reported results. No terminal transcript or original commands were supplied.

### Current prompt (verbatim, no redactions)

```text
Continue Phase 2 backend foundation development for CodeVerdict.

Current branch: feature/backend-foundation.
Expected HEAD: 6b60e62.

The previous read-only PostgreSQL and Prisma technical review has been completed and reviewed by Mariam.

Mariam has now independently verified through the Ubuntu WSL terminal:

- Docker Client and Server: 29.10.1.
- Docker Desktop: 4.102.0.
- Docker Compose: v5.8.1.
- PostgreSQL image postgres:17.12-bookworm is locally available.
- Docker engine connectivity is working from the normal WSL terminal.

Perform the following limited implementation and verification tasks.

1. Read AGENTS.md and the previous technical review findings.
2. Verify the current branch, HEAD, Git status and preservation of both stashes.
3. Record the previous technical review and Mariam's actual Docker verification evidence in docs/ai-usage-log.md.
4. Correct outdated approval wording in README.md, docs/database-design.md and docs/joint-review.md.
5. Preserve all 95 conditional design approvals, Kinza's eight group-wise responses and the pending status of Q1–Q12.
6. Do not represent the proposed physical database design or ERD as implemented.
7. Validate Docker Compose configuration without displaying expanded environment variables or credentials.
8. Verify that the installed Prisma dependencies remain aligned with the lockfile.
9. Run the existing npm run db:validate script from the backend directory.
10. If validation succeeds, run npm run db:generate.
11. Verify that the generated Prisma client exists in backend/src/generated/prisma and remains ignored by Git.
12. Run the existing backend verification scripts:
    - npm run typecheck
    - npm run lint
    - npm run format:check
    - npm run build
13. Run the existing non-database test suite using npm test if the preceding checks pass.
14. Inspect the compiled Prisma client imports and confirm whether the build succeeded.
15. Record actual commands, results, failures and limitations in docs/ai-usage-log.md.
16. Run git diff --check, git diff --cached --check and inspect the final Git status.

Restrictions:

- Preserve all restored PostgreSQL and Prisma infrastructure work.
- Do not apply, pop, drop, clear or modify either stash.
- Regenerate the Prisma client instead of restoring historical generated files.
- Do not install, upgrade or downgrade dependencies.
- Do not modify package.json or the lockfile.
- Do not create application database models.
- Do not create or execute migrations.
- Do not implement database seeding.
- Do not start or stop Docker containers.
- Do not execute database integration tests yet.
- Do not implement database security hardening yet.
- Do not modify application source code to fix verification failures without further human approval.
- Do not stage, unstage, commit or push.
- Do not change branches.
- Do not expose secrets or actual credentials.
- Do not fabricate historical evidence or verification results.

If any verification command fails, report the exact failure and its likely cause. Do not proceed with dependent checks or perform unauthorized fixes.

At the end, report:

- Documentation corrections.
- Docker Compose validation result.
- Prisma validation and generation results.
- Generated client Git ignore verification.
- Typecheck, lint, formatting and build results.
- Unit test counts and results.
- Files created and modified.
- Remaining technical and security blockers.
- Final Git status.
- Confirmation that both original stashes remain preserved.

Stop for human review.
```

### Output and evidence (summary)

- Corrected README.md, docs/database-design.md and docs/joint-review.md against the register and Git history. Preserved 22 + 73 conditional design approvals, eight responses and pending Q1–Q12. PR #1 merged. Physical design and ERD remain proposals.
- Root `docker compose config --quiet` passed without printing configuration. No container operations or database tests. Restricted runtime roles remain outstanding before application data. The local bootstrap role has administrator privileges.
- In backend, `node -v` returned v24.24.0. A Node comparison of installed Prisma package versions against package-lock.json and direct pins against package.json passed. `npm ls prisma @prisma/client @prisma/adapter-pg --depth=0` reported 7.10.1 for all three. `npm run db:validate` passed. `npm run db:generate` exited 1 with this diagnostic.

```text
/home/mariam/CodeVerdict/backend/src/generated/prisma exists and is not empty but doesn't look like a generated Prisma Client. Please check your output path and remove the existing directory if you indeed want to generate the Prisma Client in that location.
```

- Before generation, `find src/generated -type f` returned no files. Afterward, root `ls -laR backend/src/generated` showed only an empty models/ subdirectory under prisma/, likely triggering the nonempty directory guard. Left it intact. client.ts is absent. `git check-ignore -v backend/src/generated/prisma/client.ts` matched .gitignore line 162 and `git ls-files backend/src/generated` returned nothing.
- Skipped `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `npm test` after generation failed. Zero tests executed. Inspection with rg found pre-existing dist/db/client.js imports ../generated/prisma/client.js and that client imports ./enums.js, ./internal/class.js and ./internal/prismaNamespace.js. Current build unverified. No source fix or AI code failure attribution.
- `git branch --show-current`, `git rev-parse --short HEAD` and `git status -sb` confirmed feature/backend-foundation at 6b60e62. `git diff --check` and `git diff --cached --check` passed. The 12 pre-staged files and eight untracked infrastructure files remain. Only the four documentation files have unstaged edits. `git stash list --format='%gd %H'` retained stash@{0} 66ae6ba76254cdf1fd505f5462cfab58df9943ed and stash@{1} d15cddd969f675b9ce3d00593a078590487a432f.

## 2026-12-15 · Phase 2 Prisma generation retry · Codex

LOG-01, QA-15. Human review pending.

### Current prompt (verbatim, no redactions)

```text
Continue the Phase 2 backend foundation verification from your previous report.

Current branch: feature/backend-foundation.
Expected HEAD: 6b60e62.

I, Mariam, approve the limited correction of the Prisma generation blocker.

Perform the following tasks:

1. Read AGENTS.md and your previous verification report.
2. Verify the current branch, HEAD, Git status and both original stash identities.
3. Inspect backend/src/generated/prisma again, including hidden files and symbolic links.
4. Confirm that the directory contains only the empty models/ subdirectory, contains no files or symbolic links, and has no Git-tracked content.
5. Only if these conditions are satisfied, remove the two empty directories using:

   rmdir backend/src/generated/prisma/models
   rmdir backend/src/generated/prisma

6. Do not use rm -rf or any recursive deletion command. If unexpected content exists, stop and report it.
7. From the backend directory, run:
   - npm run db:validate
   - npm run db:generate
8. Verify that the newly generated Prisma client exists and remains ignored by Git.
9. If generation succeeds, run:
   - npm run typecheck
   - npm run lint
   - npm run format:check
   - npm run build
   - npm test
10. Inspect the newly compiled Prisma client imports and verify that the current build succeeds.
11. Record the actual generation failure, its cause, the authorized correction and all new verification results in docs/ai-usage-log.md.
12. Preserve the existing historical evidence and all previous documentation corrections.
13. Run git diff --check, git diff --cached --check and inspect the final Git status.

Restrictions:

- Do not modify either Git stash.
- Do not restore old generated Prisma files.
- Do not install, upgrade or downgrade dependencies.
- Do not modify package.json or package-lock.json.
- Do not modify application source code to fix additional failures without human approval.
- Do not create application database models, migrations or seeds.
- Do not start or stop Docker containers.
- Do not execute database integration tests yet.
- Do not implement database security hardening yet.
- Do not stage, unstage, commit or push.
- Do not change branches.
- Do not expose credentials.
- Do not fabricate verification results or classify the residual directory issue as an AI-generated code mistake without supporting evidence.

If any command fails, report the exact error and stop before dependent checks.

At the end, report:

- Empty directory inspection and removal results.
- Prisma validation and generation results.
- Generated client Git ignore verification.
- Typecheck, lint, formatting and build results.
- Unit test counts and results.
- Files created and modified.
- Remaining blockers.
- Final Git status.
- Confirmation that both original stashes remain preserved.

Stop for human review.
```

### Output and evidence (summary)

- The preceding entry preserves the exact generation error (exit 1). Prisma rejected a nonempty output path without a recognizable client. The empty models/ directory alone made its parent nonempty. Its origin is unknown. No evidence supports attributing this to AI-generated code.
- On feature/backend-foundation at 6b60e62, find -P, pathlib and git ls-files confirmed only those two directories, no hidden entries, files, symlinks or tracked content. Both authorized rmdir commands above succeeded in order.
- In backend, `npm run db:validate` and `npm run db:generate` passed. Prisma 7.10.1 generated eight TypeScript files including nonempty client.ts. git check-ignore -v matched .gitignore line 162 for all eight. None tracked.
- `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm run build` passed. Fifteen dist JS files were newer than generated client.ts. Fresh dist/db/client.js imports ../generated/prisma/client.js, which imports @prisma/client/runtime/client, ./enums.js, ./internal/class.js and ./internal/prismaNamespace.js.
- Sandboxed `npm test` exited 1 (3 passed, 5 failed). Three app tests and one server test reported `Error: listen EPERM: operation not permitted 127.0.0.1`. tests/server.test.ts:35 expected undefined and received `spawnSync /home/mariam/.nvm/versions/node/v24.24.0/bin/node EPERM`. The same command outside the sandbox passed 8/8 across 3 files without code changes.
- Only this log was edited manually. No Docker operations or database integration tests. Restricted runtime roles and database verification remain pending.
- Both git diff --check and git diff --cached --check passed. Final git status -sb retained 12 staged paths, four unstaged documentation edits and eight untracked files. Both stash IDs matched the preceding entry.

## 2026-12-15 — Codex, Phase 2 isolated PostgreSQL runtime verification

LOG-01/02, QA-15, OPS-01/02, REL-01, REP-01–03 and DEL-01–03. Human review pending for this run. Mariam accepted the previous verification per prompt. No new tool comparison or delivery claim.

### Complete prompt (no redactions)

```text
Continue Phase 2 backend foundation development for CodeVerdict.

Current branch: feature/backend-foundation.
Expected HEAD: 6b60e62.

Mariam has reviewed and accepted the previous verification results:

- Prisma schema validation passed.
- Prisma Client 7.10.1 generation passed.
- Generated Prisma files are ignored by Git.
- Typecheck, lint, formatting and build passed.
- All eight unit tests passed after an authorized retry outside the restricted sandbox.
- Both original Git stashes remain preserved.

You are now authorized to perform limited PostgreSQL runtime verification and database integration testing.

Tasks:

1. Read AGENTS.md, README.md, compose.yaml, docs/database-design.md, the Prisma configuration, database client implementation and existing database integration tests.

2. Verify the current branch, HEAD, Git status and both original stash identities.

3. Inspect the existing Docker Compose database services, test profile, health checks, environment configuration, volumes and port bindings.

4. Verify that the test database is isolated from the development database and cannot accidentally modify existing application data.

5. Check Docker availability and validate the Compose configuration without exposing credentials.

6. Inspect the existing local environment configuration. If required configuration is missing, report it and stop. Do not overwrite existing environment files or expose their contents.

7. Identify the exact existing Compose service names and database integration test commands from the repository. Do not invent service names.

8. Start only the required PostgreSQL services using the existing Docker Compose configuration. Do not start unrelated services.

9. Wait for the required database health checks to pass.

10. Verify the PostgreSQL version, database readiness and connectivity through the existing Prisma client.

11. Execute the existing database integration test suite using the documented npm script.

12. Verify successful database connectivity, expected failure handling, connection cleanup and database health endpoint behavior where covered by existing tests.

13. Clearly distinguish tested behavior from untested behavior.

14. Inspect the current database role privileges and report any security concerns. Do not modify database roles or permissions during this task.

15. Stop only the test services started by this task after verification. Preserve existing containers, development services and database volumes.

16. Record the complete prompt, actual commands, test results, permission issues, findings and remaining limitations in docs/ai-usage-log.md.

17. Run git diff --check, git diff --cached --check and inspect the final Git status.

Restrictions:

- Do not apply, pop, drop, clear or modify either Git stash.
- Do not install, upgrade or downgrade dependencies.
- Do not modify application source code or configuration files.
- Do not create application database models.
- Do not create or execute migrations.
- Do not implement database seeding.
- Do not implement database security hardening yet.
- Do not delete database volumes.
- Do not run docker compose down -v or Docker prune commands.
- Do not stop or remove unrelated containers.
- Do not expose passwords, connection strings or secrets.
- Do not stage, unstage, commit or push.
- Do not change branches.
- Do not fabricate verification results or AI-generated code mistakes.

If a test fails, report its exact error with secrets redacted, identify the likely cause and stop before unauthorized corrections.

If Docker or test execution requires additional sandbox permissions, request explicit approval for the necessary command.

At the end, report:

- Docker Compose validation.
- Development and test database isolation.
- PostgreSQL service startup and health.
- Prisma runtime connectivity.
- Database integration test counts and results.
- Database health endpoint verification.
- Database role and privilege findings.
- Container and volume status.
- Files created or modified.
- Remaining security and technical blockers.
- Final Git status.
- Confirmation that both original stashes remain preserved.

Stop for human review.
```

### Commands and findings (summary)

Used cat, grep, find, ls, wc and git ls-files for repository inspection including AGENTS.md, README, Compose, database design excerpts, requirements, architecture, draft API, Prisma, env validation, client, scripts, server, health and tests. Used Python zipfile and ElementTree for relevant local PBL paragraphs. No private settings printed.

```sh
git status -sb
git rev-parse HEAD
git stash list --format='%gd %H %s'
command -v docker
docker compose version
docker version --format '{{.Server.Version}}'
node -v
docker compose --profile test config --quiet 2>/dev/null && echo valid
git check-ignore .env
node --env-file=.env --input-type=module <<'JS'
import {execFileSync} from 'node:child_process'
import {readDatabaseUrl} from './backend/src/config/env.ts'
try {
const c=JSON.parse(execFileSync('docker',['compose','--profile','test','config','--format','json'],{stdio:['ignore','pipe','pipe']}))
const a=c.services.db,b=c.services['db-test']
for(const [s,t] of [[a,false],[b,true]]){
const u=new URL(readDatabaseUrl(process.env[t?'TEST_DATABASE_URL':'DATABASE_URL'],t))
const e=s.environment
if(u.username!==e.POSTGRES_USER||u.password!==e.POSTGRES_PASSWORD||u.pathname!=='/'+e.POSTGRES_DB||s.ports.length!==1||s.ports[0].host_ip!==u.hostname||s.ports[0].published!==u.port||s.ports[0].target!==5432)throw 1
}
if(a.environment.POSTGRES_PASSWORD===b.environment.POSTGRES_PASSWORD||a.environment.POSTGRES_DB===b.environment.POSTGRES_DB||b.volumes?.length||!b.tmpfs.includes('/var/lib/postgresql/data')||a.volumes[0].type!=='volume')throw 1
console.log('effective targets, credentials and storage checks passed')
}catch{console.log('configuration check failed');process.exitCode=1}
JS
docker compose --profile test ps -a --format '{{.Service}} {{.State}} {{.Health}} {{.ID}}'; docker volume ls --filter label=com.docker.compose.volume=postgres_data --format '{{.Name}}'
docker compose --profile test up -d --wait --no-recreate db-test
docker compose --profile test exec -T db-test sh -c 'psql -X -w -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' <<'SQL'
BEGIN READ ONLY;
SHOW server_version;
SELECT current_database()='codeverdict_test' AS isolated, rolsuper,rolcreatedb,rolcreaterole,rolreplication,rolbypassrls,rolcanlogin,datdba=oid_role AS owns_db FROM (SELECT *,oid AS oid_role FROM pg_roles WHERE rolname=current_user) r JOIN pg_database ON datname=current_database();
COMMIT;
SQL
docker inspect --format '{{.State.Health.Status}} {{json .HostConfig.Tmpfs}} {{range .Mounts}}{{.Type}} {{.Destination}}{{end}} {{json .NetworkSettings.Ports}}' codeverdict-db-test-1
cd backend && npm run test:db
# New shell at repository root
docker compose --profile test exec -T db-test sh -c 'psql -X -w -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <<'SQL'
SELECT count(*) AS other_client_sessions FROM pg_stat_activity WHERE backend_type='client backend' AND pid<>pg_backend_pid();
SQL
docker compose --profile test stop db-test
docker compose --profile test ps -a --format '{{.Service}} {{.State}} {{.Health}} {{.ID}}'; docker volume ls --filter label=com.docker.compose.volume=postgres_data --format '{{.Name}}'
git diff --check
git diff --cached --check
git status -sb -uall
git stash list --format='%gd %H'
```

- Docker server probe initially reported “permission denied while trying to connect to the docker API at unix:///var/run/docker.sock”. Approved retry returned 29.10.1. Subsequent daemon operations and npm integration run used explicit approvals outside sandbox given prior loopback EPERM. Compose v5.8.1 validation passed. Node v24.24.0. Ignored root .env present. Effective configuration checks passed.
- No project containers or Compose volumes labeled postgres_data listed initially. Only db-test required. Compose created codeverdict_default and codeverdict-db-test-1. Healthy via pg_isready (3s interval and timeout, 15 retries, 5s start period). PostgreSQL 17.12 (Debian 17.12-1.pgdg12+1), loopback 5433 mapped to 5432, verified tmpfs at data path. Development db configured for loopback 5432 and named postgres_data, left offline. Distinct passwords and databases. Test URL guard pins endpoint and database without fallback. Only SELECT probes. No shared data mount. This does not sandbox arbitrary future test code with access to both environment settings.
- QA-15 case DB-INT-01 (local evidence ID, OPS-01/02 partial, existing test, AI authorship unverified). Expected Prisma SELECT 1, codeverdict_test identity, disconnect and successful reconnect. All passed, 1/1 test in 1/1 file, 143 ms test, 576 ms total, exit 0. Finally disconnect completed. Zero other client sessions after process exit, no independent in-process leak assertion. No corrections or observed AI code failure.
- No simulated database outage, failed authentication, failure-path cleanup or HTTP request in this suite. Prior unit coverage includes invalid configuration. Public health is application-only. REL-01 database, queue and runner status remain outstanding.
- Test login owns database and has superuser, create database, create role, replication and bypass RLS privileges. Unsafe for application runtime. Restricted roles pending. No development role query or privilege change.
- Stopped only db-test (d99d4703ce39 exited). Temporary data discarded. Network and stopped container retained. No postgres_data volume listed afterward or volumes removed. Only this log edited. Both diff checks passed. Same 12 staged paths, four unstaged documentation paths and eight untracked files on feature/backend-foundation at 6b60e62. Preserved stash@{0} 66ae6ba76254cdf1fd505f5462cfab58df9943ed and stash@{1} d15cddd969f675b9ce3d00593a078590487a432f.

## 2026-12-15 · Codex · Read-only database planning (retrospective)

Task prompt verbatim, no redactions

```text
Continue Phase 2 backend foundation development for CodeVerdict.

Current branch: feature/backend-foundation.
Expected HEAD: 6b60e62.

Mariam has reviewed and accepted the previous PostgreSQL runtime verification report.

Verified evidence:

- Prisma Client generation succeeded.
- Typecheck, lint, formatting and build passed.
- All eight existing unit tests passed.
- PostgreSQL 17.12 started successfully.
- The existing database integration test passed.
- Prisma connection, database identity, disconnection and reconnection were verified.
- Post-test client sessions returned to zero.
- The development database remained untouched.
- Both original Git stashes remain preserved.

The following issues remain outstanding:

- Excessive privileges of the current test database role.
- Least-privilege application database access.
- Separate migration credentials.
- Database-aware health reporting under REL-01.
- Runtime database failure and recovery coverage.
- Development database runtime verification.
- Backend coverage verification.

Perform a detailed read-only database security hardening and reliability planning review.

Tasks:

1. Read AGENTS.md, docs/requirements.md, docs/architecture.md, docs/decision-register.md, docs/database-design.md, docs/api-contract.md, README.md and the relevant existing infrastructure source files.

2. Verify the current branch, HEAD, Git status and both original stash identities.

3. Review compose.yaml, .env.example, environment initialization, environment validation, Prisma configuration, database client, server lifecycle and existing tests.

4. Propose a least-privilege PostgreSQL role architecture separating:
   - Bootstrap administrator.
   - Schema owner or migration role.
   - Application runtime role.

5. Define the exact proposed permissions, ownership, schema access, table access, sequence access and default privileges for future application tables.

6. Ensure the application runtime role cannot create databases, create roles, perform replication, bypass row-level security or perform unauthorized schema modifications.

7. Propose a secure and idempotent role initialization mechanism compatible with fresh databases and existing PostgreSQL volumes.

8. Explain how bootstrap, migration and runtime credentials will remain separate and how existing local environment configuration can be safely extended without exposing or overwriting secrets.

9. Propose environment validation changes supporting both Ubuntu WSL development and future Docker Compose service-to-service connections.

10. Propose stronger development and test database isolation, including protection against accidental test execution against development data.

11. Review Prisma connection pool limits, connection timeouts, statement timeouts, error redaction and connection cleanup.

12. Propose improvements to application startup, graceful shutdown and database failure handling.

13. Propose database-aware health and readiness behavior consistent with the approved API contract and REL-01.

14. Clearly distinguish database health implementation from future queue and runner health implementation. Do not report unimplemented components as healthy.

15. Propose unit and integration tests covering:
   - Correct runtime role permissions.
   - Rejection of unauthorized database operations.
   - Invalid credentials.
   - Database unavailability.
   - Database outage and recovery.
   - Health endpoint behavior.
   - Graceful shutdown.
   - Connection cleanup.
   - Development and test database isolation.
   - Existing volume compatibility.

16. Review potential Docker network isolation improvements without breaking the future backend, worker and migration architecture.

17. Provide an ordered implementation plan identifying exact files to create or modify, dependencies between changes, risks, rollback strategy and verification commands.

18. Map proposed changes to the relevant existing requirement IDs and approved decision IDs. Do not invent IDs.

19. Identify any decisions requiring Mariam's approval, Kinza's approval or university clarification.

20. Preserve the pending status of Q1–Q12 and distinguish approved architecture decisions from newly proposed implementation decisions.

Restrictions:

- This is a read-only planning task.
- Do not modify any repository files, including documentation and AI usage logs.
- Do not create or modify database roles.
- Do not execute SQL against any database.
- Do not start or stop Docker containers.
- Do not modify environment files or reveal credentials.
- Do not install or change dependencies.
- Do not create application models, migrations or seeds.
- Do not stage, unstage, commit or push.
- Do not change branches.
- Do not apply, pop, drop, clear or modify either stash.
- Do not fabricate test evidence or implementation results.

At the end, provide:

A. Current security and reliability findings.
B. Proposed database role and privilege matrix.
C. Proposed environment and credential architecture.
D. Proposed health endpoint behavior.
E. Exact file-by-file implementation plan.
F. Proposed security and reliability test matrix.
G. Requirement and decision traceability.
H. Risks and rollback strategy.
I. Decisions requiring human approval.
J. Final Git status and stash preservation confirmation.

Stop for human review before implementing any changes.
```

Output summary. The test login owned its database with superuser privileges. Root file loading mixed credentials, migration identity and repeatable provisioning were absent, and the default network was shared. Development privileges were unverified. Pool bounds, startup, shutdown, recovery, REL-01 and coverage evidence remained incomplete. The report proposed seven stages from credential separation through provisioning, Prisma restrictions, lifecycle, joint health design, verification and acceptance. No implementation or tests in that review. Mariam confirmed review on 2026-12-15 and approved only the decisions detailed below.

## 2026-12-15 · Codex · Stage 1 authorization and implementation

Task prompt verbatim, no redactions

```text
Continue Phase 2 backend foundation development for CodeVerdict.

Current branch: feature/backend-foundation.
Expected HEAD: 6b60e62.

I, Mariam, have reviewed the complete read-only database security and reliability planning report.

I approve the following backend implementation decisions:

1. Three-role PostgreSQL architecture.
2. Preservation of existing bootstrap identities.
3. Dedicated application schema named app.
4. Restricted migration and runtime role attributes.
5. Default-deny privileges for future application objects.
6. Explicit one-shot provisioning jobs.
7. Fail-closed handling of unexpected database state.
8. Protected supplemental environment configuration.
9. Process-level credential separation.
10. Separate development and test database networks.
11. Provisional connection pool and timeout defaults, subject to performance testing.
12. Bounded transient-only startup retries.
13. Improved graceful shutdown lifecycle.

The proposed identities are:

Development migration: cv_migrator
Development runtime: cv_app
Test migration: cv_test_migrator
Test runtime: cv_test_app

The proposed initial configuration values are:

- API pool maximum: 5
- Test pool maximum: 2
- Connection timeout: 3000 ms
- Statement timeout: 3000 ms
- Idle timeout: 10000 ms
- Health response budget: 1000 ms
- Health result lifetime: 1000 ms
- Shutdown deadline: 10000 ms
- Startup retry window: 15000 ms

These are approved provisional engineering defaults, not university-mandated values.

The following remain pending separate authorization:

- Disposable persistent-volume recovery fixtures.
- Coverage provider installation.
- Development database provisioning and cutover.
- Prisma shadow database strategy.
- Application models, migrations and seeds.

All shared health API contract decisions remain pending Kinza's approval.

All 95 existing conditional design approvals and Q1–Q12 statuses must remain unchanged.

Implementation authorization for this task is limited to Stage 1: Credential configuration and environment isolation.

Tasks:

1. Read AGENTS.md and the complete previous security and reliability planning report.

2. Verify the current branch, HEAD, Git status and both original stash identities.

3. Record the previous planning prompt, findings and Mariam's actual approvals in docs/ai-usage-log.md.

4. Record the approved implementation details separately from the original 95 design decisions. Do not fabricate Kinza's approval or university clarification.

5. Implement Stage 1 using the previously proposed file-by-file plan:

- .env.example
- .gitignore
- backend/scripts/init-env.mjs
- backend/scripts/extend-env.mjs
- backend/scripts/run-with-env.mjs
- backend/src/config/env.ts
- backend/src/config/database.ts
- backend/package.json
- backend/tests/database.test.ts
- backend/tests/environment.test.ts

6. Implement independent credential generation for bootstrap, migration and runtime identities in development and testing.

7. Preserve existing environment files and bootstrap credentials. Implement a separate safe extension mechanism that refuses to overwrite existing files.

8. Ensure private configuration files are ignored by Git and created with restrictive permissions.

9. Implement strict validation of environment, database purpose, expected identity, host, port, database name, connection options, credential separation and bounded configuration values.

10. Support the approved WSL and future Compose connection targets without accepting arbitrary database destinations.

11. Implement process-level environment allowlisting. Ensure runtime and ordinary test processes cannot inherit unrelated bootstrap, migration or development credentials.

12. Reject conflicting configuration and unsafe fallback behavior.

13. Review transitional compatibility carefully. The restricted PostgreSQL roles do not exist yet. Do not switch the actual development or test database connections to nonexistent roles.

14. If complete credential isolation requires Stage 2 or Stage 3 changes, implement and test the independent Stage 1 components and report the remaining activation dependency. Do not silently fall back to privileged runtime access.

15. Use synthetic credentials and temporary files for environment tests. Do not execute the extension mechanism against Mariam's actual private environment yet.

16. Add unit tests covering the proposed environment and credential rejection scenarios, including inherited environment variables, file overwrite protection and secret disclosure prevention.

17. Update README.md and relevant design documentation to accurately describe Stage 1 implementation and remaining dependencies.

18. Run applicable existing verification commands:

- npm run db:validate
- npm run db:generate
- npm run typecheck
- npm run lint
- npm run format:check
- npm run build
- npm test

19. Record actual test results, failures, corrections and limitations in docs/ai-usage-log.md.

20. Run git diff --check, git diff --cached --check and inspect the final Git status.

Restrictions:

- Implement Stage 1 only.
- Do not implement PostgreSQL role provisioning yet.
- Do not execute SQL.
- Do not start or stop Docker containers.
- Do not modify the actual private environment files.
- Do not expose passwords, connection URLs or secrets.
- Do not change existing bootstrap credentials.
- Do not install, upgrade or downgrade dependencies.
- package.json changes are authorized only for necessary environment and verification scripts.
- Do not modify dependency declarations or the package lockfile.
- Do not change the public health API contract.
- Do not implement new health endpoints.
- Do not implement application models, migrations or seeds.
- Do not execute database integration tests.
- Do not modify either original stash.
- Do not stage, unstage, commit or push.
- Do not change branches.
- Do not fabricate implementation evidence or AI-generated mistakes.

If an unexpected architectural dependency prevents safe Stage 1 implementation, stop and explain it before expanding the implementation scope.

At the end, provide:

A. Approved decisions recorded.
B. Stage 1 implementation summary.
C. Exact files created and modified.
D. Credential isolation architecture.
E. Environment validation behavior.
F. Unit test scenarios and actual results.
G. Verification command results.
H. Remaining activation dependencies.
I. Security limitations and blockers.
J. Stage 2 readiness assessment.
K. Final Git status and confirmation that both original stashes remain preserved.

Stop for human review.
```

### Stage 1 output and evidence · human review pending

Mariam approved the three-role split, retained bootstrap identities, app schema, restricted attributes, default-deny objects, one-shot provisioning, fail-closed drift handling, protected supplement, process separation, isolated networks, provisional limits, transient-only bounded retries and improved shutdown. Names and values are in the verbatim prompt and [database design](database-design.md). This approval authorizes only Stage 1 work. No shared health approval, change to the 95 conditional decisions or clarification of Q1–Q12.

Codex recovered the prior prompt and complete report from the prior session because the thread preview truncated it. Reviewed repository instructions, affected PBL sections, requirements, architecture, draft API, configuration, client, tests and baseline status. Implemented credential generation, exclusive protected file creation, legacy validation, environment filtering, strict role and destination checks and synthetic tests. Chose validation ceilings and a temporary launch block for review. Existing Prisma config reads a relative dotenv file. Verified the alternate working directory using `node ../node_modules/prisma/build/index.js validate --config ../prisma.config.ts` from backend/scripts. Scoped verification scripts avoid the root file. Live runtime and integration commands stop before connecting pending Stages 2–3. Same-user filesystem access remains possible.

- Applied local Prettier to the affected scripts, config and unit tests. From backend, `npm run db:validate`, `npm run db:generate` (Prisma Client 7.10.1), `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm run build` passed.
- Initial sandbox `npm run test` had seven failures across app, server and environment suites. Observed listen and spawnSync EPERM and missing child output in two launcher assertions. Authorized retry `npm test` outside the sandbox passed all 22 tests in four files without changing code or weakening checks. Database configuration 11, environment 5, app 4, server 2. No confirmed AI code defect from this retry.
- Synthetic temporary fixtures covered six credentials, restrictive permissions, reuse, duplicate keys, invalid legacy targets, overwrite refusal, inherited overrides, redacted failures, actual child environment, launch blocks, role/purpose and target combinations, redirects and numeric bounds. `git check-ignore .env .env.roles` confirmed both ignored.
- No actual environment setup, SQL, Docker, integration, coverage, performance or privilege tests. Stage 2 needs separate authorization. Development cutover, persistent recovery fixtures, coverage install, shadow strategy, models, migrations and seeds remain pending. REL-01 unchanged. Evidence supports SEC-04/05, OPS-01/02 and QA-01 only in part. LOG-01/02, QA-15, REP-01–03 and DEL-01–03 remain ongoing. No reviewer assigned to this output.
- Final `git diff --check` and `git diff --cached --check` passed. Reviewed script diff, cached summary and `git status -sbuall`. Same branch and HEAD 6b60e62, 12 pre-staged paths, 9 paths with unstaged tracked edits and 12 untracked files. Both stash hashes matched the earlier verification entry. No staging, dependency or lockfile edits by this task.

## 2026-12-15 · Stage 2A · Codex

Mariam confirmed review and acceptance of the Stage 1 report within authorized scope, including the 22-test retry and offline checks. She approved Stage 2A only. Prompt verbatim, no redactions.

```text
Continue Phase 2 backend foundation development for CodeVerdict.

Current branch: feature/backend-foundation.
Expected HEAD: 6b60e62.

I, Mariam, have reviewed and accepted the Stage 1 credential configuration and environment isolation implementation report within its authorized scope.

Accepted evidence:

- All 22 unit tests passed on the authorized retry.
- Prisma validation and generation passed.
- Typecheck, lint, formatting and build passed.
- Environment isolation and credential generation were verified using synthetic fixtures.
- Actual private environment files and bootstrap credentials remain unchanged.
- Both original Git stashes remain preserved.
- Live database-backed commands are deliberately blocked pending restricted-role activation.

I approve proceeding with Stage 2A: PostgreSQL provisioning and database isolation implementation, with static and unit verification only.

The previously approved 13 backend implementation decisions remain valid.

The approved role architecture is:

Development:
- Preserve the existing bootstrap identity.
- Migration role: cv_migrator.
- Runtime role: cv_app.

Testing:
- Preserve the existing test bootstrap identity.
- Migration role: cv_test_migrator.
- Runtime role: cv_test_app.

Application schema: app.

Perform the following tasks.

1. Read AGENTS.md, the previous security and reliability planning report, the Stage 1 implementation report and all relevant current infrastructure files.

2. Verify the current branch, HEAD, Git status and both original stash identities.

3. Record Mariam's Stage 1 acceptance and Stage 2A authorization in docs/ai-usage-log.md.

4. Review the Stage 1 implementation for compatibility with the proposed provisioning mechanism. Report any architectural inconsistency before expanding scope.

5. Implement the previously proposed Stage 2 files:

- compose.yaml
- infra/postgres/provision.sh
- infra/postgres/provision.sql
- infra/postgres/verify-privileges.sql
- infra/postgres/README.md
- backend/scripts/verify-db-target.mjs

Additional narrowly scoped test files may be created where necessary.

6. Implement short-lived PostgreSQL provisioning jobs for development and testing:

- db-provision
- db-test-provision

7. Ensure provisioning jobs receive only the credentials required for their authorized administrative purpose.

8. Implement safe identifier and credential handling. Never expose passwords in command arguments, logs, shell tracing or diagnostic output.

9. Implement an idempotent provisioning mechanism that:

- Verifies the intended database and environment.
- Verifies the expected bootstrap identity.
- Serializes concurrent provisioning.
- Creates missing managed roles.
- Verifies existing managed roles.
- Creates or verifies the dedicated app schema.
- Establishes approved schema ownership.
- Establishes approved default privileges.
- Detects unexpected role memberships, ownership and credential conflicts.
- Fails closed on unexpected database state.
- Avoids destructive reconciliation.
- Uses appropriate transaction boundaries.

10. Enforce the approved migration and runtime role restrictions:

- NOSUPERUSER.
- NOCREATEDB.
- NOCREATEROLE.
- NOREPLICATION.
- NOBYPASSRLS.
- NOINHERIT.
- No unauthorized privileged role memberships.
- No runtime ownership of application objects.
- No runtime schema creation privileges.
- No runtime temporary-table creation privileges.
- No runtime ability to assume the migration role.

11. Account for privileges inherited through PUBLIC, including database CONNECT, TEMPORARY, schema CREATE and routine execution where relevant.

12. Implement default-deny permissions for future application objects. Do not introduce blanket runtime access to future tables, sequences or routines.

13. Ensure default privilege configuration applies to the actual object-creating migration role. Account for PostgreSQL global defaults where necessary.

14. Implement read-only privilege verification scripts covering effective privileges, role memberships, ownership and database identity.

15. Implement separate development and test Compose networks while preserving:

- Existing development named volume.
- Existing temporary test storage.
- Loopback-only published ports.
- Existing test profile.
- Existing PostgreSQL image version.
- No Docker socket access for application services.

16. Implement fail-closed database target preflight checks.

17. Ensure the future test provisioning workflow cannot target the development database, development volume or development credentials.

18. Ensure existing-volume compatibility is handled conservatively. Unexpected roles, objects, ownership or credentials must cause a safe failure rather than automatic reassignment, deletion or rotation.

19. Preserve Stage 1 credential isolation and existing private environment files.

20. Do not activate the restricted runtime credentials yet. Preserve the deliberate blocking of database-backed npm commands until Stage 3 activation is separately authorized.

21. Add applicable static and unit tests using synthetic configuration and temporary fixtures. Cover target rejection, configuration isolation, provisioning input validation and secret disclosure prevention.

22. Perform static review of all SQL and shell scripts. Check shell syntax using the appropriate installed shell.

23. Validate Docker Compose configuration without displaying expanded environment variables or credentials.

24. Run applicable backend verification commands:

- npm run db:validate
- npm run db:generate
- npm run typecheck
- npm run lint
- npm run format:check
- npm run build
- npm test

25. Update relevant documentation and record actual implementation evidence, failures, corrections and limitations in docs/ai-usage-log.md.

26. Prepare a separate, exact Stage 2B live test-only provisioning procedure for subsequent human approval. Include:

- Safe synthetic or isolated test credential preparation.
- Test-only container and network verification.
- First provisioning execution.
- Repeated provisioning for idempotency verification.
- Effective privilege inspection.
- Unauthorized-operation rejection tests.
- Credential authentication checks.
- Safe cleanup.
- Development database protection.

Do not execute this procedure yet.

27. Run git diff --check, git diff --cached --check and inspect final Git status.

Restrictions:

- Implement Stage 2A only.
- Do not execute SQL against any live database.
- Do not create actual PostgreSQL roles yet.
- Do not run provisioning jobs yet.
- Do not start, stop or recreate Docker containers.
- Do not modify actual private environment files.
- Do not execute the environment extension mechanism against Mariam's actual environment.
- Do not modify or rotate existing credentials.
- Do not expose passwords, connection URLs or secrets.
- Do not modify or delete existing database volumes.
- Do not provision or modify the development database.
- Do not activate restricted Prisma runtime connectivity yet.
- Do not implement Stage 3 or subsequent stages.
- Do not execute database integration tests.
- Do not install, upgrade or downgrade dependencies.
- Do not modify dependency declarations or the lockfile.
- Do not change the public health API contract.
- Do not create application models, migrations or seeds.
- Do not create persistent-volume recovery fixtures yet.
- Do not modify either original stash.
- Do not stage, unstage, commit or push.
- Do not change branches.
- Preserve all 95 existing conditional design approvals.
- Preserve the pending status of Q1–Q12.
- Do not assume Kinza's approval.
- Do not fabricate test results, security evidence or AI-generated mistakes.

If safe implementation requires expanding the approved scope, stop and explain the dependency before proceeding.

At the end, provide:

A. Stage 1 acceptance and compatibility review.
B. Stage 2A implementation summary.
C. Exact files created and modified.
D. PostgreSQL role and privilege policy.
E. Provisioning and idempotency mechanism.
F. Credential handling and isolation controls.
G. Development and test network separation.
H. Existing-volume protection.
I. Static and unit test results.
J. Docker Compose validation results.
K. Remaining security limitations.
L. Exact proposed Stage 2B live test-only verification procedure.
M. Stage 3 activation dependencies.
N. Final Git status and original stash preservation confirmation.

Clearly distinguish implemented scripts from live verified database permissions.

Stop for Mariam's human review.
```

### Stage 2A output summary · Mariam's review pending

- Reviewed AGENTS, affected PBL and register sections, architecture, draft contract, prior security and Stage 1 reports, configuration, Compose, Prisma and launcher boundaries. The Stage 1 protected loader and fixed identifiers support the admin path. Prisma still reads a relative file and validates runtime-only targets. Kept it outside provisioning. No launch, API or approval changes. All 13 backend decisions retained, 95 conditional decisions unchanged, Q1–Q12 pending. No Kinza approval inferred.
- Updated compose.yaml, README.md, architecture, database design and this log. Added infra/postgres/{README.md,provision.sh,provision.sql,verify-privileges.sql}, backend/scripts/verify-db-target.mjs and backend/tests/provisioning.test.ts. Explicit isolated jobs, private synthetic test-only rendering, catalog checks, advisory transaction lock, SCRAM prompts and authentication, default-deny policy and read-only audit are implemented. Partial installations stop for review. Checked PostgreSQL 17 documentation on libpq, psql, creator defaults and ACL inspection and reviewed upstream initialization and prompt handling. The runbook contains the exact proposed Stage 2B procedure.
- Mistake during script inspection. Invoked node backend/scripts/init-env.mjs --help in the repository expecting help. This script has no help mode and uses exclusive file creation. Command failed with diagnostics suppressed. Existing .env timestamp remained earlier than this work and no supplement appeared. No claim of a byte comparison. Did not invoke extension on the real setup. Restricted prepare-test to a new empty owner-only temporary directory. Moved synthetic unit input from Node arguments to stdin, tightened rendered service allowlists and made initial ACL checks independent of item order.
- Backend npm run db:validate, db:generate (Prisma 7.10.1), typecheck, lint, format:check and build passed. Initial sandbox npm test had 18 passes and 7 failures in app, server and environment suites including listen and spawnSync EPERM. Authorized retry passed 25/25 across five files. After refinements, reran typecheck, lint, format:check, build and the three focused tests successfully. Final authorized npm test again passed 25/25. New cases cover malformed job inputs, trace suppression, networks, storage, role or secret substitution, unexpected configuration, target changes and SQL structure. These are static and synthetic checks only.
- /bin/sh -n infra/postgres/provision.sh (dash) and bash -n on extracted runbook blocks passed. Reviewed SQL and shell manually. Compose v5.8.1 config --no-interpolate --quiet passed with /dev/null env file. Synthetic prepare-test and development preflight rendered config --format json privately. Test-only config --quiet passed with both test profiles. Removed temporary synthetic settings and model. No actual database connections, SQL execution, container lifecycle, live privilege evidence, integration, performance or coverage checks. No real credential, volume, dependency, lockfile or private file changes.
- The Stage 2B gate remains open. Verify stock ACLs, OIDs, SCRAM pipe handling, authentication, effective denials, idempotency, isolated network and storage live after approval. Authentication follows commit. Existing-volume recovery, development authorization, Prisma migration and schema selection and activation are separate. Same-user and Docker administrator access remain trusted. OPS-01/02, SEC-04/05 and QA-01 have partial evidence only. REL-01 unchanged. LOG-01/02, QA-15, REP-01–03 and DEL-01–03 remain ongoing.
- Reviewed tracked changes, new files and status. git diff --check and git diff --cached --check passed on feature/backend-foundation at 6b60e62. Same 12 staged and 9 unstaged tracked paths, 18 untracked files including six new files. Both stash hashes match the original record. No staging or branch operations.

## 2026-12-15 · Codex · Phase 2 sequential gates

Mariam accepted Stage 2A within static and unit scope. Prompt summary, no sensitive material redacted. Continue feature/backend-foundation at 6b60e62 through live isolated Stage 2B, then restricted Prisma Stage 3 and bounded lifecycle Stage 4 only after each gate passes. Correct defects, verify all applicable checks, update evidence, preserve development, secrets, dependencies, API, approvals, Git state and stashes. Report files, counts, failures, blockers, activation and readiness for final review.

Stage 2B output summary (OPS-01/02, SEC-04/05, QA-15 partial). Sandbox Docker socket denied. Authorized local Docker 29.10.1, Compose v5.8.1, cached image sha256:1eff563f6c868b9b433566e9f3cf6e5c79fbd3b95bf70ec7277d376cdbfc50d7. My added exec -T identity check consumed piped Bash input, causing early successful exit without provisioning. Detected missing job output, saw teardown, discarded that run. Repeated extracted infra/postgres/README.md blocks via bash -c with stdin closed and explicit version query. Fresh cv2b-mrl5kxkyzwmw passed synthetic prepare-test, service and volume checks, exclusive internal testing bridge, loopback binding configuration and tmpfs inspection. Healthy PostgreSQL 17.12 codeverdict_test. Two successful jobs, identical snapshots including after probes. Migrator 16385 owns app 16387, runtime 16386 usage only. Both CONNECT without TEMP, database CREATE or elevated flags. Three SCRAM successes and three incorrect password denials, 12 SQLSTATE 42501 denials, three rollback-only default access checks passed. Scoped teardown and empty label checks passed. No development activity. Human review pending.

Stage 3 output summary. Removed root dotenv loading, scoped runtime and migration settings, configured app and effective session checks, restored gated commands. Prisma validation/generation, build, format, typecheck and lint passed before fixture helper. Unit run 24/26 with two 5s environment subprocess timeouts. Raised only those harness deadlines to 20s, retry 26/26. Live host migration failed. Diagnostic Compose port returned :0 despite requested binding and both roles returned P2010 DatabaseNotReachable. My temporary test loopback relay did not establish verified sessions and was removed. Repeated with read-only Node and backend mounts on the isolated bridge. cv2b-lfwgymn4bxsm passed migration check and 2/2 runtime Vitest cases including reconnect and migration mismatch. Fixtures torn down. Direct host path remains unavailable here. No grant or network relaxation. Stage 4 proceeds against verified Compose target.

Stage 4 output summary · human review pending. OPS-01/02, SEC-04/05, REL-01 and QA-01 partial. Implemented validated runtime limits, transient retry classification, cancellation, bounded HTTP drain and disconnect, safe errors and an internal coalescing probe. Chose 100–1000 ms backoff, 75% drain cutoff, 500 ms client query margin and an explicit development acknowledgment. No shared API changes. Replaced deprecated Vite runner config loader with native after warning.

| QA-15 local case | Expected and actual evidence | Result |
| --- | --- | --- |
| DB-LIFE | Retry transient errors only, redact permanent failures, bound stalls and probes, recover after expiry. Nine synthetic lifecycle cases behaved as expected. | Pass |
| DB-ROLE | Compose migration identity passed separately. Runtime verified and reconnected, rejected migration identity. | 2/2 integration |
| DB-REC | Five concurrent requests used at most two backend PIDs. PostgreSQL reported 3000 ms statement timeout. Slow probe returned unavailable, long query rejected with P2010 and identity query recovered. | 1/1 integration |
| DB-TERM | Real server emitted ready, SIGTERM exited 0 without stderr. Administrator counted zero restricted sessions after client exit. | 1/1 integration |

Final backend npm run db:validate, db:generate, typecheck, lint, format:check, build and npm test passed (35/35 in six files). Repeated runbook preparation through first provisioning on cv2b-b41eqyeb3e9w, then node backend/scripts/fixture-check.mjs "$work" "$network" passed migration and 4/4 integration cases. Scoped teardown and label checks passed. docker compose --env-file /dev/null -f compose.yaml config --no-interpolate --quiet passed. git diff --check and git diff --cached --check passed. No actual persistent restart, host success, in-flight forced drain, coverage, CI, PERF-01 or development evidence. LOG-01/02, QA-15, REP-01–03 and DEL-01–03 ongoing. Approval register and Q1–Q12 unchanged.

Original milestone prompt verbatim, no redactions.

```text
Continue CodeVerdict Phase 2 backend foundation development.

Current branch: feature/backend-foundation.
Expected HEAD: 6b60e62.

I, Mariam, have reviewed and accepted the completed Stage 2A implementation within its static and unit verification scope.

Verified evidence:
- Stage 1 credential configuration completed.
- Stage 2A PostgreSQL provisioning scripts implemented.
- Separate development and test network configuration implemented.
- All 25 unit tests passed.
- Prisma validation, generation, typecheck, lint, formatting and build passed.
- Docker Compose configuration validation passed.
- Both original Git stashes preserved.
- Live PostgreSQL provisioning has not yet been executed.

Assignment 2 is the almost working version of the same PBL project. We need to accelerate development while preserving mandatory security requirements.

I authorize the following combined implementation milestone. Complete the stages sequentially, with verification gates between them. Do not stop for routine intermediate human reviews.

Read AGENTS.md, the approved project documentation, the security planning report and the Stage 2A implementation report.

Verify the current Git state and preserve all existing valid work.

## Stage 2B — Live isolated PostgreSQL provisioning

Execute the reviewed Stage 2B procedure documented in infra/postgres/README.md.

- Use a unique disposable test-only Compose project.
- Use independently generated synthetic credentials.
- Verify that the configuration excludes all development services, credentials and volumes.
- Start only the isolated test database.
- Verify database readiness and actual server identity.
- Execute the provisioning job.
- Verify restricted-role authentication.
- Repeat provisioning and verify idempotency.
- Verify effective privileges and ownership.
- Test unauthorized-operation rejection.
- Verify default-deny permissions for newly created application objects.
- Verify actual network isolation.
- Test incorrect credential rejection.
- Record actual PostgreSQL and Docker results.

Correct implementation defects within the authorized scope and rerun affected checks.

Do not proceed to Stage 3 until live provisioning and privilege verification pass.

## Stage 3 — Prisma migration and runtime identity separation

Implement the previously approved Stage 3 architecture.

- Separate Prisma migration and runtime credentials.
- Configure the dedicated app schema.
- Enforce restricted runtime identity.
- Implement effective database identity verification.
- Preserve process-level credential isolation.
- Support approved WSL and Docker Compose targets.
- Prevent ordinary application processes from receiving administrative credentials.
- Prevent privileged fallback.
- Restore database-backed commands with appropriate fail-closed activation checks.
- Verify restricted Prisma connectivity using the isolated test database.
- Add and execute relevant unit and database integration tests.

Do not create permanent application models or migrations yet.

## Stage 4 — Database reliability and lifecycle

After Stage 3 verification passes, implement the previously approved internal reliability improvements.

- Bounded database connection pools.
- Approved connection, statement and idle timeouts.
- Bounded transient-only startup retries.
- Safe startup failure handling.
- Graceful shutdown.
- Connection cleanup.
- Sanitized database error reporting.
- Database failure and recovery tests.
- Internal bounded database health probing where appropriate.

Use the previously approved provisional engineering defaults.

Do not change the public health API response contract or introduce new public health endpoints until joint approval is recorded.

## Final verification

Run all applicable checks:

- Prisma validation and generation.
- Typecheck.
- Lint.
- Formatting.
- Build.
- Unit tests.
- Database integration tests.
- Restricted-role security tests.
- Database failure and recovery tests.
- Docker Compose configuration validation.
- Git diff checks.

Update README.md, infrastructure documentation, implementation status and docs/ai-usage-log.md with actual evidence.

Record genuine AI mistakes, their detection and corrections without fabricating examples.

Clean up only temporary resources created specifically for this verification.

## Restrictions

- Do not modify the actual development database.
- Do not modify existing private environment files.
- Do not delete existing containers or volumes.
- Do not expose credentials or secrets.
- Do not weaken security controls to make tests pass.
- Do not use privileged runtime fallback.
- Do not install or change dependencies without approval.
- Do not create permanent application models, migrations or seeds yet.
- Do not change the public health API contract.
- Do not assume Kinza's approval.
- Preserve all 95 conditional design approvals and pending Q1–Q12.
- Do not modify either original Git stash.
- Do not stage, commit, push or change branches.
- Do not fabricate test or implementation evidence.

Proceed without routine intermediate reviews. Stop only for significant security issues, unexpected database state, necessary scope expansion or an unresolved verification failure.

At completion, provide a consolidated report containing:

1. Stage 2B live verification results.
2. Stage 3 implementation and restricted Prisma connectivity results.
3. Stage 4 reliability implementation and verification results.
4. Exact files created and modified.
5. Unit, integration and security test counts.
6. Actual failures and corrections.
7. Remaining blockers.
8. Exact requirements for safe development database activation.
9. Readiness for physical database models, migrations and authentication.
10. Final Git status and original stash preservation.

Stop for final human review.
```

### 2026-12-15 — backend milestone A–E (LOG-01/02, QA-15, REP-01–03, DEL-01–03)

Prompt summary (no secret redactions, repository instructions supplied separately). Mariam accepted Stages 2B, 3 and 4 within prior verified scope and provisional retry, drain and timeout defaults. Continue feature/backend-foundation at 6b60e62 through reviewed SQL and restricted Compose deploy, identity/settings models, authentication and email boundary, explicit essential seed, automated checks and Kinza handoff. Preserve health, shared contracts, 95 conditional approvals, Q1–Q12, private environments, existing resources, index and stashes. Stop for human review. Initial inspection found pre-existing mixed changes and two stashes. Docker socket denied inside sandbox. Approved image inventory found PostgreSQL 17.12. Human review of this milestone pending.

Interim output and corrections. Generated the identity domain from the database design. An initial offline diff emitted no SQL and then a schema-engine error. Debugging with only offline inputs identified a missing datasource. A dedicated offline configuration and the installed engine produced the diff. Removed public schema creation and added transaction, constraints and explicit grants. The first fresh Compose run applied one migration, repeated with no pending migrations, passed four database tests and the post-deploy audit. Built authentication, seed and tests. First sandbox unit attempt passed 30 of 37 with loopback and subprocess failures. Authorized npm test passed 37 of 37. These environment failures do not establish generated-code defects.

The expanded fixture command exited successfully after adding registration, login, recovery, invitation, session, seed and denial tests. Review found the initial migration granted table-wide UPDATE and the expiry tests rewrote issued rows. Restricted UPDATE to service columns and changed expiry tests to insert already expired fixtures. Added post-run administrator assertions for sanitized audit metadata, one seed event and one completed migration, and a cleanup inventory. No dependency installation or real mail.

<details>
<summary>Original milestone prompt, no redactions (repository instructions separate)</summary>

```text
Continue CodeVerdict development on feature/backend-foundation.

Expected HEAD: 6b60e62.

I, Mariam, accept the completed Stage 2B, Stage 3 and Stage 4 implementations within their verified scope.

Accepted evidence:
- Live PostgreSQL provisioning and idempotency passed.
- Restricted migration and runtime identities verified through Compose.
- All 35 unit tests and 4 database integration tests passed.
- Live authentication, unauthorized-operation and default-deny checks passed.
- Database reliability and graceful shutdown verified within the tested scope.
- Both original Git stashes preserved.

I also accept the documented implementation choices of exponential retry delays from 100 to 1,000 ms, 75% shutdown draining cutoff and 500 ms client query timeout margin as provisional engineering defaults.

Assignment 2 requires an almost working version of CodeVerdict. We must now prioritize functional application development.

Direct WSL database connectivity and existing development database activation may remain deferred. Continue database-backed development and testing through isolated Docker Compose environments.

Read AGENTS.md and all relevant approved requirements, architecture, API contract, database design, decision register and infrastructure documentation.

Implement the following milestone sequentially without stopping for routine intermediate reviews.

## Part A — Migration workflow and database security adaptation

- Adapt the pre-model database audit policy to support legitimate application tables and migrations.
- Preserve strict migration/runtime identity separation.
- Preserve default-deny privileges.
- Implement explicit least-privilege grants for application objects.
- Ensure runtime cannot modify migration history or perform schema changes.
- Establish a reproducible migration workflow using reviewed, version-controlled SQL migrations.
- Use Prisma migrate deploy for applying reviewed migrations.
- Use schema-diff or an isolated disposable shadow database for migration generation where necessary.
- Never grant CREATEDB or administrative privileges to the ordinary runtime or migration role.
- Verify migration execution and repeated deployment using disposable PostgreSQL fixtures.
- Add a container-compatible one-shot migration mechanism.

## Part B — Physical database models

Implement the first application database domain using the approved database design.

Include the required models for:

- User accounts and role identities.
- Admin, Teacher and Student roles.
- Secure server-side sessions.
- Email verification tokens.
- Password reset tokens.
- Authentication throttling.
- Audit events.
- Supported programming languages.
- Platform settings and settings versioning where required by the approved design.

Use appropriate constraints, indexes, foreign keys, timestamps and uniqueness rules.

Do not invent business requirements that contradict the approved documentation.

Do not implement unresolved university decisions as irreversible behavior.

Generate and review the initial migration SQL. Apply it only to isolated test databases.

Verify database constraints, migration repeatability and effective runtime permissions.

## Part C — Authentication and authorization

Implement the authentication functionality defined in the approved API contract.

Include:

- Secure Argon2id password hashing.
- Separate admin login.
- Teacher and Student login.
- Student registration.
- Secure session creation, validation and revocation.
- Logout.
- Email verification token generation and consumption.
- Password reset token generation and consumption.
- Authentication throttling.
- CSRF protection.
- Secure cookie configuration.
- Role-based authorization middleware.
- Account status enforcement.
- Generic authentication errors that prevent account enumeration.
- Sanitized security audit events.

Use cryptographically secure token generation. Store token hashes rather than plaintext tokens where appropriate.

Implement the approved email delivery boundary for verification and password reset. If the complete mail infrastructure is not yet available, use an explicit test adapter and document the remaining integration requirement. Never falsely report that real emails have been delivered.

Use the approved API contract without silently changing shared endpoints or response structures.

If a required dependency is missing, provide the exact package, purpose and proposed version for approval. Continue independent implementation tasks where possible.

## Part D — Initial administrator and essential seed

Implement an explicit, idempotent essential seed mechanism.

- Create the initial administrator using environment-provided credentials.
- Seed supported programming languages and essential platform settings.
- Never hardcode real passwords.
- Never print credentials.
- Reject missing or insecure production administrator credentials.
- Verify repeated seeding does not create duplicates.

Full demonstration data, problems, tests and sample submissions will be implemented in a later milestone.

## Part E — Automated verification

Implement and execute relevant tests covering:

- Database migrations and constraints.
- Explicit runtime grants.
- Unauthorized schema modification rejection.
- Password hashing and verification.
- Valid and invalid login.
- Separate administrator authentication.
- Registration and duplicate accounts.
- Session expiry and revocation.
- Verification and reset token expiry and single-use enforcement.
- Authentication throttling.
- CSRF protection.
- Wrong-role access rejection.
- Unauthorized access.
- Essential seed idempotency.
- Credential and sensitive data disclosure prevention.

Run all applicable Prisma, TypeScript, lint, formatting, build, unit and isolated integration checks.

Preserve all existing passing tests.

## Documentation and collaboration

Update:

- README.md
- docs/database-design.md
- Relevant architecture and implementation documentation.
- docs/ai-usage-log.md

Record actual prompts, implementation results, failures, AI mistakes and corrections.

Provide Kinza with a concise frontend integration summary of the implemented authentication endpoints, request/response structures, cookies, CSRF flow and error handling.

## Restrictions

- Do not modify the actual development database or existing private environment files.
- Do not delete existing containers or volumes.
- Use isolated disposable database environments for migrations and tests.
- Do not weaken database permissions or security controls.
- Do not expose secrets.
- Do not change the approved technology stack.
- Do not change shared API contracts without joint approval.
- Do not change the public health API contract pending Kinza's approval.
- Preserve all 95 conditional design approvals and pending Q1–Q12.
- Do not modify either original Git stash.
- Do not install dependencies without approval.
- Do not stage, commit, push or change branches yet.
- Do not fabricate evidence.

Proceed through implementation and verification without unnecessary intermediate planning reports.

At completion, provide a consolidated report containing:

1. Migration workflow and database security implementation.
2. Physical models and relationships implemented.
3. Authentication features and endpoints implemented.
4. Essential seed implementation.
5. Actual unit, integration and security test results.
6. Genuine failures and corrections.
7. Exact files created and modified.
8. Frontend integration instructions for Kinza.
9. Remaining blockers and incomplete features.
10. Final Git status and stash preservation.
11. Readiness for Admin, Teacher and Student feature development.

Stop for human review.
```

</details>

Final evidence (2026-12-15, pending human review). In backend, npm run db:validate, npm run db:generate, npm run typecheck, npm run lint, npm run format:check and npm run build passed. Authorized npm test passed 37/37 across seven files. From root bash infra/postgres/test.sh exited zero on the narrowed grant policy. One migration applied, repeat had no pending migrations, two essential seed runs succeeded, four database and five authentication integration tests passed. Repeated provisioning audit, SCRAM and denial probes, history and sanitized audit assertions and fixture cleanup passed. Git diff checks passed. HEAD 6b60e62, original stashes 66ae6ba and d15cddd. No development activation, browser tests, live mail, coverage, ZAP, performance run, CI or persistent recovery verification. Human acceptance of this milestone remains pending.

## 2026-12-15 — Human acceptance and Git checkpoint

**Reviewer and decision** — Mariam accepted the database migration, eight physical models, backend authentication and essential seed within the verified scope above. This supersedes the pending milestone review. She confirmed 46 passing tests (37 unit, four database and five authentication integration). The checkpoint uses the earlier run. No tests were rerun for this documentation and Git task.

**Codex prompt** (verbatim, no redactions)

```text
I, Mariam, accept the completed database migration, physical models, authentication and essential seed milestone within its verified scope.

All 46 automated tests passed.

Before proceeding with additional features, create a safe Git checkpoint.

- Verify the current branch is feature/backend-foundation.
- Review all staged, unstaged and untracked implementation files.
- Verify that no private environment files, credentials, generated Prisma artifacts, build outputs or temporary fixtures will be committed.
- Check for accidental secret disclosure in the proposed commit.
- Preserve both original Git stashes.
- Record human acceptance in docs/ai-usage-log.md.
- Document the provisional authentication parameters and remaining limitations.
- Run Git diff checks.
- Stage only reviewed, intended project files, including all required source files, migrations, tests and documentation.
- Commit the verified implementation with an appropriate descriptive commit message.
- Push to origin feature/backend-foundation.

Do not merge into main, change branches, modify private environment files or delete stashes.

Report the commit hash, pushed branch, final Git status and any blockers.
```

**Output summary** — Codex checked the branch, both stash IDs, staged and working changes, untracked paths and ignore rules. A local pattern scan found no apparent credentials in the proposed files. Matches included test markers, environment references and Git hashes. Updated stale review wording and documented [provisional authentication parameters and limitations](auth-integration.md#provisional-backend-parameters). No implementation changes or new AI code failures during checkpoint preparation. New documentation awaits human review. Shared contract decisions, demo seed and outstanding QA and delivery evidence remain open (AUTH-01/02, DATA-01/02, MAIL-01, QA-13/15, LOG-01/02, REP-01–03, DEL-01–03).

## 2026-12-15 — Assignment 2 backend modules, pending review

Codex started from 034d57e. Prompt summary (no secrets included) — Mariam requested sequential Admin management, durable Nodemailer and Mailpit delivery, and Teacher problem authoring with all import and comparison modes. Preserve the 46-test baseline, approved stack, 95 conditions, Q1–Q12, private environments, existing databases, containers, volumes and stashes. Obtain dependency approval, use isolated Compose verification, document real results and corrections and stop for human review. No execution, AI judging, simulated verification or merge. AUTH-01/02, ADM-01, MAIL-01, EDU-01, PROB-01, SEC-01/04/05, CMP-01, REF-01, QA-01–09/15, LOG-01/02, REP-01–03, DEL-01–03.

<details><summary>Original request (verbatim, no redactions)</summary>

```text
Continue CodeVerdict development on feature/backend-foundation from the latest verified and pushed checkpoint.

Read AGENTS.md and the approved requirements, architecture, API contract, database design, decision register and authentication integration documentation.

The database foundation, initial physical models, authentication and essential seed milestone has been accepted within its verified scope. All 46 existing automated tests passed.

Assignment 2 requires an almost working version of CodeVerdict. Prioritize functional implementation over additional standalone planning reports.

Implement the following modules sequentially.

## Module 1 — Admin account and platform management

Implement the approved Admin functionality:

- Admin-only authorization.
- Teacher and Student account creation.
- Account listing, search, filtering and pagination.
- Account detail and permitted updates.
- Account activation and deactivation.
- Teacher and Student invitation issuance.
- Secure invitation acceptance.
- Atomic CSV account import with validation and duplicate handling.
- Platform settings management.
- Supported language configuration.
- Execution time and memory configuration.
- AI enablement configuration.
- Versioned settings.
- Sanitized audit events.
- Admin dashboard data based on actual implemented functionality.

Implement the approved database models and explicit least-privilege migration grants.

Do not permanently delete user records while the university deletion clarification remains pending.

Do not fabricate queue statistics or worker status. Represent unimplemented services accurately.

## Module 2 — Email infrastructure

Implement the approved email architecture:

- Nodemailer SMTP adapter.
- Mailpit development email catcher.
- Durable database-backed email intents.
- Background email processing.
- Bounded retries.
- Sent and failed delivery records.
- Secure SMTP environment configuration.
- Invitation and welcome emails.
- Email verification.
- Password reset.
- Extensible support for future assignment, submission and result notifications.

Connect the existing authentication module to the real development mail adapter.

Ensure email delivery failures do not expose credentials or block unrelated application operations.

Verify actual email delivery to Mailpit using synthetic accounts.

If new dependencies are required, provide their exact package names, versions and purposes for approval. Continue independent implementation tasks while approval is pending.

## Module 3 — Teacher problem bank

Implement the approved problem-bank database models and backend APIs:

- Teacher-authorized problem creation, listing, editing and archiving.
- Problem title and Markdown statement.
- Input and output descriptions.
- Constraints.
- Difficulty and tags.
- Time and memory limits.
- Maximum marks.
- Language-specific starter code.
- Reference solutions.
- Public and hidden test cases.
- Test case weights.
- Output comparison configuration.
- Exact comparison.
- Ignore trailing whitespace comparison.
- Token comparison.
- Floating-point tolerance comparison.
- Single and bulk test case import using approved formats.
- Draft and published problem version foundations.
- Ownership and authorization enforcement.

Preserve the mandatory minimum of two public and eight hidden test cases for publication.

Implement publication prerequisites, but do not allow actual publication without successful reference-solution verification. The execution engine is not implemented yet. Never simulate successful verification or falsely mark a problem as verified.

Ensure hidden inputs and expected outputs cannot appear in student-accessible API responses, errors or logs.

## Verification

Add and execute relevant automated tests for:

- Admin-only permissions.
- Teacher and Student account management.
- Invitation issuance and acceptance.
- CSV validation and atomic import.
- Account deactivation and session revocation.
- Settings validation and versioning.
- Actual Mailpit email delivery.
- Email failure and retry behavior.
- Teacher problem ownership.
- Problem and test case validation.
- Output comparison modes.
- Hidden test case disclosure prevention.
- Publication prerequisite enforcement.
- Database migration and runtime privilege enforcement.

Preserve all existing passing tests.

Run Prisma validation and generation, typecheck, lint, formatting, build, unit tests and isolated integration tests.

Update README.md, database documentation, implementation status, docs/ai-usage-log.md and frontend integration documentation.

## Restrictions

- Continue using isolated Docker Compose environments for database-backed verification.
- Do not modify the existing development database or private environment files.
- Do not delete existing containers or volumes.
- Do not expose credentials.
- Do not weaken security controls.
- Do not change the approved technology stack.
- Do not silently change shared API contracts.
- Preserve all 95 conditional design approvals and pending Q1–Q12.
- Preserve both original Git stashes.
- Do not install dependencies without approval.
- Do not implement the full execution engine or AI judge in this milestone.
- Do not fabricate implementation or testing evidence.
- Do not merge into main.

Proceed without unnecessary intermediate reviews. Stop only for required dependency approval, significant security issues, unresolved architectural decisions or verification failures.

At completion, provide a concise consolidated implementation report, actual test results, files changed, frontend integration instructions, genuine AI mistakes and corrections, remaining blockers and readiness for Teacher assessment management and Student submissions.

Stop for human review.
```

</details>

Dependency decision — Mariam replied “Approve all listed packages and image” for nodemailer 10.6.7 (SMTP), csv-parse 7.0.3 (CSV), yauzl 3.4.0 (ZIP), @types/nodemailer 8.0.2 and @types/yauzl 3.4.0 (development declarations), and axllent/mailpit:v1.27.8. Installed exact direct versions with npm scripts disabled and pulled the catcher.

Interim output and corrections — Codex added three migrations and the Admin, mail and bank modules. The comparator initially accessed tolerances before narrowing the TypeScript union. Restricting the numeric branch to float corrected that. Starting Mailpit before the database-only network assertion broke the fixture. Moved catcher startup behind those probes and retained isolation checks. Mixed-case synthetic email keys broke two integration scenarios. Normalized the fixture keys. Sandbox EPERM affected seven unit tests, which passed with loopback and subprocess permission. This is an environment issue. The first full integration attempt passed 12/15. A further registration test failure required a clean rerun.

Final verification summary — From backend, npm run db:validate, npm run db:generate, npm run format, npm run typecheck, npm run lint, npm run format:check, npm run build and npm test passed. Unit tests passed 46/46 across eight files. From root, bash infra/postgres/test.sh exited zero with 15/15 integration tests across two files. Total 61, including the original 46. A fresh run applied four migrations, repeated deployment with no pending changes, seeded twice, verified privilege and sanitized audit assertions and confirmed fixture cleanup. The earlier registration failure did not recur in either subsequent run. Its cause was not established. The pg driver warned about overlapping queries on one client. Investigate before pg 9. Git diff checks passed. Human review pending.

| AI-generated checks | Requirement | Steps and expected outcome | Final observation | Corrections |
|---|---|---|---|---|
| A2-01 | AUTH-01/02, ADM-01, QA-02 | Deny other roles, issue invitation, consume once, deactivate, reactivate, edit email | Passed, revoked cookie denied and changed address requires invitation | Normalize fixture identity |
| A2-02 | AUTH-01, ADM-01 | Reject malformed and duplicate CSV atomically, import two valid rows, check pagination and stale settings | Passed, no partial account and one new revision | None |
| A2-03 | MAIL-01, QA-07 | Read synthetic invitation from Mailpit, confirm welcome, verification and recovery messages, inject three send failures | Passed, terminal ciphertext cleared and failed attempts retained | Start catcher after provisioning |
| A2-04 | EDU-01, PROB-01, SEC-01, REF-01, QA-02/03 | Exercise ownership, marker denials, ceilings, imports, case edits, publication and archive | Passed, no student marker response or publication | Normalize fixture identity |
| A2-05 | CMP-01, QA-01 | Compare exact, line ends, tokens and numeric tolerances, check ZIP rejection and authenticated ciphertext | Passed | Narrow comparator type |
| A2-06 | SEC-04/05, QA-09 partial | Attempt publication inserts, history deletion and snapshot updates with runtime login | Passed, denied | Updated both privilege inventories |

The new tests are partial evidence for QA-15. No claim of comprehensive endpoint coverage, browser integration, external SMTP, CI, measured coverage, ZAP, runner/AI tests, persistent upgrades, performance or 50-student simulation. LOG-02, reporting and delivery obligations remain open. See [integration notes](staff-integration.md) and [database trust boundaries](database-design.md#assignment-2-backend-increment).

## 2026-12-15 — Mariam accepted the Assignment 2 backend increment

Mariam accepted Admin management, email infrastructure and the Teacher problem bank within the verified scope recorded above. She confirmed 61 passing tests including all 46 prior tests, and actual Mailpit delivery. This supersedes the pending milestone review. The checkpoint relies on those results. Codex did not rerun application tests or change dependencies during checkpoint preparation.

**Prompt** (verbatim, no redactions)

```text
I, Mariam, accept the completed Admin management, email infrastructure and Teacher problem-bank milestone within its verified scope.

All 61 automated tests passed, including the previous 46 tests. Actual Mailpit delivery was verified.

Create a safe Git checkpoint before further feature development.

- Verify branch feature/backend-foundation and base commit 034d57e.
- Review all 37 changed and newly created project files.
- Check dependency compatibility and known vulnerabilities.
- Check for accidental secret disclosure.
- Exclude private environment files, generated artifacts and temporary fixtures.
- Record my acceptance and remaining limitations in docs/ai-usage-log.md.
- Preserve the unresolved authentication test failure and PostgreSQL driver warning as documented findings.
- Run Git diff checks.
- Stage all reviewed and intended implementation files.
- Commit with a descriptive message.
- Push to origin feature/backend-foundation.
- Preserve both original stashes.

Do not merge into main, change branches, modify the development database or private environment files.

Report the commit hash, push status, security findings and final Git status.
```

**Codex checkpoint summary** — Reviewed 19 modified and 18 new files on feature/backend-foundation at 034d57e. The local pattern scan found no apparent credentials. Embedded ZIP samples are synthetic test inputs. modules.fixture.ts is reusable test source. Private environments, generated clients, output directories, installed modules and disposable test data are excluded. Original stash IDs start with 66ae6ba and d15cddd. No new AI implementation failures during checkpoint preparation.

**Dependency review** — npm ls --all passed. Node 24.24.0 satisfies the declared engine ranges in the backend lockfile. Both npm audit and npm audit --omit=dev reported three high entries, zero critical, attributable to the pre-existing prisma 7.10.1 → @prisma/config 7.10.1 → effect 3.20.0 chain ([regular expression denial of service](https://github.com/advisories/GHSA-7589-6fvf-x4pw)). Application reachability remains unverified. The suggested Prisma 6 downgrade requires compatibility review. Mailpit v1.27.8 falls within the [thumbnail denial-of-service advisory](https://github.com/axllent/mailpit/security/advisories/GHSA-379p-g4f4-hq5h), patched in 1.32.0. Restrict the catcher to isolated synthetic mail. Review upgrades and retest before wider use. No full container image scan was performed.

**Open findings** — The earlier authentication registration failure remains unexplained despite two passing reruns. The pg warning about concurrent queries on a single client remains unresolved before pg 9. The acceptance excludes persistent activation and recovery, external SMTP, separate worker deployment, database separation for student academic reads, browser and performance evidence, CI, coverage, ZAP, execution, reference verification, publication, judging, assessment management and submissions. All 95 design conditions and Q1–Q12 remain open as previously recorded. QA-15, LOG-01/02, REP-01–03 and DEL-01–03 evidence remains partial. New checkpoint notes await human review.

## 2026-12-15 · Teacher assessment drafts at 6ca71f6 · human review pending

LOG-01/02, QA-15, REP-01–03, DEL-01–03. User prompt verbatim, no redactions.

```text
Continue CodeVerdict development on feature/backend-foundation from the latest verified Git checkpoint.

Read AGENTS.md and the approved requirements, architecture, API contract, database design, decision register and relevant integration documentation.

The Admin management, email infrastructure and Teacher problem-bank milestone has been accepted within its verified scope. All 61 existing automated tests passed.

Assignment 2 is approaching. Prioritize functional implementation and concise reporting rather than repeated planning documents.

Implement the following modules sequentially with verification gates.

## Module 1 — Teacher assessment management

Implement the approved assessment database models, migrations and APIs.

Include:

- Assessment creation, editing, listing and details.
- Teacher ownership and authorization.
- Selection of published problem versions.
- Assessment opening and closing timestamps.
- Personal assessment duration.
- Allowed programming languages.
- Submission limits.
- Scoring configuration.
- Execution and AI scoring weights.
- Unique assessment joining codes.
- Optional assessment passwords stored securely.
- Student assignment management.
- Assessment lifecycle and publication validation.
- Assignment notification through the existing email infrastructure.
- Server-authoritative UTC timestamps.
- Audit events.

Preserve immutable published problem versions and enforce assessment prerequisites.

Keep publication blocked wherever required dependencies are unavailable.

Do not silently resolve pending university clarification questions.

## Module 2 — Secure Docker execution engine

Implement the approved isolated execution architecture for:

- Python.
- C++.
- JavaScript.

Implement:

- Dedicated execution service.
- Redis and BullMQ job infrastructure.
- Separate run and submission queues according to the approved architecture.
- Durable job state and recovery.
- Configurable worker concurrency.
- Fresh disposable execution containers.
- Isolated compilation and execution.
- Non-root execution.
- Disabled container networking.
- Read-only root filesystem and bounded temporary storage.
- CPU, wall-time, memory, process and output limits.
- Dropped Linux capabilities and no-new-privileges.
- Bounded compilation.
- Reliable timeout handling and container cleanup.
- Safe input delivery through stdin.
- Output comparison outside the execution sandbox.
- Actual execution time and memory measurement.
- Bounded infrastructure retries.

Never mount the Docker socket into the web API or student execution containers.

Use the approved dedicated runner and restricted Docker daemon architecture. If safe runner isolation cannot be established, stop and report the blocker instead of weakening security.

Never expose database credentials, environment secrets, host files, hidden expected outputs or other test cases to student execution containers.

Implement deterministic verdict classification:

- Accepted (AC)
- Wrong Answer (WA)
- Compilation Error (CE)
- Runtime Error (RE)
- Time Limit Exceeded (TLE)
- Memory Limit Exceeded (MLE)
- Output Limit Exceeded (OLE)
- Internal Error

Internal infrastructure failures must not unfairly penalize students.

Reuse the implemented output comparison modes.

Do not simulate successful execution or fabricate verdicts.

## Module 3 — Reference solution verification and publication

Connect the Teacher problem bank to the real execution engine.

Implement:

- Reference solution verification against every configured test case.
- Actual time and memory limit enforcement.
- Verification job status.
- Sanitized verification results.
- Reference verification invalidation when relevant problem content changes.
- Minimum two public and eight hidden test cases.
- Validation of test case weights and problem configuration.
- Actual publication only after successful verification.
- Immutable published problem snapshots.
- Authorization and audit logging.

Enable assessment publication only when its required prerequisites are genuinely satisfied.

## Module 4 — Testing and verification

Preserve all existing passing tests.

Add and execute tests covering:

- Assessment creation and validation.
- Teacher ownership and wrong-role denial.
- Assessment timing and joining-code constraints.
- Queue processing and recovery.
- Actual execution in all three supported languages.
- All applicable verdict categories.
- Output comparison correctness.
- Reference solution success and failure.
- Publication prerequisite enforcement.
- Hidden test case disclosure prevention.
- Sandbox security and resource-limit enforcement.
- Container cleanup after failures.

Perform controlled malicious-code containment tests only in the isolated authorized test environment, including infinite loops, excessive process creation, excessive memory and output, and unauthorized file and network access.

Do not run unsafe workloads until containment controls are established.

Run Prisma validation and generation, typecheck, lint, formatting, build, unit tests and isolated integration tests.

If new packages or Docker images are required, request approval together with exact versions, purposes and security considerations. Continue independent tasks while approval is pending.

## Documentation and frontend handoff

Update README.md, architecture, database design, implementation status, frontend integration documentation and docs/ai-usage-log.md.

Document actual implementation evidence, genuine AI mistakes and corrections.

Provide Kinza with assessment-management and reference-verification integration details.

## Restrictions

- Preserve all 95 conditional design approvals and pending Q1–Q12.
- Preserve both original Git stashes.
- Do not modify the existing development database or private environment files.
- Do not delete existing containers or volumes.
- Use isolated disposable environments for verification.
- Do not weaken security controls.
- Do not expose secrets or hidden test data.
- Do not silently change shared API contracts.
- Do not change the public health API contract without recorded joint approval.
- Do not install unapproved dependencies.
- Do not implement the AI judge in this milestone.
- Do not fabricate test results.
- Do not commit, push or merge until human review.

Proceed without unnecessary intermediate reviews.

At completion, report actual implemented features, execution results for each language, verdict coverage, sandbox security evidence, migration and queue verification, test counts, files changed, frontend integration details, remaining blockers and readiness for Student participation, runs and submissions.

Stop for human review.
```

**Output summary** — Implemented draft storage, Teacher APIs, assignment intents held until publication, role transition checks, audit and tests. Empty draft pins, code format, validation bounds and holding mail are provisional. The dedicated restricted daemon was unavailable. Stopped before runner, queue, language execution, hostile tests and reference verification. No new packages or images installed. See architecture and staff handoff.

**Review corrections** — I initially updated provisioning privileges without updating the separate runtime check for 22 relations. Source review found the mismatch before the migration check ran. Updated the runtime count to 27 and matched the table and column grants. I also initially dispatched assignment and publication requests using path suffixes, which could misclassify a trailing slash. Switched to the Express matched route pattern before testing. These were code review findings. Neither caused an observed test failure.

**Evidence summary** — Backend npm run db:validate, db:generate, typecheck, lint, format:check and build passed. The first sandboxed unit run passed 39 of 46 with seven failures including EPERM. After adding ten unit cases, npm test with approved process and loopback access passed 56/56. bash infra/postgres/test.sh passed 16/16 including one new assessment workflow. Five migrations, repeat deploy, repeat seed, privilege checks, sanitized audit and fixture cleanup passed. Existing pg concurrent query deprecation warning persists. No coverage, ZAP, performance or browser evidence added. Pending human review.

## 2026-12-15 · Mariam’s acceptance and end-of-day checkpoint

Prompt verbatim, no redactions.

```text
I, Mariam, accept the completed Teacher assessment draft-management milestone within its verified scope.

All 72 automated tests passed.

I accept incomplete assessment drafts and holding assignment notifications until publication as provisional implementation decisions.

Create a safe end-of-day Git checkpoint.

- Verify branch feature/backend-foundation and base commit 6ca71f6.
- Review all 17 changed and newly created files.
- Check for accidental secret disclosure.
- Record my acceptance in docs/ai-usage-log.md.
- Preserve all documented security findings and unresolved blockers.
- Run Git diff checks.
- Stage only reviewed and intended project files.
- Commit and push to origin feature/backend-foundation.
- Verify remote synchronization and a clean working tree.
- Preserve both original Git stashes.
- Document the exact development continuation point for the next session.

Do not merge into main, change branches, install dependencies, modify private environment files or the development database.

Do not start execution-runner setup or additional feature development.

Report the commit hash, push status, final Git status and remaining blockers. Stop after successful checkpoint.
```

**Acceptance** — Mariam accepted the verified EDU-01 and MAIL-01 draft scope on 2026-12-15, including incomplete drafts and holding assignment notifications until publication as provisional choices. This supersedes the pending milestone review above. The prior 56 unit and 16 isolated integration passes are the evidence for acceptance. No tests were rerun for this Git checkpoint.

**Continuation** — Resume on feature/backend-foundation at the commit containing this entry, titled “feat(backend): add Teacher assessment drafts and held assignment notifications”, directly after 6ca71f6acd378e49135d395915d39746ef651f6f. Verify local and origin tips and leave stashes 66ae6ba and d15cddd intact. Migration 202612150005_exams was verified on fresh disposable storage only. Next is Module 2, the SEC-02/03 dedicated restricted Docker daemon isolation gate. No runner setup has begun. Obtain approval for exact dependencies, images and privileged changes before setup. Keep hostile workloads blocked until isolation is established. Queues, recovery, execution, reference verification, publication, actual assignment delivery and Student participation remain pending.

**Checkpoint review summary** — Reviewed the 17 intended paths. The prior dependency and Mailpit advisories, pg warning, historical authentication failure, key rotation, upgrade preflight, draft link privileges, publication freeze and wider QA gaps remain open. All 95 conditional decisions and Q1–Q12 are unchanged. No new AI code failures were observed during checkpoint preparation.

## 2026-12-16 · Assignment 2 local integration · pending human review

User prompt (verbatim, no redactions)

> Resume CodeVerdict development on feature/backend-foundation from checkpoint d29a037.
>
> All 72 existing automated tests previously passed.
>
> Our deadline is Friday, December 18, 2026. Our immediate target is Assignment 2: Almost Working Version of the Online Code Judge Platform, not the complete final PBL submission.
>
> Read AGENTS.md, README.md, requirements, architecture, API contract, decision register, database design, auth-integration.md, staff-integration.md and PostgreSQL provisioning documentation.
>
> Kinza has completed the frontend foundation but identified these integration blockers:
>
> 1. Development database activation remains unauthorized.
> 2. Migration and seed commands are unclear.
> 3. Frontend HTTPS and Vite API proxy configuration are pending.
> 4. Exact local development commands are required.
>
> Resolve these blockers with the shortest safe, reproducible implementation path.
>
> Prefer a fresh, isolated, persistent Docker Compose integration environment rather than modifying the existing development database if this avoids unnecessary activation delays.
>
> Implement and verify:
>
> - Secure private environment initialization.
> - PostgreSQL startup and restricted role provisioning.
> - Container-based Prisma migration deployment.
> - Essential seed execution and repeatability.
> - Mailpit startup.
> - Backend startup and actual database connectivity.
> - Backend health verification.
> - Exact setup, start, stop, restart, migration, seed and test commands.
> - A reproducible local development workflow for both team members.
> - HTTPS frontend origin and Vite API proxy requirements.
> - Secure cookies, CSRF bootstrap and credentialed authentication requests.
>
> Review the existing database activation safeguards. Do not bypass them. If the existing development database must be modified, provide verified activation, backup and rollback procedures and request explicit approval.
>
> Use actual repository scripts. Implement missing scripts where necessary rather than inventing commands.
>
> Review the documented effect dependency vulnerabilities, Mailpit advisory, intermittent authentication failure and PostgreSQL driver warning. Recommend compatible remediation and request approval before dependency changes.
>
> Preserve all existing passing tests, approved architecture, security controls, original stashes and pending university decisions.
>
> Do not modify Kinza's branch, merge into main, expose secrets or delete existing resources.
>
> Do not spend time implementing advanced final-PBL features.
>
> Update README.md, integration documentation and docs/ai-usage-log.md.
>
> At completion provide:
>
> - Actual verification results.
> - Exact working commands for Mariam and Kinza.
> - Database activation status.
> - Backend URL and Mailpit access instructions.
> - HTTPS and Vite proxy configuration.
> - A ready-to-forward authentication integration handoff.
> - Remaining blockers and files changed.
>
> Prioritize working implementation over lengthy planning. Stop for human review before committing or pushing.

Initial output summary — inspected d29a037, two original stashes, activation checklist and isolated test runner. Selected a separate persistent project for OPS-01/02, DATA-01/02, AUTH-01/02, MAIL-01 and SEC-04/05.

Output and correction summary — used existing Linux Node 24.24.0, backend dependencies and cached images. No install or version changes. Initial sandbox Docker and loopback access failed and authorized runs used the local engine. The first Prisma job failed with the PostgreSQL image environment. Removing its PGDATA, PG_MAJOR, PG_VERSION and PG_SHA256 defaults for Node kept strict connection validation and allowed deployment. Direct internal-bridge publishing yielded healthy containers with unreachable host ports. Added a separate fixed TCP relay with no application credentials and loopback-only publishing. The server listens on all container interfaces in Compose mode and retains loopback in WSL mode. Did not change Kinza's checkout, original dotenv files, development database, migrations, dependency lock, branches or stashes.

Verification summary — backend npm run typecheck, lint, format:check, build and npm test passed (56 unit). Root bash infra/postgres/test.sh passed (16 integration, 72 total), including repeat migration and seed, SMTP, role denials, isolation checks, recovery probes and scoped cleanup. Node backend/scripts/integration.mjs init, setup, stop, migrate, seed, start and restart succeeded across the corrected runs. The provision job passed repeatedly. Final start checked the project marker, volume label, mount and internal network. Duplicate init and inherited DB_CONNECTION_MODE each exited 1. Private directory 0700 and settings and keys 0600. Post-restart curl returned status ok and Mailpit HTTP 200. Read-only count query on the integration cluster confirmed five finished migrations, one Admin, one settings revision, three languages, one seed audit and one verified smoke Student.

Node backend/scripts/check-https.mjs passed against Vite using a pinned test certificate and synthetic mail. Observed /me 401, bad Origin 403, registration 202, verification 204, session 201, /me 200, Admin settings 403, logout 204 and /me 401. Checked cookie flags and CSRF pairing. This is a Node HTTPS client, not Kinza's browser. No secrets recorded. Fresh dependency installation, full Docker-only startup, original volume recovery, frontend UI, coverage, CI, ZAP and load tests remain unverified.

Review pending — historical registration failure did not recur. Repeat in fresh fixtures under load and collect sanitized timing and database error categories before changing behavior. The pg 8.23.1 concurrent-query warning recurred. Trace with --trace-deprecation in the disposable client and serialize any same-client overlap or test a corrected adapter before pg 9. The installed Prisma config pins effect 3.20.0. [Effect advisory](https://github.com/advisories/GHSA-7589-6fvf-x4pw) gives 3.22.1 as the fix. Prefer an aligned Prisma 7 patch containing that fix after compatibility review. [Mailpit advisory](https://github.com/axllent/mailpit/security/advisories/GHSA-379p-g4f4-hq5h) gives 1.32.0 as the fix. Seek approval before upgrades and repeat audit and integration tests. No fresh dependency or image scan. LOG-01/02, QA-15, REP-01–03 and DEL-01–03 evidence remains partial. Q1–Q12 and all conditional decisions unchanged. Human review pending.

## 2026-12-16 · Codex · Persistent integration checkpoint

User prompt (verbatim, no redactions)

> I, Mariam, accept the completed persistent integration environment milestone within its verified scope.
>
> All 72 existing automated tests and the additional HTTPS authentication smoke test passed.
>
> Create a safe Git checkpoint immediately so Kinza can start real frontend integration.
>
> - Verify branch feature/backend-foundation and base commit d29a037.
> - Review all nine changed and newly created project files.
> - Verify that .env.integration, credentials, TLS private keys and generated artifacts are excluded from Git.
> - Record my acceptance and actual verification evidence in docs/ai-usage-log.md.
> - Preserve the documented limitations and security findings.
> - Run Git diff checks.
> - Commit and push the reviewed integration implementation.
> - Verify remote synchronization and a clean working tree.
> - Preserve both original stashes.
>
> After the successful checkpoint, investigate compatible remediation for the reported effect and Mailpit vulnerabilities.
>
> I approve remediation in principle, but verify the exact compatible package and image versions, security advisories and migration implications before requesting installation approval.
>
> Do not perform unrelated dependency upgrades.
>
> Investigate the PostgreSQL driver warning and historical registration failure without delaying independent feature development unnecessarily.
>
> Do not modify the original development database, expose secrets, change branches or merge into main.
>
> Keep the working persistent integration environment available for frontend integration.
>
> Report the checkpoint hash, push status, exact proposed dependency updates and any blockers

Acceptance — Mariam, 2026-12-16, accepted the preceding milestone within its verified scope. She confirmed the recorded 56 unit and 16 disposable integration passes plus the separate HTTPS authentication smoke pass. These are prior runs, with status codes, corrections and limitations recorded above. Browser integration and security remediation remain open.

Checkpoint review summary (LOG-01, QA-15) — verified feature/backend-foundation and its tracking ref at d29a037, two stashes, six modified files and three new scripts. Reviewed server binding, isolation, relay, HTTPS flow and handoff documentation. Git ignore checks covered private settings, TLS files, generated Prisma code, dependencies, builds, coverage and the university source. No implementation corrections during this review. Follow-up research and this new entry await human review.

## 2026-12-16 — Assignment 2 dependency remediation (Codex, pending human review)

Prompt (verbatim, no redactions)

> I, Mariam, approve the following narrowly scoped security remediation:
>
> - Effect: 3.20.0 to 3.22.1 using a scoped npm override.
> - Mailpit: v1.27.8 to v1.35.1.
> - Retain Prisma 7.10.1.
> - Retain PostgreSQL driver 8.23.1.
>
> Proceed with the required package and Docker image installation.
>
> Validate the changes in an isolated environment before replacing any running integration services.
>
> - Verify dependency resolution and compatibility.
> - Run full and production-only npm audits.
> - Verify Prisma generation and migration compatibility.
> - Preserve all 72 existing passing tests.
> - Rerun the HTTPS authentication smoke test.
> - Verify actual Mailpit delivery, invitations, verification and password reset.
> - Run typecheck, lint, formatting and build checks.
> - Update all relevant image references and documentation.
> - Record security remediation evidence in docs/ai-usage-log.md.
>
> If verification passes, safely update the persistent integration environment and confirm backend health.
>
> Do not delete database volumes or modify the original development database. Preserve existing private configuration and both original stashes.
>
> Document the unresolved registration failure and PostgreSQL driver warning. Do not delay independent development investigating them unless they cause a significant failure.
>
> After successful verification, create a reviewed Git checkpoint and push to feature/backend-foundation.
>
> Then immediately resume the previously authorized Assignment 2 implementation, beginning with the secure Docker execution runner, Redis, BullMQ and actual language execution.
>
> Our target is to complete the mandatory Assignment 2 functionality today.
>
> Do not stop for unnecessary planning reviews. Stop for required architecture approvals, new dependency approvals, security blockers or significant verification failures.
>
> Do not weaken security or fabricate verification results.

Output summary (AUTH-01/02, STU-01, MAIL-01, QA-02/07/08/09, LOG-01/02) — isolated tracked copy from f866f15. Scoped @prisma/config@7.10.1 override changed only Effect in the lock. npm ls --all passed. npm ls effect pg prisma showed 3.22.1, 8.23.1 and 7.10.1 respectively. npm audit and npm audit --omit=dev each reported zero vulnerabilities. Docker pull returned Mailpit v1.35.1 digest sha256:1f1a10999bb1ff72519f4d2693b1e08d878dd90f3beeb6abb5ecf1889f960721. No image vulnerability scan.

Corrections — initial Prisma cache writes failed on the read-only sandbox. The first check sequence also overlapped a clean install, invalidating early results. After npm ci --offline and Prisma generation, npm run typecheck, lint, format:check and build passed. Restricted npm test returned 48/56 with loopback and spawn EPERM errors and an Argon2 timeout. Repeat outside the restricted sandbox with unchanged test limits.

Verification summary — npm run db:generate and npm run db:validate passed. Unrestricted npm test passed 56/56. bash infra/postgres/test.sh passed 16/16 with five migrations applied, repeat deploy clean, migration identity and audit checks passed and disposable fixture cleanup verified. The historical registration failure remains unexplained and did not recur in successful reruns. The concurrent client.query deprecation recurred with pg 8.23.1 and needs resolution before pg 9.

Isolated integration setup used fresh secrets, TLS and alternate loopback ports. node backend/scripts/check-https.mjs passed with port substitutions. A temporary AI-written HTTPS probe fetched real Mailpit links for synthetic users. Clearing cookies without refreshing CSRF produced 403 at Admin login. Corrected the probe to bootstrap GET /me after clearing cookies. Verification 204, reset confirmation 204, new password login 201, Admin login and Teacher creation 201, invitation acceptance 200 and Teacher login 201 passed. No production SMTP. Rechecked isolated start and HTTPS after splitting Mailpit reconciliation from no-recreate services. Stopped the temporary project and retained its state and volume.

Persistent integration — npm install --offline --no-audit --no-fund --ignore-scripts changed one package with API stopped. The original API failed to restart with a stale Docker Desktop package.json bind mount. An initial recovery guard stopped on discovery of an anonymous volume. Verified project, service and stopped state, removed only the stopped API container without volume flags and recreated from unchanged settings. The gateway initially reported unhealthy, then recovered. Repeated integration start succeeded. Four services healthy, identical integration DB container, Mailpit image ID matched the pulled v1.35.1. GET /api/v1/health returned ok before and after node backend/scripts/check-https.mjs. Status sequence 401, 403, 202, 204, 201, 200, 403, 204, 401 passed. No original development DB access or volume deletion. No secrets recorded.

Codex diff review — version scope, lock integrity change, Compose guard, installation references and recovery notes checked. Lint and formatting repeated after script changes. QA-15, REP-01–03 and DEL-01–03 remain partial. Human review pending.

## 2026-12-16 — Assignment 2 execution boundary (LOG-01/02, QA-15)

Mariam accepted 2f72dc4 within its verified scope and reported 72 tests, HTTPS, Mailpit and health checks passing. New work pending human review.

Prompt excerpt (no redactions) — “Do not use the existing application Docker daemon to execute hostile student code.” “Do not assume rootless Docker alone guarantees sufficient isolation.” Summary of remaining request — inspect WSL, consolidate approval, preserve integration and stashes, implement durable jobs independently, gate execution and subsequent mandatory features on isolation. Evaluate Judge0 and Piston if infeasible.

Host probe corrected the sandbox view of PID 1 (codex). Outside it systemd was running, unshare succeeded and Mariam's user service had delegation. This does not verify a dedicated runner. JOB-01–03, SEC-02/03, REF-01 and OPS-01 remain open.

Output summary — added execution_job and grants, migration and fixture checks, claim/reconcile/heartbeat/finish operations, ID-only dispatch interface, comparison and reference preparation, student summary, resource configuration, Redis Compose proposal and runner notes. No API enabled. No installation approval received at this checkpoint.

Review correction — the first summary trusted the TypeScript verdict union at runtime. Inspection identified that an invalid verdict supplied through an untyped boundary could carry arbitrary text into hiddenFailures. Added a runtime verdict allowlist. This is an implementation review finding, not a demonstrated sandbox failure.

Evidence — npm run db:validate, db:generate, typecheck, build, lint and format:check passed in backend. Sandbox npm test had seven failures with denied loopback and subprocess operations. Host npm test passed 68/68 including 12 new tests. After adding a ticket test, node_modules/.bin/vitest run tests/execution.test.ts passed 13/13. bash infra/postgres/test.sh passed 17/17 including concurrent claim, expiry, stale fence and exhaustion. Six migrations, audit assertions and fixture cleanup passed. docker compose -f infra/queue.yaml -p cvqueue config --quiet passed. No hostile execution, live Redis, sandbox enforcement or new HTTPS smoke evidence. QA-04/05, QA-15, REP-01–03 and DEL-01–03 remain open. Human review pending.

Regression evidence — added an untyped hidden verdict marker test. The execution suite passed 14/14, followed by typecheck and lint.

### 2026-12-16 · JOB-01–03, SEC-02/03, OPS-01/02, QA-04/05/15, LOG-01/02

Prompt excerpts (verbatim, intervening text omitted for length, no secret redactions) — “I, Mariam, approve the proposed consolidated runner installation batch, subject to the security and verification requirements below.” “Continue independent implementation if privileged installation temporarily blocks runner setup.” “Create reviewed Git checkpoints after verified milestones and push to feature/backend-foundation so Kinza can integrate new APIs immediately.” Mariam accepted the prior execution infrastructure within its stated tested scope only.

Output summary — resolved Docker SHA-256 sidecars and amd64 manifests, pinned Redis index, prepared bootstrap and rollback, installed BullMQ 6.7.15 with npm install --ignore-scripts --no-audit --no-fund, implemented reference lease processing and mock tests. No live worker or API changes. Host sudo -n true requires interaction. Host stat showed /mnt/c 0777 and /init 0755. Moved the WSL stop ahead of provisioning during review. bash -n infra/runner-bootstrap.sh passed and bash infra/runner-bootstrap.sh stopped before setup as intended. apt-get -s install and docker compose -f infra/queue.yaml config --quiet passed.

Evidence and corrections — initial registry check rejected historical keys. Checked signatures and SHA-512 for new tarballs, including two published before key expiry. npm audit signatures verified all 391 installed packages, 115 attestations. Transitive node-abort-controller 3.1.1 deprecated. Vitest execution and worker suites 18/18, npm run typecheck and npm run lint passed. Host npm test initially 73/74 with a password hashing test failure. No live DB, containment, role, AI, performance or fresh-machine evidence this turn. REP-01–03 and DEL-01–03 open. New work pending human review.

Follow-up — npm test -- --maxWorkers=1 passed 74/74 on retry (wrapper forwarding unconfirmed). Build passed. Corrected formatting of worker.test.ts, npm run format:check passed and the four worker tests passed again. Cause of the earlier failure unconfirmed.

### 2026-12-16 · Assignment 2 · LOG-01/02 QA-15 REP-01–03 DEL-01–03

Mariam accepted 2accdb9 within verified scope. Prompt excerpts verbatim, omissions for length, no secrets redacted. “Do not run the prepared dedicated runner bootstrap script on the current WSL host.” “Do not provision a separate Linux VM yet.” “Recommend the shortest genuinely safe implementation path.” “Continue safe independent implementation while execution architecture approval is pending.” “Never send hidden test data, student identities or secrets to an AI provider.” “Push reviewed, verified milestones to feature/backend-foundation so Kinza can integrate without waiting for the entire backend.”

Output summary in engine-review.md. Initial sandbox socket access denied, approved read-only Docker checks showed Desktop cgroup v2. Neither candidate meets P63 as shipped. Human review pending.

JOB-03 QA-15 · Prompt excerpt “Live Redis deployment and BullMQ connectivity.” Docker rejected the original unquoted tmpfs list. Quoted the complete options and reran bash infra/check-queue.sh. Redis healthy but BullMQ lacked an optional Redis client. Installed ioredis@5.11.1 with npm install --save-exact --ignore-scripts --no-audit --no-fund. Rerun passed the real ID round trip. npm audit signatures verified 398 signatures and 115 attestations. tests/pool.test.ts passed 1/1 with simulated transport failure, malformed ticket and shutdown. No student execution. Human review pending.

AI-01–05 DATA-01 · Verbatim prompt excerpts “Implement independently testable AI components now” and “Prepare the complete demo seed structure.” Summary in architecture.md. No secret redactions. Mock-only tests cover JSON rejection, refusal of unapproved payloads, bounded retries, fallback, untrusted instructions, review flags and input-only generation. The constant-output fixture asks for full marks and receives a simulated 100, but still triggers review. This is a deterministic guard test, no real-model fairness evidence. Demo tests check structure and absence of inferred hidden expectations. Human review and second-tool comparison pending.

STU-01 SUB-01/02 EDU-02 GRADE-01/02 MAIL-01 QA-02/15 · Prompt excerpts “Do not bypass publication safeguards or fabricate successful verdicts.” “Use controlled test doubles only in automated tests.” Output summarized in api-contract.md and database-design.md. Corrected missed runtime and provisioning privilege allowlists and migration count after separate fixture failures. Corrected feedback-only changes to preserve penalty semantics. Blocked release with unresolved platform failures. Initial sandbox unit run had EPERM on loopback and subprocesses. Authorized host rerun passed. Test evidence below was AI-generated and awaits human review.

| ID | Steps and expected | Actual |
| --- | --- | --- |
| QA-15-A STU-01 SUB-02 | npm test with simulated clock and revisions, expect stale saves and deadline rejection | Passed, full unit run 97/97 |
| QA-15-B GRADE-01/02 MAIL-01 | Unit grade bounds, selection, release retry and encrypted outbox, expect one intent | Passed with doubles |
| QA-15-C QA-02 EDU-02 | bash infra/postgres/test.sh, deny other owners, wrong roles and unpublished access, repeat migrations and seed | 17/17 passed, post-provision policy, history and cleanup passed. pg concurrency deprecation warning observed |
| QA-15-D AI-01–05 | Mock invalid JSON, injection and outage, expect review and fallback | Passed, provider transport mocked |
| QA-15-E JOB-03 | bash infra/check-queue.sh, expect same opaque ID | Passed on private Redis |

npm run db:generate, db:validate, typecheck, build, lint and format:check passed. No end-to-end published assessment, real grading, runner containment, browser, performance, coverage or security scan evidence. Human review pending.

## 2026-12-16 · Codex · Assignment 2 background and delivery

Mariam accepted a38ba30, 2c007ec and b29a729 only within previously verified scope. New work and evidence await human review. LOG-01/02, QA-15, REP-01–03 and DEL-01–03 remain open.

User prompt verbatim, no redactions (repository instructions provided separately).

~~~
I, Mariam, accept checkpoints a38ba30, 2c007ec and b29a729 within their verified scope.

The 97 unit tests, 17 PostgreSQL integration tests and live Redis/BullMQ verification passed.

Do not repeat the completed Judge0 and Piston feasibility investigation.

Retain the existing execution security gate.

Our immediate priority is completing the remaining mandatory Assignment 2 functionality.

## Task 1 — Complete remaining independent functionality

Implement and verify:

- Automatic expiry submission with durable scheduling and duplicate prevention.
- Complete submission admission and concurrency enforcement.
- Persistent AI assessment and audit storage.
- Live configurable AI provider wiring.
- AI worker integration.
- AI retries, fallback and disagreement handling.
- Teacher AI assessment review.
- AI test case proposal persistence and approval workflow.
- Result-release email verification.
- Admin account deletion requirement review against pending Q12.

Keep actual execution-dependent operations gated.

Never send hidden test data, student identities or secrets to the AI provider.

Use synthetic submissions for provider evaluation. Request approval before external API calls or costs. Never hardcode API credentials.

## Task 2 — Complete demo data and delivery infrastructure

Review the existing ten-problem demo data structure.

Coordinate with Kinza rather than creating duplicate demo datasets.

Implement:

- Idempotent demo persistence.
- Two teachers and ten students.
- Ten complete problems.
- Three-language starter code and reference solutions.
- Minimum two public and eight hidden cases per problem.
- Assessment seed structure.
- Secure environment-based demo credentials.
- Container-based migrations, seed and test commands.
- Dockerfiles and Compose integration for all currently available services.

Keep unverified problems and assessments unpublished.

Do not fabricate expected outputs, successful reference verification or sample verdicts.

## Task 3 — Dedicated Linux VM feasibility

I approve investigating the dedicated isolated Linux VM approach in principle.

Check the actual Windows and WSL host capabilities, available virtualization support, RAM, disk space and installation prerequisites.

Propose the shortest reproducible VM setup with:

- Separate Linux kernel.
- Dedicated execution daemon.
- No Windows filesystem sharing.
- No application Docker socket access.
- No database credentials or application secrets.
- Private authenticated worker communication.
- Verified CPU, memory, process, time, output and network limits.
- Fresh disposable execution containers.
- Python, C++ and JavaScript support.

Reuse the existing execution interfaces and prepared runner implementation wherever appropriate.

Explain the implications for the university's Docker-only fresh-machine startup requirement.

Provide exact installation requirements, commands, expected resource usage and rollback steps.

Request one consolidated approval before actual VM installation or host configuration changes.

Do not weaken security or execute untrusted code on the current shared daemon.

## Task 4 — Frontend handoff and verification

Update the API integration documentation with all available endpoints and explicitly identify gated operations.

Provide Kinza with exact migration and startup commands for the latest backend checkpoint.

Preserve all 114 existing passing automated tests.

Add tests for newly implemented expiry handling, AI persistence, provider failures, demo seed and permissions.

Maintain genuine AI usage evidence.

Create reviewed checkpoints and push verified milestones to feature/backend-foundation.

Preserve the original database, persistent integration environment, private configuration and both original stashes.

Do not modify Kinza's branch or merge into main without approval.

Do not implement deferred final-PBL features.

Continue safe implementation while VM approval is pending.

Report actual completed functionality, test results, exact VM requirements and remaining Assignment 2 blockers.

Begin immediately without repeating previous planning work.
~~~

Output summary and corrections. Added database-backed expiry, admission checks, gated finalizer, mock-tested AI worker and proposal review, delivery rechecks, private demo seed and fixture. See architecture and API inventory. During review I found the first implementation only changed the Node grant inventory. The independent provisioning allowlist would have rejected the updated schema. Updated both and added a post-migration audit. I also initially capped the AI lease fence at three, permitting an expired worker to reuse a later fence. Replaced it with monotonic increments and independent provider exhaustion. Both issues were identified by inspection. The original tests needed transaction mocks for new queries. Sandbox unit run had 12 failures including blocked local operations. An overlapping host run timed out in the password test (104/105). Sequential rerun passed 109/109 before adding two more tests. No timeouts increased. Earlier disposable runs passed 17/17 and 18/18. A pg concurrent-query deprecation warning requires follow-up. No external model calls, runner, hidden expectations, user documents, real credentials or private environments used as fixtures.

Final backend evidence, Codex-generated tests pending human review. All commands from backend except the repository-root fixture. npm run db:validate, db:generate, typecheck, lint, format:check and build passed. npm test passed 111/111. bash infra/check-background.sh passed 19/19, eight migrations, repeated deploy, repeated essential/demo seeds, post-deploy privilege audit and disposable cleanup. Existing Redis evidence accepted as supplied. No rerun or new live queue claim.

| ID | Requirement | AI-generated steps | Expected and actual | Result and scope |
|---|---|---|---|---|
| A2-BG-1 | SUB-02 | Simulate busy slot, deadline, later availability and repeated worker poll | One job and one receipt, observed once | Pass, mock transaction only |
| A2-BG-2 | SUB-02 | Send concurrent quota requests over the configured minute limit | Configured count allowed and two 429 errors observed | Pass, PostgreSQL |
| A2-BG-3 | AI-01/02/04/05 | Submit synthetic case summaries with stale IDs, disagreement and provider outage | Mismatch rejected, encrypted assessment, three failed calls and fallback observed | Pass, mocked worker DB and provider |
| A2-BG-4 | AI-03 | Queue a mock input, attempt Student and foreign Teacher access and repeat a decision | 403, 404, one approval, 409 and audit row observed | Pass, PostgreSQL, no expected output |
| A2-BG-5 | DATA-01 | Seed twice and read demo roles, drafts, assignments and restricted bundle | Two teachers, ten assignments, ten drafts and denied runtime read observed | Pass, PostgreSQL, unverified inputs only |
| A2-BG-6 | MAIL-01 | Check release retries, eligible and ineligible fake deliveries | One link-only send when eligible, none otherwise | Pass, mocked release and delivery, no real publication |

Delivery and feasibility output for the same prompt. Backend checkpoint 8122d8e. Added non-root multistage Dockerfile, restricted build context, Compose overlay, generated private delivery settings and handoff. Rendered all 13 Compose services with throwaway settings via docker compose config --format json piped to Python assertions. Verified loopback gateway, no DB or mail port bindings, non-root read-only app jobs without mounts, runtime/migrator/provider credential separation and twelve distinct demo passwords. Default config --services showed db, mailpit, api, background, gateway and redis. Image build and fresh-machine startup remain unverified pending install approval. Kinza coordination is documented for joint review, no message sent. No change to her branch.

Read-only Windows CIM, Get-PSDrive, Get-Command and Get-Service checks plus uname, free, df and /dev/kvm check informed assignment2-vm.md. Sandbox blocked Windows interop and Docker initially. Authorized inventory succeeded, with absent New-VM and vmms and conflicting CPU/hypervisor results. Microsoft and Docker installation documentation consulted. No VM installation, host changes, cost, live provider evaluation, runner startup, test publication or resource-limit evidence. Requested one consolidated VM approval. No claim of final PBL, CI, performance or security acceptance.

### Assignment 2 continuation · 2026-12-16 · LOG-01/02, QA-15, REP-01–03, DEL-01–03

Repeated user prompt as recorded verbatim above starting “I, Mariam, accept checkpoints a38ba30, 2c007ec and b29a729 within their verified scope.” No additional redactions. Started from 0ddd396, already on the tracking branch. No human acceptance inferred for 8122d8e or later commits. Review found potential head-of-line blocking on expiry errors and provider replay on audit errors. Verification pending.

Codex output summary, human review pending. SUB-02 now locks the schedule and account, rolls back a failed admission to a savepoint and postpones only that row. AI-04/05 cancel failed HTTP bodies, retry transient status codes and discard unaudited replies without immediate provider replay. DATA-01 refuses credentials duplicated across the join code, demo passwords and application keys. No new migration.

Generated checks and evidence. From backend, npm run typecheck, npm run lint, npm run format:check and npm run build passed. npm test passed 116/116 then 117/117 with demo validation. Mock HTTP 401 cancelled once, 429 and 503 three times, audit failure called the mock once and preserved execution scoring. The expiry mock checked rollback and a scoped postponement. From root, bash infra/check-background.sh passed 20/20 twice, including the runtime lock scan on an empty queue and a synthetic missing target with real PostgreSQL division-by-zero and savepoint recovery. No published exam, execution or real expiry job was created. Repeated deployment, both seed reruns, post-deploy grants and fixture teardown passed. The pg concurrent query deprecation warning remains. No live model, queue rerun, host installation, migration of persistent data or contact with Kinza. Existing result-release verification uses fake delivery. No performance, security scan, coverage or final acceptance claim.

Delivery continuation for the same prompt after 25efa96. OPS-01/02 and QA-13. Added a Docker-only PostgreSQL test launcher for the tools image, revised the handoff and recorded the second read-only VM inventory. bash -n infra/check-delivery.sh passed. First render using /dev/stdin failed because Compose did not load required variables. Retried with a temporary private file as used in the script. docker compose --env-file <throwaway> -p cvverifyrender -f compose.yaml -f infra/verify.yaml --profile '*' config --format json piped to Python assertions passed for test network isolation, absent published test ports, runtime URL presence and twelve demo password variables. No values emitted. Images absent from cache. Image build, new launcher runtime and fresh startup unverified pending dependency installation approval. VM approval requested together with host configuration changes. Human review pending.

### 2026-12-16 · Docker delivery · LOG-01/02, QA-15, REP-01–03, DEL-01–03

Mariam's prompt verbatim, no redactions

> I, Mariam, accept checkpoints 25efa96 and 8d2bd02 within their verified scope.
>
> All 137 automated tests passed.
>
> My remaining Codex usage is limited. Prioritize implementation and verification rather than lengthy planning or repeated investigations.
>
> I approve isolated Docker delivery image builds, including necessary package downloads and npm ci using the existing reviewed lockfile.
>
> Keep VM installation pending. Do not enable Hyper-V, reboot Windows or change host configuration yet.
>
> Complete the following:
>
> 1. Build the available backend, worker and test Docker images.
> 2. Run the container-based automated test launcher.
> 3. Verify all 137 existing tests inside disposable Docker infrastructure.
> 4. Verify container-based migrations and idempotent essential and demo seeding.
> 5. Verify service health, Redis connectivity and available API workflows.
> 6. Check that no secrets, private keys or hidden test data are included in public-facing images or frontend assets.
> 7. Verify the live AI provider configuration without external API calls.
> 8. Document the exact tested Docker startup, migration, seed and test commands.
> 9. Review the current Assignment 2 requirements and produce a concise remaining acceptance checklist.
> 10. Commit and push verified changes to feature/backend-foundation.
>
> Preserve the existing persistent integration environment, original development database, private configuration and both original stashes.
>
> Do not install the VM or alternative execution engines.
>
> Do not enable unverified execution, publish unverified problems or fabricate sample verdicts.
>
> Do not make external AI calls without separate approval.
>
> Do not modify Kinza's branch or merge into main.
>
> Keep unresolved Q12 and expiry policy questions documented.
>
> Before the usage limit is reached, ensure all safe completed work is committed and pushed. Provide a concise continuation handoff containing the latest commit, exact remaining tasks, blockers and next commands.
>
> Begin immediately.

Codex output summary, human review pending. Started Docker Desktop after the WSL socket was unavailable. Used fresh local credentials and a separate Compose project. SEC-01 and DATA-01 review found compiled demo inputs and references in the runtime COPY scope. Excluded seed modules before the copy and added an offline artifact and provider configuration check. Redis returned PONG. No external inference or execution.

Build and verification notes. The initial tools target built. Canceled the first API build when its separate production npm install stalled. Switched to a temporary BuildKit mount of the tools npm cache for offline production npm ci. The lockfile is unchanged. During overlapping build activity the initial container unit suite passed 117/117 and integration passed 17/20. Registration/reset and Admin/Teacher tests exceeded 15 seconds and the server readiness assertion failed near the 10-second child deadline. The fixture was removed. Retest without changing limits or assertions.

Rebuilt both images successfully. API, gateway and non-execution background service share the node-user runtime. npm reported deprecated node-abort-controller and install script policy warnings. No dependency or policy changes. Container unit rerun passed 117/117. Initial runtime scan flagged dotenv English and Spanish README snippets. Inspected the abbreviated examples and excluded only their literal placeholder bodies in those two files. The network-disabled rerun passed for /app, including demo markers and private-key checks. Image environment names were PATH, NODE_VERSION and YARN_VERSION. No tracked frontend build assets here. Offline synthetic provider construction and rejection checks passed. No live credentials found or provider contacted.

Final Docker evidence in docs/assignment2-delivery.md. All 20 PostgreSQL tests passed on rerun, with eight migrations then none pending, repeat seeds, final provisioning and teardown. The parallel wrapper returned nonzero for the original artifact scan described above. Corrected scan passed separately. Live disposable gateway smoke passed for three roles, including Student 403. API and Mailpit probes succeeded and background configuration confirmed AI disabled. pg concurrent-query deprecation remains. No browser, live provider, execution, coverage or complete platform claim. Q12 and expiry remain open. Human review pending.

## 2026-12-16 · Codex · Assignment 2 host recheck and integration review

Prompt (usage quota sentence omitted, no credentials supplied)

> I, Mariam, accept backend checkpoints b42bf57 and 2894b9c within their verified scope.
>
> All 137 backend tests passed inside Docker. [Usage omitted.]
>
> Kinza reports 77 passing frontend tests, integrated authentication, Admin APIs, Teacher workflows and partial Student integration. She is updating to backend checkpoint 2894b9c.
>
> Our goal is to complete mandatory Assignment 2 functionality tonight. Defer final-PBL requirements to the weekend.
>
> ## Priority 1 — Resolve secure execution
>
> Read the existing docs/assignment2-vm.md, engine-review.md and docs/assignment2-delivery.md.
>
> Do not repeat previous architecture investigations.
>
> Recheck current host RAM availability, Hyper-V prerequisites and hardware virtualization capabilities.
>
> Determine whether the previously proposed isolated Ubuntu VM can now be provisioned safely.
>
> If sufficient RAM is unavailable, identify which nonessential resources can safely be stopped temporarily. Do not stop or delete persistent services without approval.
>
> Provide exact remaining privileged commands, required downloads, expected reboot requirements and rollback steps.
>
> Request consolidated approval before enabling Hyper-V, installing the VM or rebooting.
>
> Clearly document the university's Docker-only startup requirement and the unresolved VM exception.
>
> Do not execute untrusted code on the shared application Docker daemon.
>
> ## Priority 2 — Complete execution-dependent functionality
>
> After the approved execution environment is established and isolation is verified, immediately implement and verify:
>
> - Python, C++ and JavaScript execution.
> - All eight required verdicts.
> - Resource enforcement and mandatory containment tests.
> - Reference verification.
> - Problem and assessment publication.
> - Public Run and full Submit.
> - Automatic expiry execution.
> - Rejudging, grading and results release.
> - Verified demo expectations and genuine sample verdicts.
>
> Reuse the existing database, queue, worker and scoring infrastructure.
>
> ## Priority 3 — Live AI verification
>
> Complete the existing provider integration using synthetic submissions only.
>
> Identify the exact provider configuration and credentials required.
>
> Request approval before external API calls or costs.
>
> Verify correct, incorrect and hard-coded submissions, structured assessment, fallback and AI test case generation.
>
> Never expose hidden test data, student identities or secrets.
>
> ## Priority 4 — Assignment 2 delivery
>
> Coordinate with Kinza's latest frontend implementation.
>
> Provide updated API contracts and tested setup commands.
>
> Verify the mandatory end-to-end workflow and fresh-clone startup.
>
> Preserve all 137 existing passing backend tests.
>
> Record actual test evidence, screenshots and genuine AI mistakes.
>
> Review the mandatory Admin deletion requirement and request a decision on unresolved Q12 and expiry policies.
>
> Commit and push each verified milestone to feature/backend-foundation.
>
> Preserve both original stashes, private configuration and the original development database.
>
> Do not merge into main or make the repository public without joint approval.
>
> Do not implement final-PBL coverage targets, full CI/CD, ZAP scanning, 50-student simulation or optional features tonight.
>
> Do not fabricate execution results or bypass security.
>
> Keep responses concise. Stop only for necessary approvals or genuine blockers.
>
> Begin with the execution environment prerequisites now.

Output summary · OPS-01, SEC-02/03, STU-01, MAIL-01, ADM-01, SUB-02, AI-01–05, LOG-01/02. Reviewed PBL source and previous delivery evidence. Sandbox WSL interop and DNS failed. Authorized PowerShell CIM and Git retries succeeded. See assignment2-vm.md for measurements and proposed commands. Insufficient host memory. Compared published c974690 against backend 2894b9c using git show and git grep. Results deep link unresolved. Recorded worker configuration and requested decisions. No VM, execution, database changes, live AI, screenshots or test reruns. No new verified AI code failure. Human review pending.

### 2026-12-17 · Mariam request, Codex response, human review pending

LOG-01/02, QA-15, REP-01–03, DEL-01–03. Prompt excerpt (remaining task list omitted for brevity, no redactions) “I withdraw the proposed VM installation plan.” “Use the existing Docker Desktop and Ubuntu WSL environment.” “Do not bypass a failed security check.” Requested Assignment 2 completion, mock/live separation and verified checkpoints. Output summary follows. Revised decision 37 for shared daemon risk and drafted a standalone runner and sequential probes. Initial npm test had 11 failures with sandbox listen EPERM. Loopback-enabled rerun passed 117. No live AI calls. No acceptance inferred.

bash infra/check-delivery.sh passed 20 integration tests on the cached tools image. The standalone compiler invocation used incompatible options, corrected by extending the backend tsconfig. Runner runtime evidence pending image availability.

Same interaction, AUTH-01 and SUB-02. Prompt excerpt “Implement the simplest reversible account deletion and expiry policies consistent with the assignment, documenting unresolved university clarifications.” Reused deletion_pending and existing expiry schedules. Replaced the obsolete route-absent assertion with role, version, deletion, edit-denial and restore checks. npm run typecheck passed. One post-edit unit run reported 116 passes with failure detail lost to tail. Unchanged retry passed 117. Root cause unresolved.
Disposable check-delivery.sh with read-only Admin source and modules.fixture.ts overlay passed the integration suite. Pinned Python image pull stopped at unexpected EOF before execution. No containment or verdict evidence.

### 2026-12-17 · Mariam request, Codex response, human review pending

LOG-01/02, QA-15, REP-01–03, DEL-01–03. Prompt excerpts (no redactions, remaining delivery list summarized) “I, Mariam, accept checkpoints 677ba84 and 02fac40 within their verified scope.” “Retry the previously approved pinned images individually.” “Preserve the locally implemented runner prototype.” Requested containment and verdict verification before worker integration and Assignment 2 delivery. External AI disabled.

OPS-01, JOB-01/02, SEC-02/03. Docker Desktop responded outside the restricted shell. Registry DNS and authentication challenge succeeded. No complete pinned language image in docker images --digests. Earlier Python cancellation interrupted two layer writes. A direct authenticated anonymous request read 65536 bytes of 254c587f6c4e via Docker CloudFront in 15.4 seconds including token acquisition. This does not establish sustained throughput or the original EOF cause. Started serial digest pulls without a client deadline. backend/node_modules/.bin/tsc -p runner passed. Mariam reported 137 prior passing tests.

Serial retries reproduced short reads for Python (11926483/19495226) and GCC (996193/24020632). Node manifest lookup failed DNS. Upstream cause unknown. A direct range probe returned 206. Temporary local download helper initially assumed a multi-platform index and raised KeyError on Python. Corrected to accept pinned single manifests. Downloaded official OCI data with range retry support, verified SHA-256 for manifests, configs and layers before docker load, then docker pull succeeded for each original pin. No alternatives or provider calls. node runner/check.ts passed benign echoes in three languages, Python isolation assertions and runtime, timeout, output, OOM checks and C++ compile failure. Further containment and integration pending.

Same request, JOB-01/02, REF-01, SEC-02/03, QA-04/05. Checkpoint 222aa52 pushed. Added Docker observation adapter, bounded Python probes, eight verdict fixture and reference worker wiring. Reserved space for the memory trailer to avoid charging it to successful student output. node runner/check.ts and node runner/verdicts.ts passed. No labeled containers remained. backend/node_modules/.bin/tsc -p runner and invalid-key import smoke passed. Live queue unverified. cd backend && npm test passed 117. bash infra/check-delivery.sh passed 20 on the cached tools image, which does not establish current-source integration coverage. No student endpoints activated. Review pending.

### 2026-12-17 • LOG-01/02 • QA-15 • REP-01–03 • DEL-01–03

Prompt excerpt (no redactions, remaining scope summarized) “Immediately connect the verified Docker runner to the existing Redis/BullMQ worker infrastructure.” Mariam accepted 222aa52 and 83175ba and requested demo workflows, seed, mock AI and delivery verification. Codex exposed the existing fenced processor and parameterized Redis for an isolated Docker queue probe. Runner typecheck and probe passed. See assignment2-delivery.md for results and limitations. Initial Docker access denied by sandbox, retried with authorization. No student activation or live provider use. Human review pending.

### 2026-12-17 • LOG-01/02 • QA-15 • REP-01–03 • DEL-01–03

Mariam accepted e99935e within verified scope. Prompt excerpt without redactions “Connect the verified runner and worker to the actual application services.” Remaining request summarized. Verify containment, recovery, full academic workflow, seed, mock AI, Compose and regression evidence before pushing verified milestones. Codex found hard-coded admission and publication stops. Human review pending.

Same prompt, JOB-01–03, SEC-02/03, QA-04/05. Codex added syntax checks and language verdict fixtures. Corrected a malformed string in the C++ test before execution. Docker verdicts and containment probes passed. Initial unit run hit sandbox listen restrictions, then one Argon2 timeout under load. The first integration run passed 19 of 20. Direct publication INSERT returned SQLSTATE 23502 instead of the expected permission denial 42501. Replaced that grant with a checked view and retained the original regression. Review pending.

Same prompt. The first exercise reached Mailpit but editing the running shell script caused a trailing syntax error. Clean CV_RECOVERY=yes bash infra/academic.sh exited 0 including SIGTERM recovery, ten cases, pinned replay and release. The disposable clock was advanced via exam close time. API-level Supertest only. The checked view passed all 20 DB tests and serial Vitest passed 117 after parallel timeouts. See evidence/activation.txt for output excerpts. PostgreSQL client emitted a concurrent-query deprecation warning. Human review pending.

Same prompt • AI-01–05, DATA-01, SUB-02, OPS-01. GitHub showed a4130e4 had been pushed. Codex fetched the published branch for inspection and built the unchanged frontend through git archive and Docker. Run and Submit remained disabled in StudentSolvePage.tsx. No attribution of the frontend tests to this run. The first full seed stopped on problem four while deriving a reference expectation. The initial error lacked a reason. Added coarse failure reporting and limited retries only for platform faults. Deferred interpreting a nonzero Python or JavaScript exit until an isolated syntax check distinguishes runtime from syntax failures. Live provider calls excluded. Human review pending.

Same request • QA-15, LOG-01/02, REP-01–03, DEL-01–03. Corrected TypeScript inference for generated case and pin arrays. The extended journey, Docker matrix, 120 unit and 20 integration tests passed. The controlled expiry test advanced deadlines and called the handler twice. The mock marked a constant answer for review. See assignment2-delivery.md. Human review pending.

Same request • DATA-01/02, OPS-01, QA-13/15. Codex ran CV_SMOKE_ONLY=yes bash infra/assignment2.sh. The repeated synthetic seed, real sample verdicts and mock review assertions passed. Checked both frontend entry assets through HTTPS. Preserved the frontend revision and both stashes. No Docker socket mount into Compose or live AI. See evidence/seed.txt. Human review pending.

### 17 December 2026 • QA-02/15, LOG-01/02, REP-01–03, DEL-01–03

Prompt (verbatim, no redactions)

> My five-hour Codex allowance has only 13% remaining and resets at 22:55.
>
> Prioritize only essential Assignment 2 delivery tasks.
>
> Using checkpoint d684046:
>
> - Confirm exact startup, migration, seed and test commands for Kinza.
> - Verify that the API contract matches the working backend.
> - Identify missing mandatory acceptance tests and complete the highest-priority checks within the available session.
> - Save genuine backend test evidence.
> - Commit and push verified changes.
> - List remaining tasks in priority order.
>
> Do not repeat completed work, perform broad refactoring or implement final-PBL features.
>
> Keep live AI calls disabled pending approval.
>
> Preserve all existing data, private configuration and stashes.
>
> Do not merge into main.
>
> Keep responses concise and report actual tests, latest commit, blockers and percentages done and remaining.

Output summary. Updated handoff and corrected stale API notes after source review. Initial matrix extraction missed GET /admin/judging, added before verification. Loopback EPERM blocked the first run. With loopback access all 59 targeted tests passed using stubbed persistence. See [output](evidence/access.txt). TypeScript, targeted ESLint and Prettier, launcher syntax checks passed. Docker socket denied, no stack rerun or live AI. Human review pending.

### 2026-12-17 · Docker Desktop integration blockers · LOG-01/02, QA-15, REP-01–03, DEL-01–03

Mariam prompt excerpt (no redactions, remaining numbered checklist summarized): “Continue CodeVerdict on feature/backend-foundation from checkpoint f2b01a8.” “Her existing codeverdict database contains 37 tables/views while the backend expects 38.” “If the deployment wiring is incomplete, complete the smallest dedicated trusted runner configuration compatible with Docker Desktop and the approved academic containment design.” The remaining request covers live deployment, DB authorization and leak tests, recovery, mock AI, approved live configuration, Docker startup, regression, evidence, coordinated handoff and verified commits. Preserve data, stashes and frontend work.

Codex traced the 37-relation state to the first eight migrations. Existing migration `202612170001_activation` creates the view and updates the grants. The audit accepted the previous state and the runtime guard correctly rejected it. The fixture applied the activation migration, kept the Admin UUID, then re-ran deploy with zero pending migrations. A separate fresh fixture applied all nine migrations and passed the runtime guard. No SQL changes to Kinza's database. The sanctioned Docker Desktop process was initially stopped and was started for these tests. Added the isolated runner service rather than giving Docker access to web services. Full-suite formatting caught one new long line, corrected with Prettier. Human review pending.

Same request, Decision 37, JOB-01–03 and SEC-02/03. The first full Compose demo ran all ten references and all three seeded submissions, and repeated activation with unchanged inventory. The new HTTPS test discarded its CSRF token during a GET and returned 403 on the following POST. The client was revised to retain the latest non-null token. A parallel rerun stopped during synthetic reference verification. Record the failures separately from the successful seed assertions. See evidence/compose-runner.txt. Human review pending.

Follow-up prompt excerpt (no redactions): “this is just an acdemic project no need for testing in each phase just comeplete features and deliver a product.” Requested a single final verification and a short handoff. Codex moved the Docker dependency setup into the demo launcher, moved TLS and HTTP checks into containers, added a project-scoped cleanup for sandboxes after runner termination and updated the API and handoff. The expanded journey asserted real grading, peer role denials, a hidden-input echo scan, mock case approval, expiry and result mail. Editing its shell launcher during the first run broke teardown after the API assertions. Removed that run's identified disposable services and generated credentials. The first parallel unit run timed out in the existing Argon2id test at 5 seconds with 178 of 179 passing. Scheduled the final suites serially. No external AI calls. Human review pending.

After the launcher edits settled, the disposable Compose journey exited 0. It killed the runner during a leased reference with a running sandbox. Startup recovered one accepted job on a higher fence and left no scoped sandbox containers. The actual correct, wrong and hardcoded results are recorded in evidence/assignment2-journey.txt and assignment2-ai-evidence.md. The prompt JSON capture came directly from both versioned constructors using the local model double. No live AI. Human review pending.

### 2026-12-18 · Assignment 2 resumed · LOG-01/02, QA-15, DEL-01–03

User prompt verbatim, no redactions: “start again and complete it”. Resumed the Assignment 2 backend delivery from pushed checkpoint 047c175 and the preserved workspace edits. The previous verification was deliberately interrupted during seeding at the user's request. Its stopped tests carry no pass claim. Started a consolidated run from a new checkout of the candidate with Docker Desktop and a shell without host Node or npm for startup. The run covers the HTTPS demo, regression, execution verdicts and containment. Existing database, frontend revision, private workspace settings and stashes were outside the fixture. Live AI remains gated. Human review pending.

Final results. The clean-checkout demo verified all ten references, repeatable seed inventory, socket placement, HTTPS access, Python Run and C++ Submit. The interrupted output session ended after the smoke teardown. Resumed only the unfinished checks. The repeat upgrade preserved the same Admin across 37 to 38 relations, with zero pending migrations after redeploy. All 20 database integration and 179 unit tests passed, including mail retry. Three-language verdict and containment probes exited 0. TypeScript, ESLint, Prettier and build passed. See evidence/assignment2-final.txt. No live model call. Human review pending.

### 2026-12-18 · Live AI preparation · AI-01–05, LOG-01, REP-01–03

User accepted c529d11 and requested provider, economical model, key setup, private environment, cost, assistant verification, report capture and remaining mandatory backend gaps. Prompt summary, no redactions. Reviewed the existing adapter and public OpenAI documentation. Recommended GPT-5.4 mini with its default no-reasoning mode for the existing Chat Completions request. Estimated $0.00765 for three responses at 1,000 input and 400 output tokens each. No credentials were requested or used, no inference was called and no completed test was repeated. Verified results remain in c529d11. Human review pending for the live evaluation.

### 2026-12-18 · Remaining mandatory backend functions · ADM-01, REL-01, EDU-02, QA-02/15, LOG-01/02

User requested Admin judging status and runner diagnostics, Teacher result CSV with formula protection, and scoped duplicate-safe whole-problem rejudge, followed by one consolidated check and a pushed handoff. Prompt summarized, no redactions. Implemented Redis runner heartbeat, shared score selection for export, and a version-scoped replay index with permission checks. Live AI remains disabled. Evidence will follow the consolidated check. Human review pending.

Consolidated result. Static checks and runner build exited 0. The c529d11 schema upgraded with the same 38 relations and Admin. All 179 unit and 20 database integration tests passed. Dedicated-runner acceptance passed Admin monitoring, CSV grade and formula checks, and concurrent corrected-version replay deduplication. The earlier smoke and containment results were preserved. No live AI calls. See evidence/assignment2-operations.txt. Human review pending.

### 2026-12-18 · Teacher pinned version handoff and weekend preparation · EDU-02, QA-02/15, DOC-01/02

User prompt, verbatim, no redactions: “Continue from verified checkpoint 932db6a. This is today's final development task. We will resume remaining Assignment 2 and final PBL work over the weekend. Complete Kinza's final integration request: Expose the pinned published problem version ID in the authorized Teacher submission detail response. Allow the frontend to automatically use that ID as targetVersion for rejudging. Preserve existing authorization, version validation and hidden-test confidentiality. Reuse an existing response field if appropriate; avoid unnecessary schema changes. Update the API contract with the exact response field and usage. Run only focused tests for this change. Preserve all previously verified results. Do not repeat the full regression, Docker smoke or containment tests. Update the Kinza handoff with the latest migration 202612180001_rejudge_versions, new endpoints and exact upgrade instructions. Create docs/weekend-resume.md containing: Completed Assignment 2 and PBL requirements. Remaining mandatory requirements mapped to their requirement IDs. Outstanding integration, security, performance, AI and documentation tasks. Member-wise responsibilities and recommended implementation order. Latest verified test evidence and known limitations. Create docs/viva-preparation.md containing concise explanations of: Project purpose and architecture. Technology stack and database. Authentication and authorization. Docker runner and sandbox security. Complete Run and Submit lifecycle. Scoring, grading and rejudging. AI judge, CLEAR prompts, mock provider and live AI limitations. Admin, Teacher and Student workflows. AI-assisted development mistakes and human corrections. 30 likely viva questions with short, project-specific answers. Use actual implementation and documented evidence only. Do not start final-PBL implementation, configure live AI, incur costs, perform broad refactoring or repeat completed verification. Preserve databases, credentials and both original stashes. Commit and push all verified changes to feature/backend-foundation. Ensure the working tree is clean. Do not merge into main or make the repository public. Report the final commit, push status, focused test results, documentation paths, remaining blockers and progress percentages in maximum 15 lines. Stop development after this checkpoint.”

Codex reused the persisted `exam_problem.pin` relation in the already owner-authorized Teacher detail query and returns it as `publishedVersionId`; the response omits the nested task object. Existing rejudge endpoints retain server publication, ownership and problem-scope validation. No schema changed. Updated the API contract and Kinza handoff, and created weekend-resume and viva-preparation documents from repository requirements and captured evidence. Targeted command: `cd backend && node_modules/.bin/vitest run tests/results.test.ts --configLoader native --no-cache --maxWorkers=1`; result: 1 file, 4 tests passed. No other tests, live provider calls, or costs. Human review pending.

### 2026-12-18 · Assignment 2 backend gaps · QA-01–07, QA-15, SEC-02, GRADE-01/02

User prompt verbatim, no redactions: “Continue from verified checkpoint 4d05c96. Complete remaining Assignment 2 backend requirements only. Use the actual Assignment 2 specification to distinguish mandatory requirements from final PBL requirements. Audit existing language/verdict evidence and complete missing mandatory verdict coverage in at least two languages. Complete missing required malicious-code containment tests. Close mandatory permission, hidden-test confidentiality, scoring and mock AI response-validation coverage gaps. Fix any genuine defects discovered. Ensure all required automated tests can run through one documented command inside Docker. Verify README setup instructions and seeded demo credentials. Update Assignment 2 test evidence and requirement checklist. Reuse existing verified evidence. Run only missing tests and regression tests affected by changes. Do not implement final PBL features, 50-user performance testing, CI/CD, coverage gates or OWASP ZAP. Do not configure live AI or incur API costs. Preserve existing databases, credentials and original stashes. Commit and push verified changes to feature/backend-foundation. Do not merge or make the repository public.”

Codex added explicit host/environment/case-file access probes, a mock AI timeout/fallback case, and an Assignment 2 aggregate Docker test command that includes runner probes. It corrected test-harness issues found during execution: Docker ignored the two runner probe files, the focused Vitest step was mistakenly invoked as a Compose service, and the academic fixture could select stale `delivery` images. The aggregate command now uses freshly built `a2` images. An early runner sequence got an unexpected Internal Error on a JavaScript Accepted case immediately after an oversized-input Internal Error probe. Moving platform-fault cases after the language verdict matrix let the full matrix pass; the transient cause was not independently established. Failed runs used fresh disposable projects and cleaned them up.

Final observed results: `bash infra/check-delivery.sh` exited 0 with 20 database integration tests and 181 unit tests passed. The corrected academic Compose harness exited 0 with all seven student verdicts in Python, JavaScript and C++, separate Internal Error checks in all three, reference verification, containment including a concurrent peer, 94 focused access/AI/execution/scoring tests, and the API journey with SIGKILL recovery. See `docs/evidence/assignment2-backend-completion.txt` and `docs/assignment2-backend-checklist.md`. README now maps demo login names to random password variables in the private temporary environment file. No live AI, final-PBL performance, CI/CD, coverage gate or ZAP work. Human review pending.

### 2026-12-19 · Teacher published-problem picker · EDU-01, QA-02, LOG-01

User prompt, verbatim, no redactions: “Continue on the current branch. First inspect git status and the existing local Teacher settings changes; preserve them and the untracked Assignment 2 evidence file. Check whether a Teacher-accessible published-problems endpoint already exists. If missing, add GET /api/v1/teacher/published-problems using existing authorization and data-access patterns. Return only the authenticated Teacher’s eligible published problem versions with versionId (the exact UUID accepted by POST /teacher/tests), title, difficulty, and optionally problemId. Do not return hidden cases or other Teachers’ unpublished problems. Add focused tests for access control, ownership/publication filtering, and response shape. Update the API contract and Kinza handoff. Run only focused tests and git diff --check. Do not commit, push, or change branches; report the sample response and files changed.”

Codex inspected the pre-existing Teacher settings endpoint, tests and handoff changes and preserved them along with the untracked Assignment 2 report. No published-problems endpoint existed. Added a Teacher-only paged route selecting only UUID, bank, title and difficulty. Query scope matches test creation: publication confirmed by the authenticated Teacher, problem owned by that Teacher and not archived, and current time/memory ceilings. Added focused Supertest authorization and projection/filter-query coverage. Updated the API contract and Kinza handoff with a sample response.

Focused command `node_modules/.bin/vitest run tests/teacher-published-problems.test.ts tests/teacher-settings.test.ts --configLoader native --no-cache --maxWorkers=1` first failed before route assertions because sandbox loopback listeners returned `EPERM`. The same focused command was retried with authorized loopback access and passed 2 files / 8 tests. `git diff --check` and equivalent checks for the new untracked files reported no whitespace errors. No broader suite, live AI, commit, push or branch change. Human review pending.
