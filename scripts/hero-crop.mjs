// Crop automatico della foto hero: per ogni foto grande degli articoli del nuovo sito
// calcola QUALE FASCIA tenere quando la hero la taglia alla misura standard 2.89:1
// (le foto di persone hanno le teste in alto: col taglio al centro le perdevano).
// Analisi del contenuto con smartcrop (pelle/volti, dettagli, colore).
// Risultato in impostazioni.hero_crop_cache = { <url foto>: pos_y 0-100 } (object-position
// verticale): ogni foto si analizza UNA volta sola, gli articoli non vengono toccati.
// sync_nuovo_sito.mjs lo usa quando nel gestionale non c'e' un crop scelto a mano.
import sharp from 'sharp'
import smartcrop from 'smartcrop'

// Adattatore smartcrop <-> sharp (al posto di smartcrop-sharp, che vuole un sharp vecchio).
const operazioni = {
  open: async (buf) => { const m = await sharp(buf).metadata(); return { width: m.width, height: m.height, _buf: buf } },
  resample: async (img, w, h) => ({ width: Math.round(w), height: Math.round(h), _buf: img._buf }),
  getData: async (img) => {
    const { data } = await sharp(img._buf).resize(img.width, img.height, { fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    return new smartcrop.ImgData(img.width, img.height, data)
  },
}

const RATIO = 2.89               // = HERO_STANDARD_RATIO in app/news/[slug]/page.tsx
const CHIAVE = 'hero_crop_cache'
const MAX_PER_GIRO = Number(process.env.HERO_CROP_MAX || 250) // tetto per non allungare i rebuild
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) { console.log('hero-crop: credenziali assenti, salto'); process.exit(0) }
const H = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }

async function leggiCache() {
  const r = await fetch(`${url}/rest/v1/impostazioni?chiave=eq.${CHIAVE}&select=valore`, { headers: H })
  const j = r.ok ? await r.json() : []
  return (j[0]?.valore && typeof j[0].valore === 'object') ? j[0].valore : {}
}

async function fotoDaAnalizzare(cache) {
  const urls = new Set()
  for (let offset = 0; ; offset += 1000) {
    const r = await fetch(`${url}/rest/v1/web_articoli?pubblica_nuovo_sito=eq.true&stato=eq.pubblicato&foto_grande=not.is.null&select=foto_grande&order=data.desc&limit=1000&offset=${offset}`, { headers: H })
    if (!r.ok) break
    const righe = await r.json()
    for (const x of righe) if (x.foto_grande && !(x.foto_grande in cache)) urls.add(x.foto_grande)
    if (righe.length < 1000) break
  }
  return [...urls] // gia' dal piu' recente
}

async function posY(src) {
  const res = await fetch(src)
  if (!res.ok) return null
  const b = await sharp(Buffer.from(await res.arrayBuffer())).rotate().resize({ width: 600 }).jpeg().toBuffer()
  const { width: W, height: Ht } = await sharp(b).metadata()
  const cropH = Math.round(W / RATIO)
  if (cropH >= Ht - 2) return 50 // foto gia' larga come lo standard: nessun taglio
  const r = await smartcrop.crop(b, { width: W, height: cropH, minScale: 1, imageOperations: operazioni })
  return Math.max(0, Math.min(100, Math.round(r.topCrop.y / (Ht - cropH) * 100)))
}

const cache = await leggiCache()
const coda = (await fotoDaAnalizzare(cache)).slice(0, MAX_PER_GIRO)
let fatte = 0
for (let i = 0; i < coda.length; i += 6) {
  await Promise.all(coda.slice(i, i + 6).map(async src => {
    try { const p = await posY(src); cache[src] = p ?? 50; fatte++ } catch { cache[src] = 50 }
  }))
}
if (coda.length) {
  const r = await fetch(`${url}/rest/v1/impostazioni?on_conflict=chiave`, {
    method: 'POST', headers: { ...H, Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({ chiave: CHIAVE, valore: cache }),
  })
  console.log(`hero-crop: analizzate ${fatte}/${coda.length} foto nuove (salvataggio ${r.status}), in cache ${Object.keys(cache).length}`)
} else console.log(`hero-crop: nessuna foto nuova (in cache ${Object.keys(cache).length})`)
