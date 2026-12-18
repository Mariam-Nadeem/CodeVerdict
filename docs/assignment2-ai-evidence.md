# Assignment 2 AI evidence

AI-01–05, LOG-01/02 and REP-01–03. Docker supplied the execution verdicts. `mock-pairs-v1` supplied the AI assessments. The mock uses verdict and constant-output detection. These results do not measure live model accuracy or fairness.

| Synthetic submission | Docker result | Mock assessment |
| --- | --- | --- |
| Reads and adds both operands | Accepted, 10/10 | Likely correct |
| Reads both operands and subtracts | Wrong Answer | Likely incorrect |
| Special-cases the two public examples and echoes other inputs | Wrong Answer, 2/10 | Likely incorrect, hardcoding flagged for Teacher review |

The same journey exercised a Teacher approving one proposed input and rejecting the other. The runner derived the approved expectation from the accepted reference. The revised problem passed all 11 cases before publication. The Student response scan included the case where the submitted program echoed its input.

## Exact prompt versions

The checked-in [prompt capture](evidence/ai-prompt-versions.json) records the exact system text, synthetic user message, SHA-256 allowlist fingerprint and offline mock reply for `clear-judge-v1` and `clear-input-v1`. Both templates are defined in [judge.ts](../backend/src/ai/judge.ts). The judge message includes statement, constraints, marking notes, source, language, verdict, passed count and public verdicts. The input assistant message includes statement and reference solution. Both share the untrusted-data instruction and include few-shot examples.

## Live evaluation configuration

The simplest evaluation uses the existing chat-completions adapter on the reviewed synthetic messages in an isolated process with an HTTPS connection to one approved provider. Supply `NODE_ENV=development`, `AI_ENDPOINT` (full HTTPS chat-completions URL), `AI_MODEL` (deployed model supporting JSON object mode), `AI_KEY` (private environment value) and `AI_APPROVED_SHA256` (comma-separated exact reviewed fingerprints). Use the adapter in [provider.ts](../backend/src/ai/provider.ts). Keep the process separate from the runner and from persistent databases. Enable AI in Admin settings for any later application-level evaluation.

No live response has been collected. Provider, model, credentials, egress and spend require approval before evaluation. Automated tests remain mock-only. Use the synthetic prompt capture for the first review and record model and prompt version alongside any actual approved response.
