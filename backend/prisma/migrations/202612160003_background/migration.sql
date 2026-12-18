BEGIN;
CREATE TABLE expiry (
 exam_id uuid NOT NULL, student uuid NOT NULL, bank uuid NOT NULL,
 active_lang uuid REFERENCES language, due timestamptz NOT NULL, outcome text CHECK(outcome IN ('submitted','duplicate','limit','empty','ineligible')),
 PRIMARY KEY(exam_id,student,bank),
 FOREIGN KEY(exam_id,student) REFERENCES participation,
 FOREIGN KEY(exam_id,bank) REFERENCES exam_problem
);
CREATE INDEX expiry_due ON expiry(due) WHERE outcome IS NULL;
INSERT INTO expiry(exam_id,student,bank,due) SELECT DISTINCT d.exam_id,d.student,d.bank,p.deadline
 FROM draft d JOIN participation p USING(exam_id,student) WHERE p.deadline IS NOT NULL;
CREATE TABLE demo_bundle (id text PRIMARY KEY, sealed bytea NOT NULL);
CREATE TABLE ai_work (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), version uuid NOT NULL REFERENCES problem_version,
 attempt uuid UNIQUE REFERENCES submission, payload bytea, result bytea,
 due timestamptz NOT NULL DEFAULT now(), fence integer NOT NULL DEFAULT 0 CHECK(fence>=0),
 CHECK((attempt IS NULL)=(payload IS NULL))
);
CREATE INDEX ai_due ON ai_work(due) WHERE result IS NULL;
CREATE TABLE ai_audit (
 work uuid REFERENCES ai_work, fence integer, ordinal integer,
 model text NOT NULL, prompt text NOT NULL, sealed bytea NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(work,fence,ordinal)
);
CREATE TABLE ai_input (
 id uuid PRIMARY KEY, work uuid NOT NULL REFERENCES ai_work, sealed bytea NOT NULL,
 decision text CHECK(decision IN ('public','hidden','reject')), reviewer uuid REFERENCES account,
 reviewed_at timestamptz
);
DO $grants$
DECLARE runtime text;
BEGIN
 IF current_user='cv_test_migrator' AND current_database()='codeverdict_test' THEN runtime := 'cv_test_app';
 ELSIF current_user='cv_migrator' AND current_database()='codeverdict' THEN runtime := 'cv_app';
 ELSE RAISE EXCEPTION 'Unexpected migration identity'; END IF;
 EXECUTE format('GRANT SELECT,INSERT ON expiry,ai_work,ai_input,ai_audit TO %I',runtime);
 EXECUTE format('GRANT UPDATE(score) ON submission TO %I',runtime);
 EXECUTE format('GRANT UPDATE(active_lang,due,outcome) ON expiry TO %I',runtime);
 EXECUTE format('GRANT UPDATE(due,fence,result) ON ai_work TO %I',runtime);
 EXECUTE format('GRANT UPDATE(decision,reviewer,reviewed_at) ON ai_input TO %I',runtime);
END
$grants$;
COMMIT;
