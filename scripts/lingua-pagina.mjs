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
 *   tags/<slug>                    → la lingua della pagina: inLanguage del CollectionPage nel JSON-LD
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
 * Lingua che la pagina tag dichiara nei suoi dati strutturati: app/tags/[slug]/page.tsx scrive nel
 * CollectionPage inLanguage it-CH, de-CH, fr-CH o en, scelta con la stessa regola degli articoli che
 * mostra (30.11.2026). Prima qui si cercavano frasi del vecchio modello ("Artikel über", "Articles sur",
 * "Articles about") che la pagina non scrive piu': tutte le pagine tag uscivano con <html lang="it-CH">
 * e og:locale it_CH anche quando erano in tedesco, francese o inglese. Il WebSite del layout elenca le
 * quattro lingue in un array e non dice la lingua della pagina: conta solo il CollectionPage.
 * Cambia solo la lingua dichiarata: quali tag esistono e la loro indicizzazione restano come sono.
 * @param {string} html  contenuto della pagina
 * @returns {'it'|'de'|'fr'|'en'|null}  null se nessun CollectionPage dichiara una delle quattro lingue
 */
export function linguaDaJsonLd(html) {
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let dati
    try { dati = JSON.parse(m[1]) } catch { continue }
    const nodi = [dati].flat().flatMap(d => [d, ...(Array.isArray(d?.['@graph']) ? d['@graph'] : [])])
    for (const n of nodi) {
      if (!n || ![n['@type']].flat().includes('CollectionPage') || typeof n.inLanguage !== 'string') continue
      const l = n.inLanguage.toLowerCase().match(/^(it|de|fr|en)(-|$)/)
      if (l) return l[1]
    }
  }
  return null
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
  if (p.startsWith('tags/')) return linguaDaJsonLd(html) || 'it'
  return 'it'
}
