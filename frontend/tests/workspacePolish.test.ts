import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { sessionRedirect, type SessionState } from '../src/auth/session.ts'
import { studentNavigation, teacherNavigation, adminNavigation } from '../src/routes/navigation.ts'
import { workspaceTrail } from '../src/routes/trail.ts'
import { countdown, urgency, formatDate } from '../src/utils/display.ts'
import { remainingSecondsFromServerClock } from '../src/api/studentWorkspace.ts'

describe('workspace session decisions', () => {
  const student: SessionState = { status: 'authenticated', user: { role: 'Student', id: '1', email: 'mock@example.test' } }
  it('waits for a confirmed session on entry and protected routes', () => {
    for (const state of [{ status: 'loading' }, { status: 'unavailable', message: 'Offline' }] as const) {
      assert.equal(sessionRedirect(state), null)
      assert.equal(sessionRedirect(state, 'Admin'), null)
    }
  })
  it('keeps an authorized deep link and redirects stale role routes and sign-in pages', () => {
    assert.equal(sessionRedirect(student, 'Student'), null)
    assert.equal(sessionRedirect(student, 'Teacher'), '/student/tests')
    assert.equal(sessionRedirect(student), '/student/tests')
    assert.equal(sessionRedirect({ status: 'signedOut' }, 'Admin'), '/auth/admin-login')
    assert.equal(sessionRedirect({ status: 'signedOut' }), null)
  })
})

describe('assessment display', () => {
  it('uses elapsed time and clamps beyond the deadline', () => {
    const time = (ms: number) => remainingSecondsFromServerClock('2026-12-31T01:05:01Z', '2026-12-31T00:00:00Z', ms)!
    assert.equal(countdown(time(0)), '01:05:01')
    assert.equal(urgency(time(3600000)), 'normal')
    assert.equal(urgency(time(3601000)), 'warning')
    assert.equal(urgency(time(3841000)), 'critical')
    assert.equal(countdown(time(4000000)), '00:00:00')
  })
  it('formats equivalent instants consistently', () => {
    assert.equal(formatDate('2026-12-31T05:00:00+05:00'), formatDate('2026-12-31T00:00:00Z'))
    assert.equal(formatDate('invalid'), 'Unavailable')
  })
})

it('routes Back to known parents without exposing resource IDs as labels', () => {
  assert.deepEqual(workspaceTrail('/student/tests/t/problems/p', studentNavigation),
    { parent: { to: '/student/tests/t', label: 'Assessment' }, label: 'Solve' })
  assert.equal(workspaceTrail('/teacher/tests/t/participants', teacherNavigation).parent?.to, '/teacher/tests/t')
  assert.equal(workspaceTrail('/admin/students/import', adminNavigation).parent?.to, '/admin/users')
  assert.equal(workspaceTrail('/tests/id/results', studentNavigation).parent?.to, '/student/tests')
  assert.equal(workspaceTrail('/teacher/problems', teacherNavigation).parent, null)
})

it('sends only a recheck signal and cleans up cross-tab listeners', async () => {
  const { announceSessionChange, watchSession } = await import('../src/auth/sessionEvents.ts')
  const sent: unknown[] = []
  const channels = new Set<MockChannel>()
  class MockChannel {
    onmessage?: () => void
    constructor() { channels.add(this) }
    postMessage(message: unknown) { sent.push(message); channels.forEach(channel => channel.onmessage?.()) }
    close() { channels.delete(this) }
  }
  const browser = Object.assign(new EventTarget(), { BroadcastChannel: MockChannel })
  const doc = Object.assign(new EventTarget(), { hidden: true })
  const previous = globalThis.BroadcastChannel
  Object.assign(globalThis, { window: browser, document: doc, BroadcastChannel: MockChannel })
  try {
    let checks = 0
    const stop = watchSession(() => { checks++ })
    announceSessionChange()
    assert.deepEqual(sent, ['refresh'])
    doc.dispatchEvent(new Event('visibilitychange'))
    assert.equal(checks, 1)
    doc.hidden = false
    doc.dispatchEvent(new Event('visibilitychange'))
    assert.equal(checks, 2)
    stop()
    doc.dispatchEvent(new Event('visibilitychange'))
    assert.equal(checks, 2)
    assert.equal(channels.size, 0)
  } finally {
    globalThis.BroadcastChannel = previous
    Reflect.deleteProperty(globalThis, 'window')
    Reflect.deleteProperty(globalThis, 'document')
  }
})
