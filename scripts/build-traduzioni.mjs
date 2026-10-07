#!/usr/bin/env node
/**
 * content/traduzioni.json: da uno slug alle sue versioni nelle altre lingue.
 *
 * Gli articoli non portano un codice che leghi le quattro versioni, quindi le
 * si ritrova per indizi, in due passi.
 *
 *   1. Foto + data. Una traduzione riusa quasi sempre la copertina e la data
 *      dell'originale. Se lo stesso giorno esce una serie di articoli con la
 *      stessa copertina, il gruppo contiene due volte la stessa lingua: allora
 *      si divide usando i numeri del titolo, che non cambiano da una lingua
 *      all'altra ("2027", "4 dicembre" / "4 December" / "4. Dezember").
 *   2. Giorno + famiglia di rubrica + numeri del titolo. Serve quando una
 *      versione e' uscita con un'altra copertina e al passo 1 era rimasta sola.
 *
 * Un gruppo viene scartato se resta ambiguo o se mette insieme rubriche che non
 * sono l'una la sorella dell'altra: meglio nessun collegamento che uno
 * sbagliato, perche' il selettore di lingua ci porta sopra il lettore.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = path.join(ROOT, 'content')

// Stessa tabella di lib/i18n.ts (le rubriche non seguono una regola sola).
const PARALLELE = [
  ['attualita', 'aktuell', 'actualite-french', 'actuality'],
  ['cinema', 'kino', 'cinema-french', 'cinema-english'],
  ['eventi', 'veranstaltungen', 'evenements', 'events'],
  ['gastronomia', 'gastronomie-german', 'gastronomie-french', 'gastronomy'],
  ['imprese', 'unternehmen', 'entreprises', 'business'],
  ['motori', 'motoren', 'moteurs', 'car-motorcycle'],
  ['musica', 'musik', 'musique', 'music'],
  ['sport', 'sport-german', 'sport-french', 'sports-english'],
  ['turismo', 'tourismus', 'tourisme', 'tourism'],
  ['wellness-e-salute', 'wellness-deutsch', 'wellness-fr', 'wellness-english'],
  ['politica', 'politik', 'politique', 'politics'],
  ['lettere-dei-lettori', 'leserbriefe', 'courrier-des-lecteurs', 'readers-letters'],
]
const famiglia = new Map()
PARALLELE.forEach((riga, i) => riga.forEach(slug => famiglia.set(slug, i)))

const articoli = JSON.parse(fs.readFileSync(path.join(CONTENT, 'articoli.json'), 'utf8'))

const foto = a => `${a.image || a.thumb || ''}|${String(a.date || '').slice(0, 10)}`
const numeri = a => [...String(a.title || '').matchAll(/\d+/g)].map(m => m[0]).sort().join('-')

/** Un gruppo vale solo se ha una lingua sola per articolo e rubriche sorelle. */
function buono(g) {
  if (g.length < 2) return false
  if (new Set(g.map(a => a.lang)).size !== g.length) return false
  const fam = g.map(a => famiglia.get(a.category_slug)).filter(x => x !== undefined)
  return !(fam.length && new Set(fam).size > 1)
}

// ── Passo 1: foto + data ────────────────────────────────────────────────────
const perFoto = new Map()
for (const a of articoli) {
  const k = foto(a)
  if (k.startsWith('|')) continue          // senza foto: non si puo' accoppiare
  if (!perFoto.has(k)) perFoto.set(k, [])
  perFoto.get(k).push(a)
}

let gruppi = []
let divisi = 0, scartati = 0
for (const g of perFoto.values()) {
  if (g.length === 1 || buono(g)) { gruppi.push(g); continue }

  const sotto = new Map()
  for (const a of g) {
    const k = numeri(a)
    if (!sotto.has(k)) sotto.set(k, [])
    sotto.get(k).push(a)
  }
  let recuperati = 0
  for (const s of sotto.values()) {
    if (s.length === 1 || buono(s)) { gruppi.push(s); if (s.length > 1) recuperati++ }
  }
  if (recuperati) divisi++
  else scartati++
}

// ── Passo 2: stessa notizia, copertina diversa ─────────────────────────────
const chiaveNotizia = g => {
  const ks = new Set(g.map(a => {
    const fam = famiglia.get(a.category_slug)
    if (fam === undefined) return 'x'
    return `${String(a.date || '').slice(0, 10)}|${fam}|${numeri(a)}`
  }))
  const k = ks.size === 1 ? [...ks][0] : null
  return k === 'x' ? null : k
}

const perNotizia = new Map()
for (const g of gruppi) {
  const k = chiaveNotizia(g)
  if (!k) continue
  if (!perNotizia.has(k)) perNotizia.set(k, [])
  perNotizia.get(k).push(g)
}

let uniti = 0
const assorbiti = new Set()
for (const lista of perNotizia.values()) {
  if (lista.length < 2) continue
  const insieme = []
  const usati = []
  for (const g of lista) {
    if (g.some(a => insieme.some(b => b.lang === a.lang))) continue
    insieme.push(...g)
    usati.push(g)
  }
  if (usati.length < 2 || !buono(insieme)) continue
  usati.forEach(g => assorbiti.add(g))
  gruppi.push(insieme)
  uniti++
}
gruppi = gruppi.filter(g => !assorbiti.has(g))

// ── Scrittura ───────────────────────────────────────────────────────────────
const mappa = {}
let legati = 0
for (const g of gruppi) {
  if (g.length < 2) continue
  for (const a of g) {
    const altre = {}
    for (const b of g) if (b.slug !== a.slug) altre[b.lang] = b.slug
    mappa[a.slug] = altre
    legati++
  }
}

// ── Collegamenti esatti di Webflow (campi italian/german/french/english-version) ──
// content/traduzioni-webflow.json, estratto una volta dall'API Webflow (01.10.2026):
// valgono piu' degli indizi foto+data, che lasciavano 37 articoli italiani "senza
// traduzioni" e 93 traduzioni senza originale pur essendo collegati su Webflow.
let daWebflow = 0
try {
  const wf = JSON.parse(fs.readFileSync(path.join(CONTENT, 'traduzioni-webflow.json'), 'utf8'))
  const sulSito = new Set(articoli.map(a => a.slug))
  for (const [slug, altre] of Object.entries(wf)) {
    if (!sulSito.has(slug)) continue
    const valide = Object.fromEntries(Object.entries(altre).filter(([, s]) => sulSito.has(s)))
    if (!Object.keys(valide).length) continue
    if (!mappa[slug]) legati++
    mappa[slug] = { ...(mappa[slug] || {}), ...valide }
    daWebflow++
  }
} catch { /* file assente */ }

// ── Collegamenti esatti dal gestionale («Traduci + collega») ────────────────
// Scritti da sync_nuovo_sito.mjs: valgono piu' degli indizi. Si tengono solo le
// versioni che esistono davvero sul sito.
let esatti = 0
try {
  const gest = JSON.parse(fs.readFileSync(path.join(CONTENT, 'traduzioni-gestionale.json'), 'utf8'))
  const sulSito = new Set(articoli.map(a => a.slug))
  for (const [slug, altre] of Object.entries(gest)) {
    if (!sulSito.has(slug)) continue
    const valide = Object.fromEntries(Object.entries(altre).filter(([, s]) => sulSito.has(s)))
    if (!Object.keys(valide).length) continue
    if (!mappa[slug]) legati++
    mappa[slug] = { ...(mappa[slug] || {}), ...valide }
    esatti++
  }
} catch { /* file assente: si usano solo gli indizi */ }

fs.writeFileSync(path.join(CONTENT, 'traduzioni.json'), JSON.stringify(mappa) + '\n')
console.log(`traduzioni.json: ${legati} articoli collegati (${perFoto.size} gruppi per foto, ${divisi} divisi per titolo, ${uniti} riuniti per notizia, ${scartati} scartati, ${daWebflow} da Webflow, ${esatti} dal gestionale).`)
