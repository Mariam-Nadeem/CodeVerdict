import { expect, it, vi } from 'vitest';
import { startup, healthProbe } from '../src/db/lifecycle.ts';
const signal = new AbortController().signal;
it('recovers after a transient Prisma connection failure', async () => {
  const check = vi
    .fn()
    .mockRejectedValueOnce({
      code: 'P2010',
      meta: { driverAdapterError: { cause: { kind: 'DatabaseNotReachable' } } },
    })
    .mockResolvedValue(undefined);
  await startup(check, 2000, signal);
  expect(check).toHaveBeenCalledTimes(2);
});
it.each(['P1000', '42501', '28P01', 'P2010', 'unknown'])(
  'fails closed without retry or disclosure for %s',
  async (code) => {
    const check = vi
      .fn()
      .mockRejectedValue({ code, message: 'private-marker' });
    await expect(startup(check, 2000, signal)).rejects.toThrow(
      /^Database startup failed\.$/,
    );
    expect(check).toHaveBeenCalledTimes(1);
  },
);
it('bounds a stalled start and accepts shutdown cancellation', async () => {
  const check = () => new Promise<void>(() => {});
  await expect(startup(check, 30, signal)).rejects.toThrow();
  const controller = new AbortController();
  const pending = startup(check, 2000, controller.signal);
  controller.abort();
  await expect(pending).rejects.toThrow();
});
it('coalesces slow probes and bounds their response', async () => {
  const check = vi.fn(() => new Promise<void>(() => {}));
  const probe = healthProbe(check, 25, 20);
  expect(await Promise.all([probe(), probe()])).toEqual([false, false]);
  expect(await probe()).toBe(false);
  expect(check).toHaveBeenCalledTimes(1);
});
it('expires cached failures and recovers', async () => {
  const check = vi
    .fn()
    .mockRejectedValueOnce(new Error('marker'))
    .mockResolvedValue(undefined);
  const probe = healthProbe(check, 100, 20);
  expect(await probe()).toBe(false);
  expect(await probe()).toBe(false);
  await new Promise((resolve) => setTimeout(resolve, 40));
  expect(await probe()).toBe(true);
  expect(check).toHaveBeenCalledTimes(2);
});
