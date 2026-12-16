# Authentication handoff for Kinza

Backend implementation for AUTH-01/02, STU-01, SEC-04 and MAIL-01. Paths follow the draft under `/api/v1`. Status, notice wording, validation, timing and CSRF details here are provisional for joint review (9–12, 70–81). No frontend changes or contract approval are implied.

Use a same-origin HTTPS proxy. Call `GET /me` with credentials first, including on visitor pages. Save the response header `X-CSRF-Token` in memory even on 401. Every call to /me refreshes this value. Send it on every POST, PATCH and DELETE with cookies and the matching browser Origin. After a CSRF denial refresh through /me before resubmitting. After logout bootstrap again. Cookies `__Host-cv` and `__Host-cv-csrf` are Secure, HttpOnly, SameSite=Strict and Path=/. Never read or persist session or recovery tokens in browser storage.

| Method and path | JSON input | Success |
|---|---|---|
| GET /me | none | 200 {id,email,role} |
| POST /sessions | {email,password} | 201 {id,role} for Teacher or Student |
| POST /admin/sessions | {email,password} | 201 {id,role} for Admin only |
| DELETE /sessions/current | none | 204 |
| POST /registrations | {email,password} | 202 {message}, pending Student, same notice for duplicates |
| POST /verifications or /password-resets | {email} | 202 {message}, including unknown addresses |
| POST /verifications/confirm | {token} | 204 |
| POST /password-resets/confirm | {token,newPassword} | 204, sign in again |
| POST /invitations/accept | {token,password} | 200 {"status":"active"} |

Send only listed fields as JSON. New passwords currently require 15–128 characters. Verification gates login. The server checks the role and account state. Treat navigation as presentation only. Errors use `{"error":{"code":"…","message":"…"}}`. Handle 400 malformed, 401 signed out or generic invalid credentials, 403 CSRF or forbidden, 413 oversized, 422 validation or invalid token, 429 with Retry-After in seconds and generic 500/503. Keep recovery and registration notices generic.

Existing authentication tests inject a collector. The new [staff and email handoff](staff-integration.md) covers durable SMTP, Admin issuance and management. Without a configured mail key, mail-dependent requests still return 503. No browser integration has been verified.

## Provisional backend parameters

Mariam accepted the tested backend scope on 2026-12-15. Joint review of these defaults remains open.

- JSON bodies are limited to 4 KiB. Email input is limited to 254 UTF-16 code units. New passwords require 15–128 UTF-16 code units, at least one non-whitespace character and no NUL.
- Argon2id uses 64 MiB, three passes, one lane and a random 16-byte salt. Benchmark under load before deployment.
- Sessions last eight hours and single-use account tokens last 30 minutes. Both use 32 random bytes and SHA-256 lookup digests.
- Login, confirmation and recovery have separate 15-minute windows. Each allows 60 attempts per IP and six per email when supplied, including successes. Excess attempts trigger pauses from 30 seconds to eight minutes. The current 429 response always advises waiting 900 seconds. Proxy handling and campus network limits still need review.

At the accepted identity checkpoint, the 46 passing tests cover 37 unit tests and nine isolated database and authentication integration tests. End-to-end browser flows, live mail, persistent recovery, coverage, ZAP, CI and the 50-student run remain unverified.

## Local HTTPS for Assignment 2

For Kinza and Mariam under AUTH-01/02, STU-01, MAIL-01, SEC-04 and QA-02/07/08/09. Run the [backend setup](../README.md#assignment-2-local-integration) in a separate checkout on the same machine. From that root create a short-lived local test certificate once. Stop if the directory already exists.

```bash
(
  set -eu
  umask 077
  mkdir .env.integration/tls
  openssl req -x509 -newkey rsa:2048 -nodes -days 14 -subj /CN=localhost \
    -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1' \
    -keyout .env.integration/tls/key.pem -out .env.integration/tls/cert.pem
)
node backend/scripts/check-https.mjs
```

The check uses the locked backend toolchain's Vite, starts a temporary HTTPS proxy on port 5173, pins the certificate and uses a Node cookie jar. Stop other Vite listeners first. Each run creates a synthetic verified Student and mail. It checks 401 bootstrap, wrong Origin denial, registration, Mailpit verification, login, secure cookie attributes, /me, Student denial on Admin settings and logout. Browser trust, navigation and rendering still require joint testing.

For the actual UI use a locally trusted localhost certificate. Trust only the public certificate in a dedicated development browser profile if supported, or use your approved local CA. Never disable TLS checks. Keep keys outside the frontend checkout. In the backend terminal run `export CV_TLS_DIR="$PWD/.env.integration/tls"` before changing directory to Kinza's frontend. Merge this proposed server block with existing Vite settings after coordination. Import `readFileSync` from `node:fs` in the config only.

```ts
server: {
  host: '127.0.0.1',
  port: 5173,
  strictPort: true,
  https: {
    key: readFileSync(process.env.CV_TLS_DIR + '/key.pem'),
    cert: readFileSync(process.env.CV_TLS_DIR + '/cert.pem'),
  },
  proxy: {
    '/api/v1': { target: 'http://127.0.0.1:3000', changeOrigin: false },
  },
}
```

From the prepared frontend package directory run `./node_modules/.bin/vite`. Open exactly `https://localhost:5173`. Preserve paths, Origin, Set-Cookie and X-CSRF-Token. Do not rewrite cookies, enable cross-origin requests or expose private settings through VITE_ variables. A minimal browser bootstrap and login example follows.

```ts
const me = await fetch('/api/v1/me', { credentials: 'include', cache: 'no-store' })
const csrf = me.headers.get('X-CSRF-Token')
if (!csrf || ![200, 401].includes(me.status)) throw new Error('Bootstrap failed')
const login = await fetch('/api/v1/sessions', {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
  body: JSON.stringify({ email, password }),
})
```

Use the separate Admin path above. Send the latest token on **all** POST, PATCH and DELETE operations, including uploads. Serialize /me refreshes to avoid stale tokens. Confirm the role through /me after login. For /verify, /reset and /invite read #token locally, clear the fragment immediately and submit through the corresponding confirmation endpoint. Never log links or headers.
