BEGIN;
CREATE TABLE execution_job (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 kind text NOT NULL CHECK(kind IN ('run','submit','reference','rejudge')),
 logical_key uuid NOT NULL,
 version uuid NOT NULL REFERENCES problem_version(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','leased','retry','succeeded','exhausted')),
 due timestamptz NOT NULL DEFAULT now(),
 fence integer NOT NULL DEFAULT 0 CHECK(fence BETWEEN 0 AND 3),
 lease_until timestamptz,
 finished_at timestamptz,
 verdict text CHECK(verdict IN ('Accepted','Wrong Answer','Compilation Error','Runtime Error','Time Limit Exceeded','Memory Limit Exceeded','Output Limit Exceeded','Internal Error')),
 CHECK((state='leased')=(lease_until IS NOT NULL)),
 CHECK((state IN ('succeeded','exhausted'))=(finished_at IS NOT NULL)),
 CHECK((finished_at IS NULL)=(verdict IS NULL)),
 CHECK((state='exhausted')=(verdict IS NOT DISTINCT FROM 'Internal Error')),
 CHECK((state='pending')=(fence=0) AND (state<>'retry' OR fence<3))
);
CREATE UNIQUE INDEX execution_job_kind_logical_key_key ON execution_job(kind,logical_key);
CREATE INDEX execution_job_state_due_idx ON execution_job(state,due);
CREATE INDEX execution_job_state_lease_until_idx ON execution_job(state,lease_until);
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
 EXECUTE format('GRANT SELECT,INSERT,UPDATE(state,due,fence,lease_until,finished_at,verdict) ON execution_job TO %I',runtime);
END
$grants$;
COMMIT;
