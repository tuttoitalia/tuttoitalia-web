import fs from 'fs'
import path from 'path'

// Descrizioni delle singole foto delle gallerie, nelle 4 lingue, con parole chiave.
// content/foto-meta.json, scritto da scripts/sync_nuovo_sito.mjs da foto_meta.galleria del gestionale
// (a mano o in automatico: tuttoitalia-platform/src/lib/tag-foto-cron.ts).
type Meta = { it?: string; de?: string; fr?: string; en?: string; p?: string[] }
let cache: Record<string, Meta> | null = null
const tutte = () => {
  if (!cache) {
    try { cache = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'foto-meta.json'), 'utf-8')) } catch { cache = {} }
    // piu' i tag delle foto delle gallerie senza articolo (content/gallerie-gestionale.json, «Genera» nel gestionale)
    try {
      for (const g of JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'gallerie-gestionale.json'), 'utf-8')) as { alt?: Record<string, Meta> }[]) {
        for (const [u, m] of Object.entries(g.alt || {})) if (!cache![u]) cache![u] = m
      }
    } catch { /* file assente */ }
  }
  return cache!
}

/** Testo alternativo della foto nella lingua chiesta (poi italiano, poi qualsiasi), o null. */
export function altFoto(url: string, lang: string): string | null {
  const m = tutte()[url]
  if (!m) return null
  return (m as Record<string, string | undefined>)[lang] || m.it || m.de || m.fr || m.en || null
}

// Punto di ritaglio scelto nel gestionale per le foto di galleria («Posiziona la foto», 16.11.2026):
// content/foto-fuoco.json { <url>: "x% y%" } da scripts/sync_nuovo_sito.mjs (foto_meta.fuoco degli articoli)
// piu' il campo fuoco delle gallerie senza articolo (content/gallerie-gestionale.json).
let fuochi: Record<string, string> | null = null
/** object-position scelto a mano per la foto, o null (allora vale FUOCO_BASE di lib/fuoco.ts). */
export function fuocoFoto(url: string): string | null {
  if (!fuochi) {
    try { fuochi = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'foto-fuoco.json'), 'utf-8')) } catch { fuochi = {} }
    try {
      for (const g of JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'gallerie-gestionale.json'), 'utf-8')) as { fuoco?: Record<string, string> }[]) {
        for (const [u, p] of Object.entries(g.fuoco || {})) if (!fuochi![u]) fuochi![u] = p
      }
    } catch { /* file assente */ }
  }
  const p = fuochi![url]
  return typeof p === 'string' && /^\d{1,3}% \d{1,3}%$/.test(p) ? p : null
}

/** Parole chiave della foto (lingua dell'articolo di partenza). */
export const paroleFoto = (url: string): string[] => tutte()[url]?.p || []
