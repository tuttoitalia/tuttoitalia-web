import { tuttiEventi } from '@/lib/eventi'
import type { EventoControllo } from '@/lib/segnalazioni-simili'

/** Eventi in programma (alla build) per l'avviso «gia' nel calendario» di /segnala-evento. Solo lato server. */
export function eventiPerControllo(): EventoControllo[] {
  return tuttiEventi().filter(e => e.date).map(e => ({ t: e.title, d: e.date!.slice(0, 10), c: e.city, v: e.venue, s: e.slug }))
}
