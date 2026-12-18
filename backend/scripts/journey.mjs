import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import request from 'supertest';
import { createDatabase, checkConnection } from '../src/db/client.ts';
import { createApp } from '../src/app.ts';
import { opaque } from '../src/auth/security.ts';
import { readKey } from '../src/seal.ts';
import { deliver } from '../src/mail/outbox.ts';
import { smtp } from '../src/mail/smtp.ts';
import { demoPlan } from '../src/db/demo.ts';
import { policy } from '../src/admin/settings.ts';
import { processOne } from '../src/ai/work.ts';
import { academicMock } from '../src/ai/academic.ts';
import { expireOne } from '../src/exams/admission.ts';
import { diagnostics } from '../src/execution/diagnostics.ts';
assert(process.env.CV_DISPOSABLE === 'yes' && process.env.NODE_ENV === 'test');
const db = createDatabase(true);
const origin = 'https://localhost',
  mailKey = readKey(process.env.MAIL_KEY),
  caseKey = readKey(process.env.CASE_KEY);
const app = createApp({
  db,
  diagnostics: diagnostics(
    async () => {
      await db.$queryRaw`SELECT 1`;
    },
    1000,
    250,
  ),
  origin,
  key: process.env.AUTH_MAC_KEY,
  mailKey,
  caseKey,
});
const send = smtp({
  NODE_ENV: 'test',
  SMTP_HOST: 'mailpit',
  SMTP_PORT: '1025',
  SMTP_FROM: 'service@example.test',
});
const inbox = 'http://mailpit:8025/api/v1';
async function messages() {
  while (await deliver(db, mailKey, origin, send)) {}
  return (await (await fetch(inbox + '/messages')).json()).messages;
}
function client(student = false) {
  let cookie = '';
  return async (path, body, method = body ? 'post' : 'get', expected) => {
    const csrf = opaque();
    const q = request(app)
      [method]('/api/v1' + path)
      .set({
        Origin: origin,
        'X-CSRF-Token': csrf,
        Cookie: '__Host-cv-csrf=' + csrf + cookie,
        'Idempotency-Key': opaque(),
      });
    const r = await (body ? q.send(body) : q);
    if (student)
      assert(
        !/987 876|1863\\n|sealed_|referenceId/.test(r.text),
        'Protected response',
      );
    if (expected ? r.status !== expected : !r.ok)
      throw Error(
        method + ' ' + path + ' ' + r.status + ' ' + r.body.error?.code,
      );
    if (path.endsWith('/sessions'))
      cookie = '; ' + r.headers['set-cookie'][0].split(';')[0];
    return r.type === 'text/csv' ? r.text : r.body;
  };
}
const admin = client();
async function create(role, suffix = '') {
  const email = role.toLowerCase() + '-journey' + suffix + '@example.test',
    password = opaque();
  await admin('/admin/users', {
    role,
    email,
    name: 'Synthetic ' + role,
    invite: true,
  });
  const msg = (await messages()).find((m) => m.To[0].Address === email);
  assert(msg);
  const { Text } = await (await fetch(inbox + '/message/' + msg.ID)).json();
  const token = /invite#token=([\w-]{43})/.exec(Text)?.[1];
  assert(token);
  const user = client(role === 'Student');
  await user('/invitations/accept', { token, password });
  await user('/sessions', { email, password });
  return user;
}
async function poll(read, done) {
  for (let i = 0; i < 360; i++) {
    const value = await read();
    if (done(value)) return value;
    await wait(1000);
  }
  throw Error('Timed out waiting for worker');
}
try {
  await checkConnection(db, true);
  await admin('/admin/sessions', {
    email: 'fixture@example.test',
    password: process.env.ADMIN_PASSWORD,
  });
  const t = await create('Teacher'),
    s = await create('Student'),
    otherTeacher = await create('Teacher', '-peer'),
    otherStudent = await create('Student', '-peer');
  const judging = await poll(
    () => admin('/admin/judging'),
    (x) => x.status === 'ok',
  );
  assert.equal(judging.workers.ready, 4);
  assert.equal(judging.runner.status, 'up');
  assert.deepEqual((await request(app).get('/api/v1/health')).body, {
    status: 'ok',
    database: 'up',
    queue: 'up',
    runner: 'up',
  });
  await s('/admin/judging', undefined, 'get', 403);
  await t('/admin/judging', undefined, 'get', 403);
  console.log(
    'Admin created Teacher and Student, invitations accepted and sessions established',
  );
  const { draft, candidates } = demoPlan(await policy(db)).tasks[0];
  await admin('/admin/settings', { version: 1, aiEnabled: true }, 'patch');
  draft.body.executionPercent = 80;
  draft.body.aiPercent = 20;
  const { id: problemId } = await t('/problems', draft.body);
  const path = '/problems/' + problemId;
  await s(path, undefined, 'get', 403);
  await otherTeacher(path, undefined, 'get', 404);
  await s('/admin/settings', undefined, 'get', 403);
  let version = 1;
  candidates[1].input = '987 876\n';
  for (const c of [...draft.cases, ...candidates]) {
    const expected =
      c.expected ??
      c.input
        .trim()
        .split(' ')
        .map(Number)
        .reduce((a, b) => a + b) + '\n';
    ({ version } = await t(path + '/cases', { version, ...c, expected }));
  }
  const ref = await t(path + '/references', { version, ...draft.reference });
  version = ref.version;
  const verification = await poll(
    () => t(path + '/verify', { version, referenceId: ref.id }),
    (x) => x.verdict,
  );
  assert.equal(verification.verdict, 'Accepted');
  const { versionId } = await t(path + '/publish', {
    version,
    coverageConfirmed: true,
  });
  console.log('Accepted reference, published immutable version');
  const assistant = path + '/ai-inputs';
  const suggestion = await t(assistant, { version });
  assert(await processOne(db, caseKey, academicMock));
  const proposed = await t(assistant + '/' + suggestion.id);
  assert(
    proposed.mock &&
      proposed.state === 'proposed' &&
      proposed.inputs.length === 2,
  );
  await s(
    assistant + '/' + proposed.inputs[0].id,
    { choice: 'hidden' },
    'patch',
    403,
  );
  await t(
    assistant + '/' + proposed.inputs[0].id,
    { choice: 'hidden' },
    'patch',
  );
  await t(
    assistant + '/' + proposed.inputs[1].id,
    { choice: 'reject' },
    'patch',
  );
  const updated = await poll(
    () => t(path),
    (x) => x.version === version + 1,
  );
  const entries = (await t(path + '/cases?limit=20')).items;
  assert.equal(entries.length, 11);
  const added = entries.at(-1);
  assert.equal(added.visibility, 'hidden');
  assert.equal(
    added.expected.trim(),
    String(
      added.input
        .trim()
        .split(' ')
        .map(Number)
        .reduce((a, b) => a + b),
    ),
  );
  const reverified = await poll(
    () =>
      t(path + '/verify', {
        version: updated.version,
        referenceId: updated.reference.id,
      }),
    (x) => x.verdict,
  );
  assert.equal(reverified.verdict, 'Accepted');
  const { versionId: corrected } = await t(path + '/publish', {
    version: updated.version,
    coverageConfirmed: true,
  });
  console.log(
    'Mock AI supplied two candidates. Teacher approved one hidden case. Reference generated its expectation and all 11 cases passed.',
  );
  const accessCode = opaque();
  const exam = await t('/teacher/tests', {
    title: 'Journey',
    opensAt: new Date(Date.now() - 10000).toISOString(),
    closesAt: new Date(Date.now() + 600000).toISOString(),
    durationSeconds: 600,
    joinMode: 'code',
    accessCode,
    allowedLanguages: ['python'],
    assignedStudentIds: [],
    problemVersionIds: [versionId],
    submissionCaps: { [versionId]: 3 },
    scoring: 'partial',
    selection: 'best',
    standingsEnabled: false,
    allowAiFeedback: false,
  });
  const test = '/tests/' + exam.id;
  const published = await t('/teacher' + test + '/publish', {
    version: exam.version,
  });
  await s('/tests/join', { accessCode });
  await otherStudent(test + '/start', {}, 'post', 404);
  await s(test + '/start', {});
  await s('/me');
  await s('/tests');
  await s(test);
  const solve = await s(test + '/problems/' + problemId);
  assert.equal(solve.examples.length, 2);
  await otherStudent(test + '/problems/' + problemId, undefined, 'get', 404);
  await s(test + '/results', undefined, 'get', 404);
  const work = { testId: exam.id, problemId, ...draft.reference };
  const run = await s('/runs', work);
  const result = await poll(
    () => s('/runs/' + run.id),
    (x) => x.status === 'finished',
  );
  assert.equal(result.cases.length, 2);
  assert.equal(result.verdict, 'Accepted');
  await otherStudent('/runs/' + run.id, undefined, 'get', 404);
  console.log('Joined, started and passed two public cases');
  const receipt = await s('/submissions', work);
  const attempt = '/submissions/' + receipt.id;
  const judged = await poll(
    () => s(attempt),
    (x) => x.status === 'finished',
  );
  assert.equal(judged.verdict, 'Accepted');
  assert.equal(judged.execution.passed, 10);
  await otherStudent(attempt, undefined, 'get', 404);
  assert.deepEqual((await otherStudent(test + '/submissions')).items, []);
  await otherTeacher('/teacher' + attempt, undefined, 'get', 404);
  assert(await processOne(db, caseKey, academicMock));
  const review = await t('/teacher' + attempt);
  assert.equal(Number(review.score), 10);
  assert(review.ai.mock && review.ai.state === 'assessed');
  console.log('Submission persisted with 10 marks');
  await t('/teacher' + attempt + '/rejudge', {
    reason: 'Check reproducibility',
    targetVersion: versionId,
  });
  const again = await poll(
    () => t('/teacher' + attempt),
    (x) => x.rejudge?.verdict,
  );
  assert.equal(again.rejudge.verdict, 'Accepted');
  await t(
    '/teacher' + attempt + '/grade',
    {
      version: 0,
      reason: 'Demo adjustment',
      score: 9,
      feedback: '=1+1, "reviewed"',
    },
    'patch',
  );
  console.log('Independent rejudge accepted and override saved');
  const wrong = await s('/submissions', {
    ...work,
    source: 'a, b = map(int, input().split())\nprint(a - b)',
  });
  const judgedWrong = await poll(
    () => s('/submissions/' + wrong.id),
    (x) => x.status === 'finished',
  );
  assert.equal(judgedWrong.verdict, 'Wrong Answer');
  assert(await processOne(db, caseKey, academicMock));
  const wrongReview = await t('/teacher/submissions/' + wrong.id);
  assert.equal(wrongReview.ai.result.assessment, 'likely incorrect');
  assert.equal(wrongReview.ai.review, false);
  await s(
    test + '/drafts/' + problemId + '/python',
    {
      revision: 0,
      source: [
        'pair = input()',
        "if pair == '5 2':",
        '    print(7)',
        "elif pair == '-5 2':",
        '    print(-3)',
        'else:',
        '    print(pair)',
      ].join('\n'),
    },
    'put',
  );
  await s(test + '/drafts/' + problemId + '/python');
  await otherStudent(
    test + '/drafts/' + problemId + '/python',
    undefined,
    'get',
    404,
  );
  console.log('Database-backed role and cross-account denials passed.');
  // Advance the disposable deadline and schedule together. The job still uses the real worker.
  await db.$transaction(async (tx) => {
    await tx.$executeRaw`UPDATE participation SET deadline=clock_timestamp() WHERE exam_id=${exam.id}::uuid`;
    await tx.$executeRaw`UPDATE expiry SET due=clock_timestamp() WHERE exam_id=${exam.id}::uuid`;
  });
  assert(await db.$transaction((tx) => expireOne(tx, mailKey)));
  assert.equal(await db.$transaction((tx) => expireOne(tx, mailKey)), false);
  const auto = await poll(
    () => s(test + '/submissions'),
    (x) =>
      x.items.length === 3 && x.items.every((i) => i.status === 'finished'),
  );
  const final = auto.items.find((i) => ![receipt.id, wrong.id].includes(i.id));
  assert.equal(final.verdict, 'Wrong Answer');
  const status = await s('/submissions/' + final.id);
  assert.equal(status.execution.passed, 2);
  assert(await processOne(db, caseKey, academicMock));
  const graded = await t('/teacher/submissions/' + final.id);
  assert(
    graded.ai.mock &&
      graded.ai.review &&
      graded.ai.result.issues.includes('hardcoded'),
  );
  console.log(
    'Correct: Accepted, 10/10, mock likely correct. Wrong: Wrong Answer, mock likely incorrect.',
  );
  console.log(
    'Single expiry submission: hardcoded examples pass 2/10, Wrong Answer, mock hardcoding review. Student responses passed hidden input and output scan.',
  );
  const batch = '/teacher' + test + '/problems/' + problemId + '/rejudge';
  const rejudgeBody = { targetVersion: corrected, reason: 'Verified revision' };
  await otherTeacher(batch, rejudgeBody, 'post', 404);
  await s(batch, rejudgeBody, 'post', 403);
  await t(batch, { ...rejudgeBody, targetVersion: exam.id }, 'post', 404);
  const simultaneous = await Promise.all([
    t(batch, rejudgeBody),
    t(batch, rejudgeBody),
  ]);
  assert.deepEqual(simultaneous.map((x) => x.queued).sort(), [0, 3]);
  const progress = batch + '?targetVersion=' + corrected;
  await otherTeacher(progress, undefined, 'get', 404);
  await poll(
    () => t(progress),
    (x) => x.counts.succeeded === 3,
  );
  const correctedResult = await t('/teacher' + attempt);
  assert.equal(correctedResult.rejudge.verdict, 'Accepted');
  assert.equal(correctedResult.rejudge.version, corrected);
  assert.equal(correctedResult.grades[0].score, 9);
  assert.equal((await admin('/admin/judging')).queue.submissions.succeeded, 3);
  assert.equal(await db.execution_job.count({ where: { kind: 'rejudge' } }), 4);
  console.log(
    'Live Admin diagnostics and three corrected replays passed with role, scope and concurrent deduplication checks.',
  );
  const csv = '/teacher' + test + '/results.csv';
  await s(csv, undefined, 'get', 403);
  await otherTeacher(csv, undefined, 'get', 404);
  await t(csv, undefined, 'get', 409);
  // Advance only the disposable test fixture to the closed state.
  await db.$executeRaw`UPDATE exam SET closes=clock_timestamp() WHERE id=${exam.id}::uuid`;
  const report = await t(csv);
  assert.match(report, /student_id.*problem_title.*score.*feedback.*total/);
  assert(report.includes(`9,10,"'=1+1, ""reviewed""",9`));
  assert(!/987 876|1863|sealed|student-journey-peer|print\(/.test(report));
  console.log(
    'Owner CSV export matched final grade, neutralized formula text and excluded restricted data.',
  );
  await t('/teacher' + test + '/release', {
    version: published.version,
    results: true,
  });
  assert.equal((await s(test + '/results')).total, 9);
  await t(batch, rejudgeBody, 'post', 404);
  assert(
    (await messages()).some(
      (m) =>
        m.Subject === 'Results available' &&
        m.To[0].Address === 'student-journey@example.test',
    ),
  );
  console.log('Released 9 marks and delivered results to Mailpit');
} finally {
  await db.$disconnect();
}
