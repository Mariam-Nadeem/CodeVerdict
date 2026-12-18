import { compare, type Comparison } from '../problems/content.ts';

export type Language = 'python' | 'cpp' | 'javascript';
type Budget = { timeMs: number; memoryMiB: number };
export function limits(problem: Budget, ceiling: Budget) {
  for (const key of ['timeMs', 'memoryMiB'] as const) {
    const hard = key === 'timeMs' ? 60000 : 4096;
    if (
      !Number.isSafeInteger(problem[key]) ||
      problem[key] < 1 ||
      !Number.isSafeInteger(ceiling[key]) ||
      problem[key] > ceiling[key] ||
      ceiling[key] > hard
    )
      throw new RangeError('Unsafe execution budget');
  }
  return Object.freeze({
    wallMs: problem.timeMs,
    cpuMs: problem.timeMs,
    memoryMiB: problem.memoryMiB,
    pids: 32,
    outputBytes: 1048576,
    tmpMiB: 16,
    compile: Object.freeze({
      wallMs: 15000,
      cpuMs: 10000,
      memoryMiB: 512,
      pids: 32,
      tmpMiB: 64,
      outputBytes: 1048576,
    }),
  });
}
export type Observation =
  | { reason: 'fault' | 'timeout' | 'oom' | 'output' | 'compile' | 'runtime' }
  | {
      reason: 'exit';
      exitCode: number;
      stdout: string;
      stderr: string;
      timeMs: number;
      memoryKiB: number;
    };
export interface Runner {
  execute(
    request: {
      language: Language;
      source: string;
      stdin: string;
      limits: ReturnType<typeof limits>;
    },
    signal: AbortSignal,
  ): Promise<Observation>;
}
const failures = {
  fault: 'Internal Error',
  timeout: 'Time Limit Exceeded',
  oom: 'Memory Limit Exceeded',
  output: 'Output Limit Exceeded',
  compile: 'Compilation Error',
  runtime: 'Runtime Error',
} as const;
export type Verdict =
  (typeof failures)[keyof typeof failures] | 'Accepted' | 'Wrong Answer';
export function judge(
  o: Observation,
  expected: string,
  comparison: Comparison,
): Verdict {
  if (o.reason !== 'exit')
    return Object.hasOwn(failures, o.reason)
      ? failures[o.reason]
      : 'Internal Error';
  if (
    ![o.exitCode, o.memoryKiB, o.timeMs].every(
      (v) => Number.isSafeInteger(v) && v >= 0,
    ) ||
    o.exitCode > 255 ||
    typeof o.stdout !== 'string' ||
    typeof o.stderr !== 'string'
  )
    return 'Internal Error';
  if (o.exitCode !== 0) return 'Runtime Error';
  return compare(expected, o.stdout, comparison) ? 'Accepted' : 'Wrong Answer';
}
export type CheckCase = {
  id: string;
  visibility: 'public' | 'hidden';
  input: string;
  expected: string;
};
export interface ReferenceCheck {
  version: string;
  language: Language;
  source: string;
  cases: readonly CheckCase[];
  comparison: Comparison;
  limits: ReturnType<typeof limits>;
}
export async function verifyReference(
  runner: Runner,
  check: ReferenceCheck,
  signal: AbortSignal,
) {
  if (
    !check.cases.length ||
    new Set(check.cases.map((c) => c.id)).size !== check.cases.length
  )
    throw new Error('Invalid verification set');
  const results = [];
  for (const c of check.cases) {
    signal.throwIfAborted();
    const observation = await runner.execute(
      {
        language: check.language,
        source: check.source,
        stdin: c.input,
        limits: check.limits,
      },
      signal,
    );
    const verdict = judge(observation, c.expected, check.comparison);
    results.push({ id: c.id, verdict });
    if (verdict === 'Internal Error') break;
  }
  signal.throwIfAborted();
  return {
    version: check.version,
    results,
    passed:
      results.length === check.cases.length &&
      results.every((r) => r.verdict === 'Accepted'),
  };
}
const allowed = new Set<string>([
  'Accepted',
  'Wrong Answer',
  ...Object.values(failures),
]);
export function studentSummary(
  rows: readonly {
    visibility: CheckCase['visibility'];
    verdict: Verdict | null;
  }[],
) {
  if (
    !rows.length ||
    !rows[0]?.verdict ||
    rows.some(
      (r) =>
        r.verdict === 'Internal Error' ||
        (r.verdict !== null && !allowed.has(r.verdict)),
    )
  )
    return { verdict: 'Internal Error' as const };
  const failure = rows.find((r) => r.verdict && r.verdict !== 'Accepted');
  if (!failure && rows.some((r) => !r.verdict))
    return { verdict: 'Internal Error' as const };
  return {
    verdict: failure?.verdict ?? 'Accepted',
    total: rows.length,
    passed: rows.filter((r) => r.verdict === 'Accepted').length,
    skipped: rows.filter((r) => !r.verdict).length,
    hiddenFailures: rows.flatMap((r) =>
      r.visibility === 'hidden' && r.verdict && r.verdict !== 'Accepted'
        ? [{ failed: true, verdict: r.verdict }]
        : [],
    ),
  };
}
