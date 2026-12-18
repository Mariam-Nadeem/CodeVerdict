BEGIN;
-- CreateTable
CREATE TABLE "exam" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "owner" UUID NOT NULL,
    "rev" INTEGER NOT NULL DEFAULT 1,
    "title" TEXT NOT NULL,
    "opens" TIMESTAMPTZ(3) NOT NULL,
    "closes" TIMESTAMPTZ(3) NOT NULL,
    "duration_s" INTEGER NOT NULL,
    "join_mode" TEXT NOT NULL,
    "scoring" TEXT NOT NULL,
    "selection" TEXT NOT NULL,
    "wrong_penalty" DECIMAL(18,6),
    "standings_enabled" BOOLEAN NOT NULL,
    "allow_ai_feedback" BOOLEAN NOT NULL,
    "published_at" TIMESTAMPTZ(6),
    "frozen_at" TIMESTAMPTZ(6),

    CONSTRAINT "exam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "access_code" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "exam_id" UUID NOT NULL,
    "lookup_mac" BYTEA NOT NULL,
    "sealed_code" BYTEA NOT NULL,
    "password_hash" TEXT,
    "revoked" TIMESTAMPTZ(6),

    CONSTRAINT "access_code_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_language" (
    "exam_id" UUID NOT NULL,
    "lang" UUID NOT NULL,

    CONSTRAINT "exam_language_pkey" PRIMARY KEY ("exam_id","lang")
);

-- CreateTable
CREATE TABLE "exam_problem" (
    "exam_id" UUID NOT NULL,
    "pin" UUID NOT NULL,
    "bank" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "cap" INTEGER NOT NULL,

    CONSTRAINT "exam_problem_pkey" PRIMARY KEY ("exam_id","bank")
);

-- CreateTable
CREATE TABLE "assignment" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "exam_id" UUID NOT NULL,
    "teacher" UUID NOT NULL,
    "student" UUID NOT NULL,
    "withdrawn" TIMESTAMPTZ(6),

    CONSTRAINT "assignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "exam_owner_opens_idx" ON "exam"("owner", "opens");

-- CreateIndex
CREATE INDEX "exam_opens_closes_idx" ON "exam"("opens", "closes");

-- CreateIndex
CREATE UNIQUE INDEX "exam_id_owner_key" ON "exam"("id", "owner");

-- CreateIndex
CREATE UNIQUE INDEX "exam_problem_exam_id_position_key" ON "exam_problem"("exam_id", "position");

-- CreateIndex
CREATE INDEX "assignment_student_exam_id_idx" ON "assignment"("student", "exam_id");

-- AddForeignKey
ALTER TABLE "exam" ADD CONSTRAINT "exam_owner_fkey" FOREIGN KEY ("owner") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "access_code" ADD CONSTRAINT "access_code_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exam"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "exam_language" ADD CONSTRAINT "exam_language_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exam"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "exam_language" ADD CONSTRAINT "exam_language_lang_fkey" FOREIGN KEY ("lang") REFERENCES "language"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "exam_problem" ADD CONSTRAINT "exam_problem_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exam"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "exam_problem" ADD CONSTRAINT "exam_problem_pin_fkey" FOREIGN KEY ("pin") REFERENCES "publication"("version") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "assignment" ADD CONSTRAINT "assignment_exam_id_teacher_fkey" FOREIGN KEY ("exam_id", "teacher") REFERENCES "exam"("id", "owner") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "assignment" ADD CONSTRAINT "assignment_student_fkey" FOREIGN KEY ("student") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE exam ADD CHECK (opens < closes AND duration_s > 0 AND rev > 0
 AND length(trim(title)) BETWEEN 1 AND 160 AND wrong_penalty IS DISTINCT FROM 'NaN'::numeric
 AND (wrong_penalty IS NULL OR wrong_penalty >= 0)
 AND join_mode IN ('assigned','code','both') AND scoring IN ('partial','allOrNothing')
 AND selection IN ('best','last') AND published_at IS NULL AND frozen_at IS NULL);
ALTER TABLE exam_problem ADD CHECK (position > 0 AND cap > 0);
ALTER TABLE problem_version ADD UNIQUE(id,bank);
ALTER TABLE exam_problem ADD FOREIGN KEY(pin,bank) REFERENCES problem_version(id,bank);
CREATE UNIQUE INDEX live_code ON access_code(lookup_mac) WHERE revoked IS NULL;
CREATE UNIQUE INDEX one_code ON access_code(exam_id) WHERE revoked IS NULL;
CREATE UNIQUE INDEX live_assignment ON assignment(exam_id,student) WHERE withdrawn IS NULL;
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
 EXECUTE format('GRANT SELECT,INSERT ON exam,assignment,access_code,exam_language,exam_problem TO %I',runtime);
 EXECUTE format('GRANT UPDATE(title,opens,closes,duration_s,join_mode,scoring,selection,wrong_penalty,standings_enabled,allow_ai_feedback,rev) ON exam TO %I',runtime);
 EXECUTE format('GRANT UPDATE(revoked) ON access_code TO %I',runtime);
 EXECUTE format('GRANT UPDATE(withdrawn) ON assignment TO %I',runtime);
 EXECUTE format('GRANT DELETE ON exam_language,exam_problem TO %I',runtime);
END
$grants$;
COMMIT;
