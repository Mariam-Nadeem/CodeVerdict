import assert from 'node:assert/strict'
import test from 'node:test'
import { filterStudentTests, parseStudentTestList } from '../src/api/studentTestContract.ts'

const response = {
  items: [
    {
      id: 'test-1',
      title: 'Algorithms',
      opensAt: '2026-12-16T09:00:00Z',
      closesAt: '2026-12-16T11:00:00Z',
      durationSeconds: 3600,
      joinRequired: false,
      passwordRequired: false,
    },
    {
      id: 'test-2',
      title: 'Data Structures',
      opensAt: '2026-12-17T09:00:00Z',
      closesAt: '2026-12-17T11:00:00Z',
      durationSeconds: 3600,
      joinRequired: true,
      passwordRequired: true,
    },
  ],
  nextCursor: null,
}

test('parses only documented student test summary fields', () => {
  const parsed = parseStudentTestList(response)
  assert.equal(parsed.items.length, 2)
  assert.deepEqual(parsed.items[0], response.items[0])
})

test('rejects malformed student test responses', () => {
  assert.throws(() => parseStudentTestList({ items: [{ id: 'test-1' }], nextCursor: null }))
})

test('filters test titles case-insensitively and returns all for blank search', () => {
  const { items } = parseStudentTestList(response)
  assert.deepEqual(filterStudentTests(items, '  DATA '), [items[1]])
  assert.equal(filterStudentTests(items, '').length, 2)
})
