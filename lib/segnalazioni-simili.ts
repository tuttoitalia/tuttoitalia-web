// Stesso confronto dei nomi del gestionale (tuttoitalia-platform/src/lib/segnalazioni.ts): serve alla
// pagina /segnala-evento per avvisare PRIMA dell'invio che l'evento e' gia' nel calendario.

const PAROLE_VUOTE = new Set([
  'the', 'and', 'live', 'tour', 'concerto', 'concert', 'konzert', 'in', 'di', 'del', 'della', 'il', 'la', 'lo', 'le', 'gli', 'e',
  'a', 'al', 'da', 'con', 'per', 'show', 'special', 'guest', 'presents', 'present', 'feat', 'ft', 'world', 'europe', 'european',
  '2025', '2026', '2027', '2028', 'zurigo', 'zurich', 'zuerich', 'ch', 'svizzera', 'schweiz', 'suisse',
])

const normalizza = (s: string | null | undefined) =>
  (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

const parole = (s: string | null | undefined) => normalizza(s).split(' ').filter(p => p.length >= 3 && !PAROLE_VUOTE.has(p))

/** Due nomi di evento parlano probabilmente dello stesso artista/spettacolo. */
export function nomiSimili(a: string | null | undefined, b: string | null | undefined): boolean {
  const na = normalizza(a), nb = normalizza(b)
  if (!na || !nb) return false
  if (na === nb) return true
  if (na.length >= 4 && nb.includes(na)) return true
  if (nb.length >= 4 && na.includes(nb)) return true
  const pa = new Set(parole(a)), pb = parole(b)
  const comuni = pb.filter(p => pa.has(p))
  if (!comuni.length) return false
  if (comuni.some(p => p.length >= 5)) return true
  return comuni.length / Math.min(pa.size, new Set(pb).size) >= 0.5
}

/** Evento del calendario ridotto all'osso per il controllo nel modulo. */
export type EventoControllo = { t: string; d: string; c: string | null; v: string | null; s: string }
