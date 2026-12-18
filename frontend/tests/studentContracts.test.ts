import assert from 'node:assert/strict'
import test from 'node:test'
import { parseStudentDraft, parseStudentProblem, parseStudentResults, parseStudentSubmission } from '../src/api/studentContracts.ts'

test('student problem parser retains public examples and starter code only', () => {
  assert.deepEqual(parseStudentProblem({ title: 'Pair sum', statementMarkdown: '**Find** a pair', inputFormat: 'n', outputFormat: 'sum', constraints: 'n > 0', timeMs: 1000, memoryMiB: 64, marks: 10, starters: { Python: 'print()' }, examples: [{ input: '2', expected: '2' }], hiddenCases: ['must be ignored'] }), {
    title: 'Pair sum', statementMarkdown: '**Find** a pair', inputFormat: 'n', outputFormat: 'sum', constraints: 'n > 0', timeMs: 1000, memoryMiB: 64, marks: 10, starters: { Python: 'print()' }, examples: [{ input: '2', expected: '2' }],
  })
})

test('draft and released-result parsers validate documented data', () => {
  assert.deepEqual(parseStudentDraft({ source: 'print(1)', revision: 3, savedAt: '2026-12-16T10:00:00Z' }), { source: 'print(1)', revision: 3, savedAt: '2026-12-16T10:00:00Z' })
  assert.deepEqual(parseStudentResults({ total: 5, problems: [{ problemId: 'p1', maximum: 10, score: 5, feedback: 'Review edge cases.' }] }), { total: 5, problems: [{ problemId: 'p1', maximum: 10, score: 5, feedback: 'Review edge cases.' }] })
  assert.throws(() => parseStudentDraft({ source: 3, revision: 1, savedAt: null }))
})

test('student submission detail allowlists ownership-safe summary fields', () => {
  assert.deepEqual(parseStudentSubmission({ id: 's1', problemId: 'p1', submittedAt: '2026-12-16T10:00:00Z', language: 'Python', status: 'finished', verdict: 'Accepted', source: 'private source' }), { id: 's1', problemId: 'p1', submittedAt: '2026-12-16T10:00:00Z', language: 'Python', status: 'finished', verdict: 'Accepted' })
})
