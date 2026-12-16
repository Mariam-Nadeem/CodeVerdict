import { randomUUID } from 'node:crypto';
import { it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.ts';
import { opaque } from '../src/auth/security.ts';
import type { PrismaClient } from '../src/generated/prisma/client.ts';
function fixture() {
  const student = randomUUID(),
    bank = randomUUID(),
    exam = randomUUID(),
    lang = randomUUID();
  const csrf = opaque(),
    origin = 'https://localhost';
  const headers = {
    Origin: origin,
    'X-CSRF-Token': csrf,
    Cookie: '__Host-cv-csrf=' + csrf + '; __Host-cv=' + opaque(),
  };
  let time = 1000;
  const test = {
    id: exam,
    opens: new Date(0),
    closes: new Date(9000),
    duration_s: 5,
    join_mode: 'assigned',
    members: [] as object[],
    assignments: [{}],
    languages: [{ lang, language: { code: 'cpp' } }],
    problems: [{ bank, pin: randomUUID(), cap: 2 }],
  };
  let draft: object | null = null;
  const db = {
    $queryRaw: async (parts: TemplateStringsArray) =>
      parts[0]?.includes('session')
        ? [{ id: student, role: 'Student' }]
        : [{ stamp: new Date(time) }],
    $executeRaw: vi.fn(),
    $transaction: async (fn: (tx: unknown) => unknown) => fn(db),
    account: {
      findUniqueOrThrow: async () => ({
        role: 'Student',
        state: 'active',
        verified_at: new Date(),
      }),
    },
    settings: {
      findFirstOrThrow: async () => ({ enabled_languages: ['cpp'] }),
    },
    exam: { findFirst: async () => test },
    participation: {
      upsert: async ({ create }: { create: object }) => {
        test.members = [create];
      },
    },
    draft: {
      findUnique: async () => draft,
      upsert: async ({ create }: { create: object }) => {
        draft = create;
      },
    },
    submission: {
      findUnique: async () => null,
      findMany: vi.fn(async () => [
        {
          id: randomUUID(),
          bank,
          source: 'private-marker',
          score: 98,
          job: { state: 'leased', verdict: null },
          choice: { language: { code: 'cpp' } },
        },
      ]),
    },
    problem_version: {
      findUniqueOrThrow: async () => ({
        starters: [{ source: 'main', language: { code: 'cpp' } }],
        cases: [{ example: { stdin: '1', expected: '2' } }],
        reference: 'private-marker',
        note: 'private-marker',
      }),
    },
  };
  const app = createApp({
    db: db as unknown as PrismaClient,
    origin,
    key: opaque(),
  });
  const base = '/api/v1/tests/' + exam;
  const get = (path: string) =>
    request(app)
      .get(base + path)
      .set(headers);
  const start = () =>
    request(app)
      .post(base + '/start')
      .set(headers)
      .send({});
  const save = (revision: number) =>
    request(app)
      .put(base + '/drafts/' + bank + '/cpp')
      .set(headers)
      .send({ revision, source: 'work' });
  const submit = () =>
    request(app)
      .post('/api/v1/submissions')
      .set(headers)
      .set('Idempotency-Key', randomUUID())
      .send({ testId: exam, problemId: bank, language: 'cpp', source: 'work' });
  return {
    get,
    start,
    save,
    submit,
    bank,
    student,
    db,
    test,
    advance: (n: number) => {
      time = n;
    },
  };
}
it('requires start, persists the clock and drafts, rejects stale and expired saves', async () => {
  const f = fixture(),
    path = '/drafts/' + f.bank + '/cpp';
  await f.get(path).expect(409);
  const first = await f.start().expect(200);
  f.advance(2000);
  expect((await f.start().expect(200)).body.deadline).toEqual(
    first.body.deadline,
  );
  expect((await f.get(path).expect(200)).body.revision).toBe(0);
  await f.save(0).expect(200);
  await f.save(0).expect(409);
  expect((await f.get(path).expect(200)).body).toMatchObject({
    revision: 1,
    source: 'work',
  });
  await f.get(path.replace('cpp', 'python')).expect(404);
  f.advance(6000);
  await f.save(1).expect(409);
  await f.start().expect(409);
});
it('projects only public fields, scopes history and gates admission', async () => {
  const f = fixture();
  await f.start().expect(200);
  const solve = await f.get('/problems/' + f.bank).expect(200);
  expect(solve.body).toMatchObject({
    starters: { cpp: 'main' },
    examples: [{ input: '1', expected: '2' }],
  });
  expect(solve.text).not.toContain('private-marker');
  const history = await f.get('/submissions').expect(200);
  expect(history.text).not.toContain('private-marker');
  expect(history.text).not.toContain('score');
  expect(f.db.submission.findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where: expect.objectContaining({ student: f.student }),
    }),
  );
  await f.submit().expect(409);
  f.db.submission.findMany.mockResolvedValueOnce([]);
  await f.submit().expect(503);
  f.test.assignments = [];
  await f.get('').expect(404);
});
