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
