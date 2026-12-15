# Working on CodeVerdict

CodeVerdict is a university AI-Driven Software Development PBL project. Teacher and Judge denote one role with final grading authority. The local university source `docs/reference/PBL.docx` governs requirements. Keep it unchanged and out of Git. Read affected source sections and use the register IDs when making changes. Read [requirements](docs/requirements.md), [architecture](docs/architecture.md) and the [draft API](docs/api-contract.md) before changing relevant behavior. Distinguish proposals, approved requirements and verified implementation.

## Ownership and workflow

- Mariam owns the core backend, database, execution engine, AI integration, infrastructure and shared foundation. Kinza owns the frontend, UI and frontend integration. Coordinate shared contract changes and edits across ownership boundaries first.
- Kinza owns the complete authentication frontend, including login, registration, separate Admin login, forgot/reset password and email verification pages, form validation, protected routes, role-based navigation and authentication API integration.
- Mariam owns authentication APIs, password hashing, sessions and tokens, database operations, email verification and password reset logic, email delivery infrastructure, backend validation and authorization.
- Both own end-to-end authentication integration testing (AUTH-01/02, STU-01, MAIL-01, QA-02/07/08/09). Backend authorization is authoritative. Frontend route guards cannot enforce server permissions.
- Review `feature/project-foundation` through a pull request into `main`. After merge, Kinza creates `feature/frontend-foundation` from updated `main`. Mariam synchronizes `feature/backend-foundation` with updated `main` before restoring her saved work.
- The team has exactly two students. Both members contribute through their own branches, commits, pull requests, testing and documentation. Never attribute work to someone who did not perform it.
- Inspect branch, status and relevant files before editing. Preserve unrelated changes. Work in small reviewable steps within the requested phase. Use modular, strongly typed code.
- Never use destructive Git commands. Get explicit permission before committing, pushing, merging or switching branches. Obtain approval before installing dependencies or running privileged commands.
- Do not change the conditionally approved stack without approval. Record unresolved questions instead of inventing requirements.

## Conditionally approved stack

- React, TypeScript, Vite, Tailwind CSS and Monaco Editor.
- Node.js, Express, TypeScript, PostgreSQL with Prisma ORM, Redis and BullMQ.
- Custom Docker sandbox for Python, C++ and JavaScript. Configurable LLM provider and test mock. Nodemailer and development Mailpit.
- Vitest, Supertest, Playwright, OWASP ZAP and GitHub Actions. Develop on Ubuntu WSL. Keep the complete application startable with `docker compose up` without host application dependencies.

## Security and correctness

- Enforce Admin, Teacher and Student permissions, resource access, test timing and result release on the server. Validate inputs and minimize response fields.
- Show public examples with expected outputs. Enforce assignment or code/password join, judge limits, automatic expiry submission and separate execution, grade and standings visibility. Never expose hidden inputs or expected outputs to students or AI providers. Guard indirect paths including echoed output, diagnostics, logs, email and prompts. Keep private data out of browser bundles.
- Treat student code as hostile. Use fresh disposable non-root containers without networking. Bound CPU, memory, processes, output, filesystem and time, including compilation. Self-host execution in Compose only. Drop capabilities, use read-only roots and small temporary workspaces, send current input via stdin only, never mount cases or pass expected values, compare outside and kill and remove containers. Retry platform faults without penalizing students.
- Never give the web application Docker socket access. Document runner trust and container-control risks when changing isolation. Keep credentials and host control interfaces out of sandboxes.
- Treat LLM output as untrusted. Validate structured responses, version prompts, audit decisions, resist prompt injection, retry transient failures and preserve execution-only fallback. Exclude student names and emails from providers. Flag suspicious solutions, strong disagreement and exhausted AI failures for teacher review. Derive generated expectations from verified references only, require per-case judge approval and reverify every case before publication.
- Never commit secrets, credentials, API keys or real environment files. Use placeholders in examples and redact evidence.

## Verification

Review diffs and status. Run applicable authorized checks and report actual commands, results, skipped checks, assumptions and remaining risks. Follow QA-01 through QA-15 in the requirements. Verify role denials, hidden-data isolation and recovery on affected paths. Never weaken controls to pass tests or claim unfinished work is complete. Update relevant docs and the [AI usage log](docs/ai-usage-log.md) with actual prompts, outputs, mistakes, evidence and corrections. Clearly label summaries and pending human review.

Use mock-only AI in all tests, fake mail for email tests and the Compose catcher for simulation. Plan all suites in containers and CI on every push and PR, with automatic backend line coverage ≥70%. Include the 50-student performance run and reports required by §§4–6. Keep demo seeding explicit and credentials environment-only.

Record each significant AI interaction as it happens, including the prompt with redactions identified. Track LOG-01/02, QA-15, REP-01–03 and DEL-01–03. Never count documentation omissions as AI code failures. Require human review of generated work and evidence before acceptance. Record reviewer and date only after actual review.
