# Responsible AI Report

Status: partial evidence; human review and Mariam's final backend evidence are pending.

## Delivery reconciliation — 2026-12-31

The latest frontend delivery is PR #9 (`24a0617`), with 184/184 frontend tests across 27 suites and passing TypeScript, ESLint and production build. This does not add live-model evidence. All automated AI evaluation remains deterministic mock-provider evidence (`mock-pairs-v1`); no live provider call, model-accuracy result, fairness/agreement measurement or production-provider cost is claimed. Human review of the reports, PRs and final integration remains pending. The earlier release-candidate workflow evidence is historical and is not evidence of the latest UI branch's blocked Student live acceptance.

## Scope and evidence

The assignment requires REP-01 (fairness and AI/execution agreement) and REP-02 (notice, scoring role, disagreement handling, provider data minimization and learning safeguards). Automated AI tests use only the deterministic `mock-pairs-v1` provider. No live provider call, model accuracy study, fairness measurement or agreement measurement is claimed.

Relevant evidence is in [assignment2-ai-evidence.md](assignment2-ai-evidence.md), [ai-prompt-versions.json](evidence/ai-prompt-versions.json), [assignment2-backend-completion.txt](evidence/assignment2-backend-completion.txt), and the AI usage log.

## REP-02 — supported controls

- AI assessment is an additional scoring/feedback input; execution verdicts remain authoritative for execution outcomes.
- The mock judge validates structured output, finite scores, labels and confidence, retries bounded failures and falls back to execution-only behavior when AI is unavailable.
- Teacher review is exposed for suspicious solutions, disagreement and exhausted AI failures. Teacher grading and overrides remain authoritative.
- The AI-01 payload contract includes the problem statement, constraints, marking notes, student source code, language and a restricted execution summary (overall verdict, passed count and public-case outcomes). Student names and email addresses are not sent. Hidden inputs, expected outputs, reference solutions and hidden markers are excluded from AI payloads and student responses, as supported by the backend projection and marker tests. Source code is untrusted input and is screened before provider use; this report does not claim that source code is omitted.
- Prompt versions are explicit: `clear-judge-v1` and `clear-input-v1`. Student input is treated as untrusted data.
- The UI and API evidence label deterministic mock results as mock. No live-provider result is represented as verified.
- Learning safeguards and student-facing AI notices are documented in the API/architecture material; final policy review remains pending.

## REP-01 — fairness and agreement

The repository contains three synthetic mock examples: a correct solution, a wrong solution and a hard-coded public-example solution flagged for teacher review. The runner and mock provider evidence demonstrate execution outcomes and deterministic classifications, not fairness. The 24-variant Python/JavaScript/C++ packet was locally executed (168/168 deterministic oracle cases passed) and independently assessed. The supplied response matched all 24 ground-truth classifications, detected 6/6 misleading comments and scored 326/336 overall (Python 13.75, JavaScript 13.75, C++ 13.25). The verbatim response is archived at [`docs/evidence/final-delivery/rep01-fairness-raw-response.txt`](evidence/final-delivery/rep01-fairness-raw-response.txt), and the rendered four-page report is archived at [`docs/evidence/final-delivery/responsible-ai-and-security.pdf`](evidence/final-delivery/responsible-ai-and-security.pdf), with the source DOCX alongside it. Individual rubric subscores were not returned, and production-provider agreement or human approval remains outstanding. REP-01 therefore remains **partial / pending**.

### Controlled six-Python pilot — 2026-12-31

The LOG-02 pilot in [log02-experiment-evidence.md](log02-experiment-evidence.md) measured synthetic agreement separately from production-provider behavior. Both tools matched 6/6 reference classifications. ChatGPT predicted 36/36 common outputs; Codex predicted 31/31 outputs and omitted five cases. Collective “T1–T6” statements count as six predictions, and omissions are not incorrect predictions. The pilot included duplicate, order, empty, negative, nonadjacent and bounded large-input checks. These results are provisional and human review is pending.

The six-submission pilot does not establish fairness across languages, comment/verbosity invariance, demographic fairness, production AI-provider agreement or model quality. The 24-variant result is a synthetic static-assessment signal only; the C++ frequency-map deductions may be technically justified, but without rubric subscores they cannot distinguish implementation-specific reasoning from language bias.

## Limitations and ownership

Live-provider evaluation, fairness metrics, human review records and final learning-policy approval require Mariam/team review. Automated tests must remain mock-only. This report does not claim live AI validation, model quality, demographic fairness or a completed REP-01.

## PBL Section 8 audit

| Source requirement | Current evidence | Status / gap |
|---|---|---|
| 3–5 page report | Four-page rendered Responsible AI and Security report archived under `docs/evidence/final-delivery/` | Partial; obtain human review and confirm the report satisfies the submission format |
| Fairness across coding styles, languages, comments and verbosity | Controlled REP-01 packet prepared for 24 correct variants in Python, JavaScript and C++; deterministic execution passed 168/168 cases | Partial; independent AI assessment outputs and broader fairness analysis are not yet recorded |
| Measure AI/execution agreement | LOG-02 six-Python pilot reports synthetic agreement separately from production behavior | Partial; pilot is not cross-language or production-provider evidence |
| Detect wrong/missing generated edges | AI test-reliability packet contains eight proposals, intentionally incorrect outputs and reference corrections | Prepared exercise; no production AI-generated batch is claimed |
| Reference-derived expectations | Each reliability proposal is checked by an offline verified reference function | Synthetic local evidence only; human approval pending |
| AI as one scoring input | Mock judge evidence and API/report descriptions preserve execution authority | Supported by mock-only evidence; live product/provider verification absent |
| Student notice and teacher oversight | UI/API documentation records mock labeling, disagreement review and teacher override | Policy/human review remains pending |
| Provider data minimization and hidden-data exclusion | Backend projections and marker scans exclude hidden inputs/expected outputs and student identity | Scoped API/fixture evidence; exhaustive provider audit not claimed |
| Learning safeguards for hints, feedback and monitoring | Architecture/API documentation describes limits and pending policies | Final policy acceptance and live demonstration remain open |
| Sandbox threat model | Security report and runner evidence map hostile attempts to containment controls | Scoped runner evidence; ZAP and complete final security package absent |
| Security audit | Dependency remediation and runner/static evidence recorded | ZAP baseline, findings, fixes and retest remain missing |

The 24-variant packet and eight-case reliability exercise are preparation/evidence artifacts, not approval of the underlying policy or production AI behavior. Human reviewer identity, date and approval remain pending.
