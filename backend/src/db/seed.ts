import type { PrismaClient } from '../generated/prisma/client.ts';
import { hashPassword, validEmail, validPassword } from '../auth/security.ts';
import { audit } from '../auth/store.ts';
export function credentials(env: NodeJS.ProcessEnv) {
  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = env.ADMIN_PASSWORD;
  if (
    !email ||
    !validEmail(email) ||
    !password ||
    !validPassword(password) ||
    password.length < 20 ||
    new Set(password).size < 10 ||
    password.toLowerCase().includes(email) ||
    /password|changeme|placeholder|codeverdict|123456|qwerty/i.test(password)
  )
    throw new Error('Invalid seed credentials');
  return { email, password };
}
export async function seed(db: PrismaClient, env: NodeJS.ProcessEnv) {
  const { email, password } = credentials(env);
  const password_hash = await hashPassword(password);
  await db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(1129727044,3)`;
    let admin = await tx.identity.findUnique({
      where: { email_key: email },
      include: { owner: true },
    });
    if (!admin) {
      if (await tx.account.count({ where: { role: 'Admin' } }))
        throw new Error('Administrator already configured');
      admin = await tx.identity.create({
        data: {
          email,
          email_key: email,
          password_hash,
          owner: {
            create: { role: 'Admin', state: 'active', verified_at: new Date() },
          },
        },
        include: { owner: true },
      });
      await audit(tx, 'seed', admin.user);
    }
    if (
      admin.owner.role !== 'Admin' ||
      admin.owner.state !== 'active' ||
      admin.owner.revoked_at
    )
      throw new Error('Administrator conflict');
    await tx.language.createMany({
      data: [
        { code: 'python', label: 'Python' },
        { code: 'cpp', label: 'C++' },
        { code: 'javascript', label: 'JavaScript' },
      ],
      skipDuplicates: true,
    });
    await tx.settings.createMany({
      data: [
        {
          rev: 1,
          editor: admin.user,
          max_time_ms: 2000,
          max_memory_mib: 256,
          ai_enabled: false,
          email_options: {},
          runs_per_min: 5,
          pool_limits: { execution: 1, ai: 1 },
        },
      ],
      skipDuplicates: true,
    });
  });
}
