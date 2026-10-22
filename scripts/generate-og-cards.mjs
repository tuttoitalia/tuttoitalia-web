// Genera le card social 1200x630 (og:image) per ogni evento di content/eventi.json.
// Output: public/og/eventi/<slug>.png  → servito su https://www.tuttoitalia.ch/og/eventi/<slug>.png
// Uso: node scripts/generate-og-cards.mjs
// (Va rilanciato quando cambiano gli eventi. Fetcha le locandine, quindi richiede rete.)
import sharp from 'sharp'
import fs from 'fs'
import { senzaTrattinoDeep, TRATTINO_LUNGO } from '../lib/senza-trattino.mjs'
import path from 'path'
import { ogMediaPartner } from './og-media-partner.mjs'

const ROOT = process.cwd()
const OUT = path.join(ROOT, 'public', 'og', 'eventi')
const EVENTI = path.join(ROOT, 'content', 'eventi.json')
// Anche l'archivio: le schede degli eventi gia' svolti restano online e hanno
// og:image sulla stessa convenzione /og/eventi/<slug>.png. Senza la card, ogni
// condivisione di una pagina d'archivio mostrerebbe un'immagine rotta.
const EVENTI_ARCHIVIO = path.join(ROOT, 'content', 'eventi-archivio.json')

const W = 1200, H = 630
const BG = '#0E3B2E'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'

// Cappello: preposizione corretta per il paese REALE dell'evento (i dati sono nomi
// completi in italiano). Default "IN <PAESE>", con le eccezioni idiomatiche.
const KICKER_SPECIALI = {
  'USA': 'NEGLI USA',
  'Stati Uniti': 'NEGLI STATI UNITI',
  'Paesi Bassi': 'NEI PAESI BASSI',
  'Regno Unito': 'NEL REGNO UNITO',
  'Monaco': 'NEL PRINCIPATO DI MONACO',
}
function kickerText(country) {
  const c = (country || '').trim()
  if (!c) return 'TUTTOITALIA · EVENTI ITALIANI'
  const coda = KICKER_SPECIALI[c] || ('IN ' + c.toUpperCase())
  return 'TUTTOITALIA · EVENTI ITALIANI ' + coda
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function wrap(text, maxChars, maxLines) {
  const words = String(text).split(/\s+/)
  const lines = []
  let cur = ''
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w
    if (t.length <= maxChars) { cur = t; continue }
    if (cur) lines.push(cur)
    cur = w
    if (lines.length === maxLines) break
  }
  if (cur && lines.length < maxLines) lines.push(cur)
  if (lines.length === maxLines) {
    const usate = lines.join(' ').split(/\s+/).length
    if (usate < words.length) {
      let last = lines[maxLines - 1]
      if (last.length > maxChars - 1) last = last.slice(0, maxChars - 1)
      lines[maxLines - 1] = last + '…'
    }
  }
  return lines
}

// Spezza il titolo in "grande" (artista/nome) + "sottotitolo" (nome tour) sul primo separatore.
function spezzaTitolo(title) {
  const m = String(title).split(new RegExp(String.raw`\s+[-–${TRATTINO_LUNGO}·:]\s+`))
  const big = m[0].trim()
  const sub = m.length > 1 ? m.slice(1).join(' · ').trim() : ''
  return { big, sub }
}

function quandoIt(e) {
  const src = e.dateISO || e.date
  if (!src) return ''
  const hasTime = /T\d{2}:/.test(src)
  const dt = hasTime ? new Date(src) : new Date(src.slice(0, 10) + 'T00:00:00')
  const s = dt.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function pillText(e) {
  if (e.ticketUrl && /ticketcorner/i.test(e.ticketUrl)) return 'Biglietti su Ticketcorner'
  if (e.ticketUrl) return 'Biglietti e informazioni'
  return 'tuttoitalia.ch/eventi'
}

async function fetchPoster(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (!res.ok) return null
    const buf = Buffer.from(await res.arrayBuffer())
    return await sharp(buf).resize(270, 270, { fit: 'cover' }).toBuffer()
  } catch {
    return null
  }
}

function buildSvg(e, hasPoster) {
  const textW = hasPoster ? 690 : 1030
  const x = 84
  const { big: bigRaw, sub } = spezzaTitolo(e.title)

  let bigSize = 72
  if (bigRaw.length > 16) bigSize = 58
  if (bigRaw.length > 24) bigSize = 48
  if (bigRaw.length > 34) bigSize = 40
  const bigLines = wrap(bigRaw, Math.floor(textW / (bigSize * 0.56)), 2)
  const subLine = sub ? wrap(sub, Math.floor(textW / (28 * 0.55)), 1)[0] : ''
  const luogo = [e.venue, e.city, e.country].filter(Boolean).join(', ')
  const luogoLine = wrap(luogo, Math.floor(textW / (27 * 0.5)), 1)[0] || ''

  let y = 168
  let big = ''
  for (const ln of bigLines) {
    big += `<text x="${x}" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="${bigSize}" font-weight="700" fill="#FFFFFF">${esc(ln)}</text>`
    y += Math.round(bigSize * 1.02)
  }
  y += 6
  let subSvg = ''
  if (subLine) { subSvg = `<text x="${x}" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#BFE6D8">${esc(subLine)}</text>`; y += 40 }

  y += 22
  const dateSvg = `<text x="${x}" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="32" font-weight="700" fill="#FFFFFF">${esc(quandoIt(e))}${e.time ? ' &#183; ore ' + esc(e.time) : ''}</text>`
  y += 44
  const luogoSvg = luogoLine ? `<text x="${x}" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="27" fill="#BFE6D8">${esc(luogoLine)}</text>` : ''
  y += 40

  const pt = pillText(e)
  const pillW = Math.min(textW, 40 + pt.length * 15)
  const pillSvg = `<rect x="${x}" y="${y}" width="${pillW}" height="60" rx="30" fill="#C8352B"/>` +
    `<text x="${x + pillW / 2}" y="${y + 38}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="#FFFFFF">${esc(pt)}</text>`

  const frame = hasPoster ? `<rect x="812" y="171" width="298" height="298" rx="18" fill="#FFFFFF"/>` : ''

  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="${BG}"/>
  <text x="${x}" y="98" font-family="Segoe UI, Arial, sans-serif" font-size="22" letter-spacing="3" font-weight="700" fill="#6FC6AA">${esc(kickerText(e.country))}</text>
  ${big}${subSvg}${dateSvg}${luogoSvg}${pillSvg}${frame}
</svg>`
}

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true }) // pulizia: via le card vecchie (slug diversi)
  fs.mkdirSync(OUT, { recursive: true })
  // Dal 14.10.2026 l'og:image di ogni evento e' la sua locandina (o la sua foto):
  // la card serve solo agli eventi senza nessuna immagine (app/eventi/[slug]/page.tsx).
  const eventi = [
    ...senzaTrattinoDeep(JSON.parse(fs.readFileSync(EVENTI, 'utf-8'))),
    ...(fs.existsSync(EVENTI_ARCHIVIO) ? senzaTrattinoDeep(JSON.parse(fs.readFileSync(EVENTI_ARCHIVIO, 'utf-8'))) : []),
  ].filter(e => !e.locandina && !e.image)
  let ok = 0, conPoster = 0
  for (const e of eventi) {
    const poster = e.image ? await fetchPoster(e.image) : null
    if (poster) conPoster++
    const svg = buildSvg(e, !!poster)
    let img = sharp(Buffer.from(svg))
    if (poster) img = img.composite([{ input: poster, left: 826, top: 185 }])
    await img.png().toFile(path.join(OUT, `${e.slug}.png`))
    ok++
  }
  console.log(`Fatto: ${ok}/${eventi.length} card (${conPoster} con locandina) in public/og/eventi/`)
}

main().catch(e => { console.error('ERRORE:', e.message); process.exit(1) })

// Anteprima della pagina Diventa Media Partner: collage delle locandine (22.10.2026)
await ogMediaPartner().catch(e => console.log('og media partner non generata:', e?.message))
