BEGIN;
ALTER TABLE "exam" ADD COLUMN "standings_released_at" TIMESTAMPTZ(3);
ALTER TABLE exam ADD CONSTRAINT exam_standings_released_check
  CHECK (standings_released_at IS NULL OR (published_at IS NOT NULL AND standings_released_at >= closes));
DO $grants$
DECLARE runtime text;
BEGIN
  IF current_user='cv_test_migrator' AND current_database()='codeverdict_test' THEN
    runtime := 'cv_test_app';
  ELSIF current_user='cv_migrator' AND current_database()='codeverdict' THEN
    runtime := 'cv_app';
  ELSE
    RAISE EXCEPTION 'Unexpected migration identity';
  END IF;
  EXECUTE format('GRANT UPDATE(standings_released_at) ON exam TO %I', runtime);
END
$grants$;
COMMIT;
