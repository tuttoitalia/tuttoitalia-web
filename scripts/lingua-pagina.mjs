/**
 * Quale lingua ha una pagina esportata in out/, a partire dal suo percorso (usato da lang-html.mjs).
 * Funzione pura, senza accesso ai file: cosi' si prova con uno script senza lanciare la build.
 *
 *   de/… fr/… en/…                 → la lingua del prefisso
 *   news/<slug>                    → la lingua dell'articolo
 *   rubrica/<slug>                 → la lingua della rubrica
 *   rubrica/<slug>/pagina/<n>      → la lingua della rubrica: conta solo il PRIMO segmento (lo slug)
 *   lavoro/<slug>                  → italiano (de/fr/en/lavoro/<slug>: la lingua del prefisso)
 *   wettbewerbe/… concours/… contests/… → concorsi in de, fr, en
 *   tags/<slug>                    → la lingua della pagina (dal titolo "Artikel über", "Articles sur"…)
 *   tutto il resto                 → italiano
 */

// Lingua di ogni rubrica: la stessa tabella di CAT_LANG in lib/i18n.ts (che e' TypeScript e da qui
// non si importa; stessa copia in build-search-index.mjs). Serve perche' content/categorie.json ha
// molte lingue sbagliate (moteurs, aktuell, tourisme… risultano "it"): lib/content.ts le corregge
// con questa tabella. Senza la correzione le rubriche tedesche, francesi e inglesi uscivano con
// <html lang="it-CH">. Una rubrica nuova non ancora in tabella ricade su categorie.json.
export const CAT_LANG = {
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

/**
 * @param {string} rel   percorso del file dentro out/ (es. "rubrica/veranstaltungen/pagina/2.html")
 * @param {string} html  contenuto della pagina (serve solo per i tag)
 * @param {{ perArticolo: Map<string,string>, perRubrica: Map<string,string> }} mappe
 * @returns {'it'|'de'|'fr'|'en'}
 */
export function linguaPagina(rel, html, { perArticolo, perRubrica }) {
  const p = rel.replace(/\\/g, '/').replace(/(\/index)?\.html$/, '')
  const m = p.match(/^(de|fr|en)(\/|$)/)
  if (m) return m[1]
  // concorsi: il primo segmento dice la lingua (components/concorsi/lingua.ts, BASE_CONC)
  const conc = { wettbewerbe: 'de', concours: 'fr', contests: 'en' }[p.split('/')[0]]
  if (conc) return conc
  let x
  if ((x = p.match(/^news\/(.+)$/))) return perArticolo.get(x[1]) || 'it'
  // Solo il primo segmento e' lo slug: /pagina/<n> dopo la rubrica non cambia la lingua.
  if ((x = p.match(/^rubrica\/([^/]+)/))) return (Object.hasOwn(CAT_LANG, x[1]) && CAT_LANG[x[1]]) || perRubrica.get(x[1]) || 'it'
  // lavoro/<slug>: dal 21.10.2026 ogni offerta esiste nelle quattro lingue (scripts/traduci-lavoro.mjs),
  // la pagina senza prefisso e' quella italiana: ricade su 'it' qui sotto.
  if (p.startsWith('tags/')) {
    if (/>\s*Artikel über/.test(html)) return 'de'
    if (/>\s*Articles sur/.test(html)) return 'fr'
    if (/>\s*Articles about/.test(html)) return 'en'
  }
  return 'it'
}
