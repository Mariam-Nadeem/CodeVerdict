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

const grants = {
  expiry: 'INSERT,SELECT',
  demo_bundle: '',
  ai_work: 'INSERT,SELECT',
  ai_input: 'INSERT,SELECT',
  ai_audit: 'INSERT,SELECT',
  _prisma_migrations: '',
  account: 'INSERT,SELECT',
  identity: 'INSERT,SELECT',
  session: 'INSERT,SELECT',
  token: 'INSERT,SELECT',
  throttle: 'INSERT,SELECT',
  audit_event: 'INSERT,SELECT',
  language: 'SELECT',
  settings: 'INSERT,SELECT',
  mail_intent: 'INSERT,SELECT',
  mail_attempt: 'INSERT,SELECT',
  problem: 'INSERT,SELECT',
  problem_version: 'INSERT,SELECT',
  starter: 'INSERT,SELECT',
  test_case: 'INSERT,SELECT',
  reference_solution: 'INSERT,SELECT',
  marking_note: 'INSERT,SELECT',
  example_data: 'INSERT,SELECT',
  hidden_data: 'INSERT,SELECT',
  managed_role: 'SELECT',
  managed_identity: 'SELECT',
  publication: 'SELECT',
  verified_publication: 'INSERT',
  exam: 'INSERT,SELECT',
  participation: 'INSERT,SELECT',
  draft: 'INSERT,SELECT',
  submission: 'INSERT,SELECT',
  grade_change: 'INSERT,SELECT',
  assignment: 'INSERT,SELECT',
  execution_job: 'INSERT,SELECT',
  access_code: 'INSERT,SELECT',
  exam_problem: 'DELETE,INSERT,SELECT',
  exam_language: 'DELETE,INSERT,SELECT',
};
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
      AND (SELECT count(*) FROM pg_class WHERE relnamespace='app'::regnamespace AND relkind IN ('r','v')) IN (${migration ? 0 : 38}::int,CASE WHEN ${migration} AND to_regclass('app.execution_job') IS NULL THEN 27 WHEN ${migration} AND to_regclass('app.participation') IS NULL THEN 28 WHEN ${migration} AND to_regclass('app.expiry') IS NULL THEN 32 WHEN ${migration} AND to_regclass('app.verified_publication') IS NULL THEN 37 ELSE 38 END)
      AND NOT EXISTS (SELECT FROM pg_class c WHERE relnamespace='app'::regnamespace AND
        (pg_get_userbyid(relowner)::text<>${owner} OR relkind NOT IN ('r','v','i') OR
        (relkind IN ('r','v') AND ((relkind='v')<>(relname IN ('managed_role','managed_identity','verified_publication'))
          OR NOT (${JSON.stringify(grants)}::jsonb ? relname::text)
          OR EXISTS (SELECT FROM aclexplode(relacl) a WHERE a.grantee<>relowner AND
            (a.grantor<>relowner OR a.is_grantable OR pg_get_userbyid(a.grantee)::text<>${test ? 'cv_test_app' : 'cv_app'}))
          OR coalesce((SELECT string_agg(privilege_type,',' ORDER BY privilege_type)
            FROM aclexplode(relacl) WHERE grantee<>relowner),'') <> (${JSON.stringify(grants)}::jsonb ->> relname::text)
          OR EXISTS (SELECT FROM pg_attribute, LATERAL aclexplode(attacl)
                      WHERE attrelid=c.oid AND (pg_get_userbyid(grantee)::text<>${test ? 'cv_test_app' : 'cv_app'} OR grantor<>c.relowner OR is_grantable OR privilege_type<>'UPDATE'))
                    OR coalesce((SELECT string_agg(attname,',' ORDER BY attname)
                       FROM pg_attribute WHERE attrelid=c.oid AND attacl IS NOT NULL),'') <>
                       CASE relname WHEN 'submission' THEN CASE WHEN ${migration} AND to_regclass('app.expiry') IS NULL THEN '' ELSE 'score' END WHEN 'expiry' THEN 'active_lang,due,outcome' WHEN 'ai_work' THEN 'due,fence,result' WHEN 'ai_input' THEN 'decision,reviewed_at,reviewer' WHEN 'participation' THEN 'deadline,joined,started' WHEN 'draft' THEN 'revision,saved_at,source' WHEN 'execution_job' THEN CASE WHEN ${migration} AND NOT EXISTS (SELECT FROM pg_attribute WHERE attrelid=to_regclass('app.execution_job') AND attname='run_request' AND NOT attisdropped) THEN 'due,fence,finished_at,lease_until,state,verdict' ELSE 'due,fence,finished_at,lease_until,run_result,state,verdict' END WHEN 'exam' THEN CASE WHEN ${migration} AND to_regclass('app.participation') IS NULL THEN 'allow_ai_feedback,closes,duration_s,join_mode,opens,rev,scoring,selection,standings_enabled,title,wrong_penalty' WHEN ${migration} AND NOT EXISTS (SELECT FROM pg_attribute WHERE attrelid=to_regclass('app.execution_job') AND attname='run_request' AND NOT attisdropped) THEN 'allow_ai_feedback,closes,duration_s,join_mode,opens,released_at,rev,scoring,selection,standings_enabled,title,wrong_penalty' WHEN ${migration} AND NOT EXISTS (SELECT FROM pg_attribute WHERE attrelid=to_regclass('app.exam') AND attname='standings_released_at' AND NOT attisdropped) THEN 'allow_ai_feedback,closes,duration_s,join_mode,opens,published_at,released_at,rev,scoring,selection,standings_enabled,title,wrong_penalty' ELSE 'allow_ai_feedback,closes,duration_s,join_mode,opens,published_at,released_at,rev,scoring,selection,standings_enabled,standings_released_at,title,wrong_penalty' END WHEN 'assignment' THEN 'withdrawn' WHEN 'access_code' THEN 'revoked' WHEN 'managed_role' THEN 'role' WHEN 'managed_identity' THEN 'email,email_key,name' WHEN 'mail_intent' THEN 'attempts,delivery_secret,due,state' WHEN 'mail_attempt' THEN 'ended_at,status' WHEN 'problem' THEN 'archived_at,rev' WHEN 'account' THEN 'rev,state,verified_at' WHEN 'identity' THEN 'password_hash' WHEN 'session' THEN 'revoked' WHEN 'token' THEN 'consumed,invalidated' WHEN 'throttle' THEN 'blocked_until,hits,window_start' ELSE '' END))))
      AS ok FROM pg_roles r WHERE rolname=current_user`;
  if (rows.length !== 1 || rows[0]?.ok !== true)
    throw new Error('Database identity rejected.');
}
