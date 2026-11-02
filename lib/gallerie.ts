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
}

let cache: Galleria[] | null = null

export function tutteGallerie(): Galleria[] {
  if (cache) return cache
  try {
    cache = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'gallerie.json'), 'utf-8')) as Galleria[]
  } catch { cache = [] }
  return cache
}

export const galleriaBySlug = (slug: string) => tutteGallerie().find(g => g.slug === slug)
export const galleriePerEvento = (eventoId: string) => tutteGallerie().filter(g => g.eventoId === eventoId)

export function dataGalleria(d: string | null): string {
  if (!d) return ''
  return new Date(`${d}T12:00:00`).toLocaleDateString('it-CH', { day: 'numeric', month: 'long', year: 'numeric' })
}
