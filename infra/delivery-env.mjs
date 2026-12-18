// Run with Node in a container and redirect stdout to a NEW private file.
import { randomBytes } from "node:crypto";
const secret = () => randomBytes(32).toString("hex");
const values = {
  POSTGRES_USER: "codeverdict",
  POSTGRES_DB: "codeverdict",
  TEST_POSTGRES_USER: "codeverdict_test",
  POSTGRES_MIGRATION_USER: "cv_migrator",
  POSTGRES_APP_USER: "cv_app",
  TEST_POSTGRES_MIGRATION_USER: "cv_test_migrator",
  TEST_POSTGRES_APP_USER: "cv_test_app",
  DB_POOL_MAX: 5,
  DB_CONNECT_TIMEOUT_MS: 3000,
  DB_STATEMENT_TIMEOUT_MS: 3000,
  DB_IDLE_TIMEOUT_MS: 10000,
  DB_HEALTH_TIMEOUT_MS: 1000,
  DB_HEALTH_TTL_MS: 1000,
  SHUTDOWN_TIMEOUT_MS: 10000,
  DB_STARTUP_RETRY_MS: 15000,
  ADMIN_EMAIL: "admin@example.test",
  DEMO_OPENS: new Date().toISOString(),
  DEMO_CLOSES: new Date(Date.now() + 86400000).toISOString(),
};
for (const name of [
  "AUTH_MAC_KEY",
  "MAIL_KEY",
  "CASE_KEY",
  "ADMIN_PASSWORD",
  "DEMO_CODE",
  "POSTGRES_PASSWORD",
  "TEST_POSTGRES_PASSWORD",
  "POSTGRES_MIGRATION_PASSWORD",
  "TEST_POSTGRES_MIGRATION_PASSWORD",
  "POSTGRES_APP_PASSWORD",
  "TEST_POSTGRES_APP_PASSWORD",
])
  values[name] = secret();
for (let i = 1; i <= 12; i++)
  values[i <= 2 ? "DEMO_TEACHER_" + i : "DEMO_STUDENT_" + (i - 2)] = secret();
for (const [key, value] of Object.entries(values))
  console.log(key + "=" + value);
