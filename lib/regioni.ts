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

export function isZona(v: unknown): v is Zona {
  return v === 'italiana' || v === 'francese' || v === 'tedesca'
}
