import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { loadTeacherEligibleTests } from '../src/api/teacherContracts.ts'

const fetchOriginal = globalThis.fetch
afterEach(() => { globalThis.fetch = fetchOriginal })

function response(value: unknown) {
  return Response.json(value, { status: 200 })
}

function summary(id: string, title: string, status: 'draft' | 'published' | 'resultsReleased') {
  return { id, version: 1, title, opensAt: '2026-12-20T09:00:00Z', closesAt: '2026-12-20T10:00:00Z', status }
}

function detail(id: string, title: string, status: 'draft' | 'published' | 'resultsReleased') {
  return { ...summary(id, title, status), joinMode: 'code', resultsReleased: status === 'resultsReleased', standingsReleased: false }
}

test('eligible test loading follows subsequent pages and excludes draft tests', async () => {
  const calls: string[] = []
  globalThis.fetch = async (input) => {
    const url = String(input)
    calls.push(url)
    if (url.includes('/teacher/tests?limit=25&cursor=next')) return response({ items: [summary('released', 'Released', 'resultsReleased')], nextCursor: null })
    if (url.includes('/teacher/tests?limit=25')) return response({ items: [summary('draft', 'Draft', 'draft'), summary('published', 'Published', 'published')], nextCursor: 'next' })
    if (url.endsWith('/teacher/tests/draft')) return response(detail('draft', 'Draft', 'draft'))
    if (url.endsWith('/teacher/tests/published')) return response(detail('published', 'Published', 'published'))
    if (url.endsWith('/teacher/tests/released')) return response(detail('released', 'Released', 'resultsReleased'))
    throw new Error(`unexpected URL ${url}`)
  }
  const result = await loadTeacherEligibleTests(new AbortController().signal)
  assert.deepEqual(result.map((test) => test.id), ['published', 'released'])
  assert.ok(calls.some((url) => url.includes('cursor=next')))
})
