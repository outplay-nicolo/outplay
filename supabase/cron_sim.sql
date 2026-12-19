-- OUTPLAY · estrazioni roulette e corse dei cavalli: la funzione sim gira ogni minuto
select cron.schedule('sim', '* * * * *', $$ select net.http_post(url := 'https://wjibqshzoboepxpzgojv.supabase.co/functions/v1/sim', headers := jsonb_build_object('Authorization', 'Bearer ' || 'ANON_KEY'), body := '{}'::jsonb) $$);
