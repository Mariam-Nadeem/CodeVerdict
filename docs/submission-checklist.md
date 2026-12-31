# Submission Checklist

Status labels: **verified**, **partial**, **blocked**, **not executed**. Evidence references are deliberately separated from claims.

- [x] Frontend implementation branch and security remediation pushed; see the branch history and `docs/delivery-evidence-index.md`.
- [x] Frontend PR #9 evidence: 184/184 tests across 27 suites, TypeScript, ESLint and production build passed; build warning recorded. PR scope is 22 commits and 90 files with no backend/infrastructure changes.
- [x] Browser evidence is accurately bounded: same-page refresh/session restoration for Admin, Teacher and Student; visible Back/breadcrumb navigation; Teacher success notification.
- [ ] Latest Student live countdown, draft persistence, Run/Submit notifications and released-results acceptance — **blocked**; 5175 lacks verification-status GET and 5176 is static-only.
- [ ] Searchable Student selector — **deferred**; no authorized directory endpoint is available.
- [x] Historical frontend coverage recorded with its loaded-module limitation; not presented as backend QA-14.
- [x] AI Usage Log preserved with contributor history and corrections.
- [x] Responsible AI and Security reports prepared with mock-only and residual-risk limitations.
- [ ] REP-01 fairness/agreement measurements — **partial/pending**: 24/24 classification agreement, 6/6 misleading-comment detection and 326/336 score are recorded; the verbatim raw response and four-page rendered report are archived under `docs/evidence/final-delivery/`; rubric subscores, production-provider evaluation and human approval remain open.
- [ ] REP-03 ZAP baseline and retests — **not executed**.
- [ ] QA-10–12 / PERF-01 50-user simulation and metrics — **not executed**.
- [ ] QA-14 backend CI line-coverage threshold — **not established**.
- [ ] QA-08 connected browser lifecycle — **blocked** at disposable API/browser runtime; remaining scenarios are reference Accepted/publication, Student Run/Submit/history and browser batch rejudge.
- [ ] DEL-03 live final demonstration with contained malicious submission — **not executed**.

- [x] Earlier release-candidate workflow evidence preserved separately: authoring, reference verification, publication, test creation, Student Run/Submit, Teacher draft retrieval, rejudge, grade override, analytics, standings, CSV export, results release and Student results.
- [x] ACL evidence recorded separately: PR #8 `05f8874`, dedicated ACL 2/2, missing/unexpected privilege rejection.
- [ ] Combined fixture completion — **blocked**: ACL 2/2 and general integration 19/20 passed, but fixture exit 1 on readiness; provisioning/idempotence remains unverified.
- [ ] QA-15 test-case matrix — **partial**: 19 reconciled cases (5 passed, 11 partial, 1 blocked, 2 not run); reviewer/date fields remain pending.
- [x] LOG-02 comparison packet — [`log02-comparison-exercise.md`](log02-comparison-exercise.md) contains the identical prompt, six synthetic submissions, separate ground truth and rubric.
- [ ] LOG-02 controlled experiment review — **provisionally recorded**: [`log02-experiment-evidence.md`](log02-experiment-evidence.md) preserves both raw responses and 36 execution outcomes; tool metadata, scores and agreement are provisional pending human review.

Before submission, attach the missing ZAP, performance, backend coverage, fairness and browser traces. Keep API-only, historical release-candidate and latest-UI browser evidence distinct; obtain human review of both contributors' records and the pending PRs.
