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
  }
  return cache!
}

/** Testo alternativo della foto nella lingua chiesta (poi italiano, poi qualsiasi), o null. */
export function altFoto(url: string, lang: string): string | null {
  const m = tutte()[url]
  if (!m) return null
  return (m as Record<string, string | undefined>)[lang] || m.it || m.de || m.fr || m.en || null
}

/** Parole chiave della foto (lingua dell'articolo di partenza). */
export const paroleFoto = (url: string): string[] => tutte()[url]?.p || []
