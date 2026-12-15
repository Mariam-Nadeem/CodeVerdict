import type { Tx } from '../auth/store.ts';
import { check, integer, event, fields } from '../staff.ts';
export async function policy(tx: Tx) {
  const s = await tx.settings.findFirstOrThrow({ orderBy: { rev: 'desc' } });
  return {
    version: s.rev,
    enabledLanguages: s.enabled_languages,
    maxTimeMs: s.max_time_ms,
    maxMemoryMiB: s.max_memory_mib,
    aiEnabled: s.ai_enabled,
    emailOptions: s.email_options,
  };
}
export async function save(tx: Tx, actor: string, body: unknown) {
  fields(body, [
    'version',
    'enabledLanguages',
    'maxTimeMs',
    'maxMemoryMiB',
    'aiEnabled',
    'emailOptions',
  ]);
  check(Object.keys(body).length > 1);
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(1129727044,4)`;
  const old = await tx.settings.findFirstOrThrow({ orderBy: { rev: 'desc' } });
  check(integer(body.version) === old.rev, 'STALE', 409);
  const b = { ...(await policy(tx)), ...body };
  const languages = b.enabledLanguages;
  check(
    Array.isArray(languages) &&
      languages.length > 0 &&
      new Set(languages).size === languages.length &&
      languages.every((x) => ['python', 'cpp', 'javascript'].includes(x)),
  );
  check(typeof b.aiEnabled === 'boolean');
  const options = b.emailOptions;
  fields(options, ['welcome']);
  check(options.welcome === undefined || typeof options.welcome === 'boolean');
  const created = await tx.settings.create({
    data: {
      rev: old.rev + 1,
      editor: actor,
      enabled_languages: languages,
      max_time_ms: integer(b.maxTimeMs, 60000),
      max_memory_mib: integer(b.maxMemoryMiB, 4096),
      ai_enabled: b.aiEnabled,
      email_options:
        options.welcome === undefined ? {} : { welcome: options.welcome },
      runs_per_min: old.runs_per_min,
      pool_limits: old.pool_limits as object,
    },
  });
  await event(tx, actor, 'settings_update', created.id, 'settings');
  return policy(tx);
}
