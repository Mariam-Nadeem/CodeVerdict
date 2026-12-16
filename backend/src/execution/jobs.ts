import type { Tx } from '../auth/store.ts';
import type { Verdict } from './judge.ts';
export const kinds = ['reference', 'submit', 'run', 'rejudge'] as const;
export type Kind = (typeof kinds)[number];
export type Ticket = { id: string; kind: Kind };
export type Lease = Ticket & {
  fence: number;
  version: string;
  logical_key: string;
};

// Call in the same transaction as the immutable work record.
export async function enqueue(
  tx: Tx,
  kind: Kind,
  key: string,
  version: string,
) {
  const [job] = await tx.$queryRaw<
    Ticket[]
  >`INSERT INTO execution_job(kind,logical_key,version)
 VALUES (${kind},${key}::uuid,${version}::uuid)
 ON CONFLICT(kind,logical_key) DO NOTHING RETURNING id,kind`;
  if (job) return job;
  const [existing] = await tx.$queryRaw<
    Ticket[]
  >`SELECT id,kind FROM execution_job WHERE kind=${kind} AND logical_key=${key}::uuid AND version=${version}::uuid`;
  if (!existing) throw new Error('Execution key conflict');
  return existing;
}
export async function claim(tx: Tx, t: Ticket) {
  const [lease] = await tx.$queryRaw<
    Lease[]
  >`UPDATE execution_job SET state='leased',fence=fence+1,lease_until=clock_timestamp()+interval '60 seconds'
 WHERE id=${t.id}::uuid AND kind=${t.kind} AND state IN ('pending','retry') AND due<=clock_timestamp()
 RETURNING id,kind,fence,version,logical_key`;
  return lease;
}
export async function heartbeat(tx: Tx, l: Lease) {
  return (
    (await tx.$executeRaw`UPDATE execution_job SET lease_until=clock_timestamp()+interval '60 seconds'
 WHERE id=${l.id}::uuid AND fence=${l.fence} AND state='leased' AND lease_until>clock_timestamp()`) ===
    1
  );
}
// Persist case results in this transaction only after a successful fenced update.
export async function finish(tx: Tx, l: Lease, verdict: Verdict) {
  const retry = verdict === 'Internal Error' && l.fence < 3;
  const state = retry
    ? 'retry'
    : verdict === 'Internal Error'
      ? 'exhausted'
      : 'succeeded';
  const count =
    await tx.$executeRaw`UPDATE execution_job SET state=${state},lease_until=NULL,
 due=clock_timestamp()+fence*interval '5 seconds',verdict=${retry ? null : verdict},
 finished_at=CASE WHEN ${retry} THEN NULL ELSE clock_timestamp() END
 WHERE id=${l.id}::uuid AND fence=${l.fence} AND state='leased' AND lease_until>clock_timestamp()`;
  if (count !== 1) throw new Error('Execution lease lost');
  return state;
}
export async function reconcile(tx: Tx, kind?: Kind) {
  await tx.$executeRaw`UPDATE execution_job SET state=CASE WHEN fence=3 THEN 'exhausted' ELSE 'retry' END,
 lease_until=NULL,due=clock_timestamp(),finished_at=CASE WHEN fence=3 THEN clock_timestamp() END,
 verdict=CASE WHEN fence=3 THEN 'Internal Error' END
 WHERE state='leased' AND lease_until<=clock_timestamp() AND (${kind ?? null}::text IS NULL OR kind=${kind ?? null})`;
  return tx.$queryRaw<
    Ticket[]
  >`SELECT id,kind FROM execution_job WHERE state IN ('pending','retry') AND due<=clock_timestamp() AND (${kind ?? null}::text IS NULL OR kind=${kind ?? null}) ORDER BY due,id LIMIT 100`;
}
