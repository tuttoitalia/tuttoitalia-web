// Archivio: tutti gli articoli per anno e tutti i tag indicizzabili in un indice A-Z.
// Serve a Google (e ai lettori) per arrivare a OGNI pagina in due clic dalla home:
// a ottobre 2026 Search Console aveva ~100 articoli e ~640 tag "Rilevata, ma
// attualmente non indicizzata", raggiungibili solo dalla sitemap o da pagine profonde.
import { tuttiArticoli, tutteTag, tagIndicizzabile, linguaTag, type Articolo, type Tag, type Lang } from './content'

// lang facoltativo: senza, tutte le lingue (pagine italiane /archivio, /tags); con 'de' | 'fr' | 'en'
// solo gli articoli (o i tag degli articoli) in quella lingua (/de/archivio, /de/tags...).
const inLingua = (a: Articolo, lang?: Lang) => !lang || a.lang === lang

export function anniArchivio(lang?: Lang): { anno: string; n: number }[] {
  const c = new Map<string, number>()
  for (const a of tuttiArticoli()) {
    if (!inLingua(a, lang)) continue
    const y = (a.date || '').slice(0, 4)
    if (/^\d{4}$/.test(y)) c.set(y, (c.get(y) || 0) + 1)
  }
  return [...c.entries()].sort((x, y) => y[0].localeCompare(x[0])).map(([anno, n]) => ({ anno, n }))
}

// Articoli di un anno raggruppati per mese (12 -> 1), piu' recenti prima.
export function articoliAnno(anno: string, lang?: Lang): { mese: number; arts: Articolo[] }[] {
  const per = new Map<number, Articolo[]>()
  for (const a of tuttiArticoli()) {
    if ((a.date || '').slice(0, 4) !== anno || !inLingua(a, lang)) continue
    const m = Number((a.date || '').slice(5, 7)) || 1
    if (!per.has(m)) per.set(m, [])
    per.get(m)!.push(a)
  }
  return [...per.entries()].sort((x, y) => y[0] - x[0]).map(([mese, arts]) => ({ mese, arts }))
}

// Tag con pagina indicizzabile, raggruppati per iniziale (A-Z, poi "#" per cifre e altro).
// Con lang: solo i tag usati da almeno un articolo in quella lingua (piu' i tag "artista +
// citta'" di quella lingua, lib/content.ts: linguaTag).
export function tagIndice(lang?: Lang): { lettera: string; tags: Tag[] }[] {
  let usati: Set<string> | null = null
  if (lang) {
    usati = new Set<string>()
    for (const a of tuttiArticoli()) if (a.lang === lang) for (const t of a.tags || []) if (t?.slug) usati.add(t.slug)
  }
  const per = new Map<string, Tag[]>()
  for (const t of tutteTag()) {
    if (!tagIndicizzabile(t)) continue
    if (lang && usati && !usati.has(t.slug) && linguaTag(t.slug) !== lang) continue
    const iniz = (t.name || t.slug).normalize('NFD').replace(/[̀-ͯ]/g, '').charAt(0).toUpperCase()
    const l = /[A-Z]/.test(iniz) ? iniz : '#'
    if (!per.has(l)) per.set(l, [])
    per.get(l)!.push(t)
  }
  for (const v of per.values()) v.sort((a, b) => a.name.localeCompare(b.name, lang || 'it'))
  return [...per.entries()].sort((a, b) => (a[0] === '#' ? 1 : b[0] === '#' ? -1 : a[0].localeCompare(b[0]))).map(([lettera, tags]) => ({ lettera, tags }))
}

export const MESI = ['', 'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre']
export const MESI_L: Record<Lang, string[]> = {
  it: MESI,
  de: ['', 'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  fr: ['', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
  en: ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
