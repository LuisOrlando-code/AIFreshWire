-- Schedule the AIFreshWire editorial pipeline from Supabase Cron.
--
-- Safe: this only creates or updates a pg_cron job. It does not publish
-- drafts directly from SQL; the Next.js route still enforces authorization
-- and publishability checks before scheduling or publishing anything.
--
-- Before applying in production, store a Vault secret named:
--   aifreshwire_cron_bearer
--
-- The value must match CRON_SECRET in the deployed AIFreshWire environment.
-- If that secret is missing, this job falls back to aifreshwire_ingest_bearer
-- for projects that intentionally use one shared cron bearer.

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema public;
create extension if not exists supabase_vault with schema vault;

do $$
declare
  existing_job_id bigint;
  cron_command text := $cmd$
    select net.http_get(
      url := 'https://ai-fresh-wire.vercel.app/api/cron/editorial-pipeline',
      headers := jsonb_build_object(
        'Authorization',
        'Bearer ' || coalesce(
          (
            select decrypted_secret
            from vault.decrypted_secrets
            where name = 'aifreshwire_cron_bearer'
            limit 1
          ),
          (
            select decrypted_secret
            from vault.decrypted_secrets
            where name = 'aifreshwire_ingest_bearer'
            limit 1
          )
        )
      ),
      timeout_milliseconds := 120000
    );
  $cmd$;
begin
  select jobid
  into existing_job_id
  from cron.job
  where jobname = 'invoke-aifreshwire-editorial-pipeline'
  limit 1;

  if existing_job_id is null then
    perform cron.schedule(
      'invoke-aifreshwire-editorial-pipeline',
      '30 13,16,20 * * *',
      cron_command
    );
  else
    perform cron.alter_job(
      job_id := existing_job_id,
      schedule := '30 13,16,20 * * *',
      command := cron_command,
      active := true
    );
  end if;
end
$$;
