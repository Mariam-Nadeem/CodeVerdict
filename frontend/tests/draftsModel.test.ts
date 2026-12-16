import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { filterTeacherDrafts, type TeacherDraftSummary } from '../src/pages/teacher/draftsModel.ts'

const drafts: TeacherDraftSummary[] = [
  { studentId: 'student-101', problemId: 'problem-graph', language: 'Python', savedAt: '2026-12-16T10:30:00Z' },
  { studentId: 'student-102', problemId: 'problem-array', language: 'C++', savedAt: '2026-12-16T11:15:00Z' },
]

describe('Teacher draft listing model', () => {
  it('matches student or problem identifiers case-insensitively', () => {
    assert.deepEqual(filterTeacherDrafts(drafts, 'STUDENT-101'), [drafts[0]])
    assert.deepEqual(filterTeacherDrafts(drafts, 'problem-array'), [drafts[1]])
  })

  it('returns all records for a blank query and no rows for an unmatched query', () => {
    assert.deepEqual(filterTeacherDrafts(drafts, '  '), drafts)
    assert.deepEqual(filterTeacherDrafts(drafts, 'unknown-id'), [])
  })

  it('keeps an empty source empty', () => {
    assert.deepEqual(filterTeacherDrafts([], ''), [])
  })
})
