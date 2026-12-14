# CodeVerdict
AI-powered online code judge platform for programming assessments, automated code execution and intelligent evaluation.

## Phase 2 backend foundation

**Full Docker Compose startup is not implemented yet.** This interim workflow runs only the Express API in Ubuntu WSL. Use Node.js 24 and npm 11. From the repository root, optionally copy `.env.example` to `.env` with `cp -n .env.example .env`.

```sh
cd backend
npm ci
npm run dev
```

From another WSL terminal, run `curl -i http://127.0.0.1:3000/api/v1/health`. Expect HTTP 200 and `{"status":"ok"}`. This public endpoint reports application availability only. Database, queue and runner checks remain outstanding under REL-01. Unknown routes return a generic JSON 404.

The server binds to loopback. If the port is occupied, set PORT in the root .env to a free decimal port from 1 through 65535 and restart. Shell values take precedence. Keep local settings out of Git.

## Verification and compiled startup

Stop the development server with Ctrl+C. Run these commands inside `backend/`.

```sh
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
npm start
```

Supertest needs permission to open temporary loopback ports. Use `npm run test:watch` for continuous tests and `npm run format` to apply Prettier. The build compiles src into dist. Rebuild after changes before using npm start.

The [architecture](docs/architecture.md) describes the target system. Other service directories are placeholders. Kinza owns frontend development. The [API contract](docs/api-contract.md) remains a draft. [Joint review](docs/joint-review.md) and [university clarifications](docs/university-clarifications.md) remain pending.
