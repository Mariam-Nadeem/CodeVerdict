import { it, expect, vi } from 'vitest';
import type { PrismaClient } from '../src/generated/prisma/client.ts';
import { pool } from '../src/execution/pool.ts';
const api = vi.hoisted(() => ({
  add: vi.fn(),
  close: vi.fn(),
  processor: vi.fn(),
}));
vi.mock('bullmq', () => ({
  Queue: class {
    on = vi.fn();
    add = api.add;
    close = api.close;
  },
  Worker: class {
    on = vi.fn();
    close = api.close;
    constructor(name: string, fn: typeof api.processor) {
      api.processor = fn;
    }
  },
}));
it('reconciles after transport failure, dispatches IDs only and stops polling on shutdown', async () => {
  vi.useFakeTimers();
  try {
    const id = crypto.randomUUID(),
      process = vi.fn(),
      fault = vi.fn();
    const db = {
      $executeRaw: vi.fn(),
      $queryRaw: vi.fn().mockResolvedValue([{ id, kind: 'reference' }]),
    } as unknown as PrismaClient;
    api.add.mockRejectedValueOnce(new Error());
    expect(() => pool(db, 'reference', 0, process, fault)).toThrow();
    const stop = pool(db, 'reference', 2, process, fault);
    await vi.advanceTimersByTimeAsync(2100);
    expect(fault).toHaveBeenCalledTimes(1);
    expect(api.add).toHaveBeenCalledTimes(2);
    expect(api.add).toHaveBeenCalledWith(
      'execute',
      { id },
      expect.objectContaining({ jobId: id }),
    );
    await expect(
      api.processor({ id, name: 'execute', data: { id, source: 'private' } }),
    ).rejects.toThrow();
    await api.processor({ id, name: 'execute', data: { id } });
    expect(process).toHaveBeenCalledTimes(1);
    await stop();
    expect(process.mock.calls[0]![1].aborted).toBe(true);
    expect(api.close).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.add).toHaveBeenCalledTimes(2);
  } finally {
    vi.useRealTimers();
  }
});
