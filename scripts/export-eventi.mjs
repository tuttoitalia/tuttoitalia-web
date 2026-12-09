// Esporta gli eventi FUTURI da Supabase → content/eventi.json (consumato al build
// statico da lib/eventi.ts). Gira PRIMA di `next build` (vedi package.json).
//
// Filtri: data di inizio >= oggi, attivo, non cancellati, non annullati.
// Usa la SERVICE ROLE key (solo lato build, mai spedita al client): la tabella
// events ha RLS che blocca l'anon.
//
// In piu' scrive content/artisti.json e content/artisti-date.json (anagrafica e calendario
// tour del gestionale, tabelle artisti / artisti_date): vedi esportaArtisti() sotto. Quella
// parte non fa mai fallire l'export degli eventi.
//   node scripts/export-eventi.mjs --solo-artisti   (solo artisti, per provarla)
import fs from 'fs'
import { senzaTrattinoDeep, TRATTINO_LUNGO } from '../lib/senza-trattino.mjs'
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
const OUT_APPROVAZIONE = path.join(ROOT, 'content', 'eventi-in-approvazione.json')
const OUT_ARCHIVIO = path.join(ROOT, 'content', 'eventi-archivio.json')

// ARCHIVIO: perche' esiste.
// Fino al 26 ago 2026 il sottosito pubblicava SOLO gli eventi futuri: il giorno
// dopo il concerto la pagina diventava 404 e tutto il posizionamento costruito
// su "Jovanotti Vaduz" veniva buttato via. In piu' 1106 eventi passati su 1243
// non avevano nessuna pagina leggibile da un motore di ricerca (su Base44 il
// prerender serve un guscio identico per tutti).
// Non si pubblica pero' TUTTO l'archivio: di quei 1106 solo un centinaio ha un
// testo redazionale vero, gli altri sono schede nude (titolo, data, locandina).
// Mille pagine quasi identiche rifarebbero, con un'altra tecnologia, esattamente
// l'errore di Base44. Quindi passa solo chi ha una descrizione vera.
// AGGIORNAMENTO 30.09.2026: Base44 si spegne a meta ottobre e TUTTE le date
// devono restare consultabili (chi cerca "Nek" vuole vedere anche i concerti
// passati). Quindi ora passano tutti gli eventi passati con locandina, ma quelli
// sotto soglia sono schede "brevi": pagina viva per chi legge, noindex per i
// motori, fuori dal sitemap. Cosi' non si rifa' l'errore delle mille pagine nude.
const SOGLIA_ARCHIVIO = 300 // caratteri di testo (HTML rimosso)

if (!SB || !KEY) {
  console.error('[export-eventi] Mancano NEXT_PUBLIC_SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY')
  if (fs.existsSync(OUT)) { console.warn('[export-eventi] Uso il content/eventi.json esistente.'); process.exit(0) }
  process.exit(1)
}

// --- Artisti e calendario tour -------------------------------------------------
// Tabelle artisti / artisti_date del gestionale (supabase/migrations/create_artisti_tour.sql
// del repo tuttoitalia-platform): anagrafica dell'artista e date del tour, inserite a mano
// o lette ogni notte dalle fonti ufficiali. Il sito le legge con la chiave pubblica (RLS:
// le date nascoste non arrivano, dell'artista solo le colonne sicure) e le scrive in:
//   content/artisti.json       [{ slug, nome, alias, sitoWeb, tourCorrente, tourDescrizione }]
//   content/artisti-date.json  [{ artista (slug), data, ora, citta, venue, paese, tour, ticketUrl, stato, fonte }]
// che lib/artista-evento.ts unisce al calendario del sito per la tabella "Prossime date".
//
// Questa parte NON deve mai far fallire l'export degli eventi: ha il suo try/catch e non
// solleva eccezioni.
//   - tabelle non ancora create (PostgREST risponde 4xx: 404 PGRST205 / 42P01, 400, o 401/403
//     senza GRANT): file con array vuoti e un avviso;
//   - rete, timeout, 5xx, 408, 429: si tengono i file che ci sono (se non ci sono, array vuoti).
const OUT_ARTISTI = path.join(ROOT, 'content', 'artisti.json')
const OUT_ARTISTI_DATE = path.join(ROOT, 'content', 'artisti-date.json')
// Date del tour gia' passate: le loro pagine restano online come archivio (lib/tappe.ts, 24.10.2026)
const OUT_ARTISTI_DATE_PASSATE = path.join(ROOT, 'content', 'artisti-date-passate.json')

// Legge una tabella pubblica a pagine da 1000 (PostgREST ne ritorna al massimo 1000 per richiesta).
// Esito: { stato: 'ok', righe } | { stato: 'assente', http, motivo } | { stato: 'errore', motivo }
async function leggiTabellaPubblica(percorso) {
  const righe = []
  const pageSize = 1000
  try {
    for (let from = 0; ; from += pageSize) {
      const res = await fetch(`${SB}/rest/v1/${percorso}`, {
        headers: { apikey: KEY, Range: `${from}-${from + pageSize - 1}` },
        signal: AbortSignal.timeout(30000),
      })
      if (res.status === 416) break // oltre l'ultima riga: fine
      if (!res.ok) {
        const motivo = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160)
        if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
          return { stato: 'assente', http: res.status, motivo }
        }
        return { stato: 'errore', motivo: `HTTP ${res.status} ${motivo}` }
      }
      const batch = await res.json()
      if (!Array.isArray(batch)) return { stato: 'errore', motivo: 'risposta non valida' }
      righe.push(...batch)
      if (batch.length < pageSize) break
    }
    return { stato: 'ok', righe }
  } catch (e) {
    return { stato: 'errore', motivo: e?.message || String(e) }
  }
}

async function esportaArtisti() {
  // clean() del resto del file e' una const definita piu' sotto: qui serve gia' adesso
  const testo = (v) => (v == null ? null : String(v).trim() || null)
  const scrivi =(file, dati) => fs.writeFileSync(file, JSON.stringify(senzaTrattinoDeep(dati), null, 0), 'utf-8')
  const vuoti = () => { scrivi(OUT_ARTISTI, []); scrivi(OUT_ARTISTI_DATE, []) }
  // senza dati nuovi si tiene quello che c'e'; se non c'e' niente si parte da array vuoti
  const tieniOVuoti = () => { for (const f of [OUT_ARTISTI, OUT_ARTISTI_DATE]) if (!fs.existsSync(f)) scrivi(f, []) }
  try {
    fs.mkdirSync(path.join(ROOT, 'content'), { recursive: true })
    const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })

    const art = await leggiTabellaPubblica(
      'artisti?select=id,slug,nome,alias,sito_web,tour_corrente,tour_descrizione&order=nome.asc,id.asc')
    if (art.stato === 'errore') {
      console.warn(`[export-eventi] Artisti: lettura non riuscita (${art.motivo}). Tengo i file esistenti.`)
      tieniOVuoti(); return
    }
    if (art.stato === 'assente') {
      console.warn(`[export-eventi] Artisti: tabella non ancora disponibile (HTTP ${art.http}${art.motivo ? ' ' + art.motivo : ''}). `
        + 'Lancia supabase/migrations/create_artisti_tour.sql nel gestionale. Per ora artisti e date tour sono vuoti.')
      vuoti(); return
    }

    const dat = await leggiTabellaPubblica(
      'artisti_date?select=artista_id,data,ora,citta,venue,paese,tour,ticket_url,stato,fonte,created_at'
      + '&order=data.asc,id.asc')  // anche le passate: vanno nell'archivio (OUT_ARTISTI_DATE_PASSATE)
    if (dat.stato === 'errore') {
      console.warn(`[export-eventi] Date tour: lettura non riuscita (${dat.motivo}). Tengo i file esistenti.`)
      tieniOVuoti(); return
    }

    const slugDi = new Map()
    const artisti = []
    for (const r of art.righe) {
      const slug = testo(r.slug), nome = testo(r.nome)
      if (!r.id || !slug || !nome) continue
      slugDi.set(r.id, slug)
      artisti.push({
        slug, nome,
        alias: (Array.isArray(r.alias) ? r.alias : []).map(testo).filter(Boolean),
        sitoWeb: testo(r.sito_web),
        tourCorrente: testo(r.tour_corrente),
        tourDescrizione: testo(r.tour_descrizione),
      })
    }
    const STATI = ['confermata', 'sold_out', 'annullata', 'rinviata']
    const date = []
    const passate = []
    if (dat.stato === 'ok') {
      for (const r of dat.righe) {
        const artista = slugDi.get(r.artista_id)
        const data = testo(r.data)?.slice(0, 10)
        const citta = testo(r.citta)
        if (!artista || !data || !citta) continue // artista non pubblico o riga incompleta
        ;(data >= oggi ? date : passate).push({
          artista, data,
          ora: testo(r.ora)?.slice(0, 5) || null,
          citta,
          venue: testo(r.venue),
          paese: testo(r.paese),
          tour: testo(r.tour),
          ticketUrl: testo(r.ticket_url),
          stato: STATI.includes(r.stato) ? r.stato : 'confermata',
          fonte: r.fonte === 'auto' ? 'auto' : 'manuale',
          // quando la data e' entrata nel gestionale: validFrom dei dati strutturati (27.10.2026)
          aggiunta: testo(r.created_at),
        })
      }
    } else {
      console.warn(`[export-eventi] Date tour: tabella non disponibile (HTTP ${dat.http}${dat.motivo ? ' ' + dat.motivo : ''}). Nessuna data.`)
    }
    scrivi(OUT_ARTISTI, artisti)
    scrivi(OUT_ARTISTI_DATE, date)
    // archivio: solo date svolte (le annullate non hanno pagina)
    if (dat.stato === 'ok') scrivi(OUT_ARTISTI_DATE_PASSATE, passate.filter(x => x.stato !== 'annullata'))
    console.log(`[export-eventi] Artisti ${artisti.length} → content/artisti.json; date tour ${date.length} → content/artisti-date.json; passate ${passate.length} → content/artisti-date-passate.json`)
  } catch (e) {
    console.warn(`[export-eventi] Artisti: errore inatteso (${e?.message}). Tengo i file esistenti.`)
    try { tieniOVuoti() } catch { /* anche scrivere puo' fallire (disco): il sito legge in modo difensivo */ }
  }
}

if (process.argv.includes('--solo-artisti')) { await esportaArtisti(); process.exit(0) }
// rebuild-nuovo-sito.yml lancia questo script e poi npm run build, che lo rilancia: il
// secondo giro dello stesso run riscaricava tutto per scrivere gli stessi file (egress
// Supabase). Se questo run l'ha gia' fatto e i file ci sono, si salta.
const SEGNO = path.join(ROOT, '.cache-sync', 'export-eventi-run.txt')
const RUN_ID = process.env.GITHUB_RUN_ID || ''
let giaFatto = false
try { giaFatto = !!RUN_ID && fs.readFileSync(SEGNO, 'utf8').trim() === RUN_ID && fs.existsSync(OUT_ARCHIVIO) } catch { /* primo giro */ }
if (giaFatto) {
  console.log('[export-eventi] Già fatto in questo run: file invariati, niente download.')
  process.exit(0)
}

await esportaArtisti()

// oggi in formato YYYY-MM-DD (fuso locale del build server: va bene per un taglio giornaliero)
const today = new Date().toISOString().slice(0, 10)

const COLS = [
  'id', 'base44_id', 'title', 'date', 'data_inizio_iso', 'data_fine_iso', 'orario', 'orario_apertura_porte',
  'location', 'venue', 'indirizzo_venue', 'paese', 'geo_lat', 'geo_lng',
  'categoria', 'descrizione', 'poster_url', 'poster_url_2', 'immagine_url', 'immagine_header_upload',
  'ticket_url_esterno1', 'ticket_url_esterno2', 'ticket_info_altro', 'prezzo_biglietto',
  'is_sold_out', 'is_ingresso_libero', 'is_media_partner', 'is_ultimi_biglietti',
  'stato_evento', 'seo_title', 'seo_description', 'seo_keywords', 'created_at', 'mostra_poster_sempre', 'data_inizio_vendita_biglietti',
].join(',')
// Casella «Carosello locandine» del gestionale (colonna aggiunta il 04.10.2026). Finche'
// la colonna non c'e' PostgREST risponde 400: si riprova senza, come per "approvato".
// Casella «Orari seguono» (colonna aggiunta il 20.10.2026): stessa regola, se manca si toglie.
let colsSelect = COLS + ',in_carosello_locandine,orari_seguono'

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
// Sala dei vecchi import: «Casinò di Campione . >> Acquista ora i tuoi biglietti << Concerto segnalato da:».
// Toglie i richiami ai biglietti e la firma della segnalazione, poi la punteggiatura rimasta in coda (13.11.2026).
const pulisciSala = (v) => clean(String(v ?? '')
  .replace(/>>[^<]*<</g, ' ')
  .replace(/\b(concerto|evento)?\s*segnalato(\s+da)?\b.*$/i, ' ')
  .replace(/acquista ora[^.]*$/i, ' ')
  .replace(/\s+/g, ' ')
  .replace(/[\s.,;:\-–]+$/, '')
  .trim())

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
// valuta del prezzo per paese (il resto d'Europa: EUR)
const VALUTA_PAESE = { Svizzera: 'CHF', Svezia: 'SEK', Norvegia: 'NOK', Danimarca: 'DKK', 'Regno Unito': 'GBP', Polonia: 'PLN', 'Repubblica Ceca': 'CZK', Ungheria: 'HUF', 'Stati Uniti': 'USD', Canada: 'CAD', Messico: 'MXN', Brasile: 'BRL', Argentina: 'ARS', Cile: 'CLP', Colombia: 'COP', 'Perù': 'PEN', Australia: 'AUD', Giappone: 'JPY' }

function determinaPaese(lat, lng, paeseRaw) {
  if (inSvizzera(lat, lng)) return 'Svizzera'
  const p = clean(paeseRaw)
  if (p && p !== 'Svizzera') return p
  return paeseDaCoord(lat, lng) || p || 'Svizzera'
}

// Va online solo quello che e' stato approvato nel gestionale
// (my.tuttoitalia.ch → Eventi → Da approvare). La colonna arriva con la
// migration add_eventi_approvazione_promoter.sql: finche' non e' stata
// lanciata, PostgREST risponde 400 e qui si ripiega sul comportamento
// vecchio, cosi' il sito continua ad aggiornarsi lo stesso.
async function fetchAll(conApprovazione = true, periodo = 'futuri') {
  const rows = []
  const pageSize = 1000
  const quando = periodo === 'passati' ? `date=lt.${today}`
    : periodo.startsWith('passatiDal:') ? `date=gte.${periodo.slice(11)}&date=lt.${today}`
    : `date=gte.${today}`
  for (let from = 0; ; from += pageSize) {
    const to = from + pageSize - 1
    const url = `${SB}/rest/v1/events?select=${colsSelect}`
      + `&${quando}&attivo=eq.True&deleted_at=is.null&stato_evento=neq.Annullato`
      + (conApprovazione ? '&approvato=is.true' : '')
      + `&order=date.asc,id.asc`
    const res = await fetch(url, {
      headers: { apikey: KEY, Range: `${from}-${to}`, Prefer: 'count=exact' },
    })
    if (!res.ok) {
      const testo = await res.text()
      if (res.status === 400 && testo.includes('orari_seguono') && colsSelect.includes(',orari_seguono')) {
        console.warn('[export-eventi] La colonna "orari_seguono" non esiste ancora: niente "Orari seguono".')
        colsSelect = colsSelect.replace(',orari_seguono', '')
        return fetchAll(conApprovazione, periodo)
      }
      if (res.status === 400 && testo.includes('in_carosello_locandine') && colsSelect.includes(',in_carosello_locandine')) {
        console.warn('[export-eventi] La colonna "in_carosello_locandine" non esiste ancora: carosello vuoto.')
        colsSelect = colsSelect.replace(',in_carosello_locandine', '')
        return fetchAll(conApprovazione, periodo)
      }
      if (conApprovazione && res.status === 400 && testo.includes('approvato')) {
        console.warn('[export-eventi] La colonna "approvato" non esiste ancora: lancia '
          + 'supabase/migrations/add_eventi_approvazione_promoter.sql. Per ora esporto senza il filtro.')
        return fetchAll(false, periodo)
      }
      throw new Error(`Supabase ${res.status}: ${testo}`)
    }
    const batch = await res.json()
    rows.push(...batch)
    if (batch.length < pageSize) break
  }
  return rows
}

// Apertura porte: HH:MM valido e non il segnaposto 00:00 (nel gestionale il campo vuoto non deve diventare mezzanotte).
function orarioPorte(v) {
  const t = clean(v)?.slice(0, 5)
  return t && /^([01]\d|2[0-3]):[0-5]\d$/.test(t) && t !== '00:00' ? t : null
}

function toEvento(r) {
  const image = normalizzaImmagine(clean(r.poster_url) || clean(r.immagine_url) || clean(r.immagine_header_upload))
  // Foto d'artista in testa alla scheda (stile Base44): la foto header caricata nel gestionale,
  // altrimenti la foto principale. Se e' la stessa immagine della locandina, o manca, null: la
  // scheda mostra solo il poster. `image` resta com'era (card, liste, OG non cambiano).
  const locandina = normalizzaImmagine(clean(r.poster_url))
  let headerImage = normalizzaImmagine(clean(r.immagine_header_upload)) || normalizzaImmagine(clean(r.immagine_url))
  if (!headerImage || headerImage === locandina) headerImage = null
  const lat =r.geo_lat != null && r.geo_lat !== '' ? Number(r.geo_lat) : null
  const lng = r.geo_lng != null && r.geo_lng !== '' ? Number(r.geo_lng) : null
  const country = determinaPaese(lat, lng, r.paese)
  return {
    id: r.id,
    slug: '', // assegnato dopo lo scarto di doppioni e pacchetti (vedi assegnaSlug)
    base44Id: clean(r.base44_id),
    title: clean(r.title) || 'Evento',
    date: clean(r.date),
    dateISO: clean(r.data_inizio_iso),
    // da quando i biglietti sono in vendita (validFrom di "offers" nei dati strutturati, 24.10.2026):
    // l'inizio vendita del gestionale, altrimenti il giorno in cui l'evento e' entrato nel calendario
    venditaDa: (() => { const v = clean(r.data_inizio_vendita_biglietti) || clean(r.created_at); const t = v ? Date.parse(v) : NaN; return Number.isFinite(t) ? new Date(t).toISOString() : null })(),
    endISO: clean(r.data_fine_iso),
    time: clean(r.orario)?.slice(0, 5) || null, // HH:MM
    doors: orarioPorte(r.orario_apertura_porte),
    orariSeguono: bool(r.orari_seguono) || undefined, // orari non ancora noti: in scheda "Orario: seguono"
    city: clean(r.location),
    venue: pulisciSala(r.venue),
    address: clean(r.indirizzo_venue),
    lat,
    lng,
    category: clean(r.categoria),
    description: clean(r.descrizione),
    image,
    headerImage,
    country,
    ticketUrl: clean(r.ticket_url_esterno1),
    ticketUrl2: clean(r.ticket_url_esterno2),
    ticketInfo: clean(r.ticket_info_altro),
    // prezzo minimo del biglietto (colonna numerica, letto dalle prevendite il 27.10.2026): «74.90 CHF».
    // Il sito lo mostra come «Biglietti da 74.90 CHF»; il JSON-LD ne ricava il numero.
    price: (() => { const n = Number(r.prezzo_biglietto); return r.prezzo_biglietto != null && r.prezzo_biglietto !== '' && Number.isFinite(n) && n > 0 ? `${n.toFixed(2)} ${VALUTA_PAESE[country] || (country === 'Svizzera' || !country ? 'CHF' : 'EUR')}` : clean(r.prezzo_biglietto) })(),
    soldOut: bool(r.is_sold_out),
    freeEntry: bool(r.is_ingresso_libero),
    lastTickets: bool(r.is_ultimi_biglietti),
    mediaPartner: bool(r.is_media_partner),
    // Locandina vera (solo il Poster, non la foto header) e casella del carosello
    locandina,
    // seconda copertina del gestionale (Poster 2): nella colonna destra sotto il banner (24.10.2026)
    locandina2: (() => { const p2 = normalizzaImmagine(clean(r.poster_url_2)); return p2 && p2 !== locandina ? p2 : null })(),
    carosello: bool(r.in_carosello_locandine),
    // casella «Mostra sempre il poster»: la locandina esce anche se piccola (21.10.2026)
    posterSempre: bool(r.mostra_poster_sempre),
    nuovo: !!r.created_at && new Date(r.created_at).getTime() >= NUOVO_CUTOFF,
    // data della scheda per il <lastmod> della sitemap (02.11.2026)
    creato: clean(r.created_at),
    stato: clean(r.stato_evento),
    seoTitle: clean(r.seo_title),
    seoDescription: clean(r.seo_description),
    // Tags della scheda SEO («Genera Tags SEO Automatici»): meta keywords e JSON-LD
    keywords: Array.isArray(r.seo_keywords) ? r.seo_keywords.map(k => String(k || '').trim()).filter(Boolean).slice(0, 40) : [],
  }
}

// Data nello slug come la scriviamo: 2027-01-09 -> 09-gennaio-2027 (dal 14.10.2026; i
// vecchi indirizzi con la data ISO rimandano ai nuovi con un 301, vedi public/.htaccess).
const MESI_SLUG = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
function dataSlug(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || '')
  return m && MESI_SLUG[Number(m[2]) - 1] ? `${m[3]}-${MESI_SLUG[Number(m[2]) - 1]}-${m[1]}` : (d || '')
}

// Slug leggibile e unico: titolo-citta-data. Va assegnato SOLO sugli eventi che
// restano: se lo si fa prima, un doppione poi scartato si porta via lo slug
// buono e il vincitore finisce con la coda "-2", cioe' con un URL diverso da
// quello gia' indicizzato.
function assegnaSlug(list) {
  const usati = new Set()
  for (const e of list) {
    const base = slugify(`${e.title}-${e.city || ''}-${dataSlug(e.date)}`) || slugify(e.id)
    let slug = base, n = 2
    while (usati.has(slug)) slug = `${base}-${n++}`
    usati.add(slug)
    e.slug = slug
  }
  return list
}

// Wikimedia: gli URL "thumb" copiati a mano rispondono 400 e sul sito diventano
// un'immagine rotta (Zucchero, Il Volo). Special:FilePath e' l'indirizzo
// ufficiale e stabile: gli si chiede la larghezza e reindirizza al thumb buono.
function normalizzaImmagine(url) {
  if (!url) return url
  const m = url.match(/^https?:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/([^/]+)\/(\d+)px-/)
  if (m) return `https://commons.wikimedia.org/wiki/Special:FilePath/${m[1]}?width=${m[2]}`
  // originale intero (09.11.2026): Wikimedia risponde 429 se lo si chiede spesso, meglio la miniatura
  const o = url.match(/^https?:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)$/)
  if (o) return `https://commons.wikimedia.org/wiki/Special:FilePath/${o[1]}?width=1280`
  return url
}

// --- Doppioni e pacchetti biglietti ------------------------------------------
// Le fonti di ticketing pubblicano, per lo stesso concerto, piu' righe: la data
// vera piu' i "pacchetti" (hospitality, VIP, champagne). Sul calendario
// diventavano due schede per lo stesso evento, una col bollino Media Partner e
// una senza. Regola: i pacchetti non sono eventi e non si pubblicano; fra due
// righe dello stesso concerto ne resta una sola.
const PACCHETTO = /(hospitality|package|paket|zus(ä|ae)tz|upgrade|vip[\s-]|meet\s*&\s*greet|magnumflasche|gutschein|fanpaket|premium[\s-]?erlebnis)/i

// Chiave del doppione: stessa data, stesso posto, stesso nome d'artista.
// Il nome lo prendiamo da quello che sta PRIMA del primo trattino, cosi'
// "Eros Ramazzotti - You Are Special Hospitality Package" e "Eros Ramazzotti"
// cadono insieme. Il posto: il venue se c'e', se no la citta', perche' la
// stessa sala arriva scritta in due lingue (Lausanna / Losanna).
function chiaveDoppione(e) {
  const nome = slugify((e.title || '').split(new RegExp(String.raw`\s+[-–${TRATTINO_LUNGO}]\s+`))[0])
  const dove = slugify(e.venue || e.city || '')
  return `${e.date || ''}|${dove}|${nome}`
}

// Fra due righe dello stesso concerto vince: il Media Partner (e' la scheda
// che ci interessa mostrare), poi quella con la locandina, poi il titolo piu'
// pulito, poi quella con la descrizione piu' ricca.
function punteggio(e) {
  return (e.mediaPartner ? 1000 : 0)
       + (e.image ? 100 : 0)
       + (PACCHETTO.test(e.title || '') ? -500 : 0)
       + (e.description ? 10 : 0)
       - Math.min((e.title || '').length / 20, 5)
}

// --- La locandina decide se l'evento va online -------------------------------
// Regola di Cirano: un evento senza foto (o con la foto rotta, che sul sito
// diventa un rettangolo nero col titolo sopra) NON si pubblica. Resta nel
// gestionale in attesa che qualcuno gli metta un'immagine e lo approvi.
// Qui separiamo i due mucchi: quelli con locandina vanno in eventi.json, gli
// altri in eventi-in-approvazione.json (che il sito non legge: serve a noi per
// sapere quanti sono e perche').
async function locandinaViva(url) {
  if (!url) return { ok: false, motivo: 'senza foto' }
  try {
    const r = await fetch(url, {
      method: 'GET',
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; TuttoItaliaBot/1.0)', range: 'bytes=0-2048' },
      signal: AbortSignal.timeout(15000),
    })
    // Solo un 4xx e' una risposta definitiva: "questa immagine non esiste".
    // Su timeout o 5xx teniamo l'evento: un intoppo di rete non deve far
    // sparire dal sito un concerto che c'e'.
    // 429 = Hostpoint frena il runner di GitHub, la foto c'e': mai scartarla (18.11.2026,
    // la foto header di Veronica Fusaro spariva cosi' dalla scheda)
    if (r.status === 429) return { ok: true }
    if (r.status >= 400 && r.status < 500) return { ok: false, motivo: `foto ${r.status}` }
    return { ok: true }
  } catch {
    return { ok: true } // rete ballerina: nel dubbio si pubblica
  }
}

// Archivio degli eventi passati: cambia solo quando un evento passa di data, eppure veniva
// riscaricato intero (descrizioni comprese) a ogni ricostruzione, 15-20 volte al giorno
// (egress Supabase oltre la quota gratuita, ottobre 2026). Ora la copia dell'ultimo giro
// sta in .cache-sync/ (GitHub Actions cache, come gli articoli) e si scaricano solo gli
// eventi diventati passati da allora. Il giro notturno (SYNC_COMPLETO=1) o la copia
// assente riscaricano tutto: li' rientrano anche le correzioni a eventi passati vecchi.
const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0)
async function passatiConCopia() {
  const file = path.join(ROOT, '.cache-sync', 'eventi-passati.json')
  let copia = null
  if (process.env.SYNC_COMPLETO !== '1') {
    try { copia = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { /* nessuna copia */ }
  }
  let righe
  if (copia?.giorno && Array.isArray(copia.righe) && copia.colonne === colsSelect) {
    const nuovi = copia.giorno < today ? await fetchAll(true, `passatiDal:${copia.giorno}`) : []
    const ids = new Set(nuovi.map(r => r.id))
    righe = [...copia.righe.filter(r => !ids.has(r.id)), ...nuovi]
      .sort((a, b) => cmp(String(a.date), String(b.date)) || cmp(String(a.id), String(b.id))) // come order=date.asc,id.asc
    console.log(`[export-eventi] Passati dalla copia del ${copia.giorno}: ${copia.righe.length} + ${nuovi.length} nuovi`)
  } else {
    righe = await fetchAll(true, 'passati')
  }
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, JSON.stringify({ giorno: today, colonne: colsSelect, righe }))
  } catch { /* la prossima volta si riscarica tutto */ }
  return righe
}

// Testo della descrizione senza HTML: serve per la soglia dell'archivio.
const lunghezzaTesto = (html) =>
  (html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim().length

try {
  const rawFuturi = await fetchAll()
  // Gli eventi passati che hanno un testo redazionale vero restano online come
  // archivio: la loro pagina non deve sparire il giorno dopo il concerto.
  const rawPassati = await passatiConCopia()
  const nLunghi = rawPassati.filter(r => lunghezzaTesto(r.descrizione) >= SOGLIA_ARCHIVIO).length
  console.log(`[export-eventi] Dal database: ${rawFuturi.length} futuri, `
    + `${rawPassati.length} passati (${nLunghi} con descrizione >= ${SOGLIA_ARCHIVIO} caratteri)`)

  // Futuri e passati passano nella STESSA pipeline: gli slug vanno assegnati
  // sull'insieme completo, altrimenti un evento passato e uno futuro potrebbero
  // ricevere lo stesso slug (o suffissi -2 diversi a ogni build, cambiando URL
  // gia' indicizzate).
  // Posizione della foto in testa alla scheda scelta a mano nel gestionale (Cirano, 24.10.2026):
  // { <evento_id>: { x, y } }. Se il gestionale non risponde, la foto resta posizionata in automatico.
  let posFoto = {}
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'}/api/pubblico/eventi-foto`, { signal: AbortSignal.timeout(15000) })
    if (r.ok) posFoto = await r.json()
  } catch { /* posizione automatica */ }
  // Visibilita' nel calendario scelta nella scheda evento (Cirano, 28.10.2026):
  // { <evento_id>: { sempre?: true, categorie?: string[] } }. Se il gestionale non risponde, conta solo la categoria.
  let visib = {}
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'}/api/pubblico/eventi-visibilita`, { signal: AbortSignal.timeout(15000) })
    if (r.ok) visib = await r.json()
  } catch { /* solo la categoria */ }
  // Membri che hanno segnalato l'evento quando era già in calendario (Cirano, 17.11.2026):
  // { <evento_id>: ["nome", ...] }, in scheda «Segnalato in seguito da». Se il gestionale non risponde, niente riga.
  let segnDopo = {}
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'}/api/pubblico/eventi-segnalatori`, { signal: AbortSignal.timeout(15000) })
    if (r.ok) segnDopo = await r.json()
  } catch { /* senza segnalatori */ }
  // Eventi con biglietti caricati: sul sito «Concorsi in programma» (Cirano, 24.11.2026)
  let conBiglietti = new Set()
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'}/api/pubblico/eventi-biglietti`, { signal: AbortSignal.timeout(15000) })
    if (r.ok) conBiglietti = new Set(await r.json())
  } catch { /* senza */ }
  const grezzi = [...rawFuturi, ...rawPassati]
    .filter(r => r.title && r.date)          // servono almeno titolo e data
    .map(r => toEvento(r))
    .map(e => ({ ...e, breve: lunghezzaTesto(e.description) < SOGLIA_ARCHIVIO, ...(posFoto[e.id] ? { headerPos: posFoto[e.id] } : {}),
      ...(conBiglietti.has(e.id) ? { bigliettiCaricati: true } : {}),
      ...(visib[e.id]?.sempre ? { sempreVisibile: true } : {}),
      ...(Array.isArray(segnDopo[e.id]) && segnDopo[e.id].length ? { segnalatiDopo: segnDopo[e.id] } : {}),
      ...(Array.isArray(visib[e.id]?.categorie) && visib[e.id].categorie.length ? { categorieExtra: visib[e.id].categorie } : {}) }))

  // 1) via i pacchetti biglietti: non sono eventi
  const pacchetti = grezzi.filter(e => PACCHETTO.test(e.title))
  let tutti = grezzi.filter(e => !PACCHETTO.test(e.title))

  // 2) via i doppioni: dello stesso concerto ne resta uno solo.
  // Due spettacoli nello stesso giorno e nella stessa sala (Siani al Volkshaus
  // alle 17 e alle 20, 07.02.2027) non sono doppioni: se le righe di una chiave
  // hanno orari diversi, l'orario entra nella chiave. Una riga senza orario va
  // col primo spettacolo della giornata.
  const orariPerChiave = new Map()
  for (const e of tutti) {
    if (!e.time) continue
    const k = chiaveDoppione(e)
    if (!orariPerChiave.has(k)) orariPerChiave.set(k, new Set())
    orariPerChiave.get(k).add(e.time)
  }
  const chiave = e => {
    const k = chiaveDoppione(e)
    const orari = orariPerChiave.get(k)
    if (!orari || orari.size < 2) return k
    return `${k}|${e.time || [...orari].sort()[0]}`
  }
  const perChiave = new Map()
  for (const e of tutti) {
    const k = chiave(e)
    const gia = perChiave.get(k)
    if (!gia || punteggio(e) > punteggio(gia)) perChiave.set(k, e)
  }
  const scartati = tutti.filter(e => perChiave.get(chiave(e)) !== e)
  tutti = assegnaSlug([...perChiave.values()].sort((a, b) => (a.date || '').localeCompare(b.date || '')))

  if (pacchetti.length || scartati.length) {
    console.log(`[export-eventi] Tolti ${pacchetti.length} pacchetti biglietti e ${scartati.length} doppioni:`)
    for (const e of [...pacchetti, ...scartati].slice(0, 12)) {
      console.log(`   · ${e.date}  ${e.title.slice(0, 70)}  (${e.city || '?'})`)
    }
  }

  // una verifica per URL distinto, non per evento (gli artisti in tour ne condividono).
  // Vale anche per la foto d'artista (headerImage): se e' morta diventa null ma l'evento
  // resta, a differenza della locandina che decide se l'evento va online.
  const urls = [...new Set(tutti.flatMap(e => [e.image, e.headerImage]).filter(Boolean))]
  const esito = new Map()
  // a gruppi di 25: con l'archivio completo sono piu' di mille URL, tutti insieme
  // intasavano la rete del build (e qualche server di immagini risponde 429)
  for (let i = 0; i < urls.length; i += 25) {
    await Promise.all(urls.slice(i, i + 25).map(async u => esito.set(u, await locandinaViva(u))))
  }

  const eventi = [], archivio = [], inApprovazione = []
  let headerMorti = 0
  for (const e0 of tutti) {
    const hv = e0.headerImage ? esito.get(e0.headerImage) : null
    if (hv && !hv.ok) { headerMorti++; console.log(`   · header scartata (${hv.motivo}): ${e0.headerImage}  ${e0.title.slice(0, 50)}`) }
    const e = hv && !hv.ok ? { ...e0, headerImage: null } : e0
    const v = e.image ? esito.get(e.image) : { ok: false, motivo: 'senza foto' }
    const passato = (e.date || '') < today
    // una scheda d'archivio breve senza foto non serve a nessuno: si salta e basta
    // (non va nemmeno in approvazione, sarebbe rumore di anni fa)
    if (!v.ok) { if (!(passato && e.breve)) inApprovazione.push({ ...e, motivo: v.motivo }); continue }
    // il taglio e' sulla data, non su come e' stato letto: un evento esportato
    // come futuro ieri stamattina e' archivio, e tiene la stessa URL.
    if (passato) archivio.push({ ...e, passato: true })
    else { const { breve, ...f } = e; eventi.push(f) }
  }

  // rete di sicurezza: niente trattino lungo nei dati che finiscono sul sito
  senzaTrattinoDeep(eventi); senzaTrattinoDeep(archivio)
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(OUT, JSON.stringify(eventi, null, 0), 'utf-8')
  fs.writeFileSync(OUT_ARCHIVIO, JSON.stringify(archivio, null, 0), 'utf-8')
  // Indice leggero per la ricerca della pagina /eventi (caricato solo quando si
  // scrive): mille eventi dentro la pagina la appesantirebbero per tutti.
  fs.mkdirSync(path.join(ROOT, 'public'), { recursive: true })
  // Volti nelle foto (scripts/foto-focus.mjs): la miniatura li tiene al centro.
  let mappaFocus = {}
  try { mappaFocus = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'foto-focus-eventi.json'), 'utf-8')) } catch { /* nessun dato: taglio al centro */ }
  const focusDi = u => { const f = u && mappaFocus[u]; return f ? { w: f.w, h: f.h, ft: f.ft, fb: f.fb, fl: f.fl ?? null, fr: f.fr ?? null, pa: f.pa } : null }
  fs.writeFileSync(path.join(ROOT, 'public', 'eventi-archivio-ricerca.json'), JSON.stringify(
    archivio.map(e => ({ id: e.id, slug: e.slug, title: e.title, date: e.date, time: e.time, city: e.city, venue: e.venue,
      country: e.country, category: e.category, image: e.image, mediaPartner: e.mediaPartner, focus: focusDi(e.image),
      ...(e.sempreVisibile ? { sempreVisibile: true } : {}), ...(e.categorieExtra ? { categorieExtra: e.categorieExtra } : {}) }))), 'utf-8')
  // Eventi futuri per la chat "Hai una domanda?" (my.tuttoitalia.ch/api/pubblico/chat
  // la scarica da www.tuttoitalia.ch): solo i campi che servono a rispondere.
  const testoBreve = h => (h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 280)
  fs.writeFileSync(path.join(ROOT, 'public', 'eventi-chat.json'), JSON.stringify(
    eventi.map(e => ({ slug: e.slug, title: e.title, date: e.date, time: e.time, city: e.city, venue: e.venue,
      country: e.country, category: e.category, soldOut: e.soldOut, lastTickets: e.lastTickets, freeEntry: e.freeEntry,
      text: testoBreve(e.description) }))), 'utf-8')
  fs.writeFileSync(OUT_APPROVAZIONE, JSON.stringify(inApprovazione, null, 2), 'utf-8')
  console.log(`[export-eventi] Archivio ${archivio.length} eventi passati → content/eventi-archivio.json`)
  console.log(`[export-eventi] Online ${eventi.length} eventi futuri → content/eventi.json`)
  const conHeader = [...eventi, ...archivio].filter(e => e.headerImage).length
  console.log(`[export-eventi] Foto d'artista (header) su ${conHeader} eventi` + (headerMorti ? `, ${headerMorti} irraggiungibili: scartate` : ''))
  console.log(`[export-eventi] In approvazione ${inApprovazione.length} (senza locandina) → content/eventi-in-approvazione.json`)
  for (const e of inApprovazione.slice(0, 15)) {
    console.log(`   · ${e.motivo.padEnd(10)} ${e.date}  ${e.title.slice(0, 60)}`)
  }
  if (inApprovazione.length > 15) console.log(`   · … e altri ${inApprovazione.length - 15}`)
  if (RUN_ID) try { fs.mkdirSync(path.dirname(SEGNO), { recursive: true }); fs.writeFileSync(SEGNO, RUN_ID) } catch { /* il secondo giro riscarica */ }
  process.exit(0) // uscita pulita (Node 24 su Windows crasha in teardown con fetch)
} catch (e) {
  console.error('[export-eventi] Errore:', e.message)
  if (fs.existsSync(OUT)) { console.warn('[export-eventi] Tengo il content/eventi.json esistente.'); process.exit(0) }
  process.exit(1)
}
