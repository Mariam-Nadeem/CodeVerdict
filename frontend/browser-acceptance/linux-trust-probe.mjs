import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { X509Certificate } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:https'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'
import { runAcceptance, serveApp } from './auth-acceptance.mjs'

const require = createRequire(import.meta.url)
const origin = 'https://localhost:5174'
const probePath = '/_cv_tls_probe'
const teacherAcceptance = process.argv.includes('--teacher')
const acceptance = process.argv.includes('--accept') || teacherAcceptance
let appReady = false
const marker = 'CodeVerdict disposable HTTPS trust probe'
const work = mkdtempSync(join(tmpdir(), 'cv-linux-auth-'))
const ca = join(work, 'localhost-test-ca.crt')
const caKey = join(work, 'localhost-test-ca.key')
const leaf = join(work, 'localhost.crt')
const leafKey = join(work, 'localhost.key')
const csr = join(work, 'localhost.csr')
const ext = join(work, 'localhost.ext')
const nss = join(work, '.pki', 'nssdb')

function command(binary, ...args) {
  const result = spawnSync(binary, args, { stdio: 'ignore' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(binary + ' exited with status ' + result.status)
}

function errorCode(error) {
  return String(error?.message).match(/\bnet::(ERR_[A-Z0-9_]+)\b/)?.[1] ||
    (typeof error?.code === 'string' && /^[A-Z0-9_]+$/.test(error.code) ? error.code : 'UNEXPECTED_FAILURE')
}

async function navigate(target) {
  const browser = await chromium.launch({
    headless: true,
    env: { ...process.env, HOME: work, XDG_DATA_HOME: join(work, '.local', 'share') },
  })
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' })
    await page.route('**/*', route => {
      const { origin: targetOrigin } = new URL(route.request().url())
      return targetOrigin === origin || targetOrigin === 'https://127.0.0.1:5174'
        ? route.continue() : route.abort()
    })
    const response = await page.goto(target, { timeout: 8000 })
    assert.equal(response?.status(), 200)
    assert.equal(await page.locator('body').innerText(), marker)
    return browser.version()
  } finally {
    await browser.close()
  }
}

async function expectCertificateError(target, expected) {
  try {
    await navigate(target)
  } catch (error) {
    const actual = errorCode(error)
    if (actual === expected) {
      console.log('PASS: ' + actual)
      return
    }
    throw new Error('Unexpected browser result: ' + actual)
  }
  throw new Error('Chrome unexpectedly accepted the negative control')
}

let phase = 'provenance'
let server
try {
  assert.equal(require('playwright/package.json').version, '1.66.1')
  assert.match(chromium.executablePath(), /^\/ms-playwright\//)
  console.log('PASS: pinned Playwright 1.66.1 selected the container Chromium bundle.')
  phase = 'test certificate'
  command('openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '2',
    '-subj', '/CN=CodeVerdict isolated localhost CA',
    '-addext', 'basicConstraints=critical,CA:TRUE,pathlen:0',
    '-addext', 'keyUsage=critical,keyCertSign,cRLSign',
    '-addext', 'nameConstraints=critical,permitted;DNS:localhost',
    '-addext', 'subjectKeyIdentifier=hash',
    '-keyout', caKey, '-out', ca)
  command('openssl', 'req', '-new', '-newkey', 'rsa:2048', '-nodes',
    '-subj', '/CN=localhost', '-keyout', leafKey, '-out', csr)
  writeFileSync(ext, [
    'basicConstraints=critical,CA:FALSE',
    'keyUsage=critical,digitalSignature,keyEncipherment',
    'extendedKeyUsage=serverAuth',
    'subjectAltName=DNS:localhost',
    'subjectKeyIdentifier=hash',
    'authorityKeyIdentifier=keyid:always',
    '',
  ].join('\n'), { mode: 0o600 })
  command('openssl', 'x509', '-req', '-in', csr, '-CA', ca, '-CAkey', caKey,
    '-set_serial', '1', '-out', leaf, '-days', '1', '-sha256', '-extfile', ext)
  rmSync(caKey)
  command('openssl', 'verify', '-x509_strict', '-purpose', 'sslserver',
    '-verify_hostname', 'localhost', '-CAfile', ca, leaf)
  const rootCert = new X509Certificate(readFileSync(ca))
  const serverCert = new X509Certificate(readFileSync(leaf))
  assert.ok(serverCert.checkIssued(rootCert))
  assert.ok(serverCert.verify(rootCert.publicKey))
  console.log('PASS: freshly issued server certificate chains to the disposable CA and matches localhost.')
  phase = 'isolated listener'
  server = createServer({ key: readFileSync(leafKey), cert: readFileSync(leaf) }, (req, res) => {
    if (req.url !== probePath) {
      if (!appReady) return res.writeHead(404).end()
      void serveApp(req, res).catch(() => { if (!res.headersSent) res.writeHead(500); res.end() })
      return
    }
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }).end(marker)
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(5174, '127.0.0.1', resolve))
  mkdirSync(nss, { recursive: true, mode: 0o700 })
  command('certutil', '-N', '-d', 'sql:' + nss, '--empty-password')
  phase = 'negative trust control'
  await expectCertificateError(origin + probePath, 'ERR_CERT_AUTHORITY_INVALID')
  phase = 'isolated NSS trust'
  command('certutil', '-A', '-d', 'sql:' + nss, '-n', 'CodeVerdict disposable localhost CA',
    '-t', 'C,,', '-i', ca)
  console.log('PASS: Chromium ' + await navigate(origin + probePath) + ' validated trusted HTTPS and returned HTTP 200.')
  phase = 'wrong hostname control'
  await expectCertificateError('https://127.0.0.1:5174' + probePath, 'ERR_CERT_COMMON_NAME_INVALID')
  if (acceptance) {
    phase = 'authenticated browser acceptance'
    appReady = true
    const browser = await chromium.launch({
      headless: true,
      env: { ...process.env, HOME: work, XDG_DATA_HOME: join(work, '.local', 'share') },
    })
    try {
      const results = teacherAcceptance ? await (await import('./teacher-acceptance.mjs')).runTeacherAcceptance(browser) : await runAcceptance(browser)
      if (results.failed || (!teacherAcceptance && results.blocked)) process.exitCode = 1
    } finally {
      await browser.close()
    }
  }
} catch (error) {
  const safeDetail = typeof error?.message === 'string' &&
    /^(Unexpected browser result: ERR_[A-Z0-9_]+|Chrome unexpectedly accepted the negative control|(?:openssl|certutil) exited with status \d+)$/.test(error.message)
    ? error.message : errorCode(error)
  console.error('BLOCKED [' + phase + ']: ' + safeDetail)
  process.exitCode = 1
} finally {
  if (server?.listening) await new Promise(resolve => server.close(resolve))
  rmSync(work, { recursive: true, force: true })
}
