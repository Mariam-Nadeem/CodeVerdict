import { Redis } from 'ioredis';
import { healthProbe } from '../db/lifecycle.ts';
import { academic } from './gate.ts';

export const runnerKey = 'codeverdict:runner:status';
export function executionRedis() {
  return new Redis({
    host: process.env.DB_CONNECTION_MODE === 'compose' ? 'redis' : '127.0.0.1',
    lazyConnect: true,
    connectTimeout: 1000,
    commandTimeout: 1000,
    enableOfflineQueue: false,
    retryStrategy: () => null,
  }).on('error', () => {});
}

export function diagnostics(
  checkDatabase: () => Promise<void>,
  budget: number,
  ttl: number,
) {
  const enabled = academic();
  const probeDatabase = healthProbe(checkDatabase, budget, ttl);
  let signal: {
    checkedAt: string;
    readyWorkers: number;
    docker: boolean;
  } | null = null;
  const probeQueue = healthProbe(
    async () => {
      const redis = executionRedis();
      try {
        await redis.connect();
        const raw = await redis.get(runnerKey);
        signal = raw ? (JSON.parse(raw) as typeof signal) : null;
      } finally {
        redis.disconnect();
      }
    },
    2200,
    ttl,
  );
  return async () => {
    const [db, queue] = await Promise.all([
      probeDatabase(),
      enabled && probeQueue(),
    ]);
    const current = queue ? signal : null;
    const age = current ? Date.now() - Date.parse(current.checkedAt) : Infinity;
    const fresh = age >= 0 && age < 15000 ? current : null;
    return {
      database: db ? ('up' as const) : ('down' as const),
      queue: !enabled
        ? ('disabled' as const)
        : queue
          ? ('up' as const)
          : ('down' as const),
      runner: !enabled
        ? ('disabled' as const)
        : fresh?.docker
          ? ('up' as const)
          : ('down' as const),
      workers: enabled
        ? { expected: 4, ready: fresh?.readyWorkers ?? 0 }
        : null,
      checkedAt: fresh?.checkedAt ?? null,
    };
  };
}

export type Diagnostics = ReturnType<typeof diagnostics>;
