import { queueRejudge } from './rejudge.ts';
import { csvLine } from './results-csv.ts';
import type { Prisma } from '../generated/prisma/client.ts';
import { open } from '../seal.ts';
import type { RequestHandler } from 'express';
import type { Auth } from '../auth/router.ts';
import type { Tx } from '../auth/store.ts';
import { now } from '../auth/store.ts';
import { enqueue } from '../mail/outbox.ts';
import {
  check,
  event,
  fields,
  id,
  integer,
  list,
  page,
  staff,
  str,
} from '../staff.ts';
import { selectGrade } from './scoring.ts';
const attemptSelect = {
  id: true,
  student: true,
  score: true,
  job: { select: { state: true, verdict: true } },
  grades: {
    orderBy: { revision: 'desc' },
    take: 1,
    select: { score: true, feedback: true },
  },
} satisfies Prisma.submissionSelect;
const attemptOrder = [
  { submitted_at: 'asc' },
  { id: 'asc' },
] satisfies Prisma.submissionOrderByWithRelationInput[];
type Attempt = Prisma.submissionGetPayload<{ select: typeof attemptSelect }>;

function problemScore(attempts: Attempt[], selection: string, penalty: number) {
  return selectGrade(
    attempts.map((a) => {
      const grade = a.grades[0];
      check(a.score !== null || grade?.score != null, 'GRADING_PENDING', 409);
      return {
        id: a.id,
        score: a.score ?? 0,
        wrong: a.job.verdict !== 'Accepted',
        override: grade?.score ?? null,
        feedback: grade?.feedback ?? '',
      };
    }),
    selection,
    penalty,
  );
}

export async function results(tx: Tx, student: string, exam_id: string) {
  const test = await tx.exam.findFirst({
    where: {
      id: exam_id,
      published_at: { not: null },
      released_at: { not: null },
      members: { some: { student, started: { not: null } } },
    },
    include: {
      problems: {
        orderBy: { position: 'asc' },
        include: {
          published: { select: { snapshot: { select: { marks: true } } } },
          attempts: {
            where: { student, job: { state: 'succeeded' } },
            orderBy: attemptOrder,
            select: attemptSelect,
          },
        },
      },
    },
  });
  check(test, 'NOT_FOUND', 404);
  const problems = test.problems.map((p) => {
    const selected = problemScore(
      p.attempts,
      test.selection,
      test.wrong_penalty?.toNumber() ?? 0,
    );
    return {
      problemId: p.bank,
      maximum: p.published.snapshot.marks,
      score: selected?.score ?? 0,
      feedback: selected?.feedback ?? '',
    };
  });
  return { problems, total: problems.reduce((s, p) => s + p.score, 0) };
}
export function reviewRouter(auth: Auth, protect: RequestHandler) {
  const r = staff(auth, protect, 'Teacher'),
    { db, mailKey } = auth;
  r.get('/tests/:id/drafts', async (req, res) => {
    fields(req.query, ['limit', 'cursor', 'studentId', 'problemId']);
    const limit =
      req.query.limit === undefined
        ? 25
        : integer(Number(str(req.query.limit, 2)), 25);
    const take = limit + 1;
    const exam_id = id(req.params.id),
      owner: string = res.locals.principal.id;
    check(
      await db.exam.count({ where: { id: exam_id, owner } }),
      'NOT_FOUND',
      404,
    );
    const student =
      req.query.studentId === undefined ? undefined : id(req.query.studentId);
    const bank =
      req.query.problemId === undefined ? undefined : id(req.query.problemId);
    let after: { student: string; bank: string; lang: string } | undefined;
    if (req.query.cursor !== undefined) {
      const decoded = Buffer.from(
        str(req.query.cursor, 160),
        'base64url',
      ).toString();
      const parts = decoded.split('.');
      check(parts.length === 3);
      after = { student: id(parts[0]), bank: id(parts[1]), lang: id(parts[2]) };
    }
    const rows = await db.draft.findMany({
      where: {
        exam_id,
        ...(student ? { student } : {}),
        ...(bank ? { bank } : {}),
        ...(after
          ? {
              OR: [
                { student: { gt: after.student } },
                { student: after.student, bank: { gt: after.bank } },
                {
                  student: after.student,
                  bank: after.bank,
                  lang: { gt: after.lang },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ student: 'asc' }, { bank: 'asc' }, { lang: 'asc' }],
      take,
      select: {
        student: true,
        bank: true,
        lang: true,
        source: true,
        saved_at: true,
        choice: { select: { language: { select: { code: true } } } },
      },
    });
    const more = rows.length === take;
    if (more) rows.pop();
    const submitted = rows.length
      ? await db.submission.findMany({
          where: {
            exam_id,
            OR: rows.map(({ student, bank, lang }) => ({
              student,
              bank,
              lang,
            })),
          },
          select: { student: true, bank: true, lang: true, source: true },
        })
      : [];
    const submittedSources = new Set(
      submitted.map((row) =>
        JSON.stringify([row.student, row.bank, row.lang, row.source]),
      ),
    );
    const items = rows
      .filter(
        (row) =>
          !submittedSources.has(
            JSON.stringify([row.student, row.bank, row.lang, row.source]),
          ),
      )
      .map((row) => ({
        studentId: row.student,
        problemId: row.bank,
        language: row.choice.language.code,
        source: row.source,
        savedAt: row.saved_at,
      }));
    const last = rows.at(-1);
    res.json({
      items,
      nextCursor:
        more && last
          ? Buffer.from(`${last.student}.${last.bank}.${last.lang}`).toString(
              'base64url',
            )
          : null,
    });
  });
  r.get('/tests/:id/submissions', async (req, res) => {
    const { take, after } = page(req),
      owner: string = res.locals.principal.id,
      exam_id = id(req.params.id);
    check(
      await db.exam.count({ where: { owner, id: exam_id } }),
      'NOT_FOUND',
      404,
    );
    res.json(
      list(
        await db.submission.findMany({
          where: { exam_id, id: { gt: after }, task: { test: { owner } } },
          take,
          orderBy: { id: 'asc' },
          select: {
            id: true,
            student: true,
            bank: true,
            score: true,
            submitted_at: true,
            job: { select: { state: true, verdict: true } },
            grades: {
              take: 1,
              orderBy: { revision: 'desc' },
              select: { score: true, revision: true },
            },
          },
        }),
        take,
      ),
    );
  });
  r.get('/tests/:id/standings', async (req, res) => {
    const { take, after } = page(req);
    const exam_id = id(req.params.id),
      owner: string = res.locals.principal.id;
    const test = await db.exam.findFirst({
      where: { id: exam_id, owner, published_at: { not: null } },
      select: {
        id: true,
        standings_enabled: true,
        selection: true,
        wrong_penalty: true,
        members: {
          where: { started: { not: null } },
          select: { student: true },
        },
        problems: {
          orderBy: { position: 'asc' },
          select: {
            bank: true,
            published: { select: { snapshot: { select: { marks: true } } } },
            attempts: {
              where: { job: { state: 'succeeded' } },
              orderBy: attemptOrder,
              select: attemptSelect,
            },
          },
        },
      },
    });
    check(test, 'NOT_FOUND', 404);
    const [release] = await db.$queryRaw<
      { standings_released_at: Date | null }[]
    >`
      SELECT standings_released_at FROM exam WHERE id=${exam_id}::uuid AND owner=${owner}::uuid`;
    const totals = test.members.map(({ student }) => ({
      studentId: student,
      total: 0,
    }));
    for (const problem of test.problems) {
      for (const row of totals) {
        const attempts = problem.attempts.filter(
          (a) => a.student === row.studentId,
        );
        const selected = problemScore(
          attempts,
          test.selection,
          test.wrong_penalty?.toNumber() ?? 0,
        );
        row.total += selected?.score ?? 0;
      }
    }
    totals.sort(
      (a, b) => b.total - a.total || a.studentId.localeCompare(b.studentId),
    );
    let rank = 0,
      previous: number | undefined;
    const ranked = totals.map((row, index) => {
      if (row.total !== previous) rank = index + 1;
      previous = row.total;
      return { rank, studentId: row.studentId, total: row.total };
    });
    const cursorIndex = after
      ? ranked.findIndex((row) => row.studentId === after)
      : -1;
    check(!after || cursorIndex >= 0, 'INVALID_CURSOR');
    const start = cursorIndex + 1;
    const available = ranked.slice(start, start + take);
    const more = available.length === take;
    const items = available.slice(0, more ? take - 1 : take);
    res.json({
      enabled: test.standings_enabled,
      releasedAt: release?.standings_released_at ?? null,
      items: items.map(({ rank, studentId, total }) => ({
        rank,
        studentId,
        total,
      })),
      nextCursor: more ? (items.at(-1)?.studentId ?? null) : null,
    });
  });
  r.get('/tests/:id/analytics', async (req, res) => {
    fields(req.query, ['problemId']);
    const exam_id = id(req.params.id),
      owner: string = res.locals.principal.id;
    const problemId =
      req.query.problemId === undefined ? undefined : id(req.query.problemId);
    const test = await db.exam.findFirst({
      where: { id: exam_id, owner, published_at: { not: null } },
      select: {
        selection: true,
        wrong_penalty: true,
        problems: {
          where: { bank: problemId },
          orderBy: { position: 'asc' },
          select: {
            bank: true,
            published: { select: { snapshot: { select: { marks: true } } } },
            attempts: {
              where: { job: { state: 'succeeded' } },
              orderBy: attemptOrder,
              select: attemptSelect,
            },
          },
        },
      },
    });
    check(test, 'NOT_FOUND', 404);
    if (problemId) check(test.problems.length, 'NOT_FOUND', 404);
    const items = test.problems.map((problem) => {
      const students = [
        ...new Set(problem.attempts.map((attempt) => attempt.student)),
      ];
      const selected = students.flatMap((student) => {
        const attempts = problem.attempts.filter(
          (attempt) => attempt.student === student,
        );
        const grade = problemScore(
          attempts,
          test.selection,
          test.wrong_penalty?.toNumber() ?? 0,
        );
        return grade
          ? [
              {
                ...grade,
                verdict:
                  attempts.find((attempt) => attempt.id === grade.id)?.job
                    .verdict ?? null,
              },
            ]
          : [];
      });
      const scores = new Map<number, number>(),
        verdicts = new Map<string, number>();
      for (const attempt of selected) {
        scores.set(attempt.score, (scores.get(attempt.score) ?? 0) + 1);
        if (attempt.verdict)
          verdicts.set(
            attempt.verdict,
            (verdicts.get(attempt.verdict) ?? 0) + 1,
          );
      }
      return {
        problemId: problem.bank,
        acceptanceRate: selected.length
          ? selected.filter((item) => item.verdict === 'Accepted').length /
            selected.length
          : 0,
        averageScore: selected.length
          ? selected.reduce((sum, item) => sum + item.score, 0) /
            selected.length
          : 0,
        scoreDistribution: [...scores]
          .sort(([a], [b]) => a - b)
          .map(([score, count]) => ({ score, count })),
        verdictCounts: [...verdicts]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([verdict, count]) => ({ verdict, count })),
      };
    });
    res.json({ items });
  });
  r.get('/submissions/:id', async (req, res) => {
    const attempt = await db.submission.findFirst({
      where: {
        id: id(req.params.id),
        task: { test: { owner: res.locals.principal.id } },
      },
      select: {
        id: true,
        student: true,
        bank: true,
        source: true,
        score: true,
        submitted_at: true,
        choice: { select: { language: { select: { code: true } } } },
        task: { select: { pin: true } },
        job: { select: { state: true, verdict: true } },
        grades: { orderBy: { revision: 'desc' } },
      },
    });
    check(attempt, 'NOT_FOUND', 404);
    const [ai] = await db.$queryRaw<
      { id: string; result: Uint8Array | null }[]
    >`SELECT id,result FROM ai_work WHERE attempt=${attempt.id}::uuid`;
    const { task, ...details } = attempt;
    res.json({
      ...details,
      publishedVersionId: task.pin,
      rejudge: await db.execution_job.findFirst({
        where: { kind: 'rejudge', logical_key: attempt.id },
        orderBy: { snapshot: { number: 'desc' } },
        select: { id: true, state: true, verdict: true, version: true },
      }),
      ai:
        ai?.result && auth.caseKey
          ? open(auth.caseKey, ai.id + 'result', ai.result)
          : null,
    });
  });
  r.post('/submissions/:id/rejudge', async (req, res) => {
    const b: unknown = req.body;
    fields(b, ['reason', 'targetVersion']);
    str(b.reason, 500);
    const targetVersion = id(b.targetVersion);
    const submission = id(req.params.id),
      owner: string = res.locals.principal.id;
    const receipt = await db.$transaction(async (tx) => {
      const original = await tx.submission.findFirst({
        where: {
          id: submission,
          task: { test: { owner } },
          job: { state: 'succeeded' },
        },
        select: { exam_id: true, bank: true },
      });
      check(original, 'NOT_FOUND', 404);
      await queueRejudge(
        tx,
        owner,
        { exam: original.exam_id, bank: original.bank },
        targetVersion,
        submission,
      );
      return tx.execution_job.findFirstOrThrow({
        where: {
          kind: 'rejudge',
          logical_key: submission,
          version: targetVersion,
        },
        select: { id: true, kind: true },
      });
    });
    res.status(202).json(receipt);
  });
  r.post('/tests/:id/problems/:problemId/rejudge', async (req, res) => {
    const b: unknown = req.body;
    fields(b, ['reason', 'targetVersion']);
    const testId = id(req.params.id),
      problemId = id(req.params.problemId);
    str(b.reason, 500);
    const targetVersion = id(b.targetVersion);
    const queued = await db.$transaction((tx) =>
      queueRejudge(
        tx,
        res.locals.principal.id,
        { exam: testId, bank: problemId },
        targetVersion,
      ),
    );
    res.status(202).json({ testId, problemId, targetVersion, queued });
  });
  r.get('/tests/:id/problems/:problemId/rejudge', async (req, res) => {
    const testId = id(req.params.id),
      problemId = id(req.params.problemId);
    const targetVersion = id(req.query.targetVersion);
    const owner: string = res.locals.principal.id;
    check(
      await db.exam_problem.count({
        where: { exam_id: testId, bank: problemId, test: { owner } },
      }),
      'NOT_FOUND',
      404,
    );
    const rows = await db.$queryRaw<{ state: string; count: number }[]>`
      SELECT j.state,count(*)::int FROM execution_job j
      JOIN submission s ON s.id=j.logical_key
      WHERE j.kind='rejudge' AND j.version=${targetVersion}::uuid
        AND s.exam_id=${testId}::uuid AND s.bank=${problemId}::uuid
      GROUP BY j.state`;
    const counts = {
      pending: 0,
      leased: 0,
      retry: 0,
      succeeded: 0,
      exhausted: 0,
    };
    for (const row of rows) {
      if (Object.hasOwn(counts, row.state))
        counts[row.state as keyof typeof counts] = row.count;
    }
    res.json({ testId, problemId, targetVersion, counts });
  });
  r.get('/tests/:id/results.csv', async (req, res) => {
    const exam = id(req.params.id),
      owner: string = res.locals.principal.id;
    const report = await db.$transaction(
      (tx) => exportResults(tx, owner, exam),
      { isolationLevel: 'RepeatableRead' },
    );
    res
      .attachment('results-' + exam + '.csv')
      .type('text/csv')
      .send(report);
  });
  r.patch('/submissions/:id/grade', async (req, res) => {
    const teacher: string = res.locals.principal.id,
      submission_id = id(req.params.id);
    const b: unknown = req.body;
    fields(b, ['version', 'score', 'feedback', 'reason']);
    res.json(
      await db.$transaction(
        async (tx) => {
          const a = await tx.submission.findFirst({
            where: { id: submission_id, task: { test: { owner: teacher } } },
            include: {
              grades: { take: 1, orderBy: { revision: 'desc' } },
              job: true,
              task: {
                include: {
                  published: {
                    select: { snapshot: { select: { marks: true } } },
                  },
                },
              },
            },
          });
          check(a, 'NOT_FOUND', 404);
          check(a.job.state === 'succeeded', 'GRADING_PENDING', 409);
          const last = a.grades[0],
            revision = (last?.revision ?? 0) + 1;
          check(b.version === revision - 1, 'STALE', 409);
          const score = b.score === undefined ? (last?.score ?? null) : b.score;
          check(
            (b.score === undefined && score === null && a.score !== null) ||
              (typeof score === 'number' &&
                score >= 0 &&
                score <= a.task.published.snapshot.marks),
          );
          const feedback =
            b.feedback === undefined
              ? (last?.feedback ?? '')
              : str(b.feedback, 4000, true);
          check(b.score !== undefined || b.feedback !== undefined);
          await tx.grade_change.create({
            data: {
              teacher,
              submission_id,
              score,
              revision,
              feedback,
              reason: str(b.reason, 500),
            },
          });
          await event(
            tx,
            teacher,
            'grade_override',
            submission_id,
            'submission',
          );
          return { version: revision, score, feedback };
        },
        { isolationLevel: 'Serializable' },
      ),
    );
  });
  r.post('/tests/:id/release', async (req, res) => {
    const owner: string = res.locals.principal.id,
      exam_id = id(req.params.id);
    const b: unknown = req.body;
    fields(b, ['version', 'results', 'standings']);
    check(
      (b.results === undefined || typeof b.results === 'boolean') &&
        (b.standings === undefined || typeof b.standings === 'boolean'),
    );
    check(b.results === true || b.standings === true);
    res.json(
      await db.$transaction(
        async (tx) => {
          await tx.$queryRaw`SELECT id FROM exam WHERE id=${exam_id}::uuid AND owner=${owner}::uuid FOR UPDATE`;
          const test = await tx.exam.findFirst({
            where: { id: exam_id, owner },
          });
          check(test, 'NOT_FOUND', 404);
          check(test.rev === integer(b.version), 'STALE', 409);
          check(
            b.standings !== true || test.standings_enabled,
            'STANDINGS_DISABLED',
            409,
          );
          const stamp = await now(tx);
          check(test.published_at && stamp >= test.closes, 'NOT_CLOSED', 409);
          await requireGradingComplete(tx, exam_id);
          let releasedAt = test.released_at;
          let standingsReleasedAt: Date | null = null;
          const [existingStandings] = await tx.$queryRaw<
            { standings_released_at: Date | null }[]
          >`
            SELECT standings_released_at FROM exam WHERE id=${exam_id}::uuid AND owner=${owner}::uuid FOR UPDATE`;
          standingsReleasedAt =
            existingStandings?.standings_released_at ?? null;
          if (b.results === true && !releasedAt) {
            check(mailKey, 'MAIL_UNAVAILABLE', 503);
            const participants = await tx.participation.findMany({
              where: {
                exam_id,
                started: { not: null },
                learner: { state: 'active', revoked_at: null },
              },
              select: {
                student: true,
                learner: { select: { identity: { select: { email: true } } } },
              },
            });
            for (const p of participants) {
              const email = p.learner.identity?.email;
              check(email, 'MAIL_UNAVAILABLE', 503);
              await enqueue(tx, mailKey, p.student, {
                purpose: 'results',
                exam: exam_id,
                email,
              });
            }
            releasedAt = stamp;
            await tx.exam.update({
              where: { id: exam_id, released_at: null },
              data: { released_at: stamp },
            });
            await event(tx, owner, 'results_release', exam_id, 'exam');
          }
          if (b.standings === true && !standingsReleasedAt) {
            await tx.$executeRaw`UPDATE exam SET standings_released_at=${stamp} WHERE id=${exam_id}::uuid AND owner=${owner}::uuid AND standings_released_at IS NULL`;
            standingsReleasedAt = stamp;
            await event(tx, owner, 'standings_release', exam_id, 'exam');
          }
          return { releasedAt, standingsReleasedAt };
        },
        { timeout: 15000 },
      ),
    );
  });
  return r;
}

async function requireGradingComplete(tx: Tx, exam_id: string) {
  check(
    !(
      await tx.$queryRaw<
        unknown[]
      >`SELECT 1 FROM expiry WHERE exam_id=${exam_id}::uuid AND outcome IS NULL
              UNION ALL SELECT 1 FROM execution_job j JOIN submission s ON j.logical_key=s.id WHERE j.kind='rejudge' AND s.exam_id=${exam_id}::uuid AND j.state IN ('pending','leased','retry')
              UNION ALL SELECT 1 FROM ai_work w JOIN submission s ON s.id=w.attempt WHERE s.exam_id=${exam_id}::uuid AND w.result IS NULL LIMIT 1`
    ).length,
    'GRADING_PENDING',
    409,
  );
  check(
    !(await tx.submission.count({
      where: {
        exam_id,
        OR: [
          {
            job: {
              state: {
                in: ['pending', 'leased', 'retry', 'exhausted'],
              },
            },
          },
          {
            job: { state: 'succeeded' },
            score: null,
            grades: { none: { score: { not: null } } },
          },
        ],
      },
    })),
    'GRADING_PENDING',
    409,
  );
}

async function exportResults(tx: Tx, owner: string, exam_id: string) {
  const test = await tx.exam.findFirst({
    where: { id: exam_id, owner },
    select: {
      published_at: true,
      closes: true,
      selection: true,
      wrong_penalty: true,
      members: {
        where: { started: { not: null } },
        orderBy: { student: 'asc' },
        select: {
          student: true,
          learner: { select: { identity: { select: { email: true } } } },
        },
      },
      problems: {
        orderBy: { position: 'asc' },
        select: {
          bank: true,
          published: {
            select: { snapshot: { select: { marks: true, title: true } } },
          },
          attempts: {
            where: { job: { state: 'succeeded' } },
            orderBy: attemptOrder,
            select: attemptSelect,
          },
        },
      },
    },
  });
  check(test, 'NOT_FOUND', 404);
  check(test.published_at && (await now(tx)) >= test.closes, 'NOT_CLOSED', 409);
  await requireGradingComplete(tx, exam_id);
  const tasks = test.problems.map((problem) => {
    const byStudent = new Map<string, Attempt[]>();
    for (const attempt of problem.attempts) {
      const existing = byStudent.get(attempt.student);
      if (existing) existing.push(attempt);
      else byStudent.set(attempt.student, [attempt]);
    }
    return { problem, byStudent };
  });
  const lines = [
    csvLine([
      'student_id',
      'email',
      'problem_id',
      'problem_title',
      'score',
      'maximum',
      'feedback',
      'total',
    ]),
  ];
  for (const member of test.members) {
    const scores = tasks.map(({ problem, byStudent }) => ({
      problem,
      grade: problemScore(
        byStudent.get(member.student) ?? [],
        test.selection,
        test.wrong_penalty?.toNumber() ?? 0,
      ),
    }));
    const total = scores.reduce(
      (sum, { grade }) => sum + (grade?.score ?? 0),
      0,
    );
    for (const { grade, problem } of scores) {
      const { title, marks } = problem.published.snapshot;
      lines.push(
        csvLine([
          member.student,
          member.learner.identity?.email ?? '',
          problem.bank,
          title,
          grade?.score ?? 0,
          marks,
          grade?.feedback ?? '',
          total,
        ]),
      );
    }
  }
  return lines.join('\r\n') + '\r\n';
}
