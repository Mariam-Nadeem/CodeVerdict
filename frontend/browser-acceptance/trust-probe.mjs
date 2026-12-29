import { chromium } from 'playwright'
import { spawnSync } from 'node:child_process'
import { X509Certificate } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, get } from 'node:https'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'

const origin = 'https://localhost:5174'
const probePath = '/_cv_tls_probe'
const marker = 'CodeVerdict disposable HTTPS trust probe'
const diagnostic = process.argv.includes('--diagnose')
const run = mkdtempSync(join(tmpdir(), 'cv-auth-trust-'))
const ca = join(run, 'localhost-test-ca.crt')
const caKey = join(run, 'localhost-test-ca.key')
const certificate = join(run, 'localhost.crt')
const key = join(run, 'localhost.key')
const csr = join(run, 'localhost.csr')
const extensions = join(run, 'localhost.ext')
const profile = join(run, 'chrome-profile')
const openssl = process.env.CV_AUTH_OPENSSL || 'C:\\Program Files\\Git\\usr\\bin\\openssl.exe'
let server
let context
let trusted = false
let phase = 'certificate generation'

function runOpenSSL(...args) {
  const result = spawnSync(openssl, args, { stdio: 'ignore', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error('OpenSSL failed')
}

function diagnosticLabel(error) {
  const message = error instanceof Error ? error.message : ''
  const browserCode = message.match(/\bnet::(ERR_[A-Z0-9_]+)\b/)?.[1]
  const nodeCode = error?.code
  if (browserCode) return browserCode
  if (typeof nodeCode === 'string' && /^[A-Z][A-Z0-9_]+$/.test(nodeCode)) return nodeCode
  if (error?.name === 'TimeoutError') return 'TIMEOUT'
  if (['OpenSSL failed', 'Unexpected response status or body', 'Peer certificate fingerprint mismatch',
    'Unexpected negative-control error', 'Untrusted profile accepted the certificate'].includes(message)) return message
  return 'UNCLASSIFIED_ERROR'
}

async function launch(headless) {
  return chromium.launchPersistentContext(profile, {
    channel: 'chrome',
    headless,
    chromiumSandbox: true,
  })
}

async function browserRequest(page) {
  const response = await page.goto(origin + probePath, { timeout: 7000 })
  if (response?.status() !== 200 || (await page.locator('body').innerText()) !== marker) {
    throw new Error('Unexpected response status or body')
  }
}

function verifyLiveTLS(root, fingerprint) {
  return new Promise((resolve, reject) => {
    const req = get({
      hostname: '127.0.0.1',
      servername: 'localhost',
      port: 5174,
      path: probePath,
      ca: root,
      rejectUnauthorized: true,
      agent: false,
      timeout: 5000,
    }, (res) => {
      if (res.socket.getPeerCertificate().fingerprint256 !== fingerprint) {
        res.destroy()
        reject(new Error('Peer certificate fingerprint mismatch'))
        return
      }
      res.setEncoding('utf8')
      let body = ''
      res.on('data', (chunk) => { body += chunk })
      res.once('error', reject)
      res.once('end', () => {
        if (res.statusCode === 200 && body === marker) resolve()
        else reject(new Error('Unexpected response status or body'))
      })
    })
    req.once('timeout', () => req.destroy(Object.assign(new Error('Probe timed out'), { code: 'ETIMEDOUT' })))
    req.once('error', reject)
  })
}

try {
  runOpenSSL(
    'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '2',
    '-subj', '/CN=CodeVerdict disposable localhost CA',
    '-addext', 'basicConstraints=critical,CA:TRUE,pathlen:0',
    '-addext', 'keyUsage=critical,keyCertSign,cRLSign',
    '-addext', 'nameConstraints=critical,permitted;DNS:localhost',
    '-addext', 'subjectKeyIdentifier=hash',
    '-keyout', caKey, '-out', ca,
  )
  runOpenSSL('req', '-new', '-newkey', 'rsa:2048', '-nodes',
    '-subj', '/CN=localhost', '-keyout', key, '-out', csr)
  writeFileSync(extensions, [
    'basicConstraints=critical,CA:FALSE',
    'keyUsage=critical,digitalSignature,keyEncipherment',
    'extendedKeyUsage=serverAuth',
    'subjectAltName=DNS:localhost',
    'subjectKeyIdentifier=hash',
    'authorityKeyIdentifier=keyid:always',
    '',
  ].join('\n'), { mode: 0o600 })
  runOpenSSL('x509', '-req', '-in', csr, '-CA', ca, '-CAkey', caKey,
    '-set_serial', '1', '-out', certificate, '-days', '1', '-sha256', '-extfile', extensions)
  rmSync(caKey)
  rmSync(csr)
  rmSync(extensions)

  phase = 'certificate chain and localhost hostname'
  runOpenSSL('verify', '-x509_strict', '-purpose', 'sslserver', '-verify_hostname', 'localhost', '-CAfile', ca, certificate)
  const root = readFileSync(ca)
  const leaf = readFileSync(certificate)
  const fingerprint = new X509Certificate(leaf).fingerprint256
  console.log('PASS: OpenSSL validated the localhost server chain and hostname.')

  phase = 'loopback HTTPS binding'
  server = createServer({ key: readFileSync(key), cert: leaf }, (req, res) => {
    if (req.method !== 'GET' || req.url !== probePath) {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' }).end(marker)
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(5174, '127.0.0.1', resolve))

  phase = 'live TLS chain, hostname, served fingerprint, and response'
  await verifyLiveTLS(root, fingerprint)
  console.log('PASS: Node verified trust, hostname, served leaf fingerprint, and HTTP 200 on port 5174.')

  if (diagnostic) {
    phase = 'Chrome negative control'
    context = await launch(true)
    const page = context.pages()[0] || await context.newPage()
    try {
      await browserRequest(page)
      throw new Error('Untrusted profile accepted the certificate')
    } catch (error) {
      if (diagnosticLabel(error) !== 'ERR_CERT_AUTHORITY_INVALID') throw error
      console.log('PASS: Fresh Chrome profile rejected the untrusted CA (ERR_CERT_AUTHORITY_INVALID).')
    }
    console.log('Diagnostic mode did not perform an imported-profile check.')
  } else {
    phase = 'open disposable Chrome certificate manager'
    context = await launch(false)
    const page = context.pages()[0] || await context.newPage()
    await page.goto('chrome://certificate-manager', { timeout: 7000 })
    console.log('In the Chrome window opened by this command, use Local certificates > Custom > Installed by you.')
    console.log('Import ONLY this public CA in Trusted Certificates: ' + ca)
    console.log('If Chrome only offers Windows Certificate Manager, cancel the import.')
    phase = 'wait for profile-only CA import'
    const prompt = createInterface({ input: process.stdin, output: process.stdout })
    try { await prompt.question('Press Enter after importing to restart this disposable Chrome profile and verify HTTPS. ') }
    finally { prompt.close() }

    phase = 'restart and reopen the same disposable Chrome profile'
    await context.close()
    context = await launch(true)
    phase = 'Chrome HTTPS navigation after profile restart'
    await browserRequest(context.pages()[0] || await context.newPage())
    trusted = true
    console.log('PASS: Chrome loaded the probe with normal TLS validation after restarting the same profile.')
    console.log('Disposable fixture directory for the acceptance run: ' + run)
  }
} catch (error) {
  console.error('BLOCKED [' + phase + ']: ' + diagnosticLabel(error) + '. No authentication scenarios ran.')
  process.exitCode = 1
} finally {
  try {
    if (context) await context.close()
  } finally {
    if (server?.listening) await new Promise(resolve => server.close(resolve))
    if (!trusted) rmSync(run, { recursive: true, force: true })
  }
}
