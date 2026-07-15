// Genera public/search-index.json per la ricerca client-side (titolo, categoria, data, lingua).
import fs from 'fs'
import path from 'path'

const root = path.join(process.cwd())
const arts = JSON.parse(fs.readFileSync(path.join(root, 'content', 'articoli.json'), 'utf-8'))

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
}

const index = arts
  .filter(a => a.title && a.body)
  .map(a => ({
    s: a.slug,
    t: a.title,
    c: a.category_name ? a.category_name.replace(/\s*\(.*\)$/, '') : '',
    d: a.date || '',
    l: (a.category_slug && CAT_LANG[a.category_slug]) || a.lang,
    i: a.thumb || a.image || '',
  }))

fs.writeFileSync(path.join(root, 'public', 'search-index.json'), JSON.stringify(index))
console.log(`search-index.json: ${index.length} voci`)
