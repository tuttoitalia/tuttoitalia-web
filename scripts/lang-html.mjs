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
 *   /rubrica/<slug>      → la lingua della rubrica (content/categorie.json)
 *   /tags/<slug>         → la lingua della pagina (dal titolo "Artikel über", "Articles sur"…)
 *   /lavoro/<slug>       → la lingua dell'offerta (content/lavoro.json)
 *   tutto il resto       → italiano
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')
const HL = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }
const leggi = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8')) } catch { return [] } }

const perArticolo = new Map(leggi('articoli.json').map(a => [a.slug, a.lang]))
const perRubrica = new Map(leggi('categorie.json').map(c => [c.slug, c.lang]))
const perOfferta = new Map(leggi('lavoro.json').map(o => [o.slug, o.lang]))

function lingua(rel, html) {
  const p = rel.replace(/\\/g, '/').replace(/(\/index)?\.html$/, '')
  const m = p.match(/^(de|fr|en)(\/|$)/)
  if (m) return m[1]
  let x
  if ((x = p.match(/^news\/(.+)$/))) return perArticolo.get(x[1]) || 'it'
  if ((x = p.match(/^rubrica\/(.+)$/))) return perRubrica.get(x[1]) || 'it'
  if ((x = p.match(/^lavoro\/(.+)$/))) return perOfferta.get(x[1]) || 'it'
  if (p.startsWith('tags/')) {
    if (/>\s*Artikel über/.test(html)) return 'de'
    if (/>\s*Articles sur/.test(html)) return 'fr'
    if (/>\s*Articles about/.test(html)) return 'en'
  }
  return 'it'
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
    const l = lingua(path.relative(OUT, f), html)
    conteggio[l] = (conteggio[l] || 0) + 1
    const nuovo = html.replace(/<html lang="[^"]*"/, `<html lang="${HL[l]}"`)
    if (nuovo !== html) { fs.writeFileSync(f, nuovo); cambiate++ }
  }
}
if (fs.existsSync(OUT)) giro(OUT)
console.log(`lang-html: ${viste} pagine, ${cambiate} aggiornate`, JSON.stringify(conteggio))
