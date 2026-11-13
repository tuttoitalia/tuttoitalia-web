// Normalizzazione dei tag: UNA sola logica per sito e gestionale.
//
// Questo file esiste identico in due repo (copia esatta, anche nei commenti):
//   tuttoitalia-web/lib/tag-norm.ts          (sito: pagine /tags/, sitemap, verifica gemelli)
//   tuttoitalia-platform/src/lib/tag-norm.ts (gestionale: editor articoli, API, traduzioni)
// Se cambi una regola, cambiala in entrambi, se no il gestionale crea tag che il sito
// considera doppioni (o viceversa).
//
// Perche' (09.10.2026): Search Console contava 3.240 pagine tag "escluse per noindex",
// molte quasi-gemelle (volkshaus-zurich / volkshaus-zuerich, concerti-italiani /
// concerti-italiani-in-svizzera / concerto-italiano). Per Google sono pagine sottili e
// duplicate che si fanno concorrenza; per il lettore, rumore.

/** Slug di un tag: minuscole, senza accenti, apostrofi tolti, trattini singoli. */
export function slugTag(s: string): string {
  return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[‘’'`´]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-')
}

/** Tetto di tag per articolo: oltre e' keyword stuffing (prima l'AI ne metteva fino a 40). */
// 13.11.2026: da 10 a 13 (Cirano), per lasciare posto ai tre tag contenitore
export const MAX_TAG_ARTICOLO = 13

// Etichette SEO generiche o composte ("Biglietti X", "concerti italiani Zurigo, Losanna"):
// sul sito non sono mai tra le visibili sotto l'articolo (lib/tag.ts). Vedi sotto
// tagGenerico / tagComposto per come le usano gestionale e sitemap.
export const RUMORE = /,|^(biglietti|tickets?|billets?|eventi|events?|concerti|concert[io]?|musica|tuttoitalia)\b|\btuttoitalia\b/i

// ─── Citta' ───────────────────────────────────────────────────────────────────
// Ogni lingua ha UNA grafia per citta' (la stessa dei tag "artista + citta'" in
// lib/tag-artista.ts del sito). Le varianti sono quelle viste nei tag storici.
type L = 'it' | 'de' | 'fr' | 'en'
const CITTA: { chiave: string; varianti: string[]; nome: Record<L, string> }[] = [
  { chiave: 'zurich', varianti: ['zurigo', 'zürich', 'zurich', 'zuerich', 'züri', 'zueri'], nome: { it: 'Zurigo', de: 'Zürich', fr: 'Zurich', en: 'Zurich' } },
  { chiave: 'bern', varianti: ['berna', 'bern', 'berne'], nome: { it: 'Berna', de: 'Bern', fr: 'Berne', en: 'Bern' } },
  { chiave: 'basel', varianti: ['basilea', 'basel', 'bâle', 'bale'], nome: { it: 'Basilea', de: 'Basel', fr: 'Bâle', en: 'Basel' } },
  { chiave: 'geneva', varianti: ['ginevra', 'genf', 'genève', 'geneve', 'geneva'], nome: { it: 'Ginevra', de: 'Genf', fr: 'Genève', en: 'Geneva' } },
  { chiave: 'lausanne', varianti: ['losanna', 'lausanne'], nome: { it: 'Losanna', de: 'Lausanne', fr: 'Lausanne', en: 'Lausanne' } },
  { chiave: 'lugano', varianti: ['lugano'], nome: { it: 'Lugano', de: 'Lugano', fr: 'Lugano', en: 'Lugano' } },
  { chiave: 'luzern', varianti: ['lucerna', 'luzern', 'lucerne'], nome: { it: 'Lucerna', de: 'Luzern', fr: 'Lucerne', en: 'Lucerne' } },
  { chiave: 'stgallen', varianti: ['san gallo', 'st. gallen', 'st.gallen', 'sankt gallen', 'saint-gall'], nome: { it: 'San Gallo', de: 'St. Gallen', fr: 'Saint-Gall', en: 'St. Gallen' } },
  { chiave: 'fribourg', varianti: ['friburgo', 'freiburg', 'fribourg'], nome: { it: 'Friburgo', de: 'Freiburg', fr: 'Fribourg', en: 'Fribourg' } },
  { chiave: 'neuchatel', varianti: ['neuchâtel', 'neuchatel', 'neuenburg'], nome: { it: 'Neuchâtel', de: 'Neuenburg', fr: 'Neuchâtel', en: 'Neuchâtel' } },
  { chiave: 'bienne', varianti: ['biel/bienne', 'biel-bienne', 'bienne', 'biel'], nome: { it: 'Bienne', de: 'Biel', fr: 'Bienne', en: 'Biel' } },
  { chiave: 'chur', varianti: ['coira', 'chur', 'coire'], nome: { it: 'Coira', de: 'Chur', fr: 'Coire', en: 'Chur' } },
  { chiave: 'sion', varianti: ['sion', 'sitten'], nome: { it: 'Sion', de: 'Sitten', fr: 'Sion', en: 'Sion' } },
  { chiave: 'winterthur', varianti: ['winterthur', 'winterthour'], nome: { it: 'Winterthur', de: 'Winterthur', fr: 'Winterthour', en: 'Winterthur' } },
  { chiave: 'bellinzona', varianti: ['bellinzona', 'bellinzone'], nome: { it: 'Bellinzona', de: 'Bellinzona', fr: 'Bellinzone', en: 'Bellinzona' } },
]
const LINGUE: L[] = ['it', 'de', 'fr', 'en']
/** Elenco delle citta' svizzere riconosciute (usato anche dalla pagina /foto per contare le citta'). */
export const cittaSvizzere = () => CITTA
const sa = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Citta' in coda al tag scritta come vuole la lingua dell'articolo:
 * "Volkshaus Zuerich" (de) -> "Volkshaus Zürich", "Concerto Zurich" (it) -> "Concerto Zurigo".
 * Solo IN CODA: "Zurich Film Festival" e' un nome proprio e resta com'e'.
 */
export function cittaNellaLingua(nome: string, lang: string): string {
  const l = (LINGUE as string[]).includes(lang) ? (lang as L) : 'it'
  const n = nome.trim().replace(/\s+/g, ' ')
  for (const c of CITTA) {
    for (const v of [...c.varianti].sort((a, b) => b.length - a.length)) {
      const re = new RegExp(`(^|\\s)${esc(sa(v))}$`, 'i')
      const m = sa(n).match(re)
      if (m) return (n.slice(0, m.index! + m[1].length) + c.nome[l]).trim()
    }
  }
  return n
}

// ─── Tag generici e composti ──────────────────────────────────────────────────
// La regex RUMORE divisa in due, perche' la virgola da sola colpisce anche nomi veri
// ("Fratello sole, sorella luna", "Aldo, Giovanni e Giacomo"):
//  - COMPOSTO: "Biglietti X" / "Tickets X" o un elenco di citta' ("concerti italiani
//    Basilea, Zurigo"). Keyword stuffing: mai creati dal gestionale, mai indicizzati.
//  - GENERICO: comincia con eventi/concerti/musica o contiene "tuttoitalia". Nel
//    gestionale non se ne creano di nuovi; si possono riusare quelli che hanno gia'
//    una pagina tag vera ("Concerti italiani", 49 articoli).
// Eccezioni volute: il tag del marchio per lingua (lo aggiunge il gestionale) e
// "Media partner Tuttoitalia", pagina con quasi 100 articoli.
const MARCHIO = /^(tuttoitalia (svizzera|schweiz|suisse|switzerland)|media partner tuttoitalia|tuttoitalia media ?partner|tuttoitalia medienpartner|medienpartner tuttoitalia|partenaire media tuttoitalia|tuttoitalia partenaire media)$/i
const GENERICO = /^(eventi|events?|concerti|concert[io]?|musica)\b|\btuttoitalia\b/i
const COMPOSTO = new RegExp(`^(biglietti|biglietto|tickets?|billets?)\\b|,\\s*(${CITTA.flatMap(c => c.varianti).map(v => esc(sa(v))).join('|')})\\b`, 'i')
const pulito = (nome: string) => sa((nome || '').trim().replace(/\s+/g, ' '))

export function tagComposto(nome: string): boolean {
  return COMPOSTO.test(pulito(nome))
}
export function tagGenerico(nome: string): boolean {
  const n = pulito(nome)
  return !MARCHIO.test(n) && GENERICO.test(n)
}

// ─── Chiave di somiglianza ────────────────────────────────────────────────────
// Due tag con la stessa chiave (nella stessa lingua) sono gemelli. La chiave ignora:
// grafia delle citta' (Zurigo/Zürich/Zuerich), preposizioni e articoli, "in Svizzera"
// in coda, plurali semplici, ordine delle parole, accenti, il codice hash che Webflow
// appendeva agli slug doppi (-3a9b9) e le parole SEO generiche (biglietti, Konzert,
// eventi...) quando resta un soggetto vero (artista, locale).
const STOP = new Set(['in', 'a', 'al', 'alla', 'allo', 'ai', 'di', 'da', 'del', 'della', 'dello', 'dei', 'degli', 'delle', 'de', 'du', 'des', 'la', 'le', 'il', 'lo', 'i', 'gli', 'l', 'd', 'im', 'am', 'an', 'der', 'die', 'das', 'dem', 'den', 'au', 'aux', 'en', 'et', 'e', 'ed', 'und', 'and', 'the', 'of', 'at', 'to', 'for', 'per', 'con', 'mit', 'with'])
const CITTA_CHIAVE: Record<string, string> = Object.fromEntries(CITTA.flatMap(c => c.varianti.filter(v => !/[\s/.]/.test(v)).map(v => [slugTag(v), c.chiave])))
Object.assign(CITTA_CHIAVE, { svizzera: 'schweiz', suisse: 'schweiz', switzerland: 'schweiz', italia: 'italien', italie: 'italien', italy: 'italien' })
const GENERICHE = new Set(['eventi', 'evento', 'events', 'event', 'evenements', 'evenement', 'veranstaltung', 'veranstaltungen', 'konzert', 'konzerte', 'concerto', 'concerti', 'concert', 'concerts', 'biglietti', 'biglietto', 'tickets', 'ticket', 'billets', 'billet', 'venue', 'salle', 'spettacolo', 'spettacoli'])
// Parole che da sole non fanno un soggetto: citta', nazione, "foto". "Eventi italiani
// Zurigo" e "Concerti italiani Zurigo" NON sono gemelli; "Sfera Ebbasta concerto Zurigo"
// e "Sfera Ebbasta Zurigo" si'.
const NON_SOGGETTO = new Set([...new Set(Object.values(CITTA_CHIAVE)), 'italian', 'italien', 'italienisch', 'italienische', 'italiano', 'italiani', 'italiana', 'italiane', 'italiens', 'italienne', 'italiennes', 'italians', 'foto', 'fotos', 'photos', 'photo', 'svizzer', 'schweizer', 'tuttoitalia'])
const radice = (w: string) => (w.length > 4 ? w.replace(/(i|e|o|a|s)$/, '') : w)

export function chiaveTag(slugONome: string): string {
  const s = slugTag(slugONome).replace(/-(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{5}$/, '')
  let t = s.replace(/\bbiel-bienne\b/g, 'bienne').split('-').filter(Boolean).map(w => CITTA_CHIAVE[w] || w).filter(w => !STOP.has(w))
  if (t.length > 2 && t[t.length - 1] === 'schweiz') t = t.slice(0, -1)
  const soggetto = t.filter(w => !GENERICHE.has(w) && !NON_SOGGETTO.has(w))
  if (soggetto.length >= 1) t = t.filter(w => !GENERICHE.has(w))
  return [...new Set(t.map(radice))].sort().join(' ')
}

/** Distanza di modifica (Levenshtein) limitata: per i refusi ("Pausini" / "Pausinni"). */
export function distanza(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let minRiga = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (cur[j] < minRiga) minRiga = cur[j]
    }
    if (minRiga > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

/** true se due tag sono quasi uguali: stessa chiave, o chiavi lunghe che differiscono per un refuso. */
export function quasiUguali(a: string, b: string): boolean {
  const ka = chiaveTag(a), kb = chiaveTag(b)
  if (!ka || !kb) return false
  if (ka === kb) return true
  return Math.min(ka.length, kb.length) >= 8 && distanza(ka, kb, 1) <= 1
}

/** Alias: slug variante -> tag canonico (tabella web_tag_alias nel gestionale). */
export type TagAlias = { alias_slug: string; canonico_slug: string; canonico_nome: string }
