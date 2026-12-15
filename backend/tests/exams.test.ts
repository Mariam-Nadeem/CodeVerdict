import { expect, it } from 'vitest';
import { config } from '../src/exams/config.ts';
import { render } from '../src/mail/outbox.ts';
const pin = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const draft = {
  title: 'Midterm',
  opensAt: '2027-02-01T12:00:00.123Z',
  closesAt: '2027-02-01T14:00:00Z',
  durationSeconds: 900,
  joinMode: 'assigned',
  scoring: 'allOrNothing',
  selection: 'last',
  wrongPenalty: 0.25,
  standingsEnabled: true,
  allowAiFeedback: false,
  allowedLanguages: ['cpp', 'javascript'],
  problemVersionIds: [pin],
  submissionCaps: { [pin]: 2 },
  assignedStudentIds: [],
};
it('preserves ordered caps and exact UTC milliseconds', () => {
  const c = config(draft);
  expect(c.problems).toEqual([{ pin, position: 1, cap: 2 }]);
  expect(c.data.opens.toISOString()).toBe(draft.opensAt);
});
it.each([
  { submissionCaps: {} },
  { submissionCaps: { [pin]: 0 } },
  { problemVersionIds: [pin, pin] },
  { allowedLanguages: ['cpp', 'cpp'] },
  { joinMode: 'both' },
  { accessCode: 'abc123' },
  { wrongPenalty: -1 },
  { opensAt: '2027-02-01T12:00:00' },
])('rejects inconsistent test settings %#', (patch) => {
  expect(() => config({ ...draft, ...patch })).toThrow();
});
it('limits assignment mail to title, window and link', () => {
  const { opens, closes } = config(draft).data;
  const test = {
    id: pin,
    opens,
    closes,
    title: draft.title,
    accessCode: 'private',
  };
  const m = render(
    { purpose: 'assignment', assignment: pin, email: 'student@example.test' },
    'https://example.test',
    test,
  );
  expect(m.text).toBe(
    [
      'Midterm',
      draft.opensAt,
      closes.toISOString(),
      'https://example.test/tests/' + pin,
    ].join('\n'),
  );
});
