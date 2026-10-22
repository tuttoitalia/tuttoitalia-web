import { tuttiEventi } from '@/lib/eventi'
import { imgW } from '@/lib/img'

// Locandine vere per l'area "Diventa Media Partner": eventi Official Media Partner non ancora
// svolti, uno per artista, le piu' vicine prima. Servono alle miniature e al muro dell'accesso.
export function posterMediaPartner(max = 8): { poster: { src: string; t: string }[]; nMP: number } {
  const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
  const futuri = tuttiEventi().filter(e => e.mediaPartner && ((e.endISO || '').slice(0, 10) || e.date || '') >= oggi)
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  const visti = new Set<string>()
  const poster: { src: string; t: string }[] = []
  for (const e of futuri) {
    const k = e.title.trim().toLowerCase()
    const src = e.locandina || e.image
    if (!src || visti.has(k)) continue
    visti.add(k)
    poster.push({ src: imgW(src, 480), t: e.title })
    if (poster.length >= max) break
  }
  return { poster, nMP: futuri.length }
}
