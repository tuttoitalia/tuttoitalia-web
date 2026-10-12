// Nome dell'artista a partire dal titolo di un evento, e confronto fra nomi.
//
// I titoli del calendario sono scritti a mano dai promoter: "Nino D'Angelo - I miei
// meravigliosi anni '80 ...bis!", "Eine Hommage an Ludovico Einaudi", "IL VOLO - World Tour
// 2027", «Live – 50 Jahre Bühnenpräsenz» von und mit Massimo Rocchi. Le regole qui sotto
// nascono dai titoli reali di content/eventi.json e content/eventi-archivio.json
// (scripts/audit-artista.mjs li stampa tutti con il nome ricavato: rilanciarlo dopo ogni
// ritocco). Il nome serve a collegare l'evento a articoli, gallerie e date del tour.

import { TRATTINO_LUNGO } from './senza-trattino.mjs'

/** Minuscolo, senza accenti ne' apostrofi, solo lettere e cifre separate da uno spazio: base di ogni confronto. */
export function normNome(s: string): string {
  return (s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[‘’'`´]/g, '') // "D'Angelo", "D’Angelo" e "DAngelo" diventano la stessa cosa (come slugTag)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Il testo (gia' passato da normNome) contiene la frase come parole intere? */
export function contieneFrase(testoNorm: string, fraseNorm: string): boolean {
  return !!fraseNorm && (' ' + testoNorm + ' ').includes(' ' + fraseNorm + ' ')
}

/** Nome di una sola parola ("Zucchero", "Pupo", "Carmen"): puo' essere una parola comune, si tratta con piu' cautela. */
export function nomeDiUnaParola(nome: string): boolean {
  return normNome(nome).split(' ').filter(Boolean).length === 1
}

// Prima parte del titolo che NON e' il nome: "Masterclass: Consorzio Vini Asolo Montello",
// "Theaterabend: Benni Blues". Se il segmento prima del separatore e' una di queste parole
// generiche, il nome e' quello che segue.
const APERTURE_GENERICHE = new Set([
  'masterclass', 'theaterabend', 'abend', 'konzert', 'concerto', 'concert', 'serata', 'spettacolo',
  'show', 'live', 'workshop', 'festival', 'gala', 'evento', 'event', 'anteprima', 'presentazione',
  'conferenza', 'incontro', 'degustazione', 'teatro', 'theater', 'opera', 'musical',
])

// Formule di omaggio all'inizio: "Hommage à X", "Eine Hommage an X", "Omaggio a X",
// "Tributo a X", "Tribute to X", "A Tribute to X", "The Best Of X", "Das Beste von X".
// Sono spettacoli che celebrano X ma li eseguono altri musicisti: non sono dell'artista X
// (vedi eSpettacoloOmaggio).
const FORMULE_OMAGGIO: RegExp[] = [
  /^(?:(?:eine|ein|die|der|das|una|un|a)\s+)?(?:(?:grosse|große|grosser|großer|grande|great)\s+)?(?:hommage|omaggio|tributo|tribute|tribut|ehrung|reverenz)\s*(?:à|a|an|to|al|alla|allo|ai|agli|per|für|fuer|au|aux|de|di|du|für den|an den)?\s+(?:l['’]\s*|la\s+|il\s+|lo\s+|le\s+|den\s+|dem\s+|der\s+|die\s+|das\s+|the\s+)?/i,
  /^(?:the\s+)?(?:very\s+)?best\s+of\s+/i,
  /^das\s+beste\s+von\s+/i,
]
// Altre formule iniziali che non sono parte del nome: "Die grosse X Gala" (articolo + grosse),
// "Konzert von X".
const FORMULE_INIZIALI: RegExp[] = [
  ...FORMULE_OMAGGIO,
  /^(?:die|der|das)\s+(?:grosse|große|grosser|großer)\s+/i,
  /^(?:konzert|concerto|concert|show|recital|spettacolo)\s+(?:von|mit|con|with|by)\s+/i,
]

// Code che non fanno parte del nome: "Eros Ramazzotti Live", "Il Volo World Tour",
// "Ale e Franz RECITAL", "Giuseppe Verdi Gala", "Filippo Giardina 2026".
const CODE_FINALI: RegExp[] = [
  /\s+(?:19|20)\d{2}(?:\s*[/-]\s*(?:19|20)?\d{2})?$/,
  /\s+(?:(?:world|europe|european|summer|winter|italian|live|reunion|farewell|anniversary|final|best of)\s+)?tour$/i,
  /\s+(?:in\s+concerto|in\s+concert|in\s+konzert|open\s+air|live|recital|gala|show|konzert|concerto|concert|unplugged|acoustic)$/i,
  /\s+in\s+(?:duo|trio|quartet|quartetto|solo)\b.*$/i,
  /\s+(?:feat\.?|ft\.?|featuring)\s+.+$/i,
]

const PAROLINE = new Set(['il', 'lo', 'la', 'le', 'i', 'gli', 'di', 'de', 'del', 'della', 'dei', 'delle', 'e', 'ed', 'a', 'da', 'in', 'con', 'per', 'the', 'of', 'and', 'von', 'van', 'der', 'den', 'dem'])

// "IL VOLO" -> "Il Volo". Solo se il titolo e' tutto maiuscolo: "ABBA", "AC/DC" (<= 4 lettere) restano come sono.
function maiuscoleMorbide(s: string): string {
  const lettere = s.replace(/[^\p{L}]/gu, '')
  if (lettere.length <= 4 || lettere !== lettere.toUpperCase() || lettere === lettere.toLowerCase()) return s
  return s.toLowerCase().split(' ')
    .map((p, i) => (i > 0 && PAROLINE.has(p)) ? p : p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ')
}

// il trattino lungo e' costruito dal codice (TRATTINO_LUNGO): nel repo non deve comparire
const SEPARATORI = new RegExp(String.raw`\s+[-–${TRATTINO_LUNGO}]\s+|:\s+|\s+\|\s+`)
const BORDI = new RegExp(String.raw`^[\s,;:.!?\-–${TRATTINO_LUNGO}"]+|[\s,;:.!?\-–${TRATTINO_LUNGO}"]+$`, 'g')

/**
 * Il titolo e' uno spettacolo di omaggio ("Eine Hommage an Ludovico Einaudi", "Tributo a Ennio
 * Morricone", "The Best Of Ennio Morricone")? Lo eseguono altri musicisti: ha le sue date e le
 * sue foto, che non vanno unite a quelle dell'artista omaggiato.
 */
export function eSpettacoloOmaggio(titolo: string): boolean {
  const s = (titolo || '').replace(/[«»“”„"]/g, '').replace(/\s+/g, ' ').trim()
  return FORMULE_OMAGGIO.some(re => re.test(s))
}

/**
 * Nome dell'artista (o dello spettacolo, se non c'e' un artista) dal titolo di un evento.
 * Non restituisce mai una stringa vuota: nel dubbio ripiega sul titolo ripulito.
 * Con `tieniOmaggio` la formula di omaggio resta nel nome: e' il nome dello spettacolo
 * ("Eine Hommage an Ludovico Einaudi"), non quello dell'artista omaggiato.
 */
export function nomeArtistaDaTitolo(titolo: string, opzioni?: { tieniOmaggio?: boolean }): string {
  const originale = (titolo || '').replace(/\s+/g, ' ').trim()
  let s = originale

  // «Live – 50 Jahre Bühnenpräsenz» von und mit Massimo Rocchi: il nome e' dopo "von und mit"
  const vum = s.match(/\bvon\s+und\s+mit\s+(.+)$/i)
  if (vum) s = vum[1]

  s = s.replace(/[«»“”„"]/g, '').trim()

  // prima parte del titolo, prima di " - ", " – ", ": ", " | "
  const parti = s.split(SEPARATORI).map(p => p.trim()).filter(Boolean)
  if (parti.length) {
    s = parti[0]
    if (parti.length > 1 && APERTURE_GENERICHE.has(normNome(s))) s = parti[1]
  }

  // "(Basilea)", "[VIP]" in coda
  s = s.replace(/\s*[([][^)\]]*[)\]]\s*$/, '').trim()

  // formule iniziali e code finali, a ripetizione (un titolo ne puo' avere piu' d'una)
  for (let giro = 0; giro < 4; giro++) {
    const prima = s
    for (const re of FORMULE_INIZIALI) {
      if (opzioni?.tieniOmaggio && FORMULE_OMAGGIO.includes(re)) continue
      const t = s.replace(re, '').trim()
      if (t) s = t
    }
    for (const re of CODE_FINALI) {
      const t = s.replace(re, '').trim()
      if (t) s = t
    }
    if (s === prima) break
  }

  s = s.replace(BORDI, '').trim()
  return maiuscoleMorbide(s) || originale
}
