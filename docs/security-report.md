# Security Report

Status: partial evidence; REP-03 is not complete because ZAP and the required final simulation have not been run.

## Delivery reconciliation — 2026-12-31

PR #9 (`24a0617`) passed 184/184 frontend tests across 27 suites, TypeScript, ESLint and production build. Browser evidence for this branch is limited to same-page refresh/session restoration for all three roles, visible Back/breadcrumb controls and a truthful Teacher success notification. Student live countdown, draft persistence, Run/Submit notifications and released-results acceptance remain blocked; the 5175 backend lacks the verification-status GET route and the 5176 preview is static-only. No backend security control or authorization policy was changed.

Production ACL PR #8 (`05f8874`) is separate. Its dedicated ACL tests passed 2/2, including rejection of missing and unexpected UPDATE privileges. The combined disposable fixture later passed 2/2 ACL tests and 19/20 general integration tests but exited 1 on readiness; provisioning/idempotence after migration remains unverified. The required operational sequence is stop → migrate → seed → start; Compose does not enforce that ordering.

## Authentication, authorization and sessions

Frontend authentication uses credentialed requests, in-memory CSRF state, protected routes and role-aware navigation. Backend/API evidence covers session creation, logout, role denials, ownership checks and cross-student substitutions. Browser authentication and role-protection scenarios were previously verified; the latest security-fix browser batch did not repeat them.

## Data isolation

Backend response projection and marker scans verified that hidden test inputs, expected outputs, reference solutions and student identity are not returned to students or AI payloads in the covered API journey. Student result visibility is gated by release state. These are scoped API/fixture checks, not a claim of exhaustive every-page or every-log leak analysis.

## Execution containment

The documented runner evidence covers non-root execution, read-only roots, dropped capabilities, no network, bounded temporary workspaces, resource probes, host/environment/case-file access attempts, peer survival and cleanup. The dedicated runner is the only service granted Docker socket access. These results support SEC-02/03 and QA-05 within the tested synthetic scope; arbitrary hostile workloads and aggregate resource analysis remain open.

## Web and dependency controls

Markdown is sanitized with DOMPurify at the Student and Teacher rendering boundaries. DOMPurify was remediated from the vulnerable npm resolution to direct/overridden version 3.5.2; post-remediation `npm audit` reported zero advisories. The regression covers the sanitizer boundary and package version, but is not DOM-backed. Monaco 0.58.0 still embeds DOMPurify 3.4.17, which is a residual upstream risk requiring a future stable Monaco update; its bundled asset was not patched.

## Required outstanding evidence

- REP-03: OWASP ZAP baseline, findings, fixes and retests are missing.
- QA-09: automated XSS, SQL injection, access-control and rate-limit report is not complete as one final artifact.
- PERF-01 / QA-10–12: no qualifying 50-user simulation with queue/verdict latency, p95, errors and resource metrics is evidenced.
- QA-14: automatic backend line coverage >=70% in CI is not established.
- The latest isolated browser attempt was blocked by API startup configuration; no new browser security claims are made from it.

## Evidence locations

See [assignment2-backend-completion.txt](evidence/assignment2-backend-completion.txt), [assignment2-delivery.md](assignment2-delivery.md), [assignment2-ai-evidence.md](assignment2-ai-evidence.md), [runner-setup.md](runner-setup.md), [requirements.md](requirements.md), and [ai-usage-log.md](ai-usage-log.md).
