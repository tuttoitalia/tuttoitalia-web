// Esporta gli eventi FUTURI da Supabase → content/eventi.json (consumato al build
// statico da lib/eventi.ts). Gira PRIMA di `next build` (vedi package.json).
//
// Filtri: data di inizio >= oggi, attivo, non cancellati, non annullati.
// Usa la SERVICE ROLE key (solo lato build, mai spedita al client): la tabella
// events ha RLS che blocca l'anon.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, '..')

// --- carica .env.local (semplice) con fallback a process.env (per la CI) ---
function loadEnv() {
  const f = path.join(ROOT, '.env.local')
  if (fs.existsSync(f)) {
    for (const line of fs.readFileSync(f, 'utf-8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  }
}
loadEnv()

const SB = process.env.NEXT_PUBLIC_SUPABASE_URL
// Chiave PUBLISHABLE (pubblica, sola lettura via RLS): niente segreti nel build.
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY
const OUT = path.join(ROOT, 'content', 'eventi.json')

if (!SB || !KEY) {
  console.error('[export-eventi] Mancano NEXT_PUBLIC_SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY')
  if (fs.existsSync(OUT)) { console.warn('[export-eventi] Uso il content/eventi.json esistente.'); process.exit(0) }
  process.exit(1)
}

// oggi in formato YYYY-MM-DD (fuso locale del build server: va bene per un taglio giornaliero)
const today = new Date().toISOString().slice(0, 10)

const COLS = [
  'id', 'base44_id', 'title', 'date', 'data_inizio_iso', 'data_fine_iso', 'orario',
  'location', 'venue', 'indirizzo_venue', 'paese', 'geo_lat', 'geo_lng',
  'categoria', 'descrizione', 'poster_url', 'immagine_url', 'immagine_header_upload',
  'ticket_url_esterno1', 'ticket_url_esterno2', 'ticket_info_altro', 'prezzo_biglietto',
  'is_sold_out', 'is_ingresso_libero', 'is_media_partner', 'is_ultimi_biglietti',
  'stato_evento', 'seo_title', 'seo_description', 'created_at',
].join(',')

// "NEW": eventi aggiunti negli ultimi 6 giorni (soglia scelta per escludere gli
// import in blocco storici e badge-are solo gli eventi davvero recenti)
const NUOVO_CUTOFF = Date.now() - 6 * 24 * 3600 * 1000

function slugify(s) {
  return (s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '') // toglie gli accenti combinanti
    .toLowerCase()
    .replace(/[‘’'`´]/g, '') // apostrofi vari
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
}
const bool = (v) => v === true || v === 'True' || v === 'true' || v === 't'
const clean = (v) => (v == null ? null : String(v).trim() || null)

// Il campo `paese` di Supabase è inaffidabile (alcuni eventi esteri sono marcati
// "Svizzera"). Ricaviamo il paese REALE dalle coordinate, con bounding box.
// Ordine: prima i casi piccoli/inclusi (Monaco), poi la Svizzera, poi il resto.
// [nome, latMin, latMax, lngMin, lngMax]
const COUNTRY_BBOX = [
  ['Monaco', 43.71, 43.76, 7.40, 7.45],
  ['Svizzera', 45.80, 47.90, 5.90, 10.60],
  ['Austria', 46.30, 49.10, 9.50, 17.20],
  ['Germania', 47.20, 55.10, 5.80, 15.10],
  ['Italia', 36.60, 47.10, 6.60, 18.60],
  ['Francia', 41.30, 51.10, -5.20, 8.30],
  ['Belgio', 49.50, 51.55, 2.50, 6.41],
  ['Paesi Bassi', 50.75, 53.70, 3.30, 7.23],
  ['Lussemburgo', 49.44, 50.19, 5.72, 6.53],
  ['Spagna', 36.00, 43.80, -9.30, 3.35],
  ['Regno Unito', 49.90, 59.50, -8.20, 1.80],
  ['Svezia', 55.30, 69.10, 11.10, 24.20],
  ['Norvegia', 57.90, 71.20, 4.60, 31.10],
  ['Estonia', 57.50, 59.70, 21.80, 28.20],
  ['Lettonia', 55.70, 58.10, 20.90, 28.24],
  ['USA', 24.50, 49.40, -125.00, -66.90],
  ['Canada', 41.70, 70.00, -141.00, -52.00],
  ['Messico', 14.50, 32.72, -118.40, -86.70],
  ['Costa Rica', 8.00, 11.22, -85.95, -82.55],
  ['Colombia', -4.23, 12.50, -79.00, -66.90],
  ['Perù', -18.40, -0.03, -81.35, -68.65],
  ['Cile', -55.98, -17.50, -75.65, -66.40],
  ['Argentina', -55.05, -21.78, -73.60, -53.60],
  ['Brasile', -33.75, 5.27, -74.00, -34.80],
]
function paeseDaCoord(lat, lng) {
  if (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng)) return null
  for (const [nome, y0, y1, x0, x1] of COUNTRY_BBOX) {
    if (lat >= y0 && lat <= y1 && lng >= x0 && lng <= x1) return nome
  }
  return null
}
const inSvizzera = (lat, lng) =>
  lat != null && lng != null && lat >= 45.8 && lat <= 47.9 && lng >= 5.9 && lng <= 10.6

// Logica robusta per il paese reale:
// 1) coordinate dentro la Svizzera → Svizzera (batte un `paese` sbagliato);
// 2) `paese` estero esplicito → fidati (Canada, USA, Belgio… sono corretti nei dati,
//    ed evita l'overlap dei bbox tra paesi lontani);
// 3) `paese` = Svizzera ma coordinate estere (i 14 casi europei sbagliati) → bbox;
// 4) niente coordinate → `paese` o Svizzera.
function determinaPaese(lat, lng, paeseRaw) {
  if (inSvizzera(lat, lng)) return 'Svizzera'
  const p = clean(paeseRaw)
  if (p && p !== 'Svizzera') return p
  return paeseDaCoord(lat, lng) || p || 'Svizzera'
}

async function fetchAll() {
  const rows = []
  const pageSize = 1000
  for (let from = 0; ; from += pageSize) {
    const to = from + pageSize - 1
    const url = `${SB}/rest/v1/events?select=${COLS}`
      + `&date=gte.${today}&attivo=eq.True&deleted_at=is.null&stato_evento=neq.Annullato`
      + `&order=date.asc`
    const res = await fetch(url, {
      headers: { apikey: KEY, Range: `${from}-${to}`, Prefer: 'count=exact' },
    })
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`)
    const batch = await res.json()
    rows.push(...batch)
    if (batch.length < pageSize) break
  }
  return rows
}

function toEvento(r, usedSlugs) {
  // slug leggibile e unico: titolo-città-data
  let base = slugify(`${r.title}-${r.location || ''}-${r.date || ''}`) || slugify(r.id)
  let slug = base, n = 2
  while (usedSlugs.has(slug)) slug = `${base}-${n++}`
  usedSlugs.add(slug)

  const image = clean(r.poster_url) || clean(r.immagine_url) || clean(r.immagine_header_upload)
  const lat = r.geo_lat != null && r.geo_lat !== '' ? Number(r.geo_lat) : null
  const lng = r.geo_lng != null && r.geo_lng !== '' ? Number(r.geo_lng) : null
  const country = determinaPaese(lat, lng, r.paese)
  return {
    id: r.id,
    slug,
    base44Id: clean(r.base44_id),
    title: clean(r.title) || 'Evento',
    date: clean(r.date),
    dateISO: clean(r.data_inizio_iso),
    endISO: clean(r.data_fine_iso),
    time: clean(r.orario)?.slice(0, 5) || null, // HH:MM
    city: clean(r.location),
    venue: clean(r.venue),
    address: clean(r.indirizzo_venue),
    lat,
    lng,
    category: clean(r.categoria),
    description: clean(r.descrizione),
    image,
    country,
    ticketUrl: clean(r.ticket_url_esterno1),
    ticketUrl2: clean(r.ticket_url_esterno2),
    ticketInfo: clean(r.ticket_info_altro),
    price: clean(r.prezzo_biglietto), // testo libero ("CHF 25", "da 45.-"): parsato nel JSON-LD
    soldOut: bool(r.is_sold_out),
    freeEntry: bool(r.is_ingresso_libero),
    lastTickets: bool(r.is_ultimi_biglietti),
    mediaPartner: bool(r.is_media_partner),
    nuovo: !!r.created_at && new Date(r.created_at).getTime() >= NUOVO_CUTOFF,
    stato: clean(r.stato_evento),
    seoTitle: clean(r.seo_title),
    seoDescription: clean(r.seo_description),
  }
}

try {
  const raw = await fetchAll()
  const used = new Set()
  const eventi = raw
    .filter(r => r.title && r.date)          // servono almeno titolo e data
    .map(r => toEvento(r, used))
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(OUT, JSON.stringify(eventi, null, 0), 'utf-8')
  console.log(`[export-eventi] Scritti ${eventi.length} eventi futuri → content/eventi.json`)
  process.exit(0) // uscita pulita (Node 24 su Windows crasha in teardown con fetch)
} catch (e) {
  console.error('[export-eventi] Errore:', e.message)
  if (fs.existsSync(OUT)) { console.warn('[export-eventi] Tengo il content/eventi.json esistente.'); process.exit(0) }
  process.exit(1)
}
