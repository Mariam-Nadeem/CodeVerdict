import { academic } from '../execution/gate.ts';
import { createHmac, hkdfSync } from 'node:crypto';
import type { RequestHandler } from 'express';
import type { Auth } from '../auth/router.ts';
import { lock, now, type Tx } from '../auth/store.ts';
import { hashPassword } from '../auth/security.ts';
import { policy } from '../admin/settings.ts';
import { open, seal } from '../seal.ts';
import { enqueue } from '../mail/outbox.ts';
import {
  check,
  event,
  fields,
  id,
  integer,
  list,
  page,
  staff,
  str,
} from '../staff.ts';
import { config, editable, ids } from './config.ts';

async function detail(tx: Tx, owner: string, test: string, key: Buffer) {
  const e = await tx.exam.findFirst({
    where: { id: test, owner },
    include: {
      codes: { where: { revoked: null } },
      languages: { select: { language: { select: { code: true } } } },
      problems: {
        orderBy: { position: 'asc' },
        include: {
          published: {
            select: {
              snapshot: { select: { execution_pct: true, ai_pct: true } },
            },
          },
        },
      },
      assignments: {
        where: { withdrawn: null },
        select: { id: true, student: true },
      },
    },
  });
  check(e, 'NOT_FOUND', 404);
  const code = e.codes[0];
  const values = {
    title: e.title,
    opensAt: e.opens.toISOString(),
    closesAt: e.closes.toISOString(),
    durationSeconds: e.duration_s,
    joinMode: e.join_mode,
    scoring: e.scoring,
    selection: e.selection,
    wrongPenalty: e.wrong_penalty?.toNumber() ?? null,
    standingsEnabled: e.standings_enabled,
    allowAiFeedback: e.allow_ai_feedback,
    allowedLanguages: e.languages.map((l) => l.language.code),
    problemVersionIds: e.problems.map((p) => p.pin),
    submissionCaps: Object.fromEntries(e.problems.map((p) => [p.pin, p.cap])),
    assignedStudentIds: e.assignments.map((a) => a.student),
    accessCode: code ? open<string>(key, test, code.sealed_code) : null,
  };
  return { e, code, values };
}
async function resolve(tx: Tx, owner: string, c: ReturnType<typeof config>) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock_shared(1129727044,4)`;
  const s = await policy(tx);
  check(c.languages.every((l) => s.enabledLanguages.includes(l)));
  const languages = await tx.language.findMany({
    where: { code: { in: c.languages } },
    select: { id: true },
  });
  check(languages.length === c.languages.length);
  const versions = await tx.problem_version.findMany({
    where: {
      id: { in: c.problems.map((p) => p.pin) },
      publication: { teacher: owner, coverage_confirmed: true },
      problem: { owner, archived_at: null },
      time_ms: { lte: s.maxTimeMs },
      memory_mib: { lte: s.maxMemoryMiB },
    },
    select: { id: true, bank: true, starters: { select: { lang: true } } },
  });
  check(
    new Set(versions.map((v) => v.bank)).size === c.problems.length &&
      versions.every((v) =>
        languages.every((l) => v.starters.some((t) => t.lang === l.id)),
      ),
    'PUBLICATION_REQUIRED',
    409,
  );
  return {
    languages: languages.map((l) => ({ lang: l.id })),
    problems: c.problems.map((p) => ({
      ...p,
      bank: versions.find((v) => v.id === p.pin)!.bank,
    })),
  };
}
export function examRouter(auth: Auth, protect: RequestHandler) {
  const r = staff(auth, protect, 'Teacher'),
    { db, mailKey } = auth;
  const derive = (purpose: string) =>
    Buffer.from(hkdfSync('sha256', auth.key, 'CodeVerdict', purpose, 32));
  const key = derive('exam-code-seal-v1'),
    mac = derive('exam-code-lookup-v1');
  r.get('/', async (req, res) => {
    const { take, after } = page(req);
    const rows = await db.exam.findMany({
      where: { owner: res.locals.principal.id, id: { gt: after } },
      orderBy: { id: 'asc' },
      take,
      select: {
        id: true,
        rev: true,
        title: true,
        opens: true,
        closes: true,
        published_at: true,
        released_at: true,
      },
    });
    res.json(
      list(
        rows.map(
          ({ id, rev, title, opens, closes, published_at, released_at }) => ({
            id,
            version: rev,
            title,
            opensAt: opens,
            closesAt: closes,
            status: !published_at
              ? 'draft'
              : released_at
                ? 'resultsReleased'
                : 'published',
          }),
        ),
        take,
      ),
    );
  });
  r.get('/:id', async (req, res) => {
    const { values, e, code } = await db.$transaction(
      (tx) => detail(tx, res.locals.principal.id, id(req.params.id), key),
      { isolationLevel: 'RepeatableRead' },
    );
    const [release] = await db.$queryRaw<
      { standings_released_at: Date | null }[]
    >`
      SELECT standings_released_at FROM exam WHERE id=${e.id}::uuid AND owner=${res.locals.principal.id}::uuid`;
    res.json({
      ...values,
      id: e.id,
      version: e.rev,
      status: !e.published_at
        ? 'draft'
        : e.released_at
          ? 'resultsReleased'
          : 'published',
      passwordRequired: !!code?.password_hash,
      resultsReleased: !!e.released_at,
      standingsReleased: !!release?.standings_released_at,
      weights: Object.fromEntries(
        e.problems.map(({ pin, published: { snapshot: v } }) => [
          pin,
          { executionPercent: v.execution_pct, aiPercent: v.ai_pct },
        ]),
      ),
    });
  });
  const save: RequestHandler = async (req, res) => {
    const owner: string = res.locals.principal.id;
    const test = req.params.id === undefined ? null : id(req.params.id);
    const add = req.route.path === '/:id/assignments',
      publish = req.route.path === '/:id/publish';
    const b: unknown = req.body;
    fields(
      b,
      add
        ? ['studentIds']
        : publish
          ? ['version']
          : test
            ? [...editable, 'version']
            : editable,
    );
    const result = await db.$transaction(
      async (tx) => {
        const actor = await lock(tx, owner);
        check(
          actor.role === 'Teacher' &&
            actor.state === 'active' &&
            !actor.revoked_at,
          'FORBIDDEN',
          403,
        );
        const old = test ? await detail(tx, owner, test, key) : null;
        if (old) {
          check(!old.e.frozen_at && !old.e.published_at, 'FROZEN', 409);
          if (!add) check(integer(b.version) === old.e.rev, 'STALE', 409);
        }
        const input = { ...old?.values, ...b };
        if (add) {
          const extra = ids(b.studentIds, 500);
          check(extra.length);
          input.assignedStudentIds = [
            ...new Set([...(old?.values.assignedStudentIds ?? []), ...extra]),
          ];
        }
        const c = config(input);
        const links = await resolve(tx, owner, c);
        if (publish) {
          check(c.problems.length, 'PUBLICATION_REQUIRED', 409);
          check(c.data.join_mode !== 'assigned' || c.students.length);
          check(academic(), 'EXECUTION_UNAVAILABLE', 409);
        }
        const stamp = await now(tx);
        check(c.data.closes > stamp, 'CLOSED', 409);
        const students = await tx.$queryRaw<
          { id: string }[]
        >`SELECT id FROM account WHERE id=ANY(${c.students}::uuid[]) AND role='Student' AND state='active' AND revoked_at IS NULL AND verified_at IS NOT NULL ORDER BY id FOR UPDATE`;
        check(students.length === c.students.length);
        const e = old
          ? await tx.exam.update({
              where: { id: old.e.id, rev: old.e.rev },
              data: {
                ...c.data,
                ...(publish ? { published_at: stamp } : {}),
                rev: { increment: 1 },
              },
            })
          : await tx.exam.create({ data: { ...c.data, owner } });
        const exam_id = e.id;
        if (old) {
          await tx.exam_language.deleteMany({ where: { exam_id } });
          await tx.exam_problem.deleteMany({ where: { exam_id } });
          await tx.assignment.updateMany({
            where: { exam_id, withdrawn: null, student: { notIn: c.students } },
            data: { withdrawn: stamp },
          });
        }
        await tx.exam_language.createMany({
          data: links.languages.map((l) => ({ ...l, exam_id })),
        });
        await tx.exam_problem.createMany({
          data: links.problems.map((p) => ({ ...p, exam_id })),
        });
        if (c.code !== old?.values.accessCode || b.password !== undefined) {
          if (old?.code)
            await tx.access_code.update({
              where: { id: old.code.id },
              data: { revoked: stamp },
            });
          if (c.code)
            await tx.access_code.create({
              data: {
                exam_id,
                lookup_mac: createHmac('sha256', mac).update(c.code).digest(),
                sealed_code: seal(key, exam_id, c.code),
                password_hash:
                  b.password === undefined
                    ? old?.code?.password_hash
                    : b.password === null
                      ? null
                      : await hashPassword(str(b.password, 128)),
              },
            });
        }
        const added = c.students.filter(
          (student) => !old?.values.assignedStudentIds.includes(student),
        );
        const assignments = await tx.assignment.createManyAndReturn({
          data: added.map((student) => ({ student, teacher: owner, exam_id })),
        });
        const mailIntents = [];
        if (added.length) {
          check(mailKey, 'MAIL_UNAVAILABLE', 503);
          const people = await tx.identity.findMany({
            where: { user: { in: added } },
            select: { user: true, email: true },
          });
          for (const a of assignments) {
            const email = people.find((p) => p.user === a.student)?.email;
            check(email);
            mailIntents.push(
              await enqueue(tx, mailKey, a.student, {
                purpose: 'assignment',
                assignment: a.id,
                email,
              }),
            );
          }
        }
        await event(
          tx,
          owner,
          add ? 'exam_assign' : old ? 'exam_edit' : 'exam_create',
          exam_id,
          'exam',
        );
        return {
          id: exam_id,
          version: e.rev,
          ...(add
            ? { assignmentIds: assignments.map((a) => a.id), mailIntents }
            : {}),
        };
      },
      { timeout: 15000 },
    );
    res.status(test ? 200 : 201).json(result);
  };
  r.post('/', save);
  r.patch('/:id', save);
  r.post('/:id/assignments', save);
  r.post('/:id/publish', save);
  return r;
}
