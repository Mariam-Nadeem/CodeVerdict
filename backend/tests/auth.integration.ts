import { modules } from './modules.fixture.ts';
import express from 'express';
import request from 'supertest';
import { afterAll, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { createDatabase } from '../src/db/client.ts';
import { opaque, hashPassword, digest } from '../src/auth/security.ts';
import { authorize } from '../src/auth/sessions.ts';
import { issue, type Mail } from '../src/auth/store.ts';
if (
  process.env.CV_DISPOSABLE !== 'yes' ||
  process.env.DB_CONNECTION_MODE !== 'compose'
)
  throw new Error('Disposable Compose fixture required');
const db = createDatabase(true);
afterAll(() => db.$disconnect());
const origin = 'https://localhost';
const inbox: Mail[] = [];
const app = createApp({
  db,
  key: opaque(),
  origin,
  mail: async (m) => {
    inbox.push(m);
  },
});
const base = '/api/v1';
const password = opaque();
const email = 'student@example.test';
async function browser() {
  const bootstrap = await request(app)
    .get(base + '/me')
    .expect(401);
  const csrf = bootstrap.headers['x-csrf-token'];
  const headers = {
    Origin: origin,
    'X-CSRF-Token': csrf,
    Cookie: '__Host-cv-csrf=' + csrf,
  };
  return {
    post: (path: string, body: object) =>
      request(app)
        .post(base + path)
        .set(headers)
        .send(body),
    logout: (cookie: string) =>
      request(app)
        .delete(base + '/sessions/current')
        .set(headers)
        .set('Cookie', headers.Cookie + '; ' + cookie),
  };
}
const me = (cookie: string) =>
  request(app)
    .get(base + '/me')
    .set('Cookie', cookie);
it('has one essential seed after two runs and enforces restricted grants and constraints', async () => {
  expect(await db.account.count({ where: { role: 'Admin' } })).toBe(1);
  expect(await db.language.count()).toBe(3);
  expect(await db.settings.count()).toBe(1);
  for (const sql of [
    'CREATE TABLE app.blocked(i int)',
    'ALTER TABLE account ADD COLUMN bad int',
    'DELETE FROM _prisma_migrations',
    'SELECT * FROM _prisma_migrations',
    'UPDATE settings SET rev=2',
    'DELETE FROM audit_event',
    'UPDATE audit_event SET detail=detail',
    'TRUNCATE session',
    'UPDATE account SET role=role',
    'UPDATE token SET expires=expires',
    'UPDATE session SET digest=digest',
    'UPDATE identity SET email=email',
  ]) {
    await expect(db.$executeRawUnsafe(sql)).rejects.toMatchObject({
      meta: { driverAdapterError: { cause: { originalCode: '42501' } } },
    });
  }
  await expect(
    db.account.create({ data: { role: 'Judge', state: 'active' } }),
  ).rejects.toThrow();
  await expect(
    db.session.create({
      data: {
        user: crypto.randomUUID(),
        account_rev: 1,
        digest: digest(opaque()),
        expires: new Date(Date.now() + 60000),
      },
    }),
  ).rejects.toThrow();
});
it('requires CSRF and rejects oversized, malformed and unexpected fields', async () => {
  const { post } = await browser();
  await request(app)
    .post(base + '/sessions')
    .send({ email, password })
    .expect(403);
  await post('/sessions', { email, password, role: 'Admin' }).expect(422);
  await post('/sessions', { email, password: 'x'.repeat(5000) }).expect(413);
  await post('/sessions', { email, password })
    .set('Origin', 'https://wrong.example')
    .expect(403);
  await post('/sessions', {})
    .type('json')
    .serialize(() => '{')
    .expect(400);
});
it('registers once, verifies once and revokes sessions and sibling tokens on reset', async () => {
  const { post, logout } = await browser();
  const form = { email, password };
  const result = await post('/registrations', form).expect(202);
  const duplicate = await post('/registrations', {
    email: email.toUpperCase(),
    password,
  }).expect(202);
  expect(duplicate.body).toEqual(result.body);
  expect(inbox.length).toBe(1);
  const denial = await post('/sessions', form).expect(401);
  expect(
    (
      await post('/sessions', {
        email: 'unknown@example.test',
        password,
      }).expect(401)
    ).body,
  ).toEqual(denial.body);
  const expired = {
    created_at: new Date(Date.now() - 7200000),
    expires: new Date(Date.now() - 3600000),
  };
  const first = opaque();
  const student = await db.identity.findUniqueOrThrow({
    where: { email_key: email },
  });
  await db.token.create({
    data: {
      ...expired,
      user: student.user,
      account_rev: 1,
      purpose: 'verify',
      digest: digest(first),
    },
  });
  await post('/verifications/confirm', { token: first }).expect(422);
  await post('/verifications', { email }).expect(202);
  const token = inbox.at(-1)!.token;
  const concurrent = await Promise.all(
    [1, 2].map(() => post('/verifications/confirm', { token })),
  );
  expect(concurrent.map((r) => r.status).sort()).toEqual([204, 422]);
  await post('/admin/sessions', form).expect(401);
  const signed = await post('/sessions', form).expect(201);
  expect(signed.body).toEqual({ id: expect.any(String), role: 'Student' });
  const set = String(signed.headers['set-cookie']);
  for (const flag of ['Secure', 'HttpOnly', 'SameSite=Strict', 'Path=/'])
    expect(set.includes(flag)).toBe(true);
  const cookie = set.split(';')[0]!;
  expect((await me(cookie).expect(200)).body).toEqual({
    ...signed.body,
    email,
  });
  const staff = express().get('/', authorize(db, 'Teacher'), (_req, res) => {
    res.sendStatus(204);
  });
  await request(staff).get('/').set('Cookie', cookie).expect(403);
  await logout(cookie).expect(204);
  await me(cookie).expect(401);
  const again = await post('/sessions', form).expect(201);
  const live = String(again.headers['set-cookie']).split(';')[0]!;
  const unknown = await post('/password-resets', {
    email: 'unknown@example.test',
  }).expect(202);
  const known = await post('/password-resets', { email }).expect(202);
  expect(known.body).toEqual(unknown.body);
  const reset = { token: opaque(), newPassword: opaque() };
  await db.token.create({
    data: {
      ...expired,
      user: student.user,
      account_rev: 2,
      purpose: 'reset',
      digest: digest(reset.token),
    },
  });
  await post('/password-resets/confirm', reset).expect(422);
  await post('/password-resets', { email }).expect(202);
  reset.token = inbox.at(-1)!.token;
  await post('/password-resets', { email }).expect(202);
  await post('/password-resets/confirm', reset).expect(204);
  await post('/password-resets/confirm', reset).expect(422);
  await post('/password-resets/confirm', {
    ...reset,
    token: inbox.at(-1)!.token,
  }).expect(422);
  await me(live).expect(401);
  await post('/sessions', form).expect(401);
  await post('/sessions', { email, password: reset.newPassword }).expect(201);
  expect(
    JSON.stringify([result.body, known.body, denial.body]).includes(password),
  ).toBe(false);
});
it('separates Admin and Teacher, checks expiry, invitation and disabled status', async () => {
  const { post } = await browser();
  for (const role of ['Teacher', 'Admin']) {
    const email = role.toLowerCase() + '@example.test';
    const teacher = role === 'Teacher';
    const a = await db.account.create({
      data: {
        role,
        state: teacher ? 'invited' : 'active',
        identity: {
          create: {
            email,
            email_key: email,
            password_hash: teacher ? null : await hashPassword(password),
          },
        },
      },
    });
    if (teacher) {
      const { token } = await issue(db, a.id, a.rev, 'invite', email);
      await post('/invitations/accept', { token, password }).expect(200);
      await post('/invitations/accept', { token, password }).expect(422);
    }
    const path = teacher ? '/sessions' : '/admin/sessions';
    await post(teacher ? '/admin/sessions' : '/sessions', {
      email,
      password,
    }).expect(401);
    const login = await post(path, { email, password }).expect(201);
    const cookie = String(login.headers['set-cookie']).split(';')[0]!;
    await me(cookie).expect(200);
    const stale = opaque();
    await db.session.create({
      data: {
        user: a.id,
        account_rev: teacher ? 2 : 1,
        digest: digest(stale),
        created_at: new Date(Date.now() - 7200000),
        expires: new Date(Date.now() - 3600000),
      },
    });
    await me('__Host-cv=' + stale).expect(401);
    const fresh = await post(path, { email, password }).expect(201);
    await db.account.update({
      where: { id: a.id },
      data: { state: 'disabled' },
    });
    await me(String(fresh.headers['set-cookie']).split(';')[0]!).expect(401);
    await post(path, { email, password }).expect(401);
  }
});
it('throttles repeated failures without exposing credentials', async () => {
  const { post } = await browser();
  for (let i = 0; i < 7; i++) {
    const result = await post('/sessions', {
      email: 'blocked@example.test',
      password,
    }).expect(i === 6 ? 429 : 401);
    if (i === 6) expect(result.headers['retry-after']).toBeTruthy();
    expect(JSON.stringify(result.body).includes(password)).toBe(false);
  }
});
modules(db);
