import { academicMock } from './academic.ts';
import { randomUUID } from 'node:crypto';
import type { Tx } from '../auth/store.ts';
import type { PrismaClient } from '../generated/prisma/client.ts';
import { policy } from '../admin/settings.ts';
import { open, seal } from '../seal.ts';
import { check } from '../staff.ts';
import { assess, suggest } from './judge.ts';
import { provider, type Provider } from './provider.ts';
import type { Language } from '../execution/judge.ts';

export function configured(env: NodeJS.ProcessEnv): Provider | undefined {
  if (
    env.AI_MOCK === 'pairs' &&
    env.NODE_ENV === 'test' &&
    env.CV_DISPOSABLE === 'yes'
  )
    return academicMock;
  if (!env.AI_ENDPOINT) return;
  const hashes = env.AI_APPROVED_SHA256?.split(',') ?? [];
  check(
    env.NODE_ENV === 'development' &&
      env.AI_MODEL &&
      env.AI_KEY &&
      hashes.length &&
      hashes.every((h) => /^[a-f0-9]{64}$/.test(h)),
  );
  return provider(env.AI_ENDPOINT, env.AI_MODEL, env.AI_KEY, new Set(hashes));
}
type Outcomes = Parameters<typeof assess>[1]['cases'];
type Payload = { cases: Outcomes; percent: number };
// Called by the trusted finalizer in the same transaction as successful execution.
export async function queueAssessment(
  tx: Tx,
  key: Buffer,
  attempt: string,
  cases: Outcomes,
  percent: number,
) {
  const a = await tx.submission.findUniqueOrThrow({
    where: { id: attempt },
    include: { job: true, task: true },
  });
  check(
    a.job.state === 'succeeded' &&
      a.job.version === a.task.pin &&
      percent >= 0 &&
      percent <= 100,
  );
  const payload = seal(key, attempt + 'outcomes', {
    cases: cases.map(({ visibility, verdict }) => ({ visibility, verdict })),
    percent,
  });
  await tx.$executeRaw`INSERT INTO ai_work(version,attempt,payload) VALUES(${a.task.pin}::uuid,${attempt}::uuid,${payload}) ON CONFLICT(attempt) DO NOTHING`;
}
type Job = {
  id: string;
  version: string;
  attempt: string | null;
  payload: Uint8Array | null;
  fence: number;
  expired: boolean;
};
export async function processOne(
  db: PrismaClient,
  key: Buffer,
  service?: Provider,
) {
  const [job] = await db.$queryRaw<
    Job[]
  >`WITH picked AS (SELECT id,fence>=3 AS expired FROM ai_work WHERE due<=clock_timestamp() AND result IS NULL ORDER BY due LIMIT 1 FOR UPDATE SKIP LOCKED)
 UPDATE ai_work w SET due=clock_timestamp()+interval '60 seconds',fence=w.fence+1 FROM picked WHERE picked.id=w.id RETURNING w.*,picked.expired`;
  if (!job) return false;
  const { id, version, fence, attempt } = job;
  const v = await db.problem_version.findUniqueOrThrow({
    where: { id: version },
    include: { note: true, reference: true },
  });
  const active = (await policy(db)).aiEnabled;
  const client: Provider =
    service && !job.expired
      ? service
      : {
          model: 'unavailable',
          complete: async () => {
            throw new Error();
          },
        };
  const config = {
    enabled: active,
    provider: {
      model: client.model,
      complete: async (...args: Parameters<Provider['complete']>) => {
        check((await policy(db)).aiEnabled);
        return client.complete(...args);
      },
    },
    audit: async (e: {
      model: string;
      version: string;
      raw: string;
      attempt: number;
    }) => {
      const sealed = seal(key, id + ':' + fence + ':' + e.attempt, e.raw);
      await db.$executeRaw`INSERT INTO ai_audit(work,fence,ordinal,model,prompt,sealed) VALUES(${id}::uuid,${fence},${e.attempt},${e.model},${e.version},${sealed})`;
    },
  };
  let inputs: string[] | undefined;
  let result:
    | Awaited<ReturnType<typeof assess>>
    | { state: 'proposed' | 'disabled' | 'unavailable' };
  if (attempt) {
    const a = await db.submission.findUniqueOrThrow({
      where: { id: attempt },
      include: { choice: { include: { language: true } } },
    });
    const payload = open<Payload>(key, attempt + 'outcomes', job.payload!);
    result = await assess(
      config,
      {
        statement: v.statement_md,
        constraints: v.constraints_text,
        notes: v.note
          ? open<string>(key, version + 'notes', v.note.sealed_body)
          : '',
        source: a.source,
        language: a.choice.language.code as Language,
        cases: payload.cases,
      },
      v.ai_pct,
      payload.percent,
    );
  } else {
    if (v.reference && active && !job.expired)
      inputs = await suggest(
        config,
        v.statement_md,
        open<string>(key, version + 'reference', v.reference.sealed_source),
      );
    result = {
      state: inputs ? 'proposed' : active ? 'unavailable' : 'disabled',
    };
  }
  await db.$transaction(async (tx) => {
    const saved =
      await tx.$executeRaw`UPDATE ai_work SET result=${seal(key, id + 'result', client === academicMock ? { ...result, mock: true, model: client.model } : result)},due=clock_timestamp() WHERE id=${id}::uuid AND fence=${fence} AND result IS NULL AND due>clock_timestamp()`;
    check(saved);
    if (attempt && 'score' in result) {
      const score = (v.marks * result.score) / 100;
      check(
        await tx.$executeRaw`UPDATE submission SET score=${score} WHERE id=${attempt}::uuid AND score IS NULL`,
      );
    }
    for (const input of inputs ?? []) {
      const proposal = randomUUID();
      await tx.$executeRaw`INSERT INTO ai_input(id,work,sealed) VALUES(${proposal}::uuid,${id}::uuid,${seal(key, proposal + 'input', input)})`;
    }
  });
  return true;
}
