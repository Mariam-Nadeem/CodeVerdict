# Joint review for Mariam and Kinza

Mariam and Kinza conditionally approved all 73 shared design decisions. Kinza reported reviewing all eight groups and approved the recommendations subject to [Q1–Q12](university-clarifications.md) remaining pending. No disagreements or exceptions were reported. Individual group responses were unavailable for independent comparison. See the [approval message](ai-usage-log.md#phase-1-approval-evidence) and [register](decision-register.md) for evidence and outstanding conditions. The [API](api-contract.md) remains a draft.

| Group and decisions | Approved direction and remaining details |
|---|---|
| Foundation and access · 1, 6–7, 9, 11–17 | Use React/Monaco, browser-safe contracts, same-origin cookie sessions, separate Admin login, activation, deletion, CSV and settings. Scope Teacher access to authorized resources pending Q1. |
| Authoring · 18–24 | Use pinned versions, archive and verification states, case imports, comparators and reference-derived custom expectations. |
| Participation · 25–35 | Use assignment/code entry, explicit start, server deadline, progress badges, revision conflicts and quotas. Persist active language and snapshot its latest eligible saved draft at expiry. Deduplicate unchanged work and defer eligible submissions behind active work. The interim proposal reserves one attempt inside the cap. A cap of one would leave no manual attempt. Resolve Q2–Q4 first. Defer pause/resume. |
| Execution · 36, 40–42, 44, 46 | Keep Python, C++ and JavaScript. Defer additional languages. Agree verdict precedence, skipped counts, safe summaries, retry visibility and restored attempts after platform faults. |
| Grades · 47–60 | Use normalized weights, all-or-nothing scope, best/last selection, penalties, rounding and review thresholds. Confirm override and rejudge history, analytics and CSV. Show execution immediately. Gate grades and feedback on release. Keep staff standings available and student standings optional with separate release. |
| AI · 62–65, 67 | Provide AI notice, privacy screening, assessment fields and individual candidate approval. Skip calls when disabled or 100/0. Unavailable AI means execution-only scoring and manual review. Require Teacher permission for released AI feedback. |
| API and mail · 70–81 | Agree route schemas, units, nullability, CSRF, errors, pagination, version conflicts, retry keys, polling and job states. Defer WebSockets. Confirm health visibility, mail templates, recipients and links. |
| Evidence and scope · 89–95 | Plan workload, both verdict timings, simulation, static analysis and shared evidence. Defer hints. Plan recommended integrity monitoring with prior notice after mandatory functionality is secured. |

## Foundation handoff

Kinza reported that she had not created her branch or started implementation. Design approval does not establish documentation acceptance, merge or technical verification.

Review `feature/project-foundation` through a pull request into `main`. After merge, Kinza creates `feature/frontend-foundation` from updated `main`. Mariam synchronizes `feature/backend-foundation` with updated `main` before restoring her saved work. See [authentication responsibilities](architecture.md#authentication-responsibilities).
