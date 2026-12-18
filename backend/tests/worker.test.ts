import { afterEach, expect, it, vi } from 'vitest';
import { processReference } from '../src/execution/worker.ts';
import { referenceCheck } from '../src/execution/reference.ts';
import { limits, type Runner } from '../src/execution/judge.ts';
vi.mock('../src/execution/reference.ts', () => ({ referenceCheck: vi.fn() }));
afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
});
const id = '00000000-0000-0000-0000-000000000001';
function fixture() {
  const db = {
    $queryRaw: vi.fn().mockResolvedValue([{ id, fence: 1 }]),
    $executeRaw: vi.fn().mockResolvedValue(1),
  };
  const budget = { timeMs: 1000, memoryMiB: 128 };
  vi.mocked(referenceCheck).mockResolvedValue({
    language: 'python',
    version: id,
    source: 'pass',
    comparison: { mode: 'exact' },
    cases: [{ id, input: 'secret', expected: 'private', visibility: 'hidden' }],
    limits: limits(budget, budget),
  });
  const execute = vi.fn<Runner['execute']>().mockResolvedValue({
    reason: 'exit',
    exitCode: 0,
    timeMs: 1,
    memoryKiB: 1,
    stdout: 'private',
    stderr: '',
  });
  return {
    db,
    execute,
    run: () =>
      processReference(
        db as unknown as Parameters<typeof processReference>[0],
        Buffer.alloc(32),
        { execute },
        { id },
        new AbortController().signal,
      ),
  };
}
it('ignores duplicate deliveries before loading secrets', async () => {
  const { db, run } = fixture();
  db.$queryRaw.mockResolvedValue([]);
  expect(await run()).toBe('ignored');
  expect(referenceCheck).not.toHaveBeenCalled();
});
it('stores only the fenced verdict', async () => {
  const { db, run } = fixture();
  expect(await run()).toBe('succeeded');
  expect(db.$executeRaw.mock.calls[0]).toContain('Accepted');
  expect(JSON.stringify(db.$executeRaw.mock.calls)).not.toMatch(
    /secret|private/,
  );
});
it('sanitizes runner exceptions and schedules retry', async () => {
  const { db, run, execute } = fixture();
  execute.mockRejectedValue(new Error('secret'));
  expect(await run()).toBe('retry');
  expect(JSON.stringify(db.$executeRaw.mock.calls)).not.toContain('secret');
});
it('aborts on failed renewal without finishing a stale job', async () => {
  vi.useFakeTimers();
  const { db, run, execute } = fixture();
  db.$executeRaw.mockResolvedValue(0);
  execute.mockImplementation(
    (_req, signal) =>
      new Promise((_resolve, reject) =>
        signal.addEventListener('abort', () => reject(new Error())),
      ),
  );
  const result = run();
  await vi.advanceTimersByTimeAsync(15000);
  expect(await result).toBe('lost');
  expect(db.$executeRaw).toHaveBeenCalledTimes(1);
});
