\set ON_ERROR_STOP on
\getenv admin ADMIN_USER
\getenv migration MIGRATOR
\getenv runtime RUNTIME
\if :{?inside}
    -- Called under the provisioning transaction lock.
\else
    BEGIN READ ONLY;
    SET LOCAL search_path = pg_catalog;
    \set fresh false
\endif

-- Feed only quoted literals into session-local variables for the DO block.
SELECT set_config('cv.admin', :'admin', true),
       set_config('cv.migration', :'migration', true),
       set_config('cv.runtime', :'runtime', true),
       set_config('cv.fresh', :'fresh', true);

DO $audit$
DECLARE
    admin_name text := current_setting('cv.admin');
    migration_name text := current_setting('cv.migration');
    runtime_name text := current_setting('cv.runtime');
    fresh boolean := current_setting('cv.fresh');
    bootstrap oid := (SELECT oid FROM pg_roles WHERE rolname = admin_name);
    m oid := (SELECT oid FROM pg_roles WHERE rolname = migration_name);
    r oid := (SELECT oid FROM pg_roles WHERE rolname = runtime_name);
    target oid := (SELECT oid FROM pg_database WHERE datname = admin_name);
    role_id oid;
    expected jsonb := '{
    "_prisma_migrations": "",
    "account": "INSERT,SELECT",
    "identity": "INSERT,SELECT",
    "session": "INSERT,SELECT",
    "token": "INSERT,SELECT",
    "throttle": "INSERT,SELECT",
    "audit_event": "INSERT,SELECT",
    "language": "SELECT",
    "settings": "INSERT,SELECT",
    "mail_intent": "INSERT,SELECT",
    "mail_attempt": "INSERT,SELECT",
    "problem": "INSERT,SELECT",
    "problem_version": "INSERT,SELECT",
    "starter": "INSERT,SELECT",
    "test_case": "INSERT,SELECT",
    "reference_solution": "INSERT,SELECT",
    "marking_note": "INSERT,SELECT",
    "example_data": "INSERT,SELECT",
    "hidden_data": "INSERT,SELECT",
    "managed_role": "SELECT",
    "managed_identity": "SELECT",
    "publication": "SELECT", "verified_publication": "INSERT",
    "expiry":"INSERT,SELECT", "demo_bundle":"", "ai_work":"INSERT,SELECT", "ai_input":"INSERT,SELECT", "ai_audit":"INSERT,SELECT",
    "participation": "INSERT,SELECT", "draft": "INSERT,SELECT",
    "submission": "INSERT,SELECT", "grade_change": "INSERT,SELECT",
    "execution_job": "INSERT,SELECT",
    "exam": "INSERT,SELECT", "assignment": "INSERT,SELECT", "access_code": "INSERT,SELECT",
    "exam_problem": "DELETE,INSERT,SELECT", "exam_language": "DELETE,INSERT,SELECT"
}';
BEGIN
    IF current_setting('server_version_num')::int / 10000 <> 17
       OR (admin_name, migration_name, runtime_name) NOT IN
          (('codeverdict','cv_migrator','cv_app'),
           ('codeverdict_test','cv_test_migrator','cv_test_app'))
       OR current_database() <> admin_name OR current_user <> admin_name
       OR session_user <> admin_name OR inet_server_port() IS DISTINCT FROM 5432
       OR NOT EXISTS (SELECT FROM pg_roles WHERE oid = bootstrap AND rolsuper AND rolcanlogin)
       OR EXISTS (SELECT FROM pg_database WHERE datdba <> bootstrap
                  OR datname NOT IN (admin_name,'postgres','template0','template1')
                  OR datallowconn <> (datname <> 'template0')
                  OR datistemplate <> (datname IN ('template0','template1')))
       OR (SELECT count(*) FROM pg_database) <> 4
       OR EXISTS (SELECT FROM pg_roles WHERE oid >= 16384
                  AND rolname NOT IN (migration_name,runtime_name))
       OR EXISTS (SELECT FROM pg_db_role_setting)
    THEN RAISE EXCEPTION 'Unexpected cluster identity or configuration'; END IF;

    IF EXISTS (SELECT FROM pg_namespace WHERE nspname NOT IN
               ('app','public','pg_catalog','information_schema','pg_toast'))
       OR NOT EXISTS (SELECT FROM pg_namespace WHERE nspname = 'public'
                      AND nspowner = 'pg_database_owner'::regrole)
       OR EXISTS (SELECT FROM pg_extension WHERE extname <> 'plpgsql')
       OR EXISTS (SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
                  WHERE c.oid >= 16384 AND (fresh OR m IS NULL OR c.relowner<>m OR NOT (
                    (nspname='app' AND ((relkind IN ('r','v') AND expected ? relname::text AND (relkind='v')=(relname IN ('managed_role','managed_identity','verified_publication')))
                      OR relkind='i')) OR (nspname='pg_toast' AND relkind IN ('t','i')))))
       OR EXISTS (SELECT FROM pg_class c WHERE relnamespace=to_regnamespace('app')
                  AND relkind IN ('r','v') AND (
                    EXISTS (SELECT FROM aclexplode(relacl) a WHERE grantee<>m
                      AND (grantee<>r OR grantor<>m OR is_grantable))
                    OR coalesce((SELECT string_agg(privilege_type,',' ORDER BY privilege_type)
                       FROM aclexplode(relacl) WHERE grantee=r),'') <> expected->>relname::text
                    OR EXISTS (SELECT FROM pg_attribute, LATERAL aclexplode(attacl)
                      WHERE attrelid=c.oid AND (grantee<>r OR grantor<>c.relowner OR is_grantable OR privilege_type<>'UPDATE'))
                    OR coalesce((SELECT string_agg(attname,',' ORDER BY attname)
                       FROM pg_attribute WHERE attrelid=c.oid AND attacl IS NOT NULL),'') <>
                       CASE relname WHEN 'submission' THEN CASE WHEN to_regclass('app.expiry') IS NULL THEN '' ELSE 'score' END WHEN 'expiry' THEN 'active_lang,due,outcome' WHEN 'ai_work' THEN 'due,fence,result' WHEN 'ai_input' THEN 'decision,reviewed_at,reviewer' WHEN 'participation' THEN 'deadline,joined,started' WHEN 'draft' THEN 'revision,saved_at,source' WHEN 'execution_job' THEN CASE WHEN NOT EXISTS (SELECT FROM pg_attribute WHERE attrelid=to_regclass('app.execution_job') AND attname='run_request' AND NOT attisdropped) THEN 'due,fence,finished_at,lease_until,state,verdict' ELSE 'due,fence,finished_at,lease_until,run_result,state,verdict' END WHEN 'exam' THEN CASE WHEN to_regclass('app.participation') IS NULL THEN 'allow_ai_feedback,closes,duration_s,join_mode,opens,rev,scoring,selection,standings_enabled,title,wrong_penalty' WHEN NOT EXISTS (SELECT FROM pg_attribute WHERE attrelid=to_regclass('app.execution_job') AND attname='run_request' AND NOT attisdropped) THEN 'allow_ai_feedback,closes,duration_s,join_mode,opens,released_at,rev,scoring,selection,standings_enabled,title,wrong_penalty' ELSE 'allow_ai_feedback,closes,duration_s,join_mode,opens,published_at,released_at,rev,scoring,selection,standings_enabled,title,wrong_penalty' END WHEN 'assignment' THEN 'withdrawn' WHEN 'access_code' THEN 'revoked' WHEN 'managed_role' THEN 'role' WHEN 'managed_identity' THEN 'email,email_key,name' WHEN 'mail_intent' THEN 'attempts,delivery_secret,due,state' WHEN 'mail_attempt' THEN 'ended_at,status' WHEN 'problem' THEN 'archived_at,rev' WHEN 'account' THEN 'rev,state,verified_at' WHEN 'identity' THEN 'password_hash' WHEN 'session' THEN 'revoked' WHEN 'token' THEN 'consumed,invalidated' WHEN 'throttle' THEN 'blocked_until,hits,window_start' ELSE '' END))
       OR (SELECT count(*) FROM pg_class WHERE relnamespace=to_regnamespace('app')
           AND relkind IN ('r','v')) NOT IN (0,CASE WHEN to_regclass('app.execution_job') IS NULL THEN 27 WHEN to_regclass('app.participation') IS NULL THEN 28 WHEN to_regclass('app.expiry') IS NULL THEN 32 WHEN to_regclass('app.verified_publication') IS NULL THEN 37 ELSE 38 END)
       OR EXISTS (SELECT FROM pg_trigger WHERE oid>=16384 AND NOT tgisinternal)
       OR EXISTS (SELECT FROM pg_proc WHERE oid >= 16384)
       OR EXISTS (SELECT FROM pg_type WHERE oid >= 16384 AND
                  (fresh OR typowner<>m OR typnamespace<>to_regnamespace('app')
                  OR NOT (typrelid<>0 OR typelem<>0)))
       OR EXISTS (SELECT FROM pg_largeobject_metadata)
       OR EXISTS (SELECT FROM pg_event_trigger)
       OR EXISTS (SELECT FROM pg_depend WHERE objid >= 16384
                  AND NOT (classid='pg_rewrite'::regclass AND EXISTS (SELECT FROM pg_rewrite w JOIN pg_class c ON c.oid=w.ev_class WHERE w.oid=pg_depend.objid AND c.relnamespace=to_regnamespace('app') AND c.relkind='v' AND c.relname IN ('managed_role','managed_identity','verified_publication') AND w.rulename='_RETURN'))
                  AND classid NOT IN ('pg_namespace'::regclass,'pg_default_acl'::regclass,
                  'pg_class'::regclass,'pg_type'::regclass,'pg_attrdef'::regclass,
                  'pg_constraint'::regclass,'pg_trigger'::regclass))
    THEN RAISE EXCEPTION 'Unexpected objects'; END IF;

    IF fresh THEN
        IF m IS NOT NULL OR r IS NOT NULL OR EXISTS (SELECT FROM pg_default_acl)
           OR EXISTS (SELECT FROM pg_database WHERE datname IN (admin_name,'postgres')
                      AND datacl IS NOT NULL)
           OR EXISTS (SELECT FROM pg_database WHERE datistemplate AND
                      (datacl IS NULL OR cardinality(datacl)<>2 OR NOT datacl @> ARRAY[makeaclitem(0,bootstrap,'CONNECT',false),
                        makeaclitem(bootstrap,bootstrap,'CREATE,TEMPORARY,CONNECT',false)]))
           OR EXISTS (SELECT FROM pg_namespace WHERE nspname='public' AND
                      (nspacl IS NULL OR cardinality(nspacl)<>2 OR NOT nspacl @> ARRAY[
                        makeaclitem(nspowner,nspowner,'CREATE,USAGE',false),
                        makeaclitem(0,nspowner,'USAGE',false)]))
        THEN RAISE EXCEPTION 'Unexpected initial privileges'; END IF;
        RETURN;
    END IF;

    IF m IS NULL OR r IS NULL OR EXISTS (
        SELECT FROM pg_roles WHERE oid IN (m,r) AND
        (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls
         OR rolinherit OR NOT rolcanlogin OR rolconnlimit <> -1 OR rolvaliduntil IS NOT NULL))
       OR EXISTS (SELECT FROM pg_auth_members WHERE member IN (m,r) OR roleid IN (m,r))
       OR pg_has_role(r,m,'SET')
       OR (SELECT count(*) FROM pg_authid WHERE oid IN (m,r)
           AND rolpassword LIKE 'SCRAM-SHA-256$%') <> 2
       OR EXISTS (SELECT FROM pg_shdepend WHERE refclassid='pg_authid'::regclass
                  AND refobjid IN (m,r) AND deptype='o' AND
                  (refobjid=r OR dbid<>target OR classid NOT IN
                   ('pg_namespace'::regclass,'pg_default_acl'::regclass,'pg_class'::regclass,'pg_type'::regclass)))
    THEN RAISE EXCEPTION 'Unexpected role or ownership'; END IF;

    IF NOT EXISTS (SELECT FROM pg_namespace WHERE nspname='app' AND nspowner=m)
       OR EXISTS (SELECT FROM pg_database d,
                  LATERAL aclexplode(coalesce(d.datacl,acldefault('d',datdba))) a
                  WHERE a.grantee<>bootstrap AND
                  (d.oid<>target OR a.grantee NOT IN (m,r) OR a.privilege_type<>'CONNECT'
                   OR a.is_grantable OR a.grantor<>bootstrap))
       OR EXISTS (SELECT FROM pg_namespace n,
                  LATERAL aclexplode(coalesce(n.nspacl,acldefault('n',nspowner))) a
                  WHERE nspname IN ('app','public') AND a.grantee<>nspowner AND
                  (nspname<>'app' OR a.grantee<>r OR a.privilege_type<>'USAGE'
                   OR a.is_grantable OR a.grantor<>m))
    THEN RAISE EXCEPTION 'Unexpected database or schema ACL'; END IF;

    FOREACH role_id IN ARRAY ARRAY[m,r] LOOP
        IF NOT has_database_privilege(role_id,target,'CONNECT')
           OR has_database_privilege(role_id,target,'TEMPORARY,CREATE')
           OR EXISTS (SELECT FROM pg_database WHERE oid<>target AND
                      has_database_privilege(role_id,oid,'CONNECT,TEMPORARY,CREATE'))
           OR NOT has_schema_privilege(role_id,'app','USAGE')
           OR has_schema_privilege(role_id,'app','CREATE') <> (role_id=m)
           OR EXISTS (SELECT FROM pg_namespace WHERE nspname<>'app'
                      AND has_schema_privilege(role_id,oid,'CREATE'))
        THEN RAISE EXCEPTION 'Unexpected effective privileges'; END IF;
    END LOOP;

    IF (SELECT count(*) FROM pg_default_acl) <> 2 OR EXISTS (
        SELECT FROM pg_default_acl WHERE defaclrole<>m OR defaclnamespace<>0
        OR defaclobjtype NOT IN ('f','T')
        OR defaclacl IS DISTINCT FROM ARRAY[makeaclitem(m,m,
            CASE WHEN defaclobjtype='f' THEN 'EXECUTE' ELSE 'USAGE' END,false)])
    THEN RAISE EXCEPTION 'Unexpected creator defaults'; END IF;
END
$audit$;
\if :{?inside}
\else
    COMMIT;
\endif
