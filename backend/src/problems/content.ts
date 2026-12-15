import { check, fields, integer, str } from '../staff.ts';
import type { policy } from '../admin/settings.ts';
type Policy = Awaited<ReturnType<typeof policy>>;
export type Comparison =
  | { mode: 'exact' | 'tokens' | 'trimTrailing' }
  | { mode: 'float'; absTol: number; relTol: number };
function amount(v: unknown, max = 1e9) {
  check(typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max);
  return v;
}
function flag(v: unknown) {
  check(typeof v === 'boolean');
  return v;
}
function comparison(c: unknown): Comparison {
  fields(c, ['mode', 'absTol', 'relTol']);
  const mode = c.mode;
  if (mode === 'float') {
    const absTol = amount(c.absTol, 1),
      relTol = amount(c.relTol, 1);
    check(absTol + relTol > 0);
    return { mode, absTol, relTol };
  }
  check(
    Object.keys(c).length === 1 &&
      (mode === 'exact' || mode === 'tokens' || mode === 'trimTrailing'),
  );
  return { mode };
}
const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
export function compare(
  expected: string,
  actual: string,
  c: Comparison = { mode: 'trimTrailing' },
) {
  if (c.mode === 'exact') return expected === actual;
  if (c.mode === 'trimTrailing') {
    const trim = (s: string) =>
      s
        .split(/\r?\n/)
        .map((line) => line.trimEnd())
        .join('\n');
    return trim(expected) === trim(actual);
  }
  const a = expected.match(/\S+/g) ?? [],
    b = actual.match(/\S+/g) ?? [];
  return (
    a.length === b.length &&
    a.every((x, i) => {
      const y = b[i]!;
      if (c.mode !== 'float') return x === y;
      if (!numeric.test(x) || !numeric.test(y)) return false;
      const n = Number(x),
        m = Number(y);
      return (
        Number.isFinite(n) &&
        Number.isFinite(m) &&
        Math.abs(n - m) <= Math.max(c.absTol, c.relTol * Math.abs(n))
      );
    })
  );
}
export function content(value: unknown, p: Policy) {
  fields(value, [
    'title',
    'statementMarkdown',
    'inputFormat',
    'outputFormat',
    'constraints',
    'difficulty',
    'tags',
    'timeMs',
    'memoryMiB',
    'marks',
    'starters',
    'markingNotes',
    'comparison',
    'countPublic',
    'stopOnFailure',
    'executionPercent',
    'aiPercent',
  ]);
  const b = {
    tags: [] as unknown[],
    markingNotes: '',
    comparison: { mode: 'trimTrailing' },
    countPublic: false,
    stopOnFailure: false,
    executionPercent: 100,
    aiPercent: 0,
    ...value,
  } as Record<string, unknown>;
  const starters = b.starters;
  fields(starters, p.enabledLanguages);
  const sources = Object.fromEntries(
    p.enabledLanguages.map((l) => [l, str(starters[l], 32768)]),
  );
  const executionPercent = amount(b.executionPercent, 100),
    aiPercent = amount(b.aiPercent, 100);
  check(executionPercent + aiPercent === 100 && amount(b.marks) > 0);
  check(Array.isArray(b.tags) && b.tags.length <= 20);
  const tags = b.tags.map((t) => str(t, 40).trim());
  check(new Set(tags).size === tags.length);
  return {
    title: str(b.title),
    statementMarkdown: str(b.statementMarkdown, 65536),
    inputFormat: str(b.inputFormat, 8192),
    outputFormat: str(b.outputFormat, 8192),
    constraints: str(b.constraints, 8192),
    difficulty: str(b.difficulty, 32),
    tags,
    timeMs: integer(b.timeMs, p.maxTimeMs),
    memoryMiB: integer(b.memoryMiB, p.maxMemoryMiB),
    marks: amount(b.marks),
    starters: sources,
    markingNotes: str(b.markingNotes, 8192, true),
    comparison: comparison(b.comparison),
    countPublic: flag(b.countPublic),
    stopOnFailure: flag(b.stopOnFailure),
    executionPercent,
    aiPercent,
  };
}
export function testCase(v: unknown) {
  fields(v, ['visibility', 'input', 'expected', 'weight', 'edge', 'maxSize']);
  const { visibility, edge = false, maxSize = false } = v;
  check(visibility === 'public' || visibility === 'hidden');
  check(visibility === 'hidden' || (!edge && !maxSize));
  return {
    visibility: visibility as 'public' | 'hidden',
    input: str(v.input, 65536, true),
    expected: str(v.expected, 65536, true),
    weight: amount(v.weight),
    edge: flag(edge),
    maxSize: flag(maxSize),
  };
}
export type Case = ReturnType<typeof testCase>;
export type Draft = {
  body: ReturnType<typeof content>;
  cases: Case[];
  reference?: { source: string; language: string };
};
export function prerequisites(d: Draft, confirmed: unknown) {
  const hidden = d.cases.filter((c) => c.visibility === 'hidden');
  check(
    d.cases.length - hidden.length >= 2 && hidden.length >= 8,
    'CASE_MINIMUM',
    409,
  );
  check(
    confirmed === true &&
      hidden.some((c) => c.edge) &&
      hidden.some((c) => c.maxSize),
    'COVERAGE_REQUIRED',
    409,
  );
  check(
    d.cases.some(
      (c) => c.weight > 0 && (c.visibility === 'hidden' || d.body.countPublic),
    ),
    'NO_SCORING_CASES',
    409,
  );
  check(d.reference, 'REFERENCE_REQUIRED', 409);
  check(false, 'VERIFICATION_REQUIRED', 409);
}
