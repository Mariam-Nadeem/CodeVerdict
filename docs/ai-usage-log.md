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
