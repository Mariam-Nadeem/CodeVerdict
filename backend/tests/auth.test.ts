import { it, expect } from 'vitest';
import { hashPassword, matches, opaque } from '../src/auth/security.ts';
import { credentials } from '../src/db/seed.ts';
it('salts Argon2id hashes and rejects incorrect credentials', async () => {
  const password = opaque();
  const hash = await hashPassword(password);
  expect(hash.startsWith('$argon2id$')).toBe(true);
  expect(hash !== (await hashPassword(password))).toBe(true);
  expect(await matches(password, hash)).toBe(true);
  expect(await matches(opaque(), hash)).toBe(false);
  expect(await matches(password, null)).toBe(false);
});
it('rejects absent and weak production bootstrap credentials', () => {
  for (const ADMIN_PASSWORD of [
    undefined,
    'x'.repeat(30),
    'ChangeMe1234567890abcdefghij',
  ]) {
    expect(() =>
      credentials({
        NODE_ENV: 'production',
        ADMIN_EMAIL: 'seed@example.test',
        ADMIN_PASSWORD,
      }),
    ).toThrow('Invalid seed credentials');
  }
});
