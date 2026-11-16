#!/usr/bin/env node
/**
 * Gallerie fotografiche create nel gestionale senza articolo (my.tuttoitalia.ch, «Crea galleria»,
 * tabella web_gallerie, 03.11.2026). Scarica quelle pubblicate e le scrive in content/gallerie-gestionale.json,
 * che lib/gallerie.ts unisce alle 5 gallerie del vecchio sito (content/gallerie.json).
 *
 * Titolo e descrizione arrivano in italiano: le versioni de/fr/en si traducono qui con Claude e si
 * salvano nella colonna traduzioni della stessa riga, con l'impronta del testo italiano. Se il testo
 * cambia nel gestionale, al giro dopo si ritraduce. Senza chiave Anthropic restano in italiano.
 *
 * Non ferma mai la build: senza Supabase o senza tabella si tiene il file che c'e' (o un elenco vuoto).
 *
 *   node scripts/gallerie-gestionale.mjs            scarica e traduce i mancanti
 *   node scripts/gallerie-gestionale.mjs --scarica  solo scarica, nessuna traduzione
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { senzaTrattinoDeep } from '../lib/senza-trattino.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FILE = path.join(ROOT, 'content', 'gallerie-gestionale.json')
const SOLO_SCARICA = process.argv.includes('--scarica')
const MODELLO = 'claude-sonnet-5-5'
const LINGUE = ['de', 'fr', 'en']
const NOME = { de: 'tedesco', fr: 'francese', en: 'inglese' }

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

// testi da tradurre: titolo, descrizione e, dal 03.11.2026, titolo per Google e meta description («Genera»)
const campi = g => ({
  titolo: g.titolo,
  ...(g.descrizione ? { descrizione: g.descrizione } : {}),
  ...(g.foto_meta?.seo?.titolo ? { seo_titolo: g.foto_meta.seo.titolo } : {}),
  ...(g.foto_meta?.seo?.meta ? { meta: g.foto_meta.seo.meta } : {}),
})
const impronta = g => crypto.createHash('sha1').update(JSON.stringify(campi(g))).digest('hex').slice(0, 16)

const istruzioni = verso => `Sei il traduttore di TuttoItalia.ch, testata della comunità italiana in Svizzera.
Traduci i testi di una galleria fotografica di un evento dall'italiano in ${verso.map(l => `${NOME[l]} (${l})`).join(', ')}.
Regole:
- Tedesco svizzero: niente ß, usa sempre ss. Inglese britannico.
- Nomi di artisti, persone, marchi, città e titoli di tour o spettacoli restano come nell'originale.
- I nomi di ristoranti, pizzerie, hotel e locali non si traducono mai (Da Noi, Nonna, Dolce Vita, Acqua & Farina restano così). Nemmeno i nomi di classifiche e guide (50 Top Pizza Europa, Guida Michelin si può rendere solo come Michelin).
- Traduzione naturale da giornale, non letterale. Niente aggiunte, niente omissioni, nessun commento.
- Mai il trattino lungo (em dash): usa virgola, due punti o punto.
- Mai la virgola prima di e, ed, und, and, et.
- seo_titolo (titolo per Google) resta sotto i 60 caratteri, meta (meta description) sotto i 155 e finisce col punto.
- La descrizione può contenere HTML (<p>, <br>, <strong>, <em>, <a href>, <ul><li>): traduci solo il testo, lascia tag e indirizzi dei link identici.
- Un campo assente nell'input non va nell'output.
Rispondi con un oggetto JSON, una voce per lingua, con gli stessi nomi di campo dell'input.`

// Le traduzioni arrivano in JSON vincolato a uno schema (structured output, 06.11.2026): sempre valido anche con
// descrizioni lunghe piene di virgolette e caporali, che nel testo libero rompevano JSON.parse.
const schemaLingua = {
  type: 'object',
  properties: { titolo: { type: 'string' }, descrizione: { type: 'string' }, seo_titolo: { type: 'string' }, meta: { type: 'string' } },
  required: ['titolo'],
  additionalProperties: false,
}

async function traduci(g, verso) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': E.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODELLO, max_tokens: 8000,
      // prompt caching: con le stesse lingue mancanti (di solito tutte e tre) le istruzioni sono identiche a ogni galleria del ciclo
      system: [{ type: 'text', text: istruzioni(verso), cache_control: { type: 'ephemeral' } }],
      output_config: { format: { type: 'json_schema', schema: { type: 'object', properties: Object.fromEntries(verso.map(l => [l, schemaLingua])), required: verso, additionalProperties: false } } },
      messages: [{ role: 'user', content: JSON.stringify(campi(g)) }],
    }),
  })
  if (!r.ok) throw new Error(`Anthropic ${r.status} ${(await r.text()).slice(0, 300)}`)
  const d = await r.json()
  const testo = (d.content || []).filter(c => c.type === 'text').map(c => c.text).join('')
  const m = testo.match(/\{[\s\S]*\}/)
  if (!m) throw new Error(`risposta senza JSON (${d.stop_reason || '?'})`)
  return JSON.parse(m[0])
}

function scriviFile(gallerie) {
  fs.writeFileSync(FILE, JSON.stringify(senzaTrattinoDeep(gallerie), null, 1).replace(/\n/g, '\r\n') + '\r\n')
}

async function main() {
  if (!SB) { console.log('gallerie-gestionale: Supabase non configurato, tengo il file che c\'e\''); if (!fs.existsSync(FILE)) scriviFile([]); return }
  const r = await fetch(`${SB.url}/rest/v1/web_gallerie?pubblicata=eq.true&select=*&order=data.desc.nullslast`, { headers: sbHead })
  if (!r.ok) {
    // tabella non ancora creata (supabase/web_gallerie.sql nel gestionale) o rete: la build continua
    console.log(`gallerie-gestionale: lettura non riuscita (${r.status}), tengo il file che c'e'`)
    if (!fs.existsSync(FILE)) scriviFile([])
    return
  }
  const righe = await r.json()
  for (const g of righe) {
    const h = impronta(g)
    const tr = g.traduzioni && typeof g.traduzioni === 'object' ? g.traduzioni : {}
    const mancano = LINGUE.filter(l => tr[l]?.h !== h || !tr[l]?.titolo)
    if (!mancano.length || SOLO_SCARICA || !E.ANTHROPIC_API_KEY) continue
    try {
      const j = await traduci(g, mancano)
      const nuove = { ...tr }
      for (const l of mancano) if (j?.[l]?.titolo) nuove[l] = { titolo: String(j[l].titolo), descrizione: j[l].descrizione ? String(j[l].descrizione) : null, seo_titolo: j[l].seo_titolo ? String(j[l].seo_titolo) : null, meta: j[l].meta ? String(j[l].meta) : null, h }
      g.traduzioni = nuove
      await fetch(`${SB.url}/rest/v1/web_gallerie?id=eq.${g.id}`, { method: 'PATCH', headers: sbHead, body: JSON.stringify({ traduzioni: nuove }) })
      console.log(`gallerie-gestionale: tradotta «${g.titolo}» (${mancano.join(', ')})`)
    } catch (e) { console.log(`gallerie-gestionale: traduzione non riuscita per «${g.titolo}»: ${e.message}`) }
  }
  // stessa forma di content/gallerie.json (lib/gallerie.ts) piu' i campi del gestionale
  const out = righe.filter(g => Array.isArray(g.foto) && g.foto.length).map(g => {
    const h = impronta(g)
    const traduzioni = Object.fromEntries(LINGUE.filter(l => g.traduzioni?.[l]?.h === h && g.traduzioni[l].titolo)
      .map(l => [l, { titolo: g.traduzioni[l].titolo, descrizione: g.traduzioni[l].descrizione || null }]))
    // testi per Google per lingua (italiano dal gestionale, le altre tradotte qui)
    const seo = {}
    if (g.foto_meta?.seo?.titolo || g.foto_meta?.seo?.meta) seo.it = { titolo: g.foto_meta.seo.titolo || null, meta: g.foto_meta.seo.meta || null }
    for (const l of LINGUE) if (g.traduzioni?.[l]?.h === h && (g.traduzioni[l].seo_titolo || g.traduzioni[l].meta)) seo[l] = { titolo: g.traduzioni[l].seo_titolo || null, meta: g.traduzioni[l].meta || null }
    // tag di ogni foto nelle 4 lingue (scritti da «Genera», tag-foto li traduce gia'), come content/foto-meta.json
    const alt = {}
    for (const [u, m] of Object.entries(g.foto_meta?.galleria || {})) {
      if (!m || !String(m.alt || '').trim()) continue
      const v = { it: String(m.alt).trim() }
      for (const [l, t] of Object.entries(m.alt_i18n || {})) if (typeof t === 'string' && t.trim() && !v[l]) v[l] = t.trim()
      alt[u] = v
    }
    // punto di ritaglio di ogni foto («Posiziona la foto», 16.11.2026): { <url>: "x% y%" }, lib/foto-meta.ts fuocoFoto
    const fuoco = {}
    for (const [u, p] of Object.entries(g.foto_meta?.fuoco || {})) {
      if (!p || !Number.isFinite(Number(p.x)) || !Number.isFinite(Number(p.y)) || !g.foto.includes(u)) continue
      const n = v => Math.max(0, Math.min(100, Math.round(Number(v))))
      fuoco[u] = `${n(p.x)}% ${n(p.y)}%`
    }
    // parole per la ricerca nella pagina Foto: prima le parole chiave di «Genera», poi quelle dei tag delle foto
    const parole = [...new Set([...(g.foto_meta?.seo?.parole || []), ...Object.values(g.foto_meta?.galleria || {}).flatMap(m => String(m?.alt || '').toLowerCase().split(/[^\p{L}\p{N}]+/u)).filter(p => p.length > 3)])].slice(0, 40)
    return {
      slug: g.slug, titolo: g.titolo, descrizione: g.descrizione || null, fotografo: null, data: g.data || null, luogo: g.luogo || null,
      eventoId: g.evento_id || null, copertina: g.foto[0], foto: g.foto, parole,
      gestionale: true, fotografi: Array.isArray(g.fotografi) ? g.fotografi : [], visibilita: g.visibilita || 'auto', traduzioni, seo, alt,
      chiave: (g.foto_meta?.seo?.parole || []).slice(0, 8),
      // articolo collegato nel gestionale (14.11.2026): le foto escono anche nell'articolo
      articoloId: g.foto_meta?.articolo?.id || null,
      ...(Object.keys(fuoco).length ? { fuoco } : {}),
    }
  })
  scriviFile(out)
  console.log(`gallerie-gestionale: ${out.length} gallerie dal gestionale`)
}

main().catch(e => { console.log(`gallerie-gestionale: ${e.message}`); if (!fs.existsSync(FILE)) scriviFile([]) })
