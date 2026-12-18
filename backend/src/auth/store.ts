import { createHmac, randomUUID } from 'node:crypto';
import type { Prisma, PrismaClient } from '../generated/prisma/client.ts';
import { opaque, digest } from './security.ts';
export type Tx = Prisma.TransactionClient;
export type Mail = {
  purpose: 'verify' | 'reset' | 'invite';
  email: string;
  token: string;
  expires: Date;
};
export type Mailer = (mail: Mail) => Promise<void>;
export async function audit(
  tx: Tx,
  action:
    | 'login'
    | 'admin_login'
    | 'logout'
    | 'register'
    | 'verify'
    | 'reset'
    | 'invite'
    | 'seed',
  actor: string | null,
  outcome: 'allowed' | 'denied' = 'allowed',
) {
  await tx.audit_event.createMany({
    data: [
      {
        action,
        actor,
        outcome,
        target_kind: 'account',
        target_id: actor,
        request_id: randomUUID(),
      },
    ],
  });
}
export async function lock(tx: Tx, id: string) {
  await tx.$queryRaw`SELECT id FROM account WHERE id=${id}::uuid FOR UPDATE`;
  return tx.account.findUniqueOrThrow({ where: { id } });
}
export async function now(tx: Tx) {
  const [row] = await tx.$queryRaw<
    { stamp: Date }[]
  >`SELECT clock_timestamp() AS stamp`;
  if (!row) throw new Error();
  return row.stamp;
}
export async function issue(
  tx: Tx,
  user: string,
  rev: number,
  purpose: Mail['purpose'],
  email: string,
): Promise<Mail> {
  const token = opaque();
  const expires = new Date((await now(tx)).getTime() + 1800000);
  await tx.token.create({
    data: { user, account_rev: rev, purpose, digest: digest(token), expires },
  });
  return { token, expires, purpose, email };
}
// Atomic fixed window with progressively longer pauses. A blocked retry cannot extend the pause.
export async function throttle(
  db: PrismaClient,
  key: string,
  scope: string,
  subject: string,
  limit: number,
) {
  const mac = createHmac('sha256', key)
    .update(scope + '\0' + subject)
    .digest();
  const [row] = await db.$queryRaw<{ hits: number }[]>`
 INSERT INTO throttle AS t (scope,subject_mac,window_start,hits)
 VALUES (${scope},${mac},clock_timestamp(),1)
 ON CONFLICT (scope,subject_mac) DO UPDATE SET
 hits=CASE WHEN t.window_start<=now()-interval '15 minutes' THEN 1 ELSE t.hits+1 END,
 window_start=CASE WHEN t.window_start<=now()-interval '15 minutes' THEN now() ELSE t.window_start END,
 blocked_until=CASE WHEN t.window_start>now()-interval '15 minutes' AND t.hits>=${limit}::int
 THEN now()+interval '30 seconds'*power(2,least(4,t.hits-${limit}::int)) END
 WHERE t.blocked_until IS NULL OR t.blocked_until<=now()
 RETURNING hits`;
  return !!row && row.hits <= limit;
}
