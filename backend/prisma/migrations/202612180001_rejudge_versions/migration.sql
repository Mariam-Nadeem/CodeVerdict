BEGIN;
CREATE UNIQUE INDEX execution_job_non_rejudge_key
 ON execution_job(kind,logical_key) WHERE kind <> 'rejudge';
CREATE UNIQUE INDEX execution_job_rejudge_version_key
 ON execution_job(logical_key,version) WHERE kind = 'rejudge';
DROP INDEX execution_job_kind_logical_key_key;
COMMIT;
