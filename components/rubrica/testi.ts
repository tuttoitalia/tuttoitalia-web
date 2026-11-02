import '@/lib/primo-del-mese'
import type { Articolo, Lang } from '@/lib/content'
import { LETTERE } from '@/lib/i18n'

// Testi e dati condivisi dalla pagina 1 della rubrica (/rubrica/<slug>) e dalle pagine
// successive (/rubrica/<slug>/pagina/<n>). Stanno qui perche' una pagina di Next puo'
// esportare solo le sue funzioni speciali (generateMetadata, generateStaticParams, ...):
// le costanti usate da due rotte non possono vivere dentro una delle due.

export const SITO = 'https://www.tuttoitalia.ch'

// La stessa rubrica esiste in quattro lingue e ognuna elenca i SUOI articoli
// (nessuno in comune, verificato). Ma tutte e quattro si presentavano con lo
// stesso <title> ("Sport" per /rubrica/sport, /rubrica/sport-french e
// /rubrica/sport-german) e senza description: Google le ha lette come copie e
// ne ha indicizzata una sola ("Pagina duplicata, canonica diversa", 54 pagine).
// Titolo e descrizione nella lingua della pagina, piu' l'hreflang che dichiara
// che sono versioni della stessa rubrica e non doppioni.
export const CODA_TITOLO: Record<Lang, (n: string) => string> = {
  it: n => n,
  de: n => `${n}: Nachrichten auf Deutsch`,
  fr: n => `${n} : actualités en français`,
  en: n => `${n}: news in English`,
}

// Lettere dei lettori: descrizione e introduzione proprie (la formula "Tutte le
// notizie di ..." non regge con il nome di questa rubrica).
export const lettereDi = (slug: string) => (Object.values(LETTERE).find(l => l.slug === slug) ? LETTERE : null)

export const DESCRIZIONE: Record<Lang, (n: string) => string> = {
  it: n => `Tutte le notizie di ${n} per gli italiani in Svizzera: articoli, approfondimenti e aggiornamenti da tuttoItalia.ch.`,
  de: n => `Alle Nachrichten aus ${n} für die italienische Gemeinschaft in der Schweiz: Artikel und Aktuelles von tuttoItalia.ch.`,
  fr: n => `Toute l'actualité ${n} pour la communauté italienne en Suisse : articles et mises à jour de tuttoItalia.ch.`,
  en: n => `All ${n} news for the Italian community in Switzerland: articles and updates from tuttoItalia.ch.`,
}

export const descrizioneDi = (slug: string, lang: Lang, nome: string) =>
  lettereDi(slug) ? LETTERE[lang].intro : DESCRIZIONE[lang](nome)

// A database due nomi francesi sono scritti senza accenti ("Evenements", "Cinema (French)"): per
// slug, perche' "Cinema" in italiano e in inglese e' giusto cosi'. Sono le etichette di menu e footer.
const NOME_ACCENTATO: Record<string, string> = { evenements: 'Événements', 'cinema-french': 'Cinéma' }

/**
 * Il nome pulito della rubrica: a database e' "Cinema (French)".
 * Si taglia PRIMA lo spazio finale: alcuni nomi arrivano come "Sport (French) "
 * e con l'ancora di fine riga la parentesi non veniva riconosciuta: il titolo
 * usciva "Sport (French): actualités en français".
 */
export const nomeRubrica = (name: string, slug?: string) =>
  (slug && NOME_ACCENTATO[slug]) || name.trim().replace(/\s*\(.*\)\s*$/, '').trim()

/** Home di ciascuna lingua (senza slash finale: Apache lo toglierebbe con un redirect). */
export const HOME_LINGUA: Record<Lang, string> = { it: '/', de: '/de', fr: '/fr', en: '/en' }
/** Lingua del contenuto per i dati strutturati. */
export const LINGUA_LD: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en' }

// ─── Pagine successive alla prima ─────────────────────────────────────────────

type TestiPagina = {
  /** la parola "pagina" come sta in mezzo a una frase ("Eventi, pagina 2"): in tedesco resta maiuscola */
  parola: string
  home: string
  percorso: string
  paginaDi: (n: number, tot: number) => string
  /** "notizie da marzo 2026 a luglio 2026" (o di un mese solo): solo mese e anno, cosi' niente articoli da elidere */
  intervallo: (da: string, a: string) => string
  descrizione: (nome: string, n: number, tot: number, intervallo: string) => string
}

export const TESTI_PAGINA: Record<Lang, TestiPagina> = {
  it: {
    parola: 'pagina',
    home: 'Home',
    percorso: 'Percorso',
    paginaDi: (n, t) => `pagina ${n} di ${t}`,
    intervallo: (da, a) => (da === a ? `notizie (${da})` : `notizie da ${da} a ${a}`),
    descrizione: (nome, n, t, i) =>
      `Archivio ${nome}, pagina ${n} di ${t}: ${i ? `${i} ` : ''}per gli italiani in Svizzera, da tuttoItalia.ch.`,
  },
  de: {
    parola: 'Seite',
    home: 'Startseite',
    percorso: 'Navigationspfad',
    paginaDi: (n, t) => `Seite ${n} von ${t}`,
    intervallo: (da, a) => (da === a ? `Nachrichten (${da})` : `Nachrichten von ${da} bis ${a}`),
    descrizione: (nome, n, t, i) =>
      `Archiv ${nome}, Seite ${n} von ${t}: ${i ? `${i} ` : ''}für die italienische Gemeinschaft in der Schweiz, von tuttoItalia.ch.`,
  },
  fr: {
    parola: 'page',
    home: 'Accueil',
    percorso: "Fil d'Ariane",
    paginaDi: (n, t) => `page ${n} sur ${t}`,
    intervallo: (da, a) => (da === a ? `actualités (${da})` : `actualités entre ${da} et ${a}`),
    descrizione: (nome, n, t, i) =>
      `Archives ${nome}, page ${n} sur ${t} : ${i ? `${i} ` : ''}pour la communauté italienne en Suisse, de tuttoItalia.ch.`,
  },
  en: {
    parola: 'page',
    home: 'Home',
    percorso: 'Breadcrumb',
    paginaDi: (n, t) => `page ${n} of ${t}`,
    intervallo: (da, a) => (da === a ? `news (${da})` : `news from ${da} to ${a}`),
    descrizione: (nome, n, t, i) =>
      `${nome} archive, page ${n} of ${t}: ${i ? `${i} ` : ''}for the Italian community in Switzerland, from tuttoItalia.ch.`,
  },
}

/** "Eventi, pagina 2": il nome della rubrica con il numero di pagina (titolo, h1, dati strutturati). */
export const nomeConPagina = (nome: string, lang: Lang, n: number) => `${nome}, ${TESTI_PAGINA[lang].parola} ${n}`

/** "Pagina 2" con l'iniziale maiuscola (percorso di navigazione). */
export const voceDiPagina = (lang: Lang, n: number) => {
  const p = TESTI_PAGINA[lang].parola
  return `${p.charAt(0).toUpperCase()}${p.slice(1)} ${n}`
}

const LOCALE: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }

/**
 * Il periodo coperto dalle notizie di una pagina ("notizie dal ... al ..."), o vuoto se le date
 * mancano. Le pagine sono in ordine dalla piu' recente alla piu' vecchia, ma non ci si affida
 * all'ordine: si cercano la data minima e la massima.
 */
export function periodoDi(articoli: Articolo[], lang: Lang): string {
  const tempi = articoli.map(a => (a.date ? new Date(a.date).getTime() : NaN)).filter(t => !Number.isNaN(t))
  if (tempi.length === 0) return ''
  const mese = (t: number) => new Date(t).toLocaleDateString(LOCALE[lang], { month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' })
  return TESTI_PAGINA[lang].intervallo(mese(Math.min(...tempi)), mese(Math.max(...tempi)))
}

/** Rubrica Gastronomia nelle 4 lingue: riquadro dei ristoranti a destra e guida /rubrica/<slug>/guida. */
export const GASTRONOMIA = ['gastronomia', 'gastronomie-german', 'gastronomie-french', 'gastronomy']
