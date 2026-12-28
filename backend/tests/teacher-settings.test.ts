import { randomBytes } from 'node:crypto';
import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { opaque } from '../src/auth/security.ts';
import type { PrismaClient } from '../src/generated/prisma/client.ts';

const origin = 'https://localhost';
const allowed = {
  enabledLanguages: ['python', 'cpp'],
  maxTimeMs: 4000,
  maxMemoryMiB: 256,
  aiEnabled: true,
};

function appFor(role: string) {
  const token = opaque();
  const settings = {
    findFirstOrThrow: vi.fn().mockResolvedValue({
      enabled_languages: allowed.enabledLanguages,
      max_time_ms: allowed.maxTimeMs,
      max_memory_mib: allowed.maxMemoryMiB,
      ai_enabled: allowed.aiEnabled,
      email_options: { welcome: false, privateSetting: 'must not be returned' },
    }),
  };
  const db = {
    $queryRaw: vi.fn().mockResolvedValue([
      {
        id: 'principal-id',
        email: 'teacher@example.test',
        role,
        sessionId: 'session-id',
      },
    ]),
    settings,
  } as unknown as PrismaClient;
  return {
    app: createApp({ db, key: opaque(), origin, caseKey: randomBytes(32) }),
    cookie: `__Host-cv=${token}`,
    settings,
  };
}

it('requires an authenticated session', async () => {
  const { app, settings } = appFor('Teacher');
  await request(app).get('/api/v1/teacher/settings').expect(401);
  expect(settings.findFirstOrThrow).not.toHaveBeenCalled();
});

it.each(['Student', 'Admin'])('denies %s access', async (role) => {
  const { app, cookie, settings } = appFor(role);
  await request(app)
    .get('/api/v1/teacher/settings')
    .set('Cookie', cookie)
    .expect(403);
  expect(settings.findFirstOrThrow).not.toHaveBeenCalled();
});

it('returns only the four approved settings fields to a Teacher', async () => {
  const { app, cookie, settings } = appFor('Teacher');
  const response = await request(app)
    .get('/api/v1/teacher/settings')
    .set('Cookie', cookie)
    .expect('Cache-Control', 'no-store')
    .expect(200);

  expect(response.body).toEqual(allowed);
  expect(Object.keys(response.body).sort()).toEqual(
    ['aiEnabled', 'enabledLanguages', 'maxMemoryMiB', 'maxTimeMs'].sort(),
  );
  expect(settings.findFirstOrThrow).toHaveBeenCalledWith({
    orderBy: { rev: 'desc' },
    select: {
      enabled_languages: true,
      max_time_ms: true,
      max_memory_mib: true,
      ai_enabled: true,
    },
  });
});
