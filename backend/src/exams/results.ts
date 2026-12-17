import { academic } from '../execution/gate.ts';
import { enqueue as replay } from '../execution/jobs.ts';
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
            orderBy: [{ submitted_at: 'asc' }, { id: 'asc' }],
            select: {
              id: true,
              score: true,
              job: { select: { verdict: true } },
              grades: {
                orderBy: { revision: 'desc' },
                take: 1,
                select: { score: true, feedback: true },
              },
            },
          },
        },
      },
    },
  });
  check(test, 'NOT_FOUND', 404);
  const problems = test.problems.map((p) => {
    const selected = selectGrade(
      p.attempts.map((a) => {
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
        job: { select: { state: true, verdict: true } },
        grades: { orderBy: { revision: 'desc' } },
      },
    });
    check(attempt, 'NOT_FOUND', 404);
    const [ai] = await db.$queryRaw<
      { id: string; result: Uint8Array | null }[]
    >`SELECT id,result FROM ai_work WHERE attempt=${attempt.id}::uuid`;
    res.json({
      ...attempt,
      rejudge: await db.execution_job.findFirst({
        where: { kind: 'rejudge', logical_key: attempt.id },
        select: { id: true, state: true, verdict: true },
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
    const submission = id(req.params.id),
      pin = id(b.targetVersion);
    const receipt = await db.$transaction(async (tx) => {
      const original = await tx.submission.findFirst({
        where: {
          id: submission,
          task: {
            pin,
            test: { owner: res.locals.principal.id, released_at: null },
          },
          job: { state: 'succeeded' },
        },
      });
      check(original, 'NOT_FOUND', 404);
      check(academic(), 'EXECUTION_UNAVAILABLE', 503);
      return replay(tx, 'rejudge', submission, pin);
    });
    res.status(202).json(receipt);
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
    fields(b, ['version', 'results']);
    check(b.results === true);
    res.json(
      await db.$transaction(
        async (tx) => {
          const test = await tx.exam.findFirst({
            where: { id: exam_id, owner },
          });
          check(test, 'NOT_FOUND', 404);
          check(test.rev === integer(b.version), 'STALE', 409);
          if (test.released_at) return { releasedAt: test.released_at };
          const stamp = await now(tx);
          check(test.published_at && stamp >= test.closes, 'NOT_CLOSED', 409);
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
          check(mailKey, 'MAIL_UNAVAILABLE', 503);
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
          await tx.exam.update({
            where: { id: exam_id, released_at: null },
            data: { released_at: stamp },
          });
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
          await event(tx, owner, 'results_release', exam_id, 'exam');
          return { releasedAt: stamp };
        },
        { isolationLevel: 'Serializable', timeout: 15000 },
      ),
    );
  });
  return r;
}
