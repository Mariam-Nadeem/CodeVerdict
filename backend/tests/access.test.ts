import { randomBytes, randomUUID } from 'node:crypto';
import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { opaque } from '../src/auth/security.ts';
import type { PrismaClient } from '../src/generated/prisma/client.ts';
import { seal } from '../src/seal.ts';

const origin = 'https://localhost';
const caseKey = randomBytes(32);
const student = randomUUID();
const id = randomUUID();
const headers = { Cookie: '__Host-cv=' + opaque() };

function fixture(role: string) {
  const query = vi.fn().mockResolvedValueOnce([{ role, id: student }]);
  const findMany = vi.fn().mockResolvedValue([]);
  const db = {
    $queryRaw: query,
    submission: { findMany },
  } as unknown as PrismaClient;
  return {
    app: createApp({ db, key: opaque(), origin, caseKey }),
    query,
    findMany,
  };
}

// QA-02. Match the Assignment 2 inventory, including both draft methods.
const routes = [
  ['Admin', 'get', '/admin/users'],
  ['Admin', 'get', '/admin/users/:id'],
  ['Admin', 'post', '/admin/users'],
  ['Admin', 'delete', '/admin/users/:id'],
  ['Admin', 'post', '/admin/users/:id/restore'],
  ['Admin', 'patch', '/admin/users/:id'],
  ['Admin', 'post', '/admin/users/:id/invitations'],
  ['Admin', 'post', '/admin/students/import'],
  ['Admin', 'get', '/admin/settings'],
  ['Admin', 'patch', '/admin/settings'],
  ['Admin', 'get', '/admin/judging'],
  ['Admin', 'get', '/admin/dashboard'],
  ['Admin', 'get', '/admin/tests'],
  ['Admin', 'get', '/admin/submissions'],
  ['Admin', 'get', '/admin/audit'],
  ['Admin', 'get', '/admin/mail'],
  ['Teacher', 'get', '/problems'],
  ['Admin', 'get', '/admin/problems'],
  ['Teacher', 'get', '/problems/:id'],
  ['Admin', 'get', '/admin/problems/:id'],
  ['Teacher', 'get', '/problems/:id/cases'],
  ['Admin', 'get', '/admin/problems/:id/cases'],
  ['Teacher', 'post', '/problems'],
  ['Teacher', 'patch', '/problems/:id'],
  ['Teacher', 'post', '/problems/:id/archive'],
  ['Teacher', 'post', '/problems/:id/publish'],
  ['Teacher', 'post', '/problems/:id/verify'],
  ['Teacher', 'post', '/problems/:id/references'],
  ['Teacher', 'post', '/problems/:id/cases'],
  ['Teacher', 'post', '/problems/:id/cases/import'],
  ['Teacher', 'patch', '/problems/:id/cases/:caseId'],
  ['Teacher', 'delete', '/problems/:id/cases/:caseId'],
  ['Teacher', 'get', '/teacher/tests'],
  ['Teacher', 'get', '/teacher/tests/:id'],
  ['Teacher', 'post', '/teacher/tests'],
  ['Teacher', 'patch', '/teacher/tests/:id'],
  ['Teacher', 'post', '/teacher/tests/:id/assignments'],
  ['Teacher', 'post', '/teacher/tests/:id/publish'],
  ['Teacher', 'get', '/teacher/tests/:id/submissions'],
  ['Teacher', 'get', '/teacher/tests/:id/drafts'],
  ['Teacher', 'get', '/teacher/tests/:id/standings'],
  ['Teacher', 'get', '/teacher/tests/:id/analytics'],
  ['Teacher', 'get', '/teacher/submissions/:id'],
  ['Teacher', 'post', '/teacher/submissions/:id/rejudge'],
  ['Teacher', 'patch', '/teacher/submissions/:id/grade'],
  ['Teacher', 'post', '/teacher/tests/:id/release'],
  ['Student', 'get', '/tests'],
  ['Student', 'post', '/tests/join'],
  ['Student', 'post', '/tests/:id/start'],
  ['Student', 'get', '/tests/:id'],
  ['Student', 'get', '/tests/:id/problems/:problemId'],
  ['Student', 'get', '/tests/:id/drafts/:problemId/:language'],
  ['Student', 'put', '/tests/:id/drafts/:problemId/:language'],
  ['Student', 'get', '/tests/:id/results'],
  ['Student', 'get', '/tests/:id/submissions'],
  ['Student', 'get', '/submissions/:submission'],
  ['Student', 'get', '/runs/:run'],
  ['Student', 'post', '/submissions'],
  ['Student', 'post', '/runs'],
  ['Teacher', 'post', '/problems/:id/ai-inputs'],
  ['Teacher', 'get', '/problems/:id/ai-inputs/:job'],
  ['Teacher', 'patch', '/problems/:id/ai-inputs/:proposal'],
] as const;

it.each(routes)(
  'restricts %s %s %s to its role',
  async (owner, method, path) => {
    for (const role of ['Student', 'Teacher', 'Admin'].filter(
      (r) => r !== owner,
    )) {
      const { app, query } = fixture(role);
      const url = path.replace(':language', 'python').replace(/:\w+/g, id);
      const response = await request(app)
        [method]('/api/v1' + url)
        .set(headers)
        .expect(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
      expect(query).toHaveBeenCalledTimes(1);
    }
  },
);

it('scopes submission lookup to the caller and conceals misses', async () => {
  const { app, findMany } = fixture('Student');
  await request(app)
    .get('/api/v1/submissions/' + id)
    .set(headers)
    .expect(404);
  expect(findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where: expect.objectContaining({ student, id }),
    }),
  );
});

it('conceals another student’s run even with a valid job id', async () => {
  const { app, query } = fixture('Student');
  query.mockResolvedValueOnce([
    {
      run_request: seal(caseKey, id + 'request', { student: randomUUID() }),
      run_result: seal(caseKey, id + 'result', ['private-output']),
    },
  ]);
  const response = await request(app)
    .get('/api/v1/runs/' + id)
    .set(headers)
    .expect(404);
  expect(response.body.error.code).toBe('NOT_FOUND');
  expect(response.text).not.toContain('private-output');
});
