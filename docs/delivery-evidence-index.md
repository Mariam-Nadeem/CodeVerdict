# Delivery Evidence Index

This index reconciles the assignment requirements with evidence currently present in the repository. It does not convert API-only or historical evidence into browser or CI evidence.

| Requirement | Exact requirement | Status | Verification/evidence | Owner | Remaining action |
|---|---|---|---|---|---|
| QA-01 | Unit decisions for comparison, verdicts, scoring, timing, permissions and AI validation | Partial | Backend unit/integration evidence; 159 frontend tests | Mariam / Kinza | Complete final cross-layer trace |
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

## Frontend verification snapshot

- Current security-fix regression: 159 frontend tests passed; TypeScript, ESLint and production build passed.
- Build warning: main JavaScript chunk 590.48 kB after minification; non-blocking.
- Historical frontend coverage: 93.88% loaded-module line, 83.63% branch and 96.65% function coverage. This excludes unloaded modules and does not satisfy backend QA-14.
- Previously verified browser evidence includes authentication/role protection, Teacher CSV export, results release, Student released results and mock-AI display.
- Outstanding browser evidence: accepted reference verification, problem/test publication, Student Run/Submit/history and browser batch rejudge.

## Current infrastructure blocker

The latest disposable attempt applied all 10 migrations and passed database connectivity, but the API exited with the generic startup message. The confirmed cause was mixing `infra/backend.yaml` development database variables into a test-stage API; the supported academic launcher omits that overlay. The cached Playwright image also lacked a runnable Node Playwright package, and direct Chromium launch failed during crashpad initialization. No new browser result is claimed.
