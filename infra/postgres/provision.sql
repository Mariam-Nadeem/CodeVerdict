\set ON_ERROR_STOP on
\getenv admin ADMIN_USER
\getenv migration MIGRATOR
\getenv runtime RUNTIME
BEGIN;
SET LOCAL search_path = pg_catalog;
SET LOCAL password_encryption = 'scram-sha-256';
SET LOCAL log_statement = 'none';
SET LOCAL log_duration = off;
SET LOCAL log_min_duration_statement = -1;
SET LOCAL log_min_duration_sample = -1;
SET LOCAL log_min_error_statement = 'panic';
SELECT pg_advisory_xact_lock(1129727044, 2);

-- Only a pristine cluster may enter the write branch. Partial installations
-- go through the complete audit without any repair.
SELECT NOT EXISTS (
    SELECT FROM pg_roles WHERE rolname IN (:'migration', :'runtime')
) AND NOT EXISTS (SELECT FROM pg_namespace WHERE nspname = 'app') AS fresh
\gset
\set inside true
\ir verify-privileges.sql
\if :fresh
    CREATE ROLE :"migration" LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE
        NOREPLICATION NOBYPASSRLS NOINHERIT;
    CREATE ROLE :"runtime" LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE
        NOREPLICATION NOBYPASSRLS NOINHERIT;
    -- Client-side SCRAM encryption. Only verifiers reach the server.
    \password :migration
    \password :runtime

    REVOKE ALL ON DATABASE :"admin", postgres, template1, template0 FROM PUBLIC;
    GRANT CONNECT ON DATABASE :"admin" TO :"migration", :"runtime";
    REVOKE ALL ON SCHEMA public FROM PUBLIC;
    CREATE SCHEMA app AUTHORIZATION :"migration";
    GRANT USAGE ON SCHEMA app TO :"runtime";

    -- Global defaults precede per-schema additions. Do not grant runtime
    -- anything on future tables, sequences, routines, schemas or types.
    ALTER DEFAULT PRIVILEGES FOR ROLE :"migration" REVOKE EXECUTE ON ROUTINES FROM PUBLIC;
    ALTER DEFAULT PRIVILEGES FOR ROLE :"migration" REVOKE USAGE ON TYPES FROM PUBLIC;
    \set fresh false
    \ir verify-privileges.sql
\endif
COMMIT;
