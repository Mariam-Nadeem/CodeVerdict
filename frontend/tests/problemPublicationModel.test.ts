import assert from 'node:assert/strict'
import { test } from 'node:test'
import { publicationRequirements } from '../src/pages/teacher/problemPublicationModel.ts'

const base = {
  status: 'draft',
  referenceCurrent: true,
  verificationCurrent: true,
  accepted: true,
  coverageConfirmed: true,
  countPublic: false,
}

test('explains the hidden-case minimum when coverage is otherwise valid', () => {
  const messages = publicationRequirements({ ...base, coverage: { complete: true, publicCount: 2, hiddenCount: 4, hasEdge: true, hasMaxSize: true, hasHiddenScoringCase: true, hasPublicScoringCase: false } })
  assert.deepEqual(messages, ['Add at least 8 hidden cases (currently 4).'])
})

test('returns no blockers for an authoritative publication-ready draft', () => {
  assert.deepEqual(publicationRequirements({ ...base, coverage: { complete: true, publicCount: 2, hiddenCount: 8, hasEdge: true, hasMaxSize: true, hasHiddenScoringCase: true, hasPublicScoringCase: false } }), [])
})
