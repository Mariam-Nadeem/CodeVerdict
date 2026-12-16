import { it, expect } from 'vitest';
import { demoPlan } from '../src/db/demo.ts';
it('plans ten private draft sets without inventing hidden expectations or sample verdicts', () => {
  const plan = demoPlan({
    version: 1,
    enabledLanguages: ['cpp', 'python', 'javascript'],
    maxTimeMs: 2000,
    maxMemoryMiB: 256,
    aiEnabled: false,
    emailOptions: {},
  });
  expect(plan.teachers).toHaveLength(2);
  expect(plan.students).toHaveLength(10);
  expect(new Set(plan.tasks.map((t) => t.draft.body.title)).size).toBe(10);
  for (const t of plan.tasks) {
    expect(t.draft.cases).toHaveLength(2);
    expect(t.candidates).toHaveLength(8);
    expect(t.candidates.every((c) => !('expected' in c))).toBe(true);
    expect(Object.keys(t.draft.body.starters)).toHaveLength(3);
    expect(t.draft.reference?.language).toBe('python');
  }
});
