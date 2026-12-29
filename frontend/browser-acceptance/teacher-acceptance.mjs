import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { origin } from './auth-acceptance.mjs'

export async function runTeacherAcceptance(browser) {
  const fixture = process.env.CV_AUTH_PROJECT
  assert.match(fixture ?? '', /^cvauth[a-z0-9]{12}$/)
  const counts = { passed: 0, failed: 0, blocked: 0, skipped: 0 }
  let stage = 'setup', problemId, testId
  const secret = randomBytes(24).toString('hex')
  const email = `teacher.${fixture}@example.test`
  const context = await browser.newContext({ serviceWorkers: 'block' })
  await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
  const p = await context.newPage()
  p.setDefaultTimeout(12000)
  const go = path => p.goto(origin + path)
  const button = name => p.getByRole('button', { name, exact: true })
  async function mutation(method, path, action, status) {
    const wait = p.waitForResponse(r => r.request().method() === method && new URL(r.url()).pathname === '/api/v1' + path)
    const [response] = await Promise.all([wait, action()])
    assert.equal(response.status(), status)
    return response.status() === 204 ? null : response.json()
  }
  async function api(method, path, body) {
    return p.evaluate(async ({ method, path, body }) => {
      const me = await fetch('/api/v1/me', { credentials: 'include' })
      const response = await fetch('/api/v1' + path, { method, credentials: 'include', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': me.headers.get('X-CSRF-Token') }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
      return { status: response.status, body: response.status === 204 ? null : await response.json() }
    }, { method, path, body })
  }
  async function scenario(name, fn) {
    stage = name
    await fn()
    counts.passed++; console.log('PASS: Teacher ' + name)
  }
  try {
    await go('/auth/admin-login')
    await p.locator('input[name=email]').fill('admin@example.test')
    await p.locator('input[name=password]').fill(process.env.CV_ACCEPT_ADMIN_PASSWORD)
    await mutation('POST', '/admin/sessions', () => button('Sign in as Admin').click(), 201)
    assert.equal((await api('POST', '/admin/users', { name: 'Synthetic Teacher', email, role: 'Teacher' })).status, 201)
    let link
    for (let i = 0; i < 60 && !link; i++) {
      const messages = await (await fetch('http://gateway:8025/api/v1/messages')).json()
      const message = messages.messages.find(m => m.To.some(t => t.Address === email))
      if (message) {
        const detail = await (await fetch('http://gateway:8025/api/v1/message/' + message.ID)).json()
        link = detail.Text.split(/\s+/).find(value => value.startsWith(origin + '/invite#token='))
      }
      if (!link) await new Promise(resolve => setTimeout(resolve, 250))
    }
    assert.ok(link)
    await api('DELETE', '/sessions/current')
    await p.goto(link)
    await p.locator('input[name=password]').fill(secret)
    await p.locator('input[name=confirmPassword]').fill(secret)
    await mutation('POST', '/invitations/accept', () => button('Accept invitation').click(), 200)
    await go('/auth/login')
    await p.locator('input[name=email]').fill(email)
    await p.locator('input[name=password]').fill(secret)
    await mutation('POST', '/sessions', () => button('Sign in').click(), 201)
    await p.waitForURL(origin + '/teacher/problems')
    console.log('SETUP: isolated synthetic Teacher authenticated; normal accounts untouched.')
    await scenario('bank empty state and real settings', async () => {
      await p.getByRole('heading', { name: 'Your problem bank is ready' }).waitFor()
      const settings = await api('GET', '/teacher/settings')
      assert.equal(settings.status, 200); assert.ok(settings.body.enabledLanguages.length)
    })
    await scenario('create problem wizard and Markdown preview persist a real draft', async () => {
      await go('/teacher/problems/new')
      await p.locator('#problem-title').fill('Sum of Two Numbers')
      await p.locator('#problem-difficulty').selectOption('Easy')
      await p.locator('#problem-statement').fill('# Sum\nAdd **two** integers.')
      await button('Preview').click()
      assert.equal(await p.locator('#problem-statement').count(), 0)
      await p.getByRole('heading', { name: 'Sum', exact: true }).waitFor()
      await button('Write').click()
      await p.locator('#problem-input-format').fill('Two integers a and b')
      await p.locator('#problem-output-format').fill('The sum a+b')
      await p.locator('#problem-constraints').fill('-100 <= a,b <= 100')
      await button('Next').click()
      await p.locator('#problem-time-ms').fill('1000')
      await p.locator('#problem-memory-mib').fill('64')
      await p.locator('#problem-marks').fill('10')
      await button('Next').click()
      for (const input of await p.locator('textarea').all()) await input.fill('synthetic starter')
      await button('Next').click()
      const saved = await mutation('POST', '/problems', () => button('Create problem draft').click(), 201)
      problemId = saved.id
      await p.waitForURL(origin + '/teacher/problems/' + problemId + '/edit')
      await p.locator('#edit-problem-title').waitFor()
      assert.equal(await p.locator('#edit-problem-title').inputValue(), 'Sum of Two Numbers')
    })
    await scenario('edit and reload full problem configuration', async () => {
      await p.locator('#edit-marking-notes').fill('Synthetic marking note')
      await p.locator('#edit-comparison').selectOption('float')
      await p.locator('#edit-absTol').fill('0.001')
      await p.locator('#edit-relTol').fill('0')
      await p.locator('#edit-starter-Python').fill('print(sum(map(int, input().split())))')
      await mutation('PATCH', '/problems/' + problemId, () => button('Save new draft version').click(), 200)
      await p.reload()
      await p.locator('#edit-marking-notes').waitFor()
      assert.equal(await p.locator('#edit-marking-notes').inputValue(), 'Synthetic marking note')
      assert.equal(await p.locator('#edit-absTol').inputValue(), '0.001')
      assert.match(await p.locator('#edit-starter-Python').inputValue(), /sum/)
    })
    await scenario('public and hidden case creation', async () => {
      await go('/teacher/problems/' + problemId + '/cases')
      for (const visibility of ['public', 'hidden']) {
        await p.locator('#case-visibility').selectOption(visibility)
        await p.locator('#case-input').fill('2 3')
        await p.locator('#case-expected').fill('5\n')
        await p.locator('#case-weight').fill('1')
        await mutation('POST', '/problems/' + problemId + '/cases', () => button('Add case to draft').click(), 201)
        await p.getByRole('heading', { name: /^Cases · version/ }).waitFor()
      }
      assert.equal(await p.locator('article.temporary-case').count(), 2)
    })
    await scenario('case editing and versioned deletion', async () => {
      const article = p.locator('article.temporary-case').first()
      const id = await article.locator('strong').first().innerText()
      await article.getByRole('button', { name: 'Edit', exact: true }).click()
      await p.locator('[id^="case-edit-weight-"]').fill('2')
      await mutation('PATCH', '/problems/' + problemId + '/cases/' + id, () => button('Save case').click(), 200)
      await p.getByRole('heading', { name: /^Cases · version/ }).waitFor()
      const first = p.locator('article.temporary-case').first()
      const currentId = await first.locator('strong').first().innerText()
      await first.getByRole('button', { name: 'Delete', exact: true }).click()
      await mutation('DELETE', '/problems/' + problemId + '/cases/' + currentId, () => button('Confirm delete').click(), 204)
      await p.getByRole('heading', { name: /^Cases · version/ }).waitFor()
      assert.equal(await p.locator('article.temporary-case').count(), 1)
    })
    await scenario('bulk cases import persists real coverage', async () => {
      const cases = Array.from({ length: 10 }, (_, i) => ({ visibility: i < 2 ? 'public' : 'hidden', input: `${i} 1`, expected: String(i + 1) + '\n', weight: 1, edge: i === 2, maxSize: i === 3 }))
      await p.locator('#case-import-file').setInputFiles({ name: 'synthetic-cases.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(cases)) })
      await mutation('POST', '/problems/' + problemId + '/cases/import', () => button('Import cases').click(), 201)
      await p.getByRole('heading', { name: /^Cases · version/ }).waitFor()
      assert.equal(await p.locator('article.temporary-case').count(), 11)
    })
    await scenario('saved reference restores and execution-disabled response remains honest', async () => {
      await go('/teacher/problems/' + problemId + '/reference')
      await p.locator('#reference-language').selectOption('Python')
      await p.locator('#reference-source-fallback').fill('print(sum(map(int, input().split())))')
      await mutation('POST', '/problems/' + problemId + '/references', () => button('Save reference').click(), 201)
      await p.reload()
      await p.locator('#reference-language').waitFor()
      await p.waitForFunction(() => document.querySelector('#reference-language')?.value === 'Python')
      assert.match(await p.locator('#reference-source-fallback').inputValue(), /sum/)
      const response = await mutation('POST', '/problems/' + problemId + '/verify', () => button('Verify all cases').click(), 503)
      assert.equal(response.error.code, 'ENGINE_UNAVAILABLE')
      assert.equal(await button('Publish problem').isDisabled(), true)
    })
    await scenario('published-problems real empty state and independent test draft save', async () => {
      await go('/teacher/tests/new')
      await p.waitForFunction(() => document.querySelector('#test-problems option')?.textContent.includes('No eligible'))
      assert.equal(await p.locator('#test-problems').isDisabled(), true)
      await p.locator('#test-title').fill('Synthetic Sum Test')
      const local = date => date.toISOString().slice(0,16)
      await p.locator('#test-opens-at').fill(local(new Date(Date.now() + 3600000)))
      await p.locator('#test-closes-at').fill(local(new Date(Date.now() + 7200000)))
      await p.locator('#test-duration').fill('1800')
      await p.getByLabel('Python', { exact: true }).check()
      await p.locator('input[name=scoring][value=partial]').check()
      await p.locator('input[name=selection][value=best]').check()
      await p.locator('#test-join-mode').selectOption('Code')
      await p.locator('#test-access-code').fill('synthetic-sum')
      await p.locator('input[name=test-standings-enabled][value=no]').check()
      await p.locator('input[name=test-ai-feedback][value=no]').check()
      const saved = await mutation('POST', '/teacher/tests', () => button('Save test draft').click(), 201)
      testId = saved.id
      await p.waitForURL(origin + '/teacher/tests/' + testId)
    })
    await scenario('test configuration edits persist after refresh', async () => {
      await go('/teacher/tests/' + testId + '/edit')
      await p.locator('#test-title').waitFor()
      assert.equal(await p.locator('#test-title').inputValue(), 'Synthetic Sum Test')
      assert.equal(await p.locator('#test-duration').inputValue(), '1800')
      await p.locator('#test-title').fill('Synthetic Sum Test revised')
      await mutation('PATCH', '/teacher/tests/' + testId, () => button('Save test draft').click(), 200)
      await p.waitForURL(origin + '/teacher/tests/' + testId)
      await p.reload()
      await p.getByRole('heading', { name: 'Synthetic Sum Test revised', exact: true }).waitFor()
    })
    await scenario('test-to-submissions navigation and empty results', async () => {
      await p.getByRole('link', { name: 'Submissions and results' }).click()
      await p.waitForResponse(r => new URL(r.url()).pathname === `/api/v1/teacher/tests/${testId}/submissions`)
      assert.equal(await p.locator('main').getByText('Unavailable until integration', { exact: true }).count(), 0)
    })
    await scenario('responsive Teacher page remains usable', async () => {
      await p.setViewportSize({ width: 390, height: 844 })
      await go('/teacher/tests/' + testId + '/edit')
      await p.locator('#test-title').waitFor()
      assert.equal(await p.locator('#test-title').isVisible(), true)
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
    })
    for (const label of ['verified problem publication and eligible version selection', 'published test participation', 'real submission grading, rejudge, CSV and results release']) {
      counts.blocked++; console.log('BLOCKED: ' + label + ' requires enabled secure execution and real graded submissions.')
    }
  } catch (error) {
    counts.failed++
    console.log('FAIL: Teacher ' + stage + ' [' + (error?.code ?? error?.name ?? 'Error') + ']')
    if (typeof error?.actual === 'number' && typeof error?.expected === 'number') console.log(`Status/count actual=${error.actual} expected=${error.expected}`)
  } finally { await context.close() }
  console.log('TEACHER_ACCEPTANCE ' + JSON.stringify(counts))
  return counts
}
