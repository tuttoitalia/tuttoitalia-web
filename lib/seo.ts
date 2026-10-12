// Canonical + hreflang di una pagina che esiste nelle 4 lingue (/x, /de/x, /fr/x, /en/x).
//
// Ogni pagina indicizzabile deve dichiarare il PROPRIO canonical: quello del layout
// radice vale solo per la home. Fino al 30.09.2026 /de, /fr, /en, privacy, impressum,
// chiedi, pubblicita e concorsi ereditavano il canonical della home italiana, e per
// Google erano tutte "duplicati" della home.
const B = 'https://www.tuttoitalia.ch'

export function alternatesLingue(path: string, lang: 'it' | 'de' | 'fr' | 'en') {
  // path = '' per la home, altrimenti '/privacy', '/chiedi', ...
  const url = (l: string) => (l === 'it' ? `${B}${path || '/'}` : `${B}/${l}${path}`)
  return {
    canonical: url(lang),
    languages: { 'it-CH': url('it'), 'de-CH': url('de'), 'fr-CH': url('fr'), 'en': url('en'), 'x-default': url('it') },
    // Le home dichiarano anche i feed RSS (come faceva il layout): una pagina che ha
    // i suoi alternates sostituisce in blocco quelli del layout, feed compresi.
    ...(path === '' ? { types: { 'application/rss+xml': FEED } } : {}),
  }
}

const FEED = [
  { url: `${B}/rss.xml`, title: 'TuttoItalia.ch | Notizie' },
  { url: `${B}/de/rss.xml`, title: 'TuttoItalia.ch | Nachrichten' },
  { url: `${B}/fr/rss.xml`, title: 'TuttoItalia.ch | Actualités' },
  { url: `${B}/en/rss.xml`, title: 'TuttoItalia.ch | News' },
]

export function alternatesSolo(path: string) {
  return { canonical: `${B}${path}` }
}
