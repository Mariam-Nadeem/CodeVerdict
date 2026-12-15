import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

const input = {
  ADMIN_USER: 'codeverdict_test',
  TARGET_DB: 'codeverdict_test',
  MIGRATOR: 'cv_test_migrator',
  RUNTIME: 'cv_test_app',
  ADMIN_SECRET: 'a'.repeat(64),
  MIGRATION_SECRET: 'b'.repeat(64),
  RUNTIME_SECRET: 'c'.repeat(64),
};
it('rejects invalid job input before any client or SQL access without tracing credentials', () => {
  for (const override of [
    { TARGET_DB: 'codeverdict' },
    { ADMIN_USER: 'codeverdict' },
    { MIGRATOR: 'cv_migrator' },
    { RUNTIME: 'cv_test_app;' },
    { ADMIN_SECRET: '' },
    { MIGRATION_SECRET: input.RUNTIME_SECRET },
    { RUNTIME_SECRET: 'D'.repeat(64) },
    { RUNTIME_SECRET: 'x\n' + input.RUNTIME_SECRET },
    { PGHOSTADDR: '127.0.0.1' },
  ]) {
    const result = spawnSync(
      '/bin/sh',
      ['-x', '../infra/postgres/provision.sh', 'test'],
      {
        env: { ...input, ...override, PATH: '/usr/bin:/bin' },
        encoding: 'utf8',
      },
    );
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toMatch(
      /^(?:\+ set \+x\n)?Provisioning rejected\. Check target, policy and authentication\.\n$/,
    );
  }
});
it('rejects changed network, credentials, mount, target or development storage in the test model', () => {
  const result = spawnSync(process.execPath, ['--input-type=module', '-'], {
    env: {},
    encoding: 'utf8',
    input: `
 import {inspectTarget} from './scripts/verify-db-target.mjs';
 const settings={TEST_POSTGRES_USER:'codeverdict_test',TEST_POSTGRES_PASSWORD:'a'.repeat(64),TEST_POSTGRES_APP_USER:'cv_test_app',TEST_POSTGRES_APP_PASSWORD:'c'.repeat(64),TEST_POSTGRES_MIGRATION_USER:'cv_test_migrator',TEST_POSTGRES_MIGRATION_PASSWORD:'b'.repeat(64),POSTGRES_PASSWORD:'d'.repeat(64)};
 const shared={image:'postgres:17.12-bookworm',networks:{testing:null}};
 const db={...shared,environment:{POSTGRES_DB:'codeverdict_test',POSTGRES_USER:'codeverdict_test',POSTGRES_PASSWORD:settings.TEST_POSTGRES_PASSWORD},tmpfs:['/var/lib/postgresql/data'],ports:[{host_ip:'127.0.0.1',published:'5433',target:5432}]};
 const job={...shared,user:'postgres',read_only:true,restart:'no',cap_drop:['ALL'],security_opt:['no-new-privileges:true'],environment:${JSON.stringify(input)},entrypoint:['/bin/sh','/policy/provision.sh'],command:['test'],depends_on:{'db-test':{condition:'service_healthy'}},volumes:[{source:${JSON.stringify(resolve('../infra/postgres'))},type:'bind',target:'/policy',read_only:true}]};
 const model={services:{'db-test':db,'db-test-provision':job},networks:{testing:{internal:true}}};
 inspectTarget(model,settings,'test');
 for(const change of [
 (d)=>d.volumes=[{source:'postgres_data'}],
 (d)=>d.networks={development:null},
 (d)=>d.ports[0].published='5432',
 (d,j)=>j.environment.ADMIN_SECRET=settings.POSTGRES_PASSWORD,
 (d,j)=>j.command=['development'],
 (d,j)=>j.volumes[0].source='/var/run/docker.sock',
 (d,j)=>j.env_file=['.env'],
 (d,j)=>j.environment.EXTRA='wrong',
 (d,j)=>j.environment.TARGET_DB='codeverdict']){
 const copy=structuredClone(model);
 change(copy.services['db-test'],copy.services['db-test-provision']);
 try {inspectTarget(copy,settings,'test');process.exit(2)} catch(e){if(e.message!=='Database target rejected.')process.exit(3)}
 }
 `,
  });
  expect(result.status).toBe(0);
  expect(result.stderr + result.stdout).toBe('');
});
it('keeps creation locked, audited and free of plaintext SQL passwords', () => {
  const sql = readFileSync('../infra/postgres/provision.sql', 'utf8');
  expect(sql).toMatch(
    /BEGIN;[\s\S]+pg_advisory_xact_lock[\s\S]+verify-privileges.sql[\s\S]+CREATE ROLE[\s\S]+verify-privileges.sql[\s\S]+COMMIT;/,
  );
  expect(sql).not.toMatch(/_SECRET|DROP |REASSIGN |ALTER ROLE/i);
  expect(sql.match(/\\password /g)).toHaveLength(2);
});
