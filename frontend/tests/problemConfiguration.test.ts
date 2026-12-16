import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { doJudgeWeightsSumTo100, emptyProblemEvaluationDraft, starterLanguages } from '../src/pages/teacher/problemConfiguration.ts'

describe('Create Problem configuration model', () => {
  it('uses only the documented starter languages and comparison default', () => {
    assert.deepEqual(starterLanguages, ['Python', 'C++', 'JavaScript'])
    assert.equal(emptyProblemEvaluationDraft.comparison, 'trimTrailing')
  })

  it('checks the documented execution and AI weight total without assuming defaults', () => {
    assert.equal(doJudgeWeightsSumTo100('', ''), false)
    assert.equal(doJudgeWeightsSumTo100('80', '20'), true)
    assert.equal(doJudgeWeightsSumTo100('100', '0'), true)
    assert.equal(doJudgeWeightsSumTo100('65', '30'), false)
    assert.equal(doJudgeWeightsSumTo100('abc', '100'), false)
    assert.equal(doJudgeWeightsSumTo100('-10', '110'), false)
  })
})
