// Logica in .mjs dal 06.11.2026: la usa anche scripts/build-search-index.mjs (Continua con la lettura).
// Articoli "scaduti": annunciano un appuntamento (evento, scadenza di un bando, concorso)
// la cui data e' gia' passata. Non devono occupare la prima pagina (home), anche se
// restano online e raggiungibili dalle rubriche e dalla ricerca.
//
// Regola: si leggono le date nel TITOLO e nel SOTTOTITOLO (il corpo cita spesso date
// storiche o di contorno). Si prende la data piu' lontana citata. L'articolo e' scaduto se:
//   - quella data e' prima di oggi, E
//   - l'articolo era un ANNUNCIO: la data e' uguale o successiva al giorno di pubblicazione.
// Un resoconto ("ieri sera all'Hallenstadion...") cita date anteriori alla pubblicazione e
// quindi NON e' scaduto: resta in prima pagina finche' e' recente come ogni notizia.

/** @type {Record<string, number>} */
const MESI = {
  // it
  gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6, luglio: 7, agosto: 8,
  settembre: 9, ottobre: 10, novembre: 11, dicembre: 12,
  // de
  januar: 1, jänner: 1, februar: 2, märz: 3, maerz: 3, april: 4, mai: 5, juni: 6, juli: 7,
  august: 8, oktober: 10, dezember: 12,
  // fr
  janvier: 1, février: 2, fevrier: 2, mars: 3, avril: 4, juin: 6, juillet: 7, août: 8, aout: 8,
  septembre: 9, octobre: 10, décembre: 12, decembre: 12,
  // en
  january: 1, february: 2, march: 3, may: 5, june: 6, july: 7, september: 9, october: 10,
  november: 11, december: 12,
}
const NOMI = Object.keys(MESI).sort((a, b) => b.length - a.length).join('|')

// "23 agosto", "23 agosto 2026", "1° ottobre", "1er août", "23. August 2026"
const RE_GIORNO_MESE = new RegExp(`(?<![\\p{L}\\d])(\\d{1,2})(?:°|º|er|\\.)?\\s+(${NOMI})(?:\\s+(\\d{4}))?(?![\\p{L}])`, 'giu')
// "August 23", "August 23, 2026"
const RE_MESE_GIORNO = new RegExp(`(?<![\\p{L}])(${NOMI})\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?(?![\\p{L}\\d])`, 'giu')
// "23.08.2026", "23/08/2026", "08.01.27"
const RE_NUMERICA = /(?<!\d)(\d{1,2})[./](\d{1,2})[./](\d{4}|\d{2})(?!\d)/g

/** @param {Date} d */
const giorno = (d) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())

/** @param {number} y @param {number} m @param {number} d @returns {number | null} */
function valida(y, m, d) {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 2000 || y > 2100) return null
  const t = Date.UTC(y, m - 1, d)
  return new Date(t).getUTCDate() === d ? t : null
}

// Anno mancante ("23 agosto"): quello della pubblicazione; se cosi' la data cadesse
// molto prima della pubblicazione, e' l'anno dopo (a dicembre si annuncia gennaio).
/** @param {number} m @param {number} d @param {number | null} anno @param {number} pub @returns {number | null} */
function conAnno(m, d, anno, pub) {
  if (anno) return valida(anno, m, d)
  const y = new Date(pub).getUTCFullYear()
  const t = valida(y, m, d)
  if (t == null) return null
  return t < pub - 60 * 86400000 ? valida(y + 1, m, d) : t
}

/** Date citate nel testo (timestamp UTC a mezzanotte). */
/** @param {string} testo @param {string} pubISO @returns {number[]} */
export function dateNelTesto(testo, pubISO) {
  const pub = giorno(new Date(pubISO))
  if (!Number.isFinite(pub)) return []
  /** @type {number[]} */
  const out = []
  const t = testo || ''
  for (const m of t.matchAll(RE_GIORNO_MESE)) {
    const v = conAnno(MESI[m[2].toLowerCase()], Number(m[1]), m[3] ? Number(m[3]) : null, pub)
    if (v != null) out.push(v)
  }
  for (const m of t.matchAll(RE_MESE_GIORNO)) {
    const v = conAnno(MESI[m[1].toLowerCase()], Number(m[2]), m[3] ? Number(m[3]) : null, pub)
    if (v != null) out.push(v)
  }
  for (const m of t.matchAll(RE_NUMERICA)) {
    const y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])
    const v = valida(y, Number(m[2]), Number(m[1]))
    if (v != null) out.push(v)
  }
  return out
}

/** true se l'articolo annunciava un appuntamento ormai passato (fuori dalla prima pagina). */
// Film: la data e' l'USCITA in sala, poi il film resta in programmazione per settimane.
const GRAZIA_CINEMA_GIORNI = 28

/** @param {{ title: string; subtitle?: string | null; body?: string | null; date: string; category_slug?: string | null; rilevante_fino?: string | null }} a @param {Date} [oggi] @returns {boolean} */
export function articoloScaduto(a, oggi = new Date()) {
  // 1. «Rilevante fino al» scelto nel gestionale (Cirano, 23.10.2026): vince su tutto, nei due sensi
  if (a.rilevante_fino && /^\d{4}-\d{2}-\d{2}$/.test(a.rilevante_fino)) {
    const [y, m, d] = a.rilevante_fino.split('-').map(Number)
    return Date.UTC(y, m - 1, d) < giorno(oggi)
  }
  const pub = giorno(new Date(a.date))
  // 2. Date nel titolo e nel sottotitolo (regola di sempre)
  const date = dateNelTesto(`${a.title}\n${a.subtitle || ''}`, a.date)
  // 3. Scadenze dichiarate nel corpo: solo le date vicine a «entro», «scadenza», «termine»,
  //    «fino al», «iscrizioni», «candidature»... (nelle 4 lingue). Le altre date del corpo
  //    sono spesso storiche o di contorno e non contano.
  for (const m of (a.body || '').replace(/<[^>]+>/g, ' ').matchAll(RE_SCADENZA)) date.push(...dateNelTesto(m[1], a.date))
  if (!date.length) return false
  const ultima = Math.max(...date)
  const grazia = /cinema|kino/i.test(a.category_slug || '') ? GRAZIA_CINEMA_GIORNI * 86400000 : 0
  return ultima + grazia < giorno(oggi) && ultima >= pub
}

// «entro il 26 settembre 2026», «scadenza: 30.10.2026», «bis zum 26. September», «avant le 26 septembre»
const RE_SCADENZA = /(?:entro|scadenza|scade|termine|fino al|non oltre|iscrizion\w*|candidatur\w*|domand\w* (?:vanno|vann\w*|entro)|bis (?:zum|spätestens|am)|frist|anmeldeschluss|einsendeschluss|avant le|jusqu'au|date limite|délai|deadline|by|until|closing date)\s*[:,]?\s*([^.;\n]{0,40})/giu
