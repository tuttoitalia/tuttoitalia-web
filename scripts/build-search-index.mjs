// Genera public/search-index.json per la ricerca client-side.
// Oltre a titolo/categoria/data/lingua/immagine, include un TESTO CERCABILE (campo k)
// normalizzato (titolo + sottotitolo + tag + categoria + estratto del corpo, senza
// accenti): così la ricerca trova gli articoli per CONTENUTO e non solo per titolo
// (es. "caffè" trova l'intervista a Caffeonline, "salento" trova gli articoli sul Salento).
import fs from 'fs'
import { senzaTrattinoDeep } from '../lib/senza-trattino.mjs'
import path from 'path'

const root = path.join(process.cwd())
const arts = senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(root, 'content', 'articoli.json'), 'utf-8')))

// stessa mappa slug categoria → lingua di lib/content.ts (la lingua dell'export è inaffidabile)
const CAT_LANG = {
  attualita: 'it', cinema: 'it', eventi: 'it', gastronomia: 'it', imprese: 'it',
  motori: 'it', musica: 'it', sport: 'it', turismo: 'it', 'wellness-e-salute': 'it',
  aktuell: 'de', kino: 'de', veranstaltungen: 'de', 'gastronomie-german': 'de', unternehmen: 'de',
  motoren: 'de', musik: 'de', 'sport-german': 'de', tourismus: 'de', 'wellness-deutsch': 'de',
  'actualite-french': 'fr', 'cinema-french': 'fr', evenements: 'fr', 'gastronomie-french': 'fr', entreprises: 'fr',
  moteurs: 'fr', musique: 'fr', 'sport-french': 'fr', tourisme: 'fr', 'wellness-fr': 'fr',
  actuality: 'en', 'cinema-english': 'en', events: 'en', gastronomy: 'en', business: 'en',
  'car-motorcycle': 'en', music: 'en', 'sports-english': 'en', tourism: 'en', 'wellness-english': 'en',
  politica: 'it', politik: 'de', politique: 'fr', politics: 'en',
  'lettere-dei-lettori': 'it', leserbriefe: 'de', 'courrier-des-lecteurs': 'fr', 'readers-letters': 'en',
}

// Quanti caratteri di corpo indicizzare: l'introduzione copre di norma le parole
// chiave dell'articolo, e tiene l'indice di dimensioni ragionevoli.
const CORPO_MAX = 1500

// Testo normalizzato per la ricerca: niente HTML, minuscolo, SENZA accenti
// ("caffè" → "caffe"), solo lettere/numeri separati da spazi.
function testo(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const index = arts
  .filter(a => a.title && a.body)
  .map(a => {
    const tagTxt = Array.isArray(a.tags) ? a.tags.map(t => (t && t.name) || t || '').join(' ') : ''
    const corpo = testo(a.body).slice(0, CORPO_MAX)
    const k = (testo([a.title, a.subtitle, tagTxt, a.category_name].join(' ')) + ' ' + corpo).trim()
    return {
      s: a.slug,
      t: a.title,
      c: a.category_name ? a.category_name.replace(/\s*\(.*\)$/, '') : '',
      r: a.category_slug || '', // rubrica: l'etichetta di Continua con la lettura porta li'
      d: a.date || '',
      l: (a.category_slug && CAT_LANG[a.category_slug]) || a.lang,
      i: a.thumb || a.image || '',
      // larghezza reale della foto se e' piccola (sotto 640 px): "Continua con la lettura"
      // non la ingrandisce oltre la sua misura, meglio piccola e nitida che grande e sgranata
      ...((() => { const f = a.thumb ? a.focus_thumb : a.focus_image; return f && f.w > 0 && f.w < 640 ? { w: f.w } : {} })()),
      k,
    }
  })

fs.writeFileSync(path.join(root, 'public', 'search-index.json'), JSON.stringify(index))
console.log(`search-index.json: ${index.length} voci (con testo cercabile nel corpo)`)

// Elenco leggero per "Continua con la lettura" sotto gli articoli: una per lingua, senza il
// testo del corpo (il campo k pesa quasi tutto l'indice: 1,4 MB scaricati da OGNI articolo
// rallentavano molto i telefoni). Le 400 piu' recenti bastano: si mostrano 24 alla volta.
for (const l of ['it', 'de', 'fr', 'en']) {
  const lista = index.filter(v => v.l === l).sort((a, b) => (b.d || '').localeCompare(a.d || '')).slice(0, 400)
    .map(({ k, ...v }) => v)
  fs.writeFileSync(path.join(root, 'public', `continua-${l}.json`), JSON.stringify(lista))
}
console.log('continua-<lingua>.json: elenco leggero per Continua con la lettura')
