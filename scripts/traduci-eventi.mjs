#!/usr/bin/env node
/**
 * Testi delle schede eventi in tedesco, francese e inglese (/de/eventi, /fr/eventi, /en/eventi).
 *
 * L'interfaccia delle pagine eventi e' tradotta nel codice (lib/eventi-i18n.ts); i testi scritti
 * in gestionale (descrizione, titolo e descrizione SEO, note sui biglietti) arrivano in italiano.
 * Questo script li traduce con Claude e li conserva in due posti:
 *  - content/eventi-traduzioni.json, che la build legge (eventoInLingua() in lib/eventi.ts);
 *  - Supabase, tabella impostazioni, una riga per evento: chiave "traduzione_evento:<id>",
 *    cosi' le traduzioni sopravvivono alle build in GitHub Actions senza rifarle ogni volta.
 * Ogni traduzione porta l'impronta del testo italiano (lib/eventi-impronta.mjs): se il testo
 * cambia in gestionale, la traduzione vecchia non si usa piu' e al giro dopo si rifa'.
 *
 *   node scripts/traduci-eventi.mjs             scarica da Supabase, traduce i mancanti (serve ANTHROPIC_API_KEY), salva
 *   node scripts/traduci-eventi.mjs --scarica   solo scarica da Supabase in content/ (nessuna traduzione)
 *   node scripts/traduci-eventi.mjs --max=20    al massimo 20 eventi da tradurre in questo giro
 *
 * Senza chiave Anthropic o senza Supabase non si ferma mai la build: si tiene quello che c'e'
 * e le schede senza traduzione restano col testo italiano.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { improntaEvento } from '../lib/eventi-impronta.mjs'
import { senzaTrattino, senzaTrattinoDeep } from '../lib/senza-trattino.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = path.join(ROOT, 'content')
const FILE = path.join(CONTENT, 'eventi-traduzioni.json')
const SOLO_SCARICA = process.argv.includes('--scarica')
const MAX = Number((process.argv.find(a => a.startsWith('--max=')) || '').slice(6)) || 400
const MODELLO = 'claude-sonnet-5-5'
const LINGUE = ['de', 'fr', 'en']
const CAMPI = ['description', 'seoTitle', 'seoDescription', 'ticketInfo']

function env() {
  const out = { ...process.env }
  const p = process.env.PLATFORM_ENV || path.resolve(ROOT, '..', 'tuttoitalia-platform', '.env.local')
  if (fs.existsSync(p)) {
    for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
      const i = line.indexOf('=')
      if (i < 0) continue
      const k = line.slice(0, i).trim()
      if (!out[k]) out[k] = line.slice(i + 1).trim().replace(/^"|"$/g, '')
    }
  }
  return out
}
const E = env()
const SB = E.NEXT_PUBLIC_SUPABASE_URL && E.SUPABASE_SERVICE_ROLE_KEY
  ? { url: E.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, ''), key: E.SUPABASE_SERVICE_ROLE_KEY } : null
const sbHead = SB ? { apikey: SB.key, Authorization: `Bearer ${SB.key}`, 'Content-Type': 'application/json' } : {}

// come lib/eventi.ts: l'impronta si calcola sul testo gia' ripulito, altrimenti non coinciderebbe
const leggi = f => { try { return senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8'))) } catch { return null } }

// Nella stessa ricostruzione lo script gira due volte (sync-impostazioni.mjs con --scarica,
// poi npm run build): la seconda volta usa la copia del primo giro invece di riscaricare
// tutte le traduzioni (circa 670 KB di egress Supabase a ogni ricostruzione). Vale solo
// per lo stesso run di GitHub Actions: tra un run e l'altro si riscarica sempre.
const COPIA = path.join(ROOT, '.cache-sync', 'traduzioni-eventi.json')
const RUN = process.env.GITHUB_RUN_ID || ''
function leggiCopia() {
  if (!RUN) return null
  try { const c = JSON.parse(fs.readFileSync(COPIA, 'utf8')); return c.run === RUN && c.valore && typeof c.valore === 'object' ? c.valore : null } catch { return null }
}
function scriviCopia(valore) {
  if (!RUN) return
  try { fs.mkdirSync(path.dirname(COPIA), { recursive: true }); fs.writeFileSync(COPIA, JSON.stringify({ run: RUN, valore })) } catch { /* al prossimo giro si riscarica */ }
}

async function scaricaDaSupabase() {
  if (!SB) return null
  const copia = leggiCopia()
  if (copia) { console.log('Traduzioni eventi: copia di questo giro, niente download.'); return copia }
  const tutte = {}
  for (let da = 0; ; da += 1000) {
    const r = await fetch(`${SB.url}/rest/v1/impostazioni?select=chiave,valore&chiave=like.traduzione_evento:*`, {
      headers: { ...sbHead, Range: `${da}-${da + 999}` },
    })
    if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
    const righe = await r.json()
    for (const x of righe) if (x.valore?.h) tutte[x.chiave.slice('traduzione_evento:'.length)] = x.valore
    if (righe.length < 1000) break
  }
  scriviCopia(tutte)
  return tutte
}

async function salvaSuSupabase(id, valore) {
  if (!SB) return
  const r = await fetch(`${SB.url}/rest/v1/impostazioni?on_conflict=chiave`, {
    method: 'POST',
    headers: { ...sbHead, Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify([{ chiave: `traduzione_evento:${id}`, valore }]),
  })
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
}

const ISTRUZIONI = `Sei il traduttore di TuttoItalia.ch, testata della comunità italiana in Svizzera.
Traduci i testi di una scheda evento dall'italiano in tedesco (de, svizzero: niente ß, usa ss), francese (fr) e inglese (en, britannico).
Regole:
- Mantieni ESATTAMENTE i tag HTML, gli attributi e i link: traduci solo il testo visibile.
- Nomi di artisti, tour, spettacoli, locali e marchi restano come sono. I titoli di canzoni e album restano in originale.
- Nomi di città nella forma della lingua (Zurigo: Zürich, Zurich, Zurich; Ginevra: Genf, Genève, Geneva).
- Tono giornalistico, naturale, non letterale. Niente aggiunte, niente omissioni.
- Mai il trattino lungo (em dash): usa virgola, due punti o punto.
- Se un campo è vuoto o assente nell'input, non metterlo nell'output.
Rispondi SOLO con un oggetto JSON: {"de":{...},"fr":{...},"en":{...}}, con gli stessi nomi di campo dell'input.`

async function traduci(campi) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': E.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODELLO,
      max_tokens: 16000,
      thinking: { type: 'between_tools' },
      // prompt caching: le istruzioni sono uguali per ogni elemento del ciclo, dal secondo in poi si rileggono dalla cache (0,1x)
      system: [{ type: 'text', text: ISTRUZIONI, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: JSON.stringify(campi) }],
    }),
  })
  if (!r.ok) throw new Error(`Anthropic ${r.status} ${(await r.text()).slice(0, 300)}`)
  const d = await r.json()
  const testo = (d.content || []).filter(c => c.type === 'text').map(c => c.text).join('')
  const m = testo.match(/\{[\s\S]*\}/)
  if (!m) throw new Error('risposta senza JSON')
  const j = JSON.parse(m[0])
  const out = {}
  for (const l of LINGUE) {
    if (!j[l]) throw new Error(`manca la lingua ${l}`)
    out[l] = {}
    for (const c of Object.keys(campi)) if (typeof j[l][c] === 'string' && j[l][c].trim()) out[l][c] = senzaTrattino(j[l][c].trim())
  }
  return out
}

async function main() {
  let trad = leggi('eventi-traduzioni.json') || {}
  try {
    const remoto = await scaricaDaSupabase()
    if (remoto) { trad = { ...trad, ...remoto }; console.log(`Traduzioni eventi da Supabase: ${Object.keys(remoto).length}.`) }
  } catch (e) {
    console.log(`Traduzioni eventi: Supabase non letto (${e.message}), tengo il file.`)
  }

  const eventi = [...(leggi('eventi.json') || []), ...(leggi('eventi-archivio.json') || []).filter(e => !e.breve)]
  const daFare = eventi.filter(e => CAMPI.some(c => e[c]) && trad[e.id]?.h !== improntaEvento(e))
  console.log(`Eventi con testo: ${eventi.filter(e => CAMPI.some(c => e[c])).length}, da tradurre: ${daFare.length}.`)

  if (!SOLO_SCARICA && daFare.length) {
    if (!E.ANTHROPIC_API_KEY) {
      console.log('Traduzioni eventi: nessuna ANTHROPIC_API_KEY, i nuovi restano in italiano.')
    } else {
      let fatti = 0, errori = 0
      for (const e of daFare.slice(0, MAX)) {
        const campi = Object.fromEntries(CAMPI.filter(c => e[c]).map(c => [c, e[c]]))
        try {
          const valore = { h: improntaEvento(e), ...(await traduci(campi)) }
          trad[e.id] = valore
          await salvaSuSupabase(e.id, valore).catch(err => console.log(`  ${e.slug}: tradotto, ma non salvato su Supabase (${err.message})`))
          fatti++
          console.log(`  ${e.slug}: ok`)
          fs.writeFileSync(FILE, JSON.stringify(trad, null, 1) + '\n') // salva a ogni passo: un errore a meta' non butta il lavoro
        } catch (err) {
          errori++
          console.log(`  ${e.slug}: ${err.message}`)
        }
      }
      console.log(`Tradotti ${fatti}, errori ${errori}.`)
    }
  }

  scriviCopia(trad) // comprende quelle appena tradotte

  // Si tengono solo le traduzioni di eventi che esistono ancora: il file resta piccolo.
  // Non con --scarica: gira prima dell'export degli eventi (sync-impostazioni.mjs), quando
  // content/eventi.json e' ancora la copia vecchia e gli eventi nuovi non ci sono.
  const vivi = new Set(eventi.map(e => e.id))
  const pulito = Object.fromEntries(Object.entries(trad).filter(([id]) => SOLO_SCARICA || vivi.has(id)).sort(([a], [b]) => a.localeCompare(b)))
  fs.writeFileSync(FILE, JSON.stringify(pulito, null, 1) + '\n')
  console.log(`content/eventi-traduzioni.json: ${Object.keys(pulito).length} eventi.`)
}

main().catch(e => { console.log(`Traduzioni eventi: errore non bloccante (${e.message}).`) })
