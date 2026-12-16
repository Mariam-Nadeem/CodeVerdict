import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { dashboardHomePath } from '../src/auth/session.ts'

describe('session role redirects', () => {
  it('routes each authenticated role to its own dashboard home', () => {
    assert.equal(dashboardHomePath('Admin'), '/admin/overview')
    assert.equal(dashboardHomePath('Teacher'), '/teacher/problems')
    assert.equal(dashboardHomePath('Student'), '/student/tests')
  })
})
