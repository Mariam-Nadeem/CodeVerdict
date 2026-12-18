import { spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { expect, it } from 'vitest';

it('fails safely when the loopback port is occupied', async () => {
  const holder = createServer();
  holder.listen(0, '127.0.0.1');
  await once(holder, 'listening');
  try {
    const address = holder.address();
    if (!address || typeof address === 'string')
      throw new Error('Missing port');
    const result = spawnSync(process.execPath, ['src/server.ts'], {
      env: { ...process.env, PORT: String(address.port) },
      encoding: 'utf8',
      timeout: 5000,
    });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr.trim()).toBe('CodeVerdict failed to start.');
  } finally {
    holder.close();
    await once(holder, 'close');
  }
});

it('exits without disclosing invalid database configuration', () => {
  const result = spawnSync(process.execPath, ['src/server.ts'], {
    env: { ...process.env, DATABASE_URL: 'private-marker' },
    encoding: 'utf8',
    timeout: 5000,
  });
  expect(result.error).toBeUndefined();
  expect(result.status).toBe(1);
  expect(result.stdout).toBe('');
  expect(result.stderr.trim()).toBe('CodeVerdict failed to start.');
});
