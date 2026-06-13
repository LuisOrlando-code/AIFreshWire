-- Secure and harden the Supabase-hosted ingestion cron.
--
-- This migration intentionally does not create or rotate the secret value.
-- Before applying it, ensure Supabase Vault contains a secret named:
--   aifreshwire_ingest_bearer
--
-- The secret value must match CRON_SECRET or INGEST_SECRET in the deployed
-- AIFreshWire environment.

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema public;
create extension if not exists supabase_vault with schema vault;

do $$
declare
  existing_job_id bigint;
  cron_command text := $cmd$
    select net.http_get(
      url := 'https://ai-fresh-wire.vercel.app/api/ingest',
      headers := jsonb_build_object(
        'Authorization',
        'Bearer ' || (
          select decrypted_secret
          from vault.decrypted_secrets
          where name = 'aifreshwire_ingest_bearer'
          limit 1
        )
      ),
      timeout_milliseconds := 120000
    );
  $cmd$;
begin
  select jobid
  into existing_job_id
  from cron.job
  where jobname = 'invoke-aifreshwire-ingestion'
  limit 1;

  if existing_job_id is null then
    perform cron.schedule(
      'invoke-aifreshwire-ingestion',
      '*/15 * * * *',
      cron_command
    );
  else
    perform cron.alter_job(
      job_id := existing_job_id,
      schedule := '*/15 * * * *',
      command := cron_command,
      active := true
    );
  end if;
end
$$;
