import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
export function seal(key: Buffer, context: string, data: unknown) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key, iv);
  c.setAAD(Buffer.from(context));
  return Buffer.concat([
    iv,
    c.update(JSON.stringify(data), 'utf8'),
    c.final(),
    c.getAuthTag(),
  ]);
}
export function open<T>(key: Buffer, context: string, data: Uint8Array): T {
  const d = createDecipheriv('aes-256-gcm', key, data.subarray(0, 12));
  d.setAAD(Buffer.from(context));
  d.setAuthTag(data.subarray(-16));
  return JSON.parse(
    Buffer.concat([d.update(data.subarray(12, -16)), d.final()]).toString(
      'utf8',
    ),
  );
}
export function readKey(value?: string) {
  if (!value) return;
  if (!/^[a-f0-9]{64}$/i.test(value) || new Set(value).size < 10)
    throw new Error('Invalid encryption configuration');
  return Buffer.from(value, 'hex');
}
