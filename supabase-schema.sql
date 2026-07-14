-- ============================================================================
-- tuttoitalia-web — Schema Supabase (da eseguire nel SQL editor di Supabase)
-- Abilita: (1) contenuti articoli indipendenti da Webflow, (2) ad-server banner.
-- Tutto in tabelle prefissate `web_` per non toccare le tabelle della piattaforma.
-- ============================================================================

-- ── 1) ARTICOLI (contenuti del sito) ────────────────────────────────────────
create table if not exists web_articoli (
  id            text primary key,           -- id importato da Webflow o uuid
  slug          text unique not null,
  lang          text not null default 'it', -- it / de / fr / en
  title         text not null,
  subtitle      text,
  body          text,                        -- HTML
  data          timestamptz,
  category_slug text,
  category_name text,
  author        text,
  thumb         text,
  image         text,
  video         text,
  gallery       jsonb not null default '[]',
  featured      boolean not null default false,
  featured_mobile boolean not null default false,
  pubblicato    boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists idx_web_articoli_lang_data on web_articoli (lang, data desc);
create index if not exists idx_web_articoli_cat on web_articoli (category_slug);

create table if not exists web_categorie (
  id   text primary key,
  name text not null,
  slug text unique not null,
  lang text not null default 'it'
);

-- ── 2) AD-SERVER BANNER ─────────────────────────────────────────────────────
-- Gestiti da my.tuttoitalia.ch; serviti al sito statico via /api/pubblico/banner.
create table if not exists web_banner (
  id          uuid primary key default gen_random_uuid(),
  campagna_id uuid,                          -- opzionale: collega a campaigns
  nome        text,
  slot        text not null,                 -- home-leaderboard, rubrica-leaderboard, articolo-top, sidebar…
  tipo        text not null default 'image', -- 'image' (jpeg/gif/png) | 'video' (mp4/webm)
  media_url   text not null,                 -- URL del file (Supabase Storage)
  href        text,                          -- destinazione del click
  alt         text,
  peso        int  not null default 1,       -- rotazione ponderata tra banner dello stesso slot
  attivo      boolean not null default true,
  data_inizio date,
  data_fine   date,
  impressions bigint not null default 0,
  clicks      bigint not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists idx_web_banner_slot on web_banner (slot, attivo);

-- Increment atomici per impression/click (usati dagli endpoint pubblici)
create or replace function web_banner_impression(bid uuid) returns void language sql as $$
  update web_banner set impressions = impressions + 1 where id = bid;
$$;
create or replace function web_banner_click(bid uuid) returns void language sql as $$
  update web_banner set clicks = clicks + 1 where id = bid;
$$;

-- NB: RLS non abilitata su queste tabelle → l'accesso passa solo dagli endpoint
-- server (service role) della piattaforma e dall'import. Se abiliti RLS, aggiungi
-- policy di sola lettura pubblica su web_articoli/web_categorie/web_banner.
