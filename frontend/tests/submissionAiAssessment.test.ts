import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { parseTeacherSubmissionDetail } from '../src/api/teacherReview.ts'
import { presentTeacherAiAssessment } from '../src/pages/teacher/submissionAiAssessment.ts'

function parseAi(ai: unknown) {
  return parseTeacherSubmissionDetail({
    id: 'submission-1', student: 'student-1', bank: 'problem-1', source: 'print(1)', publishedVersionId: 'version-123', score: null,
    submitted_at: '2026-12-18T10:00:00Z', choice: { language: { code: 'Python' } },
    job: { state: 'succeeded', verdict: 'Accepted' }, grades: [], ai,
  }).ai
}

describe('Teacher submission AI assessment presentation', () => {
  it('shows pending wording for null AI data without inferring disabled or unavailable', () => {
    const view = presentTeacherAiAssessment(parseAi(null))
    assert.deepEqual(view, { kind: 'pending', message: 'AI assessment is pending or no result has been returned yet.' })
  })

  it('explains a disabled assessment and preserves the teacher-review flag', () => {
    const view = presentTeacherAiAssessment(parseAi({ state: 'disabled', result: null, review: true }))
    assert.equal(view.kind, 'record')
    if (view.kind === 'record') {
      assert.equal(view.statusMessage, 'AI assessment is disabled for this submission.')
      assert.equal(view.teacherReviewMessage, 'Teacher review flagged')
      assert.deepEqual(view.details, [])
    }
  })

  it('explains an unavailable assessment without inventing result fields', () => {
    const view = presentTeacherAiAssessment(parseAi({ state: 'unavailable', result: null, review: false }))
    assert.equal(view.kind, 'record')
    if (view.kind === 'record') {
      assert.equal(view.statusMessage, 'The AI assessment could not be completed.')
      assert.equal(view.teacherReviewMessage, 'Teacher review not flagged')
      assert.deepEqual(view.details, [])
    }
  })

  it('prominently labels mock results and includes the model name', () => {
    const view = presentTeacherAiAssessment(parseAi({
      state: 'assessed', mock: true, model: 'mock-pairs-v1', review: true,
      result: { assessment: 'likely correct', score: 92, confidence: 0.8, reasoning: 'Readable solution.', quality: 'Clear', time: 'O(n)', space: 'O(1)', issues: ['none'] },
    }))
    assert.equal(view.kind, 'record')
    if (view.kind === 'record') {
      assert.equal(view.mockNotice, 'MOCK AI RESULT · mock-pairs-v1')
      assert.equal(view.teacherReviewMessage, 'Teacher review flagged')
      assert.deepEqual(view.details, [
        { label: 'Assessment', value: 'likely correct' }, { label: 'AI score', value: 92 },
        { label: 'Confidence', value: 0.8 }, { label: 'Reasoning', value: 'Readable solution.' },
        { label: 'Code quality', value: 'Clear' }, { label: 'Time complexity', value: 'O(n)' },
        { label: 'Space complexity', value: 'O(1)' },
      ])
      assert.deepEqual(view.issues, ['none'])
    }
  })

  it('shows completed live assessment details and omits empty values', () => {
    const view = presentTeacherAiAssessment(parseAi({
      state: 'assessed', mock: false, model: null, review: false,
      result: { assessment: 'partially correct', score: null, confidence: 0.5, reasoning: '', quality: 'Readable', time: null, space: 'O(1)', issues: [] },
    }))
    assert.equal(view.kind, 'record')
    if (view.kind === 'record') {
      assert.equal(view.mockNotice, null)
      assert.equal(view.statusMessage, null)
      assert.equal(view.teacherReviewMessage, 'Teacher review not flagged')
      assert.deepEqual(view.details, [
        { label: 'Assessment', value: 'partially correct' }, { label: 'Confidence', value: 0.5 },
        { label: 'Code quality', value: 'Readable' }, { label: 'Space complexity', value: 'O(1)' },
      ])
      assert.deepEqual(view.issues, [])
    }
  })
})
