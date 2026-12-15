import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.ts';
import { scopedUrl, runtimeLimits } from '../config/database.ts';

export function createDatabase(
  test = false,
  purpose: 'runtime' | 'migration' = 'runtime',
) {
  const connectionString = scopedUrl(
    process.env,
    test ? 'test' : 'development',
    purpose,
  );
  const limits = purpose === 'runtime' ? runtimeLimits(process.env) : undefined;
  const adapter = new PrismaPg(
    {
      connectionString,
      options: '-c search_path=app',
      max: limits?.DB_POOL_MAX ?? 1,
      idleTimeoutMillis: limits?.DB_IDLE_TIMEOUT_MS ?? 10000,
      connectionTimeoutMillis: limits?.DB_CONNECT_TIMEOUT_MS ?? 3000,
      statement_timeout: limits?.DB_STATEMENT_TIMEOUT_MS ?? 3000,
      query_timeout: (limits?.DB_STATEMENT_TIMEOUT_MS ?? 3000) + 500,
    },
    { schema: 'app' },
  );
  return new PrismaClient({ adapter, log: [] });
}

export async function checkConnection(
  db: PrismaClient,
  test = false,
  purpose: 'runtime' | 'migration' = 'runtime',
) {
  const database = test ? 'codeverdict_test' : 'codeverdict';
  const owner = test ? 'cv_test_migrator' : 'cv_migrator';
  const migration = purpose === 'migration';
  const role = migration ? owner : test ? 'cv_test_app' : 'cv_app';
  await db.$connect();
  const rows = await db.$queryRaw<{ ok: boolean }[]>`
    SELECT current_database()::text = ${database}
      AND current_user::text = ${role} AND session_user = current_user
      AND current_schema() = 'app' AND current_setting('search_path') = 'app'
      AND inet_server_port() = 5432 AND current_setting('server_version_num')::int / 10000 = 17
      AND NOT (rolsuper OR rolinherit OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)
      AND NOT EXISTS (SELECT FROM pg_auth_members WHERE member=r.oid OR roleid=r.oid)
      AND NOT EXISTS (SELECT FROM pg_database WHERE datdba=r.oid
        OR has_database_privilege(r.oid,oid,'CREATE,TEMP')
        OR (datname<>current_database() AND has_database_privilege(r.oid,oid,'CONNECT')))
      AND has_database_privilege(current_database(),'CONNECT')
      AND EXISTS (SELECT FROM pg_namespace WHERE nspname='app' AND pg_get_userbyid(nspowner)::text=${owner})
      AND has_schema_privilege('app','USAGE')
      AND has_schema_privilege('app','CREATE') = ${migration}
      AND NOT EXISTS (SELECT FROM pg_namespace WHERE nspname<>'app' AND has_schema_privilege(r.oid,oid,'CREATE'))
      AND (SELECT count(*) FROM pg_class WHERE relnamespace='app'::regnamespace AND relkind='r') IN (${migration ? 0 : 9}::int,9)
      AND NOT EXISTS (SELECT FROM pg_class c WHERE relnamespace='app'::regnamespace AND
        (pg_get_userbyid(relowner)::text<>${owner} OR relkind NOT IN ('r','i') OR
        (relkind='r' AND (relname NOT IN ('_prisma_migrations','account','identity','session','token','audit_event','language','settings','throttle')
          OR EXISTS (SELECT FROM aclexplode(relacl) a WHERE a.grantee<>relowner AND
            (a.is_grantable OR pg_get_userbyid(a.grantee)::text<>${test ? 'cv_test_app' : 'cv_app'}
            OR CASE relname WHEN '_prisma_migrations' THEN true
              WHEN 'audit_event' THEN privilege_type<>'INSERT'
              WHEN 'settings' THEN privilege_type<>'SELECT'
              WHEN 'language' THEN privilege_type<>'SELECT'
              ELSE privilege_type NOT IN ('SELECT','INSERT') END))
          OR EXISTS (SELECT FROM pg_attribute, LATERAL aclexplode(attacl)
                      WHERE attrelid=c.oid AND (pg_get_userbyid(grantee)::text<>${test ? 'cv_test_app' : 'cv_app'} OR grantor<>c.relowner OR is_grantable OR privilege_type<>'UPDATE'))
                    OR coalesce((SELECT string_agg(attname,',' ORDER BY attname)
                       FROM pg_attribute WHERE attrelid=c.oid AND attacl IS NOT NULL),'') <>
                       CASE relname WHEN 'account' THEN 'rev,state,verified_at' WHEN 'identity' THEN 'password_hash' WHEN 'session' THEN 'revoked' WHEN 'token' THEN 'consumed,invalidated' WHEN 'throttle' THEN 'blocked_until,hits,window_start' ELSE '' END))))
      AS ok FROM pg_roles r WHERE rolname=current_user`;
  if (rows.length !== 1 || rows[0]?.ok !== true)
    throw new Error('Database identity rejected.');
}
