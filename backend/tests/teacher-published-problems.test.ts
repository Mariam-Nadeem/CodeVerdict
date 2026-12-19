import { randomBytes } from 'node:crypto';
import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { opaque } from '../src/auth/security.ts';
import type { PrismaClient } from '../src/generated/prisma/client.ts';

const versionId = '10000000-0000-4000-8000-000000000001';
const problemId = '20000000-0000-4000-8000-000000000002';
const teacherId = '30000000-0000-4000-8000-000000000003';
const origin = 'https://localhost';

function appFor(role: string) {
  const settings = {
    findFirstOrThrow: vi.fn().mockResolvedValue({
      max_time_ms: 4000,
      max_memory_mib: 256,
    }),
  };
  const problem_version = {
    findMany: vi.fn().mockResolvedValue([
      {
        id: versionId,
        bank: problemId,
        title: 'Add two numbers',
        difficulty: 'easy',
        cases: [{ visibility: 'hidden', input: 'not returned' }],
        starters: [{ source: 'not returned' }],
      },
    ]),
  };
  const db = {
    $queryRaw: vi.fn().mockResolvedValue([
      {
        id: teacherId,
        email: 'teacher@example.test',
        role,
        sessionId: 'session-id',
      },
    ]),
    settings,
    problem_version,
  } as unknown as PrismaClient;
  return {
    app: createApp({ db, key: opaque(), origin, caseKey: randomBytes(32) }),
    cookie: `__Host-cv=${opaque()}`,
    problem_version,
    settings,
  };
}

it('requires an authenticated session', async () => {
  const { app, problem_version, settings } = appFor('Teacher');
  await request(app).get('/api/v1/teacher/published-problems').expect(401);
  expect(settings.findFirstOrThrow).not.toHaveBeenCalled();
  expect(problem_version.findMany).not.toHaveBeenCalled();
});

it.each(['Student', 'Admin'])('denies %s access', async (role) => {
  const { app, cookie, problem_version, settings } = appFor(role);
  await request(app)
    .get('/api/v1/teacher/published-problems')
    .set('Cookie', cookie)
    .expect(403);
  expect(settings.findFirstOrThrow).not.toHaveBeenCalled();
  expect(problem_version.findMany).not.toHaveBeenCalled();
});

it('returns only the current Teacher’s confirmed, usable published versions', async () => {
  const { app, cookie, problem_version, settings } = appFor('Teacher');
  const response = await request(app)
    .get('/api/v1/teacher/published-problems')
    .set('Cookie', cookie)
    .expect(200);

  expect(settings.findFirstOrThrow).toHaveBeenCalledWith({
    orderBy: { rev: 'desc' },
    select: { max_time_ms: true, max_memory_mib: true },
  });
  expect(problem_version.findMany).toHaveBeenCalledWith({
    where: {
      id: { gt: undefined },
      publication: { teacher: teacherId, coverage_confirmed: true },
      problem: { owner: teacherId, archived_at: null },
      time_ms: { lte: 4000 },
      memory_mib: { lte: 256 },
    },
    orderBy: { id: 'asc' },
    take: 26,
    select: { id: true, bank: true, title: true, difficulty: true },
  });
  expect(response.body).toEqual({
    items: [
      {
        versionId,
        problemId,
        title: 'Add two numbers',
        difficulty: 'easy',
      },
    ],
    nextCursor: null,
  });
  expect(JSON.stringify(response.body)).not.toContain('not returned');
});

it('paginates published problems with the returned cursor', async () => {
  const secondVersionId = '10000000-0000-4000-8000-000000000004';
  const { app, cookie, problem_version } = appFor('Teacher');
  problem_version.findMany
    .mockResolvedValueOnce([
      {
        id: versionId,
        bank: problemId,
        title: 'Add two numbers',
        difficulty: 'easy',
      },
      {
        id: secondVersionId,
        bank: '20000000-0000-4000-8000-000000000005',
        title: 'Multiply two numbers',
        difficulty: 'medium',
      },
    ])
    .mockResolvedValueOnce([
      {
        id: secondVersionId,
        bank: '20000000-0000-4000-8000-000000000005',
        title: 'Multiply two numbers',
        difficulty: 'medium',
      },
    ]);

  const firstPage = await request(app)
    .get('/api/v1/teacher/published-problems?limit=1')
    .set('Cookie', cookie)
    .expect(200);

  expect(firstPage.body).toEqual({
    items: [
      {
        versionId,
        problemId,
        title: 'Add two numbers',
        difficulty: 'easy',
      },
    ],
    nextCursor: versionId,
  });

  const finalPage = await request(app)
    .get(`/api/v1/teacher/published-problems?limit=1&cursor=${versionId}`)
    .set('Cookie', cookie)
    .expect(200);

  expect(problem_version.findMany).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({
      where: expect.objectContaining({ id: { gt: versionId } }),
      take: 2,
    }),
  );
  expect(finalPage.body).toEqual({
    items: [
      {
        versionId: secondVersionId,
        problemId: '20000000-0000-4000-8000-000000000005',
        title: 'Multiply two numbers',
        difficulty: 'medium',
      },
    ],
    nextCursor: null,
  });
});
