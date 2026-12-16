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
