// Prova a metà sulle pagine argomento (/tags/<slug>), decisa da Cirano il 26.10.2026: metà delle
// pagine con la variante B (testata d'argomento con card), metà con la C (cronologia per mese).
// La metà la decide lo slug, sempre uguale: la stessa pagina resta nella stessa variante a ogni
// build. Lo STESSO calcolo è nel gestionale (tuttoitalia-platform, src/lib/test-tag.ts), che
// mostra i risultati in /admin/sito/tag/test: non cambiarne uno senza l'altro.
export type VarianteTag = 'B' | 'C'
export const TEST_TAG_INIZIO = '2026-10-26'

export function varianteTag(slug: string): VarianteTag {
  // FNV-1a a 32 bit: distribuisce bene anche slug quasi uguali
  let h = 0x811c9dc5
  for (let i = 0; i < slug.length; i++) { h ^= slug.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 }
  return h % 2 === 0 ? 'B' : 'C'
}
