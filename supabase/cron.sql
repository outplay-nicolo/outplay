-- OUTPLAY · aggiornamento automatico dei risultati ogni 5 minuti (un campionato al minuto).
-- Prima: Database → Extensions → attiva pg_cron e pg_net.
-- Sostituisci PROGETTO e SEGRETO (lo stesso messo in CRON_SECRET della funzione).
select cron.schedule('live-sa', '0-59/5 * * * *', $$ select net.http_post(url := 'https://PROGETTO.supabase.co/functions/v1/live-sync?lg=sa', headers := '{"x-cron-secret":"SEGRETO"}'::jsonb) $$);
select cron.schedule('live-pl', '1-59/5 * * * *', $$ select net.http_post(url := 'https://PROGETTO.supabase.co/functions/v1/live-sync?lg=pl', headers := '{"x-cron-secret":"SEGRETO"}'::jsonb) $$);
select cron.schedule('live-ll', '2-59/5 * * * *', $$ select net.http_post(url := 'https://PROGETTO.supabase.co/functions/v1/live-sync?lg=ll', headers := '{"x-cron-secret":"SEGRETO"}'::jsonb) $$);
select cron.schedule('live-bl', '3-59/5 * * * *', $$ select net.http_post(url := 'https://PROGETTO.supabase.co/functions/v1/live-sync?lg=bl', headers := '{"x-cron-secret":"SEGRETO"}'::jsonb) $$);
select cron.schedule('live-l1', '4-59/5 * * * *', $$ select net.http_post(url := 'https://PROGETTO.supabase.co/functions/v1/live-sync?lg=l1', headers := '{"x-cron-secret":"SEGRETO"}'::jsonb) $$);
