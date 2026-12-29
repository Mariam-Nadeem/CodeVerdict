import { expect, it, vi } from 'vitest';
import request from 'supertest';
import { randomBytes, randomUUID } from 'node:crypto';
import { createApp } from '../src/app.ts';
import { opaque } from '../src/auth/security.ts';
import type { PrismaClient } from '../src/generated/prisma/client.ts';

function appFor(
  role: 'Admin' | 'Teacher' | 'Student',
  models: Record<string, unknown>,
) {
  const id = randomUUID(),
    csrf = opaque(),
    origin = 'https://localhost';
  const db = {
    $queryRaw: async () => [
      { id, role, email: 'staff@example.test', sessionId: randomUUID() },
    ],
    ...models,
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
    Cookie: `__Host-cv-csrf=${csrf}; __Host-cv=${opaque()}`,
  };
  return { app, headers, id };
}

it('pages Admin test inventory and filters lifecycle state without selecting private data', async () => {
  const owner = randomUUID(),
    test = randomUUID();
  const findMany = vi.fn(async (_args: unknown) => {
    void _args;
    return [
      {
        id: test,
        owner,
        title: 'Midterm',
        opens: new Date(1),
        closes: new Date(2),
        published_at: new Date(0),
        released_at: null,
      },
    ];
  });
  const f = appFor('Admin', { exam: { findMany } });
  const response = await request(f.app)
    .get('/api/v1/admin/tests?limit=1&state=published')
    .set(f.headers)
    .expect(200);
  expect(response.body.items[0]).toMatchObject({
    id: test,
    owner,
    status: 'published',
  });
  expect(response.body.nextCursor).toBeNull();
  expect(findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      take: 2,
      where: expect.objectContaining({
        published_at: { not: null },
        released_at: null,
      }),
    }),
  );
  const testQuery = findMany.mock.calls[0]![0] as {
    select: Record<string, unknown>;
  };
  expect(testQuery.select).not.toHaveProperty('codes');
});

it('pages Admin submission summaries with owner and status filters and omits source', async () => {
  const owner = randomUUID(),
    submission = randomUUID(),
    test = randomUUID(),
    student = randomUUID(),
    problem = randomUUID();
  const findMany = vi.fn(async (_args: unknown) => {
    void _args;
    return [
      {
        id: submission,
        student,
        exam_id: test,
        bank: problem,
        submitted_at: new Date(1),
        score: 4,
        task: { test: { owner } },
        job: { state: 'succeeded', verdict: 'Accepted' },
      },
    ];
  });
  const f = appFor('Admin', { submission: { findMany } });
  const response = await request(f.app)
    .get(
      `/api/v1/admin/submissions?owner=${owner}&state=succeeded&verdict=Accepted`,
    )
    .set(f.headers)
    .expect(200);
  expect(response.body.items[0]).toMatchObject({
    id: submission,
    owner,
    testId: test,
    state: 'succeeded',
    verdict: 'Accepted',
  });
  const submissionQuery = findMany.mock.calls[0]![0] as {
    select: Record<string, unknown>;
    where: { task: { test: { owner: string } } };
  };
  expect(submissionQuery.select).not.toHaveProperty('source');
  expect(submissionQuery.where.task.test.owner).toBe(owner);
});

it('scopes Teacher drafts to an owned test and pages without exposing other tests', async () => {
  const test = randomUUID(),
    student = randomUUID(),
    problem = randomUUID(),
    language = randomUUID(),
    savedAt = new Date(100);
  const count = vi.fn(async () => 1);
  const findMany = vi.fn(async (_args: unknown) => {
    void _args;
    return [
      {
        student,
        bank: problem,
        lang: language,
        source: 'student source',
        saved_at: savedAt,
        choice: { language: { code: 'python' } },
      },
    ];
  });
  const f = appFor('Teacher', {
    exam: { count },
    draft: { findMany },
    submission: { findMany: vi.fn(async () => []) },
  });
  const response = await request(f.app)
    .get(`/api/v1/teacher/tests/${test}/drafts?limit=10`)
    .set(f.headers)
    .expect(200);
  expect(count).toHaveBeenCalledWith({ where: { id: test, owner: f.id } });
  expect(response.body.items[0]).toEqual({
    studentId: student,
    problemId: problem,
    language: 'python',
    source: 'student source',
    savedAt: savedAt.toISOString(),
  });
  const draftQuery = findMany.mock.calls[0]![0] as {
    where: { exam_id: string };
  };
  expect(draftQuery.where.exam_id).toBe(test);
  count.mockResolvedValueOnce(0);
  await request(f.app)
    .get(`/api/v1/teacher/tests/${test}/drafts`)
    .set(f.headers)
    .expect(404);
});

it('omits a saved draft when the identical source was already submitted', async () => {
  const test = randomUUID(),
    student = randomUUID(),
    problem = randomUUID(),
    language = randomUUID();
  const source = 'print(1)';
  const f = appFor('Teacher', {
    exam: { count: vi.fn(async () => 1) },
    draft: {
      findMany: vi.fn(async () => [
        {
          student,
          bank: problem,
          lang: language,
          source,
          saved_at: new Date(100),
          choice: { language: { code: 'python' } },
        },
      ]),
    },
    submission: {
      findMany: vi.fn(async () => [
        { student, bank: problem, lang: language, source },
      ]),
    },
  });
  const response = await request(f.app)
    .get(`/api/v1/teacher/tests/${test}/drafts`)
    .set(f.headers)
    .expect(200);
  expect(response.body.items).toEqual([]);
  expect(response.body.nextCursor).toBeNull();
});

it('denies Admin inventory routes to non-Admin sessions', async () => {
  const f = appFor('Student', { exam: { findMany: vi.fn() } });
  await request(f.app).get('/api/v1/admin/tests').set(f.headers).expect(403);
});

it('returns the real lifecycle status for an owned Teacher test', async () => {
  const test = randomUUID();
  const findMany = vi.fn(async (_args: unknown) => {
    void _args;
    return [
      {
        id: test,
        rev: 2,
        title: 'Published exam',
        opens: new Date(1),
        closes: new Date(2),
        published_at: new Date(0),
        released_at: null,
      },
    ];
  });
  const f = appFor('Teacher', { exam: { findMany } });
  const response = await request(f.app)
    .get('/api/v1/teacher/tests')
    .set(f.headers)
    .expect(200);
  expect(response.body.items[0]).toMatchObject({
    id: test,
    status: 'published',
  });
});

it('returns owner-scoped standings with shared ranks and independent release state', async () => {
  const test = randomUUID(),
    studentA = randomUUID(),
    studentB = randomUUID();
  const findFirst = vi.fn(async () => ({
    id: test,
    standings_enabled: true,
    selection: 'best',
    wrong_penalty: null,
    members: [{ student: studentA }, { student: studentB }],
    problems: [],
  }));
  const f = appFor('Teacher', {
    exam: { findFirst },
    $queryRaw: async (sql: TemplateStringsArray) =>
      sql[0]?.includes('standings_released_at')
        ? [{ standings_released_at: null }]
        : [
            {
              id: f.id,
              role: 'Teacher',
              email: 'staff@example.test',
              sessionId: randomUUID(),
            },
          ],
  });
  const response = await request(f.app)
    .get(`/api/v1/teacher/tests/${test}/standings?limit=1`)
    .set(f.headers)
    .expect(200);
  expect(findFirst).toHaveBeenCalledWith(
    expect.objectContaining({
      where: { id: test, owner: f.id, published_at: { not: null } },
    }),
  );
  expect(response.body).toMatchObject({
    enabled: true,
    releasedAt: null,
    items: [{ rank: 1 }],
  });
  expect(response.body.nextCursor).toBeTruthy();
});

it('returns per-problem analytics from selected completed submissions', async () => {
  const test = randomUUID(),
    student = randomUUID(),
    problem = randomUUID(),
    submission = randomUUID();
  const findFirst = vi.fn(async () => ({
    selection: 'best',
    wrong_penalty: null,
    problems: [
      {
        bank: problem,
        published: { snapshot: { marks: 10 } },
        attempts: [
          {
            id: submission,
            student,
            score: 8,
            job: { state: 'succeeded', verdict: 'Accepted' },
            grades: [],
          },
        ],
      },
    ],
  }));
  const f = appFor('Teacher', { exam: { findFirst } });
  const response = await request(f.app)
    .get(`/api/v1/teacher/tests/${test}/analytics?problemId=${problem}`)
    .set(f.headers)
    .expect(200);
  expect(response.body.items).toEqual([
    {
      problemId: problem,
      acceptanceRate: 1,
      averageScore: 8,
      scoreDistribution: [{ score: 8, count: 1 }],
      verdictCounts: [{ verdict: 'Accepted', count: 1 }],
    },
  ]);
});
