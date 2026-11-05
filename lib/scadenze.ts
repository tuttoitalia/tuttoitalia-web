// Tipi per lib/scadenze.mjs (la logica sta li': la usa anche scripts/build-search-index.mjs)
import { articoloScaduto as scaduto, dateNelTesto as date } from './scadenze.mjs'

export type ArticoloPerScadenza = { title: string; subtitle?: string | null; body?: string | null; date: string; category_slug?: string | null; rilevante_fino?: string | null }

/** Date citate nel testo (timestamp UTC a mezzanotte). */
export const dateNelTesto: (testo: string, pubISO: string) => number[] = date
/** true se l'articolo annunciava un appuntamento ormai passato o ha superato «Rilevante fino al». */
export const articoloScaduto: (a: ArticoloPerScadenza, oggi?: Date) => boolean = scaduto
