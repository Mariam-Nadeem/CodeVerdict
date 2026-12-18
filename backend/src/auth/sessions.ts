import type { RequestHandler, Response } from 'express';
import type { PrismaClient } from '../generated/prisma/client.ts';
import { digest, matches, opaque } from './security.ts';
import { audit, lock, now } from './store.ts';
export type Role = 'Admin' | 'Teacher' | 'Student';
export function fail(res: Response, status: number, code: string) {
  res
    .status(status)
    .json({ error: { code, message: 'Request could not be completed.' } });
}
export const cookie = '__Host-cv';
export const flags = {
  secure: true,
  httpOnly: true,
  sameSite: 'strict',
  path: '/',
} as const;
const lifetime = 8 * 3600000;
export async function login(
  db: PrismaClient,
  email: string,
  password: string,
  admin: boolean,
  res: Response,
) {
  const identity = await db.identity.findUnique({
    where: { email_key: email },
    include: { owner: true },
  });
  const action = admin ? 'admin_login' : 'login';
  const valid = await matches(password, identity?.password_hash ?? null);
  const token = opaque();
  const result =
    valid &&
    identity &&
    (await db.$transaction(async (tx) => {
      const a = await lock(tx, identity.user);
      if (
        a.rev !== identity.owner.rev ||
        a.state !== 'active' ||
        a.revoked_at ||
        (a.role === 'Admin') !== admin
      )
        return;
      await tx.session.create({
        data: {
          user: a.id,
          account_rev: a.rev,
          digest: digest(token),
          expires: new Date((await now(tx)).getTime() + lifetime),
        },
      });
      await audit(tx, action, a.id);
      return { id: a.id, role: a.role };
    }));
  if (!result) {
    await audit(db, action, null, 'denied');
    return fail(res, 401, 'INVALID_CREDENTIALS');
  }
  res
    .cookie(cookie, token, { ...flags, maxAge: lifetime })
    .status(201)
    .json(result);
}
export function authorize(db: PrismaClient, ...roles: Role[]): RequestHandler {
  return async (req, res, next) => {
    const values = req.headers.cookie
      ?.split(/;\s*/)
      .filter((v) => v.startsWith(cookie + '='));
    const value =
      values?.length === 1 ? values[0]?.slice(cookie.length + 1) : undefined;
    const [principal] =
      value && /^[\w-]{43}$/.test(value)
        ? await db.$queryRaw<
            { id: string; email: string; role: Role; sessionId: string }[]
          >`
 SELECT a.id,i.email,a.role,s.id AS "sessionId" FROM session s JOIN account a ON s."user"=a.id
 JOIN identity i ON i."user"=a.id WHERE s.digest=${digest(value)} AND s.revoked IS NULL
 AND s.expires>clock_timestamp() AND s.account_rev=a.rev AND a.state='active' AND a.revoked_at IS NULL`
        : [];
    if (!principal) return fail(res, 401, 'UNAUTHENTICATED');
    if (roles.length && !roles.includes(principal.role))
      return fail(res, 403, 'FORBIDDEN');
    res.locals.principal = principal;
    next();
  };
}
