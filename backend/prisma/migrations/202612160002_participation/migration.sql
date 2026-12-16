BEGIN;
-- AlterTable
ALTER TABLE "exam" ADD COLUMN     "released_at" TIMESTAMPTZ(3);

-- CreateTable
CREATE TABLE "participation" (
    "exam_id" UUID NOT NULL,
    "student" UUID NOT NULL,
    "joined" BOOLEAN NOT NULL DEFAULT false,
    "started" TIMESTAMPTZ(3),
    "deadline" TIMESTAMPTZ(3),

    CONSTRAINT "participation_pkey" PRIMARY KEY ("exam_id","student")
);

-- CreateTable
CREATE TABLE "draft" (
    "exam_id" UUID NOT NULL,
    "student" UUID NOT NULL,
    "bank" UUID NOT NULL,
    "lang" UUID NOT NULL,
    "source" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "saved_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "draft_pkey" PRIMARY KEY ("exam_id","student","bank","lang")
);

-- CreateTable
CREATE TABLE "submission" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "exam_id" UUID NOT NULL,
    "student" UUID NOT NULL,
    "bank" UUID NOT NULL,
    "lang" UUID NOT NULL,
    "source" TEXT NOT NULL,
    "request_key" TEXT NOT NULL,
    "submitted_at" TIMESTAMPTZ(3) NOT NULL,
    "job_id" UUID NOT NULL,
    "score" DOUBLE PRECISION,

    CONSTRAINT "submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grade_change" (
    "submission_id" UUID NOT NULL,
    "revision" INTEGER NOT NULL,
    "teacher" UUID NOT NULL,
    "score" DOUBLE PRECISION,
    "feedback" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "grade_change_pkey" PRIMARY KEY ("submission_id","revision")
);

-- CreateIndex
CREATE INDEX "participation_student_idx" ON "participation"("student");

-- CreateIndex
CREATE UNIQUE INDEX "submission_job_id_key" ON "submission"("job_id");

-- CreateIndex
CREATE INDEX "submission_exam_id_student_bank_idx" ON "submission"("exam_id", "student", "bank");

-- CreateIndex
CREATE UNIQUE INDEX "submission_student_request_key_key" ON "submission"("student", "request_key");

-- AddForeignKey
ALTER TABLE "participation" ADD CONSTRAINT "participation_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exam"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "participation" ADD CONSTRAINT "participation_student_fkey" FOREIGN KEY ("student") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "draft" ADD CONSTRAINT "draft_exam_id_student_fkey" FOREIGN KEY ("exam_id", "student") REFERENCES "participation"("exam_id", "student") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "draft" ADD CONSTRAINT "draft_exam_id_bank_fkey" FOREIGN KEY ("exam_id", "bank") REFERENCES "exam_problem"("exam_id", "bank") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "draft" ADD CONSTRAINT "draft_exam_id_lang_fkey" FOREIGN KEY ("exam_id", "lang") REFERENCES "exam_language"("exam_id", "lang") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "submission" ADD CONSTRAINT "submission_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "execution_job"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "submission" ADD CONSTRAINT "submission_exam_id_student_fkey" FOREIGN KEY ("exam_id", "student") REFERENCES "participation"("exam_id", "student") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "submission" ADD CONSTRAINT "submission_exam_id_bank_fkey" FOREIGN KEY ("exam_id", "bank") REFERENCES "exam_problem"("exam_id", "bank") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "submission" ADD CONSTRAINT "submission_exam_id_lang_fkey" FOREIGN KEY ("exam_id", "lang") REFERENCES "exam_language"("exam_id", "lang") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "grade_change" ADD CONSTRAINT "grade_change_submission_id_fkey" FOREIGN KEY ("submission_id") REFERENCES "submission"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "grade_change" ADD CONSTRAINT "grade_change_teacher_fkey" FOREIGN KEY ("teacher") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE exam ADD CHECK (released_at IS NULL OR (published_at IS NOT NULL AND released_at >= closes));
ALTER TABLE participation ADD CHECK ((started IS NULL AND deadline IS NULL) OR (started IS NOT NULL AND deadline IS NOT NULL AND deadline>started));
ALTER TABLE draft ADD CHECK (revision>0 AND octet_length(source)<=65536);
ALTER TABLE submission ADD CHECK (length(request_key) BETWEEN 1 AND 128 AND octet_length(source) BETWEEN 1 AND 65536 AND (score IS NULL OR score BETWEEN 0 AND 1e9));
ALTER TABLE grade_change ADD CHECK (revision>0 AND score BETWEEN 0 AND 1e9 AND length(reason) BETWEEN 1 AND 500 AND length(feedback)<=4000);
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
 EXECUTE format('GRANT SELECT,INSERT ON participation,draft,submission,grade_change TO %I',runtime);
 EXECUTE format('GRANT UPDATE(joined,started,deadline) ON participation TO %I',runtime);
 EXECUTE format('GRANT UPDATE(source,revision,saved_at) ON draft TO %I',runtime);
 EXECUTE format('GRANT UPDATE(released_at) ON exam TO %I',runtime);
END
$grants$;
COMMIT;
