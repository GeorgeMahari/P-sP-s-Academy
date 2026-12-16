-- PâsPâs Academy: schema Supabase (PostgreSQL).
-- Rulează o singură dată în Supabase → SQL Editor → New query → Run.
--
-- Utilizatorii (email + parola criptată) sunt în tabelul intern Supabase auth.users:
-- nu trebuie creat nimic pentru ei. Aici e doar progresul, un rând per utilizator.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,   -- tot progresul: răspunsuri, sesiuni, serii, realizări, nume
  updated_at timestamptz not null default now()
);

-- Fiecare utilizator își vede și își modifică doar propriul rând.
alter table public.progress enable row level security;

create policy "progress: citire proprie" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "progress: inserare proprie" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "progress: actualizare proprie" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant select, insert, update on public.progress to authenticated;
