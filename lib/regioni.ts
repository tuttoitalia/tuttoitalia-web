// Personalizzazione regionale del nuovo sito. Tre macrozone linguistiche svizzere:
//   "italiana" = Ticino + Grigioni italofoni · "francese" = Romandia · "tedesca" = resto.
// Articolo senza zona = notizia nazionale (mostrata a tutti).
import type { Lang } from './i18n'

export type Zona = 'italiana' | 'francese' | 'tedesca'
export const ZONE: Zona[] = ['italiana', 'francese', 'tedesca']

// Etichette per lingua della zona (per la fascia in home e il selettore manuale).
export const ZONA_LABEL: Record<Zona, Record<Lang, string>> = {
  italiana: { it: 'Svizzera italiana', de: 'Italienische Schweiz', fr: 'Suisse italienne', en: 'Italian Switzerland' },
  francese: { it: 'Svizzera francese', de: 'Westschweiz', fr: 'Suisse romande', en: 'French Switzerland' },
  tedesca: { it: 'Svizzera tedesca', de: 'Deutschschweiz', fr: 'Suisse alémanique', en: 'German Switzerland' },
}

// "Dalla tua regione" / "Tutta la Svizzera" per lingua.
export const DALLA_TUA_REGIONE: Record<Lang, string> = {
  it: 'Dalla tua regione', de: 'Aus deiner Region', fr: 'De ta région', en: 'From your region',
}
export const TUTTA_SVIZZERA: Record<Lang, string> = {
  it: 'Tutta la Svizzera', de: 'Ganze Schweiz', fr: 'Toute la Suisse', en: 'All of Switzerland',
}
export const LA_TUA_ZONA: Record<Lang, string> = {
  it: 'La tua zona', de: 'Deine Region', fr: 'Ta région', en: 'Your region',
}

// Cantone (ISO 3166-2:CH) -> zona. GR prevalentemente tedesco (le valli italofone si
// riconoscono dal CAP/citta, vedi zonaDaCap / CITTA_ZONA).
export const CANTONE_ZONA: Record<string, Zona> = {
  TI: 'italiana',
  GE: 'francese', VD: 'francese', NE: 'francese', JU: 'francese', VS: 'francese', FR: 'francese',
  BE: 'tedesca', GR: 'tedesca', ZH: 'tedesca', LU: 'tedesca', UR: 'tedesca', SZ: 'tedesca',
  OW: 'tedesca', NW: 'tedesca', GL: 'tedesca', ZG: 'tedesca', SO: 'tedesca', BS: 'tedesca',
  BL: 'tedesca', SH: 'tedesca', AR: 'tedesca', AI: 'tedesca', SG: 'tedesca', AG: 'tedesca', TG: 'tedesca',
}

// CAP -> zona (euristica per grandi blocchi postali; il cantone e' piu' preciso).
export function zonaDaCap(cap: string | null | undefined): Zona | null {
  const n = parseInt(String(cap || '').slice(0, 4), 10)
  if (!Number.isFinite(n)) return null
  if (n >= 1000 && n <= 2999) return 'francese'
  if (n >= 6500 && n <= 6999) return 'italiana'
  if ((n >= 7600 && n <= 7610) || (n >= 7740 && n <= 7748)) return 'italiana'
  return 'tedesca'
}

// Zona dal profilo utente (cantone o CAP): il cantone vince, poi il CAP.
export function zonaDaProfilo(p: { cantone?: string | null; cap?: string | null } | null | undefined): Zona | null {
  if (!p) return null
  const c = (p.cantone || '').trim().toUpperCase()
  if (c && CANTONE_ZONA[c]) return CANTONE_ZONA[c]
  return zonaDaCap(p.cap)
}

// Citta svizzere -> zona (varianti IT/DE/FR/EN, minuscolo). Serve a DEDURRE la zona di
// un articolo che non l'ha esplicita, dalla citta citata nel titolo/tag.
const CITTA_ZONA: Record<string, Zona> = {
  lugano: 'italiana', bellinzona: 'italiana', locarno: 'italiana', mendrisio: 'italiana',
  chiasso: 'italiana', ascona: 'italiana', massagno: 'italiana', paradiso: 'italiana', biasca: 'italiana',
  airolo: 'italiana', faido: 'italiana', tenero: 'italiana', agno: 'italiana', poschiavo: 'italiana',
  roveredo: 'italiana', mesocco: 'italiana', 'san vittore': 'italiana', bregaglia: 'italiana', ticino: 'italiana',
  ginevra: 'francese', geneve: 'francese', 'genève': 'francese', geneva: 'francese', genf: 'francese',
  losanna: 'francese', lausanne: 'francese', neuchatel: 'francese', 'neuchâtel': 'francese', neuenburg: 'francese',
  friburgo: 'francese', fribourg: 'francese', freiburg: 'francese', sion: 'francese', sitten: 'francese',
  montreux: 'francese', vevey: 'francese', nyon: 'francese', morges: 'francese', yverdon: 'francese',
  renens: 'francese', carouge: 'francese', meyrin: 'francese', vernier: 'francese', lancy: 'francese',
  'la chaux-de-fonds': 'francese', 'le locle': 'francese', delemont: 'francese', 'delémont': 'francese',
  porrentruy: 'francese', bulle: 'francese', martigny: 'francese', monthey: 'francese', sierre: 'francese',
  bienne: 'francese', biel: 'francese', 'biel/bienne': 'francese', romandia: 'francese',
  zurigo: 'tedesca', zurich: 'tedesca', 'zürich': 'tedesca', berna: 'tedesca', bern: 'tedesca', berne: 'tedesca',
  basilea: 'tedesca', basel: 'tedesca', bale: 'tedesca', 'bâle': 'tedesca', lucerna: 'tedesca', luzern: 'tedesca',
  lucerne: 'tedesca', 'san gallo': 'tedesca', 'st. gallen': 'tedesca', 'st.gallen': 'tedesca', 'sankt gallen': 'tedesca',
  winterthur: 'tedesca', coira: 'tedesca', chur: 'tedesca', sciaffusa: 'tedesca', schaffhausen: 'tedesca',
  thun: 'tedesca', zugo: 'tedesca', zug: 'tedesca', soletta: 'tedesca', solothurn: 'tedesca', aarau: 'tedesca',
  baden: 'tedesca', frauenfeld: 'tedesca', herisau: 'tedesca', glarona: 'tedesca', glarus: 'tedesca',
  svitto: 'tedesca', schwyz: 'tedesca', rapperswil: 'tedesca', wil: 'tedesca', kreuzlingen: 'tedesca',
  dietikon: 'tedesca', wettingen: 'tedesca', uster: 'tedesca', kloten: 'tedesca', liestal: 'tedesca',
}
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Deduce la zona da un testo (titolo/tag): match come parola intera, null se nessuna citta.
export function zonaDaTesto(...parti: (string | null | undefined)[]): Zona | null {
  const testo = parti.filter(Boolean).join('  ').toLowerCase()
  if (!testo.trim()) return null
  for (const [citta, zona] of Object.entries(CITTA_ZONA)) {
    if (new RegExp(`(^|[^\\p{L}])${esc(citta)}([^\\p{L}]|$)`, 'iu').test(testo)) return zona
  }
  return null
}

// Nomi di REGIONE/cantone (non citta): indizio debole. "Pro Ticino Zurigo" e' un'associazione
// ticinese A ZURIGO: la citta vince sempre sul nome di regione.
const NOMI_REGIONE = new Set(['ticino', 'romandia'])
// Articoli nazionali ("arriva in tutta la Svizzera"): non appartengono a nessuna edizione.
const NAZIONALE = /\b(tutta la svizzera|in tutta svizzera|ganze[nr]? schweiz|toute la suisse|all of switzerland|across switzerland)\b/iu

function zoneIn(testo: string, soloCitta: boolean): Zona[] {
  const t = testo.toLowerCase().replace(/\bpro ticino\b/g, ' ') // nome dell'associazione, non un luogo
  const out = new Set<Zona>()
  for (const [nome, zona] of Object.entries(CITTA_ZONA)) {
    if (NOMI_REGIONE.has(nome) === soloCitta) continue
    if (new RegExp(`(^|[^\\p{L}])${esc(nome)}([^\\p{L}]|$)`, 'iu').test(t)) out.add(zona)
  }
  return Array.from(out)
}

// Zone di un articolo dedotte dal testo: prima le CITTA nel titolo, poi nel sottotitolo;
// il nome di regione ("in Ticino") solo se sta nel titolo e nessuna citta e' citata.
// I tag NON contano: sono liste SEO piene di "Zurigo" anche per articoli nazionali.
// Se il livello decisivo cita citta di zone diverse (es. "a Lugano e Zurigo") l'articolo
// appartiene a tutte. Titolo "in tutta la Svizzera" = nazionale, nessuna zona.
export function zoneDaArticolo(titolo?: string | null, sottotitolo?: string | null): Zona[] {
  if (NAZIONALE.test(titolo || '')) return []
  for (const l of [titolo, sottotitolo]) { const z = zoneIn(l || '', true); if (z.length) return z }
  return zoneIn(titolo || '', false)
}

// Zone CITATE in tutto l'articolo, testo compreso (Cirano, 11.11.2026): con Lugano come zona la fascia
// «Dalla tua regione» mostra tutte le notizie che parlano di Lugano o del Ticino, non solo quelle con la
// citta' nel titolo. Indizio piu' debole di zoneDaArticolo: queste vengono dopo quelle col luogo nel titolo.
// Una sola espressione per tutte le citta' (la build legge migliaia di articoli).
let _reCitta: RegExp | null = null
export function zoneCitate(titolo?: string | null, sottotitolo?: string | null, corpo?: string | null): Zona[] {
  if (NAZIONALE.test(titolo || '')) return []
  if (!_reCitta) _reCitta = new RegExp(`(?:^|[^\\p{L}])(${Object.keys(CITTA_ZONA).sort((a, b) => b.length - a.length).map(esc).join('|')})(?=[^\\p{L}]|$)`, 'giu')
  const testo = [titolo, sottotitolo, (corpo || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ')]
    .filter(Boolean).join('  ').toLowerCase().replace(/\bpro ticino\b/g, ' ')
  const out = new Set<Zona>()
  _reCitta.lastIndex = 0
  for (const m of testo.matchAll(_reCitta)) { const z = CITTA_ZONA[m[1]]; if (z) out.add(z); if (out.size === 3) break }
  return Array.from(out)
}

export function isZona(v: unknown): v is Zona {
  return v === 'italiana' || v === 'francese' || v === 'tedesca'
}

// Visitatori dall'Italia: la fascia «Dalla tua regione» mostra solo notizie che parlano
// DELL'Italia (luoghi, politica, cultura), mai una zona svizzera. Se non ce ne sono, niente fascia.
export type ZonaFascia = Zona | 'italia'
export const DALL_ITALIA: Record<Lang, string> = {
  it: "Dall'Italia", de: 'Aus Italien', fr: "D'Italie", en: 'From Italy',
}
// Luoghi italiani (citta, regioni) nelle quattro lingue del sito. Esclusi nomi ambigui
// con parole comuni (es. "potenza", "marche").
const LUOGHI_ITALIA = [
  'italia', 'italien', 'italie', 'italy',
  'roma', 'rom', 'rome', 'milano', 'mailand', 'milan', 'napoli', 'neapel', 'naples', 'torino', 'turin',
  'firenze', 'florenz', 'florence', 'venezia', 'venedig', 'venise', 'venice', 'bologna', 'genova', 'genua',
  'gênes', 'genoa', 'palermo', 'bari', 'catania', 'verona', 'trieste', 'taranto', 'lecce', 'padova', 'padua',
  'brescia', 'bergamo', 'como', 'varese', 'parma', 'modena', 'perugia', 'assisi', 'cagliari', 'ancona',
  'pescara', 'salerno', 'reggio calabria', 'cosenza', 'messina', 'siracusa', 'trento', 'bolzano', 'bozen',
  'aosta', 'sanremo', 'rimini', 'pisa', 'siena', 'matera', 'campobasso', "l'aquila", 'amalfi', 'capri',
  'sorrento', 'cortina', 'otranto', 'salento',
  'lombardia', 'lombardei', 'lombardie', 'lombardy', 'piemonte', 'piemont', 'piémont', 'piedmont',
  'veneto', 'venetien', 'liguria', 'ligurien', 'ligurie', 'toscana', 'toskana', 'toscane', 'tuscany',
  'emilia-romagna', 'lazio', 'latium', 'campania', 'kampanien', 'campanie', 'puglia', 'apulien', 'pouilles',
  'apulia', 'sicilia', 'sizilien', 'sicile', 'sicily', 'sardegna', 'sardinien', 'sardaigne', 'sardinia',
  'calabria', 'kalabrien', 'calabre', 'basilicata', 'abruzzo', 'abruzzen', 'abruzzes', 'molise', 'umbria',
  'umbrien', 'ombrie', 'friuli', 'trentino', 'alto adige', 'südtirol', "valle d'aosta",
]
const POLITICA_ITALIA = /\b(mattarella|meloni|quirinale|palazzo chigi|montecitorio|parlamento italiano|governo italiano|referendum costituzionale|referendum abrogativ\w*|elezioni politiche)\b/iu
// Parla della Svizzera: allora non e' una notizia "dall'Italia" (concerti di artisti italiani a
// Zurigo, film italiani nelle sale svizzere, Comites, consolati...).
const SVIZZERA = /(svizzer|svizzera|elvetic|schweiz|suisse|switzerland|swiss|ticino|tessin|comites|biograf|biograph)/iu

export function parlaDiItalia(titolo?: string | null, sottotitolo?: string | null, zone: Zona[] = []): boolean {
  if (zone.length) return false
  const t = titolo || ''
  if (SVIZZERA.test(t)) return false
  // Il luogo deve stare nel TITOLO: i sottotitoli citano l'Italia anche per un concerto
  // all'Hallenstadion o un'officina italiana a Spreitenbach.
  if (POLITICA_ITALIA.test(`${t}  ${sottotitolo || ''}`)) return true
  return LUOGHI_ITALIA.some(l => new RegExp(`(^|[^\\p{L}])${esc(l)}([^\\p{L}]|$)`, 'iu').test(t))
}
