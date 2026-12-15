# Authentication handoff for Kinza

Backend implementation for AUTH-01/02, STU-01, SEC-04 and MAIL-01. Paths follow the draft under `/api/v1`. Status, notice wording, validation, timing and CSRF details here are provisional for joint review (9–12, 70–81). No frontend changes or contract approval are implied.

Use a same-origin HTTPS proxy. Call `GET /me` with credentials first, including on visitor pages. Save the response header `X-CSRF-Token` in memory even on 401. Every call to /me refreshes this value. Send it on every POST and DELETE with cookies and the matching browser Origin. After a CSRF denial refresh through /me before resubmitting. After logout bootstrap again. Cookies `__Host-cv` and `__Host-cv-csrf` are Secure, HttpOnly, SameSite=Strict and Path=/. Never read or persist session or recovery tokens in browser storage.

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
