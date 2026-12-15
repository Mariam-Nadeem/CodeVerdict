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
