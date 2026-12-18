# CodeVerdict database design for review

Phase 2 proposal at `72783de` · [Modular ERD](erd.md) · [Requirements](requirements.md) · [Decision register](decision-register.md)

The local university PBL §§2–5 governs functionality. The restored backend includes PostgreSQL configuration and a Prisma connection probe. The identity milestone below identifies the implemented subset. Remaining tables and enforcement mechanisms are proposals.

- **Mariam approved design directions only** for decisions 2–5, 8, 10, 37–39, 43, 45, 61, 66, 68–69 and 82–88. PostgreSQL owns durable truth, Prisma is the planned ORM, Redis/BullMQ transport IDs. Preserve isolated execution, Argon2id, progressive throttling, durable jobs and mail, restricted AI audits, mock tests and conditional operations/CI plans. Decision 69 remains conditional on privacy and university guidance.
- **All 73 shared decisions have conditional joint design approval** through [Kinza’s eight group responses](joint-review.md). Together with Mariam’s 22 decisions, all 95 retain their register conditions. [Q1–Q12](university-clarifications.md) remain pending. Read the proposed checks below subject to the decision table at the end.
- The [architecture](architecture.md) assigns the API transactional admission, workers orchestration and the private runner execution. Only PostgreSQL determines whether an action committed, an attempt counts, a judgment is effective or a result is visible.

## Reading the dictionary

Every table has `id uuid` primary key and `created_at timestamptz` from the database. Column names without a type are bounded text, including codes constrained to the stated vocabulary. Suffix `?` means nullable. `field→table` is a UUID FK to that table's id, RESTRICT on deletion. U denotes unique, I a B-tree index. Index referencing columns unless covered by a leading key. Add id to nonunique time orderings for stable cursor pagination. Client-editable resources use `rev int` starting at one and incremented on successful compare-and-swap. For mutable state machines without rev use conditional state transitions under lock or lease fencing. A version ID identifies content independently of rev.

Short types are t (timestamptz), i (integer), b (boolean), n (exact numeric), x (bytea), j (jsonb). Require finite nonnegative numeric values, positive limits, ordinals and durations, nonnegative counters and bounded sizes. Validate scales, text encodings, arrays and strict versioned JSON shapes before writes. Preserve empty input/output and whitespace. Allow signed process exit status. Use checks for local invariants and composite FKs for parent consistency, adding matching parent unique keys. For indirect paths use deferred constraint triggers or locked service transactions as specified below. Avoid cascading deletion of academic evidence.

## Identity, settings and oversight

AUTH-01, AUTH-02, STU-01, ADM-01, SEC-04, SEC-05, REL-01, JOB-01, SEC-02

| Table | Columns beyond common fields | Keys and rules |
|---|---|---|
| account | role, state, rev i, verified_at t?, revoked_at t? | I(role,state). Exactly Admin, Teacher or Student. Invited, pending, active, disabled or deletion pending |
| identity | user→account, email, email_key, name?, password_hash? | U(user), U(email_key) normalized for lookup. Require hash for password login |
| session | user→account, digest x, expires t, revoked t?, account_rev i | U(digest), I(user,expires). Random bearer, active account and matching revision required |
| token | user→account, purpose, digest x, account_rev i, expires t, consumed t?, invalidated t? | U(digest), I(user,purpose,expires). Invite, verify or reset. Expiry after issue |
| throttle | scope, subject_mac x, window_start t, hits i, blocked_until t? | U(scope,subject_mac). Keyed pseudonyms for login, recovery, join and submission limits |
| language | code, label | U(code). Proposed Python, C++ and JavaScript |
| settings | rev i, editor→account, max_time_ms i, max_memory_mib i, ai_enabled b, email_options j, runs_per_min i, pool_limits j | U(rev). Append revisions under lock, highest committed current. Allowlisted non-secret mail options and positive concurrency per pool |
| profile | policy→settings, lang→language, enabled b, image_digest, cpu_ms i, wall_ms i, compile_ms i, memory_mib i, output_bytes i, processes i, scratch_mib i | U(policy,lang). Immutable with settings, enforce hard runner ceilings too |
| audit_event | actor→account?, action, target_kind, target_id uuid?, request_id uuid, outcome, detail j | I(action,created_at), I(actor,created_at), I(target_kind,target_id). Append-only, allowlisted changes and reason codes. System/anonymous actor allowed. Target is a historical locator without FK |
| heartbeat | service, instance, pool, seen_at t, health, capacity i | U(service,instance,pool), I(seen_at). Worker and runner observations expire by age |

A role column avoids assigning multiple roles. Judge means Teacher. Protect Admin accounts from ordinary account management. Check role on creation of ownership, grants, assignment and participation and again on access. Block incompatible role changes pending reassignment review. Validate CSV as a whole and commit accounts, invitations, mail intents and audit together. Log login outcomes, account/settings changes, grants, rejudges, overrides and releases without credentials. Keep failure counters even on denied requests.

## Problem bank and immutable content

EDU-01, PROB-01, CMP-01, REF-01, SEC-01, AI-03, UI-01

| Table | Columns beyond common fields | Keys and rules |
|---|---|---|
| problem | owner→account, rev i, archived_at t? | I(owner,archived_at). Stable bank identity. Archive prevents new use and preserves pins |
| problem_version | bank→problem, number i, title, statement_md, input_format, output_format, constraints_text, difficulty, tags text[], time_ms i, memory_mib i, marks n, comparison, abs_tol n?, rel_tol n?, count_public b, stop_on_failure b, execution_pct n, ai_pct n, fingerprint x | U(bank,number). Positive marks, percentages sum to 100. Exact, trimTrailing (default), tokens or float. Tolerances only for float |
| starter | version→problem_version, lang→language, source | U(version,lang) |
| reference_solution | version→problem_version, lang→language, source | U(version). Draft can lack a reference |
| marking_note | version→problem_version, body | U(version). Private marking instructions |
| test_case | version→problem_version, ordinal i, visibility, weight n, edge b, max_size b, origin→candidate? | U(version,ordinal), I(version,visibility). Public or hidden. Generated origin must be approved |
| example_data | item→test_case, stdin, expected | U(item). Public only |
| hidden_data | item→test_case, sealed_input x, sealed_expected x, key_ref | U(item). Hidden only |
| publication | version→problem_version, check_job→execution, teacher→account, coverage_confirmed b | U(version), U(check_job). Append once on successful full verification |

Proposal for decisions 18–24 and 67: each authoring save creates a complete immutable draft snapshot under the bank lock. Latest number is the working head. Publication presence marks a published version. Copy children with fresh IDs, preserving provenance. Display older pins by ID. Reject changes to frozen rows and later child insertion via restricted write routines and a seal at transaction end (non-null fingerprint set on finalization). Hash canonical content including reference, ordered cases, visibility, limits and comparator. Never expose fingerprints. Storage cost of copying large cases needs measurement. Require exactly one matching payload per case at commit, including imports. Never relabel hidden content public by moving its pointer.

Lock bank and current settings at publication. Require matching rev, latest sealed version, authorized Teacher, enabled profiles and starters, valid comparison, positive eligible scoring denominator, ≥2 public and ≥8 hidden cases including edge and maximum sizes, and confirmation of coverage. Require a successful verification execution for the same version, reference, fingerprint and current limits/profile with every case passed and none skipped. A preliminary run may support suggestions. Any edit requires a new full check before publishing. Validate bounded JSON/CSV atomically. ZIP remains pending.

## Tests and participation

EDU-01, EDU-02, STU-01, UI-01, SUB-02, GRADE-01, GRADE-02

| Table | Columns beyond common fields | Keys and rules |
|---|---|---|
| exam | owner→account, rev i, title, opens t, closes t, duration_s i, join_mode, scoring, selection, wrong_penalty n?, standings_enabled b, allow_ai_feedback b, frozen_at t? | I(owner,opens), I(opens,closes). opens < closes. Assigned/code/both, partial/allOrNothing, best/last |
| access_code | exam→exam, lookup_mac x, sealed_code x, password_hash?, revoked t? | U(lookup_mac) and U(exam) among live rows. Optional hashed password |
| staff_grant | teacher→account, exam→exam?, bank→problem?, permission | Exactly one resource. U(teacher,resource,permission) per populated type. Q1 |
| exam_language | exam→exam, lang→language | U(exam,lang) |
| exam_problem | exam→exam, bank→problem, pin→publication, position i, cap i | U(exam,bank), U(exam,position). Pin belongs to bank, cap positive |
| assignment | exam→exam, student→account, teacher→account, withdrawn t? | U(exam,student) while live, I(student,exam) |
| participant | exam→exam, student→account, assignment→assignment?, code→access_code?, joined_at t, started_at t?, deadline t?, alias? | U(exam,student), U(exam,alias), I(student,exam), I(deadline) for started rows. Record at least one eligibility path |
| workspace | member→participant, item→exam_problem, active_lang→language?, rev i | U(member,item). Same exam, allowed active language |
| draft | space→workspace, lang→language, rev i, source, saved_at t | U(space,lang,rev), I(space,saved_at). Append revisions. Latest per language restores editor |
| expiry | space→workspace, cutoff t, selected→draft?, active_lang→language?, state, policy_version, task→job | U(space), I(state,cutoff). Preserve even empty/deferred outcomes |
| submission | space→workspace, lang→language, source, source_mac x, ordinal i, submitted_at t, automatic→expiry?, saved→draft?, state, charged b, rev i | U(space,ordinal), U(automatic), I(space,submitted_at), I(space,lang,source_mac). Partial U(space) while active |
| run_request | space→workspace, lang→language, source, custom_input?, requested_at t | I(space,requested_at). Public/custom only, outside attempt quota |

Validate eligibility links against the same exam and student. Keep assignments visible before participation. Require a live code for code-enabled entry, verify optional password and return uniform denials. Restrict code recovery to authorized distribution. At setup require at least one published pin and a nonempty allowed language set covered by starters and enabled profiles for every pin. Proposed freeze of timing, pins, caps, language and grading terms by first start protects historical context. Serialize edits with starts. Keep release permissions separate. Recheck safety limits at execution and hold incompatible jobs for staff without penalizing students.

## Work, execution and recovery evidence

JOB-01, JOB-02, JOB-03, ADM-01, RUN-01, SUB-01, SUB-02, REF-01, EDU-02, PERF-01, QA-11, QA-12

| Table | Columns beyond common fields | Keys and rules |
|---|---|---|
| job | kind, logical_key, state, available_at t, fence bigint, lease_until t?, worker?, max_tries i, finished_at t?, fault_code? | U(kind,logical_key), I(state,available_at), I(state,lease_until). Pending, leased, retry, succeeded or exhausted |
| dispatch | task→job, generation i, due t, sent t? | U(task,generation), I(due) where unsent. Transactional outbox |
| job_try | task→job, fence bigint, worker, claimed t, ended t?, outcome?, fault_code? | U(task,fence), I(worker,claimed). One record per lease |
| request_key | caller→account, operation, key_mac x, payload_mac x, task→job, resource_id uuid?, expires t | U(caller,operation,key_mac). Opaque response locator, resolve through authorized job |
| rejudge | task→job, teacher→account, target→publication, single→submission?, reason, snapshot_at t | U(task). Null single denotes a bank-wide batch within authorized scope |
| execution | task→job, kind, version→problem_version, profile→profile, config j, author→account?, submission→submission?, run→run_request?, reference→reference_solution?, batch→rejudge?, candidate→candidate? | U(task), I(version,kind), U(submission) for initial judgment, U(batch,submission) for rejudges, U(run,kind) when present |
| execution_result | execution→execution, attempt→job_try, verdict?, passed i, total i, skipped i, time_ms bigint, memory_kib bigint, compile_message?, finished_at t | U(execution), U(attempt), I(verdict,finished_at). passed + skipped ≤ total |
| case_result | result→execution_result, item→test_case?, kind, state, verdict?, exit_code i?, time_ms bigint?, memory_kib bigint?, actual?, diagnostic?, expected_custom? | U(result,item), U(result,kind) for non-bank inputs. Skipped has no verdict. No hidden streams |

Enforce the following execution shapes with checks for required and forbidden links. Validate same-job attempt, version, language, profile, case membership and bank through composite keys or deferred checks. Config captures version fingerprint, actual limits, image and comparator revision without secret values. An execution row records a planned unit even before a worker starts.

| Kind | Source and scope |
|---|---|
| Submit | Original submission and its pinned version. Rejudge additionally requires batch and uses its verified target in the same bank |
| Run | Run request, original pin, public and optional custom input only |
| Verify | Teacher and reference for that version, every case regardless of early stop |
| Derive | Reference and candidate bound to the same version. Single candidate input, private output |
| Custom oracle (pending) | Run and verified reference on its version. Only custom stdin. Withhold diagnostics and source |

Use JOB-02's exact eight verdicts for judged work. A successful derivation records completion and bounded output without asserting a match. Permit nullable verdict for ungraded custom/derivation outcomes only, at both result levels. Record skipped, failed and passed case states and reconcile counts at completion. Compilation failure can skip all cases. Collect bounded streams transiently for trusted comparison. Persist actual and diagnostics only on allowed paths. Treat candidate output as private. Internal Error is a platform outcome in try history, surfaced on exhaustion, excluded from grading. A recovered task can still produce one effective result. A job has one workload kind and its corresponding domain link. For expiry the durable job key identifies the participant even before snapshots exist.

## AI assessments and candidate provenance

AI-01, AI-02, AI-03, AI-04, AI-05, GRADE-02, REF-01, REP-01, REP-02

| Table | Columns beyond common fields | Keys and rules |
|---|---|---|
| ai_request | task→job, kind, result→execution_result?, reference→reference_solution?, teacher→account?, policy→settings, prompt_version, status, reason_code? | U(task), U(result), I(status,created_at). Judge for submission result XOR suggestions for verified reference and Teacher |
| ai_audit | request→ai_request, attempt→job_try, call_no i, model, prompt_version, raw_sealed x?, key_ref?, outcome, received_at t? | U(request,call_no). Same job. Preserve encrypted bounded raw replies including rejected responses. No body on timeout |
| assessment | request→ai_request, evidence→ai_audit, assessment_class, score n, reasoning, issues j, time_complexity, space_complexity, readability, quality, confidence n | U(request), U(evidence). Validated judge output only. Proposed 0–100 score, 0–1 confidence |
| candidate | request→ai_request, ordinal i, sealed_input x, state, reviewer→account?, decided_at t?, visibility?, weight n? | U(request,ordinal), I(request,state). Suggestions only. Each approval requires successful derivation, reviewer, time, visibility and weight |

Validate complete JSON, lengths, finite ranges, issue codes and class (likely correct, partially correct, likely incorrect). Only accept evidence from the same request. Enforce one successful derivation per candidate via partial U(candidate) on derive executions, retrying the same task. Use only its reference stdout for expected output. Reject model answers, validate size and constraints and review edge coverage. Lock candidate and bank on decision. Reject stale reference or changed authoring context. To approve several siblings, permit only intervening additions from that same reviewed batch with unchanged reference, statement and limits, otherwise regenerate. Atomically append a new draft with the approved case and audit decision. Preserve origin through copies only while payload is unchanged. Require full verification again.

## Grading, review and release

SYS-01, GRADE-01, GRADE-02, EDU-02, STAT-01, STU-01, AI-02, AI-05

| Table | Columns beyond common fields | Keys and rules |
|---|---|---|
| grade | result→execution_result, assessment→assessment?, formula_version, eligible n, passed_weight n, execution_points n, ai_points n?, blended n, maximum n, combined?, basis, graded_at t | U(result), U(assessment). Submission results only. Record weights and rounding rules via frozen config and formula version |
| review_flag | grade→grade, reason, resolved_by→account?, resolved_at t?, decision? | U(grade,reason), I(reason) where unresolved. Teacher resolution leaves original flag |
| adjustment | teacher→account, space→workspace, grade→grade?, supersedes→adjustment?, points n?, reason?, feedback?, action | U(supersedes), I(space,created_at). Submission grade or workspace scope. Require reason for score change, allow feedback alone |
| score_sheet | member→participant, number i, total n, formula_version, state | U(member,number). Immutable calculation snapshot, proposed staged/current state with partial U(member) for current |
| score_line | sheet→score_sheet, space→workspace, selected→grade?, grade_change→adjustment?, problem_change→adjustment?, wrong_count i, penalty n, points n?, maximum n, combined?, feedback?, safe_ai_feedback? | U(sheet,space). Same participant and problem. Missing selection explicit |
| release | exam→exam, teacher→account, channel, number i, visible b, ai_allowed b | U(exam,channel,number). Append results or standings events. Latest per channel governs access |
| release_entry | event→release, sheet→score_sheet, member→participant, rank i?, alias? | U(event,member). Sheet belongs to member in same exam. Rank/alias for standings only |

Compute points in exact arithmetic. Reject zero eligible weight. Proposed partial points are marks × passed eligible weight / eligible weight. Proposed all-or-nothing uses all eligible passes. Exclude public weights when switched off. Normalize AI to the same maximum before percentage blending. Record blended, unavailable fallback or intentional execution-only basis. Preserve execution verdict separately. Flag hard-coding, example special cases, ignored constraints, masked inefficiency, cheating, strong disagreement and exhausted AI even on full pass. Threshold and combined classification pending.

Serialize selection per workspace and sheet rebuild per participant. Choose best effective submission (earliest tie proposed) or last valid by submission time then ordinal. Exclude platform failures. Proposed penalty deducts qualifying earlier wrong attempts after selection, floored at zero. Apply effective problem override last. Bound all scores by applicable maxima and reconcile totals. Require same-space adjustment chains, prohibit forks and keep earlier feedback and decisions. Teacher alone decides overrides and review. Never silently drop an override on rejudge. Preserve original maximum and flag incompatible target marks, scoring terms or languages for resolution before adoption.

For reproducibility, freeze all contributing judgments per line, including non-selected attempts, in the following relation. Derive staff standings and STAT-01 views per test and problem from consistent sheets and effective judgments. Compute acceptance and verdict frequencies over valid judgments, means and distributions over participant marks provisionally. Exclude duplicate retries. Resolve missing work and repeat denominators jointly. Export only authorized formula-safe CSV.

| Table | Columns beyond common fields | Keys and rules |
|---|---|---|
| score_input | line→score_line, submission→submission, grade→grade, change→adjustment?, penalized b | U(line,submission). Same space and submission. One effective judgment per attempt in this calculation. Selected grade must be included |

## Notification history

MAIL-01, AUTH-02, STU-01, ADM-01, QA-07

| Table | Columns beyond common fields | Keys and rules |
|---|---|---|
| mail_intent | task→job, recipient→account, event_key, kind, template_version, token→token?, assignment→assignment?, submission→submission?, event→release?, delivery_secret x?, state | U(task), U(recipient,kind,event_key), I(state,created_at). Check matching event and recipient |
| mail_attempt | intent→mail_intent, attempt→job_try, status, transport_code?, ended_at t? | U(attempt), I(intent,created_at). Same job. Sent, failed or ambiguous |

Use the draft seven events (invitation, welcome, verification, reset, assignment, receipt, results release). Only token events may carry a short-lived encrypted delivery envelope accessible to mail workers for retry. Erase on success, expiry or revocation. Recheck recipient revision and eligibility before send. Avoid rendering secrets into stored templates, diagnostics or logs. No grades, code or case data in mail. SMTP credentials stay in environment. Durable intents commit with originating events. SMTP runs afterward, with bounded retries and staff recovery. An uncertain acknowledgment can duplicate external delivery.

## Transactions and concurrent requests

1. **Identity.** Atomically update throttles by scoped key. Verify expensive hashes outside locks and recheck credential revision inside. Lock account then token, conditionally consume a live, unexpired digest for the right purpose and revision once, update account, revoke stale sessions and sibling tokens, write audit and mail as appropriate. Revoke immediately on disable/delete. Use a separate path for denied-login evidence.
2. **Join and start.** Lock exam against edits, check access and upsert unique membership. Disallow timer reset. On first eligible start set start and deadline from database time, provision spaces and enqueue a durable expiry job due at the deadline in one commit. Proposed window is opening inclusive and cutoff exclusive at min(close, start + duration). Ensure indexed restart sweeps also find missing jobs.
3. **Save, run and submit.** Use short transactions. Lock account for student-wide run quota, exam in shared mode for stable rules, then participant and workspace in consistent order. Take a fresh database clock reading after waiting for locks. Enforce current rights, window, language, limits and expected revision. Append saves and update selection atomically where requested. Count recent run requests across the student's spaces in a rolling minute. On submission check charged count under lock, allocate next ordinal independently of refunds, reserve the active slot and copy exact source. Insert execution, task, dispatch, request key and receipt together. Never reread a mutable editor for judging. For retries authenticate and check access before replaying original IDs, reject changed payloads and roll back competing inserts on key conflict.
4. **Expiry.** Use the same participation lock. Once due, freeze eligible draft references and selection for each space once, even on late restart. No post-cutoff writes. Persist cutoff separately from actual admission. A private worker rechecks cap, duplicate and slot against that snapshot. Track pending, deferred, admitted or reasoned skip. Wake deferred rows on slot clearance and sweep them on restart. If a submission references a saved revision, require matching space, language and bytes. To identify unsubmitted drafts for staff, compare the latest revision against submitted snapshots within the same space and language. Agree whether identical later saves count as submitted. No unconditional source uniqueness or fixed reserve. Manual requests cannot use the expiry exception.
5. **Delivery and execution.** Dispatch due rows in bounded batches with row locking and skip locked rows. Publish only IDs after business commit. Record dispatch acknowledgment and periodically redispatch unclaimed due jobs even if previously sent. Claim eligible work by atomic state transition, increment fence, set lease and insert try. Run external work outside transactions. Renew only with current fence and unexpired lease. Reclaim timed-out leases, invalidate old writers and retry with bounded backoff. Gate every effect including case writes, AI acceptance and downstream outbox entries on a locked current lease and fence. Commit result, case set, task completion and next job together. Duplicate messages become no-ops. Physical work may repeat after a crash. Unique results prevent duplicate effective judgments.
6. **Faults and AI.** Keep the slot through pending execution retries. On exhaustion atomically clear slot, remove charge once, record infrastructure failure and schedule deferred checks. Staff recovery reuses the logical submission under admission lock without double charging. Finalize successful execution independently before AI. Recheck AI switch before calls, record skipped separately from unavailable, retry invalid or transient failures finitely. Atomically persist accepted assessment or fallback, flags, grade and recalculation intent. Agree when active ends relative to AI before implementation.
7. **Corrections and release.** Under a consistent snapshot authorize each target, materialize batch membership as execution rows and audit the rejudge. Derive progress from children. Reject stale adoption if a newer grade or override intervenes. Stage changed sheets. Under exam lock and expected rev, confirm complete consistent sheet versions, append release event and entries, audit and queue result notices together. Use the same lock protocol for sheet promotion. A correction never changes a released snapshot in place. Check latest channel permissions on every read. Hide standings totals unless matching grades are released. Disable AI text unless both snapshot and current Teacher permission allow it.

Use deterministic ID order within lock groups and bounded whole-transaction retries for deadlocks/serialization conflicts. Keep external calls out of retried transactions. For high-contention releases consider preparing entries privately then switching visibility atomically after revalidation. Measure contention before tuning.

## Data boundaries

- **Accounts and credentials.** Separate identity from academic IDs. Use Argon2id for passwords including join passwords. Store only digests for session and token lookup and a keyed MAC for code lookup. Keep encryption and MAC keys outside PostgreSQL, separate key purposes and retain rotation metadata. Use secure HttpOnly SameSite cookies, CSRF checks and distinct Admin login. Scope every query to authenticated role, parent and owner, including nested IDs, jobs, history, drafts and exports. Admin oversight does not imply Teacher grading rights.
- **Least privilege.** Separate migration owner, API projections, staff authoring, comparison, AI, mail and audit access. Deny student-facing database paths base-table access to hidden payloads, references, private notes, raw AI, credentials and staff details. Use explicit views or restricted routines plus parameterized Prisma queries. Grant only scoped reads to authorized Teachers and oversight routes. No direct browser database access. Encrypt backups and restrict restores. Treat drafts, source, messages and raw replies as potential personal data.
- **Execution.** Trusted comparison worker decrypts only needed cases. Only current stdin enters the isolated sandbox, no case files, expected output, DB credentials or network. Never grant web Docker access. Runner control risks and disposable container constraints remain as in SEC-02 and SEC-03. Suppress hidden stdout, stderr, IDs and per-case measurements even on failure. Provide aggregate counts/time/memory, sanitized compile messages and failed-hidden verdict only. Screen Markdown, diagnostics, feedback, errors, logs, downloads and bundles. Deny unsafe rendering. Evaluate repeated-query and timing inference.
- **AI.** Build a dedicated judge projection of statement, constraints, marking notes, code, language and only overall verdict, passed count and public outcomes. Suggestions use statement and verified reference only. Screen every free-text field including literals and comments for student identifiers, hidden values and secrets. Withhold on uncertainty. No student names/emails, private cases, candidate outputs or unrestricted joins. Keep live use blocked pending privacy approval. Separate instructions and untrusted content, disable tools and never execute model directives. Restrict raw encrypted audit access separately from normal Admin/Teacher views, audit reads and agree retention. Exclude sensitive SQL parameters and payloads from telemetry.

## Open policy and contract checks

All rows remain pending. No interim policy should become an irreversible migration default.

| Question | Decisions | How to preserve options |
|---|---|---|
| Q1 | 14 | Owner plus optional grants. Propose scoped Teacher reads pending interpretation of all submissions |
| Q2 | 31 | Persist selection separately from revision history. Decide unsaved, empty and missing selection fallback |
| Q3 | 32–33 | Store cap, charge and deferred state separately. Resolve reserve, cap one, exhausted and active cases |
| Q4 | 32 | Use source MAC for lookup and compare exact bytes within space and language. Decide unchanged-work policy separately from retry identity |
| Q5 | 48–49 | Preserve all outcomes, eligibility, raw weights and components. Confirm excluded examples and AI in all-or-nothing |
| Q6 | 52 | Nullable combined classification independent of verdict, points and flags. Agree post-override mapping |
| Q7 | 54 | Keep adjustment history. Direct total scope and recalculation pending, extend via sheet-level decisions if required |
| Q8 | 23 | Optional isolated oracle and nullable expected output. Agree unavailable verdict and display |
| Q9 | 65 | Distinct skip and outage reasons. Zero AI contribution at 100/0, provider invocation pending |
| Q10 | 69 | Mock-only automated tests. Separate synthetic fairness procedure awaits approval. No live evaluation implied |
| Q11 | 89 | Retain submission, dispatch, claim, execution and grade times. Report both endpoints pending interpretation |
| Q12 | 13 | Revoke access immediately. Separate removable identity. Decide retention, anonymization, backups and deletion across source, mail, audit and history before implementing purge |

Cross-check against the [draft API](api-contract.md) and architecture found the following integration points. No shared contract changed.

- Map UUIDs to opaque strings and UTC instants to ISO timestamps. Keep KiB metrics distinct from MiB limits. Agree safe numeric serialization and rounding. Map stale rev to 409 and limit denial to 429 where applicable. Classify database failures without exposing internals (BF-R04). Current health only returns status. Future DB, queue and runner probes need live checks alongside heartbeat history.
- Distinguish problem ID, draft revision and published problemVersionId. Resolve test problem paths via exam and bank, then pin. Agree how authoring lists expose publishable IDs, coverage confirmation and candidate version conflicts. Reference upload followed by edits requires current reference IDs.
- Draft PUT alone cannot express switching language without editing. Agree selection persistence, initial revision, reserve display, progress badges and active-slot lifetime. Confirm whether one slot spans concurrent tests reusing the same bank problem. Proposed scope is participant and exam problem.
- POST submissions returns a job ID while history uses submission IDs. Agree shared opaque ID or explicit resource and job IDs before polling. Never expose staff job routes to students. Keep job status, JOB-02 verdict, AI state, review and release distinct. Agree pending, skipped, retry and exhausted representations.
- Teacher grade PATCH currently addresses a submission. Agree effective problem override, correction confirmation, re-release, withdrawal and historical standings semantics. Student history may show safe execution before release. No score, combined classification or feedback before permission. Staff standings remain available independently.
- Optional hints and recommended integrity events are deferred (AI-03, OPT-01, decisions 94–95). No monitoring data collected by this proposal.

## Prisma handoff and evidence still required

Plan typed relations, explicit FK names for repeated paths, decimal handling and interactive transactions. Review generated migrations later for composite keys, partial unique indexes, constraints, deferred checks, privileges, immutable snapshots and row locks. Use reviewed PostgreSQL-specific migration SQL where ORM support falls short. Test drift and restore against the selected versions. No executable schema is authorized here.

- OPS-01, OPS-02, DATA-01, DATA-02, QA-13, DEL-01 — plan one-shot container migrations, named volumes, least-privilege runtime roles and restart/restore drills. Use stable fixture IDs and logical job keys. Essentials include settings/profiles and environment Admin, refuse missing production password. Explicit demo only with environment credentials, ≥2 Teachers, ≥10 Students, ≥10 complete verified problems, all starters, usable coded and assigned test and varied pipeline submissions. Re-run seeds and real reference checks without duplicates.
- QA-01 through QA-09 — test timing, scoring, validation, wrong roles and parent substitution, hidden markers on every surface, hostile runner workloads and verdicts, AI injection and outage with mocks, fake mail, end-to-end release and ZAP. Add concurrent start, stale saves, cap races, duplicate expiry, publication edits, stale lease completion, Redis loss, rejudge and release rollback tests.
- PERF-01, QA-10 through QA-12 — run parameterized Compose simulation including 50 students and concurrent Teachers. Reconcile IDs, expected verdicts, mock assessments and Mailpit receipts. Measure queue wait from dispatch to claim, separate retries, both submit latencies, median and p95, request success, errors and container CPU/memory. Check strict median under ten seconds and inspect query plans.
- CI-01, QA-14, QA-15, LOG-01, LOG-02, REP-01 through REP-03 and DEL-02 through DEL-03 — container suites on every push and PR, automatic ≥70% backend line coverage, human-reviewed test table, AI evidence, reports and demonstration remain outstanding.

## Phase 2 backend implementation decisions · 2026-12-15

Mariam approved the following separately from the 95 conditional decisions (especially 2, 5, 6, 77, 83 and 88). Q1–Q12 remain pending. Shared health changes await Kinza. These are engineering decisions for OPS-01/02, SEC-04/05 and reliability work.

- Preserve each bootstrap administrator. Use cv_migrator and cv_app in development, cv_test_migrator and cv_test_app in tests. The migrator owns schema `app` and its objects. Neither restricted login owns the database, inherits privileges, has privileged memberships, superuser, database or role creation, replication or RLS bypass. Runtime gets schema usage only and no default access to future objects. Review grants individually.
- Explicit one-shot provisioning must stop on unexpected state. Separate development and test database networks. Protect supplemental configuration and scope each child process to its purpose.
- Provisional API/test pool maxima are 5/2. In milliseconds, connect and statement timeouts are 3000 each, idle 10000, health budget and lifetime 1000 each, shutdown 10000 and transient-only startup retry window 15000. Improve graceful shutdown with bounded draining and guaranteed cleanup. Benchmark under PERF-01 before finalizing.
- Only Stage 1 configuration and unit verification are authorized here. No grants, network, adapter, lifecycle or public health changes. Persistent recovery fixtures, coverage installation, development provisioning and cutover, shadow database strategy, models, migrations and seeds require separate authorization.

Mariam accepted Stage 1 and authorized [Stage 2A](../infra/postgres/README.md) for implementation and static or unit checks only. The stock empty cluster policy creates the managed pair together. A partial installation fails closed. Existing complete installations are checked without credential or grant repair. Stage 2B test execution, persistent compatibility, development changes and Stage 3 activation remain separate decisions.

### Historical status before the identity migration · 2026-12-15

Mariam accepted Stage 2A within static and unit scope and authorized sequential test provisioning, restricted Prisma integration and lifecycle work. Live Stage 2B passed on PostgreSQL 17.12. Separate Compose migration and runtime probes passed. Stage 4 verified bounded pool use, statement failure and recovery, startup and SIGTERM exit, with no remaining restricted sessions. Direct WSL publication failed. See the [activation checklist](../infra/postgres/README.md#development-activation) and [AI log](ai-usage-log.md). Mariam subsequently accepted Stages 2B–4 within their verified scope.

The pre-model audits intentionally reject unexpected objects. Before creating physical models, agree on the shadow database workflow, migration metadata ownership, app object allowlist and explicit per-object grants, then adapt and retest those audits. Persistent recovery, development activation, authentication, public health, coverage and performance remain outstanding. No shared approval changes.

## Identity milestone implementation (AUTH-01/02, STU-01, ADM-01, SEC-04/05, DATA-01/02)

Mariam accepted this subset on 2026-12-15. The migration and updated privilege checks supersede the pre-model audits above. Development activation, persistent recovery and demo seeding remain open.

Migration 202612150001_identity implements account, identity, session, token, throttle, audit_event, language and settings. UUID primary keys, database creation timestamps, restrictive foreign keys and indexed lookup paths follow the identity table above. CHECK constraints restrict role, state, positive revisions and limits, digest size, expiry ordering, token purpose and terminal states. The email key trims and lowercases for unique lookup. Runtime audit inserts carry only action, identifiers, outcome and empty detail. Credential material stays outside these events.

Initial settings use revision one, seeded Admin editor, 2000 ms, 256 MiB, five runs/minute, AI off, empty email options and one execution and AI slot each. These are provisional stored values. No execution enforcement, image profiles, heartbeat, settings editor or new revision publisher yet. Seed reruns preserve later settings and existing credentials. Deletion policy, university questions and conditional approvals remain unchanged.

## Assignment 2 backend increment

Implementation pending human review under AUTH-01/02, ADM-01, MAIL-01, PROB-01, EDU-01, CMP-01, REF-01 and SEC-01/04/05. The previous identity migration remains unchanged.

- 202612150002_management adds versioned enabled language codes to settings and checked non-Admin managed_role and managed_identity views. Runtime can select these views and update only role or name/email keys respectively. Direct role and email updates remain denied. Settings permit insert and read, audit permits sanitized insert and read. Settings revisions serialize with an advisory lock. Enabled codes precede actual execution profiles.
- 202612150003_mail adds mail_intent and mail_attempt. Runtime can select and insert, update delivery state, count, lease and encrypted payload, and finish attempts. Each token event is unique. The application writes the intent in the originating transaction. A leased PostgreSQL poller uses SKIP LOCKED. Three attempts, delays of 10 and 20 seconds and a two-minute lease are provisional. Crash recovery marks interrupted attempts ambiguous. SMTP acceptance can precede a crash and cause duplicates. Terminal records clear ciphertext. Future assignment, submission and results kinds are reserved. Their event producers, relations and templates are pending.
- 202612150004_bank adds problem, problem_version, starter, marking_note, reference_solution, test_case, example_data, hidden_data and publication. Runtime can read and append draft content, update only bank revision and archive time, and only read publication. Every API save locks the owner-scoped bank and copies a complete snapshot transactionally. Hidden pairs, notes, reference sources and queued delivery data use AES-256-GCM with random nonces, record-bound context and separate case and mail keys. Student routes have no access to bank endpoints.

The current trusted backend shares a restricted database login across staff operations, auth and mail. Before academic student reads, introduce separate database projections and review key rotation, access separation, backup and restore. The service enforces complete snapshots and payload pairing. SQL does not yet seal later child inserts or bind publication.check_job to a real execution. Fingerprints are preliminary and cannot attest verification. No production promotion, deletion, worker health, published pins or AI execution is claimed. Preserve Q1–Q12 and all 95 conditional approvals.

### Assessment implementation status

Migration 202612150005_exams adds exam, exam_language, exam_problem, access_code and assignment. The earlier four-migration checkpoint describes the previous schema. Current preflight expects 27 relations including views after deployment. Only fresh disposable deployment was exercised. Upgrade of existing installations needs separate preflight review.

- EDU-01 and GRADE-01. Drafts may have zero pins. Every supplied pin references publication.version and its matching bank. The service checks owner, archive, coverage confirmation, starter coverage and current resource ceilings. Execution and AI percentages come from the immutable version. No grading, personal timer start, cap consumption or expiry logic runs.
- Live partial unique indexes protect code MAC, one code per exam and one assignment per Student and exam. AES-GCM binds the encrypted code to the exam UUID. HKDF derives separate v1 sealing and lookup keys from AUTH_MAC_KEY. Rotation and historical key support remain pending. Passwords use Argon2id. Changing account role is blocked for owners and live assignees.
- MAIL-01 uses assignment ID as event_key and checks the recipient against the assignment at claim. Withdrawal or expiry invalidates queued delivery. The runtime can replace draft language and problem links, revoke codes and withdraw assignments. A database check blocks publication and freezing pending a future migration. Review link mutation privileges and freeze enforcement before enabling publication.
- QA-01/02/03/07. 56 unit and 16 isolated integration tests passed. The positive verified-version path, assignment SMTP delivery, execution, recovery and Student workflows remain unverified. Human review pending. All 95 conditional decisions and Q1–Q12 remain unchanged.

### Assignment 2 implementation checkpoint, 2026-12-16

JOB-01–03 and REF-01 are partial. Migration 202612160001_execution adds execution_job as a first subset of the proposed job and execution records. The immutable kind and logical UUID pair deduplicates work against a pinned problem version. Reference jobs use the reference UUID. The database clock governs 60-second leases and monotonic fences. Three attempts exhaust a platform fault without emitting student points. Pending and retry rows are rediscoverable after transport loss. Separate attempt history, per-case persistence and publication linkage remain open. Runtime requires all 28 relations after migration. Deploy the migration before restarting against an existing database. No persistent upgrade performed.

### Migration 202612160002_participation · STU-01 SUB-01/02 EDU-02 GRADE-01/02 MAIL-01

Adds participation, draft, submission, grade_change and exam.released_at. Keeps database publication restrictions unchanged. Draft identity includes student, exam, problem and language. Start and saves serialize by account with database time. Grades are append-only and results use a separate teacher action. Submitted jobs are designed for an immutable one-to-one link. Job admission writes, computed grade persistence and expiry submission remain unavailable. Releasing requires closure and no pending or exhausted work. Feedback-only edits preserve earlier overrides. Provisional scoring normalizes eligible weights to marks, applies penalties for earlier failed attempts and selects the latest tie. Confirm Q1–Q7 before activation.

Run `bash infra/postgres/test.sh` from the repository root for isolated Compose provisioning, migration deploy twice, essential seed twice, API tests and policy checks. Requires existing dependencies and images described in infra/postgres/README.md. The persistent integration database has not been migrated. Do not start updated code on that database without a coordinated migration.
