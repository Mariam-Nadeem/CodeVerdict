import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '../generated/prisma/client.ts';
import { now, type Tx, type Mail } from '../auth/store.ts';
import { digest } from '../auth/security.ts';
import { open, seal } from '../seal.ts';
type Notice = Mail | { purpose: 'welcome'; email: string };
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
  const token_id =
    m.purpose === 'welcome'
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
      event_key: token_id ?? id,
      token_id,
      delivery_secret: seal(key, id + recipient + m.purpose, m),
    },
  });
  return { id, status: 'queued' };
}
const subject = {
  invite: 'Accept your CodeVerdict invitation',
  reset: 'Reset your password',
  verify: 'Verify your email',
  welcome: 'Welcome to CodeVerdict',
};
export function render(m: Notice, origin: string) {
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
  >`SELECT id FROM mail_intent WHERE state IN ('queued','sending') AND due<=clock_timestamp() ORDER BY due,id LIMIT 1 FOR UPDATE SKIP LOCKED`;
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
  const t = job.credential;
  if (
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
  return { job, attempt };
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
    await send(render(m, origin));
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
