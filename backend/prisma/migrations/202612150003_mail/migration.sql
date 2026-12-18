BEGIN;
-- CreateTable
CREATE TABLE "mail_intent" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "recipient" UUID NOT NULL,
    "token_id" UUID,
    "event_key" UUID NOT NULL,
    "kind" VARCHAR(24) NOT NULL,
    "template_version" INTEGER NOT NULL DEFAULT 1,
    "delivery_secret" BYTEA,
    "state" VARCHAR(16) NOT NULL DEFAULT 'queued',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "due" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mail_intent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mail_attempt" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "intent" UUID NOT NULL,
    "number" INTEGER NOT NULL,
    "status" VARCHAR(16) NOT NULL,
    "ended_at" TIMESTAMPTZ(6),

    CONSTRAINT "mail_attempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "mail_intent_token_id_key" ON "mail_intent"("token_id");

-- CreateIndex
CREATE INDEX "mail_intent_state_due_idx" ON "mail_intent"("state", "due");

-- CreateIndex
CREATE UNIQUE INDEX "mail_intent_recipient_kind_event_key_key" ON "mail_intent"("recipient", "kind", "event_key");

-- CreateIndex
CREATE UNIQUE INDEX "mail_attempt_intent_number_key" ON "mail_attempt"("intent", "number");

-- AddForeignKey
ALTER TABLE "mail_intent" ADD CONSTRAINT "mail_intent_recipient_fkey" FOREIGN KEY ("recipient") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "mail_intent" ADD CONSTRAINT "mail_intent_token_id_fkey" FOREIGN KEY ("token_id") REFERENCES "token"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "mail_attempt" ADD CONSTRAINT "mail_attempt_intent_fkey" FOREIGN KEY ("intent") REFERENCES "mail_intent"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE mail_intent ADD CHECK (kind IN ('invite','reset','verify','welcome','assignment','submission','results')
 AND state IN ('queued','sending','sent','failed') AND attempts BETWEEN 0 AND 3
 AND (delivery_secret IS NULL)=(state IN ('sent','failed'))
 AND (token_id IS NOT NULL)=(kind IN ('invite','reset','verify')));
ALTER TABLE mail_attempt ADD CHECK (number BETWEEN 1 AND 3 AND status IN ('sending','sent','failed','ambiguous'));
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
 EXECUTE format('GRANT SELECT,INSERT ON mail_intent,mail_attempt TO %I',runtime);
 EXECUTE format('GRANT UPDATE(state,attempts,due,delivery_secret) ON mail_intent TO %I',runtime);
 EXECUTE format('GRANT UPDATE(status,ended_at) ON mail_attempt TO %I',runtime);
END
$grants$;
COMMIT;
