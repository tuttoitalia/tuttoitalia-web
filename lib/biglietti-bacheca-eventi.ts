// Eventi futuri per la bacheca biglietti: solo i campi che servono al modulo (pagina statica).
import { tuttiEventi } from '@/lib/eventi'
import type { EventoBacheca } from '@/components/community/BachecaBiglietti'

export function eventiBacheca(): EventoBacheca[] {
  const oggi = new Date().toISOString().slice(0, 10)
  return tuttiEventi()
    .filter(e => e.date && e.date >= oggi && e.stato !== 'Annullato')
    .map(e => ({ id: e.id, slug: e.slug, title: e.title, date: e.date!, city: e.city, venue: e.venue }))
}
