import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isTerminalRejudgeState, rejudgeStatusMessage } from '../src/pages/teacher/submissionActionFeedback.ts'

test('maps queued and processing rejudge states to truthful progress messages', () => {
  assert.equal(rejudgeStatusMessage('pending', null, null), 'Rejudge is queued. This page will update when processing begins.')
  assert.equal(rejudgeStatusMessage('leased', null, null), 'Rejudge is being processed now. This page will update when it completes.')
  assert.equal(isTerminalRejudgeState('pending'), false)
})

test('reports completed rejudge verdict and score', () => {
  assert.equal(rejudgeStatusMessage('succeeded', 'Accepted', 10), 'Rejudge completed with verdict Accepted and score 10.')
  assert.equal(isTerminalRejudgeState('succeeded'), true)
})

test('reports exhausted and failed rejudge states as retryable review outcomes', () => {
  assert.equal(rejudgeStatusMessage('exhausted', null, null), 'Rejudge could not complete. Review the submission and retry if appropriate.')
  assert.equal(isTerminalRejudgeState('failed'), true)
})
