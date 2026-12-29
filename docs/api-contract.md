# Draft API contract

For Assignment 2 use the [implementation inventory](#assignment-2-route-inventory) and academic exercise below. The opening design tables are proposals.

Mariam and Kinza [conditionally approved the design](joint-review.md). The [register](decision-register.md) preserves outstanding details, including methods, paths, schemas and CSRF flow (70–81). No implementation or verification is claimed. All [Q1–Q12](university-clarifications.md) remain pending. Teacher scope (Q1), expiry (Q2–Q4), grading and overrides (Q5–Q7), custom expectations (Q8), AI calls (Q9) and deletion retention (Q12) are provisional. Teachers retain final grading authority.

JSON by default with documented file uploads and CSV downloads over HTTPS under `/api/v1`. Braces in paths identify opaque IDs. Fields below are allowlists, lists return {items,nextCursor}. IDs and timestamps are strings (UTC ISO 8601 for time), limits are positive integers and counts are nonnegative integers unless stated, scores and weights finite nonnegative numbers, switches boolean. Every PATCH requires current `version` in the JSON body alongside listed editable fields, including when omitted from the table shorthand. Case edits use the parent problem version. Return 200 for reads/updates, 201 for creation, 202 {id,status} for job-only creation (id identifies the job), 201 with resource ID and nested job {id,status} for resource creation that also queues work, 204 for empty success.

On protected routes check active session, role, resource scope and state on every call including polling, downloads and nested IDs. Visitor routes and the coarse health probe do not require an active session. Resolve authenticated callers from the server session. Reject unknown fields, oversize strings/files, invalid enums, mismatched parents and unsupported languages. Use secure HttpOnly SameSite cookies, CSRF protection on mutations and rate limits on login, recovery, codes, runs and submissions. Errors use e.g. `{"error":{"code":"TEST_CLOSED","message":"The test has closed."}}`. Use 400 malformed, 401 unauthenticated, 403 forbidden, 404 absent or concealed, 409 stale/duplicate/state or attempt cap conflict, 413 oversized, 422 validation, 429 throttled with Retry-After, 500/503 safe server/unavailable. Never echo secrets, offending payloads, traces or raw infrastructure errors.

## Accounts and operations (AUTH-01/02, ADM-01, REL-01)

| Caller and route | Input → output |
|---|---|
| Visitor POST /registrations | email,password → generic verification notice, Student only |
| Visitor POST /invitations/accept | single-use expiring token,password → activated invited account status, role from invitation |
| Visitor POST /verifications or /password-resets | email → uniform accepted notice even for unknown addresses |
| Visitor POST /verifications/confirm or /password-resets/confirm | token plus newPassword for reset → 204, consume token and revoke sessions on reset |
| Visitor POST /sessions or /admin/sessions | email,password → cookie and {id,role}, dedicated Admin page and endpoint reject non-Admins, normal login excludes Admin |
| Signed in GET /me or DELETE /sessions/current | → own id,email,role or invalidate session |
| Probe GET /health | → status,database,queue,runner as coarse health states, 503 for database unavailable |
| Admin GET or POST /admin/users | filter role/state → accounts or name,email,role (Teacher or Student),invite → id,state,version |
| Admin GET, PATCH or DELETE /admin/users/{id} | → account or update name,email,role,active → account/version or remove → 204, disallow Admin targets and revoke stale sessions |
| Admin POST /admin/users/{id}/invitations | → invitation job |
| Admin POST /admin/students/import | bounded multipart CSV name,email → created count and row numbers with error codes, validate duplicates |
| Admin GET or PATCH /admin/settings | enabledLanguages,maxTimeMs,maxMemoryMiB,aiEnabled,emailOptions → policy and version, no SMTP secrets |
| Teacher GET /teacher/settings | → enabledLanguages,maxTimeMs,maxMemoryMiB,aiEnabled only; no emailOptions or other Admin settings |
| Teacher GET /teacher/published-problems | → paged {items:[{versionId,problemId,title,difficulty}],nextCursor}; only the caller's confirmed published versions that remain within current platform ceilings |
| Admin GET /admin/judging | state filter → queued/running/failed totals and IDs, worker status, runner health |
| Admin GET /admin/audit or /admin/mail | event/status and date filters → actor/action/target/time or delivery ID/type/status/attempts |
| Admin GET /admin/problems, /admin/tests or /admin/submissions | all owners, filters → IDs, owner, title or verdict, state |
| Admin GET /admin/problems/{id}, /admin/tests/{id} or /admin/submissions/{id} | → staff detail for selected resource, read only, exclude credentials and raw audit payloads |

## Teacher / Judge authoring (EDU-01, PROB-01, CMP-01, REF-01, AI-03)

All Teacher routes require Teacher and authorized resource scope. Proposed scope is owned or explicitly shared resources pending confirmation of “all submissions”. Staff objects must never be reused as student responses.

`GET /teacher/settings` requires an authenticated Teacher and returns only the platform's current `enabledLanguages`, `maxTimeMs`, `maxMemoryMiB` and `aiEnabled` values. It is a read-only projection of the latest Admin settings revision; email options and all other Admin-only fields are omitted.

`GET /teacher/published-problems` returns a paged `{items,nextCursor}` list for the authenticated Teacher. Each item contains `versionId` (the UUID to submit in `problemVersionIds` when creating or editing `/teacher/tests`), `problemId`, `title` and `difficulty`. Results require a confirmed publication by that Teacher, an unarchived problem owned by that Teacher, and time/memory limits within current Admin ceilings. The endpoint returns no cases or other problem content. Selected test languages and matching starters are validated when the test is saved.

Problem fields are title, statementMarkdown, inputFormat, outputFormat, constraints, difficulty, tags[], timeMs, memoryMiB, marks, starters by language, markingNotes, comparison (trimTrailing to ignore trailing whitespace by default, or exact, tokens or float with tolerance), countPublic, stopOnFailure and executionPercent/aiPercent summing to 100. Enforce platform ceilings and starter coverage. Case fields are visibility (public/hidden), input, expected and weight.

`GET /problems/{id}/references/{referenceId}/verification` requires the authenticated owning Teacher and that `referenceId` belongs to the problem's current version. An absent verification job returns `{"referenceId":"…","version":4,"id":null,"state":"notRequested","verdict":null}`. State is `notRequested` when no job exists; otherwise it is one of `pending`, `leased`, `retry`, `succeeded` or `exhausted`. Verdict is null or one of `Accepted`, `Wrong Answer`, `Compilation Error`, `Runtime Error`, `Time Limit Exceeded`, `Memory Limit Exceeded`, `Output Limit Exceeded` or `Internal Error`. The response contains no reference source or case data. GET never enqueues work. A reference from a prior version or another Teacher's problem returns 404.

| Route | Input → output |
|---|---|
| GET or POST /problems | bank filters → summaries or problem fields → id,draft status,version |
| GET or PATCH /problems/{id} | → problem fields and lifecycle/version or edited fields → new draft version |
| GET or POST /problems/{id}/cases | → staff case list or case fields → case ID and problem version |
| PATCH or DELETE /problems/{id}/cases/{caseId} | case changes → version or remove → 204 |
| POST /problems/{id}/cases/import | bounded ZIP, JSON or CSV bulk upload → IDs or safe archive, file or row errors. Apply [proposed ZIP controls](architecture.md#proposed-zip-controls). |
| POST /problems/{id}/references | language,source → saved reference ID; does not enqueue verification |
| POST /problems/{id}/verify | referenceId,version → explicit re-verification job running all cases within limits |
| GET /problems/{id}/references/{referenceId}/verification | → current-version status and verdict; read-only and does not enqueue a job |
| POST /problems/{id}/publish or /problems/{id}/archive | version → status, require ≥2 public, ≥8 hidden including edges and max-size, current passing verification to publish |
| POST /problems/{id}/suggestions | verified referenceId,version → input suggestion job |
| GET /jobs/{id} | → staff status and type-specific verification failures, suggested inputs with reference-derived expected outputs, or rejudge progress |
| POST /jobs/{id}/candidates/{candidateId}/decision | approve plus visibility and weight if approved → decision and optional case ID, invalidate old verification |

## Teacher tests, monitoring and grading (EDU-01/02, GRADE-01/02, STAT-01)

Test fields are title, published problemVersionIds[], opensAt < closesAt, durationSeconds, allowedLanguages[], submissionCaps by problem, scoring (partial/allOrNothing), selection (best/last), optional wrongPenalty, joinMode (assigned/code/both proposed), accessCode, optional password, assignedStudentIds[], standingsEnabled and allowAiFeedback. Validate eligible IDs, language intersection and future changes against existing attempts. Keep password write-only and restrict code distribution to authorized staff.

| Route | Input → output |
|---|---|
| GET or POST /teacher/tests | → owner-scoped, paged test summaries or test fields → id,version |
| GET or PATCH /teacher/tests/{id} | → owner-scoped configuration, lifecycle status (`draft`, `published`, `resultsReleased`), independent results/standings release states or permitted edits → version |
| POST /teacher/tests/{id}/assignments | studentIds[] → assignment IDs and mail intents |
| GET /teacher/tests/{id}/participants | → student IDs, join state, start and deadline |
| GET /teacher/tests/{id}/drafts | optional studentId,problemId filters and cursor/limit → studentId,problemId,language,source,savedAt rows during/after test; cursor is an opaque composite key |
| GET /teacher/tests/{id}/submissions | student,problem,state,verdict,review filters → IDs, student, problem, status, verdict, score and flags for monitoring |
| GET /teacher/submissions/{id} | → code, language, `publishedVersionId`, per-case staff details including hidden, execution verdict, validated AI-01 assessment, combined verdict, scoring breakdown, flags, feedback and history |
| POST /teacher/submissions/{id}/rejudge or /teacher/tests/{id}/problems/{problemId}/rejudge | verified targetVersion,reason → single or whole-problem job |
| PATCH /teacher/submissions/{id}/grade | version, optional score within marks, reason for override, feedback and review decision → effective grade, review state and audit ID |
| GET /teacher/tests/{id}/standings | cursor/limit → enabled, releasedAt and ranked started students with totals; Teacher owner may inspect before release |
| GET /teacher/tests/{id}/analytics | optional problemId → per-problem acceptance rate among selected completed submissions, average selected score, exact score distribution and selected verdict counts |
| POST /teacher/tests/{id}/release | version and at least one of results:true or standings:true → independent releasedAt and standingsReleasedAt; reject disabled standings; results release queues notifications |
| GET /teacher/tests/{id}/results.csv | → formula-safe grade CSV using the columns in the current Teacher operations contract |

## Student participation (STU-01, UI-01, RUN-01, SUB-01/02)

Student only. Lists expose safe metadata. Require assignment or successful join for participation. Solve, draft reads and writes, runs and manual submissions require explicit start and an active server window. Require ownership for history and jobs even after expiry. Server computes status and deadline per [architecture](architecture.md). No client-supplied identity, clock, verdict or score.

| Route | Input → output |
|---|---|
| GET /tests | → assigned and available id,title,opensAt,closesAt,durationSeconds,joinRequired,passwordRequired |
| POST /tests/join | accessCode and password if required → testId,membership, generic denial on invalid pair |
| POST /tests/{id}/start | → serverNow,startedAt,deadline, repeat cannot restart timer |
| GET /tests/{id} | → metadata, serverNow,deadline,status, AI notice, allowed languages, attempt limits and problem IDs with notAttempted/attempted/solved during window |
| GET /tests/{id}/problems/{problemId} | → title,statementMarkdown,formats,constraints,limits,marks,starters,public input/expected pairs |
| GET or PUT /tests/{id}/drafts/{problemId}/{language} | → own source,revision or source,revision → next revision,savedAt, 409 stale |
| POST /runs or /submissions | testId,problemId,language,source plus optional customInput for runs only → job ID and queued status |
| GET /runs/{id} | → status and public/custom input,expected,actual,verdict,timeMs,memoryKiB,safe diagnostics per case, custom expected nullable pending Q8 on unavailable reference results |
| GET /tests/{id}/submissions | → own IDs, problem, language, submittedAt, status and execution verdict |
| GET /submissions/{id} | → own status, finished execution summary below, released grade only when authorized |
| GET /tests/{id}/results | → after release only, own problem scores, maxima, combined verdicts, total and teacher feedback, approved safe AI feedback only if allowed |
| GET /tests/{id}/standings | → enabled and released only, rank and alias, include total only after results release, no peer submission data |

Use Idempotency-Key bound to caller and payload for submissions and retried job creation. Same key and payload returns original ID, changed payload conflicts. Enforce one active submission per student/problem across concurrent requests. Proposed expiry policy (Q2–Q4) persists the active language per problem, snapshots its latest eligible saved draft at cutoff and reserves one attempt within the cap. Deduplicate unchanged submissions and defer eligible snapshots behind active submissions. Agree selection persistence, reserve visibility and cap-one handling before freezing the contract. Expiry uses internal scheduling only.

Proposed job semantics keep retries visible as pending work and expose exhausted Internal Error as a platform failure without student penalty. Keep AI status separate. Skip provider calls for Admin disable. Skipping calls at 100/0 remains provisional under Q9. Unavailable AI requires execution-only scoring and manual review. Immediate execution summaries never authorize academic results. Poll queued, running, finished independently of JOB-02 verdicts. Example before grade release

```json
{"id":"s1","status":"finished","execution":{"verdict":"Wrong Answer","skipped":0,"passed":9,"total":10,"timeMs":42,"memoryKiB":8192,"hiddenFailures":[{"failed":true,"verdict":"Wrong Answer"}]}}
```

Use allowlisted generic runtime messages for hidden errors and sanitized bounded compile diagnostics. No hidden streams, case IDs, inputs, expectations, per-case metrics, references, private notes, prompts or raw model output in student pages, APIs, downloads, errors, logs or mail. Check feedback and all rendered fields for disclosure, fail closed if unsafe. Suppress private content even after release. Test all surfaces under QA-03.

## Mail matrix

Proposed subjects and minimum bodies for MAIL-01 and QA-07. Use asynchronous retries and delivery logs as in architecture. No source, case data, grades or passwords in mail.

| Event | Recipient | Subject | Body |
|---|---|---|---|
| Invitation | Invited account | Join CodeVerdict | Expiring activation link |
| Registration | New student | Welcome to CodeVerdict | Sign-in guidance |
| Verification request | Account email | Verify your email | Single-use link and expiry |
| Reset request | Account email | Reset your password | Single-use link, expiry and ignore guidance |
| Assignment | Assigned student | Test assigned | Title, window and test link |
| Submission persisted | Submitter | Submission received | Receipt ID and time |
| Results released | Each eligible participant | Results available | Test title and authenticated results link |

Assignment mail selects the source’s assignment-or-reminder option. Agree templates, authorization scope and [remaining details](architecture.md#remaining-conditions) before implementation. Optional hints and integrity events have no agreed API.

### Assignment 2 implementation handoff · STU-01 SUB-01/02

Student routes above are wired behind publication. Publication requires the synthetic academic stack. Use problem bank UUID as problemId. GET /tests returns a page. Join returns membership true. Start is repeatable within the window. GET /tests/{id} requires start and returns active clock, aiNotice, allowedLanguages and problems [{id,cap}]. Solve returns starters keyed by language and examples [{input,expected}]. Draft GET defaults to {source:null,revision:0,savedAt:null}. PUT accepts UTF-8 up to 65536 bytes and requires current revision. History and detail return id, problemId, submittedAt, language, status and verdict. Finished academic detail can add execution as described below. No grade in polling. Regular integration blocks execution after admission checks.

Teacher owner only. GET /teacher/tests/{id}/submissions returns paged id, student, bank, submitted_at, score, job {state,verdict} and grades (latest revision and score). GET /teacher/submissions/{id} adds source, choice.language.code and grade history. PATCH suffix /grade takes version (initial 0), reason and score and/or feedback. POST suffix /rejudge validates targetVersion and reason and requires academic mode. POST /teacher/tests/{id}/release accepts {version,results:true} after closure and completed grading, returns releasedAt and queues private links for active starters. GET /tests/{id}/results returns own problems [{problemId,maximum,score,feedback}] and total. No standings or AI text. These are implementation contracts pending integration review.

### Assignment 2 route inventory

This inventory reflects registrations in `origin/main` plus the isolated backend changes described here; no frontend acceptance is implied. Paths are relative to `/api/v1`. Follow [auth](auth-integration.md) for same-origin HTTPS, cookie bootstrap and CSRF and [staff examples](staff-integration.md) for bodies, uploads, revisions and pagination. Include Origin, cookies and the latest X-CSRF-Token on all writes including PUT. Render provider text as untrusted text.

| Scope | Registered methods and paths | Availability |
|---|---|---|
| Public and account | GET /health, GET /me, DELETE /sessions/current, POST /sessions, /admin/sessions, /registrations, /verifications, /verifications/confirm, /password-resets, /password-resets/confirm, /invitations/accept | GET /me issues a CSRF header even on unauthenticated bootstrap. Admin login is separate |
| Admin | GET /admin/users, /admin/users/:id, /admin/settings, /admin/dashboard, /admin/mail, /admin/audit, /admin/judging, /admin/tests, /admin/submissions. POST /admin/users, /admin/users/:id/invitations, /admin/students/import. PATCH /admin/users/:id, /admin/settings | Test inventory filters by owner and lifecycle state. Submission inventory filters by owner, execution state and verdict and returns metadata only (no source). Judging reports queue counts and worker and runner status. Deactivation uses active=false. DELETE /admin/users/:id and POST /admin/users/:id/restore follow provisional Q12 below |
| Admin bank | GET /admin/problems, /admin/problems/:id, /admin/problems/:id/cases | Read only |
| Teacher bank | GET /problems, /problems/:id, /problems/:id/cases, /problems/:id/references/:referenceId/verification, /teacher/published-problems. POST /problems, /problems/:id/archive, /problems/:id/references, /problems/:id/verify, /problems/:id/cases, /problems/:id/cases/import. PATCH or DELETE /problems/:id/cases/:caseId. PATCH /problems/:id | Owner-scoped; verification status is for the current version and is read-only |
| Teacher inputs | POST /problems/:id/ai-inputs, GET /problems/:id/ai-inputs/:job, PATCH /problems/:id/ai-inputs/:proposal | New provisional extension below |
| Teacher exams | GET /teacher/tests, /teacher/tests/:id, /teacher/tests/:id/drafts, /teacher/tests/:id/standings, /teacher/tests/:id/analytics. POST /teacher/tests, /teacher/tests/:id/assignments. PATCH /teacher/tests/:id | Owner scoped and paged where applicable. Status and independent results/standings release state come from the server. Problem pins require verified publications |
| Teacher review | GET /teacher/tests/:id/submissions, /teacher/submissions/:id. PATCH /teacher/submissions/:id/grade. POST /teacher/tests/:id/release | Owner only. Requires real submissions for grades and a closed published exam for release; results and standings release independently |
| Student | GET /runs/:id, /tests, /tests/:id, /tests/:id/problems/:problemId, /tests/:id/results, /tests/:id/submissions, /submissions/:id. POST /tests/join, /tests/:id/start. GET or PUT /tests/:id/drafts/:problemId/:language | Listings can be empty. Participation requires publication. Draft PUT schedules expiry and records the last saved language. No browser expiry POST |
| Execution gates | POST /problems/:id/verify, /problems/:id/publish, /teacher/tests/:id/publish, /teacher/submissions/:id/rejudge, /runs, /submissions | Regular integration blocks these with 409 or 503 after admission checks. See the academic exercise for enabled behavior |

Implementation review for the added Admin inventory and Teacher draft, status, standings, release and analytics routes is source-level and focused-test verified. Applying the new standings-release migration to a database remains pending. PR #6's current Teacher test parser accepts only `draft` while the backend lifecycle response also returns `published` and `resultsReleased`; frontend contract alignment is pending integration review.

AI-01–05. Owner posts `{"version":6}` against a current draft with a reference and enabled AI. A 202 response contains a job id. Poll the job for `{version,state,inputs:[{id,input,decision}]}`. Stop on proposed, unavailable or disabled. PATCH the individual input ID with `{"choice":"hidden"}`, public or reject. A decision is single-use. Refresh on 409. In academic mode the final decision triggers processing of accepted inputs. Reverify the new revision before publication. No external provider is enabled locally.

Teacher submission detail adds nullable `ai` with state, score in percent and review. An assessed result includes disagreement and result containing assessment, score, reasoning, issues, time, space, quality and confidence. Use the existing versioned grade action for teacher authority. Never copy raw audit data or this object into a student view. Release waits for unfinished expiry, assessment and grading. Results mail contains only the sign-in protected link.

### Kinza's backend update

Use a separate backend checkout with the [prerequisites](../README.md#assignment-2-local-integration). The 37-relation schema ends at `202612160003_background`. Apply `202612170001_activation` to create the checked `app.verified_publication` view and its runtime grant, the Run payload columns and the assessment publication update grant. The provisioner audits both schema versions. API startup requires the 38-relation schema.

The current checkpoint also includes migration `202612180001_rejudge_versions`, which adds version-scoped replay uniqueness while preserving existing submission, replay and grade rows. Run the normal migration command below before restarting API and runner; do not delete the project volume or manually edit migration history. `publishedVersionId` on Teacher submission detail is the assessment's pinned version and can be sent as `targetVersion` to POST `/teacher/submissions/{id}/rejudge` or POST `/teacher/tests/{id}/problems/{problemId}/rejudge`.

If the existing checkout uses `integration.mjs`, keep its private files and project volume. Run these commands from the updated backend checkout, stopping on errors.

~~~bash
node backend/scripts/integration.mjs stop
(cd backend && npm run db:generate)
node backend/scripts/integration.mjs migrate
node backend/scripts/integration.mjs start
curl -fsS http://127.0.0.1:3000/api/v1/health
~~~

If the existing project was created with the [container delivery overlay](../README.md#fresh-container-delivery-preview--ops-0102-data-01), use its existing `cv_delivery` function with the original project name and env file.

~~~bash
cv_delivery stop gateway api background
cv_delivery build api migrate
cv_delivery up -d --wait db
cv_delivery run --rm -T db-provision </dev/null
cv_delivery run --rm -T migrate </dev/null
cv_delivery run --rm -T db-provision </dev/null
cv_delivery up -d --wait
curl -fsS http://127.0.0.1:3100/api/v1/health
~~~

The successful `migrate` job output should report all migrations applied or no pending migrations, including `202612180001_rejudge_versions`. Keep the existing project and environment file; do not remove volumes.

If Prisma reports the activation migration already applied and startup still fails, preserve the project for schema and migration-history inspection.

Use the README init/setup sequence for a fresh private integration project. For a disposable execution-enabled database and launcher, run `CV_SMOKE_ONLY=yes bash infra/assignment2.sh`. The normal private integration launcher keeps the execution gate closed. Use https://localhost:5173 and the corresponding API proxy port. Mailpit listens on 8025 for the private launcher and 8125 for the container preview.

**Coordination requested from Kinza.** Use the single backend/src/db/demo.ts plan and actual API UUIDs. No frontend copy of reference sources, hidden candidates or credentials. Review the AI extension, expiry language behavior and demo labels together before treating them as agreed.

#### Recovery behavior for Kinza · SUB-02, AI-04/05, MAIL-01

Use the migration sequence above and run the health check after startup. The health endpoint reports API availability.

Keep the saved draft revision when the timer expires. Do not submit from the browser after cutoff. The scheduler retries transient admission failures internally. Pending history can remain empty while a schedule waits. Keep release disabled on HTTP 409 GRADING_PENDING and let the owner refresh. An unavailable AI assessment carries the execution percentage and review flag. A missing assessment is nullable and does not imply a zero. The result email links to the frontend path /tests/:id/results. Fetch the protected Student endpoint after sign-in. Never render a grade from URL parameters or email text.

#### Static integration check · STU-01, MAIL-01 · 16 December 2026

Backend 2894b9c and published frontend c974690 agree on GET /api/v1/tests and the Student list parser's items, nextCursor and seven summary fields. The email generated by backend/src/mail/outbox.ts links to /tests/:id/results. The published frontend/src/routes/index.tsx has /student/results and no matching per-test link. Proposed coordination with Kinza pending her latest revision — preserve the emailed URL as a protected entry point, retain the test ID through login, then fetch GET /api/v1/tests/:id/results. Check unreleased and other-user denial before accepting the browser flow. This comparison covers source only.

### AUTH-01 · provisional Q12 contract, 17 December

Admin DELETE /admin/users/:id with JSON {version} returns 204. Re-fetch the user for the current version. State deletion_pending retains history, email and ownership, blocks edits and invalidates sessions and tokens. Admin POST /admin/users/:id/restore with {version} returns the account disabled. Activation requires a separate PATCH. Admin targets forbidden. Stale versions return 409. No hard purge or automatic retention deadline. Pending university and frontend review.

## Academic API exercise for Kinza • 17 December 2026

REF-01, RUN-01, SUB-01/02, GRADE-01/02, MAIL-01, JOB-01–03. Controlled backend exercise on feature/backend-foundation. The regular stack keeps execution disabled. Use WSL with Docker Desktop and the pinned images listed in runner/docker.ts and infra/queue.yaml. Run from the repository root.

```sh
docker build -f backend/Dockerfile --target tools -t codeverdict-tools:delivery .
docker build -f backend/Dockerfile --target runner -t codeverdict-runner:a2 .
CV_RECOVERY=yes bash infra/academic.sh
```

The script provisions fresh temporary data, invokes Express through Supertest, runs the dedicated Compose runner and tears down the fixture. The separate `CV_SMOKE_ONLY=yes bash infra/assignment2.sh` command checks the HTTPS deployment. See backend/scripts/journey.mjs for request examples. All paths below are relative to /api/v1. Send the authenticated cookie, Origin and matching CSRF header and cookie for writes.

| Role | Request | Behavior in the exercise |
| --- | --- | --- |
| Admin | POST /admin/users | Send role, name, email and invite true. Accept the Mailpit invitation through POST /invitations/accept, then POST /sessions. |
| Teacher | POST /problems, POST /problems/{id}/cases and /references | Carry the returned integer version forward on each edit. Include language and source for the reference. |
| Teacher | POST /problems/{id}/verify; GET /problems/{id}/references/{referenceId}/verification | POST once with version and referenceId to request verification, then poll GET /api/v1/problems/{id}/references/{referenceId}/verification for id, state and verdict. GET is read-only. Publication requires succeeded and Accepted. |
| Teacher | POST /problems/{id}/publish | Send version and coverageConfirmed true. Use the returned UUID versionId in problemVersionIds and as a key in submissionCaps. |
| Teacher | POST /teacher/tests and /teacher/tests/{id}/publish | Send the draft version to publish. Save the new version for release. |
| Student | POST /tests/join and /tests/{id}/start | Send accessCode and optional password, then an empty object. |
| Student | POST /runs or /submissions | Send testId, problemId (bank UUID), language and source. Runs allow customInput. Supply Idempotency-Key for submissions. Poll GET /runs/{id} or /submissions/{id} until finished. Only runs return actual output. |
| Teacher | GET /teacher/submissions/{id} and POST /teacher/submissions/{id}/rejudge | Send reason and a published targetVersion for the same problem. One independent replay per submission and target revision. Read rejudge.verdict on the detail route. The original score remains intact. |
| Teacher | PATCH /teacher/submissions/{id}/grade | Send version starting at zero, score and reason. |
| Teacher | POST /teacher/tests/{id}/release | Send version and results true after close and grading. |
| Student | GET /tests/{id}/results | Released problem scores, feedback and total. The Mailpit message links to results. |

### Reviewed case generation and mock grading

AI-01–05. The disposable demo uses the deterministic local provider `mock-pairs-v1`. Mock results are labeled `mock: true`. Its input suggestions assume two integer operands. Use it with the synthetic integer-pair exercises only. No provider endpoint or API key is required.

1. Enable AI from Admin settings. Verify the current reference and wait for Accepted.
2. POST `/problems/{id}/ai-inputs` with the current integer version. Poll GET `/problems/{id}/ai-inputs/{job}`. Proposals contain inputs only.
3. PATCH `/problems/{id}/ai-inputs/{proposal}` with choice public, hidden or reject. Decide each candidate individually. The runner processes the reviewed batch after the final decision.
4. GET `/problems/{id}` for the new revision and reference ID. A batch with only rejections leaves the draft unchanged. Expected values come from the verified reference. The new revision must pass all cases again. Existing assessments retain their original pin.
5. Teacher submission detail carries the structured assessment and review flag. In the absence of a usable assessment, execution-only grading and review apply when AI is enabled with nonzero weight.

Frontend integration dependency at a4130e4. StudentSolvePage disables both execution buttons. Connect the actions to the receipt and polling endpoints above. GET /submissions/{id} adds an execution summary with total, passed, skipped and generic hidden failure verdicts. Use an allowlist when parsing it. Keep grade display behind the results endpoint.

### Admin judging and Teacher operations · ADM-01, REL-01, EDU-02

All paths are relative to `/api/v1`. Apply `202612180001_rejudge_versions` using the existing migration step before restarting API and runner. The migration retains existing submissions, replay jobs and grades.

| Route | Response |
| --- | --- |
| GET /health | `{status,database,queue,runner}`. Database is `up\|down`. Queue and runner are `up\|down\|disabled`. Overall status is `ok\|degraded\|unavailable`. Returns 503 for an unavailable database, otherwise 200 so an execution outage does not disable ordinary API access. |
| GET /admin/judging | 200 `{status,queue,workers,runner}`. Admin only. Queue is `{status,queued,running,failed,succeeded,submissions:{queued,running,failed,succeeded}}`. Workers is `{expected,ready}` in academic mode. Runner is `{status,checkedAt}`, with `checkedAt` ISO time or null. Overall status is `ok\|degraded\|disabled\|unavailable`. Workers are null when disabled. All three detail fields are null when the database is unavailable. Admin dashboard's `judging` field uses the same status. |
| GET /teacher/tests/{id}/results.csv | 200 UTF-8 CSV attachment. Columns `student_id,email,problem_id,problem_title,score,maximum,feedback,total`. One row per started student/problem. Uses the same grade selection, penalty and overrides as Student results. Owner only, published and closed with grading complete. 404 for other owners; 409 if unclosed or grading pending. Release is independent. |
| POST /teacher/tests/{id}/problems/{problemId}/rejudge | Body `{targetVersion,reason}`. The IDs are the assessment, bank problem and published revision. 202 `{testId,problemId,targetVersion,queued}`, where `queued` counts newly inserted jobs. Only successful original submissions in this assessment problem are selected. Earlier and corrected published revisions of the same owned problem are accepted. 404 for a mismatched scope or released assessment; 503 when execution is disabled. |
| GET /teacher/tests/{id}/problems/{problemId}/rejudge?targetVersion={uuid} | 200 `{testId,problemId,targetVersion,counts:{pending,leased,retry,succeeded,exhausted}}`. Owner only. A target with no matching jobs has zero counts. |

The single-submission rejudge accepts the same verified revision rule and keeps its 202 `{id,kind}` receipt. It shares the one-job-per-submission-and-target constraint with batch rejudge. Teacher submission detail includes `rejudge.version` for its highest replayed revision. Replays retain the original verdict, grade and overrides. Teachers can apply a grade override after review. The audit records enqueue actions. Reason text is validated on request and stays out of the audit payload.

For frontend rejudge selection, `GET /teacher/submissions/{id}` includes `publishedVersionId` (UUID string), equal to the immutable problem version pinned when that submission's assessment was published. Example response fragment: `{"id":"<submission-uuid>","publishedVersionId":"<pinned-problem-version-uuid>","rejudge":null}`. Use that value directly as `targetVersion` in `POST /teacher/submissions/{id}/rejudge` or `POST /teacher/tests/{id}/problems/{problemId}/rejudge`, with the required `reason`. This is the original assessment pin; a Teacher may still select a later verified published revision of the same owned problem. Existing ownership checks and server-side publication/scope validation remain authoritative. The response does not include a nested task/pin object.

The API reads the queue and recent worker heartbeat through internal Redis. Runner health checks Docker from the dedicated runner. Admin diagnostics exclude Docker details, job inputs and credentials.
