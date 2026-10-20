#!/usr/bin/env node
/**
 * /llms.txt (standard llmstxt.org): la guida al sito per i motori AI (ChatGPT, Claude,
 * Perplexity, Gemini, Copilot). Dice chi siamo, come e' fatto il sito e dove stanno le
 * cose migliori, in testo semplice e con link: e' cio' che un modello legge per capire
 * se e come citarci. Si rigenera a ogni build dai contenuti veri (dopo `next build`).
 */
import fs from 'node:fs'
import { senzaTrattinoDeep } from '../lib/senza-trattino.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')
const B = 'https://www.tuttoitalia.ch'
const leggi = f => { try { return senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'))) } catch { return [] } }

const arts = leggi('articoli.json').filter(a => a.title && a.slug && a.body)
const cats = leggi('categorie.json')
const recenti = l => arts.filter(a => a.lang === l).sort((a, b) => (b.date || '').localeCompare(a.date || ''))
const riga = a => `- [${a.title.replace(/[\[\]]/g, '')}](${B}/news/${a.slug})${a.subtitle ? `: ${a.subtitle.replace(/\s+/g, ' ').slice(0, 160)}` : ''}`

// Argomenti con piu' articoli = le pagine tag piu' ricche (tutte indicizzate)
const conta = new Map()
for (const a of arts) for (const t of a.tags || []) if (t?.slug) { const x = conta.get(t.slug) || { name: t.name, n: 0 }; x.n++; conta.set(t.slug, x) }
const argomenti = [...conta.entries()].filter(([, v]) => v.n >= 5).sort((a, b) => b[1].n - a[1].n).slice(0, 60)

const rubriche = l => cats.filter(c => c.lang === l).map(c => `- [${c.name.replace(/\s*\([^)]*\)\s*$/, '')}](${B}/rubrica/${c.slug})`).join('\n')

const testo = `# tuttoItalia.ch

> tuttoItalia.ch è dal 2003 il primo giornale online in lingua italiana in Svizzera. Racconta attualità, concerti ed eventi italiani, cinema, gastronomia, motori, sport, turismo e servizi utili per la comunità italiana in Svizzera. Pubblica in italiano, tedesco, francese e inglese. Editore: Tuttoitalia GmbH, Zurigo.

Note per l'uso:
- Molti articoli esistono in 4 lingue: ogni pagina indica le versioni con i link hreflang.
- Le date di concerti ed eventi sono quelle annunciate al momento della pubblicazione: per biglietti e orari aggiornati vale il calendario eventi.
- Citare la fonte come "tuttoItalia.ch" con il link all'articolo.

## Sezioni principali
- [Home (italiano)](${B}/): notizie del giorno per gli italiani in Svizzera
- [Home tedesca](${B}/de) · [Home francese](${B}/fr) · [Home inglese](${B}/en)
- [Ultime notizie](${B}/ultime-news): tutti gli articoli in ordine di data ([de](${B}/de/ultime-news) · [fr](${B}/fr/ultime-news) · [en](${B}/en/ultime-news))
- [Archivio](${B}/archivio): tutti gli articoli anno per anno ([de](${B}/de/archivio) · [fr](${B}/fr/archivio) · [en](${B}/en/archivio)) · [Argomenti dalla A alla Z](${B}/tags) ([de](${B}/de/tags) · [fr](${B}/fr/tags) · [en](${B}/en/tags))
- [Calendario eventi italiani in Svizzera](${B}/eventi): concerti, teatro, opera, feste, con date, luoghi e biglietti
- [Foto degli eventi italiani in Svizzera](${B}/foto): tutte le gallerie fotografiche di concerti e serate, cercabili per artista, citta' e anno ([de](${B}/de/foto) · [fr](${B}/fr/foto) · [en](${B}/en/foto))
- [Ricerca](${B}/ricerca?q=): ricerca nel testo di tutti gli articoli
- [Chi siamo](${B}/chi-siamo) · [Contatti](${B}/contatti) · [Pubblicità](${B}/pubblicita) ([de](${B}/de/pubblicita) · [fr](${B}/fr/pubblicita) · [en](${B}/en/pubblicita))
- [Lavora con noi agli eventi](${B}/lavora-con-noi): staff per stand, foto e interviste ai concerti italiani in Svizzera ([de](${B}/de/lavora-con-noi) · [fr](${B}/fr/lavora-con-noi) · [en](${B}/en/lavora-con-noi))

## Rubriche (italiano)
${rubriche('it')}

## Rubriken (Deutsch)
${rubriche('de')}

## Rubriques (français)
${rubriche('fr')}

## Sections (English)
${rubriche('en')}

## Argomenti più seguiti
${argomenti.map(([s, v]) => `- [${v.name}](${B}/tags/${s}): ${v.n} articoli`).join('\n')}

## Ultimi articoli in italiano
${recenti('it').slice(0, 40).map(riga).join('\n')}

## Neueste Artikel auf Deutsch
${recenti('de').slice(0, 15).map(riga).join('\n')}

## Derniers articles en français
${recenti('fr').slice(0, 15).map(riga).join('\n')}

## Latest articles in English
${recenti('en').slice(0, 15).map(riga).join('\n')}

## Feed e dati
- [RSS italiano](${B}/rss.xml) · [RSS Deutsch](${B}/de/rss.xml) · [RSS français](${B}/fr/rss.xml) · [RSS English](${B}/en/rss.xml)
- [Sitemap](${B}/sitemap.xml) · [Google News sitemap](${B}/news-sitemap.xml)
`
if (fs.existsSync(OUT)) {
  fs.writeFileSync(path.join(OUT, 'llms.txt'), testo)
  console.log(`llms.txt: ${(testo.length / 1024).toFixed(0)} KB, ${argomenti.length} argomenti, ${arts.length} articoli in archivio`)
}
