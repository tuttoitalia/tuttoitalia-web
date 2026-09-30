#!/usr/bin/env node
/**
 * Rehost delle ULTIME immagini rimaste sul CDN Webflow nel gestionale (web_articoli),
 * prima dello switch di www.tuttoitalia.ch (30.09.2026). Stessa strada del rehost grande:
 *   1. trova gli URL Webflow in foto_piccola/grande/cinema, foto_gallery, foto_meta.galleria,
 *      e dentro il corpo (articolo);
 *   2. scarica, converte in WebP e salva in media-staging/articoli/ (nome = nome Webflow);
 *   3. (a parte) python scripts/ftps-upload-media.py li carica su media.tuttoitalia.ch;
 *   4. con --riscrivi: controlla che OGNI nuovo URL risponda 200, salva un backup delle
 *      righe toccate e riscrive gli URL nel DB.
 *
 *   node scripts/rehost-residui.mjs              # passi 1-2
 *   node scripts/rehost-residui.mjs --riscrivi   # passo 4 (dopo l'upload FTPS)
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const RISCRIVI = process.argv.includes('--riscrivi')
function loadEnv(p) { const e = {}; try { for (const l of fs.readFileSync(p, 'utf8').split('\n')) { const m = l.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/); if (m) e[m[1]] = m[2].trim().replace(/^["']|["']$/g, '') } } catch {} return e }
const env = { ...loadEnv('D:/Claude Code/tuttoitalia-platform/.env.local'), ...process.env }
const SB = env.NEXT_PUBLIC_SUPABASE_URL, KEY = env.SUPABASE_SERVICE_ROLE_KEY
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }
const STAGE = 'media-staging/articoli'
const BASE = 'https://media.tuttoitalia.ch/articoli/'
// le parentesi fanno parte dei nomi (es. "unnamed (1).jpeg"): NON fermarsi alla ")"
const RE = /https?:\/\/(?:cdn\.prod\.website-files\.com|uploads-ssl\.webflow\.com)\/[^\s"'<>\\]+/g
const IMG = /\.(jpe?g|png|gif|webp|avif|bmp|tiff?)$/i

function nomeDest(url) {
  let name = decodeURIComponent(url.split('?')[0].split('/').pop() || 'img')
  name = name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-').slice(0, 120)
  // non immagini (es. PDF): stesso file, stessa estensione
  if (!IMG.test(name) && /\.[a-z0-9]{2,5}$/i.test(name)) return name
  return (name.replace(/\.[a-z0-9]{2,5}$/i, '') || 'img') + '.webp'
}

// 1. righe con URL Webflow
const righe = []
for (let o = 0; ; o += 1000) {
  const r = await fetch(`${SB}/rest/v1/web_articoli?select=id,foto_piccola,foto_grande,foto_cinema,foto_gallery,foto_meta,articolo&offset=${o}&limit=1000&order=id`, { headers: H })
  const j = await r.json()
  for (const x of j) if (JSON.stringify(x).match(RE)) righe.push(x)
  if (j.length < 1000) break
}
const urls = new Set()
for (const x of righe) for (const m of JSON.stringify(x).match(RE) || []) urls.add(m)
console.log(`articoli con immagini Webflow: ${righe.length}, immagini distinte: ${urls.size}`)
const mappa = Object.fromEntries([...urls].map(u => [u, BASE + nomeDest(u)]))

if (!RISCRIVI) {
  // 2. scarica + WebP in staging
  fs.mkdirSync(STAGE, { recursive: true })
  let ok = 0, gia = 0, ko = []
  for (const u of urls) {
    const dest = path.join(STAGE, nomeDest(u))
    if (fs.existsSync(dest)) { gia++; continue }
    try {
      const r = await fetch(u)
      if (!r.ok) { ko.push(`${r.status} ${u}`); continue }
      const buf = Buffer.from(await r.arrayBuffer())
      if (!dest.endsWith('.webp')) fs.writeFileSync(dest, buf) // PDF e simili: copiati cosi' come sono
      else await sharp(buf, { animated: true, failOn: 'none' }).rotate().webp({ quality: 82 }).toFile(dest) // tollera JPEG troncati
      ok++
    } catch (e) { ko.push(`errore ${u} (${e.message})`) }
  }
  fs.writeFileSync('scripts/media-map-residui.json', JSON.stringify(mappa, null, 1))
  console.log(`scaricate e convertite: ${ok}, gia' pronte: ${gia}, non riuscite: ${ko.length}`)
  ko.slice(0, 20).forEach(k => console.log('  ' + k))
  console.log('Ora: python scripts/ftps-upload-media.py   poi   node scripts/rehost-residui.mjs --riscrivi')
  process.exit(0)
}

// 4. verifica online + backup + riscrittura
// Un controllo alla volta con una piccola pausa: troppe richieste di fila e Hostpoint
// risponde 429 (troppe richieste). Su 429 si aspetta e si riprova.
const pausa = ms => new Promise(r => setTimeout(r, ms))
async function online(n) {
  for (let t = 0; t < 6; t++) {
    const r = await fetch(n, { method: 'HEAD' }).catch(() => null)
    if (r && r.status === 429) { await pausa(3000 * (t + 1)); continue }
    return r?.status ?? 0
  }
  return 429
}
const mancanti = []
let i = 0
for (const [, n] of Object.entries(mappa)) {
  const st = await online(n)
  if (st !== 200) mancanti.push(`${st || 'rete'} ${n}`)
  if (++i % 500 === 0) console.log(`controllate ${i}/${Object.keys(mappa).length}`)
  await pausa(60)
}
if (mancanti.length) {
  console.log(`STOP: ${mancanti.length} immagini non ancora online, nessuna modifica al DB:`)
  mancanti.slice(0, 20).forEach(m => console.log('  ' + m))
  process.exit(1)
}
const backup = `scripts/backup-rehost-residui-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`
fs.writeFileSync(backup, JSON.stringify(righe, null, 1))
const sost = v => v == null ? v : JSON.parse(JSON.stringify(v).replace(RE, m => mappa[m] || m))
let fatte = 0
for (const x of righe) {
  const patch = {}
  for (const k of ['foto_piccola', 'foto_grande', 'foto_cinema', 'foto_gallery', 'foto_meta', 'articolo']) {
    const nuovo = sost(x[k])
    if (JSON.stringify(nuovo) !== JSON.stringify(x[k])) patch[k] = nuovo
  }
  if (!Object.keys(patch).length) continue
  const r = await fetch(`${SB}/rest/v1/web_articoli?id=eq.${x.id}`, { method: 'PATCH', headers: H, body: JSON.stringify(patch) })
  if (r.ok) fatte++; else console.log(`errore ${x.id}: ${r.status} ${await r.text()}`)
}
console.log(`articoli aggiornati: ${fatte}/${righe.length} (backup: ${backup})`)
