// Rete di sicurezza contro il trattino lungo (em dash, U+2014).
//
// Regola del titolare: il trattino lungo non deve comparire MAI sul sito (testi,
// titoli, meta, JSON-LD, RSS, sitemap, llms.txt, email, eventi, banner). I dati
// arrivano dal gestionale, da Base44 e da Webflow e possono contenerlo: questa
// funzione lo toglie in modo meccanico, sia da testo semplice sia da HTML.
// Il trattino medio (U+2013) e il trattino corto restano intatti.
//
// File JS puro (ESM) per poterlo importare sia dagli script Node (sync, export
// eventi, build-de, llms) sia da TypeScript (lib/content.ts e simili).
//
// Il carattere non e' scritto letterale in questo file apposta, cosi' il controllo
// `git grep` sul repo resta a zero.

const EM = String.fromCharCode(0x2014)
const ENT = /&(?:mdash|#0*8212|#x0*2014);/gi
// trattino lungo + eventuali spazi (anche non separabili) intorno
const S = '[ \\t\\u00a0]*'
const RE_EM = new RegExp(EM, 'g')
const RE_CIFRE = new RegExp(`(\\d)${S}${EM}${S}(?=\\d)`, 'g')
const RE_CONG = new RegExp(`${S}${EM}${S}(?=(?:e|ed|und|and|et|o|oder|or|ou)(?![\\p{L}\\p{N}]))`, 'giu')
// a inizio riga, dopo un tag di apertura o dopo punteggiatura: sparisce
const RE_DOPO = new RegExp(`(^|\\n|<[a-zA-Z][^>]*>|[.,;:!?(\\[«"„“'])(${S})${EM}${S}`, 'g')
// a fine riga, prima di un tag di chiusura o prima di punteggiatura: sparisce
const RE_PRIMA = new RegExp(`${S}${EM}${S}(?=$|\\r?\\n|<\\/|<br|[.,;:!?)\\]»"”])`, 'g')
const RE_RESTO = new RegExp(`${S}${EM}${S}`, 'g')
// dopo un'etichetta in grassetto ("<strong>Lugano</strong> — cinema"): due punti
const RE_ETICHETTA = new RegExp(`(<\/(?:strong|b)>)${S}${EM}${S}`, 'gi')

/**
 * Toglie il trattino lungo da una stringa (testo o HTML).
 * @param {string} s
 * @returns {string}
 */
export function senzaTrattino(s) {
  if (typeof s !== 'string' || !s) return s
  let t = s.indexOf('&') >= 0 ? s.replace(ENT, EM) : s
  if (t.indexOf(EM) < 0) return t
  // segnaposto per valore vuoto: solo il trattino lungo -> trattino corto
  if (t.trim() === EM) return t.replace(EM, '-')
  t = t
    .replace(RE_CIFRE, '$1-')
    .replace(RE_CONG, ' ')
    .replace(RE_DOPO, '$1$2')
    .replace(RE_PRIMA, '')
    .replace(RE_ETICHETTA, '$1: ')
  if (t.indexOf(EM) < 0) return t
  // stringa breve con un solo trattino (titolo, etichetta): "A — B" -> "A: B"
  const n = (t.match(RE_EM) || []).length
  if (n === 1 && t.length <= 140 && t.indexOf('<') < 0 && t.indexOf('\n') < 0) {
    return t.replace(RE_RESTO, ': ')
  }
  // incisi e separatori nel testo lungo: "a — b — c" -> "a, b, c"
  return t.replace(RE_RESTO, ', ').replace(/,(\s*,)+/g, ',')
}

/**
 * Applica senzaTrattino a ogni stringa dentro un valore JSON (oggetti, array).
 * Le chiavi non vengono toccate.
 * @template T
 * @param {T} v
 * @returns {T}
 */
export function senzaTrattinoDeep(v) {
  if (typeof v === 'string') return /** @type {any} */ (senzaTrattino(v))
  if (Array.isArray(v)) {
    for (let i = 0; i < v.length; i++) v[i] = senzaTrattinoDeep(v[i])
    return v
  }
  if (v && typeof v === 'object') {
    const o = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (v))
    for (const k of Object.keys(o)) o[k] = senzaTrattinoDeep(o[k])
    return v
  }
  return v
}

/** Istruzione da aggiungere ai prompt verso i modelli che scrivono testi per il sito. */
/** Il carattere stesso, per le regex che devono ancora riconoscerlo nei dati grezzi. */
export const TRATTINO_LUNGO = EM

export const ISTRUZIONE_NO_TRATTINO =
  'Non usare mai il trattino lungo (em dash): al suo posto usa due punti, una virgola, le parentesi oppure spezza la frase. Non mettere mai una virgola prima di "e", "ed", "und", "and", "et".'
