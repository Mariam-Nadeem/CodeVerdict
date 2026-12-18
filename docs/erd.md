# CodeVerdict proposed PostgreSQL relationships

Phase 2 review only. See the [database dictionary](database-design.md) for the full FK list, types, conditional constraints, permissions and Q1–Q12. These diagrams show principal paths. Repeated names refer to the same table. Each table has a UUID primary key. Read from left to right. A circle allows zero, a bar denotes one and a fork denotes many. Optional links often depend on the operation. No schema or joint approval is implied.

## Accounts and operations

```mermaid
erDiagram
    account ||--o| identity : identifies
    account ||--o{ session : authenticates
    account ||--o{ token : receives
    account o|--o{ audit_event : acts
    account ||--o{ settings : revises
    settings ||--o{ profile : defines
    language ||--o{ profile : supports
    throttle {
        uuid id PK
        text scope
        bytea subject_mac
    }
    heartbeat {
        uuid id PK
        text instance
        timestamptz seen_at
    }
```

Throttle buckets also cover anonymous callers. Service observations have no user parent.

## Problem bank

```mermaid
erDiagram
    account ||--o{ problem : owns
    problem ||--o{ problem_version : versions
    problem_version ||--o{ starter : supplies
    language ||--o{ starter : selects
    problem_version ||--o| reference_solution : defines
    problem_version ||--o| marking_note : guides
    problem_version ||--o{ test_case : contains
    test_case ||--o| example_data : shows
    test_case ||--o| hidden_data : protects
    problem_version ||--o| publication : seals
    execution ||--o| publication : verifies
```

Exactly one payload per case. Publishing requires full current verification. Tests reuse publications.

## Test access and participation

```mermaid
erDiagram
    account ||--o{ exam : owns
    account ||--o{ staff_grant : receives
    problem o|--o{ staff_grant : scopes
    exam o|--o{ staff_grant : scopes
    exam ||--o{ exam_language : permits
    language ||--o{ exam_language : enables
    exam ||--o{ exam_problem : orders
    publication ||--o{ exam_problem : pins
    exam ||--o{ access_code : rotates
    exam ||--o{ assignment : offers
    account ||--o{ assignment : receives
    exam ||--o{ participant : admits
    account ||--o{ participant : joins
    assignment o|--o| participant : qualifies
    access_code o|--o{ participant : admits
```

## Saved work and attempts

```mermaid
erDiagram
    participant ||--o{ workspace : uses
    exam_problem ||--o{ workspace : scopes
    language o|--o{ workspace : selected
    workspace ||--o{ draft : saves
    language ||--o{ draft : groups
    workspace ||--o| expiry : freezes
    draft o|--o| expiry : selected
    job ||--o{ expiry : schedules
    workspace ||--o{ run_request : previews
    workspace ||--o{ submission : attempts
    expiry o|--o| submission : admits
    draft o|--o{ submission : copied
```

One workspace per participant and exam problem. Automatic admission can remain deferred while its selected revision stays fixed.

## Durable work and execution

```mermaid
erDiagram
    account ||--o{ request_key : retries
    job ||--o{ request_key : resolves
    job ||--o{ dispatch : queues
    job ||--o{ job_try : leases
    job ||--o| rejudge : coordinates
    publication ||--o{ rejudge : targets
    rejudge o|--o{ execution : batches
    job ||--o| execution : schedules
    submission o|--o{ execution : judged
    run_request o|--o{ execution : previews
    reference_solution o|--o{ execution : supplies
    problem_version ||--o{ execution : defines
    profile ||--o{ execution : limits
    execution ||--o| execution_result : completes
    job_try ||--o| execution_result : wins
    execution_result ||--o{ case_result : records
    test_case o|--o{ case_result : evaluates
```

Each rejudge adds executions against its target. One logical execution can have several leases and at most one committed result.

## AI and reference-derived cases

```mermaid
erDiagram
    job ||--o| ai_request : schedules
    execution_result o|--o| ai_request : assessed
    reference_solution o|--o{ ai_request : inspires
    ai_request ||--o{ ai_audit : logs
    job_try ||--o{ ai_audit : attempts
    ai_request ||--o| assessment : validates
    ai_audit ||--o| assessment : evidences
    ai_request ||--o{ candidate : suggests
    candidate o|--o| execution : derives
    account o|--o{ candidate : reviews
    candidate o|--o{ test_case : originates
```

An approved candidate can persist across copied versions. Only a reference execution supplies its expectation.

## Marks and releases

```mermaid
erDiagram
    execution_result ||--o| grade : scores
    assessment o|--o| grade : contributes
    grade ||--o{ review_flag : raises
    grade o|--o{ adjustment : revises
    workspace ||--o{ adjustment : scopes
    account ||--o{ adjustment : authorizes
    participant ||--o{ score_sheet : accumulates
    score_sheet ||--o{ score_line : contains
    workspace ||--o{ score_line : contributes
    grade o|--o{ score_line : selected
    score_line ||--o{ score_input : considers
    submission ||--o{ score_input : supplies
    grade ||--o{ score_input : evaluates
    exam ||--o{ release : controls
    release ||--o{ release_entry : snapshots
    score_sheet ||--o{ release_entry : preserves
```

Separate release channels point to specific sheets. Staff can review a correction before students see it.

## Mail

```mermaid
erDiagram
    account ||--o{ mail_intent : receives
    job ||--o| mail_intent : delivers
    token o|--o{ mail_intent : activates
    assignment o|--o{ mail_intent : announces
    submission o|--o{ mail_intent : acknowledges
    release o|--o{ mail_intent : announces
    mail_intent ||--o{ mail_attempt : tracks
    job_try ||--o| mail_attempt : records
```
