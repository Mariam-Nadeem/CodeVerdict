import assert from 'node:assert/strict'
import test from 'node:test'
import { parseTeacherCasePage, parseTeacherSubmission, parseTeacherSubmissionDetail } from '../src/api/teacherReview.ts'

test('teacher review listing parses API fields and ignores absent flag/identity fields', () => {
  const row = parseTeacherSubmission({ id: 's1', student: 'student-id', bank: 'problem-id', score: 7, submitted_at: '2026-12-16T10:00:00Z', job: { state: 'succeeded', verdict: 'Accepted' }, grades: [{ revision: 2, score: 8 }] })
  assert.deepEqual(row, { id: 's1', student: 'student-id', problemId: 'problem-id', score: 7, submittedAt: '2026-12-16T10:00:00Z', status: 'succeeded', verdict: 'Accepted', gradeScore: 8, gradeRevision: 2 })
})

test('teacher detail excludes untrusted AI payload and private evaluation data', () => {
  const detail = parseTeacherSubmissionDetail({ id: 's1', student: 'student-id', bank: 'problem-id', source: 'print(1)', score: null, submitted_at: '2026-12-16T10:00:00Z', choice: { language: { code: 'Python' } }, job: { state: 'succeeded', verdict: 'Accepted', hiddenFailures: [{ input: 'private' }] }, grades: [], ai: { raw: 'untrusted' }, cases: [{ expected: 'private' }] })
  assert.equal(detail.source, 'print(1)')
  assert.equal(detail.gradeRevision, 0)
  assert.equal('ai' in detail, false)
  assert.equal('cases' in detail, false)
})

test('teacher case parser preserves staff case data and version without accepting malformed records', () => {
  assert.deepEqual(parseTeacherCasePage({ version: 4, items: [{ id: 'c1', visibility: 'hidden', input: 'private input', expected: 'private output', weight: 1, edge: true, maxSize: false }] }), {
    version: 4, items: [{ id: 'c1', visibility: 'hidden', input: 'private input', expected: 'private output', weight: 1, edge: true, maxSize: false }],
  })
  assert.throws(() => parseTeacherCasePage({ version: 4, items: [{ id: 'c1', visibility: 'hidden' }] }))
})
