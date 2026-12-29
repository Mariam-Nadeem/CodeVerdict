import type { RequestHandler } from 'express';
import type { Auth } from '../auth/router.ts';
import {
  check,
  fields,
  id,
  Invalid,
  list,
  page,
  staff,
  str,
} from '../staff.ts';
import { csv, upload } from '../uploads.ts';
import {
  account,
  create,
  edit,
  invite,
  person,
  selection,
  setDeleted,
} from './accounts.ts';
import { policy, save } from './settings.ts';
export function adminRouter(auth: Auth, protect: RequestHandler) {
  const { db, mailKey } = auth;
  const r = staff(auth, protect, 'Admin');
  r.get('/users', async (req, res) => {
    const { take, after } = page(req, ['role', 'state', 'search']);
    const { role, state, search } = req.query;
    check(role === undefined || role === 'Teacher' || role === 'Student');
    check(
      state === undefined ||
        [
          'pending',
          'invited',
          'active',
          'disabled',
          'deletion_pending',
        ].includes(str(state)),
    );
    const text =
      search === undefined
        ? undefined
        : {
            contains: str(search).replace(/[\\%_]/g, '\\$&'),
            mode: 'insensitive' as const,
          };
    const rows = await db.account.findMany({
      where: {
        id: { gt: after },
        role: role ?? { not: 'Admin' },
        state: state as string | undefined,
        identity: text ? { OR: [{ name: text }, { email: text }] } : undefined,
      },
      select: selection,
      orderBy: { id: 'asc' },
      take,
    });
    res.json(list(rows.map(account), take));
  });
  r.get('/users/:id', async (req, res) => {
    const a = await db.account.findFirst({
      where: { id: id(req.params.id), role: { not: 'Admin' } },
      select: selection,
    });
    check(a, 'NOT_FOUND', 404);
    res.json(account(a));
  });
  r.post('/users', async (req, res) => {
    const p = person(req.body);
    res
      .status(201)
      .json(
        await db.$transaction((tx) =>
          create(tx, res.locals.principal.id, p, mailKey),
        ),
      );
  });
  r.delete('/users/:id', async (req, res) => {
    await db.$transaction((tx) =>
      setDeleted(
        tx,
        res.locals.principal.id,
        id(req.params.id),
        req.body,
        true,
      ),
    );
    res.sendStatus(204);
  });
  r.post('/users/:id/restore', async (req, res) => {
    res.json(
      await db.$transaction((tx) =>
        setDeleted(
          tx,
          res.locals.principal.id,
          id(req.params.id),
          req.body,
          false,
        ),
      ),
    );
  });
  r.patch('/users/:id', async (req, res) => {
    res.json(
      await db.$transaction((tx) =>
        edit(tx, res.locals.principal.id, id(req.params.id), req.body),
      ),
    );
  });
  r.post('/users/:id/invitations', async (req, res) => {
    fields(req.body ?? {}, []);
    res
      .status(202)
      .json(
        await db.$transaction((tx) =>
          invite(tx, res.locals.principal.id, id(req.params.id), mailKey),
        ),
      );
  });
  r.post('/students/import', async (req, res) => {
    const file = await upload(req);
    check(file.data.length <= 131072, 'TOO_LARGE', 413);
    const seen = new Set<string>();
    const people = csv(file.data, ['name', 'email'], 100).map((row, i) => {
      try {
        const p = person({ ...row, role: 'Student', invite: true });
        check(!seen.has(p.email), 'DUPLICATE', 409);
        seen.add(p.email);
        return p;
      } catch (e) {
        throw new Invalid(
          e instanceof Invalid ? e.message : 'CSV',
          e instanceof Invalid ? e.status : 422,
          [i + 2],
        );
      }
    });
    await db.$transaction(
      async (tx) => {
        const existing = await tx.identity.findMany({
          where: { email_key: { in: [...seen] } },
          select: { email_key: true },
        });
        if (existing.length)
          throw new Invalid(
            'DUPLICATE',
            409,
            people.flatMap((p, i) =>
              existing.some((e) => e.email_key === p.email) ? [i + 2] : [],
            ),
          );
        for (const p of people)
          await create(tx, res.locals.principal.id, p, mailKey);
      },
      { timeout: 15000 },
    );
    res.status(201).json({ created: people.length });
  });
  r.get('/settings', async (_req, res) => {
    res.json(await policy(db));
  });
  r.patch('/settings', async (req, res) => {
    res.json(
      await db.$transaction((tx) =>
        save(tx, res.locals.principal.id, req.body),
      ),
    );
  });
  async function judging() {
    const health = await auth.diagnostics?.();
    if (!health || health.database === 'down')
      return {
        status: 'unavailable',
        queue: null,
        workers: null,
        runner: null,
      };
    const rows = await db.execution_job.groupBy({
      by: ['kind', 'state'],
      _count: { _all: true },
    });
    function counts(kind?: string) {
      const states = new Map<string, number>();
      for (const row of rows) {
        if (kind === undefined || row.kind === kind)
          states.set(row.state, (states.get(row.state) ?? 0) + row._count._all);
      }
      return {
        queued: (states.get('pending') ?? 0) + (states.get('retry') ?? 0),
        running: states.get('leased') ?? 0,
        failed: states.get('exhausted') ?? 0,
        succeeded: states.get('succeeded') ?? 0,
      };
    }
    return {
      status:
        health.queue === 'disabled'
          ? 'disabled'
          : health.queue === 'up' &&
              health.runner === 'up' &&
              health.workers?.ready === health.workers?.expected
            ? 'ok'
            : 'degraded',
      queue: {
        status: health.queue,
        ...counts(),
        submissions: counts('submit'),
      },
      workers: health.workers,
      runner: { status: health.runner, checkedAt: health.checkedAt },
    };
  }
  r.get('/judging', async (_req, res) => {
    res.json(await judging());
  });
  r.get('/dashboard', async (_req, res) => {
    const accounts = await db.account.groupBy({
      by: ['role', 'state'],
      _count: true,
    });
    const mail = await db.mail_intent.groupBy({ by: ['state'], _count: true });
    res.json({
      accounts,
      mail,
      problems: await db.problem.count(),
      settings: await policy(db),
      judging: (await judging()).status,
    });
  });
  r.get('/tests', async (req, res) => {
    const { take, after } = page(req, ['owner', 'state']);
    const owner =
      req.query.owner === undefined ? undefined : id(req.query.owner);
    const state =
      req.query.state === undefined ? undefined : str(req.query.state, 16);
    check(
      state === undefined ||
        ['draft', 'published', 'resultsReleased'].includes(state),
    );
    const rows = await db.exam.findMany({
      where: {
        id: { gt: after },
        owner,
        published_at:
          state === 'draft'
            ? null
            : ['published', 'resultsReleased'].includes(state ?? '')
              ? { not: null }
              : undefined,
        released_at:
          state === 'resultsReleased'
            ? { not: null }
            : state === 'published'
              ? null
              : undefined,
      },
      orderBy: { id: 'asc' },
      take,
      select: {
        id: true,
        owner: true,
        title: true,
        opens: true,
        closes: true,
        published_at: true,
        released_at: true,
      },
    });
    res.json(
      list(
        rows.map((row) => ({
          id: row.id,
          owner: row.owner,
          title: row.title,
          opensAt: row.opens,
          closesAt: row.closes,
          status: row.published_at
            ? row.released_at
              ? 'resultsReleased'
              : 'published'
            : 'draft',
        })),
        take,
      ),
    );
  });
  r.get('/submissions', async (req, res) => {
    const { take, after } = page(req, ['owner', 'state', 'verdict']);
    const owner =
      req.query.owner === undefined ? undefined : id(req.query.owner);
    const state =
      req.query.state === undefined ? undefined : str(req.query.state, 16);
    const verdict =
      req.query.verdict === undefined ? undefined : str(req.query.verdict, 48);
    const rows = await db.submission.findMany({
      where: {
        id: { gt: after },
        task: { test: { owner } },
        job: { state, verdict },
      },
      orderBy: { id: 'asc' },
      take,
      select: {
        id: true,
        student: true,
        exam_id: true,
        bank: true,
        submitted_at: true,
        score: true,
        task: { select: { test: { select: { owner: true } } } },
        job: { select: { state: true, verdict: true } },
      },
    });
    res.json(
      list(
        rows.map((row) => ({
          id: row.id,
          owner: row.task.test.owner,
          testId: row.exam_id,
          studentId: row.student,
          problemId: row.bank,
          submittedAt: row.submitted_at,
          score: row.score,
          state: row.job.state,
          verdict: row.job.verdict,
        })),
        take,
      ),
    );
  });
  r.get(['/audit', '/mail'], async (req, res) => {
    const audit = req.path === '/audit';
    const { take, after } = page(req, [
      audit ? 'event' : 'status',
      'from',
      'to',
    ]);
    const date = (v: unknown) => {
      if (v === undefined) return;
      const d = new Date(str(v, 32));
      check(Number.isFinite(+d));
      return d;
    };
    const where = {
      id: { gt: after },
      created_at: { gte: date(req.query.from), lte: date(req.query.to) },
    };
    const orderBy = { id: 'asc' } as const;
    if (audit) {
      const rows = await db.audit_event.findMany({
        where: {
          ...where,
          action:
            req.query.event === undefined
              ? undefined
              : str(req.query.event, 48),
        },
        select: {
          id: true,
          actor: true,
          action: true,
          target_kind: true,
          target_id: true,
          created_at: true,
          outcome: true,
        },
        take,
        orderBy,
      });
      res.json(list(rows, take));
    } else {
      const rows = await db.mail_intent.findMany({
        where: {
          ...where,
          state:
            req.query.status === undefined
              ? undefined
              : str(req.query.status, 24),
        },
        select: {
          id: true,
          kind: true,
          state: true,
          attempts: true,
          created_at: true,
        },
        take,
        orderBy,
      });
      res.json(
        list(
          rows.map(({ id, kind, state, attempts, created_at }) => ({
            id,
            type: kind,
            status: state,
            attempts,
            time: created_at,
          })),
          take,
        ),
      );
    }
  });
  return r;
}
