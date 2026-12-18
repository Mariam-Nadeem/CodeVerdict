BEGIN;
-- CreateTable
CREATE TABLE "problem" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "owner" UUID NOT NULL,
    "rev" INTEGER NOT NULL DEFAULT 1,
    "archived_at" TIMESTAMPTZ(6),

    CONSTRAINT "problem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "problem_version" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "bank" UUID NOT NULL,
    "number" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "statement_md" TEXT NOT NULL,
    "input_format" TEXT NOT NULL,
    "output_format" TEXT NOT NULL,
    "constraints_text" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "tags" TEXT[],
    "time_ms" INTEGER NOT NULL,
    "memory_mib" INTEGER NOT NULL,
    "marks" DOUBLE PRECISION NOT NULL,
    "comparison" TEXT NOT NULL,
    "abs_tol" DOUBLE PRECISION,
    "rel_tol" DOUBLE PRECISION,
    "count_public" BOOLEAN NOT NULL,
    "stop_on_failure" BOOLEAN NOT NULL,
    "execution_pct" DOUBLE PRECISION NOT NULL,
    "ai_pct" DOUBLE PRECISION NOT NULL,
    "fingerprint" BYTEA NOT NULL,

    CONSTRAINT "problem_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "starter" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "version" UUID NOT NULL,
    "lang" UUID NOT NULL,
    "source" TEXT NOT NULL,

    CONSTRAINT "starter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reference_solution" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "version" UUID NOT NULL,
    "lang" UUID NOT NULL,
    "sealed_source" BYTEA NOT NULL,

    CONSTRAINT "reference_solution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marking_note" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "version" UUID NOT NULL,
    "sealed_body" BYTEA NOT NULL,

    CONSTRAINT "marking_note_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_case" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "version" UUID NOT NULL,
    "ordinal" INTEGER NOT NULL,
    "visibility" TEXT NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "edge" BOOLEAN NOT NULL,
    "max_size" BOOLEAN NOT NULL,

    CONSTRAINT "test_case_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "example_data" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "item" UUID NOT NULL,
    "stdin" TEXT NOT NULL,
    "expected" TEXT NOT NULL,

    CONSTRAINT "example_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hidden_data" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "item" UUID NOT NULL,
    "sealed_input" BYTEA NOT NULL,
    "sealed_expected" BYTEA NOT NULL,
    "key_ref" TEXT NOT NULL,

    CONSTRAINT "hidden_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "publication" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "version" UUID NOT NULL,
    "teacher" UUID NOT NULL,
    "check_job" UUID NOT NULL,
    "coverage_confirmed" BOOLEAN NOT NULL,

    CONSTRAINT "publication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "problem_owner_archived_at_idx" ON "problem"("owner", "archived_at");

-- CreateIndex
CREATE UNIQUE INDEX "problem_version_bank_number_key" ON "problem_version"("bank", "number");

-- CreateIndex
CREATE UNIQUE INDEX "starter_version_lang_key" ON "starter"("version", "lang");

-- CreateIndex
CREATE UNIQUE INDEX "reference_solution_version_key" ON "reference_solution"("version");

-- CreateIndex
CREATE UNIQUE INDEX "marking_note_version_key" ON "marking_note"("version");

-- CreateIndex
CREATE INDEX "test_case_version_visibility_idx" ON "test_case"("version", "visibility");

-- CreateIndex
CREATE UNIQUE INDEX "test_case_version_ordinal_key" ON "test_case"("version", "ordinal");

-- CreateIndex
CREATE UNIQUE INDEX "example_data_item_key" ON "example_data"("item");

-- CreateIndex
CREATE UNIQUE INDEX "hidden_data_item_key" ON "hidden_data"("item");

-- CreateIndex
CREATE UNIQUE INDEX "publication_check_job_key" ON "publication"("check_job");

-- CreateIndex
CREATE UNIQUE INDEX "publication_version_key" ON "publication"("version");

-- AddForeignKey
ALTER TABLE "problem" ADD CONSTRAINT "problem_owner_fkey" FOREIGN KEY ("owner") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "problem_version" ADD CONSTRAINT "problem_version_bank_fkey" FOREIGN KEY ("bank") REFERENCES "problem"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "starter" ADD CONSTRAINT "starter_version_fkey" FOREIGN KEY ("version") REFERENCES "problem_version"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "starter" ADD CONSTRAINT "starter_lang_fkey" FOREIGN KEY ("lang") REFERENCES "language"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "reference_solution" ADD CONSTRAINT "reference_solution_version_fkey" FOREIGN KEY ("version") REFERENCES "problem_version"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "reference_solution" ADD CONSTRAINT "reference_solution_lang_fkey" FOREIGN KEY ("lang") REFERENCES "language"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "marking_note" ADD CONSTRAINT "marking_note_version_fkey" FOREIGN KEY ("version") REFERENCES "problem_version"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "test_case" ADD CONSTRAINT "test_case_version_fkey" FOREIGN KEY ("version") REFERENCES "problem_version"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "example_data" ADD CONSTRAINT "example_data_item_fkey" FOREIGN KEY ("item") REFERENCES "test_case"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "hidden_data" ADD CONSTRAINT "hidden_data_item_fkey" FOREIGN KEY ("item") REFERENCES "test_case"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "publication" ADD CONSTRAINT "publication_version_fkey" FOREIGN KEY ("version") REFERENCES "problem_version"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "publication" ADD CONSTRAINT "publication_teacher_fkey" FOREIGN KEY ("teacher") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE problem ADD CHECK(rev>0);
ALTER TABLE problem_version ADD CHECK(number>0 AND time_ms>0 AND memory_mib>0 AND marks>0 AND marks<=1e9
 AND execution_pct BETWEEN 0 AND 100 AND ai_pct BETWEEN 0 AND 100 AND execution_pct+ai_pct=100
 AND octet_length(fingerprint)=32 AND
 ((comparison IN ('exact','trimTrailing','tokens') AND abs_tol IS NULL AND rel_tol IS NULL)
 OR (comparison='float' AND num_nonnulls(abs_tol,rel_tol)=2 AND abs_tol BETWEEN 0 AND 1
 AND rel_tol BETWEEN 0 AND 1 AND abs_tol+rel_tol>0)));
ALTER TABLE test_case ADD CHECK(ordinal>0 AND weight BETWEEN 0 AND 1e9
 AND (visibility='hidden' OR (visibility='public' AND NOT edge AND NOT max_size)));
ALTER TABLE publication ADD CHECK(coverage_confirmed);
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
 EXECUTE format('GRANT SELECT,INSERT ON problem,problem_version,starter,test_case,reference_solution,marking_note,example_data,hidden_data TO %I',runtime);
 EXECUTE format('GRANT UPDATE(rev,archived_at) ON problem TO %I',runtime);
 EXECUTE format('GRANT SELECT ON publication TO %I',runtime);
END
$grants$;
COMMIT;
