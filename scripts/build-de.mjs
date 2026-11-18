// build-de.mjs: genera il SITO STATICO di tuttoitalia.de (edizione estero) dai
// contenuti reali (content/articoli.json), nel design "magazine" approvato:
//   /                     homepage (slot banner + carosello + sezioni)
//   /news/<slug>/         pagina articolo
//   /rubrica/<slug>/      pagina rubrica (elenco articoli della categoria)
// Filtra gli articoli IT rilevanti per gli italiani FUORI dalla Svizzera.
// Output in de-build/. Deploy: zip + unzip.php (vedi deploy nel README/turn).
import fs from 'fs'
import { senzaTrattinoDeep } from '../lib/senza-trattino.mjs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dir = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dir, '..')
// verifica anti-bot del modulo newsletter (stessa chiave di www; dal 18.11.2026 il gestionale la esige anche qui)
const TURNSTILE = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAEMjaYuHeHghXFjP'
const OUT = path.join(ROOT, 'de-build')
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

const art = senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(ROOT, 'content/articoli.json'), 'utf8')))

const CAT_SOLO_CH = /politic|votazion|abstimmung|elezion|cronaca/i
const CH = /\b(svizzer|schweiz|suisse|zurigo|z[uü]rich|basilea|basel|berna|bern|ginevra|gen[eè]ve|losanna|lausanne|lugano|bellinzona|locarno|lucerna|luzern|winterthur|san gallo|st\.? ?gallen|coira|chur|sciaffusa|argovia|hallenstadion|kaserne|kasernenareal|ticino|romandia|montreux|kkl)\b/i
function interessaEstero(a) {
  if (a.portata === 'estero') return true
  if (a.portata === 'ch') return false
  if (a.regione) return false
  const t = `${a.title || ''} ${a.subtitle || ''} ${(a.tags || []).map(x => x.name).join(' ')}`
  if (CH.test(t)) return false
  if (CAT_SOLO_CH.test(`${a.category_slug || ''} ${a.category_name || ''}`)) return false
  return true
}

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const autore = a => (a.author || 'Redazione').replace(/\s*\([^)]*\)\s*$/, '').trim() || 'Redazione'
const imgOf = a => a.thumb || a.image || ''
const cat = a => (a.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim()
const artUrl = a => `/news/${a.slug}/`
const catUrl = s => `/rubrica/${s}/`
// Indirizzo ufficiale del sito: senza www, lo stesso che usano sitemap e canonical.
// Un canonical relativo non esiste, va scritto per esteso. Senza, la stessa pagina
// viveva su tuttoitalia.de e su www.tuttoitalia.de e Google non sapeva quale tenere.
const SITO = 'https://tuttoitalia.de'

const lista = art
  .filter(a => a.lang === 'it' && a.title && a.body && imgOf(a) && interessaEstero(a))
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
if (lista.length < 13) { console.error('Troppi pochi articoli idonei:', lista.length); process.exit(1) }

// categorie presenti (per slug) con conteggio
const catMap = new Map()
for (const a of lista) {
  const s = a.category_slug || 'altro'
  if (!catMap.has(s)) catMap.set(s, { slug: s, name: cat(a) || 'Notizie', arts: [] })
  catMap.get(s).arts.push(a)
}
const cats = [...catMap.values()].sort((a, b) => b.arts.length - a.arts.length)
const NAV = cats.slice(0, 6)   // voci di menu = le 6 rubriche più ricche

// Eventi italiani in Germania (curati, da content/eventi-de.json): solo futuri, per data.
let eventiDE = []
try {
  const raw = senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(ROOT, 'content/eventi-de.json'), 'utf8')))
  const oggi = new Date().toISOString().slice(0, 10)
  eventiDE = raw.filter(e => (e.date || '') >= oggi).sort((a, b) => (a.date).localeCompare(b.date))
} catch { /* nessun file eventi */ }
const MESI = ['GEN', 'FEB', 'MAR', 'APR', 'MAG', 'GIU', 'LUG', 'AGO', 'SET', 'OTT', 'NOV', 'DIC']
const evRow = e => `<a class="ev" href="${esc(e.ticket)}" target="_blank" rel="noopener">
    <span class="evd"><b>${e.date.slice(8, 10)}</b><i>${MESI[parseInt(e.date.slice(5, 7), 10) - 1]}</i><s>${e.date.slice(0, 4)}</s></span>
    <span class="evpic">${e.img ? `<img src="${esc(e.img)}" alt="" loading="lazy">` : ''}</span>
    <span class="evi"><span class="eva">${esc(e.artist)}</span><span class="evv">${esc(e.city)} · ${esc(e.venue)}</span></span>
    <span class="evb">Biglietti →</span></a>`

// Cartina Germania: puntini per città con concerto + tooltip (artista + data).
const byCity = {}
for (const e of eventiDE) (byCity[e.city] ??= []).push(e)
const COORD = { 'Amburgo': [45, 19.4], 'Berlino': [82.1, 32.9], 'Lipsia': [70.9, 47.8], 'Francoforte': [30.6, 63.5], 'Düsseldorf': [9.8, 49.2], 'Colonia': [11.9, 52.9], 'Stoccarda': [36.1, 80.6], 'Monaco di Baviera': [62.3, 88.8], 'Norimberga': [56.8, 72] }
const mapDots = Object.entries(byCity).map(([city, evs]) => {
  const c = COORD[city]; if (!c) return ''
  const items = evs.map(e => `<span class="tl"><b>${esc(e.artist)}</b> · ${e.date.slice(8, 10)}.${e.date.slice(5, 7)}.${e.date.slice(0, 4)}</span>`).join('')
  return `<span class="pin" style="left:${c[0]}%;top:${c[1]}%"><span class="pdot"></span><span class="plab">${esc(city)}</span><span class="tip"><b class="tc">${esc(city)}</b>${items}</span></span>`
}).join('')
const mapHtml = eventiDE.length ? `<div class="map"><img class="mapimg" src="/img/de-map.png" alt="Germania" width="520" height="589">${mapDots}</div>` : ''

// ── chrome condiviso ─────────────────────────────────────────────────────────
const S = 'https://www.tuttoitalia.ch'
const GA = 'G-1VZJERCNM9' // Measurement ID GA4 di tuttoitalia.de. Vuoto = nessun tag.
const ML = 'mailto:administration@tuttoitalia.ch?subject=tuttoItalia.de'
const IG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg>`
const FB = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.3-1.5 1.6-1.5h1.6V4.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.3H7.8V14h2.6v8h3.1Z"/></svg>`
const XI = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 3h3l-6.6 7.5L21.8 21h-6.1l-4.3-5.6L6.3 21H3.3l7.1-8.1L2.6 3h6.2l3.9 5.2L17.5 3Zm-1.1 16h1.7L7.7 4.8H5.9L16.4 19Z"/></svg>`

const CSS = `
  :root{--paper:#fff;--ink:#151515;--soft:#454545;--muted:#8c8c8c;--line:#e6e4e0;--green:#12833f;--green-d:#0e6c34;--red:#c4211a;--yellow:#ffdf4a;--serif:"Fraunces",Georgia,serif;--sans:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;--read:Georgia,"Times New Roman",serif}
  *{box-sizing:border-box}html,body{margin:0;padding:0}
  body{font-family:var(--sans);color:var(--ink);background:var(--paper);line-height:1.55;-webkit-font-smoothing:antialiased;overflow-x:hidden}
  a{color:inherit;text-decoration:none}img{max-width:100%;display:block}
  .wrap{max-width:1200px;margin:0 auto;padding:0 24px}
  .util{display:flex;align-items:center;justify-content:space-between;padding:20px 0 14px;gap:16px}
  .brand{display:flex;align-items:center;gap:14px;flex-shrink:0;min-width:0}.brand a{display:flex;flex:none}.burger{display:flex;flex-direction:column;gap:4px;cursor:pointer;flex:none;padding:4px 0}.burger span{width:24px;height:2px;background:var(--ink)}.brand img{height:36px;width:auto;flex:none}
  .u-right{display:flex;align-items:center;gap:18px}
  .nlbtn{font-size:12px;font-weight:700;letter-spacing:.04em;background:var(--ink);color:#fff;padding:11px 17px;border-radius:22px;white-space:nowrap}.nlbtn:hover{background:#000}
  .soc{display:flex;align-items:center;gap:14px;color:#333}.soc svg{width:18px;height:18px}
  .mainnav{border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
  .mainnav ul{list-style:none;margin:0;padding:0;display:flex;justify-content:flex-end;flex-wrap:wrap}
  .mainnav a{font-size:14px;font-weight:700;letter-spacing:.02em;padding:15px 15px;display:inline-block;text-transform:uppercase}
  .mainnav a.on{background:var(--green);color:#fff}.mainnav a:hover:not(.on){color:var(--green)}
  @media(max-width:820px){.soc,.mainnav ul{display:none}.mainnav{border:0}.nlbtn{font-size:11px;letter-spacing:0;padding:9px 12px}}
  .nlshort{display:none}@media(max-width:480px){.nlfull{display:none}.nlshort{display:inline}.brand img{height:30px}.brand{gap:10px}}
  .mobmenu{position:fixed;inset:0;z-index:100;background:#0d0d0d;color:#fff;transform:translateX(-100%);transition:transform .28s ease;overflow-y:auto;padding:26px 24px;visibility:hidden}
  .mobmenu.open{transform:none;visibility:visible}
  .mobmenu .x{position:absolute;top:14px;right:22px;font-size:36px;line-height:1;cursor:pointer;color:#fff}
  .mobmenu .mlogo{display:inline-block;background:#fff;border-radius:8px;padding:7px 12px}.mobmenu .mlogo img{height:26px;width:auto;display:block}
  .mobmenu nav{margin-top:46px;display:block}
  .mobmenu nav a{display:block;font-family:var(--serif);font-weight:700;font-size:25px;color:#fff;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.12)}
  .mobmenu nav a:hover{color:#7fe0a2}
  .mobmenu .mnl{display:inline-block;margin-top:26px;background:var(--green);color:#fff;font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.04em;padding:13px 20px;border-radius:4px}
  body.noscroll{overflow:hidden}
  .sticky{position:fixed;top:0;left:0;right:0;z-index:60;background:#0d0d0d;color:#fff;transform:translateY(-100%);transition:transform .25s ease}
  .sticky.show{transform:none}.sticky .in{display:flex;align-items:center;gap:22px;padding:12px 24px;max-width:1200px;margin:0 auto}
  .sticky ul{list-style:none;margin:0;padding:0;display:flex;gap:16px;flex:1}.sticky a{font-size:13px;font-weight:700;text-transform:uppercase;color:#fff}.sticky a:hover{color:#7fe0a2}
  @media(max-width:820px){.sticky ul{display:none}}
  .adslot{margin:22px auto 0;max-width:980px;min-height:110px;display:flex;align-items:center;justify-content:center;background:#f4f3f0;border:1px solid var(--line);color:#bab5ab;font-size:11px;letter-spacing:.18em;text-transform:uppercase;overflow:hidden}
  .adslot a,.adslot img{display:block;max-width:100%;height:auto}
  .carousel{margin-top:22px;position:relative}
  .stage{position:relative;aspect-ratio:16/8;background:#000;border-radius:2px;overflow:hidden}
  .slide{position:absolute;inset:0;opacity:0;transition:opacity .5s ease;pointer-events:none}.slide.on{opacity:1;pointer-events:auto}.slide img{width:100%;height:100%;object-fit:cover}
  .arw{position:absolute;top:50%;transform:translateY(-50%);width:56px;height:56px;border:1px solid rgba(255,255,255,.75);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;background:rgba(0,0,0,.05);cursor:pointer;z-index:6;transition:.15s}
  .arw.l{left:20px}.arw.r{right:20px}.arw:hover{background:rgba(0,0,0,.32)}
  @media(max-width:600px){.arw{width:42px;height:42px}.arw.l{left:8px}.arw.r{right:8px}}
  .dots{position:absolute;bottom:16px;left:0;right:0;display:flex;gap:7px;justify-content:center;z-index:6}.dots i{width:22px;height:3px;background:rgba(255,255,255,.5);border-radius:2px;cursor:pointer}.dots i.on{background:#fff}
  .caps{position:relative;min-height:120px}.cap{display:none;text-align:center;padding:22px 0 6px}.cap.on{display:block;animation:fade .4s ease}
  @keyframes fade{from{opacity:0}to{opacity:1}}
  .cap .k{font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--green);margin-bottom:12px}
  .cap h1{font-family:var(--serif);font-weight:900;font-size:clamp(26px,4.2vw,44px);line-height:1.08;margin:0 auto 12px;max-width:26ch}.cap h1 a:hover{color:var(--green)}.cap .by{font-size:13px;color:var(--muted)}
  .circle{display:flex;justify-content:center;margin:52px 0 40px}.circle span{width:150px;height:150px;border-radius:50%;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:17px;line-height:1.2;padding:10px}.circle .dark{background:#111;color:#fff}.circle .green{background:var(--green);color:#fff}
  .grid{display:grid;gap:34px 30px}.g3{grid-template-columns:repeat(3,1fr)}.g2p{grid-template-columns:1fr 1fr 300px}.g4{grid-template-columns:repeat(4,1fr)}
  @media(max-width:900px){.g3,.g2p,.g4{grid-template-columns:1fr 1fr}}@media(max-width:600px){.g3,.g2p,.g4{grid-template-columns:1fr}}
  .card{text-align:center;display:block}.card .thumb{overflow:hidden;border-radius:2px;background:#eee;aspect-ratio:16/10.4}.card .thumb img{width:100%;height:100%;object-fit:cover;transition:.3s}.card:hover .thumb img{transform:scale(1.04)}
  .card .k{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--green);margin:16px 0 8px}
  .card h3{font-family:var(--serif);font-weight:700;font-size:clamp(19px,2.2vw,23px);line-height:1.14;margin:0 0 10px;color:var(--ink)}.card .by{font-size:13px;color:var(--muted)}
  .promo{background:#0f0f0f;color:#fff;border-radius:4px;overflow:hidden;display:flex;flex-direction:column}
  .promo .pimg{aspect-ratio:1/1;background-position:center;background-size:cover}.promo .pbody{padding:20px;text-align:center}
  .promo h4{font-family:var(--serif);font-weight:700;font-size:23px;margin:0 0 8px;line-height:1.15}.promo h4 b{color:#3bd177}.promo p{font-size:13.5px;color:#c9c4bc;margin:0 0 14px}
  .promo a{display:block;background:var(--green);color:#fff;font-weight:700;font-size:14px;padding:12px;border-radius:3px}.promo a:hover{background:var(--green-d)}
  .band{padding:44px 0 52px;margin:56px 0;background:var(--yellow)}.band .bt{font-family:var(--serif);font-weight:900;font-size:clamp(28px,4vw,40px);text-align:center;margin:0 0 36px}
  /* article */
  .artwrap{max-width:1200px;margin:0 auto;padding:0 24px}
  .crumb{max-width:740px;margin:26px auto 0;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.crumb a{color:var(--green);font-weight:700}
  .arthead{max-width:760px;margin:14px auto 0;text-align:center}
  .arthead .k a{font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--green)}
  .arthead h1{font-family:var(--serif);font-weight:900;font-size:clamp(30px,4.8vw,52px);line-height:1.06;margin:14px auto 16px}
  .arthead .deck{font-family:var(--read);font-size:clamp(18px,2.4vw,22px);line-height:1.5;color:var(--soft)}
  .arthead .by{margin-top:20px;font-size:13px;color:var(--muted);border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:12px 0;display:inline-block;min-width:260px}
  .artfig{margin:26px auto 0;max-width:960px}.artfig img{width:100%;height:auto;border-radius:2px}
  .artbody{max-width:700px;margin:30px auto 0;font-family:var(--read);font-size:19px;line-height:1.78;color:#222}
  .artbody p{margin:0 0 22px}.artbody img{width:100%;height:auto;border-radius:2px;margin:14px 0}.artbody h2,.artbody h3{font-family:var(--serif);line-height:1.2;margin:30px 0 12px}
  .artbody a{color:var(--green-d);text-decoration:underline}.artbody figure{margin:16px 0}.artbody iframe{max-width:100%}
  .leggi{max-width:1200px;margin:56px auto 0;padding:0 24px}.leggi .lt{font-family:var(--serif);font-weight:700;font-size:26px;text-align:center;margin:0 0 30px;padding-top:30px;border-top:2px solid var(--ink)}
  .cathead{text-align:center;padding:46px 0 6px}.cathead .k{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
  .cathead h1{font-family:var(--serif);font-weight:900;font-size:clamp(34px,6vw,58px);margin:8px 0 0}
  .evhead{border-top:3px solid var(--ink);display:flex;justify-content:space-between;align-items:baseline;padding-top:14px;margin-top:24px}
  .evhead h2{font-family:var(--serif);font-weight:900;font-size:clamp(22px,3vw,30px);margin:0}
  .evhead a{font-family:var(--sans);font-weight:700;font-size:13px;color:var(--green);white-space:nowrap}
  .agenda{margin-top:6px}
  .ev{display:flex;align-items:center;gap:18px;padding:16px 8px;border-bottom:1px solid var(--line);transition:.12s}
  .ev:hover{background:#fafafa}
  .evd{flex:none;width:60px;text-align:center;line-height:1.02}
  .evd b{display:block;font-family:var(--serif);font-weight:900;font-size:26px;color:var(--ink)}
  .evd i{display:block;font-style:normal;font-size:11px;font-weight:700;letter-spacing:.1em;color:var(--green)}
  .evd s{display:block;text-decoration:none;font-size:11px;color:var(--muted)}
  .evi{flex:1;min-width:0}.eva{display:block;font-family:var(--serif);font-weight:700;font-size:19px;line-height:1.15}
  .evv{display:block;font-size:13.5px;color:var(--muted);margin-top:2px}
  .evb{flex:none;font-family:var(--sans);font-weight:700;font-size:13px;color:var(--green)}
  @media(max-width:600px){.evb{display:none}.ev{gap:12px}}
  .evpic{flex:none;width:46px;height:46px;border-radius:50%;overflow:hidden;background:#eee}.evpic img{width:100%;height:100%;object-fit:cover}
  .stlogo{background:#fff;border-radius:8px;padding:5px 9px;display:flex;flex:none}.stlogo img{height:22px;width:auto;display:block}
  .map{position:relative;width:100%;max-width:440px;margin:26px auto 4px;aspect-ratio:1607/1820}
  .mapimg{width:100%;height:100%;object-fit:contain;opacity:.11}
  .pin{position:absolute;transform:translate(-50%,-50%);z-index:1}.pin:hover{z-index:5}
  .pdot{display:block;width:14px;height:14px;border-radius:50%;background:var(--red);border:2px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,.35);cursor:pointer;transition:.15s}.pin:hover .pdot{transform:scale(1.3)}
  .plab{position:absolute;left:50%;top:15px;transform:translateX(-50%);font-family:var(--sans);font-size:9.5px;font-weight:700;color:#555;white-space:nowrap;pointer-events:none}
  .tip{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);background:#111;color:#fff;padding:9px 12px;border-radius:7px;font-size:12px;line-height:1.5;white-space:nowrap;opacity:0;visibility:hidden;transition:.15s;box-shadow:0 8px 24px rgba(0,0,0,.32);z-index:6}
  .tip .tc{display:block;color:#7fe0a2;margin-bottom:3px}.tip .tl{display:block}.pin:hover .tip{opacity:1;visibility:visible}
  footer{background:#0d0d0d;color:#cfcabf;margin-top:60px}
  .fgrid{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:34px;padding:48px 0 30px}
  @media(max-width:900px){.fgrid{grid-template-columns:1fr 1fr}}@media(max-width:560px){.fgrid{grid-template-columns:1fr}}
  .fbrand img{height:30px;margin-bottom:14px;filter:brightness(0) invert(1)}.fbrand p{font-size:13px;line-height:1.7;color:#a49e93;max-width:340px}
  .fbrand .fnl{display:inline-block;margin-top:16px;background:var(--green);color:#fff;font-weight:700;font-size:12px;letter-spacing:.04em;text-transform:uppercase;padding:11px 18px;border-radius:3px}
  .nlform{display:flex;gap:8px;margin-top:16px;max-width:380px}
  .nlform input{flex:1;min-width:0;border:0;border-radius:4px;padding:12px 14px;font-size:14px;font-family:var(--sans);background:#fff;color:#151515}
  .nlform input:focus{outline:2px solid var(--green)}
  .nlform button{border:0;border-radius:4px;background:var(--green);color:#fff;font-family:var(--sans);font-weight:700;font-size:13px;letter-spacing:.03em;text-transform:uppercase;padding:0 18px;cursor:pointer}
  .nlform button:hover{background:var(--green-d)}.nlform button:disabled{opacity:.6}
  .nlmsg{margin-top:10px;font-size:13.5px;min-height:18px}.nlmsg.ok{color:#7fe0a2}.nlmsg.err{color:#ff9b93}
  .fsoc{display:flex;gap:16px;margin-top:18px;color:#cfcabf}.fsoc svg{width:18px;height:18px}
  .fcol h5{font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--green);margin:0 0 14px}.fcol a{display:block;font-size:14px;color:#c7c1b6;padding:5px 0}.fcol a:hover{color:#fff}
  .legal{border-top:1px solid rgba(255,255,255,.12);padding:20px 0 40px;font-size:12px;color:#8a857b;line-height:1.8}.legal a{color:#a49e93}.legal .sep{margin:0 7px;color:#4a463e}`

const navHtml = (active) => `<li><a class="${active === 'eventi-de' ? 'on' : ''}" href="/eventi/">Agenda</a></li>` + NAV.map(c => `<li><a class="${active === c.slug ? 'on' : ''}" href="${catUrl(c.slug)}">${esc(c.name)}</a></li>`).join('')

// `canon` è il percorso della pagina (es. /news/<slug>/): da qui escono canonical e
// og:url, che prima mancavano su tutte le pagine tranne l'agenda.
const head = (title, desc, og, active, extra, canon) => `<!doctype html><html lang="it"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
${canon ? `<link rel="canonical" href="${SITO}${canon}"><meta property="og:url" content="${SITO}${canon}">` : ''}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:image" content="${esc(og || '')}"><meta property="og:locale" content="it_IT">
<meta name="theme-color" content="#ffffff"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,900&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
${GA ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA}');</script>` : ''}
<style>${CSS}</style>${extra || ''}</head><body>
<div class="sticky" id="sticky"><div class="in"><a class="stlogo" href="/"><img src="/logo.png" alt="tuttoItalia.de"></a><ul>${NAV.map(c => `<li><a href="${catUrl(c.slug)}">${esc(c.name)}</a></li>`).join('')}</ul></div></div>
<div class="wrap"><div class="util">
  <div class="brand"><span class="burger" aria-hidden="true"><span></span><span></span><span></span></span><a href="/"><img src="/logo.png" alt="tuttoItalia.de"></a></div>
  <div class="u-right"><a class="nlbtn" href="#nlfooter"><span class="nlfull">Iscriviti alla newsletter</span><span class="nlshort">Newsletter</span></a></div>
</div></div>
<nav class="mainnav"><div class="wrap"><ul>${navHtml(active)}</ul></div></nav>
<div class="mobmenu" id="mobmenu">
  <span class="x" id="mobx" role="button" aria-label="Chiudi">×</span>
  <a class="mlogo" href="/"><img src="/logo.png" alt="tuttoItalia.de"></a>
  <nav><a href="/">Home</a><a href="/eventi/">Agenda</a>${NAV.map(c => `<a href="${catUrl(c.slug)}">${esc(c.name)}</a>`).join('')}</nav>
  <a class="mnl" href="#nlfooter">Iscriviti alla newsletter</a>
</div>`

const foot = () => `<footer><div class="wrap">
  <div class="fbrand" style="padding:42px 0 24px;max-width:520px">
    <a href="/"><img src="/logo.png" alt="tuttoItalia.de"></a>
    <p>Il portale degli italiani in Germania: eventi, viaggi e servizi per la più grande comunità italiana all'estero. Un progetto di Tuttoitalia GmbH.</p>
    <form class="nlform" id="nlfooter"><input type="email" name="email" placeholder="La tua e-mail" required aria-label="La tua e-mail"><input type="text" name="sito" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0"><button type="submit">Iscriviti</button></form>
    <div class="cf-turnstile" id="nlts" data-sitekey="${TURNSTILE}" data-appearance="interaction-only" data-language="it" style="margin-top:10px"></div>
    <div class="nlmsg" id="nlmsg" role="status"></div>
  </div>
  <div class="legal">© ${new Date().getFullYear()} Tuttoitalia GmbH · Media &amp; Marketing · Hermetschloostrasse 77 · 8048 Zürich <span class="sep">·</span> <a href="${S}" target="_blank" rel="noopener">tuttoitalia.ch</a><br>Contatti <span class="sep">·</span> Impressum <span class="sep">·</span> Privacy</div>
</div></footer>
<script>var st=document.getElementById('sticky');addEventListener('scroll',function(){scrollY>460?st.classList.add('show'):st.classList.remove('show')},{passive:true});
(function(){var b=document.querySelector('.burger'),m=document.getElementById('mobmenu'),x=document.getElementById('mobx');if(!b||!m)return;function close(){m.classList.remove('open');document.body.classList.remove('noscroll');}b.addEventListener('click',function(){m.classList.add('open');document.body.classList.add('noscroll');});if(x)x.addEventListener('click',close);m.addEventListener('click',function(e){if(e.target===m)close();});Array.prototype.forEach.call(m.querySelectorAll('a'),function(a){a.addEventListener('click',close);});})();
(function(){var f=document.getElementById('nlfooter'),msg=document.getElementById('nlmsg'),t0=Date.now();if(!f)return;function ts(){try{return window.turnstile?turnstile.getResponse(document.getElementById('nlts'))||'':''}catch(e){return''}}function rs(){try{window.turnstile&&turnstile.reset(document.getElementById('nlts'))}catch(e){}}f.addEventListener('submit',function(e){e.preventDefault();var email=(f.email.value||'').trim();if(!email)return;var btn=f.querySelector('button');btn.disabled=true;msg.className='nlmsg';msg.textContent='Invio…';fetch('https://my.tuttoitalia.ch/api/pubblico/form',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tipo:'newsletter',lang:'it',replyTo:email,pagina:'tuttoitalia.de',t:Date.now()-t0,hp:f.sito.value,...(ts()?{captcha:ts()}:{}),campi:[{label:'Email',value:email}]})}).then(function(r){return r.json().catch(function(){return{success:r.ok};});}).then(function(j){if(j&&j.success!==false){msg.className='nlmsg ok';msg.textContent=j&&j.conferma?'Quasi fatto: ti abbiamo scritto un'email, clicca il link per confermare l'iscrizione.':'Grazie! Iscrizione ricevuta.';f.reset();}else{msg.className='nlmsg err';msg.textContent=(j&&j.error)||'Iscrizione non riuscita, riprova.';rs();}}).catch(function(){msg.className='nlmsg err';msg.textContent='Iscrizione non riuscita, riprova.';}).finally(function(){btn.disabled=false;});});})();</script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
</body></html>`

const card = a => `
  <a class="card" href="${artUrl(a)}"><div class="thumb"><img src="${esc(imgOf(a))}" alt="" loading="lazy"></div><div class="k">${esc(cat(a))}</div><h3>${esc(a.title)}</h3><div class="by">di ${esc(autore(a))}</div></a>`

const write = (rel, html) => { const p = path.join(OUT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, html) }

// ── HOMEPAGE ─────────────────────────────────────────────────────────────────
const slides = lista.slice(0, 5), pp = lista.slice(5, 7), promoBg = imgOf(lista[7]), ev = lista.slice(7, 10), st = lista.slice(10, 13)
const home = head('tuttoItalia.de | Il portale degli italiani in Germania', 'Il portale per gli italiani in Germania: eventi italiani, viaggi in Italia e servizi per la comunità.', imgOf(slides[0]), null, '', '/') + `
<div class="wrap">
  <div class="adslot" id="adtop">Spazio pubblicitario</div>
  <section class="carousel"><div class="stage">
    ${slides.map((a, x) => `<a class="slide${x === 0 ? ' on' : ''}" href="${artUrl(a)}"><img src="${esc(imgOf(a))}" alt=""${x === 0 ? '' : ' loading="lazy"'}></a>`).join('')}
    <span class="arw l" data-dir="-1" role="button" aria-label="Precedente"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 6l-6 6 6 6"/></svg></span>
    <span class="arw r" data-dir="1" role="button" aria-label="Successivo"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 6l6 6-6 6"/></svg></span>
    <div class="dots">${slides.map((_, x) => `<i class="${x === 0 ? 'on' : ''}" data-i="${x}"></i>`).join('')}</div>
  </div><div class="caps">
    ${slides.map((a, x) => `<div class="cap${x === 0 ? ' on' : ''}"><div class="k">${esc(cat(a))}</div><h1><a href="${artUrl(a)}">${esc(a.title)}</a></h1><div class="by">di ${esc(autore(a))}</div></div>`).join('')}
  </div></section>
  ${eventiDE.length ? `<section class="evhead"><h2>Concerti italiani in Germania</h2><a href="/eventi/">Tutti gli eventi →</a></section><div class="agenda">${eventiDE.slice(0, 6).map(evRow).join('')}</div>` : ''}
  <div class="circle"><span class="dark">In primo<br>piano</span></div>
  <section class="grid g2p">${card(pp[0])}${card(pp[1])}
    <aside class="promo"><div class="pimg" style="background-image:url('${esc(promoBg)}')"></div><div class="pbody"><h4>Tutti gli <b>eventi</b> della settimana</h4><p>Concerti, film e feste italiane in Germania, nella tua casella.</p><a href="#nlfooter">Iscriviti alla newsletter</a></div></aside>
  </section>
</div>
<div class="band"><div class="wrap"><h2 class="bt">In evidenza</h2><div class="grid g3">${ev.map(card).join('')}</div></div></div>
<div class="wrap"><div class="circle"><span class="green">Storie e<br>radici</span></div><section class="grid g3">${st.map(card).join('')}</section></div>
` + foot() + `
<script>
(function(){var sl=document.querySelectorAll('.stage .slide'),ca=document.querySelectorAll('.caps .cap'),dt=document.querySelectorAll('.dots i'),n=sl.length,i=0,t;
 function go(k){i=(k%n+n)%n;for(var x=0;x<n;x++){sl[x].classList.toggle('on',x===i);ca[x].classList.toggle('on',x===i);if(dt[x])dt[x].classList.toggle('on',x===i);}}
 function reset(){clearInterval(t);t=setInterval(function(){go(i+1)},6000);}
 Array.prototype.forEach.call(document.querySelectorAll('.arw'),function(a){a.addEventListener('click',function(){go(i+parseInt(a.getAttribute('data-dir'),10));reset();});});
 Array.prototype.forEach.call(dt,function(d){d.addEventListener('click',function(){go(parseInt(d.getAttribute('data-i'),10));reset();});});
 if(n){go(0);reset();}})();
(function(){var s=document.getElementById('adtop');if(!s)return;try{fetch('https://my.tuttoitalia.ch/api/pubblico/banner?action=getBanners&position=de-top',{cache:'no-store'}).then(function(r){return r.json();}).then(function(l){if(Array.isArray(l)&&l.length){var b=l[0];s.style.background='transparent';s.style.border='0';s.innerHTML='<a href="'+b.clickUrl+'" target="_blank" rel="noopener"><img src="'+b.imageUrl+'" alt=""></a>';var im=new Image();im.src='https://my.tuttoitalia.ch/api/pubblico/banner?action=impression&id='+encodeURIComponent(b.id);}}).catch(function(){});}catch(e){}})();
</script>`
write('index.html', home)

// ── PAGINE ARTICOLO ──────────────────────────────────────────────────────────
for (const a of lista) {
  const rel = catMap.get(a.category_slug || 'altro')
  const correlati = (rel ? rel.arts : lista).filter(x => x.slug !== a.slug).slice(0, 3)
  const page = head(`${a.title} | tuttoItalia.de`, (a.subtitle || a.title).slice(0, 180), imgOf(a), a.category_slug, '', artUrl(a)) + `
<article class="artwrap">
  <div class="crumb"><a href="/">Home</a> › <a href="${catUrl(a.category_slug || 'altro')}">${esc(cat(a))}</a></div>
  <div class="arthead">
    <div class="k"><a href="${catUrl(a.category_slug || 'altro')}">${esc(cat(a))}</a></div>
    <h1>${esc(a.title)}</h1>
    ${a.subtitle ? `<p class="deck">${esc(a.subtitle)}</p>` : ''}
    <div class="by">di ${esc(autore(a))}</div>
  </div>
  <figure class="artfig"><img src="${esc(a.image || a.thumb)}" alt=""></figure>
  <div class="artbody">${a.body || ''}</div>
</article>
${correlati.length ? `<section class="leggi"><h2 class="lt">Leggi anche</h2><div class="grid g3">${correlati.map(card).join('')}</div></section>` : ''}
` + foot()
  write(`news/${a.slug}/index.html`, page)
}

// ── PAGINE RUBRICA ───────────────────────────────────────────────────────────
for (const c of cats) {
  const page = head(`${c.name} | tuttoItalia.de`, `Notizie della rubrica ${c.name} per gli italiani in Germania.`, imgOf(c.arts[0]), c.slug, '', catUrl(c.slug)) + `
<div class="wrap">
  <div class="cathead"><div class="k">Rubrica</div><h1>${esc(c.name)}</h1></div>
  <section class="grid g3" style="margin-top:44px">${c.arts.slice(0, 24).map(card).join('')}</section>
</div>
` + foot()
  write(`rubrica/${c.slug}/index.html`, page)
}

// ── PAGINA AGENDA /eventi/ ────────────────────────────────────────────────────
if (eventiDE.length) {
  const BASE = 'https://tuttoitalia.de'
  // Città con nome tedesco ufficiale + coordinate reali (per schema.org e geo-tag).
  const CITYDE = {
    'Amburgo': { de: 'Hamburg', lat: 53.5511, lon: 9.9937 },
    'Berlino': { de: 'Berlin', lat: 52.52, lon: 13.405 },
    'Lipsia': { de: 'Leipzig', lat: 51.3397, lon: 12.3731 },
    'Francoforte': { de: 'Frankfurt am Main', lat: 50.1109, lon: 8.6821 },
    'Düsseldorf': { de: 'Düsseldorf', lat: 51.2277, lon: 6.7735 },
    'Colonia': { de: 'Köln', lat: 50.9375, lon: 6.9603 },
    'Stoccarda': { de: 'Stuttgart', lat: 48.7758, lon: 9.1829 },
    'Monaco di Baviera': { de: 'München', lat: 48.1351, lon: 11.582 },
    'Norimberga': { de: 'Nürnberg', lat: 49.4521, lon: 11.0767 },
  }
  const artisti = [...new Set(eventiDE.map(e => e.artist))]
  const anni = [...new Set(eventiDE.map(e => e.date.slice(0, 4)))].sort()
  const annoR = anni.length > 1 ? `${anni[0]}–${anni[anni.length - 1]}` : (anni[0] || '')
  const evTitle = `Concerti italiani in Germania${annoR ? ' ' + annoR : ''} | tuttoItalia.de`
  const evDesc = `Calendario dei concerti italiani in Germania${annoR ? ' ' + annoR : ''}: ${artisti.slice(0, 6).join(', ')}${artisti.length > 6 ? ' e altri' : ''}. Date, città, venue e biglietti.`
  const evOg = imgOf(slides[0])

  // JSON-LD: ogni concerto come MusicEvent (rich result "Eventi" di Google + motori AI),
  // più BreadcrumbList e CollectionPage. Le stringhe si mettono in sicurezza (\u003c).
  const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
  const eventiLd = eventiDE.map(e => {
    const c = CITYDE[e.city] || {}
    const o = {
      '@context': 'https://schema.org', '@type': 'MusicEvent',
      name: `${e.artist}, ${e.city}${e.tour ? ' · ' + e.tour : ''}`,
      startDate: e.date,
      // Concerto di una sera: Search Console segnala "Campo mancante endDate"
      // se manca, e senza orario la fine coincide con il giorno d'inizio.
      endDate: e.date,
      // "Campo mancante description": il JSON non ha testi, la frase si compone
      // da artista, tour, sala, città e data (gli stessi dati della riga in agenda).
      description: `${e.artist} live a ${c.de || e.city}, ${e.venue}: ${e.date.slice(8, 10)}.${e.date.slice(5, 7)}.${e.date.slice(0, 4)}${e.tour ? `, ${e.tour}` : ''}. Biglietti su Eventim.`,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      url: e.ticket, inLanguage: 'it',
      performer: { '@type': e.performerType || 'PerformingGroup', name: e.artist },
      location: {
        '@type': 'Place', name: e.venue,
        address: { '@type': 'PostalAddress', addressLocality: c.de || e.city, addressCountry: 'DE' },
      },
      // priceCurrency, price e validFrom li chiede Google dentro "offers". Concerti
      // in Germania: sempre EUR. price = prezzo minimo Eventim e validFrom = inizio
      // vendita, presi da content/eventi-de.json: se non noti si omettono (meglio
      // un avviso in Search Console che un prezzo inventato).
      offers: {
        '@type': 'Offer', url: e.ticket, priceCurrency: 'EUR',
        ...(typeof e.price === 'number' ? { price: e.price } : {}),
        availability: 'https://schema.org/InStock',
        ...(e.onSale ? { validFrom: e.onSale } : {}),
        category: 'primary',
      },
      organizer: { '@type': 'Organization', name: 'tuttoItalia.de', url: BASE },
    }
    if (e.img) o.image = [`${BASE}${e.img}`]
    if (c.lat) o.location.geo = { '@type': 'GeoCoordinates', latitude: c.lat, longitude: c.lon }
    return o
  })
  const breadcrumbLd = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Concerti italiani in Germania', item: BASE + '/eventi/' },
    ],
  }
  const pageLd = {
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: 'Concerti italiani in Germania', description: evDesc,
    url: BASE + '/eventi/', inLanguage: 'it',
    isPartOf: { '@type': 'WebSite', name: 'tuttoItalia.de', url: BASE },
    about: artisti.map(a => ({ '@type': 'PerformingGroup', name: a })),
    publisher: { '@type': 'Organization', name: 'Tuttoitalia GmbH', url: BASE },
  }

  const annoKw = anni.length ? ' ' + anni[anni.length - 1] : ''
  const kw = `concerti italiani in Germania, eventi italiani in Germania, ${artisti.map(a => `${a} Germania${annoKw}`).join(', ')}, biglietti concerti italiani, musica italiana in Germania, italienische Konzerte Deutschland, agenda eventi italiani Germania, tour italiani Germania`
  const nkw = `concerti italiani, eventi italiani in Germania, ${artisti.slice(0, 5).join(', ')}, biglietti Eventim`
  // canonical e og:url li mette head() dal parametro `canon`: qui sarebbero doppi.
  const extra = `
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="keywords" content="${esc(kw)}">
<meta name="news_keywords" content="${esc(nkw)}">
<meta name="author" content="tuttoItalia.de">
<meta name="publisher" content="Tuttoitalia GmbH">
<meta name="geo.region" content="DE">
<meta name="geo.placename" content="Germania">
<meta name="geo.position" content="51.1657;10.4515">
<meta name="ICBM" content="51.1657, 10.4515">
<meta name="rating" content="general">
<link rel="alternate" hreflang="it" href="${BASE}/eventi/">
<link rel="alternate" hreflang="x-default" href="${BASE}/eventi/">
<meta property="og:site_name" content="tuttoItalia.de">
<meta property="og:image:alt" content="Concerti italiani in Germania">
<meta property="og:updated_time" content="${new Date().toISOString()}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(evTitle)}">
<meta name="twitter:description" content="${esc(evDesc)}">
<meta name="twitter:image" content="${esc(evOg)}">
${ld(pageLd)}
${ld(breadcrumbLd)}
${ld(eventiLd)}`

  const page = head(evTitle, evDesc, evOg, 'eventi-de', extra, '/eventi/') + `
<div class="wrap">
  <div class="cathead"><div class="k">Agenda</div><h1>Concerti italiani in Germania</h1></div>
  ${mapHtml}
  <div class="agenda" style="max-width:840px;margin:20px auto 0">${eventiDE.map(evRow).join('')}</div>
  <p style="text-align:center;color:var(--muted);font-size:13px;margin:26px 0 40px">Aggiornato di continuo · biglietti tramite Eventim.</p>
</div>
` + foot()
  write('eventi/index.html', page)
}

// ── sitemap.xml + robots.txt ─────────────────────────────────────────────────
{
  const B = 'https://tuttoitalia.de'
  const oggi = new Date().toISOString().slice(0, 10)
  const urls = [{ loc: B + '/', mod: oggi, pri: '1.0', freq: 'daily' }]
  if (eventiDE.length) urls.push({ loc: B + '/eventi/', mod: oggi, pri: '0.9', freq: 'daily' })
  for (const c of cats) urls.push({ loc: `${B}/rubrica/${c.slug}/`, mod: oggi, pri: '0.7', freq: 'daily' })
  for (const a of lista) urls.push({ loc: `${B}/news/${a.slug}/`, mod: (a.date || oggi).slice(0, 10), pri: '0.6', freq: 'monthly' })
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.mod}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.pri}</priority></url>`).join('\n')}
</urlset>
`
  write('sitemap.xml', sitemap)
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${B}/sitemap.xml\n`)
  // Elenco degli articoli in edizione: a fine estrazione unzip.php sposta fuori dal sito
  // le cartelle news/ che non ci sono piu' (spunta DE tolta). Prima restavano online
  // per sempre, senza canonical, e Google le segnava come duplicate (27.10.2026).
  write('_news-attive.json', JSON.stringify(lista.map(a => a.slug)))

  // .htaccess. Finora il sito non ne aveva uno e si vedeva: rispondeva identico su
  // tuttoitalia.de e su www.tuttoitalia.de, ogni pagina esisteva anche come
  // .../index.html, e /news/ dava 403 perché è solo una cartella senza indice.
  write('.htaccess', [
    'Options -Indexes',
    'DirectoryIndex index.html',
    '',
    'RewriteEngine On',
    'RewriteBase /',
    '',
    '# 1) Sempre https. Rete di sicurezza e basta: il passaggio da http a https lo fa gia\'',
    '#    Hostpoint nella configurazione del dominio, prima che Apache legga questo file.',
    '#    Per questo chi arriva su http://www fa due 301 (prima https stesso host, poi la',
    '#    regola 2) e da qui non si puo\' accorciare: provato il 19.10.2026.',
    'RewriteCond %{HTTPS} !=on',
    'RewriteCond %{HTTP:X-Forwarded-Proto} !https',
    'RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]',
    '',
    '# 2) Un solo indirizzo di casa: www -> senza www, come la sitemap e i canonical',
    'RewriteCond %{HTTP_HOST} ^www\\.tuttoitalia\\.de$ [NC]',
    `RewriteRule ^ ${B}%{REQUEST_URI} [L,R=301]`,
    '',
    '# 3) /news e /rubrica sono cartelle senza indice: senza questa regola Apache risponde 403',
    'RewriteRule ^(news|rubrica)/?$ / [L,R=301]',
    '',
    '# 3b) Vecchie home del sito Webflow (/de/home, /en/home): 404 in Search Console il 13.11.2026',
    'RewriteRule ^(de|en|fr|it)(/home)?/?$ / [L,R=301]',
    '',
    '# 4) Una pagina, un indirizzo: /x/index.html -> /x/. Il confronto e\' su THE_REQUEST,',
    '#    cioe\' sulla riga arrivata dal browser: sull\'URI scatterebbe anche sulla',
    '#    riscrittura interna di DirectoryIndex e si entrerebbe in ciclo.',
    'RewriteCond %{THE_REQUEST} \\s/+(.*/)?index\\.html[\\s?] [NC]',
    'RewriteRule ^ /%1 [L,R=301]',
    '',
    '# 5) Articolo tolto dall\'edizione tedesca: lo stesso articolo esiste su www, ci si va li\'.',
    '#    Solo per le cartelle news/ che non esistono piu\': quelle in edizione restano qui.',
    'RewriteCond %{REQUEST_FILENAME} !-d',
    'RewriteCond %{REQUEST_FILENAME} !-f',
    'RewriteRule ^news/([^/]+)/?$ https://www.tuttoitalia.ch/news/$1 [L,R=301]',
    '',
  ].join('\n'))
}

// ── asset (logo, favicon, cartina, miniature artisti) ────────────────────────
const ASSET = path.join(ROOT, 'de-assets')
for (const f of ['logo.png', 'favicon.svg']) {
  const src = path.join(ASSET, f)
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(OUT, f))
}
// cartina Germania
if (fs.existsSync(path.join(ASSET, 'de-map.png'))) {
  fs.mkdirSync(path.join(OUT, 'img'), { recursive: true })
  fs.copyFileSync(path.join(ASSET, 'de-map.png'), path.join(OUT, 'img/de-map.png'))
}
// miniature artisti
const artDir = path.join(ASSET, 'artisti')
if (fs.existsSync(artDir)) {
  const dst = path.join(OUT, 'img/artisti'); fs.mkdirSync(dst, { recursive: true })
  for (const f of fs.readdirSync(artDir)) fs.copyFileSync(path.join(artDir, f), path.join(dst, f))
}

console.log(`OK: homepage + ${lista.length} articoli + ${cats.length} rubriche. Menu: ${NAV.map(c => c.name).join(', ')}`)
