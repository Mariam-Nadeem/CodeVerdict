import { processOne as aiStep } from '../src/ai/work.ts';
import {
  enqueue,
  claim,
  heartbeat,
  reconcile,
  finish,
} from '../src/execution/jobs.ts';
import request from 'supertest';
import { it, expect } from 'vitest';
import { randomBytes } from 'node:crypto';
import { createApp } from '../src/app.ts';
import { opaque, digest } from '../src/auth/security.ts';
import type { PrismaClient } from '../src/generated/prisma/client.ts';
import { smtp } from '../src/mail/smtp.ts';
import { deliver, type Send } from '../src/mail/outbox.ts';
export function modules(db: PrismaClient) {
  const origin = 'https://localhost',
    mailKey = randomBytes(32),
    caseKey = randomBytes(32);
  const app = createApp({ db, key: opaque(), origin, mailKey, caseKey });
  const base = '/api/v1';
  const client = (session: string) => {
    const csrf = opaque();
    const headers = {
      Origin: origin,
      'X-CSRF-Token': csrf,
      Cookie: '__Host-cv-csrf=' + csrf + '; __Host-cv=' + session,
    };
    return {
      get: (url: string) =>
        request(app)
          .get(base + url)
          .set(headers),
      post: (url: string, body?: object) => {
        const q = request(app)
          .post(base + url)
          .set(headers);
        return body ? q.send(body) : q;
      },
      patch: (url: string, body: object) =>
        request(app)
          .patch(base + url)
          .set(headers)
          .send(body),
      remove: (url: string) =>
        request(app)
          .delete(base + url)
          .set(headers),
    };
  };
  async function principal(role: string) {
    const email = opaque().toLowerCase() + '@example.test';
    const a =
      role === 'Admin'
        ? await db.account.findFirstOrThrow({
            where: { role, state: 'active' },
          })
        : await db.account.create({
            data: {
              role,
              state: 'active',
              verified_at: new Date(),
              identity: { create: { email, email_key: email } },
            },
          });
    const token = opaque();
    await db.session.create({
      data: {
        user: a.id,
        digest: digest(token),
        account_rev: a.rev,
        expires: new Date(Date.now() + 600000),
      },
    });
    return { ...client(token), id: a.id };
  }
  const processOne = (send: Send) => deliver(db, mailKey, origin, send);
  const send = smtp({
    NODE_ENV: 'test',
    SMTP_HOST: 'mailpit',
    SMTP_PORT: '1025',
    SMTP_FROM: 'service@example.test',
  });

  const address = 'recipient@example.test';
  it('restricts Admin endpoints, sends a real invitation through Mailpit and consumes it once', async () => {
    const admin = await principal('Admin'),
      student = await principal('Student'),
      teacher = await principal('Teacher');
    for (const path of [
      '/admin/users',
      '/admin/settings',
      '/admin/dashboard',
      '/admin/audit',
      '/admin/mail',
      '/admin/judging',
    ]) {
      await student.get(path).expect(403);
      await teacher.get(path).expect(403);
      await admin.get(path).expect(200);
    }
    await student.post('/admin/users', {}).expect(403);
    await admin
      .patch('/admin/users/' + admin.id, { version: 1, active: false })
      .expect(403);
    const result = await admin
      .post('/admin/users', {
        role: 'Teacher',
        email: address,
        name: 'Synthetic',
        invite: false,
      })
      .expect(201);
    const path = '/admin/users/' + result.body.id;
    await admin.post(path + '/invitations', {}).expect(202);
    expect(await processOne(send)).toBe(true);
    const url = 'http://mailpit:8025/api/v1';
    const list = await (await fetch(url + '/messages')).json();
    const message = list.messages.find(
      (m: { To: { Address: string }[] }) => m.To[0]?.Address === address,
    );
    expect(!!message).toBe(true);
    const { Text } = await (await fetch(url + '/message/' + message.ID)).json();
    const token = /invite#token=([\w-]{43})/.exec(Text)?.[1];
    expect(!!token).toBe(true);
    const password = opaque(),
      visitor = client('');
    await visitor.post('/invitations/accept', { token, password }).expect(200);
    await visitor.post('/invitations/accept', { token, password }).expect(422);
    const login = await visitor
      .post('/sessions', { email: address, password })
      .expect(201);
    const cookie = String(login.headers['set-cookie']).split(';')[0]!;
    await request(app)
      .get(base + '/me')
      .set('Cookie', cookie)
      .expect(200);
    const query = await admin
      .get('/admin/users?role=Teacher&search=synthetic&limit=1')
      .expect(200);
    expect(query.body.items[0].email).toBe(address);
    expect((await admin.get(path).expect(200)).body.version).toBe(2);
    await processOne(send);
    expect(
      await db.mail_intent.count({ where: { state: 'sent', kind: 'welcome' } }),
    ).toBe(1);
    await admin
      .patch(path, { version: 2, email: 'fixture@example.test' })
      .expect(409);
    await admin.patch(path, { version: 2, active: false }).expect(200);
    await request(app)
      .get(base + '/me')
      .set('Cookie', cookie)
      .expect(401);
    await admin
      .patch(path, {
        version: 3,
        active: true,
        name: 'Updated',
        role: 'Student',
      })
      .expect(200);
    await admin
      .patch(path, { version: 4, email: 'changed@example.test' })
      .expect(200);
    expect((await admin.get(path)).body.state).toBe('invited');
    await student.remove(path).send({ version: 5 }).expect(403);
    await admin.remove(path).send({ version: 4 }).expect(409);
    await admin.remove(path).send({ version: 5 }).expect(204);
    expect((await admin.get(path)).body.state).toBe('deletion_pending');
    await admin.patch(path, { version: 6, active: true }).expect(403);
    await admin.post(path + '/restore', { version: 6 }).expect(200);
    expect((await admin.get(path)).body.state).toBe('disabled');
  });
  it('queues registration and recovery atomically, records three failed delivery attempts without payloads', async () => {
    const visitor = client(''),
      email = 'recover@example.test';
    await visitor
      .post('/registrations', { email, password: opaque() })
      .expect(202);
    let token: string | undefined;
    await processOne(async (m) => {
      await send(m);
      token = /verify#token=([\w-]{43})/.exec(m.text)?.[1];
    });
    await visitor.post('/verifications/confirm', { token }).expect(204);
    await processOne(send);
    await visitor.post('/password-resets', { email }).expect(202);
    const job = await db.mail_intent.findFirstOrThrow({
      where: { kind: 'reset' },
    });
    expect(Buffer.from(job.delivery_secret!).includes(email)).toBe(false);
    for (let n = 1; n <= 3; n++) {
      await db.mail_intent.update({
        where: { id: job.id },
        data: { due: new Date(0) },
      });
      await processOne(async () => {
        throw new Error('synthetic transport marker');
      });
      const current = await db.mail_intent.findUniqueOrThrow({
        where: { id: job.id },
      });
      expect(current.state).toBe(n < 3 ? 'queued' : 'failed');
      expect(current.attempts).toBe(n);
      if (n === 3) expect(current.delivery_secret).toBeNull();
    }
    expect(
      await db.mail_attempt.count({
        where: { intent: job.id, status: 'failed' },
      }),
    ).toBe(3);
    await visitor.post('/password-resets', { email }).expect(202);
    const retry = await db.mail_intent.findFirstOrThrow({
      where: { kind: 'reset', state: 'queued' },
    });
    expect(
      await processOne(async () => {
        throw new Error('synthetic temporary failure');
      }),
    ).toBe(true);
    expect(await processOne(send)).toBe(false);
    await db.mail_intent.update({
      where: { id: retry.id },
      data: { due: new Date(0) },
    });
    expect(await processOne(send)).toBe(true);
    expect(
      await db.mail_intent.findUniqueOrThrow({ where: { id: retry.id } }),
    ).toMatchObject({ state: 'sent', attempts: 2, delivery_secret: null });
    expect(
      await db.mail_attempt.findMany({
        where: { intent: retry.id },
        orderBy: { number: 'asc' },
        select: { status: true },
      }),
    ).toEqual([{ status: 'failed' }, { status: 'sent' }]);
    const delivered = await (
      await fetch('http://mailpit:8025/api/v1/messages')
    ).json();
    const subjects = delivered.messages
      .filter((m: { To: { Address: string }[] }) => m.To[0]?.Address === email)
      .map((m: { Subject: string }) => m.Subject);
    expect(subjects).toEqual(
      expect.arrayContaining([
        'Welcome to CodeVerdict',
        'Verify your email',
        'Reset your password',
      ]),
    );
    const admin = await principal('Admin');
    const log = await admin.get('/admin/mail?status=failed').expect(200);
    expect(log.text.includes('marker') || log.text.includes(email)).toBe(false);
  });
  it('rejects entire malformed and duplicate CSV imports and creates invited Students atomically', async () => {
    const admin = await principal('Admin');
    const run = (rows: string) =>
      admin
        .post('/admin/students/import')
        .attach('file', Buffer.from('name,email\n' + rows), 'accounts.csv');
    const first = 'First,first@example.test\n';
    await run(first + 'Other,FIRST@example.test').expect(409);
    await run(first + 'Other,malformed').expect(422);
    await run(first + 'Other,fixture@example.test').expect(409);
    expect(
      await db.identity.count({ where: { email_key: 'first@example.test' } }),
    ).toBe(0);
    await run(first + 'Second,second@example.test').expect(201, { created: 2 });
    expect(
      await db.mail_intent.count({
        where: { kind: 'invite', state: 'queued' },
      }),
    ).toBe(2);
    const result = await admin
      .get('/admin/users?state=invited&role=Student&limit=1')
      .expect(200);
    expect(!!result.body.nextCursor).toBe(true);
    await admin
      .get('/admin/users?limit=1&cursor=' + result.body.nextCursor)
      .expect(200);
  });
  it('validates settings and creates one immutable revision per accepted edit', async () => {
    const a = await principal('Admin'),
      path = '/admin/settings';
    for (const patch of [
      { maxTimeMs: -1 },
      { enabledLanguages: [] },
      { aiEnabled: 1 },
      { emailOptions: { smtp: 'invalid' } },
    ])
      await a.patch(path, { version: 1, ...patch }).expect(422);
    const result = await a
      .patch(path, {
        version: 1,
        maxTimeMs: 1500,
        maxMemoryMiB: 128,
        enabledLanguages: ['python'],
        aiEnabled: true,
        emailOptions: { welcome: true },
      })
      .expect(200);
    expect(result.body.version).toBe(2);
    await a.patch(path, { version: 1, aiEnabled: false }).expect(409);
    expect(await db.settings.count()).toBe(2);
  });
  it('enforces ownership, prevents disclosure and refuses publication even with sufficient cases and a reference', async () => {
    const teacher = await principal('Teacher'),
      other = await principal('Teacher'),
      student = await principal('Student'),
      admin = await principal('Admin');
    const body = {
      title: 'Example',
      statementMarkdown: '**Task**',
      inputFormat: 'numbers',
      outputFormat: 'sum',
      constraints: 'small',
      difficulty: 'easy',
      tags: ['math'],
      timeMs: 1000,
      memoryMiB: 64,
      marks: 10,
      starters: { python: '# start' },
    };
    await teacher.post('/problems', { ...body, timeMs: 1501 }).expect(422);
    await teacher.post('/problems', { ...body, starters: {} }).expect(422);
    const result = await teacher.post('/problems', body).expect(201);
    const path = '/problems/' + result.body.id;
    await teacher.get('/problems?tag=math').expect(200);
    await admin.get('/admin' + path).expect(200);
    await admin
      .patch('/admin/users/' + teacher.id, { version: 1, role: 'Student' })
      .expect(409);
    await other.patch(path, { version: 1, title: 'other' }).expect(404);
    await teacher.patch(path, { version: 1, title: 'Revised' }).expect(200);
    await teacher.patch(path, { version: 1, title: 'Stale' }).expect(409);
    const publish = (version: number) =>
      teacher
        .post(path + '/publish', { version, coverageConfirmed: true })
        .expect(409);
    expect((await publish(2)).body.error.code).toBe('CASE_MINIMUM');
    const item = { visibility: 'public', input: '1', expected: '2', weight: 1 };
    await teacher.post(path + '/cases', { ...item, version: 2 }).expect(201);
    await teacher
      .post(path + '/cases/import')
      .set('If-Match', '3')
      .type('text/csv')
      .send('visibility,input,expected,weight\npublic,2,3,1')
      .expect(201);
    const marker = opaque();
    const hidden = Array.from({ length: 8 }, (_, i) => ({
      ...item,
      visibility: 'hidden',
      input: marker + i,
      expected: marker + 'answer',
      edge: i === 0,
      maxSize: i === 7,
    }));
    const imported = await teacher
      .post(path + '/cases/import', hidden)
      .set('If-Match', '4')
      .expect(201);
    const cases = path + '/cases';
    const cid = cases + '/' + imported.body.ids[0];
    await teacher.patch(cid, { version: 5, visibility: 'public' }).expect(409);
    await other.remove(cid).set('If-Match', '5').expect(404);
    const invalid = await teacher
      .post(cases + '/import', [...hidden, { ...item, weight: -1 }])
      .set('If-Match', '5')
      .expect(422);
    expect(invalid.text.includes(marker)).toBe(false);
    expect((await teacher.get(cases).expect(200)).text.includes(marker)).toBe(
      true,
    );
    for (const url of [path, cases, '/admin' + path, '/admin' + cases]) {
      const denied = await student.get(url).expect(403);
      expect(denied.text.includes(marker)).toBe(false);
    }
    await other.get(cases).expect(404);
    expect((await publish(5)).body.error.code).toBe('REFERENCE_REQUIRED');
    const ref = await teacher
      .post(path + '/references', {
        version: 5,
        language: 'python',
        source: 'print(1)',
      })
      .expect(201);
    await teacher
      .post(path + '/verify', { version: 6, referenceId: ref.body.id })
      .expect(503);
    expect((await publish(6)).body.error.code).toBe('VERIFICATION_REQUIRED');
    expect(await db.publication.count()).toBe(0);
    const ap = path + '/ai-inputs';
    await student.post(ap, { version: 6 }).expect(403);
    await other.post(ap, { version: 6 }).expect(404);
    const job = await teacher.post(ap, { version: 6 }).expect(202);
    await aiStep(db, caseKey, {
      model: 'mock',
      complete: async (p) => {
        expect(p.data).not.toContain(marker);
        return JSON.stringify({ inputs: ['23'] });
      },
    });
    const status = ap + '/' + job.body.id;
    await other.get(status).expect(404);
    const list = await teacher.get(status).expect(200);
    expect(list.body.inputs[0].input).toBe('23');
    const decision = ap + '/' + list.body.inputs[0].id;
    await other.patch(decision, { choice: 'public' }).expect(404);
    await teacher.patch(decision, { choice: 'hidden' }).expect(200);
    await teacher.patch(decision, { choice: 'public' }).expect(409);
    expect(
      await db.$queryRaw`SELECT model,prompt FROM ai_audit WHERE work=${job.body.id}::uuid`,
    ).toEqual([{ model: 'mock', prompt: 'clear-input-v1' }]);
    // One synthetic public row in a deflated cases.csv manifest.
    const archive = Buffer.from(
      'UEsDBBQAAAAIAJipj11e/gZsLwAAAC0AAAAJAAAAY2FzZXMuY3N2K8sszkzKzMksqdTJzCsoLdFJrShITS5JTdEpT81MzyjhKihNyslM1jHRMdUxBABQSwECFAMUAAAACACYqY9dXv4GbC8AAAAtAAAACQAAAAAAAAAAAAAAgAEAAAAAY2FzZXMuY3N2UEsFBgAAAAABAAEANwAAAFYAAAAAAA==',
      'base64',
    );
    const added = await teacher
      .post(cases + '/import')
      .set('If-Match', '6')
      .type('application/zip')
      .send(archive)
      .expect(201);
    await teacher
      .patch(cases + '/' + added.body.ids[0], { version: 7, weight: 2 })
      .expect(200);
    const latest = await teacher.get(cases).expect(200);
    await teacher
      .remove(cases + '/' + latest.body.items.at(-1).id)
      .set('If-Match', '8')
      .expect(204);
    await teacher.post(path + '/archive', { version: 9 }).expect(200);
    await teacher.patch(path, { version: 9, title: 'Blocked' }).expect(409);
    expect((await admin.get('/admin/audit')).text.includes(marker)).toBe(false);
  });
  it('deduplicates execution and fences expired workers through exhaustion', async () => {
    const version = await db.problem_version.findFirstOrThrow();
    const key = crypto.randomUUID();
    const ticket = await enqueue(db, 'reference', key, version.id);
    expect(await enqueue(db, 'reference', key, version.id)).toEqual(ticket);
    expect(await reconcile(db)).toContainEqual(ticket);
    const claims = await Promise.all([claim(db, ticket), claim(db, ticket)]);
    expect(claims.filter(Boolean)).toHaveLength(1);
    const first = claims.find(Boolean)!;
    expect(await heartbeat(db, first)).toBe(true);
    await db.$executeRaw`UPDATE execution_job SET lease_until=now() WHERE id=${ticket.id}::uuid`;
    expect(await reconcile(db)).toContainEqual(ticket);
    const second = (await claim(db, ticket))!;
    expect(await heartbeat(db, first)).toBe(false);
    await expect(finish(db, first, 'Accepted')).rejects.toThrow('lease lost');
    expect(await finish(db, second, 'Internal Error')).toBe('retry');
    expect(await claim(db, ticket)).toBeUndefined();
    await db.$executeRaw`UPDATE execution_job SET due=now() WHERE id=${ticket.id}::uuid`;
    const last = (await claim(db, ticket))!;
    expect(await finish(db, last, 'Internal Error')).toBe('exhausted');
    expect(await claim(db, ticket)).toBeUndefined();
    expect(
      await db.execution_job.findUnique({ where: { id: ticket.id } }),
    ).toMatchObject({
      state: 'exhausted',
      verdict: 'Internal Error',
      fence: 3,
    });
  });
  it('protects assessment drafts and enforces UTC, publication, code and revision constraints', async () => {
    const t = await principal('Teacher'),
      other = await principal('Teacher'),
      s = await principal('Student'),
      a = await principal('Admin');
    const path = '/teacher/tests',
      body = {
        title: 'Exam',
        opensAt: '2099-01-01T00:00:00Z',
        closesAt: '2099-01-02T00:00:00Z',
        durationSeconds: 600,
        joinMode: 'both',
        accessCode: opaque(),
        password: opaque(),
        allowedLanguages: ['python'],
        assignedStudentIds: [],
        problemVersionIds: [],
        submissionCaps: {},
        scoring: 'partial',
        selection: 'best',
        standingsEnabled: false,
        allowAiFeedback: false,
      };
    for (const actor of [s, a]) {
      await actor.get(path).expect(403);
      await actor.post(path, body).expect(403);
    }
    for (const patch of [
      { opensAt: body.closesAt },
      { opensAt: '2098-02-30T00:00:00Z' },
      { durationSeconds: 0 },
      { allowedLanguages: [] },
      { assignedStudentIds: [other.id] },
      { accessCode: 'bad' },
      { password: 'short' },
      { submissionCaps: { other: 0 } },
      { owner: t.id },
    ]) {
      await t.post(path, { ...body, ...patch }).expect(422);
    }
    const created = await t.post(path, body).expect(201);
    const url = path + '/' + created.body.id;
    const testUrl = '/tests/' + created.body.id;
    await t.get('/tests').expect(403);
    await a.get('/tests').expect(403);
    expect((await s.get('/tests').expect(200)).body.items).toEqual([]);
    await s
      .post('/tests/join', {
        accessCode: body.accessCode,
        password: body.password,
      })
      .expect(403);
    await s.post(testUrl + '/start', {}).expect(404);
    await s.get(testUrl).expect(404);
    await s.get(testUrl + '/results').expect(404);
    await s.get(testUrl + '/problems/' + s.id).expect(404);
    await s.get(testUrl + '/drafts/' + s.id + '/python').expect(404);
    await s.get('/submissions/' + s.id).expect(404);
    await s.get(url + '/submissions').expect(403);
    await other.get(url + '/submissions').expect(404);
    await t.get(url + '/submissions').expect(200);
    await t.post(url + '/release', { version: 1, results: true }).expect(409);
    await other
      .post(url + '/release', { version: 1, results: true })
      .expect(404);
    await s.patch('/teacher/submissions/' + s.id + '/grade', {}).expect(403);
    await t.patch('/teacher/submissions/' + s.id + '/grade', {}).expect(404);
    await t
      .post('/teacher/submissions/' + s.id + '/rejudge', {
        reason: 'review',
        targetVersion: s.id,
      })
      .expect(404);
    await other.get(url).expect(404);
    await other.patch(url, { version: 1, title: 'Change' }).expect(404);
    await other.post(url + '/assignments', { studentIds: [s.id] }).expect(404);
    expect((await other.get(path)).body.items).toEqual([]);
    await other.post(path, body).expect(409);
    const row = await db.access_code.findFirstOrThrow({
      where: { exam_id: created.body.id },
    });
    expect(row.password_hash?.startsWith('$argon2id$')).toBe(true);
    expect(Buffer.from(row.sealed_code).includes(body.accessCode)).toBe(false);
    const detail = await t.get(url).expect(200);
    expect(detail.body).toMatchObject({
      passwordRequired: true,
      accessCode: body.accessCode,
      status: 'draft',
    });
    expect(detail.text).not.toContain(body.password);
    expect((await t.get(path)).text).not.toContain(body.accessCode);
    const v = await db.problem_version.findFirstOrThrow();
    await t
      .patch(url, {
        version: 1,
        problemVersionIds: [v.id],
        submissionCaps: { [v.id]: 1 },
      })
      .expect(409);
    await t.post(url + '/publish', { version: 1 }).expect(409);
    await t
      .patch(url, { version: 1, title: 'Updated', password: null })
      .expect(200);
    await t.patch(url, { version: 1, title: 'Stale' }).expect(409);
    const assigned = await t
      .post(url + '/assignments', { studentIds: [s.id] })
      .expect(200);
    expect(assigned.body.mailIntents).toHaveLength(1);
    const intent = assigned.body.mailIntents[0].id;
    await processOne(async () => {
      throw new Error();
    });
    expect(
      (await db.mail_intent.findUniqueOrThrow({ where: { id: intent } }))
        .attempts,
    ).toBe(0);
    expect((await t.get(url)).body).toMatchObject({
      assignedStudentIds: [s.id],
      passwordRequired: false,
      version: 3,
    });
    await t.patch(url, { version: 3, assignedStudentIds: [] }).expect(200);
    expect(
      await db.assignment.count({
        where: { exam_id: created.body.id, withdrawn: null },
      }),
    ).toBe(0);
  });
  it('denies runtime publication writes, snapshot rewrites and delivery history deletion', async () => {
    for (const sql of [
      'DELETE FROM mail_attempt',
      'UPDATE problem_version SET title=title',
      'DELETE FROM account',
      'INSERT INTO publication DEFAULT VALUES',
      'UPDATE hidden_data SET key_ref=key_ref',
    ]) {
      await expect(db.$executeRawUnsafe(sql)).rejects.toMatchObject({
        meta: { driverAdapterError: { cause: { originalCode: '42501' } } },
      });
    }
  });
}
