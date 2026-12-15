import { check, fields, str, id, integer } from '../staff.ts';
import { validPassword } from '../auth/security.ts';
export const editable = [
  'title',
  'opensAt',
  'closesAt',
  'durationSeconds',
  'joinMode',
  'scoring',
  'selection',
  'wrongPenalty',
  'standingsEnabled',
  'allowAiFeedback',
  'accessCode',
  'password',
  'problemVersionIds',
  'allowedLanguages',
  'submissionCaps',
  'assignedStudentIds',
];
function instant(v: unknown) {
  const s = str(v, 24);
  check(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{3})?Z$/.test(s));
  const d = new Date(s);
  check(
    Number.isFinite(+d) &&
      d.toISOString() ===
        s.replace(/(\d\d)Z$/, (part) =>
          s.includes('.') ? part : part.slice(0, 2) + '.000Z',
        ) &&
      d.getUTCFullYear() > 0,
  );
  return d;
}
export function ids(v: unknown, max = 100) {
  check(Array.isArray(v) && v.length <= max && new Set(v).size === v.length);
  return v.map(id);
}
export function config(b: Record<string, unknown>) {
  const opens = instant(b.opensAt),
    closes = instant(b.closesAt);
  check(opens < closes);
  const join_mode = str(b.joinMode),
    scoring = str(b.scoring),
    selection = str(b.selection);
  check(
    ['assigned', 'code', 'both'].includes(join_mode) &&
      ['partial', 'allOrNothing'].includes(scoring) &&
      ['best', 'last'].includes(selection),
  );
  const wrong_penalty = b.wrongPenalty === undefined ? null : b.wrongPenalty;
  check(
    wrong_penalty === null ||
      (typeof wrong_penalty === 'number' &&
        /^\d{1,12}(\.\d{1,6})?$/.test(String(wrong_penalty))),
  );
  check(
    typeof b.standingsEnabled === 'boolean' &&
      typeof b.allowAiFeedback === 'boolean',
  );
  const languages = b.allowedLanguages;
  check(
    Array.isArray(languages) &&
      languages.length &&
      languages.length <= 3 &&
      new Set(languages).size === languages.length &&
      languages.every((l) => ['cpp', 'python', 'javascript'].includes(l)),
  );
  const pins = ids(b.problemVersionIds),
    caps = b.submissionCaps;
  fields(caps, pins);
  const problems = pins.map((pin, i) => ({
    pin,
    position: i + 1,
    cap: integer(caps[pin]),
  }));
  const students = ids(b.assignedStudentIds, 500);
  check(join_mode !== 'code' || !students.length);
  const code =
    b.accessCode === undefined || b.accessCode === null
      ? null
      : str(b.accessCode, 64);
  check(
    join_mode === 'assigned'
      ? code === null
      : code && /^[a-zA-Z0-9_-]{6,64}$/.test(code),
  );
  if (b.password != null) check(code && validPassword(str(b.password, 128)));
  return {
    data: {
      title: str(b.title),
      opens,
      closes,
      duration_s: integer(b.durationSeconds),
      join_mode,
      scoring,
      selection,
      wrong_penalty,
      standings_enabled: b.standingsEnabled,
      allow_ai_feedback: b.allowAiFeedback,
    },
    languages: languages as string[],
    problems,
    students,
    code,
  };
}
