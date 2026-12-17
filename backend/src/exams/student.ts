import { studentSummary } from '../execution/judge.ts';
import { randomUUID } from 'node:crypto';
import { open, seal } from '../seal.ts';
import type { RunRequest } from '../execution/application.ts';
import { academic } from '../execution/gate.ts';
import { createHmac, hkdfSync } from 'node:crypto';
import type { RequestHandler } from 'express';
import { matches } from '../auth/security.ts';
import { now, throttle, type Tx } from '../auth/store.ts';
import type { Auth } from '../auth/router.ts';
import { check, fields, id, list, page, staff, str } from '../staff.ts';
import { access, eligible } from './access.ts';
import { admit } from './admission.ts';
import { results } from './results.ts';
export function status(state: string) {
  return state === 'leased'
    ? 'running'
    : state === 'succeeded' || state === 'exhausted'
      ? 'finished'
      : 'queued';
}
export function studentRouter(auth: Auth, protect: RequestHandler) {
  const { db } = auth,
    r = staff(auth, protect, 'Student');
  r.get('/tests', async (req, res) => {
    const student: string = res.locals.principal.id;
    const { take, after } = page(req);
    const rows = await db.exam.findMany({
      where: {
        published_at: { not: null },
        id: { gt: after },
        OR: [
          { assignments: { some: { student, withdrawn: null } } },
          { members: { some: { student, joined: true } } },
          {
            join_mode: { in: ['code', 'both'] },
            closes: { gt: await now(db) },
          },
        ],
      },
      take,
      orderBy: { id: 'asc' },
      include: {
        codes: { where: { revoked: null }, select: { password_hash: true } },
        assignments: {
          where: { student, withdrawn: null },
          select: { id: true },
        },
        members: { where: { student } },
      },
    });
    res.json(
      list(
        rows.map((e) => ({
          id: e.id,
          title: e.title,
          opensAt: e.opens,
          closesAt: e.closes,
          durationSeconds: e.duration_s,
          joinRequired: !eligible(
            e.join_mode,
            !!e.assignments.length,
            !!e.members[0]?.joined,
          ),
          passwordRequired: !!e.codes[0]?.password_hash,
        })),
        take,
      ),
    );
  });
  r.post('/tests/join', async (req, res) => {
    const student: string = res.locals.principal.id;
    check(await throttle(db, auth.key, 'join', student, 10), 'RATE_LIMIT', 429);
    const b: unknown = req.body;
    fields(b, ['accessCode', 'password']);
    const mac = hkdfSync(
      'sha256',
      auth.key,
      'CodeVerdict',
      'exam-code-lookup-v1',
      32,
    );
    const lookup_mac = createHmac('sha256', Buffer.from(mac))
      .update(str(b.accessCode, 64))
      .digest();
    const code = await db.access_code.findFirst({
      where: {
        lookup_mac,
        revoked: null,
        test: {
          published_at: { not: null },
          join_mode: { in: ['code', 'both'] },
        },
      },
      select: { id: true, exam_id: true, password_hash: true },
    });
    const ok = await matches(
      b.password === undefined ? '' : str(b.password, 128),
      code?.password_hash ?? null,
    );
    check(code && (!code.password_hash || ok), 'JOIN_DENIED', 403);
    const { exam_id } = code;
    await db.$transaction(async (tx) => {
      check(
        await tx.access_code.count({
          where: {
            id: code.id,
            revoked: null,
            test: { closes: { gt: await now(tx) } },
          },
        }),
        'JOIN_DENIED',
        403,
      );
      await tx.participation.upsert({
        where: { exam_id_student: { exam_id, student } },
        create: { exam_id, student, joined: true },
        update: { joined: true },
      });
    });
    res.json({ testId: exam_id, membership: true });
  });
  r.post('/tests/:id/start', async (req, res) => {
    fields(req.body ?? {}, []);
    const { serverNow, startedAt, deadline } = await db.$transaction((tx) =>
      access(tx, res.locals.principal.id, id(req.params.id), true),
    );
    res.json({ serverNow, startedAt, deadline });
  });
  r.get('/tests/:id', async (req, res) => {
    const { test, languages, serverNow, startedAt, deadline } =
      await db.$transaction((tx) =>
        access(tx, res.locals.principal.id, id(req.params.id)),
      );
    res.json({
      id: test.id,
      title: test.title,
      serverNow,
      startedAt,
      deadline,
      status: 'active',
      aiNotice: 'Submitted code may be assessed by AI.',
      allowedLanguages: languages.map((l) => l.language.code),
      problems: test.problems.map((p) => ({ id: p.bank, cap: p.cap })),
    });
  });
  r.get('/tests/:id/problems/:problemId', async (req, res) => {
    res.json(
      await db.$transaction(async (tx) => {
        const { test, languages } = await access(
          tx,
          res.locals.principal.id,
          id(req.params.id),
        );
        const problem = id(req.params.problemId),
          task = test.problems.find((p) => p.bank === problem);
        check(task, 'NOT_FOUND', 404);
        const v = await tx.problem_version.findUniqueOrThrow({
          where: { id: task.pin },
          select: {
            title: true,
            statement_md: true,
            input_format: true,
            output_format: true,
            constraints_text: true,
            time_ms: true,
            memory_mib: true,
            marks: true,
            starters: {
              where: { lang: { in: languages.map((l) => l.lang) } },
              select: { language: { select: { code: true } }, source: true },
            },
            cases: {
              where: { visibility: 'public' },
              orderBy: { ordinal: 'asc' },
              select: { example: { select: { stdin: true, expected: true } } },
            },
          },
        });
        return {
          title: v.title,
          statementMarkdown: v.statement_md,
          inputFormat: v.input_format,
          outputFormat: v.output_format,
          constraints: v.constraints_text,
          timeMs: v.time_ms,
          memoryMiB: v.memory_mib,
          marks: v.marks,
          starters: Object.fromEntries(
            v.starters.map((s) => [s.language.code, s.source]),
          ),
          examples: v.cases.map((c) => ({
            input: c.example?.stdin,
            expected: c.example?.expected,
          })),
        };
      }),
    );
  });
  const draft: RequestHandler = async (req, res) => {
    const student: string = res.locals.principal.id,
      exam_id = id(req.params.id),
      bank = id(req.params.problemId);
    res.json(
      await db.$transaction(async (tx) => {
        const { test, languages, deadline } = await access(
          tx,
          student,
          exam_id,
        );
        const choice = languages.find(
          (l) => l.language.code === req.params.language,
        );
        check(
          choice && test.problems.some((p) => p.bank === bank),
          'NOT_FOUND',
          404,
        );
        const key = { student, exam_id, bank, lang: choice.lang },
          where = { exam_id_student_bank_lang: key };
        const old = await tx.draft.findUnique({ where });
        if (req.method !== 'PUT')
          return {
            source: old?.source ?? null,
            revision: old?.revision ?? 0,
            savedAt: old?.saved_at ?? null,
          };
        const b: unknown = req.body;
        fields(b, ['revision', 'source']);
        const source = str(b.source, 65536, true);
        check(Buffer.byteLength(source) <= 65536);
        const revision = old?.revision ?? 0;
        check(b.revision === revision, 'STALE', 409);
        const saved_at = await now(tx);
        check(saved_at < deadline, 'EXPIRED', 409);
        const data = { source, revision: revision + 1, saved_at };
        await tx.draft.upsert({
          where,
          create: { ...key, ...data },
          update: data,
        });
        await tx.$executeRaw`INSERT INTO expiry(exam_id,student,bank,due,active_lang) VALUES (${exam_id}::uuid,${student}::uuid,${bank}::uuid,${deadline},${choice.lang}::uuid) ON CONFLICT(exam_id,student,bank) DO UPDATE SET active_lang=excluded.active_lang`;
        return { revision: data.revision, savedAt: saved_at };
      }),
    );
  };
  r.route('/tests/:id/drafts/:problemId/:language').get(draft).put(draft);
  r.get('/tests/:id/results', async (req, res) => {
    res.json(await results(db, res.locals.principal.id, id(req.params.id)));
  });
  const history: RequestHandler = async (req, res) => {
    const single = req.params.submission !== undefined;
    const { take, after } = page(req);
    const rows = await db.submission.findMany({
      where: {
        student: res.locals.principal.id,
        id: single ? id(req.params.submission) : { gt: after },
        exam_id: single ? undefined : id(req.params.id),
      },
      take,
      orderBy: { id: 'asc' },
      select: {
        id: true,
        bank: true,
        submitted_at: true,
        choice: { select: { language: { select: { code: true } } } },
        job: { select: { state: true, verdict: true } },
      },
    });
    const items = rows.map((a) => ({
      id: a.id,
      problemId: a.bank,
      submittedAt: a.submitted_at,
      language: a.choice.language.code,
      status: status(a.job.state),
      verdict: a.job.verdict,
    }));
    if (single) check(items.length, 'NOT_FOUND', 404);
    if (
      single &&
      academic() &&
      auth.caseKey &&
      items[0]?.status === 'finished'
    ) {
      const attempt = items[0].id;
      const [assessment] = await db.$queryRaw<
        { payload: Uint8Array }[]
      >`SELECT payload FROM ai_work WHERE attempt=${attempt}::uuid`;
      if (assessment) {
        const { cases } = open<{ cases: Parameters<typeof studentSummary>[0] }>(
          auth.caseKey,
          attempt + 'outcomes',
          assessment.payload,
        );
        res.json({ ...items[0], execution: studentSummary(cases) });
        return;
      }
    }
    res.json(single ? items[0] : list(items, take));
  };
  r.get('/tests/:id/submissions', history);
  r.get('/submissions/:submission', history);
  r.get('/runs/:run', async (req, res) => {
    const job = id(req.params.run);
    const [row] = await db.$queryRaw<
      {
        state: string;
        verdict: string | null;
        run_request: Uint8Array;
        run_result: Uint8Array | null;
      }[]
    >`SELECT state,verdict,run_request,run_result FROM execution_job WHERE id=${job}::uuid AND kind='run'`;
    check(
      row?.run_request &&
        auth.caseKey &&
        open<RunRequest>(auth.caseKey, job + 'request', row.run_request)
          .student === res.locals.principal.id,
      'NOT_FOUND',
      404,
    );
    res.json({
      id: job,
      status: status(row.state),
      verdict: row.verdict,
      cases: row.run_result
        ? open(auth.caseKey, job + 'result', row.run_result)
        : [],
    });
  });
  r.post(['/submissions', '/runs'], async (req, res) => {
    const b: unknown = req.body,
      run = req.path === '/runs';
    fields(b, [
      'testId',
      'problemId',
      'language',
      'source',
      ...(run ? ['customInput'] : []),
    ]);
    const student: string = res.locals.principal.id,
      exam_id = id(b.testId),
      bank = id(b.problemId);
    const source = str(b.source, 65536);
    check(Buffer.byteLength(source) <= 65536);
    const requestKey = run ? undefined : str(req.get('Idempotency-Key'), 128);
    if (run && b.customInput !== undefined)
      check(Buffer.byteLength(str(b.customInput, 65536, true)) <= 65536);
    const receipt = await db.$transaction(async (tx) => {
      const { test, languages, deadline } = await access(tx, student, exam_id);
      const task = test.problems.find((p) => p.bank === bank),
        choice = languages.find((l) => l.language.code === b.language);
      check(task && choice, 'NOT_FOUND', 404);
      if (run) {
        await runQuota(tx, auth.key, student);
        check(academic() && auth.caseKey, 'EXECUTION_UNAVAILABLE', 503);
        const job = randomUUID();
        const payload = seal(auth.caseKey, job + 'request', {
          student,
          source,
          language: choice.language.code,
          customInput: b.customInput,
        });
        await tx.$executeRaw`INSERT INTO execution_job(id,kind,logical_key,version,run_request) VALUES(${job}::uuid,'run',${job}::uuid,${task.pin}::uuid,${payload})`;
        return job;
      }
      return admit(
        tx,
        { student, exam_id, bank, source, lang: choice.lang },
        task.pin,
        task.cap,
        deadline,
        auth.mailKey,
        requestKey,
      );
    });
    check(receipt, 'EXECUTION_UNAVAILABLE', 503);
    res.json({ id: receipt });
  });
  return r;
}

export async function runQuota(tx: Tx, key: string, student: string) {
  const mac = createHmac('sha256', key)
    .update('run\0' + student)
    .digest();
  const allowed = await tx.$queryRaw<
    unknown[]
  >`INSERT INTO throttle AS t(scope,subject_mac,window_start,hits)
        VALUES ('run',${mac},clock_timestamp(),1)
        ON CONFLICT(scope,subject_mac) DO UPDATE SET
        hits=CASE WHEN t.window_start<=clock_timestamp()-interval '1 minute' THEN 1 ELSE t.hits+1 END,
        window_start=CASE WHEN t.window_start<=clock_timestamp()-interval '1 minute' THEN clock_timestamp() ELSE t.window_start END
        WHERE t.window_start<=clock_timestamp()-interval '1 minute' OR t.hits<(SELECT runs_per_min FROM settings ORDER BY rev DESC LIMIT 1) RETURNING hits`;
  check(allowed.length, 'RATE_LIMIT', 429);
}
