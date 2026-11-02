// PDF dell'area Media Partner per i promoter, in 4 lingue -> public/media-partner/tuttoitalia-media-partner-<lingua>.pdf
// Stessi testi e miniature della pagina riservata (lib/media-partner-contenuto.mjs), locandine vere
// degli eventi Official Media Partner in programma (content/eventi.json). Si lancia a mano:
//   node scripts/export-eventi.mjs   (eventi aggiornati, facoltativo)
//   node scripts/media-partner-pdf.mjs
// Serve Google Chrome installato (stampa in PDF senza finestra).
import fs from 'fs'
import path from 'path'
import { execFileSync } from 'child_process'
import { TESTI, numeri, schede, CSS, EMAIL_PROPOSTA } from '../lib/media-partner-contenuto.mjs'

const root = process.cwd()
const OUT = path.join(root, 'public', 'media-partner')
const TMP = path.join(root, '.media-partner-pdf')
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true })
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome']
  .find(p => fs.existsSync(p))
if (!CHROME) throw new Error('Chrome non trovato')

const b64 = (f, tipo) => `data:${tipo};base64,${fs.readFileSync(f).toString('base64')}`
const fontRoboto = b64(path.join(root, 'app', 'fonts', 'Roboto-400.woff2'), 'font/woff2')
const fontBarlowS = b64(path.join(root, 'public', 'fonts', 'BarlowCondensed-SemiBold.woff2'), 'font/woff2')
const fontBarlowB = b64(path.join(root, 'public', 'fonts', 'BarlowCondensed-Bold.woff2'), 'font/woff2')
const logo = b64(path.join(root, 'public', 'logo.svg'), 'image/svg+xml')
const logoNotte = b64(path.join(root, 'public', 'logo-notte.png'), 'image/png')

// locandine: eventi Media Partner non ancora svolti, uno per artista (come lib/media-partner-poster.ts)
const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
const eventi = JSON.parse(fs.readFileSync(path.join(root, 'content', 'eventi.json'), 'utf8'))
const futuri = eventi.filter(e => e.mediaPartner && (((e.endISO || '').slice(0, 10) || e.date || '') >= oggi)).sort((a, b) => (a.date || '').localeCompare(b.date || ''))
const visti = new Set(), scelti = []
for (const e of futuri) {
  const k = e.title.trim().toLowerCase(), src = e.locandina || e.image
  if (!src || visti.has(k)) continue
  visti.add(k); scelti.push({ src, t: e.title })
  if (scelti.length >= 8) break
}
const resize = u => (/^https:\/\/www\.tuttoitalia\.ch\/img\.php/.test(u) ? u : `https://www.tuttoitalia.ch/img.php?u=${encodeURIComponent(u)}&w=380&v=3`)
const poster = []
for (const p of scelti) {
  try {
    const r = await fetch(resize(p.src), { headers: { 'User-Agent': 'Mozilla/5.0' } })
    if (!r.ok) continue
    poster.push({ src: `data:${r.headers.get('content-type') || 'image/webp'};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`, t: p.t })
  } catch { /* locandina saltata */ }
}
console.log(`locandine: ${poster.length}, eventi Media Partner in programma: ${futuri.length}`)

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const SITO = { it: 'www.tuttoitalia.ch', de: 'www.tuttoitalia.ch/de', fr: 'www.tuttoitalia.ch/fr', en: 'www.tuttoitalia.ch/en' }

function html(lang) {
  const t = TESTI[lang]
  const muro = [...poster, ...poster, ...poster].slice(0, 12).map(p => `<img src="${p.src}" alt="">`).join('')
  const num = numeri(lang).map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')
  const passi = t.passi.map(([ti, p], i) => `<div><b>${i + 1}</b><h3>${esc(ti)}</h3><p>${esc(p)}</p></div>`).join('')
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(t.titoloPagina)}</title><style>
@font-face{font-family:Roboto;src:url(${fontRoboto}) format('woff2');font-weight:100 900}
@font-face{font-family:"Barlow Condensed";src:url(${fontBarlowS}) format('woff2');font-weight:600}
@font-face{font-family:"Barlow Condensed";src:url(${fontBarlowB}) format('woff2');font-weight:700 800}
${CSS}
@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Roboto,Arial,sans-serif;color:#2b2b2b;background:#f4f2ed;font-size:10.5pt}
.pag{width:210mm;min-height:297mm;padding:16mm 15mm;position:relative;page-break-after:always;overflow:hidden;background:#f4f2ed}
.pag:last-child{page-break-after:auto}
.cond{font-family:"Barlow Condensed","Arial Narrow",sans-serif}
.piede{position:absolute;left:15mm;right:15mm;bottom:9mm;display:flex;justify-content:space-between;font-size:8pt;color:#62666d;border-top:1px solid #e3e0d8;padding-top:3mm}
/* copertina */
.cop{background:#121212;color:#fff;display:flex;flex-direction:column;padding:0}
.cop .muro{position:absolute;inset:-20mm;display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;opacity:.38;transform:rotate(-6deg)}
.cop .muro img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:4mm}
.cop .vel{position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,18,18,.15),rgba(18,18,18,.92) 62%)}
.cop .dentro{position:relative;z-index:1;margin-top:auto;padding:0 15mm 22mm}
.cop img.logo{height:12mm;width:auto;position:absolute;top:15mm;left:15mm;z-index:2}
.cop .pill{color:#f2c84b;font-family:"Barlow Condensed";font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:13pt}
.cop h1{font-family:"Barlow Condensed";font-weight:800;font-size:46pt;line-height:.95;margin:4mm 0 5mm;text-transform:uppercase}
.cop h1 span{color:#f2c84b}
.cop p{font-size:12.5pt;line-height:1.5;color:#e2ddd0;max-width:150mm;margin:0}
/* contenuti */
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8mm}.top img{height:9mm}
.top span{font-size:8.5pt;color:#8a6400;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
h2{font-family:Roboto;font-weight:900;letter-spacing:-.02em;font-size:22pt;color:#131313;margin:0 0 2mm;line-height:1.1}
h2 em{font-style:normal;background:linear-gradient(transparent 62%,#f6d77a 62%)}
.intro{font-size:11.5pt;line-height:1.55;max-width:160mm;margin:0 0 7mm}
.num{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin-bottom:9mm}
.num div{background:#fff;border:1px solid #e3e0d8;border-radius:4mm;padding:4mm}
.num b{display:block;font-family:"Barlow Condensed";font-size:24pt;color:#131313;line-height:1}
.num span{font-size:8.5pt;color:#62666d}
.passi{display:grid;grid-template-columns:repeat(5,1fr);gap:3mm}
.passi div{background:#fff;border:1px solid #e3e0d8;border-radius:4mm;padding:4mm}
.passi b{font-family:"Barlow Condensed";font-size:22pt;color:#d9a520;line-height:1}
.passi h3{font-family:"Barlow Condensed";font-size:13pt;color:#131313;margin:1mm 0}
.passi p{margin:0;font-size:8.5pt;line-height:1.4}
/* schede: computer e telefono affiancati */
.dmp .s-griglia{display:grid;grid-template-columns:1fr;gap:5mm}
.dmp .s-griglia{grid-template-columns:1fr!important}
.dmp .s-card{display:grid;grid-template-columns:1fr 52mm;grid-template-areas:"n n" "d m" "t t" "p p" "w w";gap:2.5mm 4mm;break-inside:avoid;padding:4mm;border-radius:4mm}
.dmp .s-card .n{grid-area:n}.dmp .s-card h3{grid-area:t;font-size:16pt}.dmp .s-card p{grid-area:p;font-size:9.5pt}.dmp .s-card .dove{grid-area:w;font-size:8.5pt}
.dmp .mini-d{grid-area:d;display:block!important;align-self:center}.dmp .mini-m{grid-area:m;display:block!important}
.dmp .tel{max-width:52mm}
.dmp .mk .evid-d{height:62mm}
.dmp .mini-d .mk{font-size:12px}
.fine{background:#131313;color:#fff;border-radius:6mm;padding:10mm;margin-top:6mm}
.fine h2{color:#fff}.fine p{color:#ddd;font-size:11.5pt;line-height:1.5}
.fine .contatti{margin-top:6mm;display:grid;gap:1.5mm;font-size:11pt}.fine .contatti b{color:#f2c84b}
</style></head><body>
<section class="pag cop"><div class="muro">${muro}</div><div class="vel"></div><img class="logo" src="${logoNotte}" alt="">
<div class="dentro"><div class="pill">★ Official Media Partner</div><h1>${esc(t.titoloPagina)}</h1><p>${esc(t.gP)}</p></div></section>

<section class="pag"><div class="top"><img src="${logo}" alt=""><span>${esc(t.pill)}</span></div>
<h2>${t.h1}</h2><p class="intro">${esc(t.intro)}</p><div class="num">${num}</div>
<h2 style="font-size:17pt">${esc(t.comeH)}</h2><p class="intro" style="margin-bottom:4mm">${esc(t.comeP)}</p><div class="passi">${passi}</div>
<div class="piede"><span>${esc(t.pdfSotto)}</span><span>2</span></div></section>

<section class="pag dmp"><div class="top"><img src="${logo}" alt=""><span>${esc(t.mappaH)}</span></div>
<h2>${esc(t.mappaH)}</h2><p class="intro">${esc(t.mappaP)}</p>
<div class="s-griglia">${schede(lang, poster, futuri.length)}</div>
<div class="fine"><h2>${esc(t.ctaH)}</h2><p>${esc(t.ctaP)}</p>
<div class="contatti"><span><b>${EMAIL_PROPOSTA}</b></span><span>${SITO[lang]}</span><span>Tuttoitalia GmbH · Hermetschloostrasse 77 · 8048 Zürich</span></div></div>
</section>
</body></html>`
}

for (const lang of ['it', 'de', 'fr', 'en']) {
  const f = path.join(TMP, `mp-${lang}.html`)
  fs.writeFileSync(f, html(lang))
  const out = path.join(OUT, `tuttoitalia-media-partner-${lang}.pdf`)
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--run-all-compositor-stages-before-draw', '--virtual-time-budget=8000', `--print-to-pdf=${out}`, 'file:///' + f.replace(/\\/g, '/')], { stdio: 'ignore' })
  console.log(`${path.relative(root, out)}: ${(fs.statSync(out).size / 1024).toFixed(0)} KB`)
}
fs.rmSync(TMP, { recursive: true, force: true })
