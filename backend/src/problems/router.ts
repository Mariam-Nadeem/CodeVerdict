import { enqueue } from '../execution/jobs.ts';
import { academic } from '../execution/gate.ts';
import { proposals } from '../ai/routes.ts';
import type { RequestHandler } from 'express';
import type { Auth } from '../auth/router.ts';
import { lock } from '../auth/store.ts';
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
import { policy } from '../admin/settings.ts';
import { load, snapshot } from './store.ts';
import { content, prerequisites, testCase } from './content.ts';
import { batch } from './import.ts';
export function problemRouter(
  auth: Auth,
  protect: RequestHandler,
  admin: boolean,
) {
  const r = staff(auth, protect, admin ? 'Admin' : 'Teacher');
  const { db, caseKey } = auth;
  r.get('/', async (req, res) => {
    const { after, take } = page(req, [
      'search',
      'state',
      'difficulty',
      'tag',
      ...(admin ? ['owner'] : []),
    ]);
    const q = req.query;
    check(
      q.state === undefined || q.state === 'archived' || q.state === 'draft',
    );
    const owner = admin
      ? q.owner === undefined
        ? undefined
        : id(q.owner)
      : res.locals.principal.id;
    const search = q.search === undefined ? null : str(q.search).toLowerCase();
    const tag = q.tag === undefined ? null : str(q.tag, 40);
    const difficulty =
      q.difficulty === undefined ? null : str(q.difficulty, 32);
    const rows = await db.$queryRaw<
      {
        id: string;
        owner: string;
        version: number;
        status: string;
        title: string;
        tags: string[];
        difficulty: string;
      }[]
    >`
 SELECT p.id,p.owner,p.rev AS version,CASE WHEN p.archived_at IS NULL THEN 'draft' ELSE 'archived' END AS status,v.title,v.tags,v.difficulty
 FROM problem p JOIN problem_version v ON v.bank=p.id AND v.number=p.rev
 WHERE (${owner ?? null}::uuid IS NULL OR p.owner=${owner ?? null}::uuid)
 AND (${after ?? null}::uuid IS NULL OR p.id>${after ?? null}::uuid)
 AND (${q.state ?? null}::text IS NULL OR (p.archived_at IS NOT NULL)=${q.state === 'archived'})
 AND (${search}::text IS NULL OR strpos(lower(v.title),${search})>0)
 AND (${tag}::text IS NULL OR ${tag}=ANY(v.tags))
 AND (${difficulty}::text IS NULL OR v.difficulty=${difficulty})
 ORDER BY p.id LIMIT ${take}`;
    res.json(list(rows, take));
  });
  r.get(['/:id', '/:id/cases'], async (req, res) => {
    const bank = id(req.params.id);
    const p = await db.problem.findFirst({
      where: { id: bank, owner: admin ? undefined : res.locals.principal.id },
    });
    check(p, 'NOT_FOUND', 404);
    check(caseKey, 'KEY_UNAVAILABLE', 503);
    const { draft, ids, referenceId, published } = await load(
      db,
      caseKey,
      bank,
      p.rev,
    );
    if (req.path.endsWith('/cases')) {
      const { after, take } = page(req);
      const start = after ? ids.indexOf(after) + 1 : 0;
      check(!after || start > 0);
      res.json({
        ...list(
          draft.cases
            .map((c, i) => ({ ...c, id: ids[i]! }))
            .slice(start, start + take),
          take,
        ),
        version: p.rev,
      });
    } else
      res.json({
        ...draft.body,
        id: bank,
        owner: p.owner,
        status: p.archived_at ? 'archived' : published ? 'published' : 'draft',
        version: p.rev,
        reference: draft.reference
          ? { ...draft.reference, id: referenceId }
          : null,
      });
  });
  if (admin) return r;
  r.get('/:id/references/:referenceId/verification', async (req, res) => {
    const bank = id(req.params.id),
      referenceId = id(req.params.referenceId);
    const problem = await db.problem.findFirst({
      where: { id: bank, owner: res.locals.principal.id },
      select: { rev: true },
    });
    check(problem, 'NOT_FOUND', 404);
    const version = await db.problem_version.findUnique({
      where: { bank_number: { bank, number: problem.rev } },
      select: { id: true, reference: { select: { id: true } } },
    });
    check(version?.reference?.id === referenceId, 'NOT_FOUND', 404);
    const job = await db.execution_job.findFirst({
      where: {
        kind: 'reference',
        version: version.id,
        logical_key: referenceId,
      },
      select: { id: true, state: true, verdict: true },
    });
    res.json({
      referenceId,
      version: problem.rev,
      id: job?.id ?? null,
      state: job?.state ?? 'notRequested',
      verdict: job?.verdict ?? null,
    });
  });
  proposals(r, auth);
  r.post('/', async (req, res) => {
    check(caseKey, 'KEY_UNAVAILABLE', 503);
    const actor = res.locals.principal.id;
    const result = await db.$transaction(async (tx) => {
      const a = await lock(tx, actor);
      check(a.role === 'Teacher' && a.state === 'active', 'FORBIDDEN', 403);
      await tx.$executeRaw`SELECT pg_advisory_xact_lock_shared(1129727044,4)`;
      const body = content(req.body, await policy(tx));
      const p = await tx.problem.create({ data: { owner: actor } });
      return snapshot(tx, caseKey, actor, p.id, 1, { body, cases: [] });
    });
    res.status(201).json(result);
  });
  const change =
    (
      op:
        | 'edit'
        | 'archive'
        | 'publish'
        | 'verify'
        | 'reference'
        | 'add'
        | 'import'
        | 'update'
        | 'remove',
    ): RequestHandler =>
    async (req, res) => {
      check(caseKey, 'KEY_UNAVAILABLE', 503);
      const actor = res.locals.principal.id,
        bank = id(req.params.id);
      const imported = op === 'import' ? await batch(req) : [];
      const data: unknown = op === 'import' ? {} : (req.body ?? {});
      check(data && typeof data === 'object' && !Array.isArray(data));
      const { version, ...patch } = data as Record<string, unknown>;
      const current = integer(
        version === undefined && (op === 'remove' || op === 'import')
          ? Number(req.get('If-Match'))
          : version,
      );
      if (op === 'edit' || op === 'update')
        check(Object.keys(patch).length > 0);
      const result = await db.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM problem WHERE id=${bank}::uuid AND owner=${actor}::uuid FOR UPDATE`;
        const p = await tx.problem.findFirst({
          where: { id: bank, owner: actor },
        });
        check(p, 'NOT_FOUND', 404);
        check(!p.archived_at && p.rev === current, 'STALE', 409);
        if (op === 'archive') {
          fields(patch, []);
          await tx.problem.update({
            where: { id: bank },
            data: { archived_at: new Date() },
          });
          await event(tx, actor, 'archive', bank, 'problem');
          return { status: 'archived' };
        }
        await tx.$executeRaw`SELECT pg_advisory_xact_lock_shared(1129727044,4)`;
        const settings = await policy(tx);
        const { draft, ids, referenceId, versionId } = await load(
          tx,
          caseKey,
          bank,
          current,
        );
        draft.body = content(
          op === 'edit' ? { ...draft.body, ...patch } : draft.body,
          settings,
        );
        // A settings change may disable the old reference language. Keep the prior
        // revision intact and let the owner repair starters before replacing it.
        if (
          op === 'edit' &&
          draft.reference &&
          !settings.enabledLanguages.includes(draft.reference.language)
        )
          draft.reference = undefined;
        if (op === 'publish') {
          fields(patch, ['coverageConfirmed']);
          prerequisites(draft, patch.coverageConfirmed);
          const verified = await tx.execution_job.findFirst({
            where: {
              kind: 'reference',
              version: versionId,
              logical_key: referenceId!,
              state: 'succeeded',
              verdict: 'Accepted',
            },
          });
          check(academic() && verified, 'VERIFICATION_REQUIRED', 409);
          await tx.$executeRaw`INSERT INTO verified_publication(version,teacher,check_job,coverage_confirmed)
             VALUES(${versionId}::uuid,${actor}::uuid,${verified.id}::uuid,true)`;
          return { version: current, versionId, status: 'published' };
        }
        if (op === 'verify') {
          fields(patch, ['referenceId']);
          check(referenceId === id(patch.referenceId), 'NOT_FOUND', 404);
          check(academic(), 'ENGINE_UNAVAILABLE', 503);
          check(draft.cases.length);
          const job = await enqueue(tx, 'reference', referenceId!, versionId);
          return tx.execution_job.findUniqueOrThrow({
            where: { id: job.id },
            select: { id: true, state: true, verdict: true },
          });
        }
        if (op === 'reference') {
          fields(patch, ['language', 'source']);
          const language = str(patch.language, 24);
          check(settings.enabledLanguages.includes(language));
          draft.reference = { language, source: str(patch.source, 65536) };
        }
        if (draft.reference)
          check(
            settings.enabledLanguages.includes(draft.reference.language),
            'LANGUAGE_DISABLED',
            409,
          );
        if (op === 'add') draft.cases.push(testCase(patch));
        if (op === 'import') draft.cases.push(...imported);
        if (op === 'update' || op === 'remove') {
          const index = ids.indexOf(id(req.params.caseId));
          check(index >= 0, 'NOT_FOUND', 404);
          if (op === 'remove') {
            fields(patch, []);
            draft.cases.splice(index, 1);
          } else {
            const prev = draft.cases[index]!;
            check(
              !('visibility' in patch) || patch.visibility === prev.visibility,
              'VISIBILITY_LOCKED',
              409,
            );
            draft.cases[index] = testCase({ ...prev, ...patch });
          }
        }
        await tx.problem.update({
          where: { id: bank },
          data: { rev: { increment: 1 } },
        });
        const saved = await snapshot(
          tx,
          caseKey,
          actor,
          bank,
          current + 1,
          draft,
        );
        if (op === 'reference')
          return {
            id: saved.referenceId,
            version: saved.version,
            verification: academic() ? 'pendingVerification' : 'unavailable',
          };
        if (op === 'add')
          return { id: saved.ids.at(-1), version: saved.version };
        if (op === 'import')
          return {
            ids: saved.ids.slice(-imported.length),
            version: saved.version,
          };
        return { version: saved.version, status: 'draft' };
      });
      if (op === 'remove') res.status(204).end();
      else
        res
          .status(['add', 'reference', 'import'].includes(op) ? 201 : 200)
          .json(result);
    };
  r.patch('/:id', change('edit'));
  r.post('/:id/archive', change('archive'));
  r.post('/:id/publish', change('publish'));
  r.post('/:id/verify', change('verify'));
  r.post('/:id/references', change('reference'));
  r.post('/:id/cases', change('add'));
  r.post('/:id/cases/import', change('import'));
  r.patch('/:id/cases/:caseId', change('update'));
  r.delete('/:id/cases/:caseId', change('remove'));
  return r;
}
