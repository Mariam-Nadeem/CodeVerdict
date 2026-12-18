import { setTimeout as delay } from 'node:timers/promises';

function transient(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const { code, meta } = error as {
    code?: string;
    meta?: {
      driverAdapterError?: { cause?: { kind?: string; originalCode?: string } };
    };
  };
  if (code === 'P2010') {
    const cause = meta?.driverAdapterError?.cause;
    return (
      cause?.kind === 'DatabaseNotReachable' ||
      cause?.kind === 'ConnectionClosed' ||
      cause?.originalCode === '57P03'
    );
  }
  return [
    'ECONNREFUSED',
    'ECONNRESET',
    'ETIMEDOUT',
    'EAI_AGAIN',
    '57P03',
    'P1001',
    'P1002',
    'P1017',
  ].includes(code ?? '');
}

export async function startup(
  check: () => Promise<void>,
  windowMs: number,
  signal: AbortSignal,
) {
  const end = performance.now() + windowMs;
  const timeout = AbortSignal.timeout(windowMs);
  const stop = AbortSignal.any([signal, timeout]);
  const failure = new Error('Database startup failed.');
  let backoff = 100;
  while (!stop.aborted && performance.now() < end) {
    let abort: () => void = () => {};
    try {
      const cancelled = new Promise<never>((_, reject) => {
        abort = () => reject(failure);
        stop.addEventListener('abort', abort, { once: true });
      });
      await Promise.race([check(), cancelled]);
      if (!stop.aborted && performance.now() < end) return;
      throw failure;
    } catch (error) {
      if (!transient(error) || performance.now() + backoff >= end)
        throw failure;
      await delay(backoff, undefined, { signal: stop }).catch(() => {});
      backoff = Math.min(1000, backoff * 2);
    } finally {
      stop.removeEventListener('abort', abort);
    }
  }
  throw failure;
}

// A timeout does not cancel a driver call. Keep one outstanding check until
// it settles, even if callers have already received an unavailable result.
export function healthProbe(
  check: () => Promise<void>,
  budget: number,
  ttl: number,
) {
  let running: Promise<boolean> | undefined;
  let validUntil = 0;
  let cached = false;
  return () => {
    if (running) return running;
    if (performance.now() < validUntil) return Promise.resolve(cached);
    let timer: NodeJS.Timeout;
    const work = Promise.resolve()
      .then(check)
      .then(
        () => true,
        () => false,
      );
    const deadline = new Promise<boolean>((resolve) => {
      timer = setTimeout(() => resolve(false), budget);
    });
    running = Promise.race([work, deadline]).then((ok) => {
      cached = ok;
      validUntil = performance.now() + ttl;
      return ok;
    });
    void work.then(() => {
      clearTimeout(timer);
      running = undefined;
    });
    return running;
  };
}
