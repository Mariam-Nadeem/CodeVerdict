# CodeVerdict browser authentication acceptance

## Diagnose scoped HTTPS trust first

Run from this directory in Windows PowerShell using the installed Chrome, Node, and Git for Windows:

```powershell
npm run trust:diagnose
```

This script uses the locked Playwright 1.66.1 runner. It tests a newly issued localhost CA and server chain with OpenSSL and a verified Node HTTPS connection, and expects an untrusted Chrome profile to reject it. It does not import anything, launch the backend, send email, or touch a database.

For the browser trust gate, run:

```powershell
npm run trust:probe
```

The corrected probe uses a short-lived, localhost-constrained CA distinct from the server certificate. In its dedicated Chrome window, use **Local certificates → Custom → Installed by you → Trusted Certificates → Import**. Import the public **`localhost-test-ca.crt`**, not the server certificate or key. Cancel if Chrome opens Windows Certificate Manager. Press Enter once imported. The exact same Chrome profile is closed and reopened before the request to verify persisted trust. There is no HTTPS bypass. Failures print the stage and a safe error code.

Keep the successful temporary directory private until an approved disposable acceptance run is finished. It contains the dedicated Chrome profile and a temporary server key. The CA private key is removed immediately after signing. Unsuccessful probes and diagnostic runs remove their own temporary directory.

## Acceptance execution gate

Before account workflows, verify a separate fixture at `https://localhost:5174` with gateway `127.0.0.1:3001` and Mailpit `127.0.0.1:8026`. Pin backend source to `9f4449cc55992f94b627bf6b14e24a94bd56fa29` and use the accepted completion worktree build. Verify the new Compose project and its dedicated database, mail catcher, and proxy targets before allowing a mutation.

A Linux browser with a fresh NSS certificate database can eliminate the manual Chrome import. That option requires a Chromium runtime and the NSS `certutil` utility in a disposable Linux environment. Keep trust in the test profile or container, and preserve native certificate verification. The database fixture alone does not provide a Linux browser or an HTTPS trust store configured for one.
