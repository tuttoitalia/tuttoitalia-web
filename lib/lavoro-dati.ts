// Offerte di lavoro presenti al momento del build (scripts/sync-lavoro.mjs). Solo server.
import offerteJson from '@/content/lavoro.json'
import type { Offerta } from '@/lib/lavoro'
import { senzaTrattinoDeep } from './senza-trattino.mjs'

const offerte = senzaTrattinoDeep(offerteJson as unknown as Offerta[])

export function offerteStatiche(): Offerta[] {
  return offerte.filter(o => o.slug)
}
/** Versione leggera per la bacheca (senza descrizione): la pagina resta piccola. */
export function offerteLista(): Offerta[] {
  return offerteStatiche().map(({ descrizione: _d, ...o }) => { void _d; return o as Offerta })
}
export function offertaPerSlug(slug: string): Offerta | undefined {
  return offerteStatiche().find(o => o.slug === slug)
}
