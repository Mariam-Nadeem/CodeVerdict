import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  parsePublishedProblemNavigationState,
  parsePublishedProblemOptions,
  publishedProblemHandoffKey,
  readPublishedProblemHandoff,
  writePublishedProblemHandoff,
} from '../src/pages/teacher/publishedProblemHandoff.ts'

const accountId = 'account-kinza'
const publishedProblem = { id: '123e4567-e89b-42d3-a456-426614174000', title: 'Array traversal' }

function createStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem(key: string) { return values.get(key) ?? null },
    setItem(key: string, value: string) { values.set(key, value) },
    removeItem(key: string) { values.delete(key) },
  }
}

describe('published problem handoff', () => {
  it('restores published options and selected IDs after a page refresh', () => {
    const storage = createStorage()
    assert.equal(writePublishedProblemHandoff(storage, accountId, [publishedProblem], [publishedProblem.id]), true)

    const restored = readPublishedProblemHandoff(storage, accountId)
    assert.deepEqual(restored, { accountId, problems: [publishedProblem], selectedIds: [publishedProblem.id] })
  })

  it('returns no handoff when storage is missing', () => {
    assert.equal(readPublishedProblemHandoff(createStorage(), accountId), null)
  })

  it('safely clears malformed JSON and outdated schema data', () => {
    const malformed = createStorage({ [publishedProblemHandoffKey]: '{not-json' })
    assert.equal(readPublishedProblemHandoff(malformed, accountId), null)
    assert.equal(malformed.getItem(publishedProblemHandoffKey), null)

    const outdated = createStorage({
      [publishedProblemHandoffKey]: JSON.stringify({ schemaVersion: 0, accountId, problems: [publishedProblem], selectedIds: [publishedProblem.id] }),
    })
    assert.equal(readPublishedProblemHandoff(outdated, accountId), null)
    assert.equal(outdated.getItem(publishedProblemHandoffKey), null)
  })

  it('rejects invalid version IDs, blank labels and duplicate options', () => {
    assert.equal(parsePublishedProblemOptions([{ id: 'not-a-uuid', title: 'Array traversal' }]), null)
    assert.equal(parsePublishedProblemOptions([{ id: publishedProblem.id, title: '   ' }]), null)
    assert.equal(parsePublishedProblemOptions([publishedProblem, publishedProblem]), null)
    assert.equal(writePublishedProblemHandoff(createStorage(), accountId, [publishedProblem], ['not-a-uuid']), false)
  })

  it('does not restore a handoff for a different authenticated account', () => {
    const storage = createStorage()
    assert.equal(writePublishedProblemHandoff(storage, accountId, [publishedProblem], [publishedProblem.id]), true)
    assert.equal(readPublishedProblemHandoff(storage, 'account-mariam'), null)
    assert.equal(storage.getItem(publishedProblemHandoffKey), null)
  })

  it('accepts navigation state only for its originating authenticated account', () => {
    const state = { originatingAccountId: accountId, publishedProblems: [publishedProblem] }
    assert.deepEqual(parsePublishedProblemNavigationState(state, accountId), [publishedProblem])
    assert.equal(parsePublishedProblemNavigationState(state, 'account-mariam'), null)
    assert.equal(parsePublishedProblemNavigationState({ publishedProblems: [publishedProblem] }, accountId), null)
    assert.equal(parsePublishedProblemNavigationState({ ...state, originatingAccountId: '' }, accountId), null)
    assert.equal(parsePublishedProblemNavigationState({ ...state, originatingAccountId: '  ' }, accountId), null)
    assert.equal(parsePublishedProblemNavigationState({ ...state, originatingAccountId: 42 }, accountId), null)
    assert.equal(parsePublishedProblemNavigationState(state, '  '), null)
  })

  it('reports storage write failure without throwing', () => {
    const storage = {
      getItem() { return null },
      setItem() { throw new Error('storage blocked') },
      removeItem() {},
    }
    assert.equal(writePublishedProblemHandoff(storage, accountId, [publishedProblem], [publishedProblem.id]), false)
  })

  it('persists and restores the publication-flow handoff for Create Test navigation', () => {
    const storage = createStorage()
    const publishedReceipt = { versionId: publishedProblem.id, title: publishedProblem.title }
    const handoff = [{ id: publishedReceipt.versionId, title: publishedReceipt.title }]

    assert.equal(writePublishedProblemHandoff(storage, accountId, handoff, [publishedReceipt.versionId]), true)
    assert.deepEqual(readPublishedProblemHandoff(storage, accountId)?.problems, handoff)
    assert.deepEqual(readPublishedProblemHandoff(storage, accountId)?.selectedIds, [publishedReceipt.versionId])
  })
})
