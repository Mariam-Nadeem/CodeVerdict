import { academic } from '../execution/gate.ts';
import type { Router } from 'express';
import type { Auth } from '../auth/router.ts';
import { check, id, fields, integer } from '../staff.ts';
import { policy } from '../admin/settings.ts';
import { open } from '../seal.ts';
export function proposals(r: Router, { db, caseKey }: Auth) {
  const path = '/:id/ai-inputs';
  r.post(path, async (req, res) => {
    fields(req.body, ['version']);
    const bank = id(req.params.id),
      owner: string = res.locals.principal.id,
      number = integer(req.body.version);
    check(caseKey, 'AI_UNAVAILABLE', 503);
    const job = await db.$transaction(async (tx) => {
      check((await policy(tx)).aiEnabled, 'AI_DISABLED', 409);
      const current = await tx.problem_version.findFirst({
        where: {
          bank,
          number,
          problem: { owner, rev: number, archived_at: null },
          reference: { isNot: null },
        },
      });
      check(current, 'NOT_FOUND', 404);
      if (academic())
        check(
          await tx.execution_job.count({
            where: {
              version: current.id,
              kind: 'reference',
              state: 'succeeded',
              verdict: 'Accepted',
            },
          }),
          'VERIFICATION_REQUIRED',
          409,
        );
      const [row] = await tx.$queryRaw<
        { id: string }[]
      >`INSERT INTO ai_work(version) VALUES(${current.id}::uuid) RETURNING id`;
      return row;
    });
    res.status(202).json(job);
  });
  r.get(path + '/:job', async (req, res) => {
    const bank = id(req.params.id),
      job = id(req.params.job),
      owner: string = res.locals.principal.id;
    check(caseKey, 'AI_UNAVAILABLE', 503);
    const [w] = await db.$queryRaw<
      { result: Uint8Array | null; number: number }[]
    >`SELECT w.result,v.number FROM ai_work w JOIN problem_version v ON v.id=w.version JOIN problem p ON p.id=v.bank WHERE p.owner=${owner}::uuid AND p.id=${bank}::uuid AND w.id=${job}::uuid AND w.attempt IS NULL`;
    check(w, 'NOT_FOUND', 404);
    const rows = await db.$queryRaw<
      { id: string; decision: string | null; sealed: Uint8Array }[]
    >`SELECT id,decision,sealed FROM ai_input WHERE work=${job}::uuid ORDER BY id`;
    const result = w.result
      ? open<{ state: string; mock?: boolean }>(
          caseKey,
          job + 'result',
          w.result,
        )
      : undefined;
    res.json({
      version: w.number,
      state: result?.state ?? 'pending',
      ...(result?.mock ? { mock: true } : {}),
      inputs: rows.map((row) => ({
        id: row.id,
        decision: row.decision,
        input: open<string>(caseKey, row.id + 'input', row.sealed),
      })),
    });
  });
  r.patch(path + '/:proposal', async (req, res) => {
    fields(req.body, ['choice']);
    const bank = id(req.params.id),
      proposal = id(req.params.proposal),
      owner: string = res.locals.principal.id;
    const choice = req.body.choice;
    check(choice === 'public' || choice === 'hidden' || choice === 'reject');
    await db.$transaction(async (tx) => {
      const [p] = await tx.$queryRaw<
        { version: string; rev: number; number: number }[]
      >`SELECT w.version,p.rev,v.number FROM ai_input i JOIN ai_work w ON w.id=i.work JOIN problem_version v ON v.id=w.version JOIN problem p ON p.id=v.bank WHERE p.id=${bank}::uuid AND p.owner=${owner}::uuid AND p.archived_at IS NULL AND i.id=${proposal}::uuid FOR UPDATE OF p`;
      check(p, 'NOT_FOUND', 404);
      check(p.rev === p.number, 'STALE', 409);
      check(
        await tx.$executeRaw`UPDATE ai_input SET decision=${choice},reviewer=${owner}::uuid,reviewed_at=clock_timestamp() WHERE id=${proposal}::uuid AND decision IS NULL`,
        'STALE',
        409,
      );
    });
    res.json({ decision: choice, referenceRequired: choice !== 'reject' });
  });
}
