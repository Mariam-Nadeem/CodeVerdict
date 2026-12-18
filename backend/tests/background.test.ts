import { expect, it } from 'vitest';
import { expiryDecision } from '../src/exams/admission.ts';
import { configured } from '../src/ai/work.ts';
import { demoSecrets } from '../src/db/persist.ts';
import { render } from '../src/mail/outbox.ts';
const draft = { source: 'a', lang: 'python' };
it.each([
  ['leased', 'wait'],
  ['retry', 'wait'],
  ['exhausted', 'submit'],
  ['succeeded', 'duplicate'],
])('expiry handles %s', (state, outcome) => {
  expect(expiryDecision([{ ...draft, job: { state } }], draft, 1)).toBe(
    outcome,
  );
});
it('respects cap and ignores empty revisions', () => {
  expect(
    expiryDecision(
      [{ ...draft, source: 'b', job: { state: 'succeeded' } }],
      draft,
      1,
    ),
  ).toBe('limit');
  expect(expiryDecision([], { ...draft, source: ' ' }, 1)).toBe('empty');
});
it('blocks external providers in tests and missing approvals', () => {
  expect(configured({})).toBeUndefined();
  for (const NODE_ENV of ['test', 'development'])
    expect(() =>
      configured({
        NODE_ENV,
        AI_ENDPOINT: 'https://example.invalid',
        AI_MODEL: 'mock',
        AI_KEY: 'invalid',
      }),
    ).toThrow();
});
it('requires explicit demo secrets', () =>
  expect(() => demoSecrets({})).toThrow());
it('keeps result notification limited to authenticated link', () => {
  expect(
    render(
      { purpose: 'results', exam: 'id', email: 'a@example.test' },
      'https://localhost',
    ),
  ).toEqual({
    subject: 'Results available',
    text: 'https://localhost/tests/id/results',
    to: 'a@example.test',
  });
});

import { vi } from 'vitest';
import { randomBytes } from 'node:crypto';
import { seal, open } from '../src/seal.ts';
import type { PrismaClient } from '../src/generated/prisma/client.ts';
import { processOne } from '../src/ai/work.ts';
import { deliver } from '../src/mail/outbox.ts';
it.each([true, false])(
  'fences assessment persistence with provider failure=%s',
  async (failure) => {
    const key = randomBytes(32);
    const writes = vi.fn(async (...values: unknown[]) =>
      Number(values.length > 0),
    );
    const db = {
      $transaction: async (fn: (tx: unknown) => Promise<void>) => fn(db),
      $queryRaw: async () => [
        {
          id: 'job',
          version: 'v',
          fence: 1,
          attempt: 's',
          payload: seal(key, 'soutcomes', {
            cases: [{ visibility: 'hidden', verdict: 'Accepted' }],
            percent: 100,
          }),
        },
      ],
      $executeRaw: writes,
      settings: { findFirstOrThrow: async () => ({ ai_enabled: true }) },
      problem_version: {
        findUniqueOrThrow: async () => ({
          marks: 10,
          ai_pct: 20,
          statement_md: 'sum',
          constraints_text: 'small',
        }),
      },
      submission: {
        findUniqueOrThrow: async () => ({
          source: 'solve()',
          choice: { language: { code: 'python' } },
        }),
      },
    };
    const complete = vi.fn(async () => {
      if (failure) throw Error('provider down');
      return JSON.stringify({
        score: 0,
        assessment: 'likely incorrect',
        issues: ['hardcoded'],
        confidence: 1,
        time: 'O(1)',
        space: 'O(1)',
        quality: 'poor',
        reasoning: 'constant',
      });
    });
    await processOne(db as unknown as PrismaClient, key, {
      model: 'mock',
      complete,
    });
    expect(complete).toHaveBeenCalledTimes(failure ? 3 : 1);
    const saved = writes.mock.calls.find(([sql]) =>
      String(sql).includes('SET result'),
    )!;
    expect(open(key, 'jobresult', saved[1] as Buffer)).toMatchObject(
      failure
        ? { state: 'unavailable', score: 100, review: true }
        : { state: 'assessed', disagreement: true, score: 80, review: true },
    );
    expect(writes.mock.calls.at(-1)?.[1]).toBe(failure ? 10 : 8);
  },
);
it.each([0, 1])(
  'checks result eligibility again before fake delivery (%i)',
  async (eligible) => {
    const key = randomBytes(32),
      send = vi.fn(),
      email = 'demo@example.test';
    const db = {
      $transaction: async (fn: (tx: unknown) => Promise<void>) => fn(db),
      $queryRaw: async () => [{ id: 'j', stamp: new Date() }],
      participation: { count: async () => eligible },
      mail_intent: {
        findUniqueOrThrow: async () => ({
          id: 'j',
          kind: 'results',
          recipient: 's',
          event_key: 'e',
          owner: { identity: { email } },
          attempts: 0,
          delivery_secret: seal(key, 'jsresults', {
            purpose: 'results',
            exam: 'e',
            email,
          }),
        }),
        update: vi.fn(),
        updateMany: async () => ({ count: 1 }),
      },
      mail_attempt: { create: async () => ({ id: 'a' }), update: vi.fn() },
    };
    await deliver(
      db as unknown as PrismaClient,
      key,
      'https://localhost',
      send,
    );
    expect(send).toHaveBeenCalledTimes(eligible);
  },
);

import { expireOne } from '../src/exams/admission.ts';
import type { Tx } from '../src/auth/store.ts';
it('recovers due work, defers a busy slot and atomically records only one receipt', async () => {
  const target = { student: 's', bank: 'b', exam_id: 'e' };
  let pending = true,
    busy = true;
  const tx = {
    $queryRaw: async (s: TemplateStringsArray) =>
      s[0]?.includes('FROM expiry')
        ? pending
          ? [target]
          : []
        : [{ stamp: new Date(20) }],
    $executeRaw: async (_: TemplateStringsArray, outcome: string | null) => {
      pending = outcome === null;
      return 1;
    },
    account: {
      findUniqueOrThrow: async () => ({
        role: 'Student',
        state: 'active',
        verified_at: new Date(1),
      }),
    },
    identity: { findUniqueOrThrow: async () => ({ email: 'a@example.test' }) },
    settings: {
      findFirstOrThrow: async () => ({ enabled_languages: ['python'] }),
    },
    participation: {
      findUniqueOrThrow: async () => ({
        deadline: new Date(10),
        test: {
          join_mode: 'assigned',
          published_at: new Date(1),
          assignments: [{}],
          problems: [{ pin: 'v', cap: 1 }],
          languages: [{ lang: 'l', language: { code: 'python' } }],
        },
      }),
    },
    draft: { findMany: async () => [{ source: 'solve()', lang: 'l' }] },
    submission: {
      findMany: async () => (busy ? [{ job: { state: 'leased' } }] : []),
      findUnique: async () => null,
      create: vi.fn(),
    },
    execution_job: { create: vi.fn(async () => ({ id: 'j' })) },
    mail_intent: { create: vi.fn() },
  };
  const tick = () => expireOne(tx as unknown as Tx, randomBytes(32));
  await tick();
  expect(tx.submission.create).not.toHaveBeenCalled();
  busy = false;
  await tick();
  expect(await tick()).toBe(false);
  expect(tx.submission.create).toHaveBeenCalledWith({
    data: expect.objectContaining({
      ...target,
      request_key: 'expiry:e:b',
      submitted_at: new Date(10),
    }),
  });
  expect(tx.execution_job.create).toHaveBeenCalledTimes(1);
  expect(tx.mail_intent.create).toHaveBeenCalledTimes(1);
});

import { finalizeSubmission } from '../src/execution/finalize.ts';
it('binds assessment to the leased submission and strips private case metadata', async () => {
  const key = randomBytes(32);
  const writes = vi.fn(async (...values: unknown[]) =>
    Number(values.length > 0),
  );
  const tx = {
    submission: {
      findUniqueOrThrow: async () => ({
        id: 's',
        job_id: 'job',
        task: { pin: 'v', test: { scoring: 'partial' } },
        job: { state: 'succeeded', version: 'v' },
      }),
    },
    problem_version: {
      findUniqueOrThrow: async () => ({
        cases: [{ id: 'private', visibility: 'hidden', weight: 1 }],
      }),
    },
    $executeRaw: writes,
  } as unknown as Tx;
  const lease = {
    kind: 'submit' as const,
    id: 'job',
    version: 'v',
    logical_key: 's',
    fence: 1,
  };
  await expect(
    finalizeSubmission(tx, key, lease, [{ id: 'other', verdict: 'Accepted' }]),
  ).rejects.toThrow();
  expect(writes).not.toHaveBeenCalled();
  await finalizeSubmission(tx, key, lease, [
    { id: 'private', verdict: 'Wrong Answer' },
  ]);
  expect(
    open(key, 'soutcomes', writes.mock.calls.at(-1)?.at(-1) as Buffer),
  ).toEqual({
    cases: [{ visibility: 'hidden', verdict: 'Wrong Answer' }],
    percent: 0,
  });
});

it('rolls back broken admission before postponing only that schedule', async () => {
  const target = { student: 's', exam_id: 'e', bank: 'b', active_lang: 'l' };
  const sql = vi.fn(async (...args: unknown[]) => args.length);
  const tx = {
    $queryRaw: async () => [target],
    $executeRaw: sql,
    account: {
      findUniqueOrThrow: async () => {
        throw Error('private');
      },
    },
  };
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    expect(await expireOne(tx as unknown as Tx, randomBytes(32))).toBe(true);
    expect(sql.mock.calls.map((c) => String(c[0]))).toEqual([
      'SAVEPOINT expiry_attempt',
      'ROLLBACK TO SAVEPOINT expiry_attempt',
      expect.stringContaining("interval '30 seconds'"),
    ]);
    expect(sql.mock.calls[2]?.slice(1)).toEqual(['e', 's', 'b']);
    expect(log).toHaveBeenCalledWith('Expiry admission deferred.');
  } finally {
    log.mockRestore();
  }
});
