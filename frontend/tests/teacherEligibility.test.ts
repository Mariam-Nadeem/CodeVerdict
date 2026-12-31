import assert from 'node:assert/strict'
import { test } from 'node:test'
import { eligibleTeacherTests, selectedEligibleTeacherTestId } from '../src/pages/teacher/testPageModel.ts'

const tests = [
  { id: 'draft', status: 'Draft' as const },
  { id: 'published', status: 'Published' as const },
  { id: 'released', status: 'Results released' as const },
]

test('standings and analytics selectors exclude drafts and retain published lifecycle states', () => {
  assert.deepEqual(eligibleTeacherTests(tests).map((test) => test.id), ['published', 'released'])
})

test('an ineligible or stale selection resolves to no request target', () => {
  assert.equal(selectedEligibleTeacherTestId(tests, 'draft'), '')
  assert.equal(selectedEligibleTeacherTestId(tests, 'missing'), '')
  assert.equal(selectedEligibleTeacherTestId(tests, 'released'), 'released')
  assert.equal(selectedEligibleTeacherTestId([], 'published'), '')
})
