import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ApiError } from '../src/api/client.ts'
import { buildProblemCaseEditPayload, isStaleProblemCaseError, parseCaseWeight, parseProblemCaseMutationVersion, updateCaseDraftField, updateCaseVisibility, type LocalCaseDraft } from '../src/pages/teacher/problemCasesModel.ts'

describe('Problem case visibility selection', () => {
  const existingDraft: LocalCaseDraft = {
    visibility: '',
    input: 'sample input',
    expected: 'sample output',
    weight: '2',
  }

  it('selects Public without changing other draft fields', () => {
    assert.deepEqual(updateCaseVisibility(existingDraft, 'public'), {
      ...existingDraft,
      visibility: 'public',
    })
  })

  it('selects Hidden without changing other draft fields', () => {
    assert.deepEqual(updateCaseVisibility(existingDraft, 'hidden'), {
      ...existingDraft,
      visibility: 'hidden',
    })
  })

  it('applies captured textarea and number values after the event currentTarget is cleared', async () => {
    for (const [field, value] of [['input', '2 3'], ['expected', '5'], ['weight', '1.5']] as const) {
      let currentTarget: { value: string } | null = { value }
      const capturedValue = currentTarget.value
      currentTarget = null
      await Promise.resolve()
      assert.equal(currentTarget, null)
      assert.deepEqual(updateCaseDraftField(existingDraft, field, capturedValue), {
        ...existingDraft,
        [field]: value,
      })
    }
  })
})

describe('Problem case edit and mutation helpers', () => {
  it('builds an edit payload with a nonnegative finite weight and no visibility field', () => {
    const payload = buildProblemCaseEditPayload(7, 'new input', 'new output', '0.5')
    assert.deepEqual(payload, { version: 7, input: 'new input', expected: 'new output', weight: 0.5 })
    assert.equal(Object.hasOwn(payload ?? {}, 'visibility'), false)
  })

  it('rejects empty, non-finite, and negative weights', () => {
    for (const value of ['', '  ', '-0.1', 'Infinity', 'abc']) assert.equal(parseCaseWeight(value), null, value)
    assert.equal(parseCaseWeight('0'), 0)
    assert.equal(parseCaseWeight('2.75'), 2.75)
    assert.equal(buildProblemCaseEditPayload(7, '', '', '-1'), null)
  })

  it('accepts only the expected next draft version from an edit response', () => {
    assert.equal(parseProblemCaseMutationVersion({ version: 8, status: 'draft' }, 7), 8)
    assert.throws(() => parseProblemCaseMutationVersion({ version: 9, status: 'draft' }, 7))
    assert.throws(() => parseProblemCaseMutationVersion({ version: 8, status: 'published' }, 7))
  })

  it('recognizes stale-version conflicts for refresh-and-retry handling', () => {
    assert.equal(isStaleProblemCaseError(new ApiError('Stale version.', 409, 'STALE')), true)
    assert.equal(isStaleProblemCaseError(new ApiError('Conflict.', 409, 'CONFLICT')), false)
    assert.equal(isStaleProblemCaseError(new Error('Stale version.')), false)
  })
})
