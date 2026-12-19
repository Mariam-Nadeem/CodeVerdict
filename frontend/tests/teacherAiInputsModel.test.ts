import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { TeacherAiInputProposal } from '../src/api/teacherAuthoring.ts'
import { allTeacherAiInputsRejected, allTeacherAiInputsReviewed, applyTeacherAiInputDecision } from '../src/pages/teacher/teacherAiInputsModel.ts'

describe('Teacher AI suggested-input decisions', () => {
  const proposals: TeacherAiInputProposal[] = [
    { id: 'proposal-1', decision: null, input: '2 3' },
    { id: 'proposal-2', decision: null, input: '0 0' },
  ]

  it('records the requested decision without changing other proposals', () => {
    assert.deepEqual(applyTeacherAiInputDecision(proposals, 'proposal-1', 'hidden'), [
      { ...proposals[0], decision: 'hidden' }, proposals[1],
    ])
  })

  it('does not allow an already recorded decision to be changed', () => {
    const decided = [{ ...proposals[0], decision: 'public' as const }, proposals[1]]
    assert.throws(() => applyTeacherAiInputDecision(decided, 'proposal-1', 'reject'), /already has a recorded decision/i)
    assert.throws(() => applyTeacherAiInputDecision(proposals, 'missing', 'reject'), /no longer available/i)
  })

  it('identifies when every proposal is reviewed and when all are rejected', () => {
    assert.equal(allTeacherAiInputsReviewed(proposals), false)
    assert.equal(allTeacherAiInputsRejected(proposals), false)
    const rejected = proposals.map((proposal) => ({ ...proposal, decision: 'reject' as const }))
    assert.equal(allTeacherAiInputsReviewed(rejected), true)
    assert.equal(allTeacherAiInputsRejected(rejected), true)
    assert.equal(allTeacherAiInputsRejected([]), false)
  })
})
