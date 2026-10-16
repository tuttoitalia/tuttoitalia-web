/**
 * Rete di sicurezza contro le congiunzioni evidenziate.
 *
 * Con la regola "mai una virgola prima o dopo la e" il modello, quando toglie la
 * virgola, tende a mettere in grassetto (o in corsivo) la "e" che ha corretto, per
 * mostrare la modifica: "musica <strong>e</strong> racconto". Nel testo pubblicato
 * una congiunzione da sola in grassetto non ha mai senso, quindi qui la formattazione
 * attorno a una congiunzione isolata viene tolta in modo meccanico, sia in HTML
 * (<strong>, <b>, <em>, <i>, <u>, <mark>) sia in markdown (**e**, __e__, *e*, _e_).
 * Copia di tuttoitalia-platform/src/lib/congiunzioni-evidenziate.ts: qui pulisce il corpo
 * degli articoli già salvati prima della correzione nel gestionale.
 */

const CONGIUNZIONI = '(?:e|ed|o|od|oppure|ma|und|oder|and|or|et|ou|y)'

// <strong>e</strong>, <b class="x"> ed </b>, anche annidati (<strong><em>e</em></strong>)
const R_HTML = new RegExp(`<(strong|b|em|i|u|mark)(?:\\s[^>]*)?>(\\s*)(${CONGIUNZIONI})(\\s*)<\\/\\1>`, 'gi')
// **e** / __e__ / *e* / _e_ fra spazi o punteggiatura
const R_MD = new RegExp(`(^|[\\s(«"“'])(\\*\\*|__|\\*|_)(${CONGIUNZIONI})\\2(?=$|[\\s.,;:!?)»"”'])`, 'gim')

export function senzaCongiunzioniEvidenziate(testo: string): string
export function senzaCongiunzioniEvidenziate(testo: string | null | undefined): string | null | undefined
export function senzaCongiunzioniEvidenziate(testo: string | null | undefined): string | null | undefined {
  if (typeof testo !== 'string' || testo === '') return testo
  let t = testo
  for (let i = 0; i < 4; i++) {
    const prima = t
    t = t.replace(R_HTML, '$2$3$4').replace(R_MD, '$1$3')
    if (t === prima) break
  }
  return t
}

/** Istruzione da mettere nei prompt che scrivono o correggono articoli. */
export const REGOLA_NO_CONGIUNZIONI_EVIDENZIATE =
  'Non mettere MAI in grassetto, corsivo o sottolineato una congiunzione (e, ed, o, und, and, et) '
  + 'né le parole che hai corretto: il testo restituito non deve segnalare le modifiche in nessun modo.'
