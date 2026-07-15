import fs from 'fs'
import path from 'path'

export type Lang = 'it' | 'de' | 'fr' | 'en'

export type Articolo = {
  id: string
  slug: string
  lang: Lang
  title: string
  subtitle: string | null
  body: string | null
  date: string | null
  category_slug: string | null
  category_name: string | null
  author: string | null
  thumb: string | null
  image: string | null
  video: string | null
  gallery: string[]
  featured: boolean
  featured_mobile: boolean
  cinema_cover: string | null
}

export type Categoria = { id: string; name: string; slug: string; lang: Lang }

const DIR = path.join(process.cwd(), 'content')
function read<T>(f: string): T {
  return JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf-8')) as T
}

let _art: Articolo[] | null = null
let _cat: Categoria[] | null = null

// La lingua nell'export Webflow è inaffidabile: la fonte di verità è la rubrica.
// Mappa esplicita slug categoria → lingua (10 rubriche per lingua).
export const CAT_LANG: Record<string, Lang> = {
  // italiano
  attualita: 'it', cinema: 'it', eventi: 'it', gastronomia: 'it', imprese: 'it',
  motori: 'it', musica: 'it', sport: 'it', turismo: 'it', 'wellness-e-salute': 'it',
  // tedesco
  aktuell: 'de', kino: 'de', veranstaltungen: 'de', 'gastronomie-german': 'de', unternehmen: 'de',
  motoren: 'de', musik: 'de', 'sport-german': 'de', tourismus: 'de', 'wellness-deutsch': 'de',
  // francese
  'actualite-french': 'fr', 'cinema-french': 'fr', evenements: 'fr', 'gastronomie-french': 'fr', entreprises: 'fr',
  moteurs: 'fr', musique: 'fr', 'sport-french': 'fr', tourisme: 'fr', 'wellness-fr': 'fr',
  // inglese
  actuality: 'en', 'cinema-english': 'en', events: 'en', gastronomy: 'en', business: 'en',
  'car-motorcycle': 'en', music: 'en', 'sports-english': 'en', tourism: 'en', 'wellness-english': 'en',
}

export function tuttiArticoli(): Articolo[] {
  if (!_art) {
    _art = read<Articolo[]>('articoli.json')
      .filter(a => a.body && a.title)
      .map(a => {
        const catLang = a.category_slug ? CAT_LANG[a.category_slug] : undefined
        return catLang && catLang !== a.lang ? { ...a, lang: catLang } : a
      })
  }
  return _art
}
export function tutteCategorie(): Categoria[] {
  if (!_cat) {
    _cat = read<Categoria[]>('categorie.json').map(c => {
      const l = CAT_LANG[c.slug]
      return l && l !== c.lang ? { ...c, lang: l } : c
    })
  }
  return _cat
}

export function articoliByLang(lang: Lang): Articolo[] {
  return tuttiArticoli().filter(a => a.lang === lang)
}
export function articoloBySlug(slug: string): Articolo | undefined {
  return tuttiArticoli().find(a => a.slug === slug)
}
export function articoliByCategoria(catSlug: string): Articolo[] {
  return tuttiArticoli().filter(a => a.category_slug === catSlug)
}
export function categoriaBySlug(slug: string): Categoria | undefined {
  return tutteCategorie().find(c => c.slug === slug)
}

// Le 10 rubriche italiane della navigazione (label + slug della CMS)
export const RUBRICHE_IT: { label: string; slug: string }[] = [
  { label: 'Attualità', slug: 'attualita' },
  { label: 'Cinema', slug: 'cinema' },
  { label: 'Eventi', slug: 'eventi' },
  { label: 'Gastronomia', slug: 'gastronomia' },
  { label: 'Imprese', slug: 'imprese' },
  { label: 'Motori', slug: 'motori' },
  { label: 'Musica', slug: 'musica' },
  { label: 'Sport', slug: 'sport' },
  { label: 'Turismo', slug: 'turismo' },
  { label: 'Wellness & Salute', slug: 'wellness-e-salute' },
]

export function articoliRecenti(lang: Lang, n = 12): Articolo[] {
  return articoliByLang(lang).slice(0, n)
}
export function inEvidenza(lang: Lang): Articolo | undefined {
  const l = articoliByLang(lang)
  return l.find(a => a.featured) ?? l[0]
}
export function correlati(a: Articolo, n = 4): Articolo[] {
  return tuttiArticoli()
    .filter(x => x.slug !== a.slug && x.lang === a.lang && x.category_slug === a.category_slug)
    .slice(0, n)
}

export function fmtData(d: string | null, lang: Lang = 'it'): string {
  if (!d) return ''
  const dt = new Date(d)
  const loc = lang === 'de' ? 'de-CH' : lang === 'fr' ? 'fr-CH' : lang === 'en' ? 'en-GB' : 'it-IT'
  return dt.toLocaleDateString(loc, { day: '2-digit', month: 'long', year: 'numeric' })
}

// "Leggi l'articolo" nelle 4 lingue
export const LEGGI: Record<Lang, string> = {
  it: "Leggi l'articolo",
  de: 'Artikel lesen',
  fr: "Lire l'article",
  en: 'Read the article',
}

// "di <autore>" nelle 4 lingue
export const DI: Record<Lang, string> = { it: 'di', de: 'von', fr: 'de', en: 'by' }

// Articoli in evidenza (per gli hero a tutto schermo): featured, con immagine
export function articoliInEvidenza(lang: Lang, n = 3): Articolo[] {
  const l = articoliByLang(lang)
  const feat = l.filter(a => a.featured && (a.image || a.thumb))
  return (feat.length >= n ? feat : [...feat, ...l.filter(a => !a.featured && (a.image || a.thumb))]).slice(0, n)
}

// Articoli con video (per la sezione "Video della settimana")
export function articoliConVideo(lang: Lang, n = 2): Articolo[] {
  return articoliByLang(lang).filter(a => a.video && (a.image || a.thumb)).slice(0, n)
}

// Ultimi articoli di una categoria (slug IT) per una data lingua
export function articoliByCategoriaLang(catSlug: string, lang: Lang, n = 4): Articolo[] {
  return tuttiArticoli().filter(a => a.lang === lang && a.category_slug === catSlug).slice(0, n)
}

// Le categorie di una lingua, ordinate per numero di articoli
export function categoriePrincipali(lang: Lang, n = 3): { cat: Categoria; articoli: Articolo[] }[] {
  const cats = tutteCategorie().filter(c => c.lang === lang)
  const withArts = cats
    .map(cat => ({ cat, articoli: tuttiArticoli().filter(a => a.lang === lang && a.category_slug === cat.slug) }))
    .filter(x => x.articoli.length >= 3)
    .sort((a, b) => b.articoli.length - a.articoli.length)
  return withArts.slice(0, n)
}
