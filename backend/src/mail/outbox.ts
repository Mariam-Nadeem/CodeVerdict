import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '../generated/prisma/client.ts';
import { now, type Tx, type Mail } from '../auth/store.ts';
import { digest } from '../auth/security.ts';
import { open, seal } from '../seal.ts';
type Notice =
  | { purpose: 'submission'; email: string; submission: string; at: string }
  | { purpose: 'results'; exam: string; email: string }
  | { purpose: 'assignment'; assignment: string; email: string }
  | Mail
  | { purpose: 'welcome'; email: string };
export type Send = (message: {
  to: string;
  subject: string;
  text: string;
}) => Promise<void>;
export async function enqueue(
  tx: Tx,
  key: Buffer,
  recipient: string,
  m: Notice,
) {
  const id = randomUUID();
  const token_id = !('token' in m)
    ? null
    : (
        await tx.token.findUniqueOrThrow({
          where: { digest: digest(m.token) },
          select: { id: true },
        })
      ).id;
  await tx.mail_intent.create({
    data: {
      id,
      recipient,
      kind: m.purpose,
      event_key:
        m.purpose === 'submission'
          ? m.submission
          : m.purpose === 'assignment'
            ? m.assignment
            : m.purpose === 'results'
              ? m.exam
              : (token_id ?? id),
      token_id,
      delivery_secret: seal(key, id + recipient + m.purpose, m),
    },
  });
  return { id, status: 'queued' };
}
const subject = {
  results: 'Results available',
  assignment: 'Test assigned',
  invite: 'Accept your CodeVerdict invitation',
  reset: 'Reset your password',
  verify: 'Verify your email',
  welcome: 'Welcome to CodeVerdict',
};
export function render(
  m: Notice,
  origin: string,
  test?: { id: string; title: string; opens: Date; closes: Date },
) {
  if (m.purpose === 'submission')
    return {
      to: m.email,
      subject: 'Submission received',
      text: m.submission + ' ' + m.at,
    };
  if (m.purpose === 'results')
    return {
      to: m.email,
      subject: subject.results,
      text: origin + '/tests/' + m.exam + '/results',
    };
  if (m.purpose === 'assignment') {
    if (!test) throw new Error();
    return {
      to: m.email,
      subject: subject.assignment,
      text: [
        test.title,
        test.opens.toISOString(),
        test.closes.toISOString(),
        origin + '/tests/' + test.id,
      ].join('\n'),
    };
  }
  const text =
    m.purpose === 'welcome'
      ? 'Your CodeVerdict account is active.'
      : `${origin}/${m.purpose}#token=${m.token}\nExpires ${new Date(m.expires).toISOString()}. Ignore this message if unexpected.`;
  return { to: m.email, subject: subject[m.purpose], text };
}
const max = 3;
async function claim(tx: Tx) {
  const [row] = await tx.$queryRaw<
    { id: string }[]
  >`SELECT id FROM mail_intent WHERE state IN ('queued','sending') AND due<=clock_timestamp() AND (kind <> 'assignment' OR EXISTS (
 SELECT FROM assignment a JOIN exam e ON e.id=a.exam_id
 WHERE a.id=mail_intent.event_key AND (a.withdrawn IS NOT NULL OR e.published_at IS NOT NULL OR e.closes<=clock_timestamp())))
 ORDER BY due,id LIMIT 1 FOR UPDATE SKIP LOCKED`;
  if (!row) return;
  const job = await tx.mail_intent.findUniqueOrThrow({
    where: row,
    include: {
      credential: true,
      owner: { include: { identity: { select: { email: true } } } },
    },
  });
  const stamp = await now(tx);
  if (job.state === 'sending')
    await tx.mail_attempt.updateMany({
      where: { intent: job.id, status: 'sending' },
      data: { status: 'ambiguous', ended_at: stamp },
    });
  const test =
    job.kind === 'assignment'
      ? (
          await tx.assignment.findFirst({
            where: {
              id: job.event_key,
              student: job.recipient,
              withdrawn: null,
              test: { published_at: { not: null }, closes: { gt: stamp } },
              learner: {
                role: 'Student',
                state: 'active',
                verified_at: { not: null },
              },
            },
            select: {
              test: {
                select: { id: true, title: true, opens: true, closes: true },
              },
            },
          })
        )?.test
      : undefined;
  const t = job.credential;
  if (
    (job.kind === 'assignment' && !test) ||
    job.attempts >= max ||
    job.owner.revoked_at ||
    ['disabled', 'deletion_pending'].includes(job.owner.state) ||
    (t &&
      (t.user !== job.recipient ||
        t.purpose !== job.kind ||
        t.account_rev !== job.owner.rev ||
        t.invalidated ||
        t.consumed ||
        t.expires <= stamp))
  ) {
    await tx.mail_intent.update({
      where: row,
      data: { state: 'failed', delivery_secret: null },
    });
    return;
  }
  const number = job.attempts + 1;
  await tx.mail_intent.update({
    where: row,
    data: {
      state: 'sending',
      attempts: number,
      due: new Date(+stamp + 120000),
    },
  });
  const attempt = await tx.mail_attempt.create({
    data: { intent: job.id, number, status: 'sending' },
  });
  return { job, attempt, test };
}
export async function deliver(
  db: PrismaClient,
  key: Buffer,
  origin: string,
  send: Send,
) {
  const work = await db.$transaction(claim);
  if (!work) return false;
  const { job, attempt } = work;
  let sent = false;
  try {
    const m = open<Notice>(
      key,
      job.id + job.recipient + job.kind,
      job.delivery_secret!,
    );
    if (m.email !== job.owner.identity?.email || m.purpose !== job.kind)
      throw new Error();
    if (m.purpose === 'assignment' && m.assignment !== job.event_key)
      throw new Error();
    if (m.purpose === 'results' && m.exam !== job.event_key) throw new Error();
    if (m.purpose === 'submission' && m.submission !== job.event_key)
      throw new Error();
    if (
      m.purpose === 'results' &&
      !(await db.participation.count({
        where: {
          student: job.recipient,
          exam_id: m.exam,
          started: { not: null },
          test: { released_at: { not: null } },
          learner: { role: 'Student', verified_at: { not: null } },
        },
      }))
    )
      throw new Error();
    await send(render(m, origin, work.test));
    sent = true;
  } catch {
    /* Never persist transport errors or recipient information. */
  }
  await db.$transaction(async (tx) => {
    const stamp = await now(tx);
    const retry = !sent && attempt.number < max;
    const done = await tx.mail_intent.updateMany({
      where: { id: job.id, state: 'sending', attempts: attempt.number },
      data: {
        state: sent ? 'sent' : retry ? 'queued' : 'failed',
        delivery_secret: retry ? undefined : null,
        due: new Date(+stamp + 10000 * attempt.number),
      },
    });
    if (done.count)
      await tx.mail_attempt.update({
        where: { id: attempt.id },
        data: { status: sent ? 'sent' : 'failed', ended_at: stamp },
      });
  });
  return true;
}
