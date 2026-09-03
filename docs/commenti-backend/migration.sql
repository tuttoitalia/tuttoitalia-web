-- ============================================================
-- TUTTOITALIA — Commenti dei lettori + membri del sito (public)
-- Esegui UNA VOLTA nell'SQL Editor di Supabase (my.tuttoitalia.ch).
-- ADDITIVA: non tocca profiles/auth.users/clienti/membri esistenti.
-- Le tabelle sono raggiunte SOLO dagli endpoint /api/pubblico/* con la
-- service_role key; il pubblico legge solo i commenti approvati.
-- ============================================================

-- Membri del SITO (lettori che commentano). Separati da profiles/clienti:
-- qui non ci sono ruoli gestionali. Password con scrypt nativo di Node
-- (nessuna dipendenza esterna): pass_hash = "salthex:hashhex".
create table if not exists public.commenti_utenti (
  id          uuid primary key default gen_random_uuid(),
  email       text not null unique,
  nome        text not null,
  pass_hash   text not null,
  bloccato    boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Spunto della redazione per articolo (facoltativo, uno per slug).
-- Se non c'è, il sito mostra un invito generico localizzato.
create table if not exists public.commenti_spunti (
  articolo    text primary key,
  testo       text not null,
  updated_at  timestamptz not null default now()
);

-- Commenti. "articolo" = slug della pagina sul sito statico.
-- parent_id != null → risposta annidata. redazione=true → post della
-- Redazione (badge, mai un finto lettore). approvato=false → in moderazione.
create table if not exists public.commenti (
  id          uuid primary key default gen_random_uuid(),
  articolo    text not null,
  utente_id   uuid references public.commenti_utenti(id) on delete set null,
  nome        text not null,
  testo       text not null,
  parent_id   uuid references public.commenti(id) on delete cascade,
  su          integer not null default 0,
  giu         integer not null default 0,
  approvato   boolean not null default true,
  redazione   boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists commenti_articolo_idx on public.commenti (articolo, created_at);
create index if not exists commenti_parent_idx  on public.commenti (parent_id);

-- Contatori "La tua opinione conta" (pollici su/giù) per articolo.
create table if not exists public.reazioni_articolo (
  articolo    text primary key,
  su          integer not null default 0,
  giu         integer not null default 0
);

-- Incremento atomico dei pollici articolo (upsert + somma lato DB).
create or replace function public.reazione_articolo_add(p_articolo text, p_voto text)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.reazioni_articolo (articolo, su, giu)
  values (p_articolo, case when p_voto='su' then 1 else 0 end, case when p_voto='giu' then 1 else 0 end)
  on conflict (articolo) do update
    set su  = public.reazioni_articolo.su  + case when p_voto='su'  then 1 else 0 end,
        giu = public.reazioni_articolo.giu + case when p_voto='giu' then 1 else 0 end;
end $$;

-- Incremento atomico dei pollici su un singolo commento.
create or replace function public.reazione_commento_add(p_id uuid, p_voto text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.commenti
     set su  = su  + case when p_voto='su'  then 1 else 0 end,
         giu = giu + case when p_voto='giu' then 1 else 0 end
   where id = p_id;
end $$;

-- ── RLS: tutto chiuso al pubblico diretto. Gli endpoint usano la
--    service_role (bypassa RLS). Niente accesso anon/authenticated. ──
alter table public.commenti_utenti    enable row level security;
alter table public.commenti_spunti     enable row level security;
alter table public.commenti            enable row level security;
alter table public.reazioni_articolo   enable row level security;

drop policy if exists "service_all_utenti"  on public.commenti_utenti;
drop policy if exists "service_all_spunti"   on public.commenti_spunti;
drop policy if exists "service_all_commenti" on public.commenti;
drop policy if exists "service_all_reazioni" on public.reazioni_articolo;

create policy "service_all_utenti"  on public.commenti_utenti  for all to service_role using (true) with check (true);
create policy "service_all_spunti"   on public.commenti_spunti   for all to service_role using (true) with check (true);
create policy "service_all_commenti" on public.commenti          for all to service_role using (true) with check (true);
create policy "service_all_reazioni" on public.reazioni_articolo for all to service_role using (true) with check (true);
