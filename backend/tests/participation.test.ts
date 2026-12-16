import { it, expect } from 'vitest';
import { eligible, capacity, timer } from '../src/exams/access.ts';
import { selectGrade, points } from '../src/exams/scoring.ts';
import { render } from '../src/mail/outbox.ts';
it('checks eligibility by mode', () => {
  expect(eligible('both', true, false)).toBe(true);
  expect(eligible('both', false, true)).toBe(true);
  expect(eligible('assigned', false, true)).toBe(false);
  expect(eligible('code', true, false)).toBe(false);
  expect(eligible('unknown', true, true)).toBe(false);
});
it('retains first start, excludes deadline and clamps to closing', () => {
  const start = new Date(500),
    end = new Date(5000);
  expect(timer(start, end, 1, new Date(1499), start).deadline).toEqual(
    new Date(1500),
  );
  expect(timer(start, end, 20, start).deadline).toEqual(end);
  for (const t of [499, 1500, 5000])
    expect(() => timer(start, end, 1, new Date(t), start)).toThrow();
});
it('blocks concurrent work and caps, excludes platform failures', () => {
  capacity(['exhausted'], 1);
  for (const state of ['pending', 'retry', 'leased', 'succeeded'])
    expect(() => capacity([state], 1)).toThrow();
});
it('weights eligible cases, handles unavailable AI, refuses faults', () => {
  const cases = [
    { visibility: 'public', weight: 4, verdict: 'Wrong Answer' },
    { visibility: 'hidden', weight: 3, verdict: 'Accepted' },
    { visibility: 'hidden', weight: 1, verdict: 'Wrong Answer' },
  ] as const;
  expect(points([...cases], 'partial', false, 40, 20, 100)).toEqual({
    score: 32,
    execution: 30,
  });
  expect(points([...cases], 'partial', true, 40, 20, null).score).toBe(15);
  expect(points([...cases], 'allOrNothing', false, 40, 0, null).score).toBe(0);
  expect(
    points(cases.slice(0, 2), 'allOrNothing', false, 40, 0, null).score,
  ).toBe(40);
  expect(() =>
    points(
      [{ ...cases[0], verdict: 'Internal Error' }],
      'partial',
      true,
      100,
      0,
      null,
    ),
  ).toThrow();
});
it('selects attempts with penalties, preserves final override and safe email', () => {
  const a = { id: 'a', score: 6, override: null, wrong: true, feedback: '' };
  const rows = [a, { ...a, id: 'b', score: 7 }];
  expect(selectGrade(rows, 'best', 2)?.id).toBe('a');
  expect(selectGrade(rows, 'last', 2)?.score).toBe(5);
  expect(selectGrade([a, { ...a, override: 10 }], 'last', 2)?.score).toBe(10);
  expect(
    render(
      { purpose: 'results', exam: 'x', email: 'a@example.test' },
      'https://localhost',
    ).text,
  ).toBe('https://localhost/tests/x/results');
});
