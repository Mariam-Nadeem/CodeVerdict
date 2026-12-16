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
    expect(Object.keys(t.references).sort()).toEqual([
      'cpp',
      'javascript',
      'python',
    ]);
    expect(new Set(t.candidates.map((c) => c.input)).size).toBe(8);
    expect(t.draft.reference?.language).toBe('python');
  }
});

import { randomBytes } from 'node:crypto';
import { demoSecrets } from '../src/db/persist.ts';
it('rejects reused infrastructure keys as demo passwords or join codes', () => {
  const secret = () => randomBytes(32).toString('hex');
  const env: NodeJS.ProcessEnv = {
    CASE_KEY: secret(),
    MAIL_KEY: secret(),
    AUTH_MAC_KEY: secret(),
    DEMO_CODE: secret(),
    DEMO_OPENS: '2030-01-01',
    DEMO_CLOSES: '2030-01-02',
  };
  for (let i = 1; i <= 12; i++)
    env[i <= 2 ? 'DEMO_TEACHER_' + i : 'DEMO_STUDENT_' + (i - 2)] = secret();
  expect(demoSecrets(env).passwords).toHaveLength(12);
  for (const key of ['CASE_KEY', 'MAIL_KEY', 'AUTH_MAC_KEY']) {
    expect(() => demoSecrets({ ...env, DEMO_CODE: env[key] })).toThrow();
    expect(() => demoSecrets({ ...env, DEMO_TEACHER_2: env[key] })).toThrow();
  }
});
