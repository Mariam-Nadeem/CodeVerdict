import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import DOMPurify from 'dompurify'

describe('DOMPurify dependency remediation', () => {
  it('loads the approved fixed DOMPurify release', () => {
    assert.equal(DOMPurify.version, '3.5.2')
  })
})
