#!/usr/bin/env node
/**
 * Lingua vera di ogni pagina nell'attributo <html lang>, dopo `next build`.
 *
 * Il sito ha un solo layout radice (export statico): tutte le pagine uscivano con
 * lang="it", anche gli articoli in tedesco, francese e inglese e le home /de /fr /en.
 * Google, i lettori di schermo e i motori AI leggevano la lingua sbagliata.
 * Qui si riscrive l'attributo file per file:
 *   /de/… /fr/… /en/…   → la lingua del prefisso
 *   /news/<slug>         → la lingua dell'articolo (content/articoli.json)
 *   /rubrica/<slug>      → la lingua della rubrica (tabella in lingua-pagina.mjs, poi content/categorie.json)
 *   /rubrica/<slug>/pagina/<n> → come la rubrica: conta solo il primo segmento dopo /rubrica/
 *   /tags/<slug>         → la lingua della pagina (dal titolo "Artikel über", "Articles sur"…)
 *   /lavoro/<slug>       → italiano (/de/lavoro/<slug> ecc.: la lingua del prefisso)
 *   tutto il resto       → italiano
 * La regola vera sta in lingua-pagina.mjs (funzione pura, provabile senza costruire il sito).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { linguaPagina } from './lingua-pagina.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')
const HL = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }
const leggi = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8')) } catch { return [] } }

const mappe = {
  perArticolo: new Map(leggi('articoli.json').map(a => [a.slug, a.lang])),
  perRubrica: new Map(leggi('categorie.json').map(c => [c.slug, c.lang])),
}

// Meta tag uguali su tutte le pagine (controllo SEO/GEO/AEO del 28.10.2026): molte pagine definivano
// openGraph senza og:url, og:site_name o og:locale (Next sostituisce l'oggetto intero, non lo unisce)
// e il robots di base non chiedeva l'anteprima grande delle foto (Discover, risposte AI con immagini).
//   og:url        = il canonical della pagina, se manca
//   og:site_name  = «tuttoItalia.ch» ovunque (c'erano anche «TuttoItalia» e niente)
//   og:locale     = la lingua vera della pagina (le pagine /en uscivano con it_CH)
//   robots        = index, follow con max-image-preview:large, max-snippet:-1, max-video-preview:-1
//                   (le pagine noindex restano noindex, senza aggiunte)
const OG_LOCALE = { it: 'it_CH', de: 'de_CH', fr: 'fr_CH', en: 'en_GB' }
const SITO = 'tuttoItalia.ch'
const ANTEPRIME = 'max-image-preview:large, max-snippet:-1, max-video-preview:-1'
export function sistemaMeta(html, l) {
  const head = html.indexOf('</head>')
  if (head < 0) return html
  let testa = html.slice(0, head)
  const aggiungi = []
  const can = testa.match(/<link rel="canonical" href="([^"]+)"/)
  if (can && !/property="og:url"/.test(testa)) aggiungi.push(`<meta property="og:url" content="${can[1]}"/>`)
  if (/property="og:site_name"/.test(testa)) testa = testa.replace(/(property="og:site_name" content=")[^"]*"/, `$1${SITO}"`)
  else if (/property="og:/.test(testa)) aggiungi.push(`<meta property="og:site_name" content="${SITO}"/>`)
  if (/property="og:locale"/.test(testa)) testa = testa.replace(/(property="og:locale" content=")[^"]*"/, `$1${OG_LOCALE[l]}"`)
  else if (/property="og:/.test(testa)) aggiungi.push(`<meta property="og:locale" content="${OG_LOCALE[l]}"/>`)
  const rob = testa.match(/<meta name="robots" content="([^"]*)"\/?>/)
  if (rob) {
    if (!/noindex/.test(rob[1]) && !/max-image-preview/.test(rob[1])) {
      const pulito = rob[1].split(',').map(x => x.trim()).filter(x => x && !/^max-(snippet|video-preview)/.test(x)).join(', ')
      testa = testa.replace(rob[0], `<meta name="robots" content="${pulito}, ${ANTEPRIME}"/>`)
    }
  } else aggiungi.push(`<meta name="robots" content="index, follow, ${ANTEPRIME}"/>`)
  return testa + aggiungi.join('') + html.slice(head)
}

let cambiate = 0, viste = 0
const conteggio = {}
function giro(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name)
    if (e.isDirectory()) { if (e.name !== '_next') giro(f); continue }
    if (!e.name.endsWith('.html')) continue
    viste++
    const html = fs.readFileSync(f, 'utf8')
    const l = linguaPagina(path.relative(OUT, f), html, mappe)
    conteggio[l] = (conteggio[l] || 0) + 1
    const nuovo = sistemaMeta(html.replace(/<html lang="[^"]*"/, `<html lang="${HL[l]}"`), l)
    if (nuovo !== html) { fs.writeFileSync(f, nuovo); cambiate++ }
  }
}
if (fs.existsSync(OUT) && process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) giro(OUT)
console.log(`lang-html: ${viste} pagine, ${cambiate} aggiornate`, JSON.stringify(conteggio))
