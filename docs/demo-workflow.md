# Demonstration Workflow

This is a rehearsal checklist, not evidence that every step has passed. Use synthetic accounts and the isolated Compose project only. Never display passwords, tokens, hidden cases or reference solutions.

## 20-minute evaluation plan

Use the existing verified release-candidate evidence as the fallback when a live dependency is unavailable; do not create accounts, assessments or Docker resources for this rehearsal.

1. **0–3 min — scope and safety:** show the delivery index, branch/PR identity, synthetic-account policy and the distinction between historical candidate evidence and PR #9 UI evidence.
2. **3–7 min — Admin and Teacher:** sign in, demonstrate role-aware navigation, same-page refresh/session restoration, Back/breadcrumb controls, and the Teacher problem-creation success notification. If the live backend is unavailable, use the recorded screenshots and test output.
3. **7–11 min — Student shell:** sign in and demonstrate navigation, responsive layout and session restoration. Explain that live countdown/editor/Run/Submit/results acceptance is blocked by the unavailable assessment/older 5175 API; do not present static 5176 as authenticated evidence.
4. **11–15 min — earlier verified workflow:** present the recorded release-candidate evidence for authoring, reference verification, publication, test creation, Run/Submit, draft retrieval, rejudge, grade override, analytics, standings, CSV export, release and Student results.
5. **15–18 min — security and backend evidence:** show the ACL 2/2 result, missing/unexpected privilege rejection, runner containment evidence and the combined-fixture limitation (19/20 general tests; readiness exit 1).
6. **18–20 min — limitations and review:** show the unverified coverage/performance/ZAP/CI items, mock-only AI status, deferred Student selector and required deployment order stop → migrate → seed → start. Record reviewer questions without claiming completion.

1. **Admin:** sign in through the Admin portal, confirm the Admin workspace, create synthetic Teacher and Student accounts, and verify role-protected navigation.
2. **Teacher:** activate/sign in, create a problem, add public and hidden cases, save a reference, wait for an Accepted verification, publish the problem, create a test from the returned published version ID and publish it.
3. **Student:** sign in, join the published test, start the attempt, select an allowed language, edit code in Monaco, run, submit correct and incorrect solutions, and inspect only authorized submission history/details.
4. **Review:** Teacher reviews the submission and mock-labeled AI assessment, performs supported rejudge/CSV actions, and releases results.
5. **Results:** Student views released results and permitted feedback only.
6. **Security observation:** record hidden-data isolation, role denials, safe error messages and contained malicious execution separately from ordinary functional results.

Current latest-branch browser evidence covers same-page refresh for all three roles, visible navigation controls and Teacher success feedback. Earlier release-candidate evidence covers authentication/role protection, authoring, reference verification, publication, test creation, CSV export, results release, Student Run/Submit and Student released results. The latest-branch live countdown, draft persistence, Run/Submit notifications and results acceptance remain outstanding because the 5175 API is incompatible with the verification-status GET contract and 5176 is static-only.
