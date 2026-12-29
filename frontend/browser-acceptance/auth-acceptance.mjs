import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { access, readFile, writeFile } from 'node:fs/promises'
import http from 'node:http'
import { extname, resolve, sep } from 'node:path'

export const origin = 'https://localhost:5174'
const fixture = process.env.CV_AUTH_PROJECT
const validFixture = /^cvauth[a-z0-9]{12}$/.test(fixture ?? '')
const expiryRoot = '/tmp/' + fixture + '-expiry'
const canExpire = validFixture && process.env.CV_ACCEPT_EXPIRY_ROOT === expiryRoot
const gateway = 'http://gateway:3000'
const mailpit = 'http://gateway:8025'
const root = '/frontend'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2' }
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const password = () => randomBytes(24).toString('hex')
const account = (key, role, secret = password()) => ({
  key, role, secret, email: key + '.' + fixture + '@example.test',
  portal: role === 'Admin' ? '/auth/admin-login' : '/auth/login',
  home: { Admin: '/admin/overview', Teacher: '/teacher/problems', Student: '/student/tests' }[role],
})

export async function serveApp(req, res) {
  if (!validFixture) return res.writeHead(503).end()
  const url = new URL(req.url, origin)
  if (url.origin !== origin) return res.writeHead(400).end()
  if (url.pathname.startsWith('/api/v1/')) {
    const upstream = http.request(gateway + url.pathname + url.search,
      { method: req.method, headers: req.headers }, response => {
        res.writeHead(response.statusCode, response.headers)
        response.pipe(res)
      })
    upstream.once('error', () => res.writeHead(502).end())
    req.pipe(upstream)
    return
  }
  if (req.method !== 'GET') return res.writeHead(405).end()
  const path = extname(url.pathname) ? resolve(root, '.' + url.pathname) : joinIndex()
  if (!path.startsWith(root + sep)) return res.writeHead(403).end()
  try {
    const bytes = await readFile(path)
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' })
    res.end(bytes)
  } catch {
    res.writeHead(404).end()
  }
}

function joinIndex() { return root + '/index.html' }

async function expireFixtureRecord(request) {
  if (!canExpire || !/^(session-(Admin|Teacher|Student)|reset-Admin)$/.test(request)) {
    throw new Error('AUTH_EXPIRY_FIXTURE_UNAVAILABLE')
  }
  await writeFile(expiryRoot + '/request-' + request, '', { flag: 'wx', mode: 0o600 })
  for (let attempt = 0; attempt < 80; attempt++) {
    if (await access(expiryRoot + '/done-' + request).then(() => true, () => false)) return
    await sleep(250)
  }
  throw new Error('AUTH_EXPIRY_FIXTURE_UNAVAILABLE')
}

const fullUrl = path => origin + path
const apiPath = path => '/api/v1' + path
function waitResponse(p, method, path) {
  return p.waitForResponse(r => {
    const url = new URL(r.url())
    return url.origin === origin && url.pathname === apiPath(path) && r.request().method() === method
  }, { timeout: 9000 })
}
function button(p, name) { return p.getByRole('button', { name, exact: true }) }
function field(p, name) { return p.locator('input[name="' + name + '"]:visible') }
async function show(p, text) { await p.getByText(text, { exact: false }).first().waitFor({ timeout: 8000 }) }
async function open(p, path) { await p.goto(path.startsWith(origin + '/') ? path : fullUrl(path), { timeout: 12000 }) }
async function request(p, method, path, action) {
  const response = waitResponse(p, method, path)
  const [r] = await Promise.all([response, action()])
  return r
}
function valueFromLink(link) { return new URLSearchParams(new URL(link).hash.slice(1)).get('token') }

async function messages(email, subject) {
  const r = await fetch(mailpit + '/api/v1/messages', { signal: AbortSignal.timeout(3000) })
  if (!r.ok) throw new Error('CATCHER_UNAVAILABLE')
  const body = await r.json()
  return body.messages.filter(m => m.Subject.includes(subject) && m.To.some(t => t.Address === email))
}

async function emailLink(email, subject, route, previous = new Set()) {
  for (let i = 0; i < 50; i++) {
    const found = (await messages(email, subject)).find(m => !previous.has(m.ID))
    if (found) {
      assert.match(found.ID, /^[A-Za-z0-9_-]+$/)
      const raw = await (await fetch(mailpit + '/api/v1/message/' + found.ID, { signal: AbortSignal.timeout(3000) })).json()
      const link = raw.Text.split(/\s+/).find(s => s.startsWith(origin + route + '#token='))
      if (!link || !/^[\w-]{43}$/.test(valueFromLink(link) ?? '')) throw new Error('MISSING_SYNTHETIC_LINK')
      return { link, id: found.ID }
    }
    await sleep(300)
  }
  throw new Error('SYNTHETIC_EMAIL_TIMEOUT')
}

export async function runAcceptance(browser) {
  if (!validFixture || !process.env.CV_ACCEPT_ADMIN_PASSWORD) throw new Error('UNVERIFIED_FIXTURE')
  const health = await (await fetch(gateway + '/api/v1/health', { signal: AbortSignal.timeout(3000) })).json()
  assert.equal(health.status, 'ok')
  assert.equal(health.runner, 'disabled')
  assert.equal(health.queue, 'disabled')
  assert.equal((await fetch(mailpit + '/api/v1/messages', { signal: AbortSignal.timeout(3000) })).status, 200)

  const totals = { passed: 0, failed: 0, blocked: 0, skipped: 0 }
  const contexts = []
  async function newPage() {
    const context = await browser.newContext({ serviceWorkers: 'block' })
    contexts.push(context)
    await context.route('**/*', route => new URL(route.request().url()).origin === origin
      ? route.continue() : route.abort())
    return context.newPage()
  }
  async function test(label, fn, prerequisite = true) {
    if (!prerequisite) {
      totals.blocked++
      console.log('BLOCKED ' + label + ' [prerequisite]')
      return false
    }
    try {
      await fn()
      totals.passed++
      console.log('PASS ' + label)
      return true
    } catch (error) {
      totals.failed++
      const detail = error?.name === 'TimeoutError' ? 'timeout'
        : ['CATCHER_UNAVAILABLE', 'MISSING_SYNTHETIC_LINK', 'SYNTHETIC_EMAIL_TIMEOUT', 'SECOND_FRAGMENT_NOT_USED',
          'AUTH_EXPIRY_FIXTURE_UNAVAILABLE'].includes(error?.message) ? error.message
          : Number.isInteger(error?.actual) && Number.isInteger(error?.expected)
            ? 'HTTP or count expected ' + error.expected + ', received ' + error.actual
            : 'assertion or browser operation failed'
      console.log('FAIL ' + label + ' [' + detail + ']')
      return false
    }
  }

  const admin = account('admin', 'Admin', process.env.CV_ACCEPT_ADMIN_PASSWORD)
  admin.email = 'admin@example.test'
  const teacher = account('teacher', 'Teacher')
  const student = account('student', 'Student')
  const invitedStudent = account('invited', 'Student')

  async function login(p, user, { portal = user.portal, secret = user.secret, status = 201 } = {}) {
    await open(p, portal)
    await field(p, 'email').fill(user.email)
    await field(p, 'password').fill(secret)
    const endpoint = portal === '/auth/admin-login' ? '/admin/sessions' : '/sessions'
    const submit = portal === '/auth/admin-login' ? 'Sign in as Admin' : 'Sign in'
    const r = await request(p, 'POST', endpoint, () => button(p, submit).click())
    assert.equal(r.status(), status)
    if (status === 201) await p.waitForURL(fullUrl(user.home), { timeout: 8000 })
    else if (status === 401) await show(p, 'Sign-in failed')
  }

  async function invite(p, user) {
    await open(p, '/admin/users')
    await p.locator('#admin-invite-name').fill(user.role + ' acceptance fixture')
    await p.locator('#admin-invite-email').fill(user.email)
    await p.locator('#admin-invite-role').selectOption(user.role)
    assert.equal((await request(p, 'POST', '/admin/users', () => button(p, 'Send invitation').click())).status(), 201)
    return emailLink(user.email, 'invitation', '/invite')
  }

  async function openLink(p, link, submit) {
    let mutations = 0
    const count = req => { if (req.method() === 'POST') mutations++ }
    p.on('request', count)
    try {
      await open(p, link)
      await button(p, submit).waitFor()
      await p.waitForFunction(() => !window.location.hash)
      assert.equal(mutations, 0)
    } finally {
      p.off('request', count)
    }
  }

  async function submitPassword(p, newSecret, buttonName, endpoint, status) {
    await field(p, 'password').fill(newSecret)
    await field(p, 'confirmPassword').fill(newSecret)
    assert.equal((await request(p, 'POST', endpoint, () => button(p, buttonName).click())).status(), status)
  }

  async function resetEmail(p, user) {
    const previous = new Set((await messages(user.email, 'password')).map(m => m.ID))
    await open(p, '/auth/forgot-password')
    await field(p, 'email').fill(user.email)
    assert.equal((await request(p, 'POST', '/password-resets', () => button(p, 'Request reset link').click())).status(), 202)
    await show(p, 'If this address is eligible')
    return emailLink(user.email, 'password', '/reset', previous)
  }

  const adminPage = await newPage()
  admin.active = await test('Admin login and role destination', () => login(adminPage, admin))
  for (const user of [teacher, invitedStudent]) {
    user.active = await test(user.role + ' invitation, explicit activation and completed UI', async () => {
      const { link } = await invite(adminPage, user)
      const p = await newPage()
      await openLink(p, link, 'Accept invitation')
      await submitPassword(p, user.secret, 'Accept invitation', '/invitations/accept', 200)
      await show(p, 'Your invitation was accepted')
      assert.equal(await button(p, 'Accept invitation').count(), 0)
      const replay = await newPage()
      await openLink(replay, link, 'Accept invitation')
      await submitPassword(replay, user.secret, 'Accept invitation', '/invitations/accept', 422)
      await show(replay, 'This link is no longer usable')
    }, admin.active)
  }

  const registration = await newPage()
  let initialVerify, resendVerify
  const registered = await test('Student registration and duplicate-registration privacy', async () => {
    async function submitRegistration() {
      await open(registration, '/auth/register')
      await field(registration, 'email').fill(student.email)
      await field(registration, 'password').fill(student.secret)
      await field(registration, 'confirmPassword').fill(student.secret)
      const r = await request(registration, 'POST', '/registrations', () => button(registration, 'Create account').click())
      assert.equal(r.status(), 202)
      await show(registration, 'If this address can be registered')
      return r.json()
    }
    const first = await submitRegistration()
    initialVerify = await emailLink(student.email, 'Verify', '/verify')
    const duplicate = await submitRegistration()
    assert.equal(JSON.stringify(first) === JSON.stringify(duplicate), true)
  })
  const resent = await test('Student resend verification email', async () => {
    await open(registration, '/auth/verify-email')
    await field(registration, 'email').fill(student.email)
    assert.equal((await request(registration, 'POST', '/verifications', () => button(registration, 'Resend verification email').click())).status(), 202)
    resendVerify = await emailLink(student.email, 'Verify', '/verify', new Set([initialVerify.id]))
  }, registered)
  await test('Same-tab verification link replacement', async () => {
    const p = await newPage()
    await openLink(p, initialVerify.link, 'Verify email')
    await p.evaluate(hash => { window.location.hash = hash }, new URL(resendVerify.link).hash)
    await p.waitForFunction((token) => {
      const field = document.querySelector('input[name=token]')
      return field?.value === token && !window.location.hash
    }, valueFromLink(resendVerify.link), { timeout: 8000 }).catch(() => {
      throw new Error('SECOND_FRAGMENT_NOT_USED')
    })
  }, resent)
  await test('Wrong-purpose verification token cannot reset a password', async () => {
    const p = await newPage()
    await openLink(p, initialVerify.link.replace('/verify#', '/reset#'), 'Reset password')
    await submitPassword(p, password(), 'Reset password', '/password-resets/confirm', 422)
    await show(p, 'This link is no longer usable')
  }, registered)
  student.active = await test('Student email verification, canonical route, refresh, explicit single-use submission', async () => {
    const { link } = resendVerify ?? initialVerify
    const p = await newPage()
    const canonical = link.replace('/verify#', '/auth/verify-email#')
    await openLink(p, canonical, 'Verify email')
    await p.reload()
    await show(p, 'This verification link is missing or invalid')
    await openLink(p, link, 'Verify email')
    let posts = 0
    p.on('request', req => { if (req.method() === 'POST' && new URL(req.url()).pathname === '/api/v1/verifications/confirm') posts++ })
    assert.equal((await request(p, 'POST', '/verifications/confirm', () =>
      p.locator('form').first().evaluate(form => { form.requestSubmit(); form.requestSubmit() }))).status(), 204)
    await show(p, 'Your email has been verified')
    assert.equal(posts, 1)
    assert.equal(await button(p, 'Verify email').count(), 0)
    await openLink(p, link, 'Verify email')
    assert.equal((await request(p, 'POST', '/verifications/confirm', () => button(p, 'Verify email').click())).status(), 422)
  }, registered)

  for (const user of [teacher, student]) {
    user.page = await newPage()
    user.active = await test(user.role + ' login and role destination', () => login(user.page, user), user.active)
  }
  admin.page = adminPage
  if (canExpire) {
    // Use the sessions opened by the login scenarios. A separate fixture run
    // keeps the expiry checks outside the password-recovery rate-limit budget.
    for (const user of [admin, teacher, student]) {
      await test(user.role + ' expired session is rejected', async () => {
        const p = user.page
        await open(p, user.home)
        await p.waitForURL(fullUrl(user.home))
        await expireFixtureRecord('session-' + user.role)
        const me = waitResponse(p, 'GET', '/me')
        await p.reload()
        assert.equal((await me).status(), 401)
        await p.waitForURL(fullUrl(user.portal))
      }, user.active)
    }
    await test('Expired reset token is rejected', async () => {
      const p = await newPage()
      const { link } = await resetEmail(p, admin)
      await openLink(p, link, 'Reset password')
      await expireFixtureRecord('reset-Admin')
      await submitPassword(p, password(), 'Reset password', '/password-resets/confirm', 422)
      await show(p, 'This link is no longer usable')
    }, admin.active)
    for (const ctx of contexts) await ctx.close()
    console.log('TOTAL ' + JSON.stringify(totals))
    return totals
  }
  for (const user of [admin, teacher, student]) {
    const { role } = user
    await test(role + ' restores session and denies foreign workspace', async () => {
      const p = user.page
      await open(p, user.home)
      await p.reload()
      await p.waitForURL(fullUrl(user.home))
      await open(p, role === 'Admin' ? '/teacher/problems' : '/admin/users')
      await p.waitForURL(fullUrl(user.home))
    }, user.active)
    await test(role + ' invalid credentials and wrong portal', async () => {
      const p = await newPage()
      await login(p, user, { secret: password(), status: 401 })
      await login(p, user, { portal: role === 'Admin' ? '/auth/login' : '/auth/admin-login', status: 401 })
    }, user.active)
    const recovered = await test(role + ' password recovery, old password denial and session revocation', async () => {
      const second = await newPage()
      await login(second, user)
      const reset = await newPage()
      const { link } = await resetEmail(reset, user)
      await openLink(reset, link, 'Reset password')
      const newSecret = password()
      await submitPassword(reset, newSecret, 'Reset password', '/password-resets/confirm', 204)
      await show(reset, 'Your password has been reset')
      assert.equal(await button(reset, 'Reset password').count(), 0)
      for (const p of [second, user.page]) {
        await open(p, user.home)
        await p.waitForURL(fullUrl(user.portal))
      }
      await login(reset, user, { status: 401 })
      user.secret = newSecret
      await login(reset, user)
      user.page = reset
      await openLink(second, link.replace('/reset#', '/auth/reset-password#'), 'Reset password')
      await submitPassword(second, password(), 'Reset password', '/password-resets/confirm', 422)
      await show(second, 'This link is no longer usable')
    }, user.active)
    await test(role + ' logout returns to correct portal', async () => {
      const p = user.page
      assert.equal((await request(p, 'DELETE', '/sessions/current', () => button(p, 'Sign out').click())).status(), 204)
      await p.waitForURL(fullUrl(user.portal))
      await open(p, user.home)
      await p.waitForURL(fullUrl(user.portal))
    }, recovered)
    await test(role + ' expired session is rejected', () => expireFixtureRecord('session-' + role), false)
  }

  await test('Missing and malformed email fragments across aliases', async () => {
    const p = await newPage()
    for (const path of ['/invite', '/verify', '/reset', '/auth/accept-invitation', '/auth/verify-email', '/auth/reset-password']) {
      for (const hash of ['', '#token=invalid']) {
        await open(p, path + hash)
        await show(p, 'link is missing or invalid')
        assert.equal(new URL(p.url()).hash.length, 0)
      }
    }
  })

  await test('Auth request errors (simulated network, 503, 429, and malformed success)', async () => {
    const p = await newPage()
    for (const [status, code, notice] of [
      [0, null, 'CodeVerdict could not be reached'],
      [503, 'MAIL_UNAVAILABLE', 'Email delivery is temporarily unavailable'],
      [500, 'INTERNAL_ERROR', 'The authentication service is temporarily unavailable'],
      [429, 'THROTTLED', 'Try again in 30 seconds'],
      [202, null, 'The authentication service returned an unexpected response'],
    ]) {
      const pattern = fullUrl('/api/v1/password-resets')
      await p.route(pattern, route => status === 0 ? route.abort() :
        route.fulfill({ status, headers: { 'Retry-After': '30' },
          json: code ? { error: { code, message: 'simulated error' } } : { message: 17 } }))
      await open(p, '/auth/forgot-password')
      await field(p, 'email').fill('synthetic@example.test')
      await button(p, 'Request reset link').click()
      await show(p, notice)
      await p.unroute(pattern)
    }
  })
  await test('Inline validation sends no login request', async () => {
    const p = await newPage()
    let posts = 0
    p.on('request', req => { if (req.method() === 'POST') posts++ })
    await open(p, '/auth/login')
    await button(p, 'Sign in').click()
    await show(p, 'Enter your email address')
    assert.equal(posts, 0)
  })
  await test('Cross-tab CSRF rotation and one retry', async () => {
    const p = await newPage()
    await open(p, '/auth/login')
    await p.waitForLoadState('networkidle')
    const second = await p.context().newPage()
    await open(second, '/auth/login')
    await second.waitForLoadState('networkidle')
    const statuses = []
    p.on('response', r => { if (new URL(r.url()).pathname === '/api/v1/sessions') statuses.push(r.status()) })
    await field(p, 'email').fill('unknown.' + fixture + '@example.test')
    await field(p, 'password').fill(password())
    await button(p, 'Sign in').click()
    await show(p, 'Sign-in failed')
    assert.equal(statuses.join(','), '403,401')
  })
  await test('Expired reset token is rejected', () => expireFixtureRecord('reset-Admin'), false)
  for (const ctx of contexts) await ctx.close()
  console.log('TOTAL ' + JSON.stringify(totals))
  return totals
}
