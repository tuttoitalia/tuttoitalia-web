// Impacchetta il sottosito EVENTI per il sottodominio eventi.tuttoitalia.ch.
// Deploy NATIVO alla rotta Next: URL = eventi.tuttoitalia.ch/eventi/<slug>/
// (file, link e canonical coincidono → il routing client di Next funziona sempre).
// La radice / reindirizza a /eventi/. Prende da out/ (dopo `next build`) e produce dist-eventi/.
// Uso: node scripts/package-eventi.mjs
import fs from 'fs'
import { senzaTrattinoDeep } from '../lib/senza-trattino.mjs'
import path from 'path'

const ROOT = process.cwd()
const OUT = path.join(ROOT, 'out')
const DIST = path.join(ROOT, 'dist-eventi')
const BASE = 'https://eventi.tuttoitalia.ch'
const WWW = 'https://www.tuttoitalia.ch'

if (!fs.existsSync(path.join(OUT, 'eventi'))) {
  console.error('[package-eventi] Manca out/eventi. Lancia prima `npm run build`.')
  process.exit(1)
}

// 1) deploy dir pulita
fs.rmSync(DIST, { recursive: true, force: true })
fs.mkdirSync(DIST, { recursive: true })

// 2) le pagine evento restano sotto /eventi/ (rotta nativa)
fs.cpSync(path.join(OUT, 'eventi'), path.join(DIST, 'eventi'), { recursive: true })

// 3) asset condivisi (referenziati in assoluto) + statici di root utili (non index/sitemap/robots)
for (const dir of ['_next', 'og', 'fonts', 'flags']) {
  const src = path.join(OUT, dir)
  if (fs.existsSync(src)) fs.cpSync(src, path.join(DIST, dir), { recursive: true })
}
// Dalla radice dell'export si prendono gli ASSET (logo, immagini, json...),
// non le pagine del sito principale.
// Prima si copiava tutto tranne index/sitemap/robots, e cosi' finivano sul
// sottodominio anche chi-siamo.html, contatti.html, ultime-news.html, de.html,
// en.html, fr.html, chiedi.html, ricerca.html, pubblicita.html, concorsi.html:
// dodici pagine del sito principale servite da eventi.tuttoitalia.ch, dove non
// c'entrano niente. Restano solo quelle che appartengono al sottosito.
const PAGINE_AMMESSE = new Set(['eventi.html', 'eventi.txt', '404.html', '_not-found.html'])
const eUnaPagina = (nome) => nome.endsWith('.html') || nome.endsWith('.txt')
for (const f of fs.readdirSync(OUT, { withFileTypes: true })) {
  if (!f.isFile()) continue
  if (['index.html', 'sitemap.xml', 'robots.txt'].includes(f.name)) continue
  if (eUnaPagina(f.name) && !PAGINE_AMMESSE.has(f.name)) continue
  fs.copyFileSync(path.join(OUT, f.name), path.join(DIST, f.name))
}

// 4) riscrive SOLO i link al sito principale (menu, footer) in assoluto su www.
//    Restano locali: home "/", pagine evento "/eventi/…", asset "/_next/…" e "/og/…".
function rewriteHtml(html) {
  // link al sito principale -> assoluti su www (restano locali home, /eventi/, /_next/, /og/)
  // NB: "Chiedi all'AI" è nascosto sul sottosito lato componente (Header), non qui.
  // Solo i tag <a>: gli <img>/<link> del sottosito (loghi, bandiere, font) stanno in dist-eventi
  // e le loro copie sono locali. Riscrivere anche i <link rel="preload"> li mandava su www: il
  // browser li scaricava due volte (una da www, una dal sottodominio) e li segnalava come
  // "preloaded but not used" (22 bandiere su una scheda con 33 date, piu' i font con errore CORS).
  return html.replace(/<a\b[^>]*>/g, tag => tag.replace(/href="\/([^"#?]*)"/, (m, p) => {
    // href="/" e' la home del SITO, non del sottodominio: va su www. Questo
    // sistema l'HTML servito prima dell'idratazione (crawler, JS spento); dopo
    // ci pensa <LinkCasa> nel Header, perche' React qui rigenererebbe l'href.
    if (p === '') return `href="${WWW}/"`
    if (p === 'eventi' || p.startsWith('eventi/') || p.startsWith('_next/') || p.startsWith('og/')) return m
    return `href="${WWW}/${p}"`
  }))
}
let rewritten = 0
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) { if (e.name !== '_next') walk(p); continue }
    if (!e.name.endsWith('.html')) continue
    const before = fs.readFileSync(p, 'utf-8')
    const after = rewriteHtml(before)
    if (after !== before) { fs.writeFileSync(p, after, 'utf-8'); rewritten++ }
  }
}
walk(DIST)

// 4b) URL canonici con slash finale -> index.html (Apache li serve via DirectoryIndex).
//     Necessario: l'export e' "flat" (eventi/<slug>.html, trailingSlash:false), ma
//     canonical/OG/sitemap usano /eventi/<slug>/. Senza index.html nelle directory
//     omonime (che Next crea per i payload RSC) Apache risponde 403 (Options -Indexes).
let indicizzati = 0
const eventiDir = path.join(DIST, 'eventi')
// lista: /eventi/ -> eventi/index.html (copia della pagina lista eventi.html)
const listaSrc = path.join(DIST, 'eventi.html')
if (fs.existsSync(listaSrc)) {
  fs.copyFileSync(listaSrc, path.join(eventiDir, 'index.html'))
  indicizzati++
}
// eventi + hub: ogni <pagina>.html sotto /eventi/ diventa anche <pagina>/index.html.
// Ricorsivo perche' gli hub stanno in sottocartelle (/eventi/citta/zurigo/).
function slashIndex(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { slashIndex(path.join(dir, e.name)); continue }
    if (!e.isFile() || !e.name.endsWith('.html') || e.name === 'index.html' || e.name === '404.html') continue
    const slug = e.name.replace(/\.html$/, '')
    const sub = path.join(dir, slug)
    fs.mkdirSync(sub, { recursive: true }) // la dir RSC di solito esiste gia'
    fs.copyFileSync(path.join(dir, e.name), path.join(sub, 'index.html'))
    indicizzati++
  }
}
slashIndex(eventiDir)

// 5) sitemap.xml + robots.txt + llms.txt del sottodominio (URL native /eventi/<slug>/)
const eventi = senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'eventi.json'), 'utf-8')))
const FILE_ARCH = path.join(ROOT, 'content', 'eventi-archivio.json')
const archivio = fs.existsSync(FILE_ARCH) ? senzaTrattinoDeep(JSON.parse(fs.readFileSync(FILE_ARCH, 'utf-8'))) : []
const today = new Date().toISOString().slice(0, 10)
// Hub per citta'/categoria/paese: in sitemap solo quelli che oggi hanno almeno
// un evento (gli altri sono in noindex, elencarli sarebbe un segnale
// contraddittorio). Stesso registro che legge lib/eventi-hub.ts.
const REG = path.join(ROOT, 'content', 'hub-eventi.json')
const hubs = fs.existsSync(REG) ? senzaTrattinoDeep(JSON.parse(fs.readFileSync(REG, 'utf-8'))) : []
const CAMPO = { citta: 'city', categoria: 'category', paese: 'country' }
const slugify = (s) => (s || '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[‘’'`´]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .replace(/-{2,}/g, '-')
const eventiHub = (h) => eventi.filter(e => slugify(e[CAMPO[h.tipo]]) === h.slug)
const hubPieni = hubs.filter(h => eventiHub(h).length > 0)

const smUrls = [
  { loc: `${BASE}/eventi/`, prio: '1.0', freq: 'daily' },
  { loc: `${BASE}/mediapartner/`, prio: '0.9', freq: 'daily' },
  ...hubPieni.map(h => ({ loc: `${BASE}/eventi/${h.tipo}/${h.slug}/`, prio: '0.9', freq: 'daily' })),
  ...eventi.map(e => ({ loc: `${BASE}/eventi/${e.slug}/`, prio: '0.8', freq: 'weekly' })),
  // Archivio: le schede restano nel sitemap anche da passate. Priorita' e
  // frequenza piu' basse (il contenuto non cambia piu'), ma la pagina c'e' e va
  // dichiarata: sono le uniche pagine leggibili da un motore per quegli eventi.
  ...(archivio.length ? [{ loc: `${BASE}/eventi/archivio/`, prio: '0.7', freq: 'weekly' }] : []),
  // le schede brevi sono noindex: fuori dal sitemap (segnali coerenti)
  ...archivio.filter(e => !e.breve).map(e => ({ loc: `${BASE}/eventi/${e.slug}/`, prio: '0.5', freq: 'yearly' })),
]
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
  + smUrls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.prio}</priority></url>`).join('\n')
  + `\n</urlset>\n`
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap, 'utf-8')
fs.writeFileSync(path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`, 'utf-8')

// GEO: llms.txt: mappa leggibile dagli assistenti AI (ChatGPT/Perplexity/AI Overviews)
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
const dataIt = (d) => { if (!d) return ''; const [y, m, g] = d.split('-'); return `${Number(g) === 1 ? '1°' : Number(g)} ${MESI[Number(m) - 1]} ${y}` }
const strip = (h) => (h || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160)
const llms = `# TuttoItalia: Eventi italiani in Svizzera\n\n`
  + `> Calendario degli eventi italiani in Svizzera e dintorni: concerti, opera, teatro, festival e feste della comunità italiana. Ogni evento ha una pagina con data, luogo, biglietti e dati strutturati.\n\n`
  + `Fonte: ${BASE}/eventi/, parte di TuttoItalia.ch (https://www.tuttoitalia.ch), media italiana in Svizzera.\n\n`
  + `Media Partner Wall (tutti gli eventi di cui TuttoItalia è, è stato e sarà media partner, dal 2008 a oggi): ${BASE}/mediapartner/\n\n`
  + (hubPieni.length
    ? `## Indici per città, categoria e paese\n`
      + hubPieni.map(h => `- [${h.nome} (${h.tipo})](${BASE}/eventi/${h.tipo}/${h.slug}/): ${eventiHub(h).length} eventi in programma`).join('\n')
      + '\n\n'
    : '')
  + `## Eventi in programma (${eventi.length})\n`
  + eventi.map(e => {
    const luogo = [e.city, e.country].filter(Boolean).join(', ')
    const d = strip(e.description)
    return `- [${e.title}, ${luogo}, ${dataIt(e.date)}](${BASE}/eventi/${e.slug}/)${d ? ': ' + d : ''}`
  }).join('\n') + '\n'
// Gli eventi gia' svolti in coda: per un assistente AI "a che ora ha suonato
// Jovanotti a Vaduz" e' una domanda come le altre, e la risposta sta qui.
const llmsArchivio = archivio.length
  ? `
## Eventi gia' svolti (${archivio.length})
Indice: ${BASE}/eventi/archivio/
`
    + archivio.map(e => {
      const luogo = [e.city, e.country].filter(Boolean).join(', ')
      const d = strip(e.description)
      return `- [${e.title}, ${luogo}, ${dataIt(e.date)}](${BASE}/eventi/${e.slug}/)${d ? ': ' + d : ''}`
    }).join('\n') + '\n'
  : ''
fs.writeFileSync(path.join(DIST, 'llms.txt'), llms + llmsArchivio, 'utf-8')

// 6) .htaccess: la home del sottodominio è la lista eventi (/ → /eventi/)
//
// ErrorDocument punta a /404.html: il file sta nella radice di dist-eventi, non dentro
// eventi/, e con il percorso sbagliato chi arrivava su una scheda cancellata vedeva la
// pagina grigia di Apache invece della nostra.
//
// Le due regole sull'estensione servono a non avere la stessa pagina a tre indirizzi:
// /eventi/<slug>/ (quello buono, è anche il canonical), /eventi/<slug>.html e
// /eventi/<slug>/index.html rispondevano tutti 200. Il confronto è su THE_REQUEST,
// cioè sulla riga di richiesta arrivata dal browser: sull'URI scatterebbe anche sulla
// riscrittura interna di DirectoryIndex e si entrerebbe in ciclo. 404.html e
// _not-found.html restano raggiungibili com'è: li serve ErrorDocument.
fs.writeFileSync(path.join(DIST, '.htaccess'), [
  'Options -Indexes',
  'DirectoryIndex index.html',
  'ErrorDocument 404 /404.html',
  'RewriteEngine On',
  'RewriteRule ^$ /eventi/ [R=301,L]',
  'RewriteRule ^(404|_not-found)\\.html$ - [L]',
  'RewriteCond %{THE_REQUEST} \\s/+(.*/)?index\\.html[\\s?] [NC]',
  'RewriteRule ^ /%1 [L,R=301]',
  'RewriteCond %{THE_REQUEST} \\s/+([^?\\s]*)\\.html[\\s?] [NC]',
  'RewriteRule ^ /%1/ [L,R=301]',
  '',
].join('\n'), 'utf-8')

console.log(`[package-eventi] dist-eventi/ pronto (NATIVO /eventi/): ${eventi.length} pagine + ${archivio.length} archivio + ${hubPieni.length} hub, ${rewritten} file con link-menu→www, ${indicizzati} index.html (URL con slash→200), sitemap(${smUrls.length}) + robots + .htaccess`)
process.exit(0)
