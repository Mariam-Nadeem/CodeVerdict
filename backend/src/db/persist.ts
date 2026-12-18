import { hkdfSync, createHmac } from 'node:crypto';
import { enqueue } from '../mail/outbox.ts';
import type { PrismaClient } from '../generated/prisma/client.ts';
import { credentials } from './seed.ts';
import { hashPassword } from '../auth/security.ts';
import { policy } from '../admin/settings.ts';
import { readKey, seal, open } from '../seal.ts';
import { snapshot } from '../problems/store.ts';
import { check } from '../staff.ts';
import { demoPlan } from './demo.ts';

export function demoSecrets(env: NodeJS.ProcessEnv) {
  const key = readKey(env.CASE_KEY),
    code = env.DEMO_CODE,
    opens = new Date(env.DEMO_OPENS ?? ''),
    closes = new Date(env.DEMO_CLOSES ?? '');
  check(
    key &&
      code &&
      /^[a-zA-Z0-9_-]{16,64}$/.test(code) &&
      +closes - +opens >= 1800000,
  );
  const passwords = Array.from(
    { length: 12 },
    (_, i) =>
      credentials({
        ADMIN_EMAIL: 'demo@example.test',
        ADMIN_PASSWORD:
          env[i < 2 ? 'DEMO_TEACHER_' + (i + 1) : 'DEMO_STUDENT_' + (i - 1)],
      }).password,
  );
  const mail = readKey(env.MAIL_KEY),
    auth = env.AUTH_MAC_KEY;
  check(mail && auth && auth.length >= 32);
  const secrets = [
    ...passwords,
    code,
    auth,
    key.toString('hex'),
    mail.toString('hex'),
  ];
  if (env.ADMIN_PASSWORD) secrets.push(env.ADMIN_PASSWORD);
  check(new Set(secrets.map((s) => s.toLowerCase())).size === secrets.length);
  return { key, code, opens, closes, passwords, mail, auth };
}
export async function persistDemo(db: PrismaClient, env: NodeJS.ProcessEnv) {
  const { key, code, opens, closes, passwords, mail, auth } = demoSecrets(env);
  const hashes: string[] = [];
  for (const password of passwords) hashes.push(await hashPassword(password));
  return db.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(1129727044,5)`;
      const [prior] = await tx.$queryRaw<
        { sealed: Uint8Array }[]
      >`SELECT sealed FROM demo_bundle WHERE id='pairs-v1'`;
      if (prior) {
        open(key, 'pairs-v1', prior.sealed);
        return false;
      }
      const plan = demoPlan(await policy(tx));
      check(plan.test.allowedLanguages.length === 3);
      const users = new Map<string, string>();
      for (const [i, { role, email }] of [
        ...plan.teachers,
        ...plan.students,
      ].entries()) {
        const row = await tx.identity.create({
          data: {
            email,
            email_key: email,
            password_hash: hashes[i]!,
            owner: {
              create: { role, state: 'active', verified_at: new Date() },
            },
          },
        });
        users.set(email, row.user);
      }
      const tasks = [];
      for (const { owner, draft, candidates, references } of plan.tasks) {
        const teacher = users.get(owner)!;
        const bank = await tx.problem.create({ data: { owner: teacher } });
        await snapshot(tx, key, teacher, bank.id, 1, draft);
        tasks.push({ bank: bank.id, version: 1, candidates, references });
      }
      const derive = (purpose: string) =>
        Buffer.from(hkdfSync('sha256', auth, 'CodeVerdict', purpose, 32));
      const owner = users.get(plan.test.owner)!;
      const { id: exam_id } = await tx.exam.create({
        data: {
          owner,
          title: plan.test.title,
          opens,
          closes,
          duration_s: plan.test.durationSeconds,
          join_mode: plan.test.joinMode,
          scoring: plan.test.scoring,
          selection: plan.test.selection,
          standings_enabled: false,
          allow_ai_feedback: false,
        },
      });
      await tx.access_code.create({
        data: {
          exam_id,
          lookup_mac: createHmac('sha256', derive('exam-code-lookup-v1'))
            .update(code)
            .digest(),
          sealed_code: seal(derive('exam-code-seal-v1'), exam_id, code),
        },
      });
      for (const language of await tx.language.findMany({
        where: { code: { in: plan.test.allowedLanguages } },
      }))
        await tx.exam_language.create({ data: { exam_id, lang: language.id } });
      for (const email of plan.test.assigned) {
        const student = users.get(email)!;
        const a = await tx.assignment.create({
          data: { student, teacher: owner, exam_id },
        });
        await enqueue(tx, mail, student, {
          purpose: 'assignment',
          email,
          assignment: a.id,
        });
      }
      const bundle = {
        exam_id,
        tasks,
        test: {
          ...plan.test,
          owner: users.get(plan.test.owner),
          assigned: plan.test.assigned.map((email) => users.get(email)),
          problems: tasks.slice(0, 5).map((t) => t.bank),
          code,
          opens,
          closes,
        },
        samples: plan.samples,
      };
      await tx.$executeRaw`INSERT INTO demo_bundle VALUES ('pairs-v1',${seal(key, 'pairs-v1', bundle)})`;
      return true;
    },
    { timeout: 30000 },
  );
}
