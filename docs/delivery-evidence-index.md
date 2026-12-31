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
| QA-14 | >=70% backend line coverage in CI and container | Not established | Historical frontend coverage only; no backend CI threshold evidence | Mariam | Add CI coverage gate and successful run link |
| QA-15 | Reviewed test-case table with AI marker and corrections | Partial | AI usage log and backend evidence tables | Joint | Complete reviewer/date fields after human review |
| REP-01 | 3–5 page fairness and AI/execution agreement report | Partial | Mock examples and prompt capture only; no fairness counts | Mariam / Kinza | Approved privacy-safe variants and measured agreement |
| REP-02 | Notice, AI scoring role, disagreement, minimization and learning safeguards | Partial | `responsible-ai-report.md`, API/architecture evidence | Joint | Human policy review and final UI/payload inventory |
| REP-03 | Threat matrix, ZAP/static findings and fixes | Partial | `security-report.md`, runner evidence and dependency remediation | Mariam / Kinza | ZAP, static analysis and retest artifacts |
| DEL-01 | Repository/history, runnable Compose, setup, seed, demo and sample submissions | Partial | README, backend delivery docs and evidence | Joint | Final clean demo rehearsal and submission inventory |
| DEL-02 | Automated suite, coverage, test-case document, CI config and successful link | Partial | Frontend 159 tests; backend evidence; historical frontend coverage | Joint | Backend coverage, CI link and final test-case table |
| DEL-03 | AI Usage Log, Responsible AI/Security reports, ZAP/simulation attachments and live demo | Partial | This index, reports, AI log and backend evidence | Joint | Attach missing ZAP/performance/browser evidence and perform live demo |

## Final reconciliation — 2026-12-31

The latest frontend delivery is PR #9 at remote commit `24a0617` (full tip `24a0617533afec65025815b765b3b50f1074fac1`). Its complete three-dot scope is **22 commits, 90 files, 5,114 additions and 607 deletions** against `main`; the diff contains frontend and documentation only, with no backend or infrastructure files. The frontend suite passed **184/184 tests across 27 suites**. TypeScript, ESLint and the production build passed. The production build warning about the large JavaScript chunk is non-blocking and remains recorded in the PR evidence.

Browser evidence for the latest UI branch is limited to authenticated same-page refresh/session restoration for Admin, Teacher and Student, visible Back/breadcrumb navigation and a Teacher problem-creation success notification. The latest Student live countdown, draft persistence, Run/Submit notifications and results presentation were not accepted against a live assessment. Searchable Student selection remains deferred because no authorized directory endpoint is available. The 5175 backend also lacks the verification-status GET endpoint expected by the latest frontend; 5176 is static-only and is not authenticated workflow evidence. Earlier release-candidate evidence is listed separately below and must not be relabeled as PR #9 browser verification.

Core application evidence from the previously verified release candidate remains valid: problem authoring, reference verification, publication, test creation, Student Run/Submit, Teacher draft retrieval, rejudge, grade override, analytics, standings, CSV export, results release and Student results. Those workflows came from the earlier candidate run, not the latest UI branch.

Backend ACL evidence is separate from PR #9: production ACL PR #8 is commit `05f8874`; dedicated ACL tests passed **2/2**, including missing and unexpected privilege rejection. The reviewed infrastructure verifier correction and regression-harness changes remain separate. In the latest combined disposable fixture, **2/2 ACL tests** and **19/20 general integration tests** passed; the complete fixture exited 1 on the readiness test. Final post-migration provisioning/idempotence is therefore unverified. Required deployment order is **stop application services → migrate → seed → start**; Compose does not enforce migration-before-runtime automatically.

## Frontend verification snapshot

- Current PR #9 regression: 184 frontend tests passed across 27 suites; TypeScript, ESLint and production build passed.
- Build warning: main JavaScript chunk 590.48 kB after minification; non-blocking.
- Historical frontend coverage: 93.88% loaded-module line, 83.63% branch and 96.65% function coverage. This excludes unloaded modules and does not satisfy backend QA-14.
- Previously verified browser evidence includes authentication/role protection, Teacher CSV export, results release, Student released results and mock-AI display.
- Outstanding browser evidence: accepted reference verification, problem/test publication, Student Run/Submit/history and browser batch rejudge.

## QA, security, AI and delivery status

- Backend line coverage ≥70%, the required 50-user performance run, complete OWASP ZAP testing, remote CI success and full QA completion are **not claimed**; no qualifying artifacts are present.
- Responsible-AI evidence is mock-only (`mock-pairs-v1`); no live-model evaluation, fairness/agreement measurement or provider-cost result is claimed. Human review fields and pending PR reviews remain open.
- Overlapping history is intentional: PR #9 carries the earlier frontend foundation/operations lineage and the DOMPurify remediation, while PR #8 and the infrastructure/regression branches remain independent dependencies. Review the complete 22-commit ancestry rather than only the final UI commits.

## Current infrastructure blocker

The latest disposable attempt applied all 10 migrations and passed database connectivity, but the API exited with the generic startup message. The confirmed cause was mixing `infra/backend.yaml` development database variables into a test-stage API; the supported academic launcher omits that overlay. The maintained `frontend/browser-acceptance` Playwright 1.66.1 package is present, but its WSL runner expects a host Chromium path that is absent; mounting the package into the cached browser image also failed before page execution. No new browser result is claimed.
