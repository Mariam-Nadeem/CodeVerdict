# Assignment 2 backend handoff for Kinza

For Assignment 2 use the [isolated backend commands](../README.md#assignment-2-local-integration) and [HTTPS proxy and smoke test](auth-integration.md#local-https-for-assignment-2). Sign in through /api/v1/admin/sessions with your own local seeded Admin to invite a Teacher. Use synthetic addresses and the loopback catcher only. Send credentials and the latest CSRF header on PATCH and multipart POST as well.

These are provisional backend choices for joint review against the [draft contract](api-contract.md), decisions 9–24 and 70–82. No shared approvals have changed. Use [authentication bootstrap](auth-integration.md) and the same HTTPS origin under `/api/v1`. Send cookies, Origin and X-CSRF-Token on POST, PATCH and DELETE. Handle 409 by reloading the current record. List queries use optional `limit` (default 25, maximum 100) and `cursor` from the previous `nextCursor`. Discard cached staff data at logout. Treat text and Markdown as untrusted, sanitize before rendering and keep staff data out of student state, analytics and logs.

## Teacher settings

GET `/teacher/settings` returns the latest platform limits and language/AI switches to an authenticated Teacher. The response intentionally omits email configuration and every other Admin-only setting.

```json
{
  "enabledLanguages": ["python", "cpp", "javascript"],
  "maxTimeMs": 4000,
  "maxMemoryMiB": 256,
  "aiEnabled": true
}
```

## Published problems for Teacher tests

GET `/teacher/published-problems` returns eligible published problem versions for the signed-in Teacher. `versionId` is the UUID to place in `problemVersionIds` on POST or PATCH `/teacher/tests`; `problemId` is included for UI grouping. The list is paginated with the standard `limit` and `cursor` parameters. It excludes unconfirmed publications, archived problems, other Teachers’ versions, and versions above the current platform time or memory ceilings. Cases and private problem content are not returned. The selected test languages and starter compatibility are checked when the test is saved.

```json
{
  "items": [
    {
      "versionId": "10000000-0000-4000-8000-000000000001",
      "problemId": "20000000-0000-4000-8000-000000000002",
      "title": "Add two numbers",
      "difficulty": "easy"
    }
  ],
  "nextCursor": null
}
```

## Admin

- GET `/admin/users` supports `role`, `state` and `search` across names and emails. GET `/admin/users/{id}` returns id, role, state, version, name and email. Admin targets are excluded.
- POST `/admin/users` takes name, email, role (Teacher or Student) and boolean invite. The response includes id, state, version and an optional queued mail job. An invited account cannot sign in until acceptance. POST `/admin/users/{id}/invitations` with {} replaces the invitation and returns 202 with id and status.
- PATCH `/admin/users/{id}` takes version and one or more of name, email, role and active. Edits invalidate sessions and outstanding links. Address changes clear verification and password. Send a new invitation after an address change. Reactivation restores the appropriate verified, pending or invited state. Existing problem owners cannot change role. Use active=false for deactivation. There is no deletion action while Q12 is open.
- POST `/admin/students/import` with multipart field `file` or raw text/csv. Use UTF-8, header `name,email`, at most 100 Students and 128 KiB of CSV. The whole batch creates accounts and invitations or rolls back. Trimmed lowercase duplicates conflict, including existing accounts. Success returns created. Validation may include error.rows with record numbers starting at 2. Malformed files receive a generic code.
- GET or PATCH `/admin/settings`. PATCH requires version. Editable fields are enabledLanguages (nonempty subset of python, cpp, javascript), maxTimeMs (1–60000), maxMemoryMiB (1–4096), aiEnabled and emailOptions (optional welcome boolean, defaults on). These ceilings are provisional. Required mail cannot be switched off. AI configuration has no running judge.
- GET `/admin/dashboard` is a proposed addition with account and mail groups, problem count, settings and judging availability. GET `/admin/judging` returns unavailable with null queue, workers and runner. GET `/admin/audit` filters by event, GET `/admin/mail` by status. Both support from/to timestamps. GET `/admin/problems` and its detail and cases paths offer read-only oversight. Tests and submissions remain unavailable.

## Account links

Proposed browser paths are `/invite`, `/verify` and `/reset`. Read the token from the URL fragment, immediately remove the fragment with history replacement and submit only on explicit action to the matching [confirmation endpoint](auth-integration.md). Never forward the fragment to analytics. Mailpit is for synthetic development accounts only. Delivery is asynchronous. A queued response does not confirm receipt.

## Teacher bank

Use GET and POST `/problems`, GET and PATCH `/problems/{id}` and POST `/problems/{id}/archive`. Filter by search, tag, difficulty or state (draft or archived). Admin listing also accepts owner. Each edit creates a new complete draft, including new case and reference IDs. Refresh after every change. Send the current integer version on mutations of an existing bank. Bulk import and case deletion accept a decimal version in the If-Match header. Never resend stale IDs.

Example draft when all three languages are enabled

```json
{
  "title": "Double",
  "statementMarkdown": "Print twice the number.",
  "inputFormat": "One integer",
  "outputFormat": "One integer",
  "constraints": "0 to 100",
  "difficulty": "easy",
  "tags": ["arithmetic"],
  "timeMs": 1000,
  "memoryMiB": 64,
  "marks": 10,
  "starters": {"python": "# start", "cpp": "// start", "javascript": "// start"},
  "comparison": {"mode": "trimTrailing"}
}
```

Provide starters for exactly the enabled languages. Optional markingNotes are private. countPublic and stopOnFailure default false. executionPercent and aiPercent default to 100 and 0 and must total 100. Exact mode is `exact`. Default `trimTrailing` normalizes CRLF and trims each line end while retaining the final newline distinction. `tokens` compares whitespace-separated strings. `float` requires finite decimal tokens and absTol and relTol between zero and one, at least one positive. Allowed error is the larger of absTol and relTol times the absolute expected value.

Under `/problems/{id}` use the following routes.

- GET or POST `/cases`, PATCH or DELETE `/cases/{caseId}`. Supply visibility (public or hidden), input, expected and nonnegative weight. Optional hidden booleans edge and maxSize record coverage. Visibility cannot change in place. Each input and expectation is limited to 65,536 UTF-16 code units.
- POST `/cases/import` accepts an application/json array, text/csv with header `visibility,input,expected,weight` optionally followed by `,edge,maxSize` (true/false), or application/zip containing exactly one regular root file named cases.json or cases.csv. Multipart field `file` may carry these MIME types. Limits are 1 MiB request and decompressed manifest, 100 imported cases, 200 per draft and 2 MiB serialized draft. Import is atomic.
- POST `/references` with language, source and version stores one reference per draft and returns id, version and verification unavailable. No job is created. POST `/verify` with referenceId and version explicitly requests verification and returns the persisted job summary. Use GET `/references/{referenceId}/verification` to read status; it never enqueues a job.
- GET `/problems/{id}/references/{referenceId}/verification` is Teacher-only and returns status only when the reference belongs to the current version of the owned problem. A reference from an older version, a different problem, or another Teacher returns 404. No reference source, hidden input or expected output is returned. Example before requesting verification: `{"referenceId":"10000000-0000-4000-8000-000000000001","version":4,"id":null,"state":"notRequested","verdict":null}`. After a completed job: `{"referenceId":"10000000-0000-4000-8000-000000000001","version":4,"id":"20000000-0000-4000-8000-000000000002","state":"succeeded","verdict":"Accepted"}`. Kinza should call POST once on the explicit Verify action, then poll this GET; do not poll with POST.
- POST `/publish` with version and coverageConfirmed checks two public cases, eight hidden cases, edge and maximum coverage, positive scoring weight and reference presence. Even a complete draft receives 409 VERIFICATION_REQUIRED. Keep publication disabled until verified execution exists.

If a settings change disables a draft's reference language, update the problem with compatible starters and limits. That edit leaves the old reference in history and clears it from the new draft. Supply a replacement in an enabled language.

### Teacher assessment drafts

Provisional backend details for Kinza under `/api/v1/teacher/tests`. Use the staff cookie, CSRF and pagination rules above. Shared review remains open.

- GET collection returns id, title, version, status, opensAt and closesAt. GET /{id} includes configuration, assignedStudentIds, passwordRequired, per-version weights, resultsReleased and standingsReleased. Treat accessCode as private. Never persist it in logs or analytics.
- POST collection returns 201 with id and version. Example for an incomplete draft

```json
{
  "title": "Practice",
  "opensAt": "2027-01-10T09:00:00Z",
  "closesAt": "2027-01-10T11:00:00Z",
  "durationSeconds": 3600,
  "allowedLanguages": ["python"],
  "problemVersionIds": [],
  "submissionCaps": {},
  "scoring": "partial",
  "selection": "best",
  "joinMode": "assigned",
  "assignedStudentIds": [],
  "standingsEnabled": false,
  "allowAiFeedback": false
}
```

- PATCH /{id} sends version and changed fields. Arrays replace previous values. UTC times accept whole seconds or three fractional digits with Z. Use enabled python, cpp or javascript. Supply a positive integer cap keyed by each published version UUID (up to 100). Execution and AI weights are read-only here. Alternatives include allOrNothing, last, and optional nonnegative wrongPenalty with up to six decimal places.
- code and both require a unique case-sensitive accessCode of 6–64 ASCII letters, digits, underscores or hyphens. Optional password is write-only, 15–128 characters. Omit to preserve or send null to clear. Send accessCode null for assigned. Clear assignedStudentIds for code-only.
- POST /{id}/assignments with studentIds adds active verified Students, up to 500 total. Returns version, new assignmentIds and mailIntents. PATCH assignedStudentIds to withdraw. Queued mail waits for publication. The proposed link is /tests/{id}. A missing mail key yields 503. Handle 422 validation, 404 inaccessible records and 409 conflicts.
- Keep publication disabled. Proposed POST /{id}/publish with version returns 409 PUBLICATION_REQUIRED for an empty draft. Problem publication still requires real verification. Reference-job status can be read through GET `/problems/{id}/references/{referenceId}/verification`; regular integration may still report execution unavailable. Keep Student join, start, run and submit disabled.

### 2026-12-16 execution status

No new HTTP routes or permission changes. Keep problem and assessment publication disabled. Reference jobs have a backend processor under mock tests only. A completed job alone cannot authorize publication. The dedicated runner, version checks at publication and end-to-end verification remain pending.

### 17 December · Kinza handoff

Decision 37 enables publication and execution only in the disposable synthetic demo. Use the [in-place upgrade](api-contract.md#kinzas-backend-update) for existing private integration data and the [academic API exercise](api-contract.md#academic-api-exercise-for-kinza--17-december-2026) for execution routes. SUB-02 provisional policy retains the latest saved language, defers behind active jobs and respects the cap without reservation. No saved draft means no automatic submission. Q2–Q4 remain open. Q12 proposal is reversible soft deletion with retained history and reserved email. Keep the UI disabled pending coordination of the provisional DELETE and restore contract in api-contract.md. Coordinate any route changes before integration.
