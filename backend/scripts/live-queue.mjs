import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.ts';
import { pool } from '../src/execution/pool.ts';
import { processTicket } from '../src/execution/worker.ts';
import { enqueue, claim } from '../src/execution/jobs.ts';
import { judge, limits } from '../src/execution/judge.ts';
import { dockerRunner } from '../../runner/docker.ts';

const host = '127.0.0.1';
const db = new PrismaClient({
  adapter: new PrismaPg({
    host,
    port: Number(process.env.PROBE_DB),
    database: 'probe',
    user: 'postgres',
    password: process.env.PROBE_SECRET,
  }),
});
const budget = { timeMs: 2000, memoryMiB: 128 };
const version = randomUUID();
const programs = new Map();
let stop;
try {
  await db.$executeRaw`INSERT INTO problem_version VALUES (${version}::uuid)`;
  for (const [language, source] of [
    ['python', 'print(42)'],
    ['cpp', '#include<iostream>\nint main(){std::cout<<43<<"\\n";}'],
    ['python', ' '.repeat(65537)],
  ]) {
    const job = await enqueue(db, 'run', randomUUID(), version);
    programs.set(job.id, { language, source });
    if (language === 'cpp') {
      await claim(db, job);
      await db.$executeRaw`UPDATE execution_job SET lease_until=now()-interval '1 second' WHERE id=${job.id}::uuid`;
    }
  }
  stop = pool(
    db,
    'run',
    1,
    (data, signal) =>
      processTicket(db, 'run', data, signal, async (lease, abort) => {
        if (programs.get(lease.id).source === 'print(42)' && lease.fence === 1)
          return 'Internal Error';
        const observation = await dockerRunner.execute(
          {
            ...programs.get(lease.id),
            stdin: '',
            limits: limits(budget, budget),
          },
          abort,
        );
        return judge(observation, '42\n', { mode: 'exact' });
      }),
    () => console.warn('Queue fault'),
    { host, port: Number(process.env.PROBE_REDIS) },
  );
  for (let i = 0; i < 90; i++) {
    const rows =
      await db.$queryRaw`SELECT state,fence,verdict FROM execution_job WHERE finished_at IS NOT NULL ORDER BY verdict`;
    if (rows.length === 3) {
      console.table(rows);
      assert.deepEqual(
        rows.map((r) => [r.state, r.fence, r.verdict]),
        [
          ['succeeded', 2, 'Accepted'],
          ['exhausted', 3, 'Internal Error'],
          ['succeeded', 2, 'Wrong Answer'],
        ],
      );
      break;
    }
    await wait(1000);
    assert(i < 89, 'queue timeout');
  }
} finally {
  await stop?.();
  await db.$disconnect();
}
