import { describe, expect, it, vi } from 'vitest';
import { academic } from '../src/execution/gate.ts';
import { academicMock } from '../src/ai/academic.ts';
import { configured } from '../src/ai/work.ts';
import { assess, suggest } from '../src/ai/judge.ts';
import { deriveExpected } from '../src/execution/generate.ts';
import {
  limits,
  type ReferenceCheck,
  type Runner,
} from '../src/execution/judge.ts';

describe('controlled academic execution', () => {
  it('requires disposable test mode and explicit activation', () => {
    try {
      vi.stubEnv('ACADEMIC_EXECUTION', 'synthetic-only');
      vi.stubEnv('CV_DISPOSABLE', 'yes');
      vi.stubEnv('NODE_ENV', 'development');
      expect(academic()).toBe(false);
      vi.stubEnv('NODE_ENV', 'test');
      expect(academic()).toBe(true);
      vi.stubEnv('CV_DISPOSABLE', 'no');
      expect(academic()).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it('labels the local double, checks flags and withholds hidden details', async () => {
    const env = { AI_MOCK: 'pairs', CV_DISPOSABLE: 'yes', NODE_ENV: 'test' };
    expect(configured(env)).toBe(academicMock);
    expect(configured({ ...env, NODE_ENV: 'production' })).toBeUndefined();
    const audit = vi.fn();
    const provider = {
      ...academicMock,
      complete: vi.fn(academicMock.complete),
    };
    const config = { provider, enabled: true, audit };
    const result = await assess(
      config,
      {
        statement: 'Add a and b',
        constraints: 'two integers',
        notes: '',
        language: 'python',
        source: 'print(0)',
        cases: [{ visibility: 'hidden', verdict: 'Wrong Answer' }],
      },
      20,
      25,
    );
    expect(result).toMatchObject({
      state: 'assessed',
      review: true,
      score: 20,
    });
    expect(provider.complete.mock.calls[0]![0].data).not.toContain('hidden');
    const proposed = await suggest(
      config,
      'Add a and b',
      'print(sum(map(int,input().split())))',
    );
    expect(proposed).toHaveLength(2);
    expect(audit).toHaveBeenCalledTimes(2);
  });
  it('derives expected data only from a successful reference and sends one input', async () => {
    const b = { timeMs: 1000, memoryMiB: 128 };
    const ref: ReferenceCheck = {
      language: 'python',
      version: 'v',
      source: 'print(42)',
      comparison: { mode: 'exact' },
      cases: [
        {
          id: '1',
          visibility: 'hidden',
          input: 'protected',
          expected: 'secret',
        },
      ],
      limits: limits(b, b),
    };
    const execute = vi
      .fn<Runner['execute']>()
      .mockResolvedValueOnce({
        reason: 'exit',
        exitCode: 0,
        stdout: '42\n',
        stderr: '',
        timeMs: 1,
        memoryKiB: 1,
      })
      .mockResolvedValueOnce({ reason: 'runtime' });
    const signal = new AbortController().signal;
    expect(await deriveExpected({ execute }, ref, 'new', signal)).toBe('42\n');
    expect(execute.mock.calls[0]?.[0]).toEqual({
      language: 'python',
      source: ref.source,
      limits: ref.limits,
      stdin: 'new',
    });
    await expect(
      deriveExpected({ execute }, ref, 'failed', signal),
    ).rejects.toThrow('REFERENCE_FAILED');
  });
});
