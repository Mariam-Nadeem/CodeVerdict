import { setTimeout as pause } from 'node:timers/promises';
import type { PrismaClient } from '../generated/prisma/client.ts';
import { academic } from '../execution/gate.ts';
import { policy } from '../admin/settings.ts';
import { load, snapshot } from '../problems/store.ts';
import { prerequisites } from '../problems/content.ts';
import { check } from '../staff.ts';
import { demoPlan } from './demo.ts';
import { enqueue } from '../execution/jobs.ts';
import { deriveExpected } from '../execution/generate.ts';
import { referenceCheck } from '../execution/reference.ts';
import type { Runner } from '../execution/judge.ts';
import { access } from '../exams/access.ts';
import { admit } from '../exams/admission.ts';

async function accepted(
  db: PrismaClient,
  reference: string,
  version: string,
  signal: AbortSignal,
) {
  const ticket = await enqueue(db, 'reference', reference, version);
  for (let n = 0; n < 1800; n++) {
    signal.throwIfAborted();
    const job = await db.execution_job.findUniqueOrThrow({
      where: { id: ticket.id },
    });
    if (job.verdict) {
      check(job.verdict === 'Accepted', 'REFERENCE_FAILED', 409);
      return job;
    }
    await pause(1000, undefined, { signal });
  }
  throw Error('Verification timeout');
}

// Run only after the explicit draft seed, alongside the reference and submit consumers.
export async function activateDemo(
  db: PrismaClient,
  key: Buffer,
  mail: Buffer,
  runner: Runner,
  signal: AbortSignal,
) {
  check(academic());
  const plan = demoPlan(await policy(db));
  const identities = await db.identity.findMany({
    where: {
      email: { in: [...plan.teachers, ...plan.students].map((p) => p.email) },
    },
  });
  const user = (email: string) =>
    identities.find((i) => i.email === email)!.user;
  const exam = await db.exam.findFirstOrThrow({
    where: { owner: user(plan.test.owner), title: plan.test.title },
  });
  const pins: { bank: string; pin: string }[] = [];
  for (const task of plan.tasks) {
    const owner = user(task.owner);
    const first = await db.problem_version.findFirstOrThrow({
      where: { number: 1, title: task.draft.body.title, problem: { owner } },
      include: { reference: true },
    });
    const bank = first.bank;
    const prior = await db.problem_version.findUnique({
      where: { bank_number: { bank, number: 2 } },
    });
    if (!prior) {
      const job = await accepted(db, first.reference!.id, first.id, signal);
      const verified = await referenceCheck(db, key, {
        ...job,
        kind: 'reference',
      });
      const { draft } = await load(db, key, bank, 1);
      for (const candidate of task.candidates) {
        const expected = await deriveExpected(
          runner,
          verified,
          candidate.input,
          signal,
        );
        draft.cases.push({ ...candidate, expected });
      }
      prerequisites(draft, true);
      draft.body.executionPercent = 80;
      draft.body.aiPercent = 20;
      await db.$transaction(async (tx) => {
        await tx.problem.update({
          where: { id: bank, rev: 1 },
          data: { rev: 2 },
        });
        await snapshot(tx, key, owner, bank, 2, draft);
      });
    }
    const next = await load(db, key, bank, 2);
    prerequisites(next.draft, true);
    const job = await accepted(db, next.referenceId!, next.versionId, signal);
    if (!next.published)
      await db.$executeRaw`INSERT INTO verified_publication(version,teacher,check_job,coverage_confirmed) VALUES(${next.versionId}::uuid,${owner}::uuid,${job.id}::uuid,true)`;
    pins.push({ bank, pin: next.versionId });
    console.log('Verified demo problem', pins.length);
  }
  const exam_id = exam.id;
  if (!exam.published_at)
    await db.$transaction(async (tx) => {
      await tx.exam_problem.createMany({
        data: pins.slice(0, 5).map((p, i) => ({
          ...p,
          exam_id,
          position: i + 1,
          cap: plan.test.cap,
        })),
      });
      await tx.exam.update({
        where: { id: exam_id, published_at: null },
        data: { published_at: new Date(), rev: { increment: 1 } },
      });
    });
  const { bank, pin } = pins[0]!;
  for (const [i, source] of plan.samples.entries()) {
    const student = user(plan.students[i]!.email);
    const requestKey = 'demo-pairs-v1-' + i;
    if (
      await db.submission.count({ where: { student, request_key: requestKey } })
    )
      continue;
    await db.$transaction(async (tx) => {
      const { languages, deadline } = await access(tx, student, exam_id, true);
      const lang = languages.find((l) => l.language.code === 'python')!.lang;
      await admit(
        tx,
        { student, exam_id, bank, lang, source },
        pin,
        plan.test.cap,
        deadline,
        mail,
        requestKey,
      );
    });
  }
}
