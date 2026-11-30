#!/usr/bin/env node
/**
 * Spazio riservato al banner in testata (top-leaderboard), calcolato a ogni build.
 *
 * Il sito e' statico e la campagna della testata si sceglie nel browser dopo il caricamento
 * (lib/banner-scelta.ts, istantanea media.tuttoitalia.ch/ad/banner.json). L'HTML nasceva con lo spazio
 * alto 0 e, quando arrivava il banner, tutta la pagina scendeva fino a 250 px: Core Web Vitals con CLS
 * sopra 0,1 su 1.778 URL da computer e 420 da telefono (Search Console, 30.11.2026).
 *
 * Qui si leggono le campagne attive in testata con la STESSA scelta del browser (scegliDaIstantanea,
 * tradotta al volo da lib/banner-scelta.ts, per un lettore di Zurigo) e si scrive in
 * content/banner-riserva.json:
 * - riserva: il formato del creativo piu' probabile su una pagina qualunque. Formato = stessa proporzione e
 *   stessa altezza massima, cioe' la stessa cornice a ogni larghezza dello schermo; vince la quota piu' alta.
 *   null: nessuna campagna, lo spazio resta a zero come prima;
 * - home: lo stesso per le home, solo se diverso (campagne mirate per pagina nella Mappa banner);
 * - misura: base e altezza della testata scelte nella Mappa banner (stessi --ad-sw/--ad-sh del browser);
 * - note: la misura dei creativi della testata che non l'hanno nel nome del file (foto con sharp, mp4 dal
 *   box tkhd), cosi' la cornice e' giusta prima che il file si carichi.
 * components/BannerSlot.tsx riserva da subito quello spazio, invisibile finche' la campagna non arriva.
 *
 * Mai bloccante. Se l'istantanea non si legge (tre tentativi) o un creativo non si misura, resta l'ultimo
 * valore buono: in CI la copia in .cache-sync (passa da una build all'altra con actions/cache), altrimenti
 * il file del repository. Nel file niente date: con le stesse campagne le pagine restano identiche.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FILE = path.join(ROOT, 'content', 'banner-riserva.json')
const COPIA = path.join(ROOT, '.cache-sync', 'banner-riserva.json')
const ISTANTANEA = 'https://media.tuttoitalia.ch/ad/banner.json'
const MISURE = 'https://my.tuttoitalia.ch/api/pubblico/banner?action=misure'
const POSIZIONE = 'home_leaderboard'
const SLOT = 'top-leaderboard'
// Lettore tipo: Zurigo, dove abita la maggior parte dei lettori. Comune 261 = quello che
// /api/pubblico/luogo-banner da' ai CAP 8001-8064, cosi' contano anche le campagne a zona.
const LETTORE = { country: 'CH', region: 'ZH', cap: '8001', city: 'Zürich', zona: 'tedesca', comuni: [261], esteri: [] }
// misura dal nome del file (es. banner-1400x160.webp): stessa regola di proporzioneDaNome in BannerSlot.tsx
const NOME = /(\d{3,4})x(\d{2,4})(?=[^/]*$)/
const VIDEO = /\.(mp4|webm)(\?|$)/i
const VECCHIA_MS = 26 * 3600_000   // come lib/banner-scelta.ts: oltre, il browser chiede le campagne all'ad-server

const pausa = ms => new Promise(r => setTimeout(r, ms))
async function leggi(url, opzioni = {}, tentativi = 3) {
  let errore
  for (let i = 0; i < tentativi; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000), ...opzioni })
      if (r.ok) return r
      errore = new Error(`${url} risponde ${r.status}`)
      // 4xx: il file non c'e' o non e' un'immagine, inutile riprovare
      if (r.status >= 400 && r.status < 500 && r.status !== 429) { errore.permanente = true; break }
    } catch (e) { errore = e }
    if (i < tentativi - 1) await pausa(4000 * (i + 1))
  }
  throw errore
}

// La scelta del browser senza copiarla: lib/banner-scelta.ts tradotto in JavaScript. Gli import
// (luogo e posizione del lettore) servono solo alle funzioni del browser, qui non chiamate.
async function sceltaDelBrowser() {
  const ts = (await import('typescript')).default
  const src = fs.readFileSync(path.join(ROOT, 'lib', 'banner-scelta.ts'), 'utf8').replace(/^import .*$/gm, '')
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  const tmp = path.join(os.tmpdir(), `banner-scelta-${process.pid}.mjs`)
  fs.writeFileSync(tmp, js)
  try { return (await import(pathToFileURL(tmp).href)).scegliDaIstantanea }
  finally { fs.rmSync(tmp, { force: true }) }
}

// Larghezza e altezza della traccia video di un mp4 (box tkhd, numeri 16.16). Nei file della testata
// il moov sta all'inizio (faststart): bastano i primi 256 KB.
function misuraMp4(buf) {
  for (let i = buf.indexOf('tkhd'); i >= 4; i = buf.indexOf('tkhd', i + 4)) {
    const versione = buf[i + 4]
    // dopo versione e flag: tempi, traccia e durata (20 byte, 32 nella versione 1), riservati 8,
    // layer, gruppo, volume e riservati 8, matrice 36; poi larghezza e altezza
    const base = i + 8 + (versione === 1 ? 32 : 20) + 8 + 8 + 36
    if (base + 8 > buf.length) break
    const w = Math.round(buf.readUInt32BE(base) / 65536), h = Math.round(buf.readUInt32BE(base + 4) / 65536)
    if (w > 0 && h > 0) return { w, h }   // le tracce audio hanno 0
  }
  return null
}

// Misura del creativo come la vede BannerSlot: dal nome del file, altrimenti dal file stesso.
const misure = new Map()
function misura(src) {
  if (!misure.has(src)) misure.set(src, (async () => {
    const m = String(src).match(NOME)
    if (m) return { w: Number(m[1]), h: Number(m[2]) }
    if (/\.mp4(\?|$)/i.test(src)) {
      const r = await leggi(src, { headers: { Range: 'bytes=0-262143' } })
      return misuraMp4(Buffer.from(await r.arrayBuffer()))
    }
    if (VIDEO.test(src)) return null
    const r = await leggi(src)
    const sharp = (await import('sharp')).default
    const buf = Buffer.from(await r.arrayBuffer())
    let meta
    try { meta = await sharp(buf).metadata() } catch (e) { e.permanente = true; throw e }
    return meta.width && meta.height ? { w: meta.width, h: meta.height } : null
  })())
  return misure.get(src)
}

// Altezza massima della cornice da computer: stessa regola di leaderStyle in BannerSlot.tsx
const altoComputer = ({ w, h }) => Math.min(h, w / h < 4.2 ? 250 : 160)

// Il formato con la quota piu' alta. Un'immagine che non si misura ferma il calcolo (resta l'ultimo valore
// buono): toglierla dal conto potrebbe far vincere il formato di minoranza o dare null.
async function formatoProbabile(lista) {
  const voci = []
  for (const b of lista) {
    const peso = typeof b.peso === 'number' ? b.peso : 1
    if (peso <= 0 || !b.imageUrl) continue
    // Errore di rete: si ferma il calcolo (resta l'ultimo valore buono). File rotto per sempre (4xx, non e'
    // un'immagine): fuori dal conto con un avviso, altrimenti la riserva resterebbe ferma finche' dura la campagna.
    const m = await misura(b.imageUrl).catch(e => { if (e?.permanente) return 'rotto'; throw e })
    if (m === 'rotto') { console.log(`::warning::banner-riserva: creativo non leggibile, fuori dal conto (${b.imageUrl})`); continue }
    if (m) voci.push({ ...m, peso })
    else if (VIDEO.test(b.imageUrl)) console.log(`::warning::banner-riserva: video senza misura, fuori dal conto (${b.imageUrl})`)
    else throw new Error(`creativo non misurato (${b.imageUrl})`)
  }
  voci.sort((a, b) => a.w - b.w || a.h - b.h)
  const gruppi = new Map()
  for (const v of voci) {
    const k = `${altoComputer(v)}|${(v.w / v.h).toFixed(3)}`
    const g = gruppi.get(k) || { w: v.w, h: v.h, peso: 0 }
    g.peso += v.peso
    gruppi.set(k, g)
  }
  const f = [...gruppi.values()].sort((a, b) => b.peso - a.peso || altoComputer(a) - altoComputer(b) || a.w - b.w)[0]
  return f ? { formato: { w: f.w, h: f.h }, quota: f.peso / voci.reduce((s, v) => s + v.peso, 0), creativi: voci.length } : { formato: null, quota: 0, creativi: 0 }
}

function ultimoValore() {
  for (const f of [COPIA, FILE]) {
    try { const v = JSON.parse(fs.readFileSync(f, 'utf8')); if (v && typeof v === 'object' && 'riserva' in v) return { v, da: f === COPIA ? 'copia dell\'ultima build in CI' : 'file del repository' } } catch { /* manca o vecchio formato */ }
  }
  return null
}

function scrivi(valore) {
  const testo = JSON.stringify(valore) + '\n'
  const prima = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''
  if (testo !== prima) fs.writeFileSync(FILE, testo)
  return testo
}

const precedente = ultimoValore()
try {
  const ist = await (await leggi(ISTANTANEA, { headers: { 'Cache-Control': 'no-cache' } })).json()
  if (!ist || ist.v !== 1 || !Array.isArray(ist.banner)) throw new Error('istantanea in un formato sconosciuto')
  const eta = Date.now() - Date.parse(ist.generato)
  if (!(eta < VECCHIA_MS)) console.log(`::warning::banner-riserva: istantanea vecchia di ${Math.round(eta / 3600_000)} ore (cron di Hostpoint fermo?): i lettori ricevono le campagne dall'ad-server`)
  let scegli
  try { scegli = await sceltaDelBrowser() } catch (e) {
    console.log(`::error::banner-riserva: lib/banner-scelta.ts non si traduce piu' (${e.message}): va aggiornato lo script`)
    throw e
  }
  const pagina = await formatoProbabile(scegli(ist, POSIZIONE, '/news/pagina-qualunque', LETTORE, false, null))
  const home = await formatoProbabile(scegli(ist, POSIZIONE, '/', LETTORE, false, null))
  // Lettore in Italia (html[data-paese="it"], messo prima del disegno da lib/zona-head.ts): se per lui non c'e'
  // nessuna campagna, BannerTop nasconde la riserva prima del disegno invece di chiuderla dopo.
  const vuotoIt = scegli(ist, POSIZIONE, '/news/pagina-qualunque', { country: 'IT', region: '', cap: '', city: '', zona: null, comuni: [], esteri: [] }, true, null).length === 0
  let misuraSlot = precedente?.v?.misura ?? null
  try {
    const d = await (await leggi(MISURE, {}, 2)).json()
    const m = d?.misure && typeof d.misure === 'object' ? d.misure[SLOT] : null
    misuraSlot = m && (Number(m.l) || Number(m.a)) ? { l: Number(m.l) || 100, a: Number(m.a) || 100 } : null
  } catch (e) { console.log(`::warning::banner-riserva: misure della Mappa banner non lette (${e.message}), resta quella di prima`) }
  const note = {}
  const daMisurare = [...new Set(ist.banner.filter(b => b.posizione === POSIZIONE && b.imageUrl && !NOME.test(b.imageUrl)).map(b => b.imageUrl))].sort()
  for (const src of daMisurare) {
    let m = null
    try { m = await misura(src) } catch { const p = precedente?.v?.note?.[src]; if (p) note[src] = p; continue }
    if (m) note[src] = `${m.w}/${m.h}`
  }
  const valore = { riserva: pagina.formato }
  if (JSON.stringify(home.formato) !== JSON.stringify(pagina.formato)) valore.home = home.formato
  if (misuraSlot) valore.misura = misuraSlot
  if (vuotoIt && pagina.formato) valore.vuotoIt = true
  if (Object.keys(note).length) valore.note = note
  const testo = scrivi(valore)
  try { fs.mkdirSync(path.dirname(COPIA), { recursive: true }); fs.writeFileSync(COPIA, testo) } catch { /* copia non scritta: non conta */ }
  const r = pagina.formato
  console.log(`banner-riserva: ${r ? `${r.w}x${r.h}, quota ${Math.round(pagina.quota * 100)}% su ${pagina.creativi} creativi` : 'nessuna campagna, spazio a zero'}${'home' in valore ? `; home ${home.formato ? `${home.formato.w}x${home.formato.h}` : 'senza campagna'}` : ''}${misuraSlot ? `; misura ${misuraSlot.l}/${misuraSlot.a}` : ''}; ${Object.keys(note).length} creativi misurati dal file`)
} catch (e) {
  if (precedente) {
    scrivi(precedente.v)
    console.log(`::warning::banner-riserva: ${e.message}. Resta lo spazio dell'ultimo valore buono (${precedente.da})`)
  } else {
    scrivi({ riserva: null })
    console.log(`::warning::banner-riserva: ${e.message}. Nessun valore precedente: spazio a zero`)
  }
}
