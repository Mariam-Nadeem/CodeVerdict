import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  filterTeacherTests,
  isValidTestWindow,
  matchesReleaseFilter,
  updateSubmissionCap,
  type TeacherTestSummary,
} from '../src/pages/teacher/testPageModel.ts'

const records: TeacherTestSummary[] = [
  { id: 't1', title: 'Algorithms', status: 'Upcoming', joinMode: 'Assigned', resultsReleased: false, standingsReleased: false },
  { id: 't2', title: 'Data Structures', status: 'Finished', joinMode: 'Code', resultsReleased: true, standingsReleased: false },
  { id: 't3', title: 'Practice', status: 'Active', joinMode: 'Both', resultsReleased: true, standingsReleased: true },
]

describe('Teacher test page model', () => {
  it('filters summaries by title, lifecycle, join mode and release state', () => {
    assert.deepEqual(filterTeacherTests(records, {
      query: 'data', status: 'Finished', joinMode: 'Code', release: 'results',
    }).map(({ id }) => id), ['t2'])
    assert.deepEqual(filterTeacherTests(records, {
      query: '', status: 'all', joinMode: 'all', release: 'both',
    }).map(({ id }) => id), ['t3'])
  })

  it('matches distinct result and standings release choices', () => {
    assert.equal(matchesReleaseFilter(records[0], 'none'), true)
    assert.equal(matchesReleaseFilter(records[1], 'standings'), false)
    assert.equal(matchesReleaseFilter(records[2], 'both'), true)
  })

  it('requires a populated opening time to precede the closing time', () => {
    assert.equal(isValidTestWindow('', ''), true)
    assert.equal(isValidTestWindow('2026-12-16T10:00', '2026-12-16T11:00'), true)
    assert.equal(isValidTestWindow('2026-12-16T11:00', '2026-12-16T10:00'), false)
    assert.equal(isValidTestWindow('2026-12-16T10:00', '2026-12-16T10:00'), false)
  })

  it('updates the selected problem cap using a captured input value after the event target is cleared', async () => {
    let currentTarget: { value: string } | null = { value: '3' }
    const capturedValue = currentTarget.value
    currentTarget = null
    await Promise.resolve()

    assert.equal(currentTarget, null)
    assert.deepEqual(updateSubmissionCap({ problemA: '2' }, 'problemB', capturedValue), {
      problemA: '2',
      problemB: '3',
    })
  })
})
