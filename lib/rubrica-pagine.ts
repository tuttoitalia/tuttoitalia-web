import { articoliByCategoria, categoriaBySlug, tutteCategorie, disponiPosti, type Articolo } from './content'

// Paginazione delle rubriche (statica, una pagina HTML per blocco, nessun JavaScript necessario).
//
// Pagina 1 (/rubrica/<slug>, invariata): notizia di apertura + 6 card + elenco a due colonne di 60.
// Pagine 2, 3... (/rubrica/<slug>/pagina/<n>): solo l'elenco a due colonne, 60 notizie a pagina,
// dalla piu' recente alla piu' vecchia. Ogni pagina ha il suo mosaico di banner.
// Gli indirizzi sono gli stessi in tutte le lingue (il segmento "pagina" non si traduce).

export const IN_APERTURA = 1   // notizia di apertura (solo pagina 1)
export const IN_GRIGLIA = 6    // card sotto l'apertura (solo pagina 1)
export const IN_ELENCO = 60    // righe dell'elenco, in ogni pagina
/** Notizie mostrate dalla pagina 1: apertura + griglia + primo elenco. */
export const PRIMA_PAGINA = IN_APERTURA + IN_GRIGLIA + IN_ELENCO

/**
 * Articoli della rubrica nella sua lingua (una rubrica non mostra mai le altre lingue), piu' recenti
 * prima; i primi 10 posti possono essere fissati nella Regia del sito o dall'editor (rubrica_posto).
 */
const _rub = new Map<string, Articolo[]>()
export function articoliRubrica(slug: string): Articolo[] {
  if (_rub.has(slug)) return _rub.get(slug)!
  const cat = categoriaBySlug(slug)
  const l = cat ? articoliByCategoria(slug).filter(a => a.lang === cat.lang) : []
  const out = disponiPosti(l, a => (a.rubrica_posto ? a.rubrica_posto - 1 : null), Math.min(10, l.length))
  _rub.set(slug, out)
  return out
}

/** Quante pagine ha la rubrica (1 se tutto entra nella prima). */
export function numeroPagine(slug: string): number {
  const n = articoliRubrica(slug).length
  return n <= PRIMA_PAGINA ? 1 : 1 + Math.ceil((n - PRIMA_PAGINA) / IN_ELENCO)
}

/** Righe dell'elenco della pagina n (n >= 2). Vuoto fuori dall'intervallo. */
export function elencoPagina(slug: string, n: number): Articolo[] {
  if (!Number.isInteger(n) || n < 2) return []
  const da = PRIMA_PAGINA + (n - 2) * IN_ELENCO
  return articoliRubrica(slug).slice(da, da + IN_ELENCO)
}

/** Indirizzo (senza dominio) della pagina n della rubrica. */
export const hrefPagina = (slug: string, n: number) => (n <= 1 ? `/rubrica/${slug}` : `/rubrica/${slug}/pagina/${n}`)

/** Tutte le pagine dalla seconda in poi, di tutte le rubriche: per generateStaticParams e sitemap. */
export function pagineExtra(): { slug: string; n: number }[] {
  const out: { slug: string; n: number }[] = []
  // categorie.json elenca due volte alcune rubriche (kino, veranstaltungen, evenements, events): una pagina una volta sola
  const viste = new Set<string>()
  for (const c of tutteCategorie()) {
    if (viste.has(c.slug)) continue
    viste.add(c.slug)
    const tot = numeroPagine(c.slug)
    for (let n = 2; n <= tot; n++) out.push({ slug: c.slug, n })
  }
  return out
}
