import { argon2, randomBytes, timingSafeEqual, createHash } from 'node:crypto';

export const opaque = () => randomBytes(32).toString('base64url');
export const digest = (value: string) =>
  createHash('sha256').update(value).digest();
export const validEmail = (value: string) =>
  value.length <= 254 &&
  /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(
    value,
  );
export const validPassword = (value: string) =>
  value.length >= 15 &&
  value.length <= 128 &&
  !!value.trim() &&
  !value.includes('\0');
const prefix = '$argon2id$v=19$m=65536,t=3,p=1$';
const encode = (bytes: Buffer) => bytes.toString('base64').replace(/=+$/, '');
export async function hashPassword(message: string, nonce = randomBytes(16)) {
  const key = await new Promise<Buffer>((resolve, reject) =>
    argon2(
      'argon2id',
      {
        message,
        nonce,
        memory: 65536,
        passes: 3,
        parallelism: 1,
        tagLength: 32,
      },
      (error, result) => (error ? reject(error) : resolve(result)),
    ),
  );
  return prefix + encode(nonce) + '$' + encode(key);
}
export async function matches(message: string, stored: string | null) {
  const salt = stored?.startsWith(prefix)
    ? stored.slice(prefix.length).split('$')[0]
    : undefined;
  const computed = await hashPassword(
    message,
    salt?.length === 22 ? Buffer.from(salt, 'base64') : undefined,
  );
  return (
    !!stored &&
    Buffer.byteLength(stored) === computed.length &&
    timingSafeEqual(Buffer.from(stored), Buffer.from(computed))
  );
}
