-- Retarget Supabase-hosted ingestion cron to the canonical production domain.
--
-- Root cause: the prior cron migration called the generated Vercel domain
-- `https://ai-fresh-wire.vercel.app/api/ingest`. The production site now lives
-- at `https://www.aifreshwire.com`, so the scheduled database job should call
-- the canonical domain with the same Vault-backed bearer secret.

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema public;
create extension if not exists supabase_vault with schema vault;

do $$
declare
  existing_job_id bigint;
  cron_command text := $cmd$
    select net.http_get(
      url := 'https://www.aifreshwire.com/api/ingest',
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
