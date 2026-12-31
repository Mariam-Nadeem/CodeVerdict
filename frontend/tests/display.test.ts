import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { compactIdentifier } from '../src/utils/display.ts'

describe('display helpers', () => {
  it('keeps short identifiers and compacts long identifiers', () => {
    assert.equal(compactIdentifier('abc123'), 'abc123')
    assert.equal(compactIdentifier('12345678-1234-1234-1234-123456789abc'), '12345678…9abc')
  })
})
