import { randomBytes, randomUUID } from 'node:crypto';
import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { opaque } from '../src/auth/security.ts';
import type { PrismaClient } from '../src/generated/prisma/client.ts';

const origin = 'https://localhost';
const teacherId = randomUUID();
const problemId = randomUUID();
const referenceId = randomUUID();
const versionId = randomUUID();

function appFor(
  role: string,
  models: Record<string, unknown>,
) {
  const queryRaw = vi.fn().mockResolvedValue([
    {
      id: teacherId,
      email: 'teacher@example.test',
      role,
      sessionId: randomUUID(),
    },
  ]);
  const db = {
    $queryRaw: queryRaw,
    problem: {
      findFirst: vi.fn().mockResolvedValue({ rev: 4 }),
    },
    problem_version: {
      findUnique: vi.fn().mockResolvedValue({
        id: versionId,
        reference: { id: referenceId },
      }),
    },
    execution_job: {
      findFirst: vi.fn().mockResolvedValue(null),
    },
    ...models,
  } as unknown as PrismaClient;
  const app = createApp({
    db,
    key: opaque(),
    origin,
    mailKey: randomBytes(32),
  });
  return { app, cookie: `__Host-cv=${opaque()}`, db };
}

const path = `/api/v1/problems/${problemId}/references/${referenceId}/verification`;

it('requires the Teacher role before reading verification status', async () => {
  const { app, cookie, db } = appFor('Student', {});

  await request(app).get(path).set('Cookie', cookie).expect(403);
  expect(db.problem.findFirst).not.toHaveBeenCalled();
});

it('conceals a problem owned by another Teacher', async () => {
  const findFirst = vi.fn().mockResolvedValue(null);
  const { app, cookie, db } = appFor('Teacher', {
    problem: { findFirst },
  });

  await request(app).get(path).set('Cookie', cookie).expect(404);
  expect(findFirst).toHaveBeenCalledWith({
    where: { id: problemId, owner: teacherId },
    select: { rev: true },
  });
  expect(db.problem_version.findUnique).not.toHaveBeenCalled();
  expect(db.execution_job.findFirst).not.toHaveBeenCalled();
});

it('conceals a reference that is not on the current problem version', async () => {
  const otherReferenceId = randomUUID();
  const { app, cookie, db } = appFor('Teacher', {
    problem_version: {
      findUnique: vi.fn().mockResolvedValue({
        id: versionId,
        reference: { id: otherReferenceId },
      }),
    },
  });

  await request(app).get(path).set('Cookie', cookie).expect(404);
  expect(db.execution_job.findFirst).not.toHaveBeenCalled();
});

it('returns only the current version reference job status and verdict', async () => {
  const jobId = randomUUID();
  const findFirst = vi.fn().mockResolvedValue({
    id: jobId,
    state: 'succeeded',
    verdict: 'Accepted',
  });
  const { app, cookie, db } = appFor('Teacher', {
    execution_job: { findFirst },
  });

  const response = await request(app).get(path).set('Cookie', cookie).expect(200);

  expect(response.body).toEqual({
    referenceId,
    version: 4,
    id: jobId,
    state: 'succeeded',
    verdict: 'Accepted',
  });
  expect(findFirst).toHaveBeenCalledWith({
    where: { kind: 'reference', version: versionId, logical_key: referenceId },
    select: { id: true, state: true, verdict: true },
  });
});

it('reports notRequested without enqueuing or returning private case data', async () => {
  const { app, cookie, db } = appFor('Teacher', {});

  const response = await request(app).get(path).set('Cookie', cookie).expect(200);

  expect(response.body).toEqual({
    referenceId,
    version: 4,
    id: null,
    state: 'notRequested',
    verdict: null,
  });
  expect(db.execution_job.findFirst).toHaveBeenCalledTimes(1);
  expect(db.$queryRaw).toHaveBeenCalledTimes(1);
  expect(db.execution_job.create).toBeUndefined();
});
