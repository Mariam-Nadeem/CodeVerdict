import { it, expect, vi } from 'vitest';
import request from 'supertest';
import { randomUUID, randomBytes } from 'node:crypto';
import { createApp } from '../src/app.ts';
import { opaque } from '../src/auth/security.ts';
import { open } from '../src/seal.ts';
import type { PrismaClient } from '../src/generated/prisma/client.ts';
import { results } from '../src/exams/results.ts';
function setup() {
  const owner = randomUUID(),
    student = randomUUID(),
    exam = randomUUID(),
    submission = randomUUID(),
    csrf = opaque(),
    mailKey = randomBytes(32);
  const origin = 'https://localhost',
    headers = {
      Origin: origin,
      'X-CSRF-Token': csrf,
      Cookie: '__Host-cv-csrf=' + csrf + '; __Host-cv=' + opaque(),
    };
  const test = {
    rev: 3,
    closes: new Date(200),
    published_at: new Date(1),
    released_at: null as Date | null,
    standings_enabled: true,
  };
  const grades: object[] = [];
  const db = {
    $transaction: async (fn: (tx: unknown) => unknown) => fn(db),
    $queryRaw: async (sql: TemplateStringsArray) =>
      sql[0]?.includes('FROM expiry')
        ? []
        : sql[0]?.includes('session')
          ? [{ role: 'Teacher', id: owner }]
          : [{ stamp: new Date(500) }],
    audit_event: { createMany: vi.fn() },
    exam: {
      findFirst: vi.fn(async () => test),
      update: vi.fn(async () => {
        test.released_at = new Date(500);
      }),
    },
    participation: {
      findMany: async () => [
        { student, learner: { identity: { email: 'test@example.test' } } },
      ],
    },
    mail_intent: { create: vi.fn() },
    $executeRaw: vi.fn(async () => 1),
    grade_change: {
      create: async ({ data }: { data: object }) => grades.unshift(data),
    },
    submission: {
      count: vi.fn(async () => 0),
      findFirst: vi.fn(async () => ({
        grades,
        score: 5,
        job: { state: 'succeeded' },
        task: { published: { snapshot: { marks: 10 } } },
      })),
    },
  };
  const app = createApp({
    db: db as unknown as PrismaClient,
    origin,
    key: opaque(),
    mailKey,
  });
  const grade = (body: object) =>
    request(app)
      .patch('/api/v1/teacher/submissions/' + submission + '/grade')
      .set(headers)
      .send({ reason: 'manual review', ...body });
  const release = () =>
    request(app)
      .post('/api/v1/teacher/tests/' + exam + '/release')
      .set(headers)
      .send({ version: 3, results: true });
  return {
    grade,
    release,
    app,
    headers,
    db,
    test,
    grades,
    mailKey,
    exam,
    student,
  };
}
it('requires version and bounded marks, keeps feedback-only edits separate from overrides', async () => {
  const f = setup();
  await f.grade({ version: 0, score: 11 }).expect(422);
  await f.grade({ version: 0, feedback: 'good' }).expect(200);
  expect(f.grades[0]).toMatchObject({ score: null, feedback: 'good' });
  await f.grade({ version: 0, score: 9 }).expect(409);
  await f.grade({ version: 1, score: 9 }).expect(200);
  expect(f.grades[0]).toMatchObject({ score: 9, feedback: 'good' });
  expect(f.db.audit_event.createMany).toHaveBeenCalledTimes(2);
});
it('waits for grading then releases once with encrypted links', async () => {
  const f = setup();
  f.db.submission.count.mockResolvedValueOnce(1);
  await f.release().expect(409);
  expect(f.db.exam.update).not.toHaveBeenCalled();
  await f.release().expect(200);
  await f.release().expect(200);
  expect(f.db.mail_intent.create).toHaveBeenCalledTimes(1);
  const { data } = f.db.mail_intent.create.mock.calls[0]![0];
  expect(
    open(f.mailKey, data.id + f.student + 'results', data.delivery_secret),
  ).toEqual({ purpose: 'results', exam: f.exam, email: 'test@example.test' });
});
it('releases standings independently and rejects disabled standings', async () => {
  const disabled = setup();
  disabled.test.standings_enabled = false;
  await request(disabled.app)
    .post('/api/v1/teacher/tests/' + disabled.exam + '/release')
    .set(disabled.headers)
    .send({ version: 3, standings: true })
    .expect(409);
  expect(disabled.db.$executeRaw).not.toHaveBeenCalled();

  const f = setup();
  const response = await request(f.app)
    .post('/api/v1/teacher/tests/' + f.exam + '/release')
    .set(f.headers)
    .send({ version: 3, standings: true })
    .expect(200);
  expect(response.body.releasedAt).toBeNull();
  expect(response.body.standingsReleasedAt).toBeTruthy();
  expect(f.db.exam.update).not.toHaveBeenCalled();
  expect(f.db.$executeRaw).toHaveBeenCalledOnce();
});
it('returns the assessment pinned publication ID only in the authorized teacher detail', async () => {
  const owner = randomUUID(),
    submission = randomUUID(),
    pinnedVersion = randomUUID(),
    origin = 'https://localhost',
    csrf = opaque();
  const db = {
    $queryRaw: async (sql: TemplateStringsArray) =>
      sql[0]?.includes('session') ? [{ role: 'Teacher', id: owner }] : [],
    submission: {
      findFirst: vi.fn(async () => ({
        id: submission,
        source: 'teacher-only source',
        task: { pin: pinnedVersion },
        choice: { language: { code: 'python' } },
        job: { state: 'succeeded', verdict: 'Accepted' },
        grades: [],
      })),
    },
    execution_job: { findFirst: vi.fn(async () => null) },
  } as unknown as PrismaClient;
  const app = createApp({
    db,
    origin,
    key: opaque(),
    mailKey: randomBytes(32),
  });
  const headers = {
    Origin: origin,
    'X-CSRF-Token': csrf,
    Cookie: '__Host-cv-csrf=' + csrf + '; __Host-cv=' + opaque(),
  };
  const response = await request(app)
    .get('/api/v1/teacher/submissions/' + submission)
    .set(headers)
    .expect(200);
  expect(response.body.publishedVersionId).toBe(pinnedVersion);
  expect(response.body).not.toHaveProperty('task');
  expect(db.submission.findFirst).toHaveBeenCalledWith(
    expect.objectContaining({
      where: {
        id: submission,
        task: { test: { owner } },
      },
    }),
  );
});
it('scopes result reads and never returns private reasoning or source', async () => {
  const findFirst = vi
    .fn()
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({
      selection: 'best',
      problems: [
        {
          bank: 'bank',
          published: { snapshot: { marks: 10 } },
          attempts: [
            {
              id: 'a',
              job: { verdict: 'Wrong Answer' },
              score: 2,
              grades: [{ feedback: 'review', score: 7, reason: 'private' }],
              source: 'private',
            },
          ],
        },
      ],
    });
  const db = { exam: { findFirst } } as unknown as PrismaClient;
  await expect(results(db, 'student', 'exam')).rejects.toThrow('NOT_FOUND');
  expect(await results(db, 'student', 'exam')).toEqual({
    total: 7,
    problems: [
      { problemId: 'bank', score: 7, maximum: 10, feedback: 'review' },
    ],
  });
  const query = findFirst.mock.calls[0]![0];
  expect(query.where.released_at).toEqual({ not: null });
  expect(query.include.problems.include.attempts.where.student).toBe('student');
});
