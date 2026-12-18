BEGIN;
ALTER TABLE exam DROP CONSTRAINT exam_check;
ALTER TABLE exam ADD CHECK (opens < closes AND duration_s > 0 AND rev > 0
 AND length(trim(title)) BETWEEN 1 AND 160 AND wrong_penalty IS DISTINCT FROM 'NaN'::numeric
 AND (wrong_penalty IS NULL OR wrong_penalty >= 0)
 AND join_mode IN ('assigned','code','both') AND scoring IN ('partial','allOrNothing')
 AND selection IN ('best','last') AND (frozen_at IS NULL OR published_at IS NOT NULL));
ALTER TABLE execution_job ADD COLUMN run_request bytea, ADD COLUMN run_result bytea,
 ADD CHECK(kind='run' OR (run_request IS NULL AND run_result IS NULL));
CREATE VIEW verified_publication AS
 SELECT version, teacher, check_job, coverage_confirmed FROM publication pub
 WHERE EXISTS (
 SELECT FROM execution_job j JOIN problem_version v ON v.id=j.version
 JOIN problem p ON p.id=v.bank JOIN reference_solution r ON r.id=j.logical_key AND r.version=v.id
 WHERE j.id=pub.check_job AND j.kind='reference' AND j.state='succeeded' AND j.verdict='Accepted'
 AND j.version=pub.version AND p.owner=pub.teacher AND p.rev=v.number AND p.archived_at IS NULL
 ) WITH LOCAL CHECK OPTION;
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
 EXECUTE format('GRANT INSERT ON verified_publication TO %I',runtime);
 EXECUTE format('GRANT UPDATE(published_at) ON exam TO %I',runtime);
 EXECUTE format('GRANT UPDATE(run_result) ON execution_job TO %I',runtime);
END
$grants$;
COMMIT;
