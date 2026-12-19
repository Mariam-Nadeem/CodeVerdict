import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { filterSubmissions, type SubmissionSummary } from '../src/pages/teacher/submissionModel.ts'

const records: SubmissionSummary[] = [
  { id: 'sub-1', student: 'A. Student', problem: 'Graph Paths', status: 'finished', verdict: 'Accepted', score: 10, flags: [] },
  { id: 'sub-2', student: 'B. Student', problem: 'Graph Paths', status: 'running', verdict: null, score: null, flags: ['review'] },
  { id: 'sub-3', student: 'C. Student', problem: 'Array Sum', status: 'finished', verdict: 'Wrong Answer', score: 4, flags: ['review', 'disagreement'] },
]

const defaults = { query: '', status: 'all', verdict: 'all', reviewFlags: 'all' } as const

describe('Teacher submission list model', () => {
  it('searches documented student and problem fields without searching unrelated values', () => {
    assert.deepEqual(filterSubmissions(records, { ...defaults, query: 'graph' }).map(({ id }) => id), ['sub-1', 'sub-2'])
    assert.deepEqual(filterSubmissions(records, { ...defaults, query: 'b. student' }).map(({ id }) => id), ['sub-2'])
    assert.deepEqual(filterSubmissions(records, { ...defaults, query: 'sub-2' }), [])
  })

  it('combines state, verdict and review-flag filters', () => {
    assert.deepEqual(filterSubmissions(records, {
      ...defaults,
      status: 'finished',
      verdict: 'Wrong Answer',
      reviewFlags: 'withFlags',
    }).map(({ id }) => id), ['sub-3'])
    assert.deepEqual(filterSubmissions(records, { ...defaults, reviewFlags: 'withoutFlags' }).map(({ id }) => id), ['sub-1'])
  })

  it('returns an empty result for an empty list without creating records', () => {
    assert.deepEqual(filterSubmissions([], defaults), [])
  })
})
