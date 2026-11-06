#!/usr/bin/env node
/**
 * Offerte di lavoro nelle quattro lingue del sito (/lavoro/<slug>, /de/lavoro/<slug>, /fr/..., /en/...).
 *
 * Le scritte fisse della pagina sono tradotte nel codice (lib/lavoro.ts, components/lavoro/Dettaglio.tsx);
 * il testo dell'annuncio (titolo e descrizione) arriva dal gestionale nella lingua in cui l'ha scritto
 * l'azienda (campo lang, di solito 'it'). Questo script lo traduce con Claude nelle altre tre lingue
 * e conserva le traduzioni in due posti, come scripts/traduci-eventi.mjs:
 *  - content/lavoro-traduzioni.json, che la build legge (offertaInLingua() in lib/lavoro-dati.ts);
 *  - Supabase, tabella impostazioni, una riga per offerta: chiave "traduzione_lavoro:<id>",
 *    cosi' le traduzioni sopravvivono alle build in GitHub Actions senza rifarle ogni volta.
 * Ogni traduzione porta l'impronta del testo originale (lib/lavoro-impronta.mjs): se il testo
 * cambia in gestionale, la traduzione vecchia non si usa piu' e al giro dopo si rifa'.
 *
 *   node scripts/traduci-lavoro.mjs             scarica da Supabase, traduce i mancanti (serve ANTHROPIC_API_KEY), salva
 *   node scripts/traduci-lavoro.mjs --scarica   solo scarica da Supabase in content/ (nessuna traduzione)
 *   node scripts/traduci-lavoro.mjs --max=20    al massimo 20 offerte da tradurre in questo giro
 *   node scripts/traduci-lavoro.mjs --solo=<id o slug>   traduce solo quell'offerta (prove)
 *
 * Senza chiave Anthropic o senza Supabase non si ferma mai la build: si tiene quello che c'e'
 * e le pagine senza traduzione mostrano il testo originale con l'interfaccia nella lingua della pagina.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { improntaOfferta, campiOfferta, linguaOfferta } from '../lib/lavoro-impronta.mjs'
import { senzaTrattino, senzaTrattinoDeep } from '../lib/senza-trattino.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = path.join(ROOT, 'content')
const FILE = path.join(CONTENT, 'lavoro-traduzioni.json')
const SOLO_SCARICA = process.argv.includes('--scarica')
const MAX = Number((process.argv.find(a => a.startsWith('--max=')) || '').slice(6)) || 200
const SOLO = (process.argv.find(a => a.startsWith('--solo=')) || '').slice(7)
const MODELLO = 'claude-sonnet-5-5'
const TUTTE = ['it', 'de', 'fr', 'en']
const NOME = { it: 'italiano', de: 'tedesco', fr: 'francese', en: 'inglese' }
const PREFISSO = 'traduzione_lavoro:'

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

// come lib/lavoro-dati.ts: l'impronta si calcola sul testo gia' ripulito, altrimenti non coinciderebbe
const leggi = f => { try { return senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8'))) } catch { return null } }

async function scaricaDaSupabase() {
  if (!SB) return null
  const tutte = {}
  for (let da = 0; ; da += 1000) {
    const r = await fetch(`${SB.url}/rest/v1/impostazioni?select=chiave,valore&chiave=like.${PREFISSO}*`, {
      headers: { ...sbHead, Range: `${da}-${da + 999}` },
    })
    if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
    const righe = await r.json()
    for (const x of righe) if (x.valore?.h) tutte[x.chiave.slice(PREFISSO.length)] = x.valore
    if (righe.length < 1000) break
  }
  return tutte
}

async function salvaSuSupabase(id, valore) {
  if (!SB) return
  const r = await fetch(`${SB.url}/rest/v1/impostazioni?on_conflict=chiave`, {
    method: 'POST',
    headers: { ...sbHead, Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify([{ chiave: `${PREFISSO}${id}`, valore }]),
  })
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
}

const istruzioni = (da, verso) => `Sei il traduttore di TuttoItalia.ch, testata della comunità italiana in Svizzera, che pubblica una bacheca di offerte di lavoro.
Traduci il testo di un annuncio di lavoro dal ${NOME[da]} in ${verso.map(l => `${NOME[l]} (${l})`).join(', ')}.
Regole:
- Tedesco svizzero: niente ß, usa sempre ss. Inglese britannico.
- Tono neutro e professionale da annuncio di lavoro. Forma di cortesia: «Sie» in tedesco, «vous» in francese, «lei» in italiano. In inglese «you».
- Nel titolo del posto, se l'originale indica i generi (m/f, m/w/d, h/f), usa la forma della lingua: (m/f) in italiano, (m/w/d) in tedesco, (h/f) in francese, niente in inglese.
- Nomi propri di persone, nome dell'azienda, marchi, nomi di città e località, sigle dei cantoni e indirizzi restano ESATTAMENTE come nell'originale.
- Conserva ESATTAMENTE la struttura della descrizione: stesse righe e stessi a capo (anche le righe vuote), le righe che sono un titolo in grassetto «**Titolo:**» restano così (traduci solo il testo fra gli asterischi), le righe di elenco che iniziano con «- » (o «• ») restano righe di elenco con lo stesso segno, il grassetto «**...**» dentro il testo resta.
- Email, numeri di telefono, link, importi, percentuali e date restano come sono.
- Traduzione naturale, non letterale. Niente aggiunte, niente omissioni, nessun commento.
- Mai il trattino lungo (em dash): usa virgola, due punti o punto.
- Mai la virgola prima di e, ed, und, and, et (niente virgola di Oxford).
- Se un campo è vuoto o assente nell'input, non metterlo nell'output.
Rispondi SOLO con un oggetto JSON: {${verso.map(l => `"${l}":{...}`).join(',')}}, con gli stessi nomi di campo dell'input.`

async function traduci(campi, da) {
  const verso = TUTTE.filter(l => l !== da)
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': E.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODELLO,
      max_tokens: 16000,
      thinking: { type: 'between_tools' },
      // prompt caching: con la stessa lingua di partenza (quasi sempre it) le istruzioni sono identiche a ogni offerta del ciclo
      system: [{ type: 'text', text: istruzioni(da, verso), cache_control: { type: 'ephemeral' } }],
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
  for (const l of verso) {
    if (!j[l]) throw new Error(`manca la lingua ${l}`)
    out[l] = {}
    for (const c of Object.keys(campi)) if (typeof j[l][c] === 'string' && j[l][c].trim()) out[l][c] = senzaTrattino(j[l][c].trim())
  }
  return out
}

async function main() {
  let trad = leggi('lavoro-traduzioni.json') || {}
  try {
    const remoto = await scaricaDaSupabase()
    if (remoto) { trad = { ...trad, ...remoto }; console.log(`Traduzioni lavoro da Supabase: ${Object.keys(remoto).length}.`) }
  } catch (e) {
    console.log(`Traduzioni lavoro: Supabase non letto (${e.message}), tengo il file.`)
  }

  const offerte = (leggi('lavoro.json') || []).filter(o => o && o.id && o.slug)
  const conTesto = offerte.filter(o => Object.keys(campiOfferta(o)).length)
  let daFare = conTesto.filter(o => trad[o.id]?.h !== improntaOfferta(o))
  if (SOLO) daFare = daFare.filter(o => o.id === SOLO || o.slug === SOLO)
  console.log(`Offerte con testo: ${conTesto.length}, da tradurre: ${daFare.length}.`)

  if (!SOLO_SCARICA && daFare.length) {
    if (!E.ANTHROPIC_API_KEY) {
      console.log('Traduzioni lavoro: nessuna ANTHROPIC_API_KEY, le offerte nuove restano nella lingua originale.')
    } else {
      let fatti = 0, errori = 0
      for (const o of daFare.slice(0, SOLO ? 1 : MAX)) {
        const da = linguaOfferta(o)
        try {
          const valore = { h: improntaOfferta(o), lang: da, ...(await traduci(campiOfferta(o), da)) }
          trad[o.id] = valore
          await salvaSuSupabase(o.id, valore).catch(err => console.log(`  ${o.slug}: tradotta, ma non salvata su Supabase (${err.message})`))
          fatti++
          console.log(`  ${o.slug}: ok (${da} -> ${TUTTE.filter(l => l !== da).join(', ')})`)
          fs.writeFileSync(FILE, JSON.stringify(trad, null, 1) + '\n') // salva a ogni passo: un errore a meta' non butta il lavoro
        } catch (err) {
          errori++
          console.log(`  ${o.slug}: ${err.message}`)
        }
      }
      console.log(`Tradotte ${fatti}, errori ${errori}.`)
    }
  }

  // Si tengono solo le traduzioni di offerte ancora online: il file resta piccolo.
  // Non con --scarica: gira dentro sync-impostazioni.mjs, e un content/lavoro.json vuoto per un
  // errore di rete non deve cancellare il file (le righe in Supabase restano comunque).
  const vive = new Set(offerte.map(o => o.id))
  const pulito = Object.fromEntries(Object.entries(trad).filter(([id]) => SOLO_SCARICA || vive.has(id)).sort(([a], [b]) => a.localeCompare(b)))
  fs.writeFileSync(FILE, JSON.stringify(pulito, null, 1) + '\n')
  console.log(`content/lavoro-traduzioni.json: ${Object.keys(pulito).length} offerte.`)
}

main().catch(e => { console.log(`Traduzioni lavoro: errore non bloccante (${e.message}).`) })
