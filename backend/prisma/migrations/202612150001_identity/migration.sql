BEGIN;
SET LOCAL search_path = app;

-- CreateTable
CREATE TABLE "account" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "role" VARCHAR(12) NOT NULL,
    "state" VARCHAR(24) NOT NULL,
    "rev" INTEGER NOT NULL DEFAULT 1,
    "verified_at" TIMESTAMPTZ(6),
    "revoked_at" TIMESTAMPTZ(6),

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "identity" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user" UUID NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "email_key" VARCHAR(254) NOT NULL,
    "name" VARCHAR(160),
    "password_hash" VARCHAR(256),

    CONSTRAINT "identity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user" UUID NOT NULL,
    "digest" BYTEA NOT NULL,
    "expires" TIMESTAMPTZ(6) NOT NULL,
    "account_rev" INTEGER NOT NULL,
    "revoked" TIMESTAMPTZ(6),

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "token" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user" UUID NOT NULL,
    "digest" BYTEA NOT NULL,
    "expires" TIMESTAMPTZ(6) NOT NULL,
    "account_rev" INTEGER NOT NULL,
    "purpose" VARCHAR(10) NOT NULL,
    "consumed" TIMESTAMPTZ(6),
    "invalidated" TIMESTAMPTZ(6),

    CONSTRAINT "token_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "throttle" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "scope" VARCHAR(32) NOT NULL,
    "subject_mac" BYTEA NOT NULL,
    "window_start" TIMESTAMPTZ(6) NOT NULL,
    "hits" INTEGER NOT NULL,
    "blocked_until" TIMESTAMPTZ(6),

    CONSTRAINT "throttle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_event" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actor" UUID,
    "action" VARCHAR(48) NOT NULL,
    "target_kind" VARCHAR(32) NOT NULL,
    "target_id" UUID,
    "request_id" UUID NOT NULL,
    "outcome" VARCHAR(16) NOT NULL,
    "detail" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "audit_event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "language" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "code" VARCHAR(24) NOT NULL,
    "label" VARCHAR(64) NOT NULL,

    CONSTRAINT "language_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rev" INTEGER NOT NULL,
    "editor" UUID NOT NULL,
    "max_time_ms" INTEGER NOT NULL,
    "max_memory_mib" INTEGER NOT NULL,
    "ai_enabled" BOOLEAN NOT NULL,
    "email_options" JSONB NOT NULL,
    "runs_per_min" INTEGER NOT NULL,
    "pool_limits" JSONB NOT NULL,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "account_role_state_idx" ON "account"("role", "state");

-- CreateIndex
CREATE UNIQUE INDEX "identity_email_key_key" ON "identity"("email_key");

-- CreateIndex
CREATE UNIQUE INDEX "identity_user_key" ON "identity"("user");

-- CreateIndex
CREATE UNIQUE INDEX "session_digest_key" ON "session"("digest");

-- CreateIndex
CREATE INDEX "session_user_expires_id_idx" ON "session"("user", "expires", "id");

-- CreateIndex
CREATE UNIQUE INDEX "token_digest_key" ON "token"("digest");

-- CreateIndex
CREATE INDEX "token_user_purpose_expires_id_idx" ON "token"("user", "purpose", "expires", "id");

-- CreateIndex
CREATE UNIQUE INDEX "throttle_scope_subject_mac_key" ON "throttle"("scope", "subject_mac");

-- CreateIndex
CREATE INDEX "audit_event_action_created_at_id_idx" ON "audit_event"("action", "created_at", "id");

-- CreateIndex
CREATE INDEX "audit_event_actor_created_at_id_idx" ON "audit_event"("actor", "created_at", "id");

-- CreateIndex
CREATE INDEX "audit_event_target_kind_target_id_idx" ON "audit_event"("target_kind", "target_id");

-- CreateIndex
CREATE UNIQUE INDEX "language_code_key" ON "language"("code");

-- CreateIndex
CREATE UNIQUE INDEX "settings_rev_key" ON "settings"("rev");

-- CreateIndex
CREATE INDEX "settings_editor_idx" ON "settings"("editor");

-- AddForeignKey
ALTER TABLE "identity" ADD CONSTRAINT "identity_user_fkey" FOREIGN KEY ("user") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_user_fkey" FOREIGN KEY ("user") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "token" ADD CONSTRAINT "token_user_fkey" FOREIGN KEY ("user") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "audit_event" ADD CONSTRAINT "audit_event_actor_fkey" FOREIGN KEY ("actor") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "settings" ADD CONSTRAINT "settings_editor_fkey" FOREIGN KEY ("editor") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE account ADD CHECK (role IN ('Admin','Teacher','Student') AND rev>0
 AND state IN ('invited','pending','active','disabled','deletion_pending'));
ALTER TABLE identity ADD CHECK (email_key=lower(btrim(email)) AND email_key<>''
 AND (password_hash IS NULL OR password_hash LIKE '$argon2id$%'));
ALTER TABLE session ADD CHECK (expires>created_at AND account_rev>0 AND octet_length(digest)=32);
ALTER TABLE token ADD CHECK (expires>created_at AND account_rev>0 AND octet_length(digest)=32
 AND purpose IN ('invite','verify','reset') AND num_nonnulls(consumed,invalidated)<=1);
ALTER TABLE throttle ADD CHECK (hits>=0 AND octet_length(subject_mac)=32);
ALTER TABLE settings ADD CHECK (rev>0 AND max_time_ms>0 AND max_memory_mib>0 AND runs_per_min>0
 AND jsonb_typeof(email_options)='object' AND jsonb_typeof(pool_limits)='object');
ALTER TABLE audit_event ADD CHECK (detail='{}'::jsonb AND outcome IN ('allowed','denied'));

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
  EXECUTE format('GRANT SELECT, INSERT ON account, identity, session, token, throttle TO %I',runtime);
  EXECUTE format('GRANT UPDATE (rev,state,verified_at) ON account TO %I',runtime);
  EXECUTE format('GRANT UPDATE (password_hash) ON identity TO %I',runtime);
  EXECUTE format('GRANT UPDATE (revoked) ON session TO %I',runtime);
  EXECUTE format('GRANT UPDATE (consumed,invalidated) ON token TO %I',runtime);
  EXECUTE format('GRANT UPDATE (blocked_until,hits,window_start) ON throttle TO %I',runtime);
  EXECUTE format('GRANT INSERT ON audit_event TO %I',runtime);
  EXECUTE format('GRANT SELECT ON language, settings TO %I',runtime);
END
$grants$;
COMMIT;
