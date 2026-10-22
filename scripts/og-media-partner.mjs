// Anteprima social (og:image 1200x630) della pagina «Diventa Media Partner» (Cirano, 22.10.2026:
// «usa la foto che hai come collage per l'anteprima»): il muro delle locandine degli eventi di cui
// tuttoItalia e' Official Media Partner, come nella pagina. Prima i prossimi, poi quelli passati se
// non bastano. Output: public/og/media-partner.jpg. Lanciato da scripts/generate-og-cards.mjs.
// Se nessuna locandina si scarica il file non si scrive e resta quello di prima.
import sharp from 'sharp'
import fs from 'fs'
import path from 'path'

const ROOT = process.cwd()
const OUT = path.join(ROOT, 'public', 'og', 'media-partner.jpg')
const W = 1200, H = 630
const TW = 210, TH = 262, GAP = 14, R = 14
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'

const leggi = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8')) } catch { return [] } }

export async function ogMediaPartner() {
  const oggi = new Date().toISOString().slice(0, 10)
  const futuri = leggi('eventi.json').filter(e => e.mediaPartner && (e.date || '') >= oggi).sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  const passati = leggi('eventi-archivio.json').filter(e => e.mediaPartner).sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  const visti = new Set()
  const fonti = []
  for (const e of [...futuri, ...passati]) {
    const k = (e.title || '').trim().toLowerCase()
    if (!e.image || visti.has(k)) continue
    visti.add(k); fonti.push(e.image)
    if (fonti.length >= 14) break
  }
  const maschera = Buffer.from(`<svg width="${TW}" height="${TH}"><rect width="${TW}" height="${TH}" rx="${R}" ry="${R}"/></svg>`)
  const tessere = []
  for (const u of fonti) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) })
      if (!r.ok) continue
      const buf = Buffer.from(await r.arrayBuffer())
      tessere.push(await sharp(buf).rotate().resize(TW, TH, { fit: 'cover' }).composite([{ input: maschera, blend: 'dest-in' }]).png().toBuffer())
    } catch { /* locandina non raggiungibile: si salta */ }
  }
  if (!tessere.length) { console.log('og media partner: nessuna locandina, resta il file di prima'); return }
  // due file sfalsate che escono dai bordi, come un muro di manifesti
  const posti = []
  const y0 = Math.round((H - (TH * 2 + GAP)) / 2)
  for (let riga = 0; riga < 2; riga++) {
    const x0 = riga === 0 ? -70 : -70 + Math.round((TW + GAP) / 2)
    for (let x = x0; x < W; x += TW + GAP) posti.push({ left: x, top: y0 + riga * (TH + GAP) })
  }
  const composti = posti.map((p, i) => ({ input: tessere[i % tessere.length], left: p.left, top: p.top }))
    .filter(c => c.left > -TW && c.left < W)
  // sharp non accetta tessere che escono dal bordo sinistro: si ritagliano prima
  const pronti = await Promise.all(composti.map(async c => {
    if (c.left >= 0 && c.left + TW <= W) return c
    const taglioSx = Math.max(0, -c.left), larghezza = Math.min(TW - taglioSx, W - Math.max(0, c.left))
    const input = await sharp(c.input).extract({ left: taglioSx, top: 0, width: larghezza, height: TH }).toBuffer()
    return { input, left: Math.max(0, c.left), top: c.top }
  }))
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  await sharp({ create: { width: W, height: H, channels: 3, background: '#141210' } })
    .composite(pronti).jpeg({ quality: 84, mozjpeg: true }).toFile(OUT)
  console.log(`og media partner: ${tessere.length} locandine → public/og/media-partner.jpg`)
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('og-media-partner.mjs')) await ogMediaPartner()
