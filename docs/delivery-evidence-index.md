# Delivery Evidence Index

This index reconciles the assignment requirements with evidence currently present in the repository. It does not convert API-only or historical evidence into browser or CI evidence.

| Requirement | Exact requirement | Status | Verification/evidence | Owner | Remaining action |
|---|---|---|---|---|---|
| QA-01 | Unit decisions for comparison, verdicts, scoring, timing, permissions and AI validation | Partial | Backend unit/integration evidence; 184 frontend tests across 27 suites | Mariam / Kinza | Complete final cross-layer trace |
| QA-02 | Endpoint success/failure/wrong-role and ownership denial matrix | Partial | `evidence/access.txt`, backend completion report | Mariam | Expand every endpoint and indirect ID path |
| QA-03 | Student pages/endpoints and hidden-data leak scan | Partial | Marker/projection checks in backend journey | Mariam / Kinza | Complete browser assets, errors, logs and diagnostics scan |
| QA-04 | Seven verdicts in every supported language | Implemented/verified in API fixture | `evidence/assignment2-backend-completion.txt` | Mariam | Preserve final trace in delivery bundle |
| QA-05 | Hostile execution and containment probes | Partial | Runner containment and peer-survival evidence | Mariam | Complete broader hostile/resource matrix |
| QA-06 | Mock AI valid/malformed/invalid/timeout/provider/rate-limit/injection cases | Implemented/verified in mock tests | `assignment2-backend-completion.txt`, `assignment2-ai-evidence.md` | Mariam | Human review of prompt evidence |
| QA-07 | Fake mail recipients, content, retries and failure behavior | Partial | Mailpit/API journey evidence | Mariam | Complete all message types in one reviewed table |
| QA-08 | Connected browser journey from Admin through Student results | Blocked | Auth, CSV, release and Student results browser portions passed; latest isolated API startup blocked | Kinza / Mariam | Correct disposable launcher and capture full trace |
| QA-09 | OWASP ZAP plus security regression | Not executed | No ZAP report found | Mariam / Kinza | Run ZAP and attach remediation/retest evidence |
| QA-10–12 / PERF-01 | 10/50/100 concurrency, latency, errors, queue and resource metrics; strict <10s median | Not executed | No qualifying performance report | Mariam | Run approved 50-user simulation |
| QA-13 | Empty-DB seed, full inventory, real references, idempotent reseed | Partial | Backend seed/journey evidence | Mariam | Attach final inventory and stable-key report |
| QA-14 | >=70% backend line coverage in CI and container | **Failed acceptance threshold / delivery incomplete** | Backend unit line coverage was measured at 53.21%, which fails the required 70% threshold; no CI threshold evidence exists | Mariam | Raise measured coverage to ≥70% and add a passing CI/container gate |
| QA-15 | Reviewed test-case table with AI marker and corrections | Partial | 19-case matrix below plus controlled LOG-02 execution evidence; reviewer/date fields remain pending | Joint | Complete reviewer/date fields after human review |
| REP-01 | 3–5 page fairness and AI/execution agreement report | Partial | 24-variant Python/JavaScript/C++ packet executed 168/168; supplied assessment agreed 24/24, detected 6/6 misleading comments and scored 326/336; raw response and four-page rendered report are archived under `docs/evidence/final-delivery/`; no rubric subscores, production-provider agreement or human approval | Mariam / Kinza | Obtain human review, confirm report acceptance and review broader variants |
| REP-02 | Notice, AI scoring role, disagreement, minimization and learning safeguards | Partial | `responsible-ai-report.md`, API/architecture evidence | Joint | Human policy review and final UI/payload inventory |
| REP-03 | Threat matrix, ZAP/static findings and fixes | Partial | `security-report.md`, runner evidence and dependency remediation | Mariam / Kinza | ZAP, static analysis and retest artifacts |
| DEL-01 | Repository/history, runnable Compose, setup, seed, demo and sample submissions | Partial | README, backend delivery docs and evidence | Joint | Final clean demo rehearsal and submission inventory |
| DEL-02 | Automated suite, coverage, test-case document, CI config and successful link | Partial | Frontend 184 tests across 27 suites; backend evidence; 53.21% backend unit line coverage; controlled experiment artifact | Joint | Backend coverage gate, CI link and final human-reviewed test-case table |
| DEL-03 | AI Usage Log, Responsible AI/Security reports, ZAP/simulation attachments and live demo | Partial | This index, reports, AI log, backend evidence and `log02-experiment-evidence.md` | Joint | Attach missing ZAP/performance/browser evidence and perform live demo |

## Final reconciliation — 2026-12-31

The latest frontend delivery is PR #9 at remote commit `24a0617` (full tip `24a0617533afec65025815b765b3b50f1074fac1`). Its complete three-dot scope is **22 commits, 90 files, 5,114 additions and 607 deletions** against `main`; the diff contains frontend and documentation only, with no backend or infrastructure files. The frontend suite passed **184/184 tests across 27 suites**. TypeScript, ESLint and the production build passed. The production build warning about the large JavaScript chunk is non-blocking and remains recorded in the PR evidence.

Browser evidence for the latest UI branch is limited to authenticated same-page refresh/session restoration for Admin, Teacher and Student, visible Back/breadcrumb navigation and a Teacher problem-creation success notification. The latest Student live countdown, draft persistence, Run/Submit notifications and results presentation were not accepted against a live assessment. Searchable Student selection remains deferred because no authorized directory endpoint is available. The 5175 backend also lacks the verification-status GET endpoint expected by the latest frontend; 5176 is static-only and is not authenticated workflow evidence. Earlier release-candidate evidence is listed separately below and must not be relabeled as PR #9 browser verification.

Core application evidence from the previously verified release candidate remains valid: problem authoring, reference verification, publication, test creation, Student Run/Submit, Teacher draft retrieval, rejudge, grade override, analytics, standings, CSV export, results release and Student results. Those workflows came from the earlier candidate run, not the latest UI branch.

Backend ACL evidence is separate from PR #9: production ACL PR #8 is commit `05f8874`; dedicated ACL tests passed **2/2**, including missing and unexpected privilege rejection. The reviewed infrastructure verifier correction and regression-harness changes remain separate. In the latest combined disposable fixture, **2/2 ACL tests** and **19/20 general integration tests** passed; the complete fixture exited 1 on the readiness test. Final post-migration provisioning/idempotence is therefore unverified. Required deployment order is **stop application services → migrate → seed → start**; Compose does not enforce migration-before-runtime automatically.

## Frontend verification snapshot

- Current PR #9 regression: 184 frontend tests passed across 27 suites; TypeScript, ESLint and production build passed.
- Build warning: main JavaScript chunk 590.48 kB after minification; non-blocking.
- Historical frontend coverage: 93.88% loaded-module line, 83.63% branch and 96.65% function coverage. This excludes unloaded modules. Separately, measured backend unit line coverage is 53.21%, below QA-14's 70% target; neither measurement establishes a passing CI gate.
- Previously verified browser evidence includes authentication/role protection, Teacher CSV export, results release, Student released results and mock-AI display.
- Outstanding browser evidence: accepted reference verification, problem/test publication, Student Run/Submit/history and browser batch rejudge.

## QA, security, AI and delivery status

- Backend line coverage ≥70%, the required 50-user performance run, complete OWASP ZAP testing, remote CI success and full QA completion are **not claimed**; no qualifying artifacts are present.
- Responsible-AI evidence is mock-only (`mock-pairs-v1`) plus prepared synthetic packets [`rep01-fairness-experiment.md`](rep01-fairness-experiment.md) and [`ai-test-reliability-exercise.md`](ai-test-reliability-exercise.md). The supplied 24-response archive and four-page rendered report are present under `docs/evidence/final-delivery/`; no live-model evaluation, production-provider agreement or provider-cost result is claimed. Human review fields and pending PR reviews remain open.
- Overlapping history is intentional: PR #9 carries the earlier frontend foundation/operations lineage and the DOMPurify remediation, while PR #8 and the infrastructure/regression branches remain independent dependencies. Review the complete 22-commit ancestry rather than only the final UI commits.

## QA-15 test-case matrix

This matrix satisfies the required test-case fields while preserving historical, latest-branch, failed and blocked outcomes. “AI-assisted” means Codex or another AI tool contributed to implementation, test design or evidence drafting; it does not claim that the observed defect or result was generated by AI. Human review is **pending** unless explicitly stated otherwise.

The per-row **Corrections made** field is supplied immediately after the matrix in the corrections register below; each matrix ID has exactly one corresponding entry.

| ID | Requirement | Feature/scenario and preconditions | Steps | Expected | Actual observed result | Status | Evidence / revision / environment | AI-assisted | Human review |
|---|---|---|---|---|---|---|---|---|---|
| QA15-AUTH | AUTH-01/02 | Role login, sessions and protected routes; synthetic accounts and HTTPS environment | Sign in as Admin, Teacher and Student; refresh same page; inspect role redirects | Correct role workspace, session restoration and denial of wrong role | Same-page refresh/session restoration verified for all three roles; role-aware navigation verified | Passed (scoped) | Latest PR #9 `24a0617`; manual HTTPS browser acceptance on 5175 | Yes | Pending / date not recorded |
| QA15-AUTH-API | AUTH-01/02, QA-02 | Cookie session, CSRF and role denial API fixtures | Exercise login/logout, `/me`, wrong-role and ownership checks | Secure session and denial without data leakage | Backend/API access and authentication evidence passed in recorded fixtures; latest live Student workflow was not rerun | Partial | `docs/evidence/access.txt`, `assignment2-backend-completion.txt`; prior disposable fixtures | Yes | Pending / date not recorded |
| QA15-ADM | ADM-01 | Admin account/settings/health and operations views | Load Admin pages, apply supported filters/actions, inspect unavailable endpoints | Authorized operations, truthful loading/error/empty states | Admin dashboard, accounts and health paths were verified; unsupported Admin inventory routes remain explicitly unavailable | Partial | PR #9 frontend tests and earlier candidate evidence; normal integration API | Yes | Pending / date not recorded |
| QA15-TEACHER | EDU-01/PROB-01/CMP-01/REF-01 | Teacher problem authoring and case validation | Create/edit problem, add public/hidden cases, configure limits and reference | Validation and server-authorized persistence; publication gated by verification | Teacher creation success notification and authoring tests passed; latest reference-status GET is incompatible with 5175 | Partial | PR #9, 184-test run; 5175 manual browser attempt | Yes | Pending / date not recorded |
| QA15-LIFECYCLE | EDU-01/02 | Test lifecycle and staff review | Create/publish test, inspect drafts/submissions, rejudge, override, release | Server-controlled lifecycle, ownership and release controls | Earlier release-candidate workflows verified authoring, publication, drafts, rejudge, grade override and release; latest UI branch did not repeat full journey | Partial | `docs/evidence/assignment2-final.txt`, journey evidence; earlier candidate | Yes | Pending / date not recorded |
| QA15-STUDENT | STU-01/UI-01 | Student list, join, solve view and results | Login, join/start, inspect examples/editor/timer/results | Authorized tests, visible examples, server deadline and released results only | Earlier candidate verified Student Run/Submit and released results; latest live countdown/editor/results acceptance blocked | Partial / Blocked latest | Earlier candidate evidence; PR #9 browser limitations and 5175 incompatibility | Yes | Pending / date not recorded |
| QA15-NOTIFY | REL-01/UI-01 | Operation feedback and navigation | Trigger supported Teacher operation; inspect notification, Back and breadcrumbs | Truthful accessible status and safe parent navigation | Teacher success notification and visible navigation controls verified; Student operation notifications not live-accepted | Partial | PR #9 manual browser evidence | Yes | Pending / date not recorded |
| QA15-JUDGE | JOB-01/02, QA-04/05 | Language verdicts and hostile execution | Run supported verdict matrix and containment probes in disposable runner | Correct verdicts, isolation, cleanup and peer survival | Python/JavaScript/C++ verdict and containment probes passed in release-candidate evidence | Passed (scoped) | `docs/evidence/assignment2-final.txt`, `runner.txt`; disposable Docker runner | Yes | Pending / date not recorded |
| QA15-GRADE | GRADE-01/02, STAT-01 | Scoring, disagreement, override, standings and analytics | Compare scoring modes; inspect AI disagreement; override/release results | Correct score/feedback visibility and teacher authority | Earlier candidate verified grade override, analytics, standings and results release; no latest-branch live repeat | Partial | `assignment2-journey.txt`, `assignment2-final.txt`; earlier candidate | Yes | Pending / date not recorded |
| QA15-AI | AI-01–05, QA-06 | Mock AI validation and fallback | Feed valid/malformed/invalid/timeout/error/injection responses | Validate JSON, retry boundedly, preserve execution result and flag review | Mock-only tests, injection handling and fallback evidence passed; no live provider call | Passed (mock-only) | `assignment2-ai-evidence.md`, `assignment2-backend-completion.txt` | Yes | Pending / date not recorded |
| QA15-MAIL | MAIL-01/QA-07 | Fake mail and retry behavior | Exercise verification/recovery/result mail through catcher | Correct recipient/content, retries and non-blocking failure | Mailpit and retry evidence passed in backend fixture; latest UI branch did not rerun mail | Passed (scoped) | `assignment2-final.txt`, `assignment2-backend-completion.txt`; disposable Compose | Yes | Pending / date not recorded |
| QA15-DB | OPS-01/DATA-01/QA-13 | Migration, seed and idempotence | Apply migrations, seed twice, inspect inventory and cleanup | Fresh setup and repeat seed without duplicates | Earlier migration/seed evidence passed; final post-migration provisioning/idempotence remains unverified after ACL work | Partial | `seed.txt`, `startup-upgrade.txt`; latest combined fixture | Yes | Pending / date not recorded |
| QA15-ACL | SEC-04/QA-02 | Runtime ACL strictness | Start with exact grants; remove required UPDATE; add unexpected UPDATE | Legitimate startup passes; both invalid privilege sets reject | Dedicated ACL 2/2 passed; combined fixture ACL 2/2 passed | Passed (ACL scope) | PR #8 `05f8874`; reviewed disposable ACL fixture | Yes | Pending / date not recorded |
| QA15-SEC | SEC-01–05, QA-03/05/09 | Hidden-data isolation, dependency and web security | Scan projections/markers, runner controls and dependencies; run ZAP | No hidden leakage and documented web-security findings/fixes | Marker/containment and dependency remediation evidence exists; ZAP and complete automated web-security package not run | Partial / Not Run | `security-report.md`, runner evidence, npm audit record | Yes | Pending / date not recorded |
| QA15-PERF | PERF-01/QA-10–12 | Concurrent users and latency | Run 10/50/100-user simulation with queue/verdict metrics | Responsive site and median submit-to-verdict <10s | No qualifying performance run or metrics | Not Run | No performance artifact in repository | Yes | Pending / date not recorded |
| QA15-COV | QA-14 | Backend coverage gate | Run tests in container/CI and publish line coverage | Automated backend coverage ≥70% | Backend unit line coverage measured 53.21%, which fails the 70% acceptance threshold; overall coverage delivery remains incomplete and no CI gate passed | Failed acceptance threshold / Partial delivery | Recorded backend coverage result; no qualifying CI run | Yes | Pending / date not recorded |
| QA15-CI | CI-01 | Push/PR automation | Inspect/run install, lint, tests, coverage, scans and image build | Passing remote CI and main-only publication | No qualifying remote CI run or successful link | Not Run | No CI artifact supplied | Yes | Pending / date not recorded |
| QA15-BROWSER | QA-08/DEL-03 | Connected browser journey | Admin creates users; Teacher publishes; Student runs/submits; release/results | Complete trace including contained malicious submission | Earlier candidate workflow evidence exists; latest live Student acceptance remains blocked and 5176 is static-only | Blocked | `demo-workflow.md`; 5175 endpoint incompatibility and 5176 limitation | Yes | Pending / date not recorded |
| QA15-REVIEW | QA-15 | Test-case review and corrections | Reconcile matrix against outputs and mark AI assistance | Reviewed table with corrections and reviewer/date | Matrix prepared; human reviewer/date not yet recorded | Partial | This section and linked evidence | Yes | Required before final acceptance |
| QA15-LOG02 | QA-15/LOG-02 | Controlled synthetic AI comparison | Run six exact submissions, preserve raw ChatGPT/Codex responses and compare against oracle | Reproducible outputs, classifications and rubric evidence | 36 common outcomes captured; brute-force oracle and bounded extras passed; raw responses preserved; scores provisional | Partial | `docs/log02-experiment-evidence.md`, `docs/log02-comparison-exercise.md`; 2026-12-31 offline Python subprocesses | Yes | Pending / date not recorded |

### QA-15 corrections register

| Test ID | Corrections made |
|---|---|
| QA15-AUTH | Reconciled latest PR #9 browser evidence with historical authentication evidence; no application correction in this documentation pass. |
| QA15-AUTH-API | Preserved API-only scope and added the latest-live-rerun limitation; no authorization claim upgraded. |
| QA15-ADM | Recorded unavailable Admin routes instead of treating them as passing operations. |
| QA15-TEACHER | Recorded the 5175 verification-status GET incompatibility and retained publication gating limitation. |
| QA15-LIFECYCLE | Separated earlier release-candidate workflow evidence from latest UI evidence. |
| QA15-STUDENT | Kept countdown/editor/results acceptance partial and blocked; no live success was inferred. |
| QA15-NOTIFY | Limited the success claim to the Teacher notification and visible navigation controls. |
| QA15-JUDGE | Labeled verdict/containment evidence as scoped disposable-runner evidence. |
| QA15-GRADE | Kept earlier candidate grade/analytics/standings evidence separate from latest-branch acceptance. |
| QA15-AI | Marked the result mock-only and excluded live-provider claims. |
| QA15-MAIL | Marked mail evidence as backend-fixture scope and not latest-UI evidence. |
| QA15-DB | Preserved the post-ACL provisioning/idempotence blocker. |
| QA15-ACL | Preserved the exact PR #8 reference and 2/2 ACL result without broadening it to full fixture success. |
| QA15-SEC | Kept ZAP and complete web-security testing explicitly incomplete. |
| QA15-PERF | Preserved the absence of qualifying simulation metrics. |
| QA15-COV | Corrected wording to state that 53.21% fails the 70% acceptance threshold. |
| QA15-CI | Preserved the absence of a qualifying remote CI result. |
| QA15-BROWSER | Kept the complete connected browser journey blocked and 5176 static-only. |
| QA15-REVIEW | Recorded that reviewer identity/date and approval are still missing. |
| QA15-LOG02 | Added controlled experiment evidence, corrected attribution metrics and retained provisional scores. |

## Current infrastructure blocker

The latest disposable attempt applied all 10 migrations and passed database connectivity, but the API exited with the generic startup message. The confirmed cause was mixing `infra/backend.yaml` development database variables into a test-stage API; the supported academic launcher omits that overlay. The maintained `frontend/browser-acceptance` Playwright 1.66.1 package is present, but its WSL runner expects a host Chromium path that is absent; mounting the package into the cached browser image also failed before page execution. No new browser result is claimed.
