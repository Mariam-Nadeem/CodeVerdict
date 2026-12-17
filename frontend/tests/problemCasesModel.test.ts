import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { updateCaseDraftField, updateCaseVisibility, type LocalCaseDraft } from '../src/pages/teacher/problemCasesModel.ts'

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
