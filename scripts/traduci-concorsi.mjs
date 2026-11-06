#!/usr/bin/env node
/**
 * Testi dei concorsi in tedesco, francese e inglese (/wettbewerbe, /concours, /contests).
 *
 * Stesso schema di traduci-eventi.mjs: l'interfaccia e' tradotta nel codice (components/concorsi/lingua.ts
 * e testi.ts), i testi scritti nel gestionale (titolo, descrizione, premi, domande) arrivano in italiano.
 * Questo script li traduce con Claude e li conserva in due posti:
 *  - content/concorsi-traduzioni.json, che la build legge (concorsoInLingua() in lib/concorsi-lingua.ts);
 *  - Supabase, tabella impostazioni, chiave "traduzione_concorso:<slug>", cosi' le traduzioni
 *    sopravvivono alle build in GitHub Actions senza rifarle ogni volta.
 * Chiave = slug (le voci dell'archivio storico non hanno un id del gestionale).
 * Ogni traduzione porta l'impronta dei testi italiani (lib/concorsi-impronta.mjs).
 *
 *   node scripts/traduci-concorsi.mjs             scarica, traduce i mancanti (serve ANTHROPIC_API_KEY), salva
 *   node scripts/traduci-concorsi.mjs --scarica   solo scarica da Supabase
 *
 * Non ferma mai la build: senza chiave o senza Supabase i concorsi restano in italiano.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { campiConcorso, improntaConcorso } from '../lib/concorsi-impronta.mjs'
import { senzaTrattino } from '../lib/senza-trattino.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = path.join(ROOT, 'content')
const FILE = path.join(CONTENT, 'concorsi-traduzioni.json')
const SOLO_SCARICA = process.argv.includes('--scarica')
const MODELLO = 'claude-sonnet-5-5'
const LINGUE = ['de', 'fr', 'en']
const CHIAVE = 'traduzione_concorso:'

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

const leggi = f => { try { return JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8')) } catch { return null } }

async function scaricaDaSupabase() {
  if (!SB) return null
  const r = await fetch(`${SB.url}/rest/v1/impostazioni?select=chiave,valore&chiave=like.${encodeURIComponent(CHIAVE)}*`, { headers: sbHead })
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
  const tutte = {}
  for (const x of await r.json()) if (x.valore?.h) tutte[x.chiave.slice(CHIAVE.length)] = x.valore
  return tutte
}

async function salvaSuSupabase(slug, valore) {
  if (!SB) return
  const r = await fetch(`${SB.url}/rest/v1/impostazioni?on_conflict=chiave`, {
    method: 'POST',
    headers: { ...sbHead, Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify([{ chiave: `${CHIAVE}${slug}`, valore }]),
  })
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
}

const ISTRUZIONI = `Sei il traduttore di TuttoItalia.ch, testata della comunità italiana in Svizzera.
Traduci i testi di un concorso a premi (biglietti per concerti ed eventi) dall'italiano in tedesco (de, svizzero: niente ß, usa ss), francese (fr) e inglese (en, britannico).
Regole:
- Mantieni ESATTAMENTE i tag HTML, gli attributi e i link: traduci solo il testo visibile.
- Nomi di artisti, squadre, tour, spettacoli, stadi, locali e marchi restano come sono.
- Nomi di città nella forma della lingua (Zurigo: Zürich, Zurich, Zurich; Ginevra: Genf, Genève, Geneva).
- Le opzioni di risposta (campi che finiscono con _o seguito da un numero) sono risposte di un quiz: traducile in modo fedele e breve, una per una, senza cambiarne il senso. Nomi propri e numeri restano identici.
- Il tedesco e il francese si rivolgono al lettore con il tu (du, tu), l'inglese con you.
- Tono naturale, non letterale. Niente aggiunte, niente omissioni.
- Mai il trattino lungo (em dash): usa virgola, due punti o punto.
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

/** Concorsi del gestionale e voci dell'archivio storico (di queste solo titolo e premi). */
function concorsi() {
  const gest = (leggi('concorsi.json') || []).filter(c => c && c.slug)
  const visti = new Set(gest.map(c => c.slug))
  const storico = (leggi('concorsi-storico.json') || [])
    .filter(v => v && v.slug && !visti.has(v.slug))
    .map(v => ({ slug: v.slug, titolo: v.titolo, premi: v.premi }))
  return [...gest, ...storico]
}

async function main() {
  let trad = leggi('concorsi-traduzioni.json') || {}
  try {
    const remoto = await scaricaDaSupabase()
    if (remoto) { trad = { ...trad, ...remoto }; console.log(`Traduzioni concorsi da Supabase: ${Object.keys(remoto).length}.`) }
  } catch (e) {
    console.log(`Traduzioni concorsi: Supabase non letto (${e.message}), tengo il file.`)
  }

  const tutti = concorsi()
  const daFare = tutti.filter(c => Object.keys(campiConcorso(c)).length && trad[c.slug]?.h !== improntaConcorso(c))
  console.log(`Concorsi: ${tutti.length}, da tradurre: ${daFare.length}.`)

  if (!SOLO_SCARICA && daFare.length) {
    if (!E.ANTHROPIC_API_KEY) {
      console.log('Traduzioni concorsi: nessuna ANTHROPIC_API_KEY, i nuovi restano in italiano.')
    } else {
      let fatti = 0, errori = 0
      for (const c of daFare) {
        try {
          const valore = { h: improntaConcorso(c), ...(await traduci(campiConcorso(c))) }
          trad[c.slug] = valore
          await salvaSuSupabase(c.slug, valore).catch(err => console.log(`  ${c.slug}: tradotto, ma non salvato su Supabase (${err.message})`))
          fatti++
          console.log(`  ${c.slug}: ok`)
          fs.writeFileSync(FILE, JSON.stringify(trad, null, 1) + '\n')
        } catch (err) {
          errori++
          console.log(`  ${c.slug}: ${err.message}`)
        }
      }
      console.log(`Tradotti ${fatti}, errori ${errori}.`)
    }
  }

  const vivi = new Set(tutti.map(c => c.slug))
  const pulito = Object.fromEntries(Object.entries(trad).filter(([s]) => SOLO_SCARICA || vivi.has(s)).sort(([a], [b]) => a.localeCompare(b)))
  fs.writeFileSync(FILE, JSON.stringify(pulito, null, 1) + '\n')
  console.log(`content/concorsi-traduzioni.json: ${Object.keys(pulito).length} concorsi.`)
}

main().catch(e => { console.log(`Traduzioni concorsi: errore non bloccante (${e.message}).`) })
