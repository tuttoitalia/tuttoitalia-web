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

export function tuttiArticoli(): Articolo[] {
  if (!_art) _art = read<Articolo[]>('articoli.json').filter(a => a.body && a.title)
  return _art
}
export function tutteCategorie(): Categoria[] {
  if (!_cat) _cat = read<Categoria[]>('categorie.json')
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
