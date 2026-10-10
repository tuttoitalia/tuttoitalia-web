# tuttoitalia-web

Ricostruzione di **www.tuttoitalia.ch** come **sito statico Next.js** (indipendente da Webflow),
veloce, mobile-first, ospitabile su **Hostpoint**, integrato con **my.tuttoitalia.ch** (Supabase).

## Architettura
- **Frontend**: Next.js (App Router) con `output: 'export'` → HTML/CSS/JS statici in `out/`.
- **Contenuti**: 749 articoli (IT/DE/FR/EN) + categorie/autori, esportati da Webflow in `content/*.json`.
  In futuro la fonte diventa **Supabase** (`web_articoli`, vedi `supabase-schema.sql`).
- **Dinamica** (banner, preventivi): il sito statico chiama le **API di my.tuttoitalia.ch**
  (`NEXT_PUBLIC_ADMIN_URL`). Nessun server Node su Hostpoint.
- **Banner**: componente `BannerSlot` → `GET /api/pubblico/banner?slot=…` sulla piattaforma;
  supporta jpeg/gif/png e video, con tracking impression/click.

## Sviluppo
```bash
npm install
npm run dev      # http://localhost:3005
npm run build    # genera il sito statico in out/
```

## Pagine
- `/` home IT (hero, ultime, sezioni per rubrica)
- `/rubrica/[slug]` — 40 rubriche (10 topic × 4 lingue)
- `/rubrica/[slug]/pagina/[n]` (n da 2): archivio delle rubriche con più di 67 notizie, 60 notizie a pagina, ognuna con il suo mosaico di banner; la pagina 1 è `/rubrica/[slug]` (`lib/rubrica-pagine.ts`)
- `/news/[slug]` — 749 articoli (SEO + canonical + OG)
- `/pubblicita` (preventivo self-service), `/chi-siamo`, `/contatti`, `/concorsi`

## Deploy su Hostpoint (piano)
1. GitHub Action: `npm ci && npm run build`, poi upload `out/` via FTP su Hostpoint.
2. Puntare il DNS di tuttoitalia.ch da Webflow a Hostpoint.
3. **301 redirect** dagli URL Webflow ai nuovi (mantiene la SEO).

## TODO (fase successiva)
- [ ] Eseguire `supabase-schema.sql` (tabelle `web_articoli`, `web_banner`).
- [ ] Importer `content/*.json` → Supabase + migrazione immagini su Supabase Storage.
- [ ] API pubblica banner + gestione campagne banner (jpeg/gif/png/video) su my.tuttoitalia.ch.
- [ ] Route localizzate `/de` `/fr` `/en` con nav localizzata.
- [ ] Design 1:1 con le grafiche fornite; ricerca; newsletter.
- [ ] GitHub Action di build+deploy FTP (servono le credenziali FTP Hostpoint).
