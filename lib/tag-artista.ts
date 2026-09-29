// Tag "artista + citta' svizzera" (es. "Eros Ramazzotti Zurigo" / "Eros Ramazzotti Zürich")
// sempre tra i tag visibili sotto l'articolo, nella lingua dell'articolo. Cliccandolo si
// apre la pagina con TUTTI gli articoli pubblicati negli anni su quell'artista (in quella
// lingua), non solo quelli che hanno esattamente quel tag.
//
// L'artista (o soggetto) si ricava dai tag dell'articolo: la sequenza di 2-3 parole
// con l'iniziale maiuscola che apre piu' tag ed e' citata nel titolo ("Eros Ramazzotti"
// apre "Eros Ramazzotti concerto Zurigo", "Eros Ramazzotti Zurigo 2028"...).
// Le citta' sono quelle svizzere citate nel titolo (o, se nel titolo non ce ne sono,
// nel sottotitolo), con il nome giusto per ogni lingua.

export type LinguaTag = 'it' | 'de' | 'fr' | 'en'

// Nome della citta' per lingua. fr/en con la preposizione, come i tag storici
// ("Eros Ramazzotti à Zurich", "Eros Ramazzotti in Geneva"): altrimenti de/fr/en
// finirebbero sullo stesso indirizzo (Zürich e Zurich danno lo stesso slug).
const CITTA: { varianti: string[]; nome: Record<LinguaTag, string> }[] = [
  { varianti: ['zurigo', 'zürich', 'zurich'], nome: { it: 'Zurigo', de: 'Zürich', fr: 'à Zurich', en: 'in Zurich' } },
  { varianti: ['berna', 'bern', 'berne'], nome: { it: 'Berna', de: 'Bern', fr: 'à Berne', en: 'in Bern' } },
  { varianti: ['basilea', 'basel', 'bâle', 'bale'], nome: { it: 'Basilea', de: 'Basel', fr: 'à Bâle', en: 'in Basel' } },
  { varianti: ['ginevra', 'genf', 'genève', 'geneve', 'geneva'], nome: { it: 'Ginevra', de: 'Genf', fr: 'à Genève', en: 'in Geneva' } },
  { varianti: ['losanna', 'lausanne'], nome: { it: 'Losanna', de: 'Lausanne', fr: 'à Lausanne', en: 'in Lausanne' } },
  { varianti: ['lugano'], nome: { it: 'Lugano', de: 'Lugano', fr: 'à Lugano', en: 'in Lugano' } },
  { varianti: ['locarno'], nome: { it: 'Locarno', de: 'Locarno', fr: 'à Locarno', en: 'in Locarno' } },
  { varianti: ['bellinzona'], nome: { it: 'Bellinzona', de: 'Bellinzona', fr: 'à Bellinzone', en: 'in Bellinzona' } },
  { varianti: ['lucerna', 'luzern', 'lucerne'], nome: { it: 'Lucerna', de: 'Luzern', fr: 'à Lucerne', en: 'in Lucerne' } },
  { varianti: ['san gallo', 'st. gallen', 'st.gallen', 'sankt gallen', 'saint-gall'], nome: { it: 'San Gallo', de: 'St. Gallen', fr: 'à Saint-Gall', en: 'in St. Gallen' } },
  { varianti: ['winterthur'], nome: { it: 'Winterthur', de: 'Winterthur', fr: 'à Winterthour', en: 'in Winterthur' } },
  { varianti: ['friburgo', 'freiburg', 'fribourg'], nome: { it: 'Friburgo', de: 'Freiburg', fr: 'à Fribourg', en: 'in Fribourg' } },
  { varianti: ['montreux'], nome: { it: 'Montreux', de: 'Montreux', fr: 'à Montreux', en: 'in Montreux' } },
  { varianti: ['sion', 'sitten'], nome: { it: 'Sion', de: 'Sitten', fr: 'à Sion', en: 'in Sion' } },
  { varianti: ['neuchâtel', 'neuchatel', 'neuenburg'], nome: { it: 'Neuchâtel', de: 'Neuenburg', fr: 'à Neuchâtel', en: 'in Neuchâtel' } },
  { varianti: ['bienne', 'biel'], nome: { it: 'Bienne', de: 'Biel', fr: 'à Bienne', en: 'in Biel' } },
  { varianti: ['coira', 'chur', 'coire'], nome: { it: 'Coira', de: 'Chur', fr: 'à Coire', en: 'in Chur' } },
]
const TUTTE_VARIANTI = new Set(CITTA.flatMap(c => c.varianti))

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[«»"“”„]/g, ' ')
const contiene = (testo: string, frase: string) =>
  new RegExp(`(^|[^\\p{L}\\d])${esc(norm(frase))}([^\\p{L}\\d]|$)`, 'u').test(norm(testo))

export function slugTag(s: string): string {
  return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[‘’'`´]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-')
}

// Citta' svizzere citate (ordine di apparizione): prima nel titolo, se no nel sottotitolo.
export function cittaCitate(titolo: string, sottotitolo?: string | null) {
  for (const testo of [titolo, sottotitolo || '']) {
    const trovate = CITTA
      .map(c => ({ c, pos: Math.min(...c.varianti.map(v => { const m = norm(testo).search(new RegExp(`(^|[^\\p{L}])${esc(norm(v))}([^\\p{L}]|$)`, 'u')); return m < 0 ? Infinity : m })) }))
      .filter(x => x.pos !== Infinity)
      .sort((a, b) => a.pos - b.pos)
      .map(x => x.c)
    if (trovate.length) return trovate
  }
  return []
}

const MAIUSC = /^[A-ZÀ-ÝÄÖÜ][\p{L}'’.-]*$/u
const ANNO = /^\d{4}$/

// Soggetto (artista, band, personaggio) dell'articolo dai suoi tag. null se non c'e'.
export function soggettoArticolo(titolo: string, tags: { name: string }[]): string | null {
  const conta = new Map<string, number>()
  for (const t of tags) {
    const parole = t.name.trim().split(/\s+/)
    const cap: string[] = []
    for (const p of parole) { if (!MAIUSC.test(p) || ANNO.test(p)) break; cap.push(p) }
    while (cap.length && TUTTE_VARIANTI.has(cap[cap.length - 1].toLowerCase())) cap.pop() // "Eros Ramazzotti Zurigo" -> "Eros Ramazzotti"
    for (let n = 2; n <= Math.min(3, cap.length); n++) {
      const cand = cap.slice(0, n).join(' ')
      conta.set(cand, (conta.get(cand) || 0) + 1)
    }
  }
  const validi = [...conta.entries()]
    .filter(([c, n]) => (n >= 2 || tags.some(t => norm(t.name) === norm(c))) && contiene(titolo, c))
    .sort((a, b) => (b[1] - a[1]) || (a[0].length - b[0].length))
  return validi[0]?.[0] ?? null
}

// Tag "soggetto + citta'" dell'articolo, nella sua lingua.
export function tagArtistaCitta(a: { title: string; subtitle?: string | null; lang: string; tags?: { name: string }[] | null }): { slug: string; name: string; soggetto: string; lang: LinguaTag }[] {
  const lang = (['it', 'de', 'fr', 'en'].includes(a.lang) ? a.lang : 'it') as LinguaTag
  const soggetto = soggettoArticolo(a.title, a.tags || [])
  if (!soggetto) return []
  return cittaCitate(a.title, a.subtitle).map(c => {
    const name = `${soggetto} ${c.nome[lang]}`
    return { slug: slugTag(name), name, soggetto, lang }
  })
}

// Un articolo parla del soggetto? (titolo o uno dei suoi tag)
export function parlaDi(a: { title: string; tags?: { name: string }[] | null }, soggetto: string): boolean {
  return contiene(a.title, soggetto) || (a.tags || []).some(t => contiene(t.name, soggetto))
}
