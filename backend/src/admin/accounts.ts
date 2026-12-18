import { validEmail } from '../auth/security.ts';
import { issue, lock, now, type Tx } from '../auth/store.ts';
import { check, event, fields, integer, str } from '../staff.ts';
import { enqueue } from '../mail/outbox.ts';
export const selection = {
  id: true,
  role: true,
  state: true,
  rev: true,
  identity: { select: { email: true, name: true } },
} as const;
export function account(a: {
  id: string;
  role: string;
  state: string;
  rev: number;
  identity: { name: string | null; email: string } | null;
}) {
  return {
    id: a.id,
    role: a.role,
    state: a.state,
    version: a.rev,
    name: a.identity?.name,
    email: a.identity?.email,
  };
}
export function person(body: unknown) {
  fields(body, ['name', 'email', 'role', 'invite']);
  const name = str(body.name).trim(),
    email = str(body.email, 254).trim().toLowerCase();
  check(
    validEmail(email) &&
      !/[\p{Cc}]/u.test(name) &&
      (body.role === 'Teacher' || body.role === 'Student') &&
      typeof body.invite === 'boolean',
  );
  return { name, email, role: body.role, invite: body.invite };
}
export async function invite(
  tx: Tx,
  actor: string,
  user: string,
  key?: Buffer,
) {
  check(key, 'MAIL_UNAVAILABLE', 503);
  const a = await lock(tx, user);
  check(
    a.role !== 'Admin' && a.state === 'invited' && !a.revoked_at,
    'NOT_INVITABLE',
    409,
  );
  const i = await tx.identity.findUniqueOrThrow({ where: { user } });
  await tx.token.updateMany({
    where: { user, invalidated: null, consumed: null },
    data: { invalidated: await now(tx) },
  });
  const message = await issue(tx, user, a.rev, 'invite', i.email);
  const job = await enqueue(tx, key, user, message);
  await event(tx, actor, 'invitation', user);
  return job;
}
export async function create(
  tx: Tx,
  actor: string,
  p: ReturnType<typeof person>,
  key?: Buffer,
) {
  const { email, name, role } = p;
  const a = await tx.account.create({
    data: {
      role,
      state: 'invited',
      identity: { create: { email, email_key: email, name } },
    },
  });
  await event(tx, actor, 'account_create', a.id);
  const job = p.invite ? await invite(tx, actor, a.id, key) : undefined;
  return { id: a.id, state: a.state, version: a.rev, job };
}
export async function edit(tx: Tx, actor: string, user: string, body: unknown) {
  fields(body, ['version', 'name', 'email', 'active', 'role']);
  check(Object.keys(body).length > 1);
  const a = await lock(tx, user);
  check(
    a.role !== 'Admin' && !a.revoked_at && a.state !== 'deletion_pending',
    'FORBIDDEN',
    403,
  );
  check(integer(body.version) === a.rev, 'STALE', 409);
  const i = await tx.identity.findUniqueOrThrow({ where: { user } });
  const {
    role = a.role,
    active,
    email: raw = i.email,
    name: input = i.name,
  } = body;
  check(role === 'Teacher' || role === 'Student');
  check(active === undefined || typeof active === 'boolean');
  const name =
    input === null && body.name === undefined ? null : str(input).trim();
  const email = str(raw, 254).trim().toLowerCase();
  check(validEmail(email) && (!name || !/[\p{Cc}]/u.test(name)));
  if (email !== i.email_key)
    check(
      !(await tx.identity.findUnique({
        where: { email_key: email },
        select: { id: true },
      })),
      'DUPLICATE',
      409,
    );
  if (role !== a.role) {
    check(
      !(await tx.problem.count({ where: { owner: user } })) &&
        !(await tx.exam.count({ where: { owner: user } })) &&
        !(await tx.assignment.count({
          where: { student: user, withdrawn: null },
        })),
      'OWNERSHIP_CONFLICT',
      409,
    );
    await tx.$executeRaw`UPDATE managed_role SET role=${role} WHERE id=${user}::uuid`;
  }
  await tx.$executeRaw`UPDATE managed_identity SET name=${name}, email=${email},email_key=${email} WHERE "user"=${user}::uuid`;
  const changed = email !== i.email_key;
  const verified_at = changed ? null : a.verified_at;
  if (changed)
    await tx.identity.update({
      where: { user },
      data: { password_hash: null },
    });
  const state =
    active === false || (a.state === 'disabled' && !active)
      ? 'disabled'
      : verified_at
        ? 'active'
        : !changed && i.password_hash
          ? 'pending'
          : 'invited';
  await revokeAccess(tx, user);
  const updated = await tx.account.update({
    where: { id: user },
    data: { state, verified_at, rev: { increment: 1 } },
    select: selection,
  });
  await event(tx, actor, 'account_update', user);
  return account(updated);
}

async function revokeAccess(tx: Tx, user: string) {
  const stamp = await now(tx);
  await tx.session.updateMany({
    where: { user, revoked: null },
    data: { revoked: stamp },
  });
  await tx.token.updateMany({
    where: { user, invalidated: null, consumed: null },
    data: { invalidated: stamp },
  });
}

export async function setDeleted(
  tx: Tx,
  actor: string,
  user: string,
  body: unknown,
  deleted: boolean,
) {
  fields(body, ['version']);
  const a = await lock(tx, user);
  check(a.role !== 'Admin' && !a.revoked_at, 'FORBIDDEN', 403);
  check(integer(body.version) === a.rev, 'STALE', 409);
  check((a.state === 'deletion_pending') !== deleted, 'INVALID_STATE', 409);
  await revokeAccess(tx, user);
  // Restoration requires a separate, explicit activation.
  const updated = await tx.account.update({
    where: { id: user },
    data: {
      state: deleted ? 'deletion_pending' : 'disabled',
      rev: { increment: 1 },
    },
    select: selection,
  });
  await event(tx, actor, deleted ? 'account_delete' : 'account_restore', user);
  return account(updated);
}
