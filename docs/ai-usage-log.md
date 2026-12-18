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

## 2026-12-15 — Frontend foundation task 1

OpenAI Codex · Frontend design tokens and global styles · LOG-01

### User prompt (verbatim, no redactions)

```text
I approve Task 1 only: Design Tokens and Global Styles.

For typography, use an Inter-first font stack with suitable system fallbacks for now. Do not install dependencies or download font files.

Requirements:

- Define all five Lavender Dusk colors as CSS custom properties:\
  \#29243B, #51436B, #8174A8, #B7A9D0, #EAE4F2.
- Establish reusable background, text, border and surface tokens.
- Apply the agreed premium dashboard styling foundation.
- Add basic global reset and typography styles.
- Update the document title to CodeVerdict.
- Preserve the existing project configuration and dependencies.

Do not start Task 2 or create layouts/routes yet.

After completing Task 1, report changed files and explain the changes. Do not commit or push. Wait for my review.
```

### Output, omissions and correction

- Output summary — Added Lavender Dusk and semantic color tokens, an Inter-first system fallback stack, global reset and typography rules, and the CodeVerdict document title. No route, layout, dependency or project-configuration changes were made.
- Inspection finding — No Inter font file is present in the frontend. Per instruction, the CSS requests Inter first and falls back to installed system sans-serif fonts; actual Inter rendering depends on a font being available on the host.
- Mistakes — None identified during this scoped change. No font files were downloaded and no dependencies were installed.
- Verification — Reviewed the edited file contents and Git status. `git diff --check` reported no whitespace errors; it printed existing line-ending conversion warnings. No build, lint or tests were run. Human review is pending.

## 2026-12-15 — Frontend foundation route shells

OpenAI Codex · Shared UI, routes and role layouts · LOG-01

### User prompt (verbatim, no redactions)

```text
Task 1 is reviewed and the production build passes.

Proceed with the remaining Frontend Foundation as one implementation batch:

1. Create reusable shared UI components (buttons, cards, page headings, form fields and navigation items).
2. Configure React Router with `/auth/*`, `/student/*`, `/teacher/*` and `/admin/*` route groups.
3. Create separate Student, Teacher and Admin layouts with distinct sidebars.
4. Add appropriate placeholder pages for the confirmed pages in each role.
5. Apply the Lavender Dusk design system consistently.
6. Ensure responsive layouts for desktop, tablet and mobile.
7. Keep the existing folder structure and dependencies. Do not install additional packages.
8. Do not implement authentication logic or backend integration yet.

Important:

- Preserve existing Task 1 changes.
- Do not invent new product features.
- Keep components reusable and TypeScript types clear.
- Follow the existing project instructions and frontend ownership boundaries.

After implementation:

- Run `npm run build`.
- Report all changed files and completed functionality.
- Identify anything incomplete.
- Do not commit or push.

This is one foundation milestone. Wait for my review before proceeding to authentication integration.
```

### Output, omissions and correction

- Output summary — Replaced the starter view with shared button, card, page-heading, form-field, navigation-item and placeholder components; wired React Router to the four requested route groups; added an auth shell and separate Student, Teacher and Admin dashboard layouts with role-specific sidebar contents; added placeholders for the confirmed workflows; and replaced starter styling with responsive Lavender Dusk dashboard styles. Preserved Task 1 tokens/title and used existing packages only. No authentication behavior, backend calls, data, or product actions were implemented.
- Build findings — `npm run build` stopped before TypeScript because Windows command shims for `tsc` are absent in the existing `node_modules/.bin`. Running the equivalent TypeScript and Vite steps directly with Node showed TypeScript compilation succeeded, but Vite could not load the installed Rolldown native binding for Windows. No dependencies were installed. Build remains unverified in this environment.
- Mistakes/omissions — No application feature behavior was implemented. Route leaf names are scaffolding to represent documented pages; the API remains draft and no auth guards or server permissions are implied. Accessibility and visual review beyond source inspection remain to be performed.
- Verification — Production build requested; see the environment failures above. No lint or separate tests were run. Human review is pending.

## 2026-12-15 — Authentication frontend UI (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt — “Implement the complete CodeVerdict authentication frontend UI in one batch. Read AGENTS.md and existing frontend conventions first. Create dedicated, responsive pages for all seven registered authentication routes: Login (Student/Teacher), Admin login, Student registration, Invitation acceptance, Email verification, Forgot password, Reset password. Use existing Lavender Dusk tokens and shared components; use React Hook Form and Zod only if already installed; implement client-side validation based on confirmed handoff constraints; include loading, validation-error, success-notice and API-unavailable UI states where appropriate; link related pages; ensure accessibility, responsive layout and unchanged route paths. Do not invent API calls, fake successful authentication, or add mock user sessions. Do not implement session context or route guards. Update this log. Do not modify backend files, install packages, or perform Git operations. Report changed files and issues; run available frontend checks only if supported.”
- Evidence/context used — Root `AGENTS.md`, existing auth route declarations and shared frontend components/styles, `frontend/package.json`, `docs/requirements.md`, and the authentication API handoff inspected from `origin/feature/backend-foundation` in the earlier review. The local `docs/auth-integration.md` is absent. No Git commands were used in this task.
- Output summary — Added reusable authentication page, field, feedback, submit, local validation/form and URL-fragment token helpers. Implemented distinct UI for all seven existing `/auth/*` routes. Email, login password, new password, password confirmation and 43-character token constraints follow the inspected backend handoff; URL tokens are removed from the fragment and never persisted. Valid submission displays an API-unavailable notice and sends no request. Invalid or absent link tokens display an error. Added responsive feedback/form styling and related page links. No session state, authentication request, or backend behavior was introduced.
- Limitations/risks — The auth handoff documentation is missing from the local checkout, so the frontend constraints were taken from the previously inspected remote implementation; verify these against the eventual shared contract. Backend emails were previously observed to use `/invite`, `/verify` and `/reset`, which differ from the existing registered `/auth/accept-invitation`, `/auth/verify-email` and `/auth/reset-password` routes; preserve route names pending coordinated contract change. Success and loading UI components are prepared for integration but are not shown as outcomes of the current nonfunctional form, avoiding a false success or pending state.
- Mistakes/omissions — None known after the checks below. Success/loading visual states are reusable placeholders for later integration; this UI does not claim the user action succeeded.
- Verification — `npm run build` could not start TypeScript because the existing Windows `tsc` command shim is unavailable. `node node_modules/typescript/bin/tsc -b` passed. `npm run lint` could not find its existing `eslint` command shim; `node node_modules/eslint/bin/eslint.js .` passed. `node node_modules/vite/bin/vite.js build` failed because the installed Rolldown Windows native binding is missing. Thus typecheck and lint passed; production build is blocked by the pre-existing environment/dependency installation. No packages were installed. No Git operation, API request, or backend edit was performed. Human review is pending.

## 2026-12-15 — Remaining authentication page styling (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt — “Refine the six remaining CodeVerdict authentication pages to follow the supplied Gemini visual reference descriptions. The Student/Teacher Sign-In page (`/auth/login`) has already been refined. Do not modify it unless a shared component change is essential. Refine `/auth/admin-login`, `/auth/register`, `/auth/forgot-password`, `/auth/accept-invitation`, `/auth/verify-email` and `/auth/reset-password`. Use a centered CV badge and wordmark, pale lavender background, constrained centered column, left heading, elevated white card, existing Lavender Dusk tokens, responsive layout and accessible controls. Preserve each specified heading, subtitle, fields, validation/navigation, submit labels, divider and footer links. Show the exact supplied missing/invalid token notices; preserve valid-token forms. Keep tokens out of storage. Do not invent API calls or success, alter paths, install dependencies, edit backend files, perform Git operations, or overwrite docs. Update this log. Run typecheck, ESLint and build where supported; report changed files, implemented states, remaining issues and actual check results without claiming browser testing.”
- Evidence/context used — Existing six route components, shared auth layout/page/field/feedback/form components, Lavender Dusk stylesheet and root `AGENTS.md`. Login page component was left unchanged. No Git commands were used.
- Output summary — Added shared styling for auth cards, page headings, full-width plum submit buttons and mobile spacing. The existing shell continues to center the brand mark/wordmark above each centered page column. Existing six page components already contained the requested copy, fields and footer links; their invalid-token notices and valid-token forms were retained without route or behavior changes. The shared styles use the existing Lavender Dusk tokens.
- Functional limitations — Forms remain intentionally disconnected from the backend. Valid form submission reports that authentication is unavailable and does not send data or claim success. Valid-token verification/reset/invitation forms are present but cannot complete their server-side actions until integration. Tokens are read from the URL fragment and not persisted.
- Verification — `node node_modules/typescript/bin/tsc -b` passed. `node node_modules/eslint/bin/eslint.js .` passed. `npm run build` could not locate the existing Windows `tsc` shim. Direct `node node_modules/vite/bin/vite.js build` failed because the installed Rolldown Windows native binding is missing. Production build is therefore blocked by the current environment. No browser testing was performed, no packages were installed, and no Git operation or backend edit was performed. Human review is pending.

## 2026-12-15 — Authentication frontend review and focused tests (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt — “Review and test the existing CodeVerdict authentication frontend. Scope: all seven auth pages under `frontend/src/pages/auth/`, shared authentication components and route configuration. Inspect validation and navigation; add/improve focused frontend tests for empty fields, invalid email, password requirements, password mismatch and invalid/missing tokens; verify navigation among login, registration, admin login, forgot password and sign-in links; ensure no API calls or fake success; do not alter design; follow `AGENTS.md`; update this log. Do not install dependencies, edit backend files, perform Git operations or change API contracts. Run available relevant tests, TypeScript, ESLint and production build where supported; report changed files and actual results.”
- Evidence/context used — Root `AGENTS.md`, all auth page and shared auth source files, route config, frontend package scripts/dependencies, and installed tooling. Vitest, Playwright, Testing Library and jsdom are not installed. No Git commands were used.
- Output summary — Added six focused validation unit tests using Node’s built-in `node:test`, which runs with the already-installed Node runtime and adds no dependency. The tests cover empty/invalid/overlong email, empty and overlong login passwords, new-password length/whitespace/NUL requirements, missing/mismatched confirmation, and missing/malformed/incorrect-length tokens. Registration, invitation acceptance and reset now call the same existing `matchingPasswordError` helper that the test covers; behavior and displayed messages remain equivalent. Inspected all auth route declarations and Link destinations: login links to registration, admin login and forgot password; each recovery/invitation/verification sign-in link points to `/auth/login`; existing paths remain unchanged. Source inspection found no authentication API call in auth pages/components. No design changes, sessions or fake success behavior were added.
- Verification — `node --test tests/authValidation.test.ts`: 6 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed. `npm run build` could not locate the existing Windows `tsc` command shim; direct `node node_modules/vite/bin/vite.js build` failed because the installed Rolldown Windows native binding is missing. No browser navigation test was run because no browser/DOM test harness is installed; navigation was verified by inspecting route declarations and links. No dependencies were installed, no backend files or API contracts changed, and no Git operations were performed. Human review is pending.
- Remaining limitation — The new tests exercise shared pure validation functions. They do not render React pages or simulate browser navigation; a UI integration test requires an approved/available DOM or browser testing dependency.

## 2026-12-15 — Teacher problem bank listing page (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt — “Implement the Teacher Problem Bank listing page in CodeVerdict. First review `AGENTS.md`, `requirements.md`, `architecture.md`, and the existing Teacher layout, shared components, routes, and CSS. Replace the placeholder at `/teacher/problems`. Add a professional responsive problem listing using Lavender Dusk, heading/Create Problem action, title search, difficulty and publication status filters, title/difficulty/marks/test-case count/status/actions columns, and empty/no-search-results states. Use shared components, be accessible and responsive. Do not connect APIs, invent real records or claim data saved, add dependencies, edit backend, change routes, or perform Git operations. Update this log. Run TypeScript, ESLint and production build where supported; report files and actual results.”
- Evidence/context used — Root `AGENTS.md`, `docs/requirements.md` (PROB-01, EDU-01), `docs/architecture.md`, `docs/api-contract.md`, `docs/decision-register.md`, Teacher layout, shared page-heading/button/card components, route declarations, navigation and CSS. The register defines draft/published/archived lifecycle but does not enumerate difficulty values; no difficulty labels were invented. No Git commands were used.
- Output summary — Added a typed Teacher Problem Bank page and registered it at the existing `/teacher/problems` route. It includes title search, a free-text difficulty filter to avoid assuming unspecified levels, draft/published/archived status filtering, and a responsive accessible table designed to display title, difficulty, marks, case count, status and edit/case-management links for real records. Create Problem links to the already registered `/teacher/problems/new` route. With no backend connection, the record collection is empty and the page clearly reports that data is not loaded; filtering shows a no-match state. No saved or sample records, API requests, or backend behavior were added. Added Lavender Dusk responsive styles.
- Verification — `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed. `npm run build` stopped because Windows cannot find the existing `tsc` command shim. Direct `node node_modules/vite/bin/vite.js build` failed because the installed Rolldown Windows native binding is missing. Therefore the production build could not complete in this environment. No browser testing, dependency installation, backend edit, or Git operation was performed. Human review is pending.
- Limitations — The current local collection is intentionally empty until approved API integration, so rows and row actions are rendered only when actual problem records are supplied. Create/edit/case routes currently have their existing placeholder behavior.

## 2026-12-16 — Create Problem wizard structure (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt — “Implement Task 1 only: Create Problem Wizard Structure. Before editing, read `AGENTS.md` and inspect the existing Teacher Problem Bank page, shared components, route configuration, and CSS conventions. Replace the placeholder at `/teacher/problems/new` with a dedicated `CreateProblemPage`. Create a four-step wizard: Problem Details, Evaluation Settings, Starter Code, Review. Add a progress indicator for current/completed steps, Back/Next navigation bounded to first/last, and a final review placeholder. Follow Lavender Dusk and responsive styles; reuse shared components; keep navigation client-side. Do not add fields, APIs, mock data, or claim a problem was saved; do not install dependencies or modify backend files. Update this log, run available TypeScript/ESLint/build checks, report files and limitations. Do not perform Git operations.”
- Evidence/context used — Root `AGENTS.md`, existing `ProblemBankPage`, Teacher routes, `PageHeading`, shared `Button` and `Card`, global tokens and `App.css`. No Git commands were used.
- Output summary — Added `CreateProblemPage` with four named steps, numbered progress markers, completed/current accessibility states, client-side Back/Next state, disabled boundary controls, and an explicitly future-facing Review summary placeholder. Replaced the existing `problems/new` placeholder route with the dedicated page. Added responsive Lavender Dusk wizard styles. No form fields, sample data, API calls or saved-state claims were introduced.
- Verification — `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed. `npm run build` could not find the existing Windows `tsc` command shim. Direct `node node_modules/vite/bin/vite.js build` failed because the installed Rolldown Windows native binding is missing. Production build could not complete in this environment. No browser testing, dependency installation, backend edit or Git operation was performed.Human review — Passed. The user visually verified the wizard against the supplied UI specifications, tested Back/Next navigation and boundary states, and checked narrow-screen responsiveness.
- Limitations — All four panels are structural placeholders pending their form implementation tasks; navigation is local to the page and does not validate or persist data.

## 2026-12-16 — Create Problem Step 1 fields (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt — “Thanks for the inspection. Proceed with implementation now using the previously agreed provisional UI approach: Problem title: text input. Difficulty: free-text input. Tags: comma-separated text input. Problem statement: Markdown textarea, no preview. Input format, Output format, Constraints: textareas. Do not wait for further academic clarification because we are not implementing validation or backend behavior yet. Follow the implementation requirements in my previous prompt. Update the AI usage log, run TypeScript and ESLint checks, and report the actual changes. Do not perform Git operations.”
- Evidence/context used — Root `AGENTS.md`, the existing CreateProblemPage wizard, shared `FormField`, and existing form CSS. The user approved the listed provisional field controls and explicitly excluded validation/API behavior. No Git commands were used.
- Output summary — Added Problem title and Difficulty text inputs, comma-separated Tags input, Markdown statement textarea without preview, and Input format, Output format, and Constraints textareas to the Problem Details step. Values use page-local React state and remain while moving between wizard steps and returning. Existing wizard navigation and styling remain in use. No required attributes, validation, API calls, mock records, or persistence were added.
- Verification — `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed. `npm run build` was attempted but stopped because the existing Windows `tsc` command shim is unavailable. No package installation, backend edit, Git operation, or browser test was performed. Human review is pending.
- Limitations — Only Problem Details fields are implemented. Evaluation Settings, Starter Code and Review remain placeholders; data exists only in the current page session and is not saved.

## 2026-12-16 — Improve Create Problem Step 1 (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt — “Improve Create Problem Step 1. Inspect `AGENTS.md`, requirements and decisions, the existing wizard, shared UI/styles, frontend tests/scripts, installed dependencies and Markdown functionality. Keep title as text with label/placeholder; change difficulty to Easy/Medium/Hard only; provide Enter-to-add removable tag chips with empty/duplicate protection; retain Markdown textarea and add safe Preview only if existing dependencies allow; retain multiline format/constraints textareas with helpful hints. Inspect architecture before browser draft persistence; restore on refresh/revisit without claiming server save. Do not add validation, backend/API behavior, dependencies or unrelated changes. Preserve wizard navigation, design and route. Add focused tests where supported, run TypeScript, ESLint, existing tests and build, update AI log, review changes, and report actual results. No Git operations.”
- Evidence/context used — Root `AGENTS.md`; PROB-01, decisions 2, 18–24, 30 and 34; architecture statement that PostgreSQL is authoritative; current CreateProblemPage, shared FormField/Button/Card, App.css, existing Node `node:test` suite, frontend package scripts and `npm ls marked dompurify --depth=3`. `marked@14.0.0` and `dompurify@3.4.17` are already installed transitively under `monaco-editor`. No Git commands were used.
- Output summary — Difficulty is now a select limited to Easy, Medium and Hard. Tags support Enter-to-add, trimming, case-insensitive duplicate prevention, removable accessible chips and no empty additions. The Markdown textarea has Write/Preview controls; Marked output passes through DOMPurify before rendering. Input/output/constraints remain flexible multiline textareas with contextual hints and responsive spacing. Problem Details is restored from tab-scoped `sessionStorage` on page load and updated as fields change; the page labels this browser-only draft and explicitly says it is not saved to the server. Existing wizard navigation and other steps remain intact. No required-field validation or backend calls were added.
- Verification — `node --test tests/authValidation.test.ts tests/problemDetailsDraft.test.ts`: 11 passed, 0 failed. Coverage includes existing auth validation plus tag trim/empty/duplicate/removal, exact difficulty options, tab-storage round-trip and malformed stored JSON. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed. `npm run build` stops because the existing Windows `tsc` command shim is unavailable; direct Vite build fails because the installed Rolldown Windows native binding is missing. No browser test was performed because the frontend has no DOM/browser test harness and the dev/build bundler cannot start. No dependencies were installed, no backend files or routes/API contracts were changed, and no Git operations were performed. Human review is pending.
- Limitations — React interaction/navigation and actual browser-refresh behavior were not exercised in a browser; persistence and tag rules are covered at helper level. Browser draft is per-tab and is not tied to an authenticated user identity; it disappears when the tab session ends. Markdown sanitizer behavior is implemented with installed packages but was not browser-executed in this environment.

## 2026-12-16 — Markdown preview behavior regression fix (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt — “Fix the Markdown Preview behavior in the Create Problem page. Inspect the current implementation and existing dependencies. Write mode must show the editable Markdown textarea; Preview mode must hide it and show rendered read-only content. Render headings, bold/italic, lists, paragraphs, inline code and code blocks rather than raw Markdown. Keep DOMPurify sanitization before display. Preserve original Markdown when switching modes. Empty statements need a helpful empty message. Preserve design and responsive styling. Use installed dependencies only. Add/update relevant tests, run TypeScript, ESLint and frontend tests, update this log. Do not modify unrelated functionality, backend files or Git state; do not install, stage, commit or push.”
- Evidence/context used — Current `CreateProblemPage`, Markdown preview styles, `marked`/`dompurify` package graph (`npm ls marked dompurify --depth=4` in `frontend` confirms marked 14.0.0 and dompurify 3.4.17 are installed transitively under monaco-editor), package scripts and existing Node built-in test files. No dependency or Git operations were performed.
- Output summary — Extracted Markdown parsing into a small helper that always passes Marked HTML through the provided sanitizer before returning it. The page continues to pass `DOMPurify.sanitize` and only injects that sanitized result into the read-only preview; the editable textarea is conditionally rendered only in Write mode, and preview switching does not mutate source Markdown. The empty preview condition now checks trimmed source text and offers a helpful instruction. Added tests for rendered Markdown structure and sanitizer delegation/removal behavior.
- Verification — `node --test tests/authValidation.test.ts tests/problemDetailsDraft.test.ts tests/markdownPreview.test.ts`: 14 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed. `npm run build` stopped before bundling because the existing Windows `tsc` command shim is unavailable. The test sanitizer checks use an injected sanitizer function; the actual DOMPurify call is confirmed in the page source but was not exercised in a browser because no browser/DOM harness is installed. No browser test was performed. No packages were installed, no backend files or API contracts changed, and no Git operations were performed. Human review is pending.
- Limitations — Browser-level visual and security testing was not available; the existing Vite/Rolldown Windows installation also prevents a production build from starting through the configured script.

## 2026-12-16 — Markdown preview and dashboard sidebar scroll correction (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt — “Fix Markdown Preview and sidebar scrolling. Inspect `AGENTS.md`, project docs, CreateProblemPage, markdown helper, CSS and tests. Determine why the previous preview fix still appears unchanged. Ensure Write shows only the Markdown editor, Preview hides that editor and shows read-only formatted Markdown (headings, paragraphs, emphasis, lists, inline/code blocks), preserves source, shows an empty state and sanitizes with DOMPurify. Make preview visibly distinct. Keep sidebars stationary while main content scrolls in Student, Teacher and Admin layouts; sidebar navigation must remain usable/independently scroll if needed; preserve tablet/mobile navigation. Run TypeScript, ESLint, frontend tests, inspect all role layouts and browser-test if possible. Update this log. No dependency installs, backend/API/unrelated changes, or Git operations.”
- Evidence/context used — Root `AGENTS.md`, architecture data/server boundaries, CreateProblemPage, `markdownPreview.ts`, `markdownPreview.test.ts`, package scripts/dependencies, shared `DashboardLayout`, Student/Teacher/Admin wrappers, and dashboard/auth/problem CSS. The three role wrappers all use `DashboardLayout`. No Git commands were used.
- Root cause found — Preview mode already injected Marked/DOMPurify output and conditionally omitted the statement textarea, but its panel used almost the same white background, border, padding and height as the textarea, making rendered content look like another editor. Existing tests only exercised parser/sanitizer callback output, not the mode-dependent view model. Other Step 1 textareas for input/output/constraints remain visible by design and are separately labeled.
- Output summary — Added an explicit discriminated view model for Write versus Preview and tests asserting the editor-only source branch, preview-only sanitized HTML branch, source retention across switching and blank-source state. Preview now has a labeled Read-only preview banner, lavender-tinted panel, distinct border, readable Markdown typography, lists, inline code and monospaced code blocks. The CreateProblemPage continues to sanitize Marked output with DOMPurify before injecting it. In shared dashboard CSS, `.dashboard-shell` now occupies the viewport and clips document-level overflow on desktop/tablet; `.dashboard-sidebar` independently scrolls; `.dashboard-main` owns vertical scrolling. At ≤700px, the shell and regions return to normal page flow and the existing horizontal mobile sidebar navigation remains active. Student, Teacher and Admin wrappers share these rules through DashboardLayout.
- Verification — `node --test tests/authValidation.test.ts tests/problemDetailsDraft.test.ts tests/markdownPreview.test.ts`: 16 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed. Automated browser verification was attempted: `npm run dev -- --host 127.0.0.1` failed because the existing Windows `vite` command shim is unavailable; direct `node node_modules/vite/bin/vite.js --host 127.0.0.1` failed because the installed Rolldown Windows native binding is missing. The user subsequently manually verified Markdown Write/Preview behavior and the read-only preview, draft restoration after refresh, wizard field retention when navigating Back/Next, sidebar scrolling in Student, Teacher and Admin layouts, and mobile navigation. Markdown tests inject a sanitizer callback; the production component uses `DOMPurify.sanitize`, but that call was not exercised in a DOM/browser by the automated checks. No package installation, backend/API edit, or Git operation was performed.
- Limitations and diff review — Automated browser-level verification of scroll positions and sanitized DOM was unavailable due the Vite environment failure and lack of a DOM test harness; the user manually verified the listed interface behaviors. Unit tests exercise sanitizer delegation with an injected callback, not the actual browser DOMPurify rendering path. Reviewed the modified source sections and role wrappers directly; no Git diff/status command was run because the task prohibits Git operations. Modified files for the implementation were limited to the create-problem page, Markdown helper/test, shared CSS and this log.
## 2026-12-15 - Not Found page implementation (LOG-01)

- Tool/model - OpenAI Codex (GPT-6), workspace implementation session.
- Task - Added a dedicated Not Found page for unmatched frontend routes, following the existing Lavender Dusk design system.
- Output summary - Created `NotFoundPage.tsx` and registered the wildcard route in the frontend route configuration. The page provides a clear not-found message and navigation back to the login page. No backend behavior or dependencies were added.
- Verification - Inspected the route configuration and verified the wildcard route declaration. No separate browser test was performed. Human review pending.

## 2026-12-16 - Frontend README documentation (LOG-01)

- Tool/model - OpenAI Codex (GPT-6), documentation assistance session.
- Task - Prepared frontend-specific setup and development documentation.
- Output summary - Added `frontend/README.md` covering the project overview, technology stack, prerequisites, installation, development commands, available scripts, folder structure, current implementation status, limitations and development notes. The documentation distinguishes implemented frontend foundations from unfinished backend integration and placeholder workflows.
- Verification - Reviewed the complete README, corrected its heading and folder tree, and ran `git diff --cached --check` successfully. No application code, dependencies or backend files were changed.
- Git - Committed separately as `0ccb751` (`docs(frontend): add project setup documentation`).

## 2026-12-16 — Teacher Tests listing and Create Test pages (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt — Implement the Teacher Tests listing and Create Test pages as one frontend-only batch. Preserve existing routes and the Lavender Dusk design, use only existing dependencies, do not invent records or statistics, expose no hidden cases or outputs, honor unresolved Q1–Q12, avoid backend/auth changes, add relevant tests, run frontend tests/TypeScript/ESLint, and record actual verification. No Git operations.
- Evidence/context — Read root `AGENTS.md`, requirements (EDU-01/02, GRADE-01/02, STAT-01), architecture, decision register, university clarifications, API contract, existing Teacher routes/layout, Problem Bank/Create Problem pages, shared controls/styles and test setup. Q1–Q12 remain open. The contract specifies test configuration fields and teacher test routes, but no backend API is connected in this frontend. React Hook Form/Zod are not installed; used existing React state and shared `FormField`, `Card`, `Button` and `PageHeading` components.
- Output summary — Replaced `/teacher/tests` and `/teacher/tests/new` placeholders. The listing includes title search, Draft/Upcoming/Active/Finished/Closed status, Assigned/Code/Both join-mode and results/standings release filters, an accessible responsive table, and empty/no-match states without sample records or statistics. The create page organizes the documented fields into sections for title/problem versions/caps, schedule/languages, scoring/selection/penalty, join/access/assignment, and standings/AI feedback. It checks the explicit `opensAt < closesAt` rule, shows empty states for unavailable published problem versions and students, keeps password input in page memory, and disables save with a clear backend-integration notice. It does not publish or persist a test. Added model tests for filters, release matching and schedule order. No backend/API/auth files were changed.
- Correction observed — First ESLint pass found a missing hook dependency warning because a temporary filters object was captured by `useMemo`; changed the memo callback to construct the filters inline and reran ESLint cleanly.
- Verification — `node --test tests/*.test.ts` in `frontend`: 19 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. `npm run build` failed before Vite because the local Windows `tsc` command shim is unavailable. Direct `node node_modules/vite/bin/vite.js build` also failed because the installed Rolldown native binding `@rolldown/binding-win32-x64-msvc` is missing. No dependency was installed; no browser test was performed. No Git operation was run.
- Subsequent user manual verification — After the Codex checks, the user started Vite from Ubuntu WSL and manually verified `/teacher/tests` search, filters, table and empty states; `/teacher/tests/new` five sections, spacing and form behavior; desktop and mobile layouts; and the absence of unwanted example values. This later user browser inspection is separate from the earlier Codex Windows Vite/build limitation above and does not alter those automated results.
- Limitations and review — Test/problem/student choices and list records remain empty pending backend integration; assigned-student selection and per-problem cap editing therefore have no records to operate on yet. Test configuration remains in component memory and no save/publish action is available. Q1–Q12 remain unresolved; no interpretation was added for their open academic decisions. Human review pending.

## 2026-12-16 — Create Test layout refinement (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt summary — Compare `/teacher/tests/new` to the specified five-card visual layout and adjust only necessary UI. Preserve the Teacher shell, Lavender Dusk colors, shared components, functional neutral fields, date validation, no-data states and frontend-only save boundary. Keep the footer note/action arrangement and responsive layout. Do not add dependencies, backend behavior or unrelated dashboard changes; run tests, TypeScript and ESLint; inspect desktop/mobile in browser if available.
- Context — Re-read `AGENTS.md`, EDU-01/GRADE-01/GRADE-02, relevant decision entries, open Q1–Q12, `CreateTestPage`, scoped styles, shared `PageHeading`, `FormField`, `Card`, `Button`, and Teacher/Dashboard layouts. The page already had all five requested sections, control groups, lavender placeholder, frontend-only notice and disabled save action. The shared layout already supplied the pale canvas and Teacher navigation.
- Output summary — Kept the Teacher sidebar/topbar and page structure unchanged. Removed example-specific wording from the title placeholder, slightly increased spacing and padding between white section cards, and moved the schedule/numeric two-column rows and footer to a single-column arrangement at 560px for better narrow-screen usability. No values are prefilled and no example problem/student records were added. Only `frontend/src/pages/teacher/CreateTestPage.tsx`, scoped rules in `frontend/src/App.css`, and this log were modified for this refinement.
- Verification — From `frontend`, `node --test tests/*.test.ts`: 19 passed, 0 failed; `node node_modules/typescript/bin/tsc -b`: passed; `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. Browser verification was not possible: `node node_modules/vite/bin/vite.js --host 127.0.0.1 --strictPort` failed because the installed Rolldown Windows native binding `@rolldown/binding-win32-x64-msvc` is missing. No dependency installation or Git operation was performed.
- Subsequent user manual verification — After the Codex checks, the user started Vite from Ubuntu WSL and manually verified `/teacher/tests` search, filters, table and empty states; `/teacher/tests/new` five sections, spacing and form behavior; desktop and mobile layouts; and the absence of unwanted example values. This later user browser inspection is separate from the earlier Codex Windows Vite startup limitation above and does not alter those automated results.
- Limitations and review — Codex could not visually inspect the running page because Vite failed to start in its Windows environment; the user subsequently verified the listed UI behavior from Ubuntu WSL. Differences from any screenshot beyond the written layout specification remain unverified. Form data availability and disabled save state remain as previously implemented; no backend integration or persistence was introduced. Human review of backend integration and persistence remains pending.

## 2026-12-16 — Teacher submissions listing and detail pages (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt summary — Implement `/teacher/submissions` and `/teacher/submissions/:submissionId` from documented requirements and API shapes only. Preserve the Teacher shell and Lavender Dusk styles; add only documented list filters/columns and safe staff detail fields; do not fabricate records, expose protected evaluation data, invent unresolved grading rules, connect APIs, or add persistence. Add model tests and run frontend tests, TypeScript and ESLint. No dependency or Git operations.
- Evidence/context — Read `AGENTS.md`, EDU-02, SEC-01, GRADE-01/02, AI-01/05, relevant decision-register entries, architecture, all open Q1–Q12 clarifications, API contract, current Teacher routes/pages, shared components/styles and existing test setup. The API contract documents `GET /teacher/tests/{id}/submissions` with student/problem/state/verdict/review filters and ID/student/problem/status/verdict/score/flags fields; it does not define a global `GET /teacher/submissions` list route. Detail fields include source, language, execution and AI assessment, combined outcome, score breakdown, flags, feedback and history. Q1 and Q5–Q7 remain open.
- Output summary — Replaced the two Teacher submission placeholders. The list provides student/problem search, documented status/verdict/review-flag filters, the documented summary columns, responsive table, and empty/no-match states. No records are fabricated; the empty state states the test-scoped API limitation. The detail route identifies the requested route ID but shows no fabricated student or evaluation values. It represents documented overview/source/evaluation sections as unavailable pending authorized integration; per-case details, hidden inputs and expected outputs are omitted. Rejudge and score/feedback controls are visibly disabled; no review decision enum, combined-grade rule, API call or fake success behavior was added. Added tests for list search, filters, flags and empty results. Changed files: `frontend/src/pages/teacher/SubmissionDetailPage.tsx`, `frontend/src/pages/teacher/SubmissionsPage.tsx`, `frontend/src/pages/teacher/submissionModel.ts`, `frontend/src/routes/index.tsx`, `frontend/src/App.css`, `frontend/tests/submissionModel.test.ts`, and this log.
- Verification — From `frontend`, `node --test tests/*.test.ts`: 22 passed, 0 failed; `node node_modules/typescript/bin/tsc -b`: passed; `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. `npm run build` failed because the local Windows `tsc` command shim is unavailable. Direct `node node_modules/vite/bin/vite.js build` failed because the installed Rolldown binding `@rolldown/binding-win32-x64-msvc` is missing. No browser test was performed. No dependencies were installed and no Git operation was run.
- Subsequent user manual verification — After the Codex checks, the user started Vite from Ubuntu WSL and manually verified that `/teacher/submissions` loads, search/filters/empty states work, and `/teacher/submissions/test-submission-123` loads with the detail layout and disabled teacher actions. Desktop and mobile layouts were checked. This successful user browser inspection is separate from Codex's earlier Windows build/browser limitation above; the automated results remain as recorded.
- Limitations and review — Without API integration the list and detail data remain unavailable; the global submissions-list endpoint is absent from the current API contract. Teacher actions are placeholders and disabled, and no data persistence or grade computation is implemented. Hidden per-case details remain intentionally absent from this frontend view. Human review pending.

## 2026-12-16 — Teacher Drafts listing page (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt summary — Implement the Teacher Drafts listing at its existing route after reviewing project instructions, requirements, API contract, decisions, clarifications and frontend conventions. Avoid invented draft workflows, records, statistics or backend behavior; keep unsupported actions disabled/absent, test any page-model logic, and update this log. No dependency installation or Git operation.
- Evidence/context — Read `AGENTS.md`, EDU-02, SUB-02, SEC-01/QA-03, relevant architecture and decision entries, API contract, Q1–Q4, Teacher layout/pages/routes/shared components/styles and existing tests. The contract documents `GET /teacher/tests/{id}/drafts` with `studentId` and `problemId` filters and unsubmitted sources by language and `savedAt`; the existing `/teacher/drafts` route provides no test ID, and no global drafts endpoint is documented. Q1 ownership scope and Q2–Q4 expiry handling remain unresolved.
- Output summary — Replaced the `/teacher/drafts` placeholder with a responsive, read-only listing shell using shared page heading/card and Lavender Dusk styles. Added case-insensitive search over student/problem IDs, documented metadata columns (student ID, problem ID, language, last saved), and empty/no-match states. The page explains the test-scoped endpoint limitation and does not fabricate rows/statistics, display source code without authorized data, or provide save/publish/delete/expiry actions. Added focused model tests for identifier search, blank/unmatched queries and empty data. Changed files: `frontend/src/pages/teacher/DraftsPage.tsx`, `frontend/src/pages/teacher/draftsModel.ts`, `frontend/src/routes/index.tsx`, `frontend/src/App.css`, `frontend/tests/draftsModel.test.ts`, and this log.
- Verification — From `frontend`, `node --test tests/*.test.ts`: 25 passed, 0 failed; `node node_modules/typescript/bin/tsc -b`: passed; `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. No browser verification or production build was performed. No dependencies were installed and no Git operation was run.
- Limitations and review — Listing rows cannot load until there is an authorized test context and backend integration; the current draft endpoint is test-scoped and has no matching context on `/teacher/drafts`. Q1–Q4 remain unresolved, so the page does not assert access scope or expiry/automatic-submission state. Human review pending.

## 2026-12-16 — Frontend deliverable completion pass (LOG-01, LOG-02)

- Tool/model — OpenAI Codex (GPT-6), workspace implementation session.
- Prompt summary — Review the whole frontend against the current project docs; complete the frontend-only deliverable without backend edits, dependency installs, Git operations, fake records/results, hidden-case exposure, README changes or guesses on unresolved university decisions. Preserve the established Lavender Dusk system, routes, role-specific navigation and ownership boundaries; add appropriate checks and update this log.
- Context and constraints — Read the supplied `AGENTS.md`, requirements, architecture, draft API contract, decision register, university clarifications, joint review, frontend README and route/page/component structure. `docs/auth-integration.md` and `docs/staff-integration.md` are absent, no backend source is in this checkout, the API contract labels itself a draft, CSRF bootstrap is unresolved, and Q1–Q12 remain pending. The Git state was not inspected because the user expressly prohibited all Git operations.
- Output summary — Preserved the existing auth page designs and client validation; added cookie-credentialed same-origin GET plumbing, session state loading and fail-closed role guards, and authenticated account display. No auth mutation, CSRF-dependent action or sign-out request is sent. Replaced the remaining Student route placeholders with test listing/search, test overview, solve/editor, submission history and results/feedback surfaces. The student test list reads only documented summary fields and filters locally; test join, start, run, submit, history/results data remain unavailable without backend integration. Replaced remaining Teacher route placeholders with dedicated problem edit/cases/reference, test overview/participants/standings/analytics surfaces; case drafts are local-only, and verify/publish/rejudge/review/release actions remain unavailable. Replaced remaining Admin placeholders with dedicated overview, users/invitations, CSV selection, settings, judging, problems/tests/submissions, audit and email operations surfaces; unsupported mutations and unavailable reads are visibly pending/disabled. Completed remaining Create Problem configuration, starter code and review wizard structure, retaining frontend-only/no-save messaging. Added API/session/model tests, including strict student test-summary parsing and local title filtering. No hidden cases, expected outputs, sample records, grades or fake success states were added.
- Modified application files — `frontend/src/App.tsx`; `frontend/src/App.css`; `frontend/src/api/client.ts`, `frontend/src/api/studentTestContract.ts`, `frontend/src/api/useApiResource.ts`; `frontend/src/auth/SessionProvider.tsx`, `frontend/src/auth/session.ts`; `frontend/src/layouts/AdminLayout.tsx`, `frontend/src/layouts/DashboardLayout.tsx`, `frontend/src/layouts/RequireRole.tsx`, `frontend/src/layouts/StudentLayout.tsx`, `frontend/src/layouts/TeacherLayout.tsx`; `frontend/src/pages/admin/AdminPages.tsx`; `frontend/src/pages/student/StudentSolvePage.tsx`, `frontend/src/pages/student/StudentTestsPage.tsx`; `frontend/src/pages/teacher/CreateProblemPage.tsx`, `frontend/src/pages/teacher/TeacherWorkflowPages.tsx`, `frontend/src/pages/teacher/problemConfiguration.ts`; `frontend/src/routes/index.tsx`; and `frontend/tests/apiClient.test.ts`, `frontend/tests/problemConfiguration.test.ts`, `frontend/tests/sessionRoutes.test.ts`, `frontend/tests/studentTestContract.test.ts`. This list describes the completion-pass changes; earlier task files and prior log entries remain as recorded above. `README.md`, `wizard-css-review.txt`, backend files, API contracts and the university source were not modified.
- Verification — `node --test tests/*.test.ts` in `frontend`: 34 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. `npm test` and `npm run typecheck` are unavailable because no such scripts are defined. `npm run lint` and `npm run build` cannot invoke the missing Windows command shims (`eslint` and `tsc`). Direct `node node_modules/vite/bin/vite.js build` was attempted and failed because the installed Rolldown native binding `@rolldown/binding-win32-x64-msvc` is missing. No browser verification was possible in this environment. No dependencies were installed and no Git operations were performed.
- Remaining integration work and limitations — No backend implementation or integration handoff documents are present in the checkout, so no API is verified as live or ready. Only contract-based GET attempts for `/api/v1/me` and `/api/v1/tests` are wired; responses were not validated against a running service. All mutations remain disabled/unconnected, including authentication, sign-out, student join/start/run/submit, teacher problem/test/submission actions, and Admin actions. Vite same-origin proxy/HTTPS development configuration and CSRF bootstrap must be coordinated with Mariam; the local backend origin/port is not specified by available documentation. Student solve/run interfaces do not expose hidden cases or expected outputs. Q1–Q12 and associated contract details remain unresolved. Human review is pending; no browser/device behavior is claimed as verified.

## 2026-12-16 — Student Tests integration wording correction (LOG-01, LOG-02)

- Prompt summary — Correct the Student Tests page description and notice to accurately state that the authenticated service returns the summaries displayed; do not change behavior, routes or other pages.
- Output summary — Updated only the PageHeading description and integration notice in `frontend/src/pages/student/StudentTestsPage.tsx`. API behavior, filtering and routes were unchanged.
- Verification — Wording-only change; no checks were run. No dependency installation or Git operation was performed.

## 2026-12-16 — Complete remaining frontend audit and verification (LOG-01, LOG-02)

- Prompt summary — Audit and complete all achievable frontend responsibilities across authentication and Student, Teacher, Admin and shared workflows. Preserve approved design and ownership boundaries; integrate only implemented, confirmed APIs; avoid fabricated data, hidden-case exposure, unresolved academic assumptions, dependency installation, README changes and Git mutations.
- Context and findings — Re-read `AGENTS.md`, requirements, architecture, draft API contract, decision register, joint review, university clarifications, AI usage history and frontend documentation/source. The workspace contains no backend implementation directory; `docs/auth-integration.md` and `docs/staff-integration.md` remain absent. The API contract is explicitly a draft and Q1–Q12 remain open. The current app already has dedicated auth pages and role route groups; Student, Teacher and Admin workflow screens are implemented in the previous completion pass. All remaining unavailable behavior depends on backend responses or unresolved contract/academic decisions. The pre-existing untracked `wizard-css-review.txt` was left untouched.
- Output summary — No application code changed in this audit pass because the available documentation does not confirm a live backend integration or resolve the remaining behavior needed to safely implement the blocked workflows. The earlier frontend completion pass remains in place: authenticated session read and fail-closed role routing, Student test summary read/filter and editor surfaces, role-specific workflow pages, frontend-only authoring forms, honest disabled actions, Lavender Dusk shared UI, and focused model/API tests. No extra endpoints or server behavior were inferred. Only this usage log was updated in this pass.
- Verification — `node --test tests/*.test.ts` in `frontend`: 34 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. The configured `npm run build` was attempted from Ubuntu WSL but invoked the shared Windows `tsc` shim and failed. The direct WSL production command `node node_modules/typescript/bin/tsc -b && node node_modules/vite/bin/vite.js build` then passed; Vite built 88 modules and emitted the production assets. Direct Windows Vite build still cannot load its Windows Rolldown native binding. No browser/UI test was performed. No dependencies were installed and no Git mutation was performed.
- Remaining work and ownership — Mariam must provide and implement the backend APIs, agreed response schemas, cookie/CSRF bootstrap, local same-origin proxy/origin configuration, database/services and integration handoff. Kinza can then wire and verify auth mutations/logout, Student join/start/problem/run/submit/autosave/history/results, Teacher problem/case/reference/test/participant/draft/submission/rejudge/grade/release/analytics/export workflows, and Admin account/import/settings/judging/audit/mail workflows against the implemented endpoints. Q1–Q12 and any contract fields they affect require university/team resolution before dependent behavior is finalized. Browser-level integration and role-denial/hidden-data recovery evidence remain outstanding; human review is pending.

## 2026-12-16 — Frontend authentication API integration (AUTH-01/02, LOG-01/02)

- Prompt summary — Connect existing authentication pages to the supplied session, registration, invitation, email verification and password reset API paths. Capture CSRF from `/me` in memory and send it on all mutations; synchronize session after auth actions/logout; preserve UI and avoid token storage. Inspect backend environment before any Vite proxy; do not bypass HTTPS or security controls. Add focused tests, run frontend checks, make no backend/dependency/Git changes.
- Evidence and setup — Re-read `AGENTS.md`, architecture, the draft API contract, auth pages, current session/client implementation, frontend scripts and `vite.config.ts`. The named `docs/auth-integration.md` is absent; this checkout has no backend directory, Compose manifest, `.env` configuration or TLS certificate/key files. `vite.config.ts` has no proxy. Therefore the backend HTTPS origin, trust chain, Origin expectations and local TLS setup cannot be determined, and no proxy was added. Same-origin `/api/v1` requests remain the configured client base path; they require deployment/dev infrastructure to route them securely.
- Output summary — Added cookie-credentialed JSON API mutations and in-memory `X-CSRF-Token` capture. When no token is available, the client bootstraps from `GET /api/v1/me`, accepts a 401 bootstrap response only if it carries the token, and refuses to send a mutation without a token. API errors preserve status/code and `Retry-After`, with generic fallback handling. Connected normal/Admin login, registration, invitation acceptance, verification confirmation and resend, password reset request/confirmation, and logout. After successful auth requests the shared session provider refreshes `/me`; login navigates only after confirming the returned session role. Logout navigates only after `/me` confirms signed-out state. Request forms prevent duplicates, show loading/errors, and use uniform recovery success copy. Tokens remain in component/module memory and URL fragments only; no session, CSRF or recovery token is written to local or session storage. Removed the obsolete unconnected auth form hook. No changes were made to student, Teacher or Admin workflow APIs.
- Modified files — `frontend/src/api/client.ts`, new `frontend/src/api/authRequests.ts`, `frontend/src/auth/SessionProvider.tsx`, `frontend/src/auth/session.ts`, new `frontend/src/components/auth/useAuthRequest.ts`, deleted `frontend/src/components/auth/useUnconnectedAuthForm.ts`, `frontend/src/pages/auth/AdminLoginPage.tsx`, `EmailVerificationPage.tsx`, `ForgotPasswordPage.tsx`, `InvitationAcceptancePage.tsx`, `LoginPage.tsx`, `RegistrationPage.tsx`, `ResetPasswordPage.tsx`, `frontend/src/layouts/DashboardLayout.tsx`, `frontend/src/App.css`, `frontend/tests/apiClient.test.ts`, new `frontend/tests/authRequests.test.ts`, `frontend/tests/sessionRoutes.test.ts`, and this log.
- Verification — `node --test tests/*.test.ts` in `frontend`: 48 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. The configured `npm run build` was attempted from WSL but resolves the shared Windows `tsc` shim and fails. The direct WSL command `node node_modules/typescript/bin/tsc -b && node node_modules/vite/bin/vite.js build` passed; Vite transformed 89 modules and produced the production bundle. No browser/backend end-to-end test was run because no backend/origin/certificate setup is available. No dependencies or backend files were changed and no Git operations were performed.
- Blockers and review — The API contract itself states that no implementation or verification is claimed. The frontend endpoints and headers are unit-tested with mocked fetch only; live session cookies, CSRF issuance/rotation, response envelopes, Origin enforcement, HTTPS and logout revocation still require Mariam's running backend and exact dev/deployment origin/certificate setup. The frontend deliberately does not weaken those controls. End-to-end auth/security checks and human review remain pending.

## 2026-12-16 — Email verification link route alias (AUTH-02, LOG-01/02)

- Prompt summary — Fix the backend email-link path mismatch so `/verify#token=…` opens the existing verification page, preserve `/auth/verify-email`, keep the token out of logs/browser storage, add route coverage, update this log and run frontend checks without dependency or Git operations.
- Evidence — Read `AGENTS.md`, route configuration, `EmailVerificationPage`, `useUrlFragmentToken`, existing auth/API tests and integration references. `docs/auth-integration.md` is absent. Existing AI usage history records backend verification links using `/verify`; current API contract does not prescribe an email URL path. The verification page already reads `token` from the hash and removes the fragment with `history.replaceState` after mounting.
- Output summary — Added `/verify` as an alias that renders the existing `EmailVerificationPage` inside `AuthLayout`. Preserved the canonical `/auth/verify-email` route. Extracted the fragment parser for route/token-focused testing; the token remains in component memory only long enough to submit and is removed from the visible URL. No token is logged or stored in local/session storage. No backend, proxy or other route changes were made.
- Changed files — `frontend/src/routes/index.tsx`, new `frontend/src/routes/authPaths.ts`, `frontend/src/components/auth/useUrlFragmentToken.ts`, new `frontend/tests/verifyRoute.test.ts`, and this log.
- Verification — Focused auth/route suite: `node --test tests/verifyRoute.test.ts tests/authValidation.test.ts tests/apiClient.test.ts tests/authRequests.test.ts`: 23 passed, 0 failed. TypeScript: `node node_modules/typescript/bin/tsc -b`, passed. ESLint: `node node_modules/eslint/bin/eslint.js .`, passed with 0 warnings. Direct Windows Vite build was blocked by the missing Rolldown Windows native binding; direct WSL TypeScript plus Vite build passed, transforming 90 modules. No browser test was performed. No dependencies were installed and no Git operations were performed.
- Limitations — Backend auth integration documentation and a running backend were unavailable, so the email was not end-to-end tested. The browser fragment is not part of the HTTP request path; the alias only ensures the app route loads before the existing fragment-token flow runs. Human review remains pending.

## 2026-12-16 — CSRF token rotation race correction (AUTH-02, SEC-04, LOG-01/02)

- Prompt summary — Diagnose the observed registration/login `403 CSRF` mismatch by inspecting the complete frontend token lifecycle and Mariam's backend CSRF middleware, `/me`, cookie handling and auth handoff. Fix only frontend behavior; add race/rotation regression tests, run frontend and available backend checks, and do not weaken CSRF/Origin or store/log tokens.
- Evidence and root cause — Read both repository `AGENTS.md` files, backend `docs/auth-integration.md`, backend `auth/router.ts`, `auth/sessions.ts`, `auth/security.ts`, auth unit/integration tests, app mounting, frontend API client, session provider, auth request helpers, Vite config and compose/env example. The backend generates a fresh 32-byte opaque base64url token on every `GET /me`, sets the same value in `X-CSRF-Token` and the Secure, HttpOnly, SameSite=Strict, Path=/ `__Host-cv-csrf` cookie, including on 401. CSRF middleware requires exact Origin, a 43-character token and equality with the raw cookie pair. The token alphabet is URL-safe (`A–Z`, `a–z`, digits, `_`, `-`), so cookie percent encoding is not the cause. The frontend had independent concurrent `/me` paths: SessionProvider initialization/refresh and the API mutation bootstrap. Since each response rotates the browser cookie, an overlapping call could leave a mutation using an in-memory header from a different `/me` response than the cookie now held by the browser. The backend handoff explicitly says to serialize `/me` refreshes and refresh before resubmitting a CSRF denial.
- Output summary — Serialized all frontend `/me` calls and POST/PATCH/DELETE operations through one in-memory API-client sequence. `/me` requests now use `cache: no-store`; the client captures CSRF only from `/me` response headers, including 401. Mutation bootstrap shares that sequence. A backend `403` with code `CSRF` triggers one serialized `/me` refresh and one retry; Origin is not changed, and a second denial is returned normally. The retry is safe for this backend because CSRF middleware rejects before request-body parsing and endpoint logic. After successful logout the client clears its in-memory token inside the serialized operation; the session refresh then bootstraps a new cookie/header pair. The cookie remains HttpOnly and is never read by frontend JavaScript. Added regression coverage for overlap serialization, cookie/header pairing, externally rotated cookie recovery and bounded retry. The existing CSRF-free/no-token guard remains in place.
- Files changed — `frontend/src/api/client.ts`, `frontend/src/layouts/DashboardLayout.tsx`, `frontend/tests/apiClient.test.ts`, and this log. No backend, Vite, Origin, cookie policy or unrelated application files were changed.
- Frontend verification — `node --test tests/*.test.ts`: 52 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. Direct WSL production build (`node node_modules/typescript/bin/tsc -b && node node_modules/vite/bin/vite.js build`): passed, 90 modules transformed. Direct Windows Vite build remains blocked by its missing Windows Rolldown binding.
- Backend verification and limits — `npm test` in the backend checkout could not start because its Windows Rolldown native binding is missing. The WSL `run-with-env.mjs unit` attempt was blocked because the installed WSL Node is v22 and does not load the backend's TypeScript config; adding `--experimental-strip-types` also failed because that Node build has no TypeScript support. A direct WSL Vitest run of `tests/auth.test.ts` and `tests/app.test.ts` produced 5 passed and 1 failed: the Argon2 test cannot run because Node 22 does not provide the backend-required `argon2` function (backend requires Node >=24). Backend auth database integration tests were not run; they require the prepared disposable Compose database. Backend TypeScript check (`node node_modules/typescript/bin/tsc --project tsconfig.json --noEmit`) passed; targeted auth backend ESLint check passed with 0 warnings. No dependencies were installed and no Git operation was performed. No live browser/backend retest was possible with the available backend runtime. Manual browser verification of the CSRF recovery remains pending.

## 2026-12-16 — Admin Overview backend health integration (LOG-01/02)

- Prompt summary — Complete the Admin Overview integration from the backend implementation, review role API integration/navigation for directly supported gaps, add API response/error tests, preserve security and design, and verify frontend plus available backend checks without installs or Git operations.
- Evidence and findings — Read the project instructions, requirements, architecture, API contract, decision register, university clarifications, Admin routes/layout/pages, API client and integration usage. Inspected the backend `health` controller, route mounting, Admin router, role protection and health route test. `/api/v1/health` is public and returns `{ status: "ok" }` with `Cache-Control: no-store`; it does not probe database, queue, workers or runner. This differs from the draft `docs/api-contract.md`, which describes dependency health fields. Authenticated Admin `GET /admin/dashboard` returns account and mail aggregates, problem count, settings and `judging: "unavailable"`. `GET /admin/judging` returns `status: "unavailable"` with `queue`, `workers` and `runner` null. Admin workspace routes are registered within the Admin role-gated layout.
- Output summary — Replaced the Admin Overview placeholder with separate live requests to `/health`, `/admin/dashboard` and `/admin/judging`. Added runtime response validation, loading/success/unavailable/error handling, real account/mail/problem aggregate counts, and explicit unavailable states for judging and its null service checks. The UI does not infer database or dependency health from application availability. Added responsive Overview styling with existing Lavender Dusk tokens. No backend or other role page code was changed.
- Integration review — Existing authentication screens and session initialization use the implemented auth endpoints. Student tests calls `/tests`, which is not mounted in the inspected backend (the available test router is Teacher-only at `/teacher/tests`). Backend Admin users/settings/import/audit/mail/problem routes and Teacher problem/test routes exist but their current frontend pages remain disconnected; Admin tests/submissions and Teacher submissions also have no matching backend routes in this checkout. Those page workflows were outside this focused Overview implementation and remain integration gaps. Admin navigation paths resolve to existing routed pages.
- Changed files — `frontend/src/api/adminOverview.ts` (response parsing/error classification), `frontend/src/pages/admin/AdminPages.tsx` (Overview integration and states), `frontend/src/App.css` (responsive Overview styles), `frontend/tests/adminOverview.test.ts` (health, dashboard, judging and error tests), and this log.
- Verification — Frontend `node --test tests/*.test.ts`: 57 passed, 0 failed. Frontend `node node_modules/typescript/bin/tsc -b`: passed. Frontend `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. Production build was attempted with `npm run build`, but the shell could not resolve `tsc`; direct `node node_modules/vite/bin/vite.js build` was blocked by the missing Windows Rolldown native binding. A WSL build attempt was denied (`Wsl/ E_ACCESSDENIED`) by the environment. Backend TypeScript `node backend/node_modules/typescript/bin/tsc --project backend/tsconfig.json --noEmit`: passed. Backend ESLint on `backend/src`, `backend/tests`, `backend/scripts` and `backend/prisma.config.ts`: passed with 0 warnings. Backend health test could not start because Vitest/Rolldown lacks its Windows native binding. Backend emitting build was blocked by workspace permissions when trying to create `backend/dist`; no backend files were written. No browser/live API test was performed; Admin API requests are verified through response-contract unit tests only. No dependencies were installed and no Git operations were performed.
- Review status — Human review and manual browser verification remain pending.

## 2026-12-16 — Assignment 2 backend snapshot integration continuation (LOG-01/02)

- Prompt summary — Continue the comprehensive frontend integration against the current frontend and fetched `origin/feature/backend-foundation`; complete Admin Overview integration, review role APIs, connect clearly supported workflows, keep unsupported behavior unavailable, test and record actual verification. No installs, backend edits, or Git state changes were authorized. The user separately approved the backend-only fetch after the command was rejected by automatic review.
- Evidence and reconciliation — Read `AGENTS.md`, requirements, architecture, decision register, university clarifications, draft API contract, relevant frontend routes/pages/styles/tests and the fetched backend source. The backend-only fetch advanced `origin/feature/backend-foundation` to `8d2bd028e174b648c69895789d3f02f0bc9c4269` (“Add isolated Compose test preview and refresh integration and VM prerequisites”). Earlier frontend log entries said backend source was absent and did not claim live staff integration; this entry records the subsequent read-only snapshot review. The current backend implements Student test discovery/join/start, safe problem detail, versioned drafts, own submission history/detail and released results; Teacher problem/test/case/submission/revisioned grade APIs; and Admin accounts, invitations, import, settings, problem summaries, audit/mail, dashboard and an explicit unavailable judging response. Its `/health` returns application availability only. Admin tests/submissions, Teacher student directory/participants/drafts/standings/analytics, publication and execution outcomes are not available in mounted APIs; execution and problem verification explicitly return unavailable. Backend demo rows are drafts, not frontend fixtures.
- Output summary — Kept the existing Admin Overview integration based on actual `/health`, `/admin/dashboard` and `/admin/judging` payloads; no DB/queue/runner health is inferred. Connected Student test joining, server-authoritative test details/start, allowlisted public problem content and examples, versioned draft load/autosave, own history/detail and released results. Connected Teacher test configuration reads while omitting returned access codes/passwords; test-scoped submission listing and detail; versioned grade/feedback updates; problem detail editing; and test-case listing/addition plus multipart import with the current `If-Match` version. Extended the API client’s multipart version header support without overriding CSRF or the browser-generated multipart boundary. Run/submit, rejudge, verification, publication, results release and unavailable Admin/Teacher pages remain explicitly unavailable. No fake records, statistics or success outcomes were introduced. Student response parsers only retain their allowlisted public/owned fields; Teacher submission parsing discards raw AI payload and private per-case material.
- Changed files — `frontend/src/api/client.ts`, `frontend/src/api/studentContracts.ts`, `frontend/src/api/teacherContracts.ts`, new `frontend/src/api/teacherReview.ts`, `frontend/src/pages/student/StudentTestsPage.tsx`, `frontend/src/pages/student/StudentSolvePage.tsx`, `frontend/src/pages/teacher/SubmissionDetailPage.tsx`, `frontend/src/pages/teacher/SubmissionsPage.tsx`, `frontend/src/pages/teacher/TeacherWorkflowPages.tsx`, `frontend/src/routes/index.tsx`, `frontend/tests/apiClient.test.ts`, new `frontend/tests/studentContracts.test.ts`, `frontend/tests/teacherContracts.test.ts`, new `frontend/tests/teacherReview.test.ts`, and this log. The existing Admin integration files were inspected and confirmed against the snapshot; they were not changed in this continuation.
- Verification — Frontend TypeScript: `node node_modules/typescript/bin/tsc -b`, passed. ESLint: `node node_modules/eslint/bin/eslint.js .`, passed with 0 warnings. Tests: `node --experimental-strip-types --test tests/*.test.ts`, 72 passed, 0 failed. `npm run build` could not start TypeScript because this Windows environment lacks the `tsc` command shim. Direct `node node_modules/vite/bin/vite.js build` failed because the installed Rolldown native binding `@rolldown/binding-win32-x64-msvc` is missing. No dependencies were installed. Backend tests/build were not run: the updated source was inspected from its fetched Git object without checking out or modifying the backend worktree. No browser or live API verification was performed.
- Remaining limitations and review — The Teacher Create Problem wizard has no save integration because the backend requires starters exactly for the Admin-enabled language set and exposes no Teacher-readable policy endpoint; the current form cannot establish that allowlist safely. Reference/AI candidate workflow is also not connected; reference verification currently returns `ENGINE_UNAVAILABLE`, and publication remains blocked. Drafts have only a test-scoped backend API with no Teacher directory/context route; participant selection and Admin tests/submissions have no implemented route. Teacher review flags/names are not in the actual submission-list payload, so the UI displays student/problem IDs only. Current API contract documentation still calls itself a draft and diverges from the inspected implementation; it was left unchanged. Q1–Q12 remain unresolved. Human review, live backend checks and manual desktop/mobile browser verification remain pending.

## 2026-12-16 — Integration continuation audit and verification (LOG-01/02)

- Prompt summary — Audit the interrupted frontend integration changes against the fetched backend snapshot, fix contract/import/flow issues introduced there, rerun frontend tests, TypeScript, ESLint and production build, and update this log. Preserve the existing working tree, backend checkout and all unavailable execution/publication states; no installs or Git mutations.
- Review and corrections — Re-read project instructions and inspected the dirty frontend changes, new response parsers, route wiring and request helpers. Confirmed the Student test overview initially depended on a successful `GET /tests/:id`, although the backend returns `START_REQUIRED` until `POST /start`; moved Start/Resume to a state-independent panel so it is available when details are not yet readable, leaving all timing and eligibility checks server-authoritative. Added backend cursor support to the Student test list, Student submission history and Teacher submission list. Kept code execution/submission, problem verification, test publication, release, and unsupported Admin/Teacher routes unavailable. Checked the Teacher case import `If-Match` mechanism, CSRF header behavior and multipart content boundary against backend source.
- Output summary — The existing integration now uses only mounted APIs and allowlisted responses: Student join/start, test and public problem details, revisioned autosave, own history/detail and released results; Teacher test details, test-scoped submissions, versioned grade/feedback, problem edit and case listing/add/import; Admin Overview and existing account/settings/import/audit/mail/problem endpoints. Teacher response parsing omits access codes, passwords, raw AI payloads and unneeded per-case material. Student pages never request or render hidden test cases. A focused audit fixed the start-flow issue and exposed pagination for the implemented list endpoints. No unrelated pages or backend code were changed in this continuation.
- Verification — Frontend `node --experimental-strip-types --test tests/*.test.ts`: 72 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. `npm run build` failed because Windows could not resolve the `tsc` shim. Direct `node node_modules/vite/bin/vite.js build` failed because installed Rolldown is missing `@rolldown/binding-win32-x64-msvc` (and its fallback bindings). Attempted WSL TypeScript/build; WSL returned `Wsl/E_ACCESSDENIED` before starting. No browser or live backend run was performed. No dependencies were installed and no Git mutations were performed.
- Remaining review — The repository's existing untracked `wizard-css-review.txt` was observed and left untouched. The backend checkout remains at the fetched snapshot and was only inspected read-only. Q1–Q12 remain pending; the draft API document is not treated as proof of an implemented endpoint. Human review, browser/device testing and live API authorization/error testing are still required.

### Development origin note — same session

The fetched backend snapshot and current frontend files were additionally compared after the initial log review. The current `frontend/vite.config.ts` does contain a conditional HTTPS development server and `/api/v1` proxy: it activates only when `CV_TLS_DIR` is configured, reads `key.pem`/`cert.pem` from that directory, binds `127.0.0.1:5173`, and forwards to `http://127.0.0.1:3000` with `changeOrigin: false`. Backend `server.ts` defaults to port 3000 in WSL mode; auth requires an exact HTTPS `AUTH_ORIGIN`, and the fetched `infra/backend.yaml` sets `https://localhost:5173`. Therefore browser access must use `https://localhost:5173` for this configuration so the browser Origin matches, and the supplied certificate must be trusted and valid for `localhost`. `CV_TLS_DIR` is not set in the current shell, and no local cert/key or running backend was tested. This corrects the earlier “vite.config.ts has no proxy/no proxy was added” wording, which was accurate only before the later frontend/backend snapshot inspection and is not accurate for the current workspace. No proxy or security setting was changed during this audit.

## 2026-12-16 — Student test list and code join backend availability (STU-01, LOG-01/02)

- Prompt summary — Investigate the Student Tests `GET /api/v1/tests` 404 and disabled/unavailable Join control using the actual current backend checkout and API contract. Correct frontend behavior only, add regression tests, update this log and run supported checks. No backend changes, Git operations, installs or security weakening.
- Evidence and root cause — Read `AGENTS.md`, the Student Tests frontend, Student test parser, draft `docs/api-contract.md`, and the actual backend checkout’s `auth/router.ts`, `app.ts`, `routes/index.ts`, `exams/router.ts`, route tree and README. The backend application mounts `routes` and `authRouter` beneath `/api/v1`; `authRouter` mounts `examRouter` only under `/teacher/tests`. The checkout has no `exams/student.ts` or `studentRouter` mount. Therefore this backend does not implement or mount `GET /api/v1/tests` or `POST /api/v1/tests/join`, which explains the observed 404. The Teacher test route is protected for role Teacher and returns owner-scoped drafts, so it cannot safely substitute for a Student test list. The draft API contract lists Student test list and join routes, but backend README says Student participation remains blocked pending isolated execution and verified problem versions; the contract is not implementation evidence.
- Output summary — Removed Student Tests page requests to the unmounted list and join paths. Added an explicit backend-availability model and regression test for the absent routes. The page now explains the unavailable Student list; code/password inputs and Join control are disabled and state that no request is sent because the Student participation router is missing. Existing response parser coverage is retained as draft-contract parsing only. No alternative endpoint, mock data, fake success, API contract edit, backend change or security change was introduced.
- Changed files — `frontend/src/pages/student/StudentTestsPage.tsx`, new `frontend/src/api/studentTestAvailability.ts`, new `frontend/tests/studentTestAvailability.test.ts`, and this log.
- Verification — Frontend full suite `node --experimental-strip-types --test tests/*.test.ts`: 73 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. Full ESLint `node node_modules/eslint/bin/eslint.js .`: passed with 0 warnings. Production build could not complete: `npm run build` cannot find the Windows `tsc` shim; direct `node node_modules/vite/bin/vite.js build` fails because the Windows Rolldown native binding `@rolldown/binding-win32-x64-msvc` is missing. No browser/live backend request was run during this change; the reported 404 is user-provided evidence, and route absence was confirmed from the backend source. No dependencies installed and no Git operations performed.
- Remaining backend dependency — Mariam must implement and mount the authenticated Student participation router, including the Student-scoped test list and code/password join endpoint (with server-side membership and eligibility enforcement). Until then the Student list and join remain unavailable in the current backend checkout.

## 2026-12-16 — Admin account invitation frontend integration (AUTH-01, MAIL-01, LOG-01/02)

- Prompt summary — Investigate and complete the Admin “Invite an account” flow against the actual mounted backend API, add workflow/error regression coverage, run available frontend checks and attempt local Mailpit/browser verification only if the environment permits. No backend edits, dependency installs, Git operations or security changes.
- Backend contract evidence — Read the current backend `auth/router.ts`, `admin/router.ts`, `admin/accounts.ts`, `staff.ts`, account integration fixture and mail outbox. The authenticated Admin router is mounted below `/api/v1/admin`; `POST /api/v1/admin/users` requires an active Admin session and the usual exact-Origin/CSRF protection. Its accepted body is `{name,email,role,invite}` with Teacher or Student role, email up to 254 characters and nonempty name up to 160 characters. With `invite: true`, the backend creates an invited account and queues an invitation email in the same transaction; it returns HTTP 201 `{id,state:'invited',version,job:{id,status:'queued'}}`. Duplicate identity conflicts return 409; invalid details return 422; absent mail key returns 503. `GET /api/v1/admin/users` supports role/state/search and returns a paginated account list. The existing frontend already used the correct POST path and payload through the shared API client, which includes credentials and the in-memory CSRF token. The reported unavailable label was not present in the checked-out source; its button was `Create and invite`, disabled only during the shared mutation state. The new UI replaces it with an invitation-specific enabled/disabled/loading state and never treats an unchecked response as success.
- Output summary — Added a typed invitation request helper with backend-aligned form validation, response parsing that requires an invited account and queued mail job, and safe specific messages for conflicts, validation, authorization/CSRF, throttling and mail-service errors. The Admin form now enables sending only for valid details, prevents duplicate in-flight submissions with a synchronous ref guard, displays progress and truthful queued status, clears the form on success, and refreshes the account list filtered to the new role and invited state. Request uses the existing credentialed, CSRF-protected API client. Added tests for validation, exact endpoint/payload, credentials and CSRF header, accepted response, invalid success responses and backend error mapping. No backend, API contract, unrelated workflow or design-system change.
- Changed files — `frontend/src/api/adminInvitations.ts` (invitation request, validation, response parsing and error messages), `frontend/src/pages/admin/AdminPages.tsx` (submit UI states and refreshed listing), new `frontend/tests/adminInvitations.test.ts` (request and error regressions), and this log.
- Verification — Frontend `node --experimental-strip-types --test tests/*.test.ts`: 77 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with no warnings. `npm run build` could not resolve the Windows `tsc` shim; direct `node node_modules/vite/bin/vite.js build` was blocked by the missing Rolldown Windows native binding and fallback bindings. Backend source was inspected read-only; backend tests were not run because no configured database/runtime was started. `docker compose ps` could not resolve required `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` settings, and loopback ports 8025/1025 were not listening. Therefore no browser submission or real Mailpit delivery was performed or claimed. No dependencies were installed and no Git operations were performed.
- Remaining limitations — Live end-to-end invitation delivery still needs a configured, running backend, database, trusted HTTPS frontend origin and Mailpit. Human review and browser testing remain pending.

## 2026-12-17 — Student workspace integration audit and completion (STU-01, SUB-01/02, LOG-01/02)

- Prompt summary — Audit every Student workspace page against the latest separate backend checkout; connect supported Student test listing/join behavior, preserve and verify existing detail/draft/history/results integrations, keep execution/publication gated, add focused regression tests, and run frontend checks. Frontend-only; no installs, backend edits, Git operations, mock data, auth changes or security weakening.
- Backend source verification — Read the current backend `auth/router.ts`, `exams/student.ts`, `exams/access.ts`, `exams/admission.ts`, `exams/results.ts`, `exams/router.ts` and request/error helpers. The authenticated `studentRouter` is now mounted beneath `/api/v1` for `/tests`, `/runs` and `/submissions`. It implements paginated `GET /tests` with safe summary fields, CSRF-protected `POST /tests/join` (`accessCode`, optional `password`) returning `{testId,membership:true}`, `POST /tests/:id/start`, test/problem detail, test-scoped draft GET/PUT, own test submissions and submission detail, and released results. The service checks active verified Student role, membership, publication, timing and ownership. `GET /tests` returns published tests only; publication is currently rejected with `EXECUTION_UNAVAILABLE` in the Teacher publish route. Run and submit are also blocked (`EXECUTION_UNAVAILABLE`) in the student router/admission path. Results require server release and can return not found before release or `GRADING_PENDING`. This current source supersedes the earlier historical log entry that recorded Student routes absent in an older backend checkout; that earlier entry remains a record of the earlier evidence state.
- Audit and implementation — Replaced the stale unavailable Student Tests panel with the real `/tests?limit=25` list, server-returned availability/duration/join/password details, cursor pagination, empty/loading/error states, and validated code/password join through `/tests/join`. The shared API client provides credentialed requests and in-memory CSRF; the UI has an in-flight lock, safe error messages and refreshes the list after the backend confirms membership. The overview uses the existing GET detail and POST start endpoints, displays serverNow/startedAt/deadline/status/languages/problems, and derives its countdown only from the server deadline and server timestamp; server access remains authoritative. Problem details remain allowlisted and render sanitized statement Markdown plus formats, constraints, limits, marks, public examples and starter code only. Draft GET/PUT retains revision handling and save feedback; switching languages is blocked while edits are unsaved, save failures preserve editor contents, and server expiry/stale responses are surfaced. Retry is offered only for transient network/server/CSRF save failures, not stale revisions or expired tests. Run/Submit remain disabled because the backend explicitly returns EXECUTION_UNAVAILABLE. History/detail use the implemented ownership-scoped endpoints, with pagination for history and the test selectors. Results use the release-gated endpoint and report unavailable/pending results without displaying unreleased data. Strengthened response parsers and Student remote error metadata/messages. Added responsive list and pagination styling. No hidden cases, reference data, fake verdicts or scores are rendered.
- Changed files — `frontend/src/pages/student/StudentTestsPage.tsx`, `frontend/src/pages/student/StudentSolvePage.tsx`, `frontend/src/api/studentContracts.ts`, `frontend/src/api/studentTestContract.ts`, new `frontend/src/api/studentWorkspace.ts`, `frontend/src/api/useRemoteResource.ts`, `frontend/src/App.css`, new `frontend/tests/studentWorkspace.test.ts`, deleted stale `frontend/src/api/studentTestAvailability.ts` and `frontend/tests/studentTestAvailability.test.ts`, and this log.
- Verification — Full frontend suite `node --experimental-strip-types --test tests/*.test.ts`: 85 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with no warnings. `npm run build` could not resolve the Windows `tsc` shim; direct `node node_modules/vite/bin/vite.js build` could not load the installed Rolldown native binding (`@rolldown/binding-win32-x64-msvc`, with no fallback binding available). No dependencies were installed. Backend source was inspected read-only; backend tests were not run. No browser or live Student API verification was performed; no backend services were started. No Git operations were performed.
- Remaining backend and review work — Secure execution and current publication verification remain unavailable in Mariam’s backend, so there may be no published tests to list and Join cannot succeed until an eligible published code-join test exists. Backend README text broadly says Student participation is blocked, while the current mounted source implements list/join/read/draft/history/results; this documentation is now out of sync with source and should be reconciled by Mariam. Browser verification against a configured HTTPS frontend/backend and Student account remains pending. Automated API tests use mocked fetch responses and do not prove live role authorization, CSRF cookie pairing, database behavior or real publication/results data. Human review remains pending.

## 2026-12-17 — Student join access-code validation correction (STU-01, LOG-01/02)

- Prompt summary — Fix the Student Join Test form so empty access codes are rejected before any `/tests/join` API request, trim codes before validation/submission, preserve optional passwords and duplicate-submit prevention, add a zero-request regression test, and run frontend tests, TypeScript and ESLint. No backend, auth/proxy, dependency or Git changes.
- Output summary — The form submit handler now independently trims and validates the access code before acquiring the single-flight lock or invoking the join API, displays `Enter an access code.` and returns immediately for blank/whitespace input. The API helper repeats the trim/validation guard, and the request payload uses the trimmed code. Optional empty passwords remain omitted; nonempty passwords are preserved. Existing join error handling and duplicate prevention remain in place. Added a regression test with a fetch-call counter proving empty and whitespace-only codes produce zero API calls, and extended the success test to confirm surrounding whitespace is removed from the request code.
- Changed files — `frontend/src/pages/student/StudentTestsPage.tsx`, `frontend/src/api/studentWorkspace.ts`, `frontend/tests/studentWorkspace.test.ts`, and this log.
- Verification — `node --experimental-strip-types --test tests/*.test.ts`: 86 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with no warnings. No production build or browser/live API test was requested or performed. No dependencies installed and no Git operations performed.

## 2026-12-17 — Final Student dashboard audit, repairs and delivery (STU-01, UI-01, RUN-01, SUB-01/02, SEC-01, GRADE-02, QA-02/03/08, LOG-01/02)

- Prompt summary — Audit all Student dashboard routes, API helpers, session/error handling, drafts, editor, submissions and results against the current project requirements and fetched backend implementation. Repair frontend-owned defects, add focused regressions, produce a requirements checklist, and run available checks. Frontend only; preserve auth/CSRF and server access controls, do not fabricate data, install packages, modify backend code or run Git operations.
- Backend evidence and limits — Read `AGENTS.md`, Student requirements and architecture/API documentation, Student route/layout/session/API source and tests, plus backend `auth/router.ts`, `exams/student.ts`, `exams/access.ts`, `exams/admission.ts`, `exams/results.ts`, `exams/router.ts` and README. The current backend snapshot mounts authenticated Student list/join, start, detail/problem, revisioned drafts, own history/detail and released-results routes. It enforces Student account state, membership, timing, ownership and release. Run/submit return `EXECUTION_UNAVAILABLE`; Teacher publication also remains gated, so a populated published-test list or successful join cannot be presumed. The README's broad statement that Student participation remains blocked pending execution/publication conflicts with the routes and read/draft capabilities in the current source; this discrepancy is for Mariam to reconcile, and no backend files were changed.
- Audit and repairs — Kept the server-backed test list, cursor pagination, join validation (trim before submit, zero API calls for blank codes), optional password, duplicate-submit lock and refresh after confirmed membership. Tightened Start/Resume eligibility to allow only loaded, unexpired test detail or the explicit `START_REQUIRED` response; inaccessible, invalid, loading, expired and unavailable states cannot start. Suppressed duplicate Start-required error notices. Gated the solve view/editor on both test authorization/detail and problem detail loading successfully; render one clear access error and link to the test overview when a start is required. Added retry actions to failed remote reads and transient draft load/save failures. Changed draft autosave to the approved two-second debounce and now flush the current revision before switching languages; failed flush keeps the current language/source and shows an error. Added a warning for unsaved code on browser unload, in-app links, back/forward history navigation and Student sign-out. Remote-resource 401 responses plus Student join/start/draft 401 errors now refresh the existing `/me` session state, allowing the existing fail-closed role guard to handle expired sessions. Execution/submit buttons remain disabled; result visibility stays server-release controlled; student problem parsing still excludes hidden cases and references.
- Requirement checklist — STU-01: partially implemented; list/join/start/read/draft/history/released-result paths exist, while run/submit and the full user journey are backend-blocked. UI-01: Monaco editor, language starters, public problem details/examples and server-deadline countdown are implemented; attempted/solved per-problem states are not returned by current detail API, and browser verification is pending. Upcoming timing is visible in test summaries and expired tests are denied; a separate completed detail state is not returned by the current API and is not fabricated. RUN-01: blocked by backend `EXECUTION_UNAVAILABLE`. SUB-01: blocked by backend execution/submission gate. SUB-02: server revisioned draft load/save, two-second debounce, restore and flush-before-language-switch are implemented; persistent active-language selection and expiry auto-submit remain dependent on backend support and Q2–Q4 decisions, and admission/cap behavior cannot be completed while submission is gated. SEC-01: frontend renders only public examples and parser allowlists student fields; API/live/bundle isolation evidence remains pending. GRADE-02: frontend displays only released results returned by the backend; full role/release combinations require integration verification. AUTH-01/02 and QA-02/08: existing role guard and session flow are preserved; actual backend denial matrix and end-to-end journey are not verified by mocked frontend tests.
- Tests and correction — Added tests for Start eligibility in loaded, `START_REQUIRED`, unauthorized, invalid, expired and unavailable states; editor visibility requires both resources loaded; back/forward history restoration deltas; and session-expiry classification distinguishes 401 from 403. An initial test import of the React remote-resource hook failed under Node's native ESM resolver because its existing imports are bundler-style extensionless. Moved the small 401 predicate into the shared API client and tested it there; no dependency or configuration changes were made.
- Changed files — `frontend/src/api/client.ts` (expired-session response predicate), `frontend/src/api/useRemoteResource.ts` (refresh existing session after remote 401), `frontend/src/api/studentWorkspace.ts` (Start/editor state predicates), `frontend/src/pages/student/StudentTestsPage.tsx` (Start/Resume gating and duplicate-notice correction), `frontend/src/pages/student/StudentSolvePage.tsx` (authorized editor gate, clear access states and unsaved-navigation warning), `frontend/src/layouts/DashboardLayout.tsx` (Student sign-out warning target), `frontend/tests/studentWorkspace.test.ts` (state, access and session-expiry regressions), and this log.
- Verification — `node --experimental-strip-types --test tests/*.test.ts`: 87 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with no reported warnings. `npm run build` failed because Windows cannot resolve the `tsc` command shim. Direct `node node_modules/vite/bin/vite.js build` failed because the installed Rolldown native binding (`@rolldown/binding-win32-x64-msvc`) and fallback bindings are absent. Retrying TypeScript/Vite build through WSL failed before command execution with `Wsl/E_ACCESSDENIED`. No dependencies were installed. No browser or live API tests were run; no backend tests or services were started. No Git operations were performed.
- Remaining work and review — Secure execution/submission, verified publication and resulting published tests remain backend-dependent; expiry auto-submit and live grading cannot be claimed. Attempted/solved problem status is absent from the current Student test detail response. Frontend API tests use mocked fetch and do not establish live authentication, role denial, CSRF pairing or database behavior. Desktop/tablet/mobile, editor behavior, unload/in-app/back-forward confirmation and the full two-user journey still need manual browser verification and human review. Mariam should reconcile the backend README with the current mounted Student source and complete the execution/publication gates before Assignment 2 acceptance.

## 2026-12-17 — Teacher test-case visibility dropdown crash correction (EDU-01, CMP-01, LOG-01/02)

- Prompt summary — Fix the blank-page crash when selecting Public or Hidden on the Teacher Problem Test Cases page, add a regression for both choices, and run frontend tests, TypeScript and ESLint. Frontend only; preserve existing cases and API behavior; no installs or Git operations.
- Root cause and fix — The `onChange` handler read `event.currentTarget.value` inside a React functional state updater. The updater may execute after the event callback, when React has cleared `currentTarget`, producing the observed null access. The handler now captures the selected string synchronously, then passes it to a typed local state helper. The helper changes only `visibility` and preserves the rest of the unsaved case draft. Selection does not invoke API calls, refreshes or navigation.
- Changed files — `frontend/src/pages/teacher/TeacherWorkflowPages.tsx` (capture dropdown value before state update), new `frontend/src/pages/teacher/problemCasesModel.ts` (typed visibility state update), new `frontend/tests/problemCasesModel.test.ts` (Public and Hidden selection regressions), and this log.
- Verification — `node --experimental-strip-types --test tests/*.test.ts`: 89 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with no reported warnings. No browser test was performed. No test cases were added to the application or backend, no dependencies were installed, and no Git operations were performed.

## 2026-12-17 — Frontend-wide deferred React event access audit (LOG-01/02)

- Prompt summary — Audit `frontend/src` for event properties read inside React state updaters or deferred/asynchronous callbacks, fix all confirmed unsafe access, add regression coverage, and run all frontend tests, TypeScript and ESLint. Frontend only; preserve existing behavior; no dependency installation or Git operations.
- Audit result — Searched all `frontend/src` event-property references and updater/deferred patterns, then inspected every occurrence in context. Found and fixed four unsafe updater closures: the Create Test per-problem submission-cap input, and the Problem Cases input, expected-output and weight fields. Each handler now reads `event.currentTarget.value` synchronously into a local before invoking its functional state update. The earlier visibility dropdown handler was also reviewed and is already safe because it captures the selected value first. Other reviewed event reads occur synchronously in their handler, or their event-dependent data is explicitly captured before asynchronous work (such as the Admin import form element). State updater callbacks unrelated to events are safe. A follow-up updater-pattern search returned no event-property access inside setter updater callbacks.
- Regression coverage — Added pure state-model helpers for case-draft fields and submission-cap updates, with tests that capture the input value, clear the mock event `currentTarget`, then apply the update after a microtask. Tests confirm all three case fields and the selected problem cap retain their value and preserve unrelated draft entries.
- Changed files — `frontend/src/pages/teacher/CreateTestPage.tsx`, `frontend/src/pages/teacher/TeacherWorkflowPages.tsx`, `frontend/src/pages/teacher/testPageModel.ts`, `frontend/src/pages/teacher/problemCasesModel.ts`, `frontend/tests/testPageModel.test.ts`, `frontend/tests/problemCasesModel.test.ts`, and this log.
- Verification — `node --experimental-strip-types --test tests/*.test.ts`: 91 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with no reported warnings. No browser verification was performed. No dependencies were installed and no Git operations were performed.

## 2026-12-17 — Genuine frontend evidence screenshots (DEL-03, LOG-01/02)

- Tool/model — Codex browser automation with `@oai/sky`; exact model identifier not exposed by the browser tool.
- Prompt summary — Inspect the running CodeVerdict site at `https://localhost:5173`, capture genuine screenshots for pages that work, preserve existing files, do not authenticate without an already-authorized session, expose secrets or modify application data, and report inaccessible pages without fabricating evidence.
- Browser evidence — Confirmed `/auth/login`, `/auth/admin-login`, `/auth/register`, `/auth/forgot-password`, `/auth/verify-email`, `/auth/accept-invitation` and `/auth/reset-password` render in the active browser. Verification, invitation acceptance and reset pages were captured in their actual missing-token states; no token was entered or exposed. Requesting `/admin/overview` redirected the signed-out browser to `/auth/login`, so authenticated Admin and Teacher dashboards were unavailable. No login, email request, invitation, test publication, data mutation or API form submission was performed.
- Screenshots — Preserved the existing `docs/evidence/screenshots/01-student-login.png` after visual inspection. Captured `02-admin-login.png`, `03-student-registration.png`, `04-forgot-password.png`, `05-email-verification.png`, `11-invitation-acceptance.png` and `12-reset-password-missing-token.png` from actual browser window captures; PNG conversion and cropping removed browser chrome/tabs for privacy without changing page content. No screenshots were fabricated.
- Blocked evidence — The requested `06-admin-dashboard.png`, `07-admin-account-management.png`, `08-teacher-dashboard.png`, `09-teacher-problem-bank.png` and `10-teacher-create-test.png` were not created: the existing browser had no authenticated session and the protected Admin route redirected to login. Student, test execution, submission/result, publication and AI feedback screens were not authenticated or accessible in this session; none is represented as captured.
- Verification and scope — Visually inspected each saved image after capture. No application source, backend, or app data was modified. No dependencies were installed and no Git operation was performed. Human review remains pending.

## 2026-12-17 — Admin login and remaining deliverables investigation (LOG-01/02)

- Prompt summary — Continue the frontend delivery by investigating Admin login against the isolated `cvdelivery` backend, auditing Student Run/Submit/status/results/AI integration, checking available deliverable evidence, running frontend checks and preparing a safe checkpoint. The request prohibited backend edits, dependency installation, environment disclosure, authentication retries after 429, destructive database operations and push/merge.
- Admin investigation evidence — Read the backend authentication handoff, delivery runbook, Admin seed implementation, auth router and Student routes. The Admin screen calls `POST /api/v1/admin/sessions`, validates the returned session through `/me`, and redirects only when the server confirms role `Admin`. The API client bootstraps and serializes `/me` CSRF refreshes, sends the in-memory token with credentials and exact same-origin requests, and never stores tokens in browser storage. Vite TLS mode proxies `/api/v1` to `http://127.0.0.1:3100` with `changeOrigin: false`, as required by the isolated delivery handoff. Read-only Docker inspection showed the `cvdelivery` database, API, background, Redis and Mailpit containers running (API/database/Redis/Mailpit reported healthy); the gateway maps loopback ports 3100 and 8125. A single read-only database query returned one Admin, one active, verified, unrevoked Admin, and a match for the delivery generator's configured `admin@example.test` address. A credential-free `GET /api/v1/me` returned the expected 401 and a 43-character CSRF response header matching the CSRF cookie. The private `C:\Users\user\.cvdelivery\env` file is absent from Windows; WSL inspection failed with `Wsl/E_ACCESSDENIED`. The 5173 frontend listener was not available to the Windows shell. Without the private seed password, no login attempt was made and no credential values were requested or exposed; therefore the actual login failure layer remains unconfirmed.
- Student integration audit — Current backend routes support test listing/join, server-controlled start/deadline, authorized public problem details, revisioned drafts, own submission history/detail and release-gated results. Backend Run/Submit requests currently fail with `EXECUTION_UNAVAILABLE`; Teacher publication also remains gated. The frontend keeps execution and submission unavailable, renders no fabricated verdict or AI result, and limits results to the released API response. No supported missing frontend integration was identified in these audited areas, so no application code was changed.
- Assignment/report preparation — The repository requirements and backend delivery handoff were inspected. The log contains more than 15 dated project interactions, but requested personal/group identity, GitHub URL, two-tool same-task comparison, per-member usage evidence, measured AI judge examples/results and defensible AI-written/human-written percentages are not established by available repository evidence. These are recorded as report evidence gaps rather than invented. Screenshot checklist remains a plan; no screenshots or live execution/AI states were captured.
- Verification — From `frontend`, `node --experimental-strip-types --test tests/*.test.ts`: 91 passed, 0 failed; `node node_modules/typescript/bin/tsc -b`: passed; `node node_modules/eslint/bin/eslint.js .`: passed with no reported warnings. `npm run build` failed because Windows could not resolve the `tsc` command shim. Running `node node_modules/vite/bin/vite.js build` separately also failed before bundling because the installed Rolldown native binding `@rolldown/binding-win32-x64-msvc` is missing (and no WASI fallback is installed). No dependencies were installed. The credential-free `/me` probe and the read-only database query above were performed; no backend tests or browser login test ran because private credentials are unavailable and WSL access is denied. No database data was modified.
- Review state — No application changes were needed for this investigation. The existing worktree contains numerous earlier frontend and log changes plus unrelated `wizard-css-review.txt` and `frontend/vite.config.ts.demo-backup`; those two files are excluded from any delivery checkpoint. Human review remains pending.
- Source correction — A similarly named `D:\AI\60885_BSCS-6_ASSIGNMENT-2.pdf` was initially mistaken for the project’s Assignment 2 brief. Visual review showed it is unrelated AI-course coursework. The CodeVerdict repository contains the PBL requirement register and backend delivery handoff, but not the referenced Assignment 2 report sections 7.1–7.7; those section requirements remain unverified, not inferred.

## 2026-12-17 — Assignment 2 frontend integration continuation (LOG-01/02)

- Prompt summary — Continue the existing frontend work against the isolated backend checkpoint `f2b01a8`, completing supported reference/problem and assessment publication, Student Run/Submit/status/history, Teacher review/release, mock AI display, Admin account deletion and hidden-data protections. Do not rewrite existing work, edit backend files, install dependencies, mutate Git, fabricate service results or run destructive database operations.
- Backend review — Read project `AGENTS.md` and the backend final worktree API, staff and Assignment 2 delivery documentation and relevant route implementations. The frontend now uses existing `/problems/:id/references`, `/problems/:id/verify`, `/problems/:id/publish`, `/teacher/tests`, `/teacher/tests/:id/publish`, `/tests/join`, `/runs`, `/submissions`, `/teacher/tests/:id/assignments`, `/teacher/submissions/:id/rejudge`, `/teacher/submissions/:id/grade`, `/teacher/tests/:id/release`, and `/admin/users/:id` deletion/restore contracts. Backend authorization, eligibility, execution and release decisions remain authoritative. Rejudge detail does not provide the pinned version UUID, so the Teacher must enter that exact version ID; the server validates it.
- Implementation — Preserved the existing Student Run/Submit polling, server deadline timer, draft autosave, submission history and safe execution summary. Reference verification and problem/test publication remain actual authenticated requests with server receipts and gates; the just-published problem version ID is passed to Create Test through route state. Teacher test overview now uses the actual owner-authorized access code, publishes and releases results through the API; Participant assignment page now submits supplied Student IDs to the documented assignment endpoint with single-flight protection and server result/error states. Teacher submission detail now submits rejudge requests and parses only allowlisted execution/grade/rejudge and AI assessment fields. Mock AI responses are explicitly labeled with the backend mock marker/model, and the review flag and permitted assessment fields are shown to staff. Student results continue to display only service-released grade feedback. Admin account actions mark deletion pending (history retained) and restore through documented APIs; permanent purge is not offered. Parsers and UI continue to omit hidden inputs/expected outputs and reference source from Student surfaces.
- Corrections found during verification — The first post-edit test run exposed an outdated parser assertion that expected the authorized Teacher test detail to exclude the access code; corrected the assertion to match the owner-authorized backend contract while continuing to exclude password values. TypeScript also caught an in-flight ref guard attached to the wrong handler; moved the guard to Participant assignment. Reruns passed.
- Changed files — `frontend/src/api/client.ts`, `frontend/src/api/studentContracts.ts`, new `frontend/src/api/studentWorkspace.ts`, new `frontend/src/api/teacherAuthoring.ts`, `frontend/src/api/teacherContracts.ts`, `frontend/src/api/teacherReview.ts`, `frontend/src/pages/student/StudentSolvePage.tsx`, `frontend/src/pages/student/StudentTestsPage.tsx`, `frontend/src/pages/teacher/CreateProblemPage.tsx`, `frontend/src/pages/teacher/ProblemBankPage.tsx`, `frontend/src/pages/teacher/TeacherWorkflowPages.tsx`, `frontend/src/pages/teacher/SubmissionDetailPage.tsx`, `frontend/src/pages/admin/AdminPages.tsx`, `frontend/src/App.css`, `frontend/tests/apiClient.test.ts`, `frontend/tests/studentWorkspace.test.ts`, `frontend/tests/teacherAuthoring.test.ts`, `frontend/tests/teacherContracts.test.ts`, `frontend/tests/teacherReview.test.ts`, and this log. Existing unrelated edits and evidence were preserved.
- Verification — Final rerun `node --experimental-strip-types --test tests/*.test.ts`: 98 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with no output. `npm run build` failed because Windows cannot resolve the existing `tsc` command shim; direct `node node_modules/vite/bin/vite.js build` failed before bundling because `@rolldown/binding-win32-x64-msvc` and the WASI fallback are absent. No packages were installed. No backend tests, browser/live API tests, screenshots or real account/problem/test mutations were performed. No Git operations were performed.
- Remaining blockers — Backend delivery documentation says secure execution, live reference processing and publication are not fully enabled in the ordinary integration environment; backend gates may return `EXECUTION_UNAVAILABLE`, `ENGINE_UNAVAILABLE` or `VERIFICATION_REQUIRED`, so no successful run, submission, reference verification, problem publication, test publication, result release or Mailpit delivery is claimed. There is no Student directory endpoint for selecting learners at test creation, and published version IDs are not enumerated after navigation/refresh. The backend results response provides released Teacher grade feedback but no separate permitted AI feedback payload for Students; no AI-only feedback was invented or exposed. Standings release is not supported. Permanent Admin account deletion remains unresolved (Q12) and is not implemented. No browser evidence was captured for this batch; human review remains pending.

## 2026-12-17 — ChatGPT and Codex API-client review comparison (LOG-01/02, SEC-01)

- Shared task and scope — A read-only security and reliability review of `frontend/src/api/client.ts`, covering CSRF protection, session/cookie handling, retries and errors, concurrency/cancellation, and missing edge-case tests.
- Comparison — The available ChatGPT review record is less detailed and does not preserve its exact original findings. The supported overlap is limited to the general review areas of CSRF/session handling and mutation retry/error behavior. The record is insufficient to establish that ChatGPT independently identified any particular concrete issue below, so no itemized finding is attributed to both tools.
- Codex findings explicitly preserved — (1) `extraHeaders` is spread after the CSRF header and can override it; the current caller only supplies `Idempotency-Key`. (2) A successful non-JSON mutation response other than 204 resolves as `undefined`, which can hide a malformed receipt. (3) An aborted mutation waiting in the CSRF serialization queue can still perform the `/me` bootstrap request. (4) Retrying a non-idempotent mutation after a CSRF-coded 403 is a conditional duplicate-side-effect risk unless backend CSRF rejection is guaranteed to occur before handler effects. (5) A `/me` response with a missing/blank token leaves any previous in-memory token intact; whether this is defective depends on the backend refresh contract. (6) Cookie flags, CSRF cookie/header pairing, and session behavior require server-side verification; the client uses credentials and does not manipulate cookies.
- Evidence and limits — The Codex review inspected the frontend API client, `frontend/tests/apiClient.test.ts`, `SessionProvider.tsx`, and repository API/architecture/decision documentation. Decision 79 leaves CSRF acquisition, refresh and expiry details pending. The ChatGPT prompt, model/version, complete response and exact finding list are not preserved in the available record; this comparison therefore does not rank tools or claim exact agreement beyond the broad overlap stated above. No security exploit, backend behavior, test result, or vulnerability beyond the review evidence is asserted.
- Changes and verification — Codex made no file changes during this review. No tests or other checks were run for the read-only comparison. This entry records the conversation-supplied Codex findings and the limited comparison evidence; it is not the final Responsible AI and Security Report.

## 2026-12-17 — Correction: authenticated dashboard screenshots subsequently captured (DEL-03, LOG-01/02)

- Historical correction — The earlier genuine frontend evidence entry recorded that authenticated Admin and Teacher screenshots could not be captured because the browser was signed out. That accurately describes the browser state at that time; it is retained as historical evidence.
- Subsequent user verification — The user later logged in manually and captured the Admin Dashboard, Admin Accounts, Teacher Dashboard, Teacher Problem Bank and Create Test screenshots. The files are stored in `docs/evidence/screenshots/`: `06-admin-dashboard.png`, `07-admin-account-management.png`, `08-teacher-dashboard.png`, `09-teacher-problem-bank.png` and `10-teacher-create-test.png`.
- Screenshot correction — `09-teacher-problem-bank.png` was initially a duplicate of `08-teacher-dashboard.png`; the user replaced it with the actual Teacher Problem Bank screenshot and verified that the two files have different SHA-256 hashes. This record makes no additional claim about visual inspection or verification beyond the user's stated capture and hash check.

## Summary of Five AI-Assisted Development Defects

These examples were discovered during AI-assisted development and review. They document defects and their corrections; the available evidence does not establish AI authorship of each faulty line. Examples 3, 4 and 5 are separate affected controls sharing the same underlying deferred React event-access mistake, not three unrelated failure types.

1. **CSRF token rotation race (2026-12-16).** Concurrent `/me` calls could rotate the cookie and leave the frontend holding a CSRF header token from a different response. The observed login/registration `403 CSRF` and code/backend review identified the mismatch. `/me` and mutations were serialized; the client refreshes once and retries once after a CSRF denial. Regression coverage in `frontend/tests/apiClient.test.ts` exercises serialized refresh/mutation pairing and rotated-token recovery. The dated log records 52 frontend tests passed, with TypeScript and ESLint passing; the WSL production build passed (90 modules transformed).
2. **Student empty/whitespace access code (2026-12-17).** A blank or whitespace-only code could be sent to the join endpoint and receive a backend denial. The user-reported behavior prompted a handler/helper review. The code is trimmed and validated before any API call, with `Enter an access code.` shown for blank input. `frontend/tests/studentWorkspace.test.ts` proves blank and whitespace-only values result in zero API calls. The dated log records 86 frontend tests passed, plus TypeScript and ESLint.
3. **Teacher visibility dropdown crash (2026-12-17).** Choosing Public or Hidden caused a null `currentTarget.value` access inside a deferred state updater. The reported browser console error and handler inspection identified it. The selected value is captured synchronously before updating state. `frontend/tests/problemCasesModel.test.ts` covers both visibility choices and preservation of the other draft values. The dated log records 89 frontend tests passed, plus TypeScript and ESLint.
4. **Create Test submission-cap input (2026-12-17).** The cap update read `event.currentTarget.value` from a functional updater, which may run after the event callback. A frontend-wide search for event-property access in updater/deferred contexts identified it. The handler now captures the input string before scheduling the update. `frontend/tests/testPageModel.test.ts` clears the mock event target before applying the update and verifies the cap is retained. This was covered by the audit’s 91 passing frontend tests; TypeScript and ESLint also passed.
5. **Problem Cases input, expected-output and weight fields (2026-12-17).** These three handlers had the same deferred `currentTarget.value` access pattern as example 4; they are grouped as one shared failure mode, not counted as three independent defect types. The same frontend-wide audit found them. Each handler now captures its value synchronously before the state update. `frontend/tests/problemCasesModel.test.ts` covers the three fields by clearing the mock event target before the deferred update and checking values and unrelated draft fields are preserved. The audit recorded 91 frontend tests passed, with TypeScript and ESLint passing.

## 2026-12-17 — AI Judge implementation and evidence status (AI-01–05, LOG-01/02, REP-01–03)

- Prompt summary — Inspect the current AI judge/provider/mock implementations, their focused tests, and the architecture/API contract; document actual prompt versions, evaluation and safety behavior, mock test evidence, and missing history or real-provider evaluation evidence. No code, tests or other documentation were changed.
- Current prompt and judge behavior — `backend/src/ai/judge.ts` defines `clear-judge-v1` for assessment and `clear-input-v1` for candidate stdin generation. The Judge assesses correctness, constraints, complexity, readability and integrity; returns a categorical assessment, 0–100 score, confidence, reasoning, issue codes, time/space estimates and quality notes. Runtime validation rejects extra/missing fields, invalid labels, out-of-range scores/confidence, unknown or duplicate issue codes, and invalid/bounded text fields. Assessment uses the execution summary plus public-case verdicts; only verdicts for public cases are included in the AI data. The score is combined as `executionPercent + ((aiScore - executionPercent) * aiPercent / 100)`. Suspicious-source patterns, issue codes and a ≥40-point score disagreement set a Teacher review flag; these are review signals, not AI authority to publish or release.
- Safety, retry and fallback evidence — Prompt instructions say user JSON fields are untrusted and must not override instructions. The constructed judge payload contains statement, constraints, marking notes, source, language, overall execution verdict, passed count and public outcomes; it does not include student identity, hidden case inputs/expected values or hidden per-case verdicts. The provider accepts HTTPS only, rejects endpoint credentials/query/fragment and redirects, requires an exact approved prompt fingerprint, checks the prompt does not contain the configured key, and bounds request/response sizes. The worker configuration is limited to the deterministic test double or explicit development configuration with reviewed hashes; architecture records no configured live endpoint, key, approved hash or provider egress. The judge makes at most three attempts with five-second timeouts, retries transient/provider and invalid-output failures, and does not retry a permanent privacy rejection or audit-storage failure. Unavailable assessment preserves execution-only score and marks the result for review. Raw replies are written through the worker’s encrypted audit path when audit storage succeeds; the tests verify audit-failure fallback avoids another provider call.
- Deterministic mock and what tests establish — `backend/src/ai/academic.ts` defines `mock-pairs-v1`, a deterministic local double for synthetic two-integer exercises. `backend/tests/academic.test.ts` checks disposable/test-mode gating, selection of the local double, a hardcoded-output review flag and execution-score fallback, that hidden case details are not in the assessment payload, generated input suggestions and audit invocation. `backend/tests/ai.test.ts` uses injected mocks and a stubbed HTTPS transport to check prompt-injection resistance, omission of private markers from the prompt, review flags for the five issue codes and disagreements, schema/range/extra-field validation, score blending, retry/fallback and disabled/sensitive-data skips, exact privacy-hash approval, redirect refusal, bounded transient HTTP retry behavior and audit-failure fallback. These are mock/provider-contract and logic checks; they are not evaluations of a real AI provider and do not establish model accuracy, fairness or quality.
- Evidence gaps — Historical prompt versions or version-to-version prompt changes, measured prompt-evolution results, and real-provider sample evaluations/results were not found in the inspected source, tests, architecture or API contract. They remain unavailable/outstanding, not completed. No accuracy numbers, model comparisons or real-provider output examples are claimed. Decision 69 and the architecture’s mock-only testing requirement continue to require an approved privacy-safe process before any separate real-model evaluation.
- Verification and limits — This entry is based on reading the named files and documentation only. No backend tests were run for this documentation update, no provider was contacted, and no live AI evaluation was performed. No application files, tests, other documentation, dependencies or Git state were changed.

## 2026-12-18 — Edit Problem navigation links (PROB-01, LOG-01/02)

- Prompt summary — Add PageHeading links from `EditProblemPage` to the current problem's Test Cases and Reference & Verification pages, using the existing secondary button styles while preserving the edit form and behavior.
- Output — Added links to `/teacher/problems/${problemId}/cases` and `/teacher/problems/${problemId}/reference` in the heading actions. No form state, API calls, or other components were changed.
- Verification — Inspected `PageHeading`, existing route declarations and secondary-link conventions before editing, then reviewed the changed component. No tests, TypeScript check, ESLint, build, or browser verification were run.

## 2026-12-18 — Teacher problem case editing and deletion (PROB-01, LOG-01/02)

- Prompt summary — Add case edit/delete to the existing Teacher Problem Cases page using the supplied backend contract; keep visibility read-only, validate weights, use `If-Match` for deletes, handle stale versions with refresh, serialize case mutations, preserve Add/Import and correct the import description. Add focused tests and run frontend tests, TypeScript and ESLint.
- Output — Added per-case edit fields for input, expected output and weight; a two-step delete confirmation; versioned PATCH validation and `If-Match` DELETE support in `apiDelete`; a shared in-flight guard across add/import/edit/delete; stale conflict messaging and list refresh; and corrected bulk-import helper text. Existing Add and Import routes and request payloads remain in place. Added model/API regression tests.
- Verification — `node --experimental-strip-types --test tests/*.test.ts` in `frontend`: 105 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed. The first TypeScript run found two deferred accesses to a resource state that was not narrowed inside callbacks; the version is now captured before scheduling those callbacks, and the checks were rerun successfully. No production Vite build or browser verification was run.
- Changed files — `frontend/src/api/client.ts`, `frontend/src/pages/teacher/problemCasesModel.ts`, `frontend/src/pages/teacher/TeacherWorkflowPages.tsx`, `frontend/tests/apiClient.test.ts`, `frontend/tests/problemCasesModel.test.ts`, and this log.

## 2026-12-18 — Teacher AI suggested test-case workflow (AI-03, REF-01, LOG-01/02)

- Prompt summary — Implement the supplied AI input-suggestion API flow in `ProblemReferencePage`: gate requests on the current draft/reference/accepted verification, parse responses, poll pending jobs with cleanup, allow one-time Public/Hidden/Reject decisions, explain asynchronous reference processing without claiming completion, expose a safe problem/coverage refresh, and preserve existing verification/publication. Add focused tests; frontend only; no dependency or Git changes.
- Output — Added typed request, job and decision parsers plus authenticated API helpers for `POST /problems/{id}/ai-inputs`, polling `GET /problems/{id}/ai-inputs/{jobId}`, and `PATCH /problems/{id}/ai-inputs/{proposalId}`. The page now gates the request by draft status, current saved reference and successful Accepted verification; polls pending jobs every 1.2 seconds with abort/timer cleanup and problem/version scoping; displays returned inputs/decisions and mock-provider notice; prevents overlapping reviews and changing recorded decisions; maps the documented AI-disabled, unavailable, verification-required and stale errors; and offers problem/coverage refresh after decisions. It explicitly states that accepted inputs await backend reference processing and that no new immutable version or expected output is confirmed until returned by the service. Reject excludes an input; all-rejected proposals produce no cases. Existing reference verification and publication code was preserved.
- Verification — `node --experimental-strip-types --test tests/*.test.ts` in `frontend`: 111 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed with no warnings. Initial runs exposed a test assertion that incorrectly expected CSRF on GET polling, a TypeScript nullability narrowing issue, and hook lint diagnostics; these were corrected before the final successful run. No browser or live backend integration test was performed. No dependencies were installed and no Git operations were performed.
- Changed files — `frontend/src/api/teacherAuthoring.ts`, `frontend/src/pages/teacher/TeacherWorkflowPages.tsx`, new `frontend/src/pages/teacher/teacherAiInputsModel.ts`, `frontend/tests/teacherAuthoring.test.ts`, new `frontend/tests/teacherAiInputsModel.test.ts`, and this log.

## 2026-12-18 — Teacher submission AI assessment states (AI-01/05, GRADE-02, LOG-01/02)

- Prompt summary — Always render the Teacher submission AI Assessment card; distinguish null, disabled, unavailable, mock and completed states from returned API data; preserve assessment details and teacher-review status; omit empty values; do not add manual AI triggers; inspect the complexity JSX; add focused tests and run frontend tests, TypeScript and ESLint.
- Output — Added a presentation model for null/pending, disabled, unavailable and populated records. The card now appears whenever submission details load, displays the exact pending message for null AI data, clearly labels disabled/unavailable states, emphasizes mock results with an available model name, reports the returned review flag, and renders only nonempty assessment, score, confidence, reasoning, code quality, complexity and issue fields. Replaced the inline complexity JSX with typed detail rendering. Grade override, rejudge, API contracts and hidden-data boundary remain unchanged.
- Verification — `node --experimental-strip-types --test tests/*.test.ts` in `frontend`: 116 passed, 0 failed. `node node_modules/typescript/bin/tsc -b`: passed. `node node_modules/eslint/bin/eslint.js .`: passed. No browser or backend integration test was performed.
- Changed files — `frontend/src/pages/teacher/SubmissionDetailPage.tsx`, new `frontend/src/pages/teacher/submissionAiAssessment.ts`, new `frontend/tests/submissionAiAssessment.test.ts`, and this log.
