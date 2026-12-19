-- OUTPLAY · regole v2: tornei, regali, amici, messaggi privati.
-- Ognuno scrive solo documenti che finiscono col proprio id (o id-qualcosa).
create or replace function public.op_can_write(p text) returns boolean language sql stable as $$
  select p = 'players/' || auth.uid()::text
      or p = 'chat/' || auth.uid()::text
      or p like 'data/users/' || auth.uid()::text || '/%'
      or p ~ ('^tourn/[0-9]{4}w[0-9]{1,2}/' || auth.uid()::text || '$')
      or p ~ ('^gifts/[0-9a-f-]{36}/' || auth.uid()::text || '-[0-9]+$')
      or p ~ ('^fr/[0-9a-f-]{36}/' || auth.uid()::text || '$')
      or p ~ ('^dm/[0-9a-f-]{36}/' || auth.uid()::text || '-[0-9]+$')
      or p ~ ('^pub/' || auth.uid()::text || '-[0-9]+$')
$$;
drop policy if exists docs_insert on public.docs;
create policy docs_insert on public.docs for insert to authenticated with check (public.op_can_write(path));
drop policy if exists docs_update on public.docs;
create policy docs_update on public.docs for update to authenticated using (public.op_can_write(path)) with check (public.op_can_write(path));
drop policy if exists docs_delete on public.docs;
create policy docs_delete on public.docs for delete to authenticated using (owner = auth.uid());
-- messaggi privati e regali: li legge solo chi li manda o chi li riceve
drop policy if exists docs_read on public.docs;
create policy docs_read on public.docs for select to authenticated using (
  (path not like 'data/users/%' and path not like 'dm/%' and path not like 'gifts/%')
  or split_part(path, '/', 3) = auth.uid()::text
  or ((path like 'dm/%' or path like 'gifts/%') and (split_part(path, '/', 2) = auth.uid()::text or owner = auth.uid()))
);
select 'ok' as regole;
