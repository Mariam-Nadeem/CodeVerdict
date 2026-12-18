BEGIN;
ALTER TABLE settings ADD COLUMN enabled_languages text[] NOT NULL DEFAULT ARRAY['python','cpp','javascript'],
 ADD CHECK (cardinality(enabled_languages) BETWEEN 1 AND 3 AND enabled_languages <@ ARRAY['python','cpp','javascript']);
CREATE VIEW managed_role WITH (security_barrier=true) AS
 SELECT id,role FROM account WHERE role IN ('Teacher','Student') WITH LOCAL CHECK OPTION;
CREATE VIEW managed_identity WITH (security_barrier=true) AS
 SELECT "user",name,email,email_key FROM identity WHERE "user" IN (SELECT id FROM managed_role)
 WITH LOCAL CHECK OPTION;
DO $grants$
DECLARE
  runtime text;
BEGIN
  IF current_user='cv_test_migrator' AND current_database()='codeverdict_test' THEN
    runtime := 'cv_test_app';
  ELSIF current_user='cv_migrator' AND current_database()='codeverdict' THEN
    runtime := 'cv_app';
  ELSE
    RAISE EXCEPTION 'Unexpected migration identity';
  END IF;
 EXECUTE format('GRANT SELECT, UPDATE(role) ON managed_role TO %I',runtime);
 EXECUTE format('GRANT SELECT, UPDATE(name,email,email_key) ON managed_identity TO %I',runtime);
 EXECUTE format('GRANT SELECT ON audit_event TO %I',runtime);
 EXECUTE format('GRANT INSERT ON settings TO %I',runtime);
END
$grants$;
COMMIT;
