-- OUTPLAY · database (Supabase). Da incollare una volta in SQL Editor → Run.

create table if not exists public.docs (
  path text primary key,
  coll text not null,
  owner uuid default auth.uid(),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create index if not exists docs_coll_idx on public.docs (coll);

alter table public.docs enable row level security;
grant select, insert, update on public.docs to authenticated;
grant all on public.docs to service_role;

-- Lettura: tutto è pubblico per chi ha fatto l'accesso, tranne i dati privati di ognuno (data/users/<id>/...)
drop policy if exists docs_read on public.docs;
create policy docs_read on public.docs for select to authenticated
  using (path not like 'data/users/%' or split_part(path, '/', 3) = auth.uid()::text);

-- Scrittura: ognuno solo il proprio profilo, la propria chat e i propri dati privati.
-- I risultati live (live/...) li scrive solo il server.
drop policy if exists docs_insert on public.docs;
create policy docs_insert on public.docs for insert to authenticated
  with check (path = 'players/' || auth.uid()::text or path = 'chat/' || auth.uid()::text or path like 'data/users/' || auth.uid()::text || '/%');
drop policy if exists docs_update on public.docs;
create policy docs_update on public.docs for update to authenticated
  using (path = 'players/' || auth.uid()::text or path = 'chat/' || auth.uid()::text or path like 'data/users/' || auth.uid()::text || '/%')
  with check (path = 'players/' || auth.uid()::text or path = 'chat/' || auth.uid()::text or path like 'data/users/' || auth.uid()::text || '/%');

-- Aggiornamenti in tempo reale
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;
