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
- Student source, names and emails are not sent to the provider. Hidden inputs, expected outputs, reference solutions and hidden markers are excluded from AI payloads and student responses, as supported by the backend projection and marker tests.
- Prompt versions are explicit: `clear-judge-v1` and `clear-input-v1`. Student input is treated as untrusted data.
- The UI and API evidence label deterministic mock results as mock. No live-provider result is represented as verified.
- Learning safeguards and student-facing AI notices are documented in the API/architecture material; final policy review remains pending.

## REP-01 — fairness and agreement

The repository contains three synthetic mock examples: a correct solution, a wrong solution and a hard-coded public-example solution flagged for teacher review. The runner and mock provider evidence demonstrate execution outcomes and deterministic classifications, not fairness. No controlled variants by language, coding style, comments or verbosity, no agreement counts, and no corrected-edge measurement were found. REP-01 therefore remains **partial / pending** until an approved privacy-safe evaluation produces those measurements.

### Controlled six-Python pilot — 2026-12-31

The LOG-02 pilot in [log02-experiment-evidence.md](log02-experiment-evidence.md) measured synthetic agreement separately from production-provider behavior. Both tools matched 6/6 reference classifications. ChatGPT predicted 36/36 common outputs; Codex predicted 31/31 outputs and omitted five cases. Collective “T1–T6” statements count as six predictions, and omissions are not incorrect predictions. The pilot included duplicate, order, empty, negative, nonadjacent and bounded large-input checks. These results are provisional and human review is pending.

The pilot does not establish fairness across languages, comment/verbosity invariance, demographic fairness, production AI-provider agreement or model quality. It is a six-submission Python exercise used to verify evidence handling and prompt consistency only.

## Limitations and ownership

Live-provider evaluation, fairness metrics, human review records and final learning-policy approval require Mariam/team review. Automated tests must remain mock-only. This report does not claim live AI validation, model quality, demographic fairness or a completed REP-01.
