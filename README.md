# OUTPLAY · versione web

App statica (nessuna compilazione) + Supabase per database, accesso e partite online in tempo reale.

## File
- `index.html`, `app.js`, `g_*.js`, `games.css`, `data*.js`: l'app e i giochi
- `platform.js`: collega l'app a Supabase (database, utenti, stanze online)
- `config.js`: indirizzo del progetto Supabase e chiave pubblica "anon"
- `supabase/schema.sql`: tabella e regole di sicurezza
- `supabase/functions/live-sync`: risultati e classifiche da football-data.org
- `supabase/cron.sql`: aggiornamento automatico ogni 5 minuti

## Messa online (una volta)
1. Supabase → SQL Editor: esegui `supabase/schema.sql`
2. Supabase → Authentication → Sign In / Providers: attiva **Anonymous sign-ins**
3. Supabase → Edge Functions: crea `live-sync` con il codice della cartella; in Secrets aggiungi `FOOTBALL_DATA_TOKEN` e `CRON_SECRET`
4. Supabase → Database → Extensions: attiva `pg_cron` e `pg_net`, poi esegui `supabase/cron.sql` con i valori veri
5. Metti in `config.js` l'indirizzo del progetto e la chiave anon (Project Settings → API)
6. Vercel → New Project → importa il repository GitHub → Deploy (nessuna impostazione di build)

Da quel momento ogni modifica caricata su GitHub va online da sola.
