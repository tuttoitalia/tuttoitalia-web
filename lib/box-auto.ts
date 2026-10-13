import { tuttiEventi, eventiConArchivio, type Evento } from './eventi'
import type { Articolo } from './content'

// Box evento AUTOMATICO per gli articoli senza box scelto nel gestionale: cerca nel
// calendario gli eventi in programma di cui l'articolo parla. Un evento e' "suo" se:
//  - il nome dell'artista/spettacolo (titolo evento prima di " - " o ":") e' nel titolo;
//  - la citta' dell'evento (in qualsiasi lingua) e' citata nell'articolo;
//  - la DATA dell'evento e' scritta nel testo ("26 gennaio", "26. Januar", "26.01.2027"...);
//  - l'articolo e' uscito prima dell'evento, al massimo ~13 mesi prima (e se piu' di
//    ~6 mesi prima deve citare anche l'anno): cosi' le foto di un concerto del 2015 o
//    l'annuncio del tour dell'anno scorso non si agganciano al tour nuovo.
// Piu' date dello stesso tour citate nell'articolo -> il box le mostra tutte.
// Solo eventi in SVIZZERA: il calendario contiene anche le date estere dei tour mondiali,
// e un articolo che elenca il tour (Toronto, Montreal...) agganciava Toronto al posto di
// Losanna e Zurigo (13.10.2026).
// Il nome puo' stare nel titolo anche solo col cognome ("Brignano ribalta..." per l'evento
// "Enrico Brignano"), purche' il nome completo sia nel testo.

const norm = (s: string | null | undefined) =>
  (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

const CITTA: Record<string, string[]> = {
  zurigo: ['zurigo', 'zurich', 'zuerich'],
  berna: ['berna', 'bern', 'berne'],
  basilea: ['basilea', 'basel', 'bale'],
  ginevra: ['ginevra', 'geneve', 'geneva', 'genf'],
  losanna: ['losanna', 'lausanne'],
  lucerna: ['lucerna', 'luzern', 'lucerne'],
  'san gallo': ['san gallo', 'st gallen', 'saint gall', 'sankt gallen'],
  friburgo: ['friburgo', 'fribourg', 'freiburg'],
  neuchatel: ['neuchatel', 'neuenburg'],
  bienne: ['bienne', 'biel'],
  sciaffusa: ['sciaffusa', 'schaffhausen', 'schaffhouse'],
}
const MESI = [
  ['gennaio', 'januar', 'janvier', 'january', 'jan'], ['febbraio', 'februar', 'fevrier', 'february', 'feb'],
  ['marzo', 'marz', 'maerz', 'mars', 'march'], ['aprile', 'april', 'avril'], ['maggio', 'mai', 'may'],
  ['giugno', 'juni', 'juin', 'june'], ['luglio', 'juli', 'juillet', 'july'], ['agosto', 'august', 'aout'],
  ['settembre', 'september', 'septembre', 'sept'], ['ottobre', 'oktober', 'octobre', 'october', 'okt', 'oct'],
  ['novembre', 'november', 'nov'], ['dicembre', 'dezember', 'decembre', 'december', 'dez', 'dec'],
]
const GIORNO = 864e5

function citaData(testo: string, iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  const ms = MESI[m - 1].join('|'), dd = `0?${d}`
  return new RegExp(
    `(^| )${dd}(er|st|nd|rd|th)? (${ms})( |$)` +       // 26 gennaio / 26. Januar / 1er mars
    `|(^| )(${ms}) ${dd}( |$)` +                          // January 26
    `|(^| )${dd} 0?${m} (${y}|${y % 100})( |$)`,          // 26.01.2027 / 26/1/27
  ).test(testo)
}

const cache = new Map<string, Evento[]>()

export function eventiDellArticolo(a: Articolo): Evento[] {
  if (cache.has(a.slug)) return cache.get(a.slug)!
  const out: Evento[] = []
  const uscita = (a.date || '').slice(0, 10)
  if (uscita) {
    const oggi = new Date().toISOString().slice(0, 10)
    const titolo = ` ${norm(a.title)} `
    const grezzo = `${a.title} ${a.subtitle || ''} ${(a.body || '').replace(/<[^>]+>/g, ' ')}`
    const testo = ` ${norm(grezzo)} `
    for (const e of tuttiEventi()) {
      if (!e.date || e.date < oggi || e.date < uscita) continue
      if (e.country !== 'Svizzera') continue
      const giorni = (Date.parse(e.date) - Date.parse(uscita)) / GIORNO
      // i tour si annunciano anche un anno e mezzo prima (Ramazzotti: ottobre 2026 per marzo 2028)
      if (giorni > 600) continue
      const nome = norm(e.title.split(/\s[-–:|]\s|:/)[0])
      if (nome.length < 4) continue
      const cognome = nome.split(' ').pop() || ''
      const nelTitolo = titolo.includes(` ${nome} `)
        || (cognome.length >= 5 && nome.includes(' ') && titolo.includes(` ${cognome} `) && testo.includes(` ${nome} `))
      if (!nelTitolo) continue
      const citta = norm(e.city)
      if (!citta || !(CITTA[citta] || [citta]).some(c => testo.includes(` ${c} `))) continue
      if (!citaData(testo.trim(), e.date)) continue
      if (giorni > 200 && !testo.includes(` ${e.date.slice(0, 4)} `)) continue
      out.push(e)
    }
    out.sort((x, y) => (x.date || '').localeCompare(y.date || ''))
  }
  cache.set(a.slug, out)
  return out
}

/**
 * L'articolo annuncia un evento ANCORA IN PROGRAMMA di cui tuttoItalia e' Official Media Partner?
 * Stessa regola delle pagine articolo: se la redazione ha scelto un box nel gestionale vale
 * l'evento scelto (solo se non e' gia' passato), altrimenti il box automatico (eventiDellArticolo).
 * Serve alle rubriche per mettere in evidenza queste notizie.
 */
export function articoloMediaPartner(a: Articolo): boolean {
  const box = a.box_cta
  if (box) {
    if (box.tipo !== 'evento' || !box.evento_id) return false
    const ev = eventiConArchivio().find(e => e.id === box.evento_id)
    return !!ev && ev.mediaPartner && !ev.passato
  }
  return eventiDellArticolo(a).some(e => e.mediaPartner)
}
