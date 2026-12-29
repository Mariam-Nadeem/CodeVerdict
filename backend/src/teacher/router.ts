import type { RequestHandler } from 'express';
import type { Auth } from '../auth/router.ts';
import { staff } from '../staff.ts';

export function teacherSettingsRouter(auth: Auth, protect: RequestHandler) {
  const r = staff(auth, protect, 'Teacher');
  r.get('/', async (_req, res) => {
    const settings = await auth.db.settings.findFirstOrThrow({
      orderBy: { rev: 'desc' },
      select: {
        enabled_languages: true,
        max_time_ms: true,
        max_memory_mib: true,
        ai_enabled: true,
      },
    });
    res.json({
      enabledLanguages: settings.enabled_languages,
      maxTimeMs: settings.max_time_ms,
      maxMemoryMiB: settings.max_memory_mib,
      aiEnabled: settings.ai_enabled,
    });
  });
  return r;
}
