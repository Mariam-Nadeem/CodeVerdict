import { academic } from '../execution/gate.ts';
import { randomUUID } from 'node:crypto';
import { lock, now, type Tx } from '../auth/store.ts';
import { policy } from '../admin/settings.ts';
import { enqueue } from '../mail/outbox.ts';
import { check } from '../staff.ts';
import { eligible, capacity } from './access.ts';

type Target = { student: string; exam_id: string; bank: string };
type Work = Target & { lang: string; source: string };
export function expiryDecision(
  rows: { source: string; lang: string; job: { state: string } }[],
  draft: { source: string; lang: string },
  cap: number,
) {
  if (!draft.source.trim()) return 'empty';
  if (
    rows.some(
      (r) =>
        r.job.state === 'succeeded' &&
        r.source === draft.source &&
        r.lang === draft.lang,
    )
  )
    return 'duplicate';
  if (rows.some((r) => !['succeeded', 'exhausted'].includes(r.job.state)))
    return 'wait';
  return rows.filter((r) => r.job.state === 'succeeded').length >= cap
    ? 'limit'
    : 'submit';
}
// Call inside a transaction holding the student account lock.
export async function admit(
  tx: Tx,
  work: Work,
  pin: string,
  cap: number,
  deadline: Date,
  mailKey: Buffer | undefined,
  manualKey?: string,
) {
  const { student, exam_id, bank, source, lang } = work;
  const request_key =
    manualKey === undefined ? 'expiry:' + exam_id + ':' + bank : manualKey;
  if (manualKey !== undefined) check(!request_key.startsWith('expiry:'));
  const existing = await tx.submission.findUnique({
    where: { student_request_key: { student, request_key } },
  });
  if (existing) {
    check(
      existing.exam_id === exam_id &&
        existing.bank === bank &&
        existing.lang === lang &&
        existing.source === source,
      'KEY_CONFLICT',
      409,
    );
    return existing.id;
  }
  const rows = await tx.submission.findMany({
    where: {
      student,
      bank,
      OR: [
        { exam_id },
        { job: { state: { in: ['pending', 'leased', 'retry'] } } },
      ],
    },
    select: { job: { select: { state: true } } },
  });
  capacity(
    rows.map((r) => r.job.state),
    cap,
  );
  if (manualKey !== undefined) {
    const submitted = await now(tx);
    check(submitted < deadline, 'EXPIRED', 409);
    check(academic(), 'EXECUTION_UNAVAILABLE', 503);
    deadline = submitted;
  }
  const email = (
    await tx.identity.findUniqueOrThrow({ where: { user: student } })
  ).email;
  check(mailKey, 'MAIL_UNAVAILABLE', 503);
  const id = randomUUID();
  const job = await tx.execution_job.create({
    data: { kind: 'submit', logical_key: id, version: pin },
  });
  await tx.submission.create({
    data: { ...work, id, request_key, submitted_at: deadline, job_id: job.id },
  });
  await enqueue(tx, mailKey, student, {
    purpose: 'submission',
    email,
    submission: id,
    at: deadline.toISOString(),
  });
  return id;
}

export async function expireOne(tx: Tx, key: Buffer) {
  const [row] = await tx.$queryRaw<
    (Target & { active_lang: string | null })[]
  >`SELECT exam_id,student,bank,active_lang FROM expiry JOIN account a ON a.id=student WHERE outcome IS NULL AND due<=clock_timestamp() ORDER BY due LIMIT 1 FOR UPDATE OF a,expiry SKIP LOCKED`;
  if (!row) return false;
  const { active_lang, ...target } = row;
  const { student, exam_id, bank } = target;
  // A broken record must not block the entire due queue. Roll back every
  // admission write together, retaining only the locks and a retry deadline.
  await tx.$executeRaw`SAVEPOINT expiry_attempt`;
  try {
    return await settleExpiry(tx, key, target, active_lang);
  } catch {
    await tx.$executeRaw`ROLLBACK TO SAVEPOINT expiry_attempt`;
    await tx.$executeRaw`UPDATE expiry SET due=clock_timestamp()+interval '30 seconds' WHERE exam_id=${exam_id}::uuid AND student=${student}::uuid AND bank=${bank}::uuid AND outcome IS NULL`;
    console.error('Expiry admission deferred.');
    return true;
  }
}
async function settleExpiry(
  tx: Tx,
  key: Buffer,
  target: Target,
  active_lang: string | null,
) {
  const { student, exam_id, bank } = target;
  const user = await lock(tx, student);
  const member = await tx.participation.findUniqueOrThrow({
    where: { exam_id_student: { student, exam_id } },
    include: {
      test: {
        include: {
          assignments: { where: { student, withdrawn: null } },
          problems: { where: { bank } },
          languages: { include: { language: true } },
        },
      },
    },
  });
  const { test, deadline } = member,
    task = test.problems[0];
  check(deadline && task && deadline <= (await now(tx)));
  const enabled = (await policy(tx)).enabledLanguages;
  const drafts = await tx.draft.findMany({
    where: {
      ...target,
      saved_at: { lt: deadline },
      lang: {
        in: test.languages
          .filter((l) => enabled.includes(l.language.code))
          .map((l) => l.lang),
      },
    },
    orderBy: [{ saved_at: 'desc' }, { lang: 'asc' }],
  });
  const draft = drafts.find((d) => d.lang === active_lang) ?? drafts[0];
  let outcome: string = 'ineligible';
  if (
    test.published_at &&
    !test.released_at &&
    user.role === 'Student' &&
    user.state === 'active' &&
    user.verified_at &&
    !user.revoked_at &&
    eligible(test.join_mode, !!test.assignments.length, member.joined) &&
    draft
  ) {
    const rows = await tx.submission.findMany({
      where: {
        student,
        bank,
        OR: [
          { exam_id },
          { job: { state: { in: ['pending', 'leased', 'retry'] } } },
        ],
      },
      select: { source: true, lang: true, job: { select: { state: true } } },
    });
    outcome = expiryDecision(rows, draft, task.cap);
    if (outcome === 'submit') {
      await admit(
        tx,
        { ...target, source: draft.source, lang: draft.lang },
        task.pin,
        task.cap,
        deadline,
        key,
      );
      outcome = 'submitted';
    }
  }
  await tx.$executeRaw`UPDATE expiry SET outcome=${outcome === 'wait' ? null : outcome},due=clock_timestamp()+interval '10 seconds' WHERE exam_id=${exam_id}::uuid AND student=${student}::uuid AND bank=${bank}::uuid`;
  return true;
}
