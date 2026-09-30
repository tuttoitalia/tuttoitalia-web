// build-de.mjs — genera la homepage statica di tuttoitalia.de (edizione estero)
// dai contenuti reali (content/articoli.json), nel design "magazine" approvato.
// Filtra gli articoli che interessano gli italiani FUORI dalla Svizzera:
// esclude quelli legati a una zona svizzera, alle rubriche solo-CH e quelli che
// citano città svizzere o la Svizzera nel titolo. Output: de-build/index.html.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dir = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dir, '..')
const OUT = path.join(ROOT, 'de-build')
fs.mkdirSync(OUT, { recursive: true })

const art = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/articoli.json'), 'utf8'))

const CAT_SOLO_CH = /politic|votazion|abstimmung|elezion|cronaca/i
const CH = /\b(svizzer|schweiz|suisse|zurigo|z[uü]rich|basilea|basel|berna|bern|ginevra|gen[eè]ve|losanna|lausanne|lugano|bellinzona|locarno|lucerna|luzern|winterthur|san gallo|st\.? ?gallen|coira|chur|sciaffusa|argovia|hallenstadion|kaserne|kasernenareal|ticino|romandia|montreux|kkl|sciaffusa)\b/i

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
const img = a => a.thumb || a.image || ''
const url = a => `https://www.tuttoitalia.ch/news/${a.slug}`
const cat = a => (a.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim()

const lista = art
  .filter(a => a.lang === 'it' && a.title && a.body && img(a) && interessaEstero(a))
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''))

if (lista.length < 9) { console.error('Troppi pochi articoli idonei:', lista.length); process.exit(1) }

const card = (a, kls = '') => `
      <a class="card ${kls}" href="${esc(url(a))}" target="_blank" rel="noopener">
        <div class="thumb"><img src="${esc(img(a))}" alt="" loading="lazy"></div>
        <div class="k">${esc(cat(a))}</div>
        <h3>${esc(a.title)}</h3>
        <div class="by">di ${esc(autore(a))}</div>
      </a>`

const hero = lista[0]
const pp = lista.slice(1, 3)
const ev = lista.slice(3, 6)
const st = lista.slice(6, 9)
const promoBg = lista[9] ? img(lista[9]) : img(ev[0])

const CSS = `
  :root{--paper:#fff;--ink:#151515;--soft:#454545;--muted:#8c8c8c;--line:#e6e4e0;--green:#12833f;--green-d:#0e6c34;--red:#c4211a;--black:#111;--yellow:#ffdf4a;--sky:#bfe6ea;--serif:"Fraunces",Georgia,serif;--sans:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
  *{box-sizing:border-box}html,body{margin:0;padding:0}
  body{font-family:var(--sans);color:var(--ink);background:var(--paper);line-height:1.55;-webkit-font-smoothing:antialiased;overflow-x:hidden}
  a{color:inherit;text-decoration:none}img{max-width:100%;display:block}
  .wrap{max-width:1200px;margin:0 auto;padding:0 24px}
  .util{display:flex;align-items:center;justify-content:space-between;padding:20px 0 14px;gap:16px}
  .brand{display:flex;align-items:center;gap:16px}.burger{display:flex;flex-direction:column;gap:4px;cursor:pointer}.burger span{width:24px;height:2px;background:var(--ink)}.brand img{height:36px}
  .u-right{display:flex;align-items:center;gap:18px}
  .nlbtn{font-size:12px;font-weight:700;letter-spacing:.04em;background:var(--ink);color:#fff;padding:11px 17px;border-radius:22px;white-space:nowrap}.nlbtn:hover{background:#000}
  .soc{display:flex;align-items:center;gap:14px;color:#333}.soc svg{width:18px;height:18px}
  .mainnav{border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
  .mainnav ul{list-style:none;margin:0;padding:0;display:flex;justify-content:flex-end;flex-wrap:wrap}
  .mainnav a{font-size:14px;font-weight:700;letter-spacing:.02em;padding:15px 15px;display:inline-block;text-transform:uppercase}
  .mainnav a.on{background:var(--green);color:#fff}.mainnav a:hover:not(.on){color:var(--green)}
  @media(max-width:820px){.soc,.mainnav ul{display:none}.mainnav{border:0}}
  .sticky{position:fixed;top:0;left:0;right:0;z-index:60;background:#0d0d0d;color:#fff;transform:translateY(-100%);transition:transform .25s ease}
  .sticky.show{transform:none}.sticky .in{display:flex;align-items:center;gap:22px;padding:12px 24px;max-width:1200px;margin:0 auto}
  .sticky ul{list-style:none;margin:0;padding:0;display:flex;gap:16px;flex:1}.sticky a{font-size:13px;font-weight:700;text-transform:uppercase;color:#fff}.sticky a:hover{color:#7fe0a2}
  @media(max-width:820px){.sticky ul{display:none}}
  .hero{position:relative;margin-top:20px}.hero .ph{position:relative;border-radius:2px;overflow:hidden;background:#000;aspect-ratio:16/8;}
  .hero .ph img{width:100%;height:100%;object-fit:cover}
  .hero .arw{position:absolute;top:50%;transform:translateY(-50%);width:56px;height:56px;border:1px solid rgba(255,255,255,.7);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff}.hero .arw.l{left:20px}.hero .arw.r{right:20px}
  .hero .dots{position:absolute;bottom:16px;left:0;right:0;display:flex;gap:7px;justify-content:center}.hero .dots i{width:20px;height:3px;background:rgba(255,255,255,.55);border-radius:2px}.hero .dots i.on{background:#fff}
  .hcap{text-align:center;padding:22px 0 6px}.hcap .k{font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--green);margin-bottom:12px}
  .hcap h1{font-family:var(--serif);font-weight:900;font-size:clamp(28px,4.4vw,44px);line-height:1.08;margin:0 auto 12px;max-width:24ch}.hcap .by{font-size:13px;color:var(--muted)}
  .circle{display:flex;justify-content:center;margin:52px 0 40px}.circle span{width:150px;height:150px;border-radius:50%;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:17px;line-height:1.2;padding:10px}.circle .dark{background:#111;color:#fff}.circle .green{background:var(--green);color:#fff}
  .grid{display:grid;gap:34px 30px}.g3{grid-template-columns:repeat(3,1fr)}.g2p{grid-template-columns:1fr 1fr 300px}
  @media(max-width:900px){.g3,.g2p{grid-template-columns:1fr}}
  .card{text-align:center;display:block}.card .thumb{overflow:hidden;border-radius:2px;background:#eee;aspect-ratio:16/10.4}.card .thumb img{width:100%;height:100%;object-fit:cover;transition:.3s}.card:hover .thumb img{transform:scale(1.04)}
  .card .k{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--green);margin:16px 0 8px}
  .card h3{font-family:var(--serif);font-weight:700;font-size:clamp(20px,2.4vw,25px);line-height:1.14;margin:0 0 10px;color:var(--ink)}.card .by{font-size:13px;color:var(--muted)}
  .promo{background:#0f0f0f;color:#fff;border-radius:4px;overflow:hidden;display:flex;flex-direction:column}
  .promo .pimg{aspect-ratio:1/1;background-position:center;background-size:cover}.promo .pin{padding:20px;text-align:center}
  .promo h4{font-family:var(--serif);font-weight:700;font-size:23px;margin:0 0 8px;line-height:1.15}.promo h4 b{color:#3bd177}.promo p{font-size:13.5px;color:#c9c4bc;margin:0 0 14px}
  .promo a{display:block;background:var(--green);color:#fff;font-weight:700;font-size:14px;padding:12px;border-radius:3px}.promo a:hover{background:var(--green-d)}
  .band{padding:44px 0 52px;margin:56px 0}.band.ev{background:var(--yellow)}.band .bt{font-family:var(--serif);font-weight:900;font-size:clamp(28px,4vw,40px);text-align:center;margin:0 0 36px}
  footer{background:#0d0d0d;color:#cfcabf;margin-top:60px}
  .fgrid{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:34px;padding:48px 0 30px}
  @media(max-width:900px){.fgrid{grid-template-columns:1fr 1fr}}@media(max-width:560px){.fgrid{grid-template-columns:1fr}}
  .fbrand img{height:30px;margin-bottom:14px;filter:brightness(0) invert(1)}.fbrand p{font-size:13px;line-height:1.7;color:#a49e93;max-width:340px}
  .fbrand .fnl{display:inline-block;margin-top:16px;background:var(--green);color:#fff;font-weight:700;font-size:12px;letter-spacing:.04em;text-transform:uppercase;padding:11px 18px;border-radius:3px}
  .fsoc{display:flex;gap:16px;margin-top:18px;color:#cfcabf}.fsoc svg{width:18px;height:18px}
  .fcol h5{font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--green);margin:0 0 14px}.fcol a{display:block;font-size:14px;color:#c7c1b6;padding:5px 0}.fcol a:hover{color:#fff}
  .legal{border-top:1px solid rgba(255,255,255,.12);padding:20px 0 40px;font-size:12px;color:#8a857b;line-height:1.8}.legal a{color:#a49e93}.legal .sep{margin:0 7px;color:#4a463e}`

const IG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg>`
const FB = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.3-1.5 1.6-1.5h1.6V4.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.3H7.8V14h2.6v8h3.1Z"/></svg>`
const XI = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 3h3l-6.6 7.5L21.8 21h-6.1l-4.3-5.6L6.3 21H3.3l7.1-8.1L2.6 3h6.2l3.9 5.2L17.5 3Zm-1.1 16h1.7L7.7 4.8H5.9L16.4 19Z"/></svg>`
const S = 'https://www.tuttoitalia.ch'
const ML = 'mailto:administration@tuttoitalia.ch?subject=tuttoItalia.de'

const html = `<!doctype html>
<html lang="it"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>tuttoItalia.de — Il portale degli italiani in Germania</title>
<meta name="description" content="Il portale per gli italiani in Germania: eventi italiani, viaggi in Italia e turismo delle radici, servizi e comunità.">
<link rel="canonical" href="https://tuttoitalia.de/">
<meta property="og:type" content="website"><meta property="og:title" content="tuttoItalia.de — Il portale degli italiani in Germania">
<meta property="og:image" content="${esc(img(hero))}"><meta property="og:url" content="https://tuttoitalia.de/"><meta property="og:locale" content="it_IT">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,900&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>
<div class="sticky" id="sticky"><div class="in">
  <span style="font-family:var(--serif);font-weight:700;font-size:20px;color:#fff">tuttoItalia<span style="color:var(--red)">.de</span></span>
  <ul><li><a href="#">Eventi</a></li><li><a href="#">Viaggi</a></li><li><a href="#">Attualità</a></li><li><a href="#">Servizi</a></li><li><a href="#">Comunità</a></li></ul>
</div></div>
<div class="wrap"><div class="util">
  <div class="brand"><span class="burger" aria-hidden="true"><span></span><span></span><span></span></span><img src="logo.png" alt="tuttoItalia.de"></div>
  <div class="u-right">
    <a class="nlbtn" href="${ML}%20-%20newsletter">Iscriviti alla newsletter</a>
    <span class="soc"><a href="${S}" target="_blank" rel="noopener" aria-label="Facebook">${FB}</a><a href="${S}" target="_blank" rel="noopener" aria-label="Instagram">${IG}</a><a href="${S}" target="_blank" rel="noopener" aria-label="X">${XI}</a></span>
  </div>
</div></div>
<nav class="mainnav"><div class="wrap"><ul>
  <li><a class="on" href="#">Eventi</a></li><li><a href="#">Viaggi e radici</a></li><li><a href="#">Attualità</a></li><li><a href="#">Servizi</a></li><li><a href="#">Comunità</a></li>
</ul></div></nav>
<div class="wrap">
  <section class="hero">
    <a class="ph" href="${esc(url(hero))}" target="_blank" rel="noopener"><img src="${esc(img(hero))}" alt=""></a>
    <span class="arw l" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 6l-6 6 6 6"/></svg></span>
    <span class="arw r" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 6l6 6-6 6"/></svg></span>
    <span class="dots"><i class="on"></i><i></i><i></i><i></i></span>
    <div class="hcap"><div class="k">${esc(cat(hero))}</div><h1>${esc(hero.title)}</h1><div class="by">di ${esc(autore(hero))}</div></div>
  </section>
  <div class="circle"><span class="dark">In primo<br>piano</span></div>
  <section class="grid g2p">
    ${card(pp[0])}
    ${card(pp[1])}
    <aside class="promo">
      <div class="pimg" style="background-image:url('${esc(promoBg)}')"></div>
      <div class="pin"><h4>Tutti gli <b>eventi</b> della settimana</h4><p>Concerti, film e feste italiane in Germania, nella tua casella.</p><a href="${ML}%20-%20avvisami">Iscriviti alla newsletter</a></div>
    </aside>
  </section>
</div>
<div class="band ev"><div class="wrap"><h2 class="bt">In evidenza</h2><div class="grid g3">${ev.map(a => card(a)).join('')}</div></div></div>
<div class="wrap">
  <div class="circle"><span class="green">Storie e<br>radici</span></div>
  <section class="grid g3">${st.map(a => card(a)).join('')}</section>
</div>
<footer><div class="wrap">
  <div class="fgrid">
    <div class="fbrand"><img src="logo.png" alt="tuttoItalia.de"><p>Il portale degli italiani in Germania: eventi, viaggi e servizi per la più grande comunità italiana all'estero. Un progetto di Tuttoitalia GmbH.</p>
      <a class="fnl" href="${ML}%20-%20newsletter">Iscriviti alla newsletter</a>
      <div class="fsoc"><a href="${S}" target="_blank" rel="noopener" aria-label="Facebook">${FB}</a><a href="${S}" target="_blank" rel="noopener" aria-label="Instagram">${IG}</a><a href="${S}" target="_blank" rel="noopener" aria-label="X">${XI}</a></div>
    </div>
    <div class="fcol"><h5>Eventi</h5><a href="#">Concerti</a><a href="#">Cinema</a><a href="#">Festival</a><a href="#">Feste e sagre</a></div>
    <div class="fcol"><h5>Viaggi e radici</h5><a href="#">Viaggi in Italia</a><a href="#">Borghi</a><a href="#">Itinerari</a><a href="#">Turismo delle radici</a></div>
    <div class="fcol"><h5>Servizi</h5><a href="#">Consolati</a><a href="#">AIRE</a><a href="#">Voto all'estero</a><a href="#">Comunità</a></div>
  </div>
  <div class="legal">© ${new Date().getFullYear()} Tuttoitalia GmbH · Media &amp; Marketing · Hermetschloostrasse 77 · 8048 Zürich <span class="sep">·</span> <a href="${S}" target="_blank" rel="noopener">tuttoitalia.ch</a><br>Contatti <span class="sep">·</span> Impressum <span class="sep">·</span> Privacy</div>
</div></footer>
<script>var st=document.getElementById('sticky');addEventListener('scroll',function(){scrollY>460?st.classList.add('show'):st.classList.remove('show')},{passive:true});</script>
</body></html>`

fs.writeFileSync(path.join(OUT, 'index.html'), html)
console.log(`OK: ${lista.length} articoli idonei. Homepage generata in de-build/index.html`)
console.log('In pagina:', [hero, ...pp, ...ev, ...st].map(a => a.title.slice(0, 42)).join(' | '))
