import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { dashboardHomePath, signInPath, runAuthRequestAndRefresh, type SessionState } from '../src/auth/session.ts'

describe('session role redirects', () => {
  it('uses the Admin portal for signed-out Admin routes and Admin logout', () => {
    assert.equal(signInPath('Admin'), '/auth/admin-login')
    assert.equal(signInPath('Teacher'), '/auth/login')
    assert.equal(signInPath('Student'), '/auth/login')
  })
  it('routes each authenticated role to its own dashboard home', () => {
    assert.equal(dashboardHomePath('Admin'), '/admin/overview')
    assert.equal(dashboardHomePath('Teacher'), '/teacher/problems')
    assert.equal(dashboardHomePath('Student'), '/student/tests')
  })
})

describe('session synchronization after authentication requests', () => {
  it('refreshes the session after a successful auth request and returns the refreshed state', async () => {
    const calls: string[] = []
    const authenticated: SessionState = {
      status: 'authenticated',
      user: { id: 'user-1', email: 'teacher@example.edu', role: 'Teacher' },
    }

    const result = await runAuthRequestAndRefresh(
      async () => { calls.push('request') },
      async () => { calls.push('refresh'); return authenticated },
    )

    assert.deepEqual(calls, ['request', 'refresh'])
    assert.deepEqual(result, authenticated)
  })

  it('does not refresh session after an auth request fails', async () => {
    let refreshed = false
    await assert.rejects(runAuthRequestAndRefresh(
      async () => { throw new Error('request failed') },
      async () => { refreshed = true; return { status: 'signedOut' } },
    ))
    assert.equal(refreshed, false)
  })
})
