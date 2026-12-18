import { randomUUID } from 'node:crypto';
import type { Tx } from '../auth/store.ts';
import { digest } from '../auth/security.ts';
import { check, event } from '../staff.ts';
import { seal, open } from '../seal.ts';
import type { Draft, Comparison, Case } from './content.ts';
export async function load(tx: Tx, key: Buffer, bank: string, number: number) {
  const v = await tx.problem_version.findUniqueOrThrow({
    where: { bank_number: { bank, number } },
    include: {
      cases: {
        orderBy: { ordinal: 'asc' },
        include: { hidden: true, example: true },
      },
      starters: { include: { language: true } },
      reference: { include: { language: true } },
      note: true,
      publication: true,
    },
  });
  const comparison: Comparison =
    v.comparison === 'float'
      ? { mode: 'float', absTol: v.abs_tol!, relTol: v.rel_tol! }
      : { mode: v.comparison as 'exact' | 'tokens' | 'trimTrailing' };
  const body = {
    title: v.title,
    statementMarkdown: v.statement_md,
    inputFormat: v.input_format,
    outputFormat: v.output_format,
    constraints: v.constraints_text,
    difficulty: v.difficulty,
    tags: v.tags,
    timeMs: v.time_ms,
    memoryMiB: v.memory_mib,
    marks: v.marks,
    starters: Object.fromEntries(
      v.starters.map((s) => [s.language.code, s.source]),
    ),
    markingNotes: v.note
      ? open<string>(key, v.id + 'notes', v.note.sealed_body)
      : '',
    comparison,
    countPublic: v.count_public,
    stopOnFailure: v.stop_on_failure,
    executionPercent: v.execution_pct,
    aiPercent: v.ai_pct,
  };
  const reference = v.reference
    ? {
        language: v.reference.language.code,
        source: open<string>(
          key,
          v.id + 'reference',
          v.reference.sealed_source,
        ),
      }
    : undefined;
  const cases: Case[] = v.cases.map((c) => {
    const pair =
      c.visibility === 'hidden'
        ? {
            input: open<string>(key, c.id + 'input', c.hidden!.sealed_input),
            expected: open<string>(
              key,
              c.id + 'expected',
              c.hidden!.sealed_expected,
            ),
          }
        : { input: c.example!.stdin, expected: c.example!.expected };
    return {
      ...pair,
      visibility: c.visibility as Case['visibility'],
      edge: c.edge,
      maxSize: c.max_size,
      weight: c.weight,
    };
  });
  const draft: Draft = { body, reference, cases };
  return {
    draft,
    versionId: v.id,
    ids: v.cases.map((c) => c.id),
    referenceId: v.reference?.id,
    published: !!v.publication,
  };
}
export async function snapshot(
  tx: Tx,
  key: Buffer,
  actor: string,
  bank: string,
  number: number,
  d: Draft,
) {
  const { body: b, cases, reference } = d;
  const bytes = JSON.stringify(d);
  check(
    cases.length <= 200 && Buffer.byteLength(bytes) <= 2097152,
    'TOO_LARGE',
    413,
  );
  const langs = await tx.language.findMany();
  const lang = (code: string) => langs.find((l) => l.code === code)!.id;
  const version = randomUUID();
  const c = b.comparison;
  await tx.problem_version.create({
    data: {
      id: version,
      bank,
      number,
      title: b.title,
      statement_md: b.statementMarkdown,
      input_format: b.inputFormat,
      output_format: b.outputFormat,
      constraints_text: b.constraints,
      difficulty: b.difficulty,
      tags: b.tags,
      time_ms: b.timeMs,
      memory_mib: b.memoryMiB,
      marks: b.marks,
      comparison: c.mode,
      abs_tol: c.mode === 'float' ? c.absTol : null,
      rel_tol: c.mode === 'float' ? c.relTol : null,
      count_public: b.countPublic,
      stop_on_failure: b.stopOnFailure,
      execution_pct: b.executionPercent,
      ai_pct: b.aiPercent,
      fingerprint: digest(bytes),
    },
  });
  await tx.starter.createMany({
    data: Object.entries(b.starters).map(([code, source]) => ({
      version,
      lang: lang(code),
      source,
    })),
  });
  if (b.markingNotes)
    await tx.marking_note.create({
      data: {
        version,
        sealed_body: seal(key, version + 'notes', b.markingNotes),
      },
    });
  const ref = reference
    ? await tx.reference_solution.create({
        data: {
          version,
          lang: lang(reference.language),
          sealed_source: seal(key, version + 'reference', reference.source),
        },
      })
    : undefined;
  const rows = cases.map((item, i) => ({
    ...item,
    id: randomUUID(),
    ordinal: i + 1,
  }));
  if (rows.length) {
    await tx.test_case.createMany({
      data: rows.map(({ id, ordinal, visibility, weight, edge, maxSize }) => ({
        id,
        version,
        ordinal,
        visibility,
        weight,
        edge,
        max_size: maxSize,
      })),
    });
    await tx.example_data.createMany({
      data: rows
        .filter((r) => r.visibility === 'public')
        .map((r) => ({ item: r.id, stdin: r.input, expected: r.expected })),
    });
    await tx.hidden_data.createMany({
      data: rows
        .filter((r) => r.visibility === 'hidden')
        .map((r) => ({
          item: r.id,
          sealed_input: seal(key, r.id + 'input', r.input),
          sealed_expected: seal(key, r.id + 'expected', r.expected),
          key_ref: 'v1',
        })),
    });
  }
  await event(tx, actor, 'draft_save', bank, 'problem');
  return {
    id: bank,
    status: 'draft',
    version: number,
    ids: rows.map((r) => r.id),
    referenceId: ref?.id,
  };
}
