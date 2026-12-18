import { expect, it } from 'vitest';
import { checkConnection, createDatabase } from '../src/db/client.ts';

it('queries the isolated test database and reconnects after disconnect', async () => {
  const db = createDatabase(true);
  try {
    await checkConnection(db, true);
    const rows = await db.$queryRaw<
      { isolated: boolean }[]
    >`SELECT current_database() = 'codeverdict_test' AS isolated`;
    expect(rows).toEqual([{ isolated: true }]);
    await db.$disconnect();
    await checkConnection(db, true);
  } catch {
    throw new Error('Isolated PostgreSQL connectivity check failed.');
  } finally {
    await db.$disconnect();
  }
});

it('rejects a runtime session presented as migration owner', async () => {
  const db = createDatabase(true);
  try {
    await expect(checkConnection(db, true, 'migration')).rejects.toThrow(
      'Database identity rejected.',
    );
  } finally {
    await db.$disconnect();
  }
});

import { healthProbe } from '../src/db/lifecycle.ts';
import { runtimeLimits } from '../src/config/database.ts';
it('bounds pool concurrency, cancels a long statement and recovers', async () => {
  const db = createDatabase(true);
  const config = runtimeLimits(process.env);
  try {
    await checkConnection(db, true);
    const rows = await Promise.all(
      Array.from(
        { length: 5 },
        () =>
          db.$queryRaw<
            { pid: number }[]
          >`SELECT pg_backend_pid() AS pid FROM pg_sleep(0.1)`,
      ),
    );
    expect(new Set(rows.flat().map((row) => row.pid)).size).toBeLessThanOrEqual(
      config.DB_POOL_MAX,
    );
    const settings = await db.$queryRaw<
      { ms: number }[]
    >`SELECT setting::int AS ms FROM pg_settings WHERE name='statement_timeout'`;
    expect(settings[0]?.ms).toBe(config.DB_STATEMENT_TIMEOUT_MS);
    const probe = healthProbe(
      async () => {
        await db.$queryRaw`SELECT 1 FROM pg_sleep(6)`;
      },
      config.DB_HEALTH_TIMEOUT_MS,
      config.DB_HEALTH_TTL_MS,
    );
    expect(await probe()).toBe(false);
    await expect(db.$queryRaw`SELECT 1 FROM pg_sleep(6)`).rejects.toMatchObject(
      { code: 'P2010' },
    );
    await checkConnection(db, true);
  } catch {
    throw new Error('Database recovery verification failed.');
  } finally {
    await db.$disconnect();
  }
});

import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';

it('starts with the verified runtime role and drains on SIGTERM', async () => {
  const holder = createServer();
  holder.listen(0, '127.0.0.1');
  await once(holder, 'listening');
  const addr = holder.address();
  holder.close();
  await once(holder, 'close');
  if (!addr || typeof addr === 'string') throw new Error('No port');
  const env: NodeJS.ProcessEnv = {
    PORT: String(addr.port),
    AUTH_MAC_KEY: 'x'.repeat(32),
    AUTH_ORIGIN: 'https://localhost',
  };
  for (const key of Object.keys(process.env)) {
    if (/^(NODE_ENV$|TEST_DATABASE_URL$|DB_|SHUTDOWN_TIMEOUT_MS$)/.test(key))
      env[key] = process.env[key];
  }
  const child = spawn(process.execPath, ['src/server.ts'], {
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 10000,
    killSignal: 'SIGKILL',
  });
  const exit = once(child, 'exit');
  let errors = false;
  child.stderr.on('data', () => {
    errors = true;
  });
  try {
    const ready = await Promise.race([
      exit.then(() => false),
      once(child.stdout, 'data').then(([data]) =>
        String(data).startsWith('CodeVerdict listening'),
      ),
    ]);
    expect(ready).toBe(true);
    child.kill('SIGTERM');
    expect(await exit).toEqual([0, null]);
    expect(errors).toBe(false);
  } finally {
    if (child.exitCode === null && !child.signalCode) child.kill('SIGKILL');
  }
});

it('keeps one unpublished demo, isolated encrypted bundle and ten assigned students', async () => {
  const db = createDatabase(true);
  try {
    const drafts = await db.exam.findMany({
      where: { title: 'Integer pairs' },
      include: { assignments: true, languages: true, problems: true },
    });
    expect(drafts).toHaveLength(1);
    expect(drafts[0]?.published_at).toBeNull();
    expect(drafts[0]?.assignments).toHaveLength(10);
    expect(drafts[0]?.languages).toHaveLength(3);
    expect(drafts[0]?.problems).toHaveLength(0);
    const owners = await db.account.findMany({
      where: {
        role: 'Teacher',
        identity: {
          email: { in: ['teacher1@example.test', 'teacher2@example.test'] },
        },
      },
      include: {
        problems: {
          include: { versions: { include: { cases: true, starters: true } } },
        },
      },
    });
    expect(owners).toHaveLength(2);
    for (const owner of owners) {
      expect(owner.problems).toHaveLength(5);
      for (const bank of owner.problems) {
        expect(bank.versions).toHaveLength(1);
        expect(bank.versions[0]?.cases).toHaveLength(2);
        expect(bank.versions[0]?.starters).toHaveLength(3);
      }
    }
    await expect(db.$queryRaw`SELECT * FROM demo_bundle`).rejects.toMatchObject(
      { meta: { driverAdapterError: { cause: { originalCode: '42501' } } } },
    );
  } finally {
    await db.$disconnect();
  }
});

import { runQuota } from '../src/exams/student.ts';
import { randomUUID } from 'node:crypto';
it('limits simultaneous run requests to the configured minute quota', async () => {
  const db = createDatabase(true);
  try {
    const key = randomUUID(),
      student = randomUUID();
    const limit = (
      await db.settings.findFirstOrThrow({ orderBy: { rev: 'desc' } })
    ).runs_per_min;
    const attempts = await Promise.allSettled(
      Array.from({ length: limit + 2 }, () => runQuota(db, key, student)),
    );
    expect(attempts.filter((r) => r.status === 'fulfilled')).toHaveLength(
      limit,
    );
    for (const r of attempts)
      if (r.status === 'rejected')
        expect(r.reason).toMatchObject({ status: 429 });
  } finally {
    await db.$disconnect();
  }
});

import { expireOne } from '../src/exams/admission.ts';
import { randomBytes } from 'node:crypto';
import { vi } from 'vitest';

it('permits the runtime expiry lock and recovers a PostgreSQL transaction after admission failure', async () => {
  const db = createDatabase(true);
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    await db.$transaction(async (tx) => {
      const key = randomBytes(32);
      expect(await expireOne(tx, key)).toBe(false);
      // Inject a missing target after the empty scan. No publication, cases or verdicts.
      const student = randomUUID();
      const failed = new Proxy(tx, {
        get(original, property) {
          if (property === '$queryRaw')
            return async (sql: TemplateStringsArray) => {
              if (sql[0]?.includes('FROM expiry'))
                return [
                  {
                    student,
                    exam_id: randomUUID(),
                    bank: randomUUID(),
                    active_lang: null,
                  },
                ];
              await tx.$executeRaw`SELECT 1/0`;
            };
          return Reflect.get(original, property);
        },
      });
      expect(await expireOne(failed, key)).toBe(true);
      expect(log).toHaveBeenCalledWith('Expiry admission deferred.');
      expect(await tx.$queryRaw`SELECT 1 AS recovered`).toEqual([
        { recovered: 1 },
      ]);
    });
  } finally {
    log.mockRestore();
    await db.$disconnect();
  }
});
