import express, {
  type Request,
  type RequestHandler,
  type ErrorRequestHandler,
} from 'express';
import { randomUUID } from 'node:crypto';
import { Prisma } from './generated/prisma/client.ts';
import { authorize, fail } from './auth/sessions.ts';
import type { Auth } from './auth/router.ts';
import type { Tx } from './auth/store.ts';
export class Invalid extends Error {
  status: number;
  rows?: number[];
  constructor(code = 'VALIDATION', status = 422, rows?: number[]) {
    super(code);
    this.status = status;
    this.rows = rows;
  }
}
export function check(
  value: unknown,
  code = 'VALIDATION',
  status = 422,
): asserts value {
  if (!value) throw new Invalid(code, status);
}
export function fields(
  value: unknown,
  allowed: string[],
): asserts value is Record<string, unknown> {
  check(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value).every((k) => allowed.includes(k)),
  );
}
export function str(v: unknown, max = 160, empty = false) {
  check(
    typeof v === 'string' &&
      v.length <= max &&
      (empty || v.trim()) &&
      !v.includes('\0') &&
      !/[\uD800-\uDFFF]/u.test(v),
  );
  return v;
}
export function integer(v: unknown, max = 2147483647) {
  check(typeof v === 'number' && Number.isInteger(v) && v > 0 && v <= max);
  return v;
}
export function id(v: unknown) {
  check(
    typeof v === 'string' &&
      /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(v),
  );
  return v;
}
export function page(req: Request, extra: string[] = []) {
  const q = req.query;
  fields(q, ['limit', 'cursor', ...extra]);
  const limit =
    q.limit === undefined ? 25 : integer(Number(str(q.limit, 3)), 100);
  return {
    take: limit + 1,
    after: q.cursor === undefined ? undefined : id(q.cursor),
  };
}
export function list<T extends { id: string }>(items: T[], take: number) {
  const more = items.length === take;
  if (more) items.pop();
  return { items, nextCursor: more ? items.at(-1)?.id : null };
}
export function event(
  tx: Tx,
  actor: string,
  action: string,
  target_id: string,
  target_kind = 'account',
) {
  return tx.audit_event.createMany({
    data: [
      {
        actor,
        action,
        target_id,
        target_kind,
        request_id: randomUUID(),
        outcome: 'allowed',
      },
    ],
  });
}
export function staff(
  auth: Auth,
  protect: RequestHandler,
  role: 'Admin' | 'Teacher' | 'Student',
) {
  const r = express.Router();
  r.use(
    authorize(auth.db, role),
    (req, res, next) => {
      res.set('Cache-Control', 'no-store');
      if (['GET', 'HEAD'].includes(req.method)) return next();
      protect(req, res, next);
    },
    express.json({ limit: role === 'Admin' ? 8192 : 1048576, inflate: false }),
    express.raw({
      type: ['multipart/form-data', 'text/csv', 'application/zip'],
      limit: 1048576,
      inflate: false,
    }),
  );
  return r;
}
export const staffErrors: ErrorRequestHandler = (e, req, res, next) => {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === 'P2025') return fail(res, 404, 'NOT_FOUND');
    if (e.code === 'P2010' && e.meta?.code === '23505')
      return fail(res, 409, 'CONFLICT');
  }
  if (e instanceof Invalid)
    return res.status(e.status).json({
      error: {
        code: e.message,
        message: 'Request could not be completed.',
        rows: e.rows,
      },
    });
  if (
    e instanceof Prisma.PrismaClientKnownRequestError &&
    ['P2002', 'P2034'].includes(e.code)
  )
    return fail(res, 409, 'CONFLICT');
  next(e);
};
