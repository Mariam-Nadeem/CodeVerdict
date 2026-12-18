import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  addProblemTag,
  emptyProblemDetailsDraft,
  isProblemDifficulty,
  problemDetailsDraftKey,
  problemDifficulties,
  readProblemDetailsDraft,
  removeProblemTag,
  writeProblemDetailsDraft,
  type ProblemDetailsDraft,
} from '../src/pages/teacher/problemDetailsDraft.ts'

class MemoryStorage {
  private readonly values = new Map<string, string>()

  getItem(key: string) {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string) {
    this.values.set(key, value)
  }
}

describe('Create Problem Step 1 helpers', () => {
  it('adds trimmed tags while ignoring empty and case-insensitive duplicate values', () => {
    const initial = addProblemTag([], '  arrays  ')
    assert.deepEqual(initial, { tags: ['arrays'], result: 'added' })
    assert.deepEqual(addProblemTag(initial.tags, '   '), { tags: ['arrays'], result: 'empty' })
    assert.deepEqual(addProblemTag(initial.tags, 'ARRAYS'), { tags: ['arrays'], result: 'duplicate' })
  })

  it('removes a tag by its rendered list index', () => {
    assert.deepEqual(removeProblemTag(['arrays', 'graphs', 'strings'], 1), ['arrays', 'strings'])
  })

  it('offers only the approved difficulty options', () => {
    assert.deepEqual(problemDifficulties, ['Easy', 'Medium', 'Hard'])
    assert.equal(isProblemDifficulty('Medium'), true)
    assert.equal(isProblemDifficulty('Expert'), false)
  })

  it('restores the Step 1 draft from browser-tab storage', () => {
    const storage = new MemoryStorage()
    const draft: ProblemDetailsDraft = {
      ...emptyProblemDetailsDraft,
      difficulty: 'Hard',
      title: 'Graph paths',
      tags: ['graphs', 'shortest-path'],
      tagInput: 'weighted',
      statementMarkdown: '## Description',
      inputFormat: 'First line contains n.',
      outputFormat: 'Print the path length.',
      constraints: '1 ≤ n ≤ 1000',
    }

    assert.equal(writeProblemDetailsDraft(storage, draft), true)
    assert.equal(storage.getItem(problemDetailsDraftKey) !== null, true)
    assert.deepEqual(readProblemDetailsDraft(storage), draft)
  })

  it('recovers safely from malformed stored JSON', () => {
    const storage = new MemoryStorage()
    storage.setItem(problemDetailsDraftKey, '{bad json')
    assert.deepEqual(readProblemDetailsDraft(storage), emptyProblemDetailsDraft)
  })
})
