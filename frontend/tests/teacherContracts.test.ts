import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isTeacherTestLifecycleEligible, parsePage, parseTeacherProblem, parseTeacherTestConfiguration, parseTeacherTestDetail, parseTeacherTestPage } from '../src/api/teacherContracts.ts'

describe('Teacher API response contracts', () => {
  it('parses only problem list fields the backend returns', () => {
    assert.deepEqual(parseTeacherProblem({ id: 'p1', owner: 't1', version: 2, status: 'draft', title: 'Pair sum', tags: [], difficulty: 'easy', marks: 50 }), {
      id: 'p1', owner: 't1', version: 2, status: 'draft', title: 'Pair sum', tags: [], difficulty: 'easy',
    })
    assert.throws(() => parseTeacherProblem({ id: 'p1', owner: 't1', version: 1, status: 'published', title: 'Pair sum', tags: [], difficulty: 'easy' }))
  })

  it('parses list cursor and draft summary fields', () => {
    assert.deepEqual(parseTeacherTestPage({ items: [{ id: 't1', version: 1, title: 'Test', status: 'draft', opensAt: '2026-12-18T09:00:00.000Z', closesAt: '2026-12-18T10:00:00.000Z' }], nextCursor: 't1' }), {
      items: [{ id: 't1', version: 1, title: 'Test', status: 'Draft', opensAt: '2026-12-18T09:00:00.000Z', closesAt: '2026-12-18T10:00:00.000Z' }], nextCursor: 't1',
    })
    assert.deepEqual(parsePage({ items: [], nextCursor: null }, (value) => value), { items: [], nextCursor: null })
  })

  it('parses authoritative published and results-released lifecycle states', () => {
    assert.equal(parseTeacherTestPage({ items: [{ id: 't1', version: 2, title: 'Test', status: 'published', opensAt: '2026-12-18T09:00:00.000Z', closesAt: '2026-12-18T10:00:00.000Z' }, { id: 't2', version: 3, title: 'Closed', status: 'resultsReleased', opensAt: '2026-12-18T09:00:00.000Z', closesAt: '2026-12-18T10:00:00.000Z' }], nextCursor: null }).items.map((item) => item.status).join(','), 'Published,Results released')
    assert.throws(() => parseTeacherTestPage({ items: [{ id: 't1', version: 1, title: 'Test', status: 'active', opensAt: '', closesAt: '' }], nextCursor: null }))
  })

  it('only offers published assessments to read-only draft review', () => {
    assert.equal(isTeacherTestLifecycleEligible('Published'), true)
    assert.equal(isTeacherTestLifecycleEligible('Results released'), true)
    assert.equal(isTeacherTestLifecycleEligible('Draft'), false)
  })

  it('parses test detail release flags without exposing private access codes', () => {
    const detail = parseTeacherTestDetail({ id: 't1', version: 2, title: 'Test', status: 'draft', opensAt: '2026-12-18T09:00:00.000Z', closesAt: '2026-12-18T10:00:00.000Z', joinMode: 'both', resultsReleased: false, standingsReleased: false, accessCode: 'secret-code' })
    assert.deepEqual(detail, { id: 't1', version: 2, title: 'Test', status: 'Draft', opensAt: '2026-12-18T09:00:00.000Z', closesAt: '2026-12-18T10:00:00.000Z', joinMode: 'Both', resultsReleased: false, standingsReleased: false })
    assert.equal('accessCode' in detail, false)
  })

  it('parses owner-authorized access code while excluding password fields', () => {
    const configuration = parseTeacherTestConfiguration({ id: 't1', version: 2, title: 'Test', status: 'draft', opensAt: '2026-12-18T09:00:00.000Z', closesAt: '2026-12-18T10:00:00.000Z', joinMode: 'code', resultsReleased: false, standingsReleased: false, durationSeconds: 3600, scoring: 'partial', selection: 'best', wrongPenalty: null, standingsEnabled: true, allowAiFeedback: false, allowedLanguages: ['python'], problemVersionIds: [], submissionCaps: {}, assignedStudentIds: [], passwordRequired: true, accessCode: 'secret', password: 'secret' })
    assert.deepEqual(configuration.problemVersionIds, [])
    assert.equal(configuration.passwordRequired, true)
    assert.equal(configuration.accessCode, 'secret')
    assert.equal('password' in configuration, false)
  })
})
