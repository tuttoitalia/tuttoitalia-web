// Punto focale delle foto (hero + copertina) degli articoli del nuovo sito, per NON
// tagliare le teste quando uno spazio (hero 2.89:1, card, colonne della home) taglia la foto.
//   1. riconoscimento volti (face-api, modello SSD MobileNet incluso nel pacchetto):
//      se ci sono volti, il taglio li tiene tutti, con un po' d'aria sopra la testa;
//   2. senza volti: analisi del contenuto (smartcrop) limitata fra il centro e l'alto
//      (verificato su ~900 foto: quando scendeva sotto il centro sbagliava spesso).
// Tutto calcolato qui, durante l'aggiornamento del sito: la pagina riceve solo un
// object-position CSS per foto, nessun costo per chi visita.
// Risultato in impostazioni.foto_focus_cache = { <url>: { w, h, ft, fb, fl, fr, pa } }
//   ft/fb = alto/basso dei volti, fl/fr = sinistra/destra dei volti (0-1, null se nessun
//   volto), pa = crop automatico 10-50.
// Ogni foto si analizza una volta sola; gli articoli non vengono toccati.
import { createRequire } from 'module'
import path from 'path'
import sharp from 'sharp'
import smartcrop from 'smartcrop'

const require = createRequire(import.meta.url)
const CHIAVE = 'foto_focus_cache'
const RATIO_HERO = 2.89
const MAX_PER_GIRO = Number(process.env.FOTO_FOCUS_MAX || 300) // tetto per non allungare i rebuild
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) { console.log('foto-focus: credenziali assenti, salto'); process.exit(0) }
const H = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }

const tf = require('@tensorflow/tfjs')
require('@tensorflow/tfjs-backend-wasm')
const faceapi = require('@vladmandic/face-api/dist/face-api.node-wasm.js')
await tf.setBackend('wasm'); await tf.ready()
await faceapi.nets.ssdMobilenetv1.loadFromDisk(path.join(path.dirname(require.resolve('@vladmandic/face-api/package.json')), 'model'))

// smartcrop <-> sharp
const operazioni = {
  open: async (buf) => { const m = await sharp(buf).metadata(); return { width: m.width, height: m.height, _buf: buf } },
  resample: async (img, w, h) => ({ width: Math.round(w), height: Math.round(h), _buf: img._buf }),
  getData: async (img) => {
    const { data } = await sharp(img._buf).resize(img.width, img.height, { fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    return new smartcrop.ImgData(img.width, img.height, data)
  },
}

async function analizza(src) {
  const res = await fetch(src)
  if (!res.ok) return null
  const orig = sharp(Buffer.from(await res.arrayBuffer())).rotate()
  const meta = await orig.metadata()
  const b = await orig.resize({ width: 512, withoutEnlargement: true }).removeAlpha().jpeg().toBuffer()
  const { data, info } = await sharp(b).raw().toBuffer({ resolveWithObject: true })
  const W = info.width, Ht = info.height
  // 1. volti
  const t = tf.tensor3d(new Uint8Array(data), [Ht, W, 3])
  let volti = []
  try { volti = await faceapi.detectAllFaces(t, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 })) } finally { t.dispose() }
  // volti troppo piccoli (<3% dell'altezza) = folla sullo sfondo: non guidano il taglio
  volti = volti.filter(d => d.box.height / Ht >= 0.03)
  const ft = volti.length ? Math.min(...volti.map(d => d.box.y)) / Ht : null
  const fb = volti.length ? Math.max(...volti.map(d => d.box.y + d.box.height)) / Ht : null
  // posizione orizzontale dei volti: serve a mettere le scritte sopra la foto dal lato libero
  const fl = volti.length ? Math.min(...volti.map(d => d.box.x)) / W : null
  const fr = volti.length ? Math.max(...volti.map(d => d.box.x + d.box.width)) / W : null
  // 2. contenuto (per le foto senza volti), calcolato sulla forma della hero
  let pa = 50
  const cropH = Math.round(W / RATIO_HERO)
  if (cropH < Ht - 2) {
    const r = await smartcrop.crop(b, { width: W, height: cropH, minScale: 1, imageOperations: operazioni })
    pa = Math.max(10, Math.min(50, Math.round(r.topCrop.y / (Ht - cropH) * 100)))
  }
  const q = v => v == null ? null : Math.round(v * 1000) / 1000
  return { w: meta.autoOrient?.width || meta.width, h: meta.autoOrient?.height || meta.height, ft: q(ft), fb: q(fb), fl: q(fl), fr: q(fr), pa }
}

const leggi = async () => {
  const r = await fetch(`${url}/rest/v1/impostazioni?chiave=eq.${CHIAVE}&select=valore`, { headers: H })
  const j = r.ok ? await r.json() : []
  return (j[0]?.valore && typeof j[0].valore === 'object') ? j[0].valore : {}
}
const cache = await leggi()
const urls = new Set()
for (let offset = 0; ; offset += 1000) {
  const r = await fetch(`${url}/rest/v1/web_articoli?pubblica_nuovo_sito=eq.true&stato=eq.pubblicato&select=foto_grande,foto_piccola&order=data.desc&limit=1000&offset=${offset}`, { headers: H })
  if (!r.ok) break
  const righe = await r.json()
  // nuove, oppure con volti ma analizzate prima che si salvasse la posizione orizzontale
  for (const x of righe) for (const u of [x.foto_grande, x.foto_piccola]) if (u && (!(u in cache) || (cache[u].ft != null && cache[u].fl === undefined))) urls.add(u)
  if (righe.length < 1000) break
}
// Foto degli EVENTI (futuri e archivio, pagine /eventi): stessa analisi dei volti, cosi'
// nelle miniature quadrate e nelle schede larghe la testa resta al centro.
// Fonte: tabella events (le stesse colonne di export-eventi.mjs) + gli ultimi export nel repo.
const fs = await import('node:fs')
const { fileURLToPath } = await import('node:url')
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FILE_EVENTI = path.join(ROOT, 'content', 'foto-focus-eventi.json')
const normalizza = u => { const m = (u || '').match(/^https?:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/([^/]+)\/(\d+)px-/); return m ? `https://commons.wikimedia.org/wiki/Special:FilePath/${m[1]}?width=${m[2]}` : u }
const fotoEventi = new Set()
for (let offset = 0; ; offset += 1000) {
  const r = await fetch(`${url}/rest/v1/events?select=poster_url,immagine_url,immagine_header_upload&limit=1000&offset=${offset}`, { headers: H })
  if (!r.ok) break
  const righe = await r.json()
  for (const x of righe) {
    const u = normalizza((x.poster_url || '').trim() || (x.immagine_url || '').trim() || (x.immagine_header_upload || '').trim()); if (u) fotoEventi.add(u)
    // + la foto d'artista in testa alla scheda (headerImage di export-eventi.mjs): se ha volti, il ritaglio 2:1 li tiene
    for (const c of [x.immagine_header_upload, x.immagine_url]) { const h = normalizza((c || '').trim()); if (h) fotoEventi.add(h) }
  }
  if (righe.length < 1000) break
}
for (const f of ['eventi.json', 'eventi-archivio.json']) {
  try { for (const e of JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'))) { if (e.image) fotoEventi.add(e.image); if (e.headerImage) fotoEventi.add(e.headerImage) } } catch { /* file assente */ }
}
for (const u of fotoEventi) if (!(u in cache) || (cache[u].ft != null && cache[u].fl === undefined)) urls.add(u)

const coda = [...urls].slice(0, MAX_PER_GIRO)
let fatte = 0, conVolti = 0
for (const src of coda) { // una alla volta: il modello usa gia' tutta la CPU
  try { const r = await analizza(src); if (r) { cache[src] = r; fatte++; if (r.ft != null) conVolti++ } } catch { /* riprova al prossimo giro */ }
  if (fatte && fatte % 100 === 0) console.log(`foto-focus: ${fatte}/${coda.length}...`)
}
if (fatte) {
  const r = await fetch(`${url}/rest/v1/impostazioni?on_conflict=chiave`, {
    method: 'POST', headers: { ...H, Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({ chiave: CHIAVE, valore: cache }),
  })
  console.log(`foto-focus: analizzate ${fatte}/${coda.length} (con volti ${conVolti}), salvataggio ${r.status}, in cache ${Object.keys(cache).length}`)
} else console.log(`foto-focus: nessuna foto nuova (in cache ${Object.keys(cache).length})`)

// Copia per sync_nuovo_sito.mjs, che altrimenti riscaricava la stessa cache dal database
// subito dopo (egress Supabase). Vale solo per questo giro (run id di GitHub Actions).
try {
  fs.mkdirSync(path.join(ROOT, '.cache-sync'), { recursive: true })
  fs.writeFileSync(path.join(ROOT, '.cache-sync', 'foto-focus.json'), JSON.stringify({ run: process.env.GITHUB_RUN_ID || '', valore: cache }))
} catch { /* sync_nuovo_sito la rilegge dal database */ }

// Mappa url -> punto focale delle sole foto eventi, letta da lib/eventi.ts al build.
const mappaEventi = {}
for (const u of fotoEventi) if (cache[u]) mappaEventi[u] = cache[u]
fs.writeFileSync(FILE_EVENTI, JSON.stringify(mappaEventi) + '\n')
console.log(`foto-focus: punto focale di ${Object.keys(mappaEventi).length}/${fotoEventi.size} foto eventi in content/foto-focus-eventi.json`)
