import type { PrismaClient } from '../generated/prisma/client.ts';
import { open, seal } from '../seal.ts';
import { check } from '../staff.ts';
import { load } from '../problems/store.ts';
import { policy } from '../admin/settings.ts';
import { judge, limits, type Runner, type Verdict } from './judge.ts';
import { finish } from './jobs.ts';
import { processTicket } from './worker.ts';
import { finalizeSubmission } from './finalize.ts';

export type RunRequest = {
  student: string;
  source: string;
  language: string;
  customInput?: string;
};
type PublicResult = {
  input: string;
  expected: string | null;
  actual: string | null;
  verdict: Verdict | null;
  timeMs?: number;
  memoryKiB?: number;
};
export async function processApplication(
  db: PrismaClient,
  key: Buffer,
  runner: Runner,
  kind: 'submit' | 'run' | 'rejudge',
  data: unknown,
  shutdown: AbortSignal,
) {
  const outcomes: { id: string; verdict: Verdict | null }[] = [];
  const results: PublicResult[] = [];
  let overall: Verdict = 'Accepted';
  return processTicket(
    db,
    kind,
    data,
    shutdown,
    async (lease, signal) => {
      const v = await db.problem_version.findUniqueOrThrow({
        where: { id: lease.version },
        select: { bank: true, number: true },
      });
      const { draft, ids } = await load(db, key, v.bank, v.number);
      let work: RunRequest;
      if (kind === 'run') {
        const [row] = await db.$queryRaw<
          { run_request: Uint8Array }[]
        >`SELECT run_request FROM execution_job WHERE id=${lease.id}::uuid`;
        work = open(key, lease.id + 'request', row!.run_request);
      } else {
        const a = await db.submission.findUniqueOrThrow({
          where: { id: lease.logical_key },
          include: { choice: { include: { language: true } }, task: true },
        });
        check(
          a.bank === v.bank &&
            (kind === 'rejudge'
              ? await db.publication.count({
                  where: { version: lease.version, coverage_confirmed: true },
                })
              : a.job_id === lease.id && a.task.pin === lease.version),
        );
        work = {
          student: a.student,
          source: a.source,
          language: a.choice.language.code,
        };
      }
      const current = await policy(db);
      const { source, language } = work;
      check(
        (language === 'python' ||
          language === 'cpp' ||
          language === 'javascript') &&
          current.enabledLanguages.includes(language),
      );
      const budget = limits(draft.body, {
        timeMs: current.maxTimeMs,
        memoryMiB: current.maxMemoryMiB,
      });
      const cases = draft.cases
        .map((c, i) => ({
          id: ids[i]!,
          input: c.input,
          expected: c.expected as string | null,
          visibility: c.visibility,
        }))
        .filter((c) => kind !== 'run' || c.visibility === 'public');
      if (kind === 'run' && work.customInput !== undefined)
        cases.push({
          id: 'custom',
          input: work.customInput,
          expected: null,
          visibility: 'public',
        });
      check(cases.length);
      for (const c of cases) {
        if (
          kind !== 'run' &&
          draft.body.stopOnFailure &&
          overall !== 'Accepted'
        ) {
          outcomes.push({ id: c.id, verdict: null });
          continue;
        }
        signal.throwIfAborted();
        const o = await runner.execute(
          { language, source, stdin: c.input, limits: budget },
          signal,
        );
        const verdict = judge(
          o,
          c.expected ?? (o.reason === 'exit' ? o.stdout : ''),
          draft.body.comparison,
        );
        if (verdict === 'Internal Error') return verdict;
        if (overall === 'Accepted') overall = verdict;
        outcomes.push({ id: c.id, verdict });
        if (kind === 'run')
          results.push({
            input: c.input,
            expected: c.expected,
            actual: o.reason === 'exit' ? o.stdout : null,
            verdict:
              c.expected === null && verdict === 'Accepted' ? null : verdict,
            ...(o.reason === 'exit'
              ? { timeMs: o.timeMs, memoryKiB: o.memoryKiB }
              : {}),
          });
      }
      return overall;
    },
    (lease) =>
      db.$transaction(async (tx) => {
        if (kind === 'rejudge') return finish(tx, lease, overall);
        if (kind === 'submit')
          return finalizeSubmission(tx, key, lease, outcomes);
        const state = await finish(tx, lease, overall);
        await tx.$executeRaw`UPDATE execution_job SET run_result=${seal(key, lease.id + 'result', results)} WHERE id=${lease.id}::uuid`;
        return state;
      }),
  );
}
