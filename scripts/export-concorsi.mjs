// Esporta i concorsi da Supabase → content/concorsi.json e content/concorsi-termini.json
// (consumati al build statico da lib/concorsi.ts). Gira PRIMA di `next build` (vedi package.json) e,
// per le schede evento, nel workflow deploy-eventi.yml.
//
// Legge con la chiave PUBBLICA (SUPABASE_PUBLISHABLE_KEY, la stessa di export-eventi.mjs): la RLS
// del gestionale lascia vedere ad `anon` solo i concorsi pubblicati, chiusi o estratti e i termini
// attivi, e soltanto le colonne non sensibili (supabase/migrations/create_concorsi.sql). Quindi:
//   - le colonne si elencano UNA PER UNA, mai select=*: per anon le altre colonne (risposte_corrette,
//     base44_id, creato_da...) non sono leggibili e una select=* fallirebbe per intero;
//   - la lista qui sotto e' la copia di COLONNE_PUBBLICHE_CONCORSI (tuttoitalia-platform,
//     src/lib/concorsi/tipi.ts), identica nei nomi e nell'ordine, e del GRANT select di
//     supabase/migrations/create_concorsi.sql: se la' cambia, si aggiorna anche qui. Una colonna in piu'
//     di quelle concesse ad anon fa fallire tutta la lettura (permission denied): le colonne nuove
//     (quiz_a_passi, datato) devono esserci in tutti e tre i posti, o il sito resta senza concorsi.
// Nessun dato personale passa di qui: partecipazioni, estrazioni e vincitori (a parte l'elenco gia'
// abbreviato `vincitori_pubblici`) stanno in tabelle che il pubblico non puo' leggere.
//
// MAI far fallire la build (esce sempre con 0):
//   - variabili mancanti, tabelle non ancora create (PostgREST risponde 4xx: 404 PGRST205 / 42P01, 400,
//     o 401/403 senza GRANT): file con array vuoti e un avviso;
//   - rete, timeout, 5xx, 408, 429: si tengono i file che ci sono (se non ci sono, array vuoti).
// Concorsi e termini sono indipendenti: un problema su uno non tocca l'altro.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, '..')
const NOME = '[export-concorsi]'

// --- carica .env.local (semplice) con fallback a process.env (per la CI) ---
function loadEnv() {
  const f = path.join(ROOT, '.env.local')
  if (fs.existsSync(f)) {
    for (const line of fs.readFileSync(f, 'utf-8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '').replace(/\r$/, '')
    }
  }
}
loadEnv()

const SB = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '')
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY
const OUT_CONCORSI = path.join(ROOT, 'content', 'concorsi.json')
const OUT_TERMINI = path.join(ROOT, 'content', 'concorsi-termini.json')

const COLONNE_CONCORSI = [
  'id', 'slug', 'titolo', 'sottotitolo', 'tipo', 'descrizione', 'immagine_url', 'galleria_urls', 'evento_id',
  'luogo', 'venue', 'paese', 'data_evento', 'data_inizio', 'data_fine', 'data_estrazione', 'premi', 'usa_quiz',
  'domande', 'sondaggio', 'quiz_a_passi', 'datato', 'termini_id', 'eta_minima', 'paesi_ammessi', 'stato', 'seo_title', 'seo_description',
  'seo_keywords', 'traduzioni', 'vincitori_pubblici', 'pubblicato_at', 'updated_at',
]
const COLONNE_TERMINI = ['id', 'titolo', 'contenuto', 'lingua', 'versione', 'updated_at']
const STATI_PUBBLICI = ['pubblicato', 'chiuso', 'estratto']

const scrivi = (file, dati) => fs.writeFileSync(file, JSON.stringify(dati, null, 0), 'utf-8')
// senza dati nuovi si tiene quello che c'e'; se non c'e' niente si parte da un array vuoto
const tieniOVuoto = file => { if (!fs.existsSync(file)) scrivi(file, []) }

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

const testo = v => (typeof v === 'string' && v.trim() ? v.trim() : null)
const lista = v => (Array.isArray(v) ? v : [])
const stringhe = v => lista(v).map(testo).filter(Boolean)
const numero = (v, def) => (typeof v === 'number' && Number.isFinite(v) ? v : def)

// Una riga di `concorsi` con tutti i campi al loro posto (array sempre array, testi ripuliti).
// Le sole colonne pubbliche: qualunque altra cosa arrivasse non passa.
function daRigaConcorso(r) {
  const slug = testo(r.slug), titolo = testo(r.titolo), id = testo(r.id)
  if (!id || !slug || !titolo || !STATI_PUBBLICI.includes(r.stato)) return null
  return {
    id, slug, titolo,
    sottotitolo: testo(r.sottotitolo),
    tipo: testo(r.tipo) || 'Concerto',
    descrizione: testo(r.descrizione),
    immagine_url: testo(r.immagine_url),
    galleria_urls: stringhe(r.galleria_urls),
    evento_id: testo(r.evento_id),
    luogo: testo(r.luogo), venue: testo(r.venue), paese: testo(r.paese),
    data_evento: testo(r.data_evento)?.slice(0, 10) || null,
    data_inizio: testo(r.data_inizio), data_fine: testo(r.data_fine), data_estrazione: testo(r.data_estrazione),
    premi: lista(r.premi),
    usa_quiz: r.usa_quiz === true,
    quiz_a_passi: r.quiz_a_passi === true,
    datato: r.datato === true,
    domande: lista(r.domande),
    sondaggio: lista(r.sondaggio),
    termini_id: testo(r.termini_id),
    eta_minima: numero(r.eta_minima, 18),
    paesi_ammessi: stringhe(r.paesi_ammessi),
    stato: r.stato,
    seo_title: testo(r.seo_title), seo_description: testo(r.seo_description), seo_keywords: stringhe(r.seo_keywords),
    traduzioni: r.traduzioni && typeof r.traduzioni === 'object' && !Array.isArray(r.traduzioni) ? r.traduzioni : {},
    vincitori_pubblici: lista(r.vincitori_pubblici),
    pubblicato_at: testo(r.pubblicato_at),
    updated_at: testo(r.updated_at),
  }
}

async function esportaConcorsi() {
  const res = await leggiTabellaPubblica(
    `concorsi?select=${COLONNE_CONCORSI.join(',')}&stato=in.(${STATI_PUBBLICI.join(',')})&order=id.asc`)
  if (res.stato === 'errore') {
    console.warn(`${NOME} Concorsi: lettura non riuscita (${res.motivo}). Tengo il file esistente.`)
    tieniOVuoto(OUT_CONCORSI); return
  }
  if (res.stato === 'assente') {
    console.warn(`${NOME} Concorsi: tabella non ancora disponibile (HTTP ${res.http}${res.motivo ? ' ' + res.motivo : ''}). `
      + 'Lancia supabase/migrations/create_concorsi.sql nel gestionale. Per ora non ci sono concorsi.')
    scrivi(OUT_CONCORSI, []); return
  }
  const visti = new Set()
  const concorsi = res.righe.map(daRigaConcorso).filter(c => c && !visti.has(c.slug) && visti.add(c.slug))
  scrivi(OUT_CONCORSI, concorsi)
  const per = s => concorsi.filter(c => c.stato === s).length
  console.log(`${NOME} Concorsi ${concorsi.length} → content/concorsi.json `
    + `(${per('pubblicato')} pubblicati, ${per('chiuso')} chiusi, ${per('estratto')} estratti)`)
}

async function esportaTermini() {
  const res = await leggiTabellaPubblica(
    `concorsi_termini?select=${COLONNE_TERMINI.join(',')}&attivo=eq.true&order=versione.desc,id.asc`)
  if (res.stato === 'errore') {
    console.warn(`${NOME} Termini: lettura non riuscita (${res.motivo}). Tengo il file esistente.`)
    tieniOVuoto(OUT_TERMINI); return
  }
  if (res.stato === 'assente') {
    console.warn(`${NOME} Termini: tabella non ancora disponibile (HTTP ${res.http}${res.motivo ? ' ' + res.motivo : ''}). Nessun testo dei termini.`)
    scrivi(OUT_TERMINI, []); return
  }
  const termini = res.righe.flatMap(r => {
    const id = testo(r.id), contenuto = testo(r.contenuto)
    if (!id || !contenuto) return []
    return [{
      id, titolo: testo(r.titolo) || 'Termini e condizioni', contenuto,
      lingua: ['it', 'de', 'fr', 'en'].includes(r.lingua) ? r.lingua : 'it',
      versione: numero(r.versione, 1), updated_at: testo(r.updated_at),
    }]
  })
  scrivi(OUT_TERMINI, termini)
  console.log(`${NOME} Termini ${termini.length} → content/concorsi-termini.json`)
}

try {
  fs.mkdirSync(path.join(ROOT, 'content'), { recursive: true })
  if (!SB || !KEY) {
    console.warn(`${NOME} Mancano NEXT_PUBLIC_SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY: tengo i file esistenti (o li creo vuoti).`)
    tieniOVuoto(OUT_CONCORSI); tieniOVuoto(OUT_TERMINI)
  } else {
    await esportaConcorsi()
    await esportaTermini()
  }
} catch (e) {
  // l'export dei concorsi non deve mai fermare il build del sito
  console.warn(`${NOME} Errore inatteso (${e?.message}). Tengo i file esistenti.`)
  try { tieniOVuoto(OUT_CONCORSI); tieniOVuoto(OUT_TERMINI) } catch { /* anche scrivere puo' fallire (disco): il sito legge in modo difensivo */ }
}
// Niente process.exit() qui: con Node 24 su Windows uscire mentre le richieste fetch si stanno
// chiudendo manda in crash libuv ("Assertion failed: UV_HANDLE_CLOSING", uscita 127), e 127 ferma
// tutto il `npm run build`. Si lascia svuotare il ciclo degli eventi (di solito meno di un secondo);
// il timer, che non trattiene il processo, e' solo una rete di sicurezza se qualcosa restasse appeso.
process.exitCode = 0
setTimeout(() => process.exit(0), 8000).unref()
