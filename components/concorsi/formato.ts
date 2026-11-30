// Funzioni PURE di presentazione dei concorsi (nessun fs): le usano sia le pagine (server) sia il
// modulo (client). Date e orari sono sempre nel fuso di Zurigo, a prescindere da dove gira il build
// o dove si trova chi legge. I nomi dei mesi sono scritti qui e non vengono dai dati locali del
// browser (ICU): cosi' server e client producono lo stesso testo e non c'e' disallineamento in idratazione.
import { giornoOrd } from '@/lib/primo-del-mese'
import type { ConcorsoPubblico, Premio, VincitorePubblico } from './tipi'
import { TP } from './lingua'

export type LangConc = 'it' | 'de' | 'fr' | 'en'

export const FUSO = 'Europe/Zurich'

/** Sotto questa larghezza (px) un'immagine non si ingrandisce nel riquadro: resta piccola su sfondo neutro. */
export const LARGHEZZA_IMMAGINE_PICCOLA = 400

const MESI: Record<LangConc, string[]> = {
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
const GIORNI: Record<LangConc, string[]> = {
  it: ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'],
  de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
  fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}
const SIGLA_GIORNO = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

type Parti = { y: number; m: number; d: number; hh: number; mm: number; wd: number }

/** Anno, mese, giorno, ora, minuti e giorno della settimana di un istante, nel fuso di Zurigo. */
export function partiZurigo(quando: string | number | Date | null | undefined): Parti | null {
  if (quando == null || quando === '') return null
  const dt = quando instanceof Date ? quando : new Date(quando)
  if (Number.isNaN(dt.getTime())) return null
  try {
    const f = new Intl.DateTimeFormat('en-GB', {
      timeZone: FUSO, year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', hourCycle: 'h23', weekday: 'short',
    })
    const p: Record<string, string> = {}
    for (const x of f.formatToParts(dt)) p[x.type] = x.value
    return {
      y: Number(p.year), m: Number(p.month), d: Number(p.day),
      hh: Number(p.hour) % 24, mm: Number(p.minute), wd: Math.max(0, SIGLA_GIORNO.indexOf(p.weekday)),
    }
  } catch { return null }
}

/** Giorno di calendario (YYYY-MM-DD) di un istante, nel fuso di Zurigo. */
export function giornoZurigo(quando: string | number | Date): string {
  const p = partiZurigo(quando)
  return p ? `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}` : ''
}

function dataTesto(y: number, m: number, d: number, wd: number | null, lang: LangConc, conGiorno: boolean): string {
  const mese = MESI[lang][m - 1] || ''
  const g = conGiorno && wd != null ? `${GIORNI[lang][wd]} ` : ''
  if (lang === 'de') return `${g}${d}. ${mese} ${y}`
  if (lang === 'en') return `${g}${giornoOrd(d, lang)} ${mese} ${y}`
  if (lang === 'fr') return `${g}${d === 1 ? '1er' : d} ${mese} ${y}`
  return `${g}${giornoOrd(d, lang)} ${mese} ${y}`
}

/** "22 ottobre 2026" (o "giovedì 22 ottobre 2026" con conGiorno). Stringa vuota se la data non e' valida. */
export function fmtData(iso: string | null | undefined, lang: LangConc = 'it', conGiorno = false): string {
  const p = partiZurigo(iso)
  return p ? dataTesto(p.y, p.m, p.d, p.wd, lang, conGiorno) : ''
}

/** "12:30" nel fuso di Zurigo, oppure '' se la data non e' valida o l'ora e' mezzanotte
 *  (un orario 00:00 vuol dire quasi sempre "ora non indicata": meglio non scriverlo). */
export function fmtOra(iso: string | null | undefined): string {
  const p = partiZurigo(iso)
  if (!p || (p.hh === 0 && p.mm === 0)) return ''
  return `${String(p.hh).padStart(2, '0')}:${String(p.mm).padStart(2, '0')}`
}

/** "giovedì 22 ottobre 2026 alle 12:30"; senza l'ora se non c'e'. */
export function fmtDataOra(iso: string | null | undefined, lang: LangConc = 'it', conGiorno = true): string {
  const d = fmtData(iso, lang, conGiorno)
  if (!d) return ''
  const o = fmtOra(iso)
  if (!o) return d
  if (lang === 'de') return `${d}, ${o} Uhr`
  if (lang === 'fr') return `${d} à ${o}`
  if (lang === 'en') return `${d} at ${o}`
  return `${d} alle ${o}`
}

/** Data di calendario senza fuso (data_evento, YYYY-MM-DD). */
export function fmtDataEvento(ymd: string | null | undefined, lang: LangConc = 'it', conGiorno = false): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd || '')
  if (!m) return ''
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3])
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return ''
  // giorno della settimana calcolato in UTC: la data di calendario non dipende dal fuso
  const wd = new Date(Date.UTC(y, mo - 1, d)).getUTCDay()
  return dataTesto(y, mo, d, wd, lang, conGiorno)
}

/** Etichetta del premio per le card: il sottotitolo del concorso ("2 BIGLIETTI PER LA PARTITA"), altrimenti il primo premio. */
export function etichettaPremio(c: Pick<ConcorsoPubblico, 'sottotitolo' | 'premi'>): string {
  const s = (c.sottotitolo || '').trim()
  if (s) return s
  const p = [...c.premi].sort((a, b) => a.ordine - b.ordine)[0]
  return p?.descrizione?.trim() || ''
}

/** "1° premio" per le righe dell'elenco premi (nella lingua della pagina). */
export function etichettaOrdine(p: Premio, lang: LangConc = 'it'): string {
  return TP[lang].ordinePremio(p.ordine)
}

const SOLO_INIZIALE = /^[^\s@\d]+(?:\s[^\s@\d]+)*\s\p{L}\.$/u

/**
 * Nome con cui un vincitore compare sul sito. Il gestionale pubblica gia' solo "Laura F." (nomePubblico),
 * ma il sito non si fida: se per un errore arrivasse un nome intero ("Laura Ferrari") lo riduce a nome e
 * iniziale, e se il testo sembra un'email o un numero di telefono lo scarta (null).
 */
export function nomeVincitoreSicuro(nome: string | null | undefined): string | null {
  const n = (nome || '').trim().replace(/\s+/g, ' ')
  if (!n) return null
  if (n.includes('@')) return null
  if ((n.match(/\d/g) || []).length >= 5) return null
  if (SOLO_INIZIALE.test(n)) return n
  const parti = n.split(' ')
  // una parola sola non si puo' abbreviare e non si sa se e' un nome o un cognome: passa com'e' (l'archivio ha qualche solo nome di
  // battesimo, "Alice"). Un cognome intero da solo si corregge nei dati: la prova sull'archivio (scripts/test-concorsi-sito.mjs) lo controlla.
  if (parti.length === 1) return n
  const iniziale = parti[parti.length - 1].charAt(0).toLocaleUpperCase('it-IT')
  return `${parti[0]} ${iniziale}.`
}

/** L'elenco dei vincitori pronto da mostrare: nomi gia' ripuliti, righe vuote tolte. */
export function vincitoriMostrabili(v: VincitorePubblico[] | null | undefined): { nome: string; premio: string }[] {
  const out: { nome: string; premio: string }[] = []
  for (const x of v || []) {
    const nome = nomeVincitoreSicuro(x?.nome)
    if (!nome) continue
    out.push({ nome, premio: (x?.premio || '').trim() })
  }
  return out
}

// «Partecipante» e' il segnaposto di Base44 per un vincitore di cui non si e' conservato il nome: 160 volte in 60 concorsi
// dell'archivio (30.11.2026). E' un vincitore vero, quindi resta nei conteggi («9 vincitori estratti», totali dell'archivio),
// ma non si scrive come se fosse un nome: nelle pagine tedesche, francesi e inglesi era una parola italiana con la «P» nel tondo.
const SEGNAPOSTO_VINCITORE = /^partecipante$/i
export const eSegnapostoVincitore = (nome: string): boolean => SEGNAPOSTO_VINCITORE.test(nome.trim())

/** I vincitori da scrivere per nome e quanti sono quelli senza nome (i segnaposto «Partecipante»). */
export function vincitoriConNome(v: VincitorePubblico[] | null | undefined): { nomi: { nome: string; premio: string }[]; senzaNome: number } {
  const tutti = vincitoriMostrabili(v)
  const nomi = tutti.filter(x => !eSegnapostoVincitore(x.nome))
  return { nomi, senzaNome: tutti.length - nomi.length }
}

// ── Luogo del concorso ─────────────────────────────────────────────────────────

/** Testo per confrontare le parti di un luogo: minuscolo, senza accenti, solo lettere e cifre («Théâtre du Léman» = «theatre du leman»). */
const chiaveLuogo = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

/**
 * Sala e luogo in parti, senza ripetizioni (30.11.2026). Il luogo importato da Base44 contiene gia' la sala («Kongresshaus, Zurigo»
 * con sala «Kongresshaus»): unendo i due campi 90 concorsi mostravano «Théâtre du Léman, Théâtre du Léman, Ginevra». Ogni testo
 * si divide alle virgole; una parte uguale a una gia' presa, o contenuta per parole intere in un'altra piu' lunga («KKL» dentro
 * «Konzertsaal KKL»), si toglie. L'ordine resta quello dei testi: prima la sala, poi il luogo.
 */
export function partiLuogo(...testi: (string | null | undefined)[]): string[] {
  const parti = testi.flatMap(t => (t || '').split(',')).map(p => p.trim()).filter(Boolean)
  const chiavi = parti.map(chiaveLuogo)
  return parti.filter((_, i) => {
    const k = chiavi[i]
    if (!k || chiavi.indexOf(k) < i) return false
    return !chiavi.some(altra => altra !== k && ` ${altra} `.includes(` ${k} `))
  })
}

// ── Orari "fra poco" (pausa fra due iscrizioni, quiz bloccato) ─────────────────

const OGGI: Record<LangConc, string> = { it: 'oggi', de: 'heute', fr: "aujourd'hui", en: 'today' }
const DOMANI: Record<LangConc, string> = { it: 'domani', de: 'morgen', fr: 'demain', en: 'tomorrow' }

/** "18:45" nel fuso di Zurigo, SEMPRE (anche a mezzanotte: per un orario di riapertura l'ora non va mai taciuta). Vuota se la data non e' valida. */
export function fmtOraSempre(iso: string | null | undefined): string {
  const p = partiZurigo(iso)
  return p ? `${String(p.hh).padStart(2, '0')}:${String(p.mm).padStart(2, '0')}` : ''
}

/** L'istante e' ancora nel futuro rispetto ad `adesso`? (stringa vuota o non valida = no) */
export function eFuturo(iso: string | null | undefined, adesso: Date = new Date()): boolean {
  const t = iso ? Date.parse(iso) : NaN
  return !Number.isNaN(t) && t > adesso.getTime()
}

/**
 * Quando si potra' fare qualcosa, in ora di Zurigo e nel modo piu' breve:
 * "oggi alle 18:45", "domani alle 02:10", altrimenti "venerdì 23 ottobre 2026 alle 12:30".
 * Vuota se la data non e' valida.
 */
export function fmtQuando(iso: string | null | undefined, lang: LangConc = 'it', adesso: Date = new Date()): string {
  const p = partiZurigo(iso)
  if (!p) return ''
  const ora = fmtOraSempre(iso)
  const a = partiZurigo(adesso)
  let giorno = fmtData(iso, lang, true)
  if (a) {
    const ymd = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const domani = new Date(Date.UTC(a.y, a.m - 1, a.d + 1))
    const chiave = ymd(p.y, p.m, p.d)
    if (chiave === ymd(a.y, a.m, a.d)) giorno = OGGI[lang]
    else if (chiave === ymd(domani.getUTCFullYear(), domani.getUTCMonth() + 1, domani.getUTCDate())) giorno = DOMANI[lang]
  }
  if (lang === 'de') return `${giorno} um ${ora} Uhr`
  if (lang === 'fr') return `${giorno} à ${ora}`
  if (lang === 'en') return `${giorno} at ${ora}`
  return `${giorno} alle ${ora}`
}
