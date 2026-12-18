import { expect, it } from 'vitest';
import {
  judge,
  limits,
  studentSummary,
  verifyReference,
  type Observation,
} from '../src/execution/judge.ts';
const budget = { timeMs: 1000, memoryMiB: 128 };
const exit = {
  reason: 'exit',
  exitCode: 0,
  timeMs: 1,
  memoryKiB: 12,
  stdout: '42',
  stderr: '',
} as const;
const cases: [Observation, string][] = [
  [exit, 'Accepted'],
  [{ ...exit, stdout: '0' }, 'Wrong Answer'],
  [{ ...exit, exitCode: 137 }, 'Runtime Error'],
  [{ reason: 'compile' }, 'Compilation Error'],
  [{ reason: 'timeout' }, 'Time Limit Exceeded'],
  [{ reason: 'oom' }, 'Memory Limit Exceeded'],
  [{ reason: 'output' }, 'Output Limit Exceeded'],
  [{ reason: 'fault' }, 'Internal Error'],
  [{ ...exit, timeMs: NaN }, 'Internal Error'],
];
it.each(cases)('maps evidence %o to %s', (o, v) =>
  expect(judge(o, '42', { mode: 'exact' })).toBe(v),
);
it('holds incompatible jobs without silently clamping', () => {
  for (const timeMs of [0, 1.5, 1001, NaN])
    expect(() => limits({ ...budget, timeMs }, budget)).toThrow();
  expect(() => limits(budget, { ...budget, memoryMiB: 127 })).toThrow();
});
it('omits echoed private content and suppresses partial grades after faults', () => {
  const row = {
    visibility: 'hidden',
    verdict: 'Wrong Answer',
    stdout: 'secret',
    stderr: 'secret',
    timeMs: 23,
    id: 'private',
  } as const;
  expect(studentSummary([row])).toEqual({
    verdict: row.verdict,
    total: 1,
    passed: 0,
    skipped: 0,
    hiddenFailures: [{ failed: true, verdict: row.verdict }],
  });
  expect(studentSummary([row, { ...row, verdict: 'Internal Error' }])).toEqual({
    verdict: 'Internal Error',
  });
});
it('verifies every reference case without sending expectations or siblings', async () => {
  const seen: unknown[] = [];
  const config = limits(budget, budget);
  const check = await verifyReference(
    {
      async execute(req) {
        seen.push(req);
        return exit;
      },
    },
    {
      version: 'v',
      language: 'python',
      source: 'fixture',
      comparison: { mode: 'exact' },
      limits: config,
      cases: [
        { id: '1', visibility: 'public', input: 'a', expected: 'wrong' },
        { id: '2', visibility: 'hidden', input: 'b', expected: '42' },
      ],
    },
    new AbortController().signal,
  );
  expect(seen).toEqual(
    ['a', 'b'].map((stdin) => ({
      stdin,
      language: 'python',
      source: 'fixture',
      limits: config,
    })),
  );
  expect(check.passed).toBe(false);
});

import { ticket } from '../src/execution/dispatch.ts';
it('rejects private payloads and invalid queue identifiers', () => {
  const id = crypto.randomUUID();
  expect(ticket('reference', { id })).toEqual({ kind: 'reference', id });
  for (const payload of [
    { id, source: 'private' },
    null,
    { id: 'invalid' },
    { id: 5 },
  ])
    expect(() => ticket('run', payload)).toThrow();
});

it('fails closed on untyped hidden verdict text', () => {
  const rows = JSON.parse(
    '[{"visibility":"hidden","verdict":"private-marker"}]',
  );
  expect(studentSummary(rows)).toEqual({ verdict: 'Internal Error' });
});
