import { enqueue } from '../mail/outbox.ts';
import { Prisma, type PrismaClient } from '../generated/prisma/client.ts';
import { audit, issue, lock, now, type Mail } from './store.ts';
import { hashPassword, digest } from './security.ts';

export async function register(
  db: PrismaClient,
  email: string,
  password: string,
  key?: Buffer,
) {
  const password_hash = await hashPassword(password);
  try {
    return await db.$transaction(async (tx) => {
      const a = await tx.account.create({
        data: {
          role: 'Student',
          state: 'pending',
          identity: { create: { email, email_key: email, password_hash } },
        },
      });
      await audit(tx, 'register', a.id);
      const m = await issue(tx, a.id, a.rev, 'verify', email);
      if (key) await enqueue(tx, key, a.id, m);
      else return m;
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    )
      return;
    throw error;
  }
}
export async function requestToken(
  db: PrismaClient,
  email: string,
  purpose: 'verify' | 'reset',
  key?: Buffer,
) {
  return db.$transaction(async (tx) => {
    const i = await tx.identity.findUnique({
      where: { email_key: email },
      include: { owner: true },
    });
    if (!i) return;
    const a = await lock(tx, i.user);
    if (
      a.rev !== i.owner.rev ||
      a.revoked_at ||
      a.state !== (purpose === 'verify' ? 'pending' : 'active')
    )
      return;
    const m = await issue(tx, a.id, a.rev, purpose, i.email);
    if (key) await enqueue(tx, key, a.id, m);
    else return m;
  });
}
export async function consume(
  db: PrismaClient,
  token: string,
  purpose: Mail['purpose'],
  password?: string,
  key?: Buffer,
) {
  const t = await db.token.findUnique({ where: { digest: digest(token) } });
  if (!t || t.purpose !== purpose || t.consumed || t.invalidated) return;
  const password_hash = password ? await hashPassword(password) : null;
  return db.$transaction(async (tx) => {
    const a = await lock(tx, t.user);
    const state = { verify: 'pending', reset: 'active', invite: 'invited' }[
      purpose
    ];
    if (a.rev !== t.account_rev || a.state !== state || a.revoked_at) return;
    await tx.$queryRaw`SELECT id FROM token WHERE id=${t.id}::uuid FOR UPDATE`;
    const stamp = await now(tx);
    const used = await tx.token.updateMany({
      where: {
        id: t.id,
        account_rev: a.rev,
        purpose,
        expires: { gt: stamp },
        consumed: null,
        invalidated: null,
      },
      data: { consumed: stamp },
    });
    if (used.count !== 1) return;
    if (password_hash)
      await tx.identity.update({
        where: { user: a.id },
        data: { password_hash },
      });
    await tx.account.update({
      where: { id: a.id },
      data: {
        state: 'active',
        rev: { increment: 1 },
        verified_at: a.verified_at ?? stamp,
      },
    });
    await tx.session.updateMany({
      where: { user: a.id, revoked: null },
      data: { revoked: stamp },
    });
    await tx.token.updateMany({
      where: { user: a.id, consumed: null, invalidated: null },
      data: { invalidated: stamp },
    });
    await audit(tx, purpose, a.id);
    if (key && purpose !== 'reset') {
      const options = (
        await tx.settings.findFirstOrThrow({ orderBy: { rev: 'desc' } })
      ).email_options as { welcome?: boolean };
      if (options.welcome !== false) {
        const i = await tx.identity.findUniqueOrThrow({
          where: { user: a.id },
        });
        await enqueue(tx, key, a.id, { purpose: 'welcome', email: i.email });
      }
    }
    return { status: 'active' };
  });
}
