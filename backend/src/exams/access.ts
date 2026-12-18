import { check } from '../staff.ts';
import { lock, now, type Tx } from '../auth/store.ts';
import { policy } from '../admin/settings.ts';
export function timer(
  opens: Date,
  closes: Date,
  duration: number,
  stamp: Date,
  started?: Date | null,
) {
  check(stamp >= opens && stamp < closes, 'OUTSIDE_WINDOW', 409);
  const start = started ?? stamp;
  const deadline = new Date(Math.min(+closes, +start + duration * 1000));
  check(start >= opens && start <= stamp && stamp < deadline, 'EXPIRED', 409);
  return { started: start, deadline };
}
export function eligible(mode: string, assigned: boolean, joined: boolean) {
  return (
    ((mode === 'both' || mode === 'assigned') && assigned) ||
    ((mode === 'both' || mode === 'code') && joined)
  );
}
export async function access(
  tx: Tx,
  student: string,
  exam_id: string,
  start = false,
) {
  const user = await lock(tx, student);
  check(
    user.role === 'Student' &&
      user.state === 'active' &&
      user.verified_at &&
      !user.revoked_at,
    'FORBIDDEN',
    403,
  );
  const test = await tx.exam.findFirst({
    where: { id: exam_id, published_at: { not: null } },
    include: {
      assignments: {
        where: { student, withdrawn: null },
        select: { id: true },
      },
      members: { where: { student } },
      languages: { include: { language: true } },
      problems: { orderBy: { position: 'asc' } },
    },
  });
  const member = test?.members[0];
  check(
    test &&
      eligible(test.join_mode, !!test.assignments.length, !!member?.joined),
    'NOT_FOUND',
    404,
  );
  const enabled = (await policy(tx)).enabledLanguages;
  const languages = test.languages.filter((l) =>
    enabled.includes(l.language.code),
  );
  const serverNow = await now(tx);
  const clock = timer(
    test.opens,
    test.closes,
    test.duration_s,
    serverNow,
    member?.started,
  );
  if (!member?.started) {
    check(start, 'START_REQUIRED', 409);
    await tx.participation.upsert({
      where: { exam_id_student: { exam_id, student } },
      create: { exam_id, student, ...clock },
      update: clock,
    });
  } else
    check(
      member.deadline && +member.deadline === +clock.deadline,
      'INVALID_CLOCK',
      409,
    );
  return {
    test,
    languages,
    serverNow,
    startedAt: clock.started,
    deadline: clock.deadline,
  };
}
export function capacity(states: string[], cap: number) {
  check(
    !states.some((s) => s !== 'succeeded' && s !== 'exhausted'),
    'IN_PROGRESS',
    409,
  );
  check(
    states.filter((s) => s === 'succeeded').length < cap,
    'LIMIT_REACHED',
    409,
  );
}
