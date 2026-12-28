import { reviewRouter } from '../exams/results.ts';
import { studentRouter } from '../exams/student.ts';
import { examRouter } from '../exams/router.ts';
import { adminRouter } from '../admin/router.ts';
import { teacherPublishedProblemsRouter } from '../teacher/published-problems.ts';
import { teacherSettingsRouter } from '../teacher/router.ts';
import { problemRouter } from '../problems/router.ts';
import { staffErrors } from '../staff.ts';
import express, {
  type RequestHandler,
  type ErrorRequestHandler,
} from 'express';
import type { PrismaClient } from '../generated/prisma/client.ts';
import { authorize, cookie, flags, login, fail } from './sessions.ts';
import { audit, throttle, type Mailer } from './store.ts';
import { opaque, validEmail, validPassword } from './security.ts';
import { consume, register, requestToken } from './accounts.ts';

export type Auth = {
  db: PrismaClient;
  key: string;
  origin: string;
  mail?: Mailer;
  mailKey?: Buffer;
  caseKey?: Buffer;
  diagnostics?: import('../execution/diagnostics.ts').Diagnostics;
};
const csrf = '__Host-cv-csrf';
export function authRouter(auth: Auth) {
  const { db, key, origin, mail, mailKey } = auth;
  if (
    key.length < 32 ||
    new URL(origin).origin !== origin ||
    !origin.startsWith('https://')
  )
    throw new Error('Invalid authentication configuration');
  const router = express.Router();
  router.get(
    '/me',
    (_req, res, next) => {
      const token = opaque();
      res
        .set({ 'Cache-Control': 'no-store', 'X-CSRF-Token': token })
        .cookie(csrf, token, flags);
      next();
    },
    authorize(db),
    (_req, res) => {
      const { id, email, role } = res.locals.principal;
      res.json({ id, email, role });
    },
  );
  const protect: RequestHandler = (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const token = req.get('X-CSRF-Token');
    if (
      req.get('Origin') !== origin ||
      !token ||
      !/^[-\w]{43}$/.test(token) ||
      !req.headers.cookie?.split(/;\s*/).includes(csrf + '=' + token)
    )
      return fail(res, 403, 'CSRF');
    next();
  };
  router.delete(
    '/sessions/current',
    protect,
    authorize(db),
    async (_req, res) => {
      const { id, sessionId } = res.locals.principal;
      await db.$transaction(async (tx) => {
        await tx.session.update({
          where: { id: sessionId },
          data: { revoked: new Date() },
        });
        await audit(tx, 'logout', id);
      });
      res.clearCookie(cookie, flags).clearCookie(csrf, flags).status(204).end();
    },
  );
  const forms = {
    '/sessions': ['email', 'password'],
    '/admin/sessions': ['email', 'password'],
    '/registrations': ['email', 'password'],
    '/verifications': ['email'],
    '/password-resets': ['email'],
    '/verifications/confirm': ['token'],
    '/password-resets/confirm': ['token', 'newPassword'],
    '/invitations/accept': ['token', 'password'],
  };
  for (const [path, fields] of Object.entries(forms)) {
    router.post(
      path,
      protect,
      express.json({ limit: 4096, inflate: false }),
      async (req, res) => {
        const body: Record<string, string> = req.body;
        const invalid = () => fail(res, 422, 'VALIDATION');
        if (
          !body ||
          Array.isArray(body) ||
          Object.keys(body).length !== fields.length ||
          fields.some((k) => typeof body[k] !== 'string' || !body[k])
        )
          return invalid();
        const {
          email: raw = '',
          password = '',
          token = '',
          newPassword = '',
        } = body;
        const email = raw.trim().toLowerCase();
        const signingIn = path.endsWith('/sessions');
        if (
          (raw && (!validEmail(email) || raw.length > 254)) ||
          (token && !/^[\w-]{43}$/.test(token)) ||
          (signingIn
            ? password.length > 128
            : (password || newPassword) &&
              !validPassword(password || newPassword))
        )
          return invalid();
        const scope = signingIn ? 'login' : token ? 'confirm' : 'recovery';
        if (
          !(await throttle(db, key, scope + '_ip', req.ip ?? 'unknown', 60)) ||
          (email && !(await throttle(db, key, scope, email, 6)))
        ) {
          res.set('Retry-After', '900');
          return fail(res, 429, 'THROTTLED');
        }
        if (signingIn)
          return login(db, email, password, path === '/admin/sessions', res);
        if (token) {
          const invite = path === '/invitations/accept';
          const result = await consume(
            db,
            token,
            invite ? 'invite' : newPassword ? 'reset' : 'verify',
            password || newPassword,
            mailKey,
          );
          if (!result) return fail(res, 422, 'INVALID_TOKEN');
          if (invite) res.json(result);
          else res.status(204).end();
          return;
        }
        if (!mail && !mailKey) return fail(res, 503, 'MAIL_UNAVAILABLE');
        const message =
          path === '/registrations'
            ? await register(db, email, password, mailKey)
            : await requestToken(
                db,
                email,
                path === '/verifications' ? 'verify' : 'reset',
                mailKey,
              );
        if (message && mail) await mail(message);
        res.status(202).json({ message: 'If eligible, check your email.' });
      },
    );
  }
  const errors: ErrorRequestHandler = (err, _req, res, next) => {
    if (err?.type === 'entity.too.large') return fail(res, 413, 'TOO_LARGE');
    if (err?.type === 'entity.parse.failed') return fail(res, 400, 'MALFORMED');
    next(err);
  };
  router.use('/admin', adminRouter(auth, protect));
  router.use('/teacher/settings', teacherSettingsRouter(auth, protect));
  router.use(
    '/teacher/published-problems',
    teacherPublishedProblemsRouter(auth, protect),
  );
  router.use('/admin/problems', problemRouter(auth, protect, true));
  router.use('/problems', problemRouter(auth, protect, false));
  router.use('/teacher/tests', examRouter(auth, protect));
  router.use('/teacher', reviewRouter(auth, protect));
  router.use(
    ['/tests', '/runs', '/submissions'].map(
      (p) => new RegExp('^(?=' + p + '(?:/|$))'),
    ),
    studentRouter(auth, protect),
  );
  router.use(staffErrors);
  router.use(errors);
  return router;
}
