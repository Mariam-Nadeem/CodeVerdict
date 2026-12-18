# Joint review for Mariam and Kinza

Mariam relayed [Kinza’s eight responses](ai-usage-log.md#group-responses-and-full-user-prompt). Comparison with the [register](decision-register.md) found agreement on all 73 shared design decisions, with every existing condition preserved. Groups 3 and 5 approve all recommendations in their groups without listing individual IDs. The [original approval message](ai-usage-log.md#phase-1-approval-evidence) and the group responses cover design only. Kinza subsequently flagged Decisions 20 and 21. Commit `1a0efcd` addressed those comments. PR #1 merged into `main` at `d9bbf94`. The merge history alone does not establish a separate formal GitHub approval by Kinza. The [API](api-contract.md) remains a draft.

All [Q1–Q12](university-clarifications.md) remain pending. Kinza’s overall statement includes Q10, which concerns Mariam’s Decision 69 and appears in no individual group response.

| Group and decisions | Approved direction and remaining details |
|---|---|
| Foundation and access · 1, 6–7, 9, 11–17 | Use React/Monaco, browser-safe contracts, same-origin cookie sessions, separate Admin login, activation, deletion, CSV and settings. Scope Teacher access to authorized resources pending Q1. Retention and deletion remain subject to Q12. |
| Authoring · 18–24 | Use pinned versions, archive and verification states, and reference-derived custom expectations. Support single case entry and ZIP, JSON and CSV bulk imports. Ignore trailing whitespace by default. Offer exact match, token-by-token match and floating-point tolerance. Kinza explicitly conditions both 23 and 24 on Q8 and the stated safeguards. |
| Participation · 25–35 | Use assignment/code entry, explicit start, server deadline, progress badges, revision conflicts and quotas. Persist active language and snapshot its latest eligible saved draft at expiry. Deduplicate unchanged work and defer eligible submissions behind active work. The interim proposal reserves one attempt inside the cap. A cap of one would leave no manual attempt. Resolve Q2–Q4 first. Defer pause/resume. |
| Execution · 36, 40–42, 44, 46 | Keep Python, C++ and JavaScript. Protect hidden cases across every student-facing interface and output. Defer additional languages. Agree verdict precedence, skipped counts, safe summaries, retry visibility and restored attempts after platform faults. |
| Grades · 47–60 | Use normalized weights, all-or-nothing scope, best/last selection, penalties, rounding and review thresholds. Confirm override and rejudge history, analytics and CSV. Show execution immediately. Keep grades and feedback separate from each other and from execution results. Gate both on release. Resolve Q5–Q7. Keep staff standings available and student standings optional with separate release. |
| AI · 62–65, 67 | Provide AI notice, privacy screening, assessment fields and individual human approval of generated candidates. Keep Q9 open. Skip calls when disabled or 100/0. Unavailable AI means execution-only scoring and manual review. Require Teacher permission for released AI feedback. |
| API and mail · 70–81 | Follow the shared contract, return safe errors and protect authentication, submission and email data. Agree route schemas, units, nullability, CSRF, errors, pagination, version conflicts, retry keys, polling and job states. Defer WebSockets. Confirm health visibility, mail templates, recipients and links. |
| Evidence and scope · 89–95 | Plan workload, separate execution and combined grading timings pending Q11, simulation, static analysis and shared evidence. Defer hints. Plan recommended integrity monitoring with prior notice after mandatory functionality is secured. |

## Foundation handoff

Mariam synchronized `feature/backend-foundation` with `main` at `6b60e62` and restored the PostgreSQL and Prisma setup. The planned base for Kinza’s `feature/frontend-foundation` is updated `main`. See [authentication responsibilities](architecture.md#authentication-responsibilities).

All 95 decisions retain conditional design approval, including Mariam’s 22 backend and infrastructure decisions. Mariam accepted the implemented identity subset on 2026-12-15. The remaining physical design and ERD still require review and implementation.
