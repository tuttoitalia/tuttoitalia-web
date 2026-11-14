import '@/lib/primo-del-mese'
import fs from 'fs'
import path from 'path'

// Gallerie fotografiche degli eventi (www.tuttoitalia.ch/foto). Le prime 5 vengono dal vecchio
// sito su Base44, trascritte il 19.10.2026: foto copiate su https://media.tuttoitalia.ch/base44/.
// Dati in content/gallerie.json (generato da D:\Claude Code\migrazione-base44\genera-gallerie.mjs).

export type Galleria = {
  slug: string
  titolo: string
  descrizione: string | null
  fotografo: string | null
  /** AAAA-MM-GG */
  data: string | null
  luogo: string | null
  /** id Supabase dell'evento collegato (scheda /eventi/<slug>) */
  eventoId: string | null
  copertina: string | null
  foto: string[]
  parole: string[]
  /** creata nel gestionale senza articolo («Crea galleria», tabella web_gallerie): esce in tutte e 4 le lingue */
  gestionale?: boolean
  /** slug dei fotografi (content/fotografi.json) */
  fotografi?: string[]
  /** pagina Foto: auto (10 foto o piu'), sempre, mai (le «mai» qui non arrivano) */
  visibilita?: 'auto' | 'sempre' | 'mai'
  /** titolo e descrizione tradotti da scripts/gallerie-gestionale.mjs */
  traduzioni?: Partial<Record<'de' | 'fr' | 'en', { titolo: string; descrizione: string | null }>>
  /** titolo per Google e meta description per lingua («Genera tag, SEO e meta» nel gestionale) */
  seo?: Partial<Record<'it' | 'de' | 'fr' | 'en', { titolo: string | null; meta: string | null }>>
  /** tag (testo alternativo) di ogni foto nelle 4 lingue, per URL */
  alt?: Record<string, Partial<Record<'it' | 'de' | 'fr' | 'en', string>>>
  /** parole chiave della galleria (meta keywords e tag della pagina) */
  chiave?: string[]
  /** id dell'articolo collegato nel gestionale (italiano): le foto escono anche nell'articolo, in tutte le sue lingue */
  articoloId?: string | null
}

let cache: Galleria[] | null = null

export function tutteGallerie(): Galleria[] {
  if (cache) return cache
  try {
    cache = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'gallerie.json'), 'utf-8')) as Galleria[]
  } catch { cache = [] }
  // piu' quelle create nel gestionale (scripts/gallerie-gestionale.mjs); quelle scelte «Mai» restano fuori dal sito
  try {
    const nuove = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'gallerie-gestionale.json'), 'utf-8')) as Galleria[]
    const slug = new Set(cache.map(g => g.slug))
    cache = [...cache, ...nuove.filter(g => g.visibilita !== 'mai' && !slug.has(g.slug))]
  } catch { /* file assente: solo le gallerie del vecchio sito */ }
  return cache
}

/** Titolo, descrizione e percorso della galleria nella lingua della pagina (italiano se manca la traduzione). */
export function galleriaInLingua(g: Galleria, lang: string): { titolo: string; descrizione: string | null; href: string } {
  const t = lang !== 'it' ? g.traduzioni?.[lang as 'de' | 'fr' | 'en'] : undefined
  const pref = g.gestionale && lang !== 'it' ? `/${lang}` : ''
  return { titolo: t?.titolo || g.titolo, descrizione: t ? t.descrizione : g.descrizione, href: `${pref}/foto/${g.slug}` }
}

export const galleriaBySlug = (slug: string) => tutteGallerie().find(g => g.slug === slug)
export const galleriePerEvento = (eventoId: string) => tutteGallerie().filter(g => g.eventoId === eventoId)

export function dataGalleria(d: string | null): string {
  if (!d) return ''
  return new Date(`${d}T12:00:00`).toLocaleDateString('it-CH', { day: 'numeric', month: 'long', year: 'numeric' })
}
