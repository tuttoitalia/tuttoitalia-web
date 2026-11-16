import '@/lib/primo-del-mese'
import type { Lang } from './i18n'
import { NOMI_COMUNI, comuneUfficiale } from './nomi-comuni'

// ---------------------------------------------------------------------------
// Eventi in quattro lingue: /eventi (italiano), /de/eventi, /fr/eventi, /en/eventi.
//
// Come il calendario di Base44 (concorsi.tuttoitalia.ch/CalendarioEventi): stesse
// schede, stessi slug, interfaccia nella lingua di chi legge. I nomi di citta',
// paesi e categorie a database sono in italiano (a volte in tedesco, "Wien"):
// qui si traducono per la lettura, mentre filtri, hub e slug restano sui valori
// del database. Modulo puro, senza fs: lo usano anche i componenti client.
// I testi delle schede (descrizione, titolo SEO) arrivano tradotti a parte:
// content/eventi-traduzioni.json, vedi eventoInLingua() in lib/eventi.ts.
// ---------------------------------------------------------------------------

export const LINGUE_EVENTI: Lang[] = ['it', 'de', 'fr', 'en']
const BASE = 'https://www.tuttoitalia.ch'
export const PREFISSO_LINGUA: Record<Lang, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }

/** /eventi, /de/eventi... con il resto del percorso ("/zurigo-14-ottobre-2026", "/citta/zurigo") */
export const eventiPathL = (lang: Lang, resto = '') => `${PREFISSO_LINGUA[lang]}/eventi${resto}`
export const eventiUrlL = (lang: Lang, resto = '') => `${BASE}${eventiPathL(lang, resto)}`
export const eventoPathL = (slug: string, lang: Lang) => eventiPathL(lang, `/${slug}`)
export const eventoUrlL = (slug: string, lang: Lang) => eventiUrlL(lang, `/${slug}`)

/** /artisti, /de/artisti/laura-pausini...: pagine degli artisti del gestionale */
export const artistiPathL = (lang: Lang, resto = '') => `${PREFISSO_LINGUA[lang]}/artisti${resto}`
export const artistiUrlL = (lang: Lang, resto = '') => `${BASE}${artistiPathL(lang, resto)}`
export function alternatesArtisti(lang: Lang, resto = '') {
  return {
    canonical: artistiUrlL(lang, resto),
    languages: {
      it: artistiUrlL('it', resto), de: artistiUrlL('de', resto), fr: artistiUrlL('fr', resto), en: artistiUrlL('en', resto),
      'x-default': artistiUrlL('it', resto),
    },
  }
}

/** canonical + hreflang di una pagina eventi che esiste in tutte e quattro le lingue */
export function alternatesEventi(lang: Lang, resto = '') {
  return {
    canonical: eventiUrlL(lang, resto),
    languages: {
      it: eventiUrlL('it', resto), de: eventiUrlL('de', resto), fr: eventiUrlL('fr', resto), en: eventiUrlL('en', resto),
      'x-default': eventiUrlL('it', resto),
    },
  }
}

export const LOCALE: Record<Lang, string> = { it: 'it-IT', de: 'de-CH', fr: 'fr-FR', en: 'en-GB' }
export const OG_LOCALE: Record<Lang, string> = { it: 'it_IT', de: 'de_CH', fr: 'fr_CH', en: 'en_GB' }

// ─── Date ────────────────────────────────────────────────────────────────────
// Sempre da YYYY-MM-DD in UTC: il fuso del server di build non deve spostare il giorno.
function utc(iso: string | null | undefined): Date | null {
  const m = (iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/)
  return m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) : null
}
const fmt = (iso: string | null | undefined, lang: Lang, o: Intl.DateTimeFormatOptions) => {
  const d = utc(iso)
  return d ? d.toLocaleDateString(LOCALE[lang], { timeZone: 'UTC', ...o }) : ''
}
const maiuscola = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** "14 ottobre 2026", "14. Oktober 2026", "14 octobre 2026", "14 October 2026" */
// In italiano il giorno a due cifre ("04 ottobre 2026"), come fmtData() del resto del sito.
export const dataEv = (iso: string | null | undefined, lang: Lang) =>
  fmt(iso, lang, { day: lang === 'it' ? '2-digit' : 'numeric', month: 'long', year: 'numeric' })
/** "Mercoledì 14 ottobre 2026", "Mittwoch, 14. Oktober 2026" */
export const dataConGiornoEv = (iso: string | null | undefined, lang: Lang) =>
  maiuscola(fmt(iso, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
/** "mercoledì 14 ottobre" (senza anno) */
export const dataRigaEv = (iso: string | null | undefined, lang: Lang) => fmt(iso, lang, { weekday: 'long', day: 'numeric', month: 'long' })
/** "14 ottobre" */
export const dataSenzaAnnoEv = (iso: string | null | undefined, lang: Lang) => fmt(iso, lang, { day: 'numeric', month: 'long' })
/** "Ottobre 2026" */
export const meseAnnoEv = (yyyyMm: string, lang: Lang) => maiuscola(fmt(`${yyyyMm}-01`, lang, { month: 'long', year: 'numeric' }))
/** Per la tabella delle date: { sett: "mer", data: "14 ott 2026" } */
export function dataTabellaEv(iso: string, lang: Lang): { sett: string; data: string } {
  if (!utc(iso)) return { sett: '', data: iso }
  return {
    sett: fmt(iso, lang, { weekday: 'short' }).replace(/\.$/, ''),
    data: fmt(iso, lang, { day: 'numeric', month: 'short', year: 'numeric' }),
  }
}
/** Parti per il riquadro grafico senza foto: nome del giorno e del mese nella lingua */
export function partiDataEv(iso: string | null | undefined, lang: Lang) {
  const d = utc(iso)
  if (!d) return null
  return {
    giorno: d.getUTCDate(), anno: d.getUTCFullYear(),
    nomeGiorno: fmt(iso, lang, { weekday: 'long' }), nomeMese: fmt(iso, lang, { month: 'long' }),
  }
}
/** Orario dopo la data: ", ore 20:00" / ", 20:00 Uhr" / ", 20h00" / ", 20:00" */
export function oraEv(ora: string | null | undefined, lang: Lang): string {
  if (!ora) return ''
  if (lang === 'de') return `, ${ora} Uhr`
  if (lang === 'fr') return `, ${ora.replace(':', 'h')}`
  if (lang === 'en') return `, ${ora}`
  return `, ore ${ora}`
}

// ─── Nomi di citta', paesi, categorie ───────────────────────────────────────
type Nome = { it: string; de: string; fr: string; en: string; alt?: string[] }
// alt: altre grafie (lingua del posto) con cui la citta' arriva dalle fonti dei tour
const n = (it: string, de: string, fr: string, en: string, ...alt: string[]): Nome => ({ it, de, fr, en, ...(alt.length ? { alt } : {}) })

// Citta' che non si scrivono uguale in tutte le lingue. Si cerca per qualunque variante:
// a database ci sono sia "Vienna" sia "Wien", sia "Monaco" sia "München".
const CITTA: Nome[] = [
  n('Zurigo', 'Zürich', 'Zurich', 'Zurich'), n('Basilea', 'Basel', 'Bâle', 'Basel'),
  n('Ginevra', 'Genf', 'Genève', 'Geneva'), n('Berna', 'Bern', 'Berne', 'Bern'),
  n('Losanna', 'Lausanne', 'Lausanne', 'Lausanne'), n('Lucerna', 'Luzern', 'Lucerne', 'Lucerne'),
  n('San Gallo', 'St. Gallen', 'Saint-Gall', 'St. Gallen'), n('Zugo', 'Zug', 'Zoug', 'Zug'),
  n('Coira', 'Chur', 'Coire', 'Chur'), n('Sciaffusa', 'Schaffhausen', 'Schaffhouse', 'Schaffhausen'),
  n('Soletta', 'Solothurn', 'Soleure', 'Solothurn'), n('Friburgo', 'Freiburg', 'Fribourg', 'Fribourg'),
  n('Bienne', 'Biel', 'Bienne', 'Biel'), n('Neuchâtel', 'Neuenburg', 'Neuchâtel', 'Neuchâtel'),
  n('Sion', 'Sitten', 'Sion', 'Sion'), n('Briga', 'Brig', 'Brigue', 'Brig'),
  n('Vienna', 'Wien', 'Vienne', 'Vienna'), n('Monaco di Baviera', 'München', 'Munich', 'Munich'),
  n('Stoccarda', 'Stuttgart', 'Stuttgart', 'Stuttgart'), n('Francoforte', 'Frankfurt', 'Francfort', 'Frankfurt'),
  n('Colonia', 'Köln', 'Cologne', 'Cologne'), n('Berlino', 'Berlin', 'Berlin', 'Berlin'),
  n('Amburgo', 'Hamburg', 'Hambourg', 'Hamburg'), n('Norimberga', 'Nürnberg', 'Nuremberg', 'Nuremberg'),
  n('Brema', 'Bremen', 'Brême', 'Bremen'), n('Hannover', 'Hannover', 'Hanovre', 'Hanover'),
  n('Costanza', 'Konstanz', 'Constance', 'Konstanz'), n('Parigi', 'Paris', 'Paris', 'Paris'),
  n('Londra', 'London', 'Londres', 'London'), n('Bruxelles', 'Brüssel', 'Bruxelles', 'Brussels'),
  n('Lussemburgo', 'Luxemburg', 'Luxembourg', 'Luxembourg'), n('Stoccolma', 'Stockholm', 'Stockholm', 'Stockholm'),
  n('Milano', 'Mailand', 'Milan', 'Milan'), n('Roma', 'Rom', 'Rome', 'Rome'), n('Torino', 'Turin', 'Turin', 'Turin'),
  n('Napoli', 'Neapel', 'Naples', 'Naples'), n('Firenze', 'Florenz', 'Florence', 'Florence'),
  n('Venezia', 'Venedig', 'Venise', 'Venice'), n('Genova', 'Genua', 'Gênes', 'Genoa'),
  n('Città del Messico', 'Mexiko-Stadt', 'Mexico', 'Mexico City'), n('San Paolo', 'São Paulo', 'São Paulo', 'São Paulo'),
  n('Varsavia', 'Warschau', 'Varsovie', 'Warsaw'), n('Praga', 'Prag', 'Prague', 'Prague'),
  n('Lisbona', 'Lissabon', 'Lisbonne', 'Lisbon', 'Lisboa'), n('Atene', 'Athen', 'Athènes', 'Athens'),
  n('Copenaghen', 'Kopenhagen', 'Copenhague', 'Copenhagen'), n('Anversa', 'Antwerpen', 'Anvers', 'Antwerp'),
  // aggiunte con la pulizia delle citta' a database (21.10.2026)
  n('Barcellona', 'Barcelona', 'Barcelone', 'Barcelona'), n('Salisburgo', 'Salzburg', 'Salzbourg', 'Salzburg'),
  n('Dresda', 'Dresden', 'Dresde', 'Dresden'), n('Friburgo in Brisgovia', 'Freiburg im Breisgau', 'Fribourg-en-Brisgau', 'Freiburg im Breisgau'),
  n('Murten', 'Murten', 'Morat', 'Murten'), n('Edimburgo', 'Edinburgh', 'Édimbourg', 'Edinburgh'), n('Cracovia', 'Krakau', 'Cracovie', 'Krakow'),
  n('Lione', 'Lyon', 'Lyon', 'Lyon'), n('Lipsia', 'Leipzig', 'Leipzig', 'Leipzig'), n('Tolone', 'Toulon', 'Toulon', 'Toulon'),
  n('Zagabria', 'Zagreb', 'Zagreb', 'Zagreb'), n('Belgrado', 'Belgrad', 'Belgrade', 'Belgrade'), n('Bucarest', 'Bukarest', 'Bucarest', 'Bucharest'),
  // citta' dei calendari tour (22.10.2026): grafie del sito ufficiale dell'artista
  n('Nizza', 'Nizza', 'Nice', 'Nice'), n('Göteborg', 'Göteborg', 'Göteborg', 'Gothenburg'),
  n('Lione-Décines', 'Lyon-Décines', 'Lyon-Décines', 'Lyon-Décines', 'Decines', 'Décines-Charpieu'),
  n('L\'Aia', 'Den Haag', 'La Haye', 'The Hague'), n('Siviglia', 'Sevilla', 'Séville', 'Seville'),
  n('Marsiglia', 'Marseille', 'Marseille', 'Marseille'), n('Tolosa', 'Toulouse', 'Toulouse', 'Toulouse'), n('Strasburgo', 'Straßburg', 'Strasbourg', 'Strasbourg'),
  n('Mosca', 'Moskau', 'Moscou', 'Moscow'), n('Lubiana', 'Ljubljana', 'Ljubljana', 'Ljubljana'),
  n('Medellín', 'Medellín', 'Medellín', 'Medellín'),
]

const PAESI: Record<string, Nome & { inDe: string; inFr: string; inEn: string }> = {
  Svizzera: { ...n('Svizzera', 'Schweiz', 'Suisse', 'Switzerland'), inDe: 'in der Schweiz', inFr: 'en Suisse', inEn: 'in Switzerland' },
  Italia: { ...n('Italia', 'Italien', 'Italie', 'Italy'), inDe: 'in Italien', inFr: 'en Italie', inEn: 'in Italy' },
  Germania: { ...n('Germania', 'Deutschland', 'Allemagne', 'Germany'), inDe: 'in Deutschland', inFr: 'en Allemagne', inEn: 'in Germany' },
  Austria: { ...n('Austria', 'Österreich', 'Autriche', 'Austria'), inDe: 'in Österreich', inFr: 'en Autriche', inEn: 'in Austria' },
  Francia: { ...n('Francia', 'Frankreich', 'France', 'France'), inDe: 'in Frankreich', inFr: 'en France', inEn: 'in France' },
  Liechtenstein: { ...n('Liechtenstein', 'Liechtenstein', 'Liechtenstein', 'Liechtenstein'), inDe: 'in Liechtenstein', inFr: 'au Liechtenstein', inEn: 'in Liechtenstein' },
  Belgio: { ...n('Belgio', 'Belgien', 'Belgique', 'Belgium'), inDe: 'in Belgien', inFr: 'en Belgique', inEn: 'in Belgium' },
  'Paesi Bassi': { ...n('Paesi Bassi', 'Niederlande', 'Pays-Bas', 'Netherlands'), inDe: 'in den Niederlanden', inFr: 'aux Pays-Bas', inEn: 'in the Netherlands' },
  Lussemburgo: { ...n('Lussemburgo', 'Luxemburg', 'Luxembourg', 'Luxembourg'), inDe: 'in Luxemburg', inFr: 'au Luxembourg', inEn: 'in Luxembourg' },
  Spagna: { ...n('Spagna', 'Spanien', 'Espagne', 'Spain'), inDe: 'in Spanien', inFr: 'en Espagne', inEn: 'in Spain' },
  Portogallo: { ...n('Portogallo', 'Portugal', 'Portugal', 'Portugal'), inDe: 'in Portugal', inFr: 'au Portugal', inEn: 'in Portugal' },
  'Regno Unito': { ...n('Regno Unito', 'Grossbritannien', 'Royaume-Uni', 'United Kingdom'), inDe: 'in Grossbritannien', inFr: 'au Royaume-Uni', inEn: 'in the United Kingdom' },
  Irlanda: { ...n('Irlanda', 'Irland', 'Irlande', 'Ireland'), inDe: 'in Irland', inFr: 'en Irlande', inEn: 'in Ireland' },
  Svezia: { ...n('Svezia', 'Schweden', 'Suède', 'Sweden'), inDe: 'in Schweden', inFr: 'en Suède', inEn: 'in Sweden' },
  Norvegia: { ...n('Norvegia', 'Norwegen', 'Norvège', 'Norway'), inDe: 'in Norwegen', inFr: 'en Norvège', inEn: 'in Norway' },
  Danimarca: { ...n('Danimarca', 'Dänemark', 'Danemark', 'Denmark'), inDe: 'in Dänemark', inFr: 'au Danemark', inEn: 'in Denmark' },
  Finlandia: { ...n('Finlandia', 'Finnland', 'Finlande', 'Finland'), inDe: 'in Finnland', inFr: 'en Finlande', inEn: 'in Finland' },
  Estonia: { ...n('Estonia', 'Estland', 'Estonie', 'Estonia'), inDe: 'in Estland', inFr: 'en Estonie', inEn: 'in Estonia' },
  Lettonia: { ...n('Lettonia', 'Lettland', 'Lettonie', 'Latvia'), inDe: 'in Lettland', inFr: 'en Lettonie', inEn: 'in Latvia' },
  Lituania: { ...n('Lituania', 'Litauen', 'Lituanie', 'Lithuania'), inDe: 'in Litauen', inFr: 'en Lituanie', inEn: 'in Lithuania' },
  Polonia: { ...n('Polonia', 'Polen', 'Pologne', 'Poland'), inDe: 'in Polen', inFr: 'en Pologne', inEn: 'in Poland' },
  'Repubblica Ceca': { ...n('Repubblica Ceca', 'Tschechien', 'Tchéquie', 'Czech Republic'), inDe: 'in Tschechien', inFr: 'en Tchéquie', inEn: 'in the Czech Republic' },
  Ungheria: { ...n('Ungheria', 'Ungarn', 'Hongrie', 'Hungary'), inDe: 'in Ungarn', inFr: 'en Hongrie', inEn: 'in Hungary' },
  Croazia: { ...n('Croazia', 'Kroatien', 'Croatie', 'Croatia'), inDe: 'in Kroatien', inFr: 'en Croatie', inEn: 'in Croatia' },
  Slovenia: { ...n('Slovenia', 'Slowenien', 'Slovénie', 'Slovenia'), inDe: 'in Slowenien', inFr: 'en Slovénie', inEn: 'in Slovenia' },
  Grecia: { ...n('Grecia', 'Griechenland', 'Grèce', 'Greece'), inDe: 'in Griechenland', inFr: 'en Grèce', inEn: 'in Greece' },
  Monaco: { ...n('Monaco', 'Monaco', 'Monaco', 'Monaco'), inDe: 'in Monaco', inFr: 'à Monaco', inEn: 'in Monaco' },
  USA: { ...n('USA', 'USA', 'États-Unis', 'USA'), inDe: 'in den USA', inFr: 'aux États-Unis', inEn: 'in the USA' },
  'Stati Uniti': { ...n('Stati Uniti', 'USA', 'États-Unis', 'United States'), inDe: 'in den USA', inFr: 'aux États-Unis', inEn: 'in the United States' },
  Canada: { ...n('Canada', 'Kanada', 'Canada', 'Canada'), inDe: 'in Kanada', inFr: 'au Canada', inEn: 'in Canada' },
  Messico: { ...n('Messico', 'Mexiko', 'Mexique', 'Mexico'), inDe: 'in Mexiko', inFr: 'au Mexique', inEn: 'in Mexico' },
  'Costa Rica': { ...n('Costa Rica', 'Costa Rica', 'Costa Rica', 'Costa Rica'), inDe: 'in Costa Rica', inFr: 'au Costa Rica', inEn: 'in Costa Rica' },
  Colombia: { ...n('Colombia', 'Kolumbien', 'Colombie', 'Colombia'), inDe: 'in Kolumbien', inFr: 'en Colombie', inEn: 'in Colombia' },
  'Perù': { ...n('Perù', 'Peru', 'Pérou', 'Peru'), inDe: 'in Peru', inFr: 'au Pérou', inEn: 'in Peru' },
  Cile: { ...n('Cile', 'Chile', 'Chili', 'Chile'), inDe: 'in Chile', inFr: 'au Chili', inEn: 'in Chile' },
  Argentina: { ...n('Argentina', 'Argentinien', 'Argentine', 'Argentina'), inDe: 'in Argentinien', inFr: 'en Argentine', inEn: 'in Argentina' },
  Brasile: { ...n('Brasile', 'Brasilien', 'Brésil', 'Brazil'), inDe: 'in Brasilien', inFr: 'au Brésil', inEn: 'in Brazil' },
  Australia: { ...n('Australia', 'Australien', 'Australie', 'Australia'), inDe: 'in Australien', inFr: 'en Australie', inEn: 'in Australia' },
  Giappone: { ...n('Giappone', 'Japan', 'Japon', 'Japan'), inDe: 'in Japan', inFr: 'au Japon', inEn: 'in Japan' },
}

const CATEGORIE: Record<string, Nome> = {
  Concerto: n('Concerto', 'Konzert', 'Concert', 'Concert'),
  Tributo: n('Tributo', 'Tribute', 'Hommage', 'Tribute'),
  'Spettacolo comico': n('Spettacolo comico', 'Comedy-Show', 'Spectacle comique', 'Comedy show'),
  'Opera lirica': n('Opera lirica', 'Oper', 'Opéra', 'Opera'),
  'Musica classica': n('Musica classica', 'Klassische Musik', 'Musique classique', 'Classical music'),
  Teatro: n('Teatro', 'Theater', 'Théâtre', 'Theatre'),
  Festival: n('Festival', 'Festival', 'Festival', 'Festival'),
  'Festa Associazione': n('Festa Associazione', 'Vereinsfest', 'Fête d’association', 'Community celebration'),
  'Degustazione di vino': n('Degustazione di vino', 'Weindegustation', 'Dégustation de vin', 'Wine tasting'),
  Party: n('Party', 'Party', 'Soirée', 'Party'),
  'Conferenza e dibattito': n('Conferenza e dibattito', 'Vortrag und Debatte', 'Conférence et débat', 'Talk and debate'),
  Mostra: n('Mostra', 'Ausstellung', 'Exposition', 'Exhibition'),
  Cinema: n('Cinema', 'Kino', 'Cinéma', 'Cinema'),
  Sport: n('Sport', 'Sport', 'Sport', 'Sport'),
  Gastronomia: n('Gastronomia', 'Gastronomie', 'Gastronomie', 'Food and drink'),
  Altro: n('Altro', 'Andere', 'Autre', 'Other'),
}

/** Nome della citta' nella lingua; in italiano il valore del database resta com'e'. */
export function nomeCitta(c: string | null | undefined, lang: Lang): string {
  if (!c) return ''
  if (lang === 'it') return c
  const r = trovaCitta(c)
  return r ? r[lang] : c
}
// Come nomeCitta, ma anche in italiano porta le grafie straniere al nome italiano
// ("Lausanne" -> "Losanna", "Lisboa" -> "Lisbona"): serve ai filtri e alla tabella del
// calendario tour, dove le citta' arrivano scritte come sul sito ufficiale dell'artista.
export function nomeCittaFiltro(c: string | null | undefined, lang: Lang): string {
  if (!c) return ''
  const r = trovaCitta(c)
  return r ? r[lang] : c.trim()
}
// Confronto senza maiuscole ne' accenti: le fonti scrivono "Goteborg", "Sao Paulo", "Decines"
const chiaveCitta = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()
function trovaCitta(c: string): Nome | undefined {
  const k = chiaveCitta(c)
  return CITTA.find(x => [x.it, x.de, x.fr, x.en, ...(x.alt || [])].some(v => chiaveCitta(v) === k))
}
/** Tutti i nomi della citta' (it, de, fr, en e altre grafie, piu' i comuni di lib/nomi-comuni.ts), uniti da
 *  spazi: nelle ricerche a testo libero «Zürich», «Zurich» e «Zurigo» trovano gli stessi risultati (03.11.2026). */
export function nomiCitta(c: string | null | undefined): string {
  return elencoNomiCitta(c).join(' ')
}
export function elencoNomiCitta(c: string | null | undefined): string[] {
  if (!c) return []
  const r = trovaCitta(c)
  const uff = comuneUfficiale(c)
  return [...new Set([c, ...(r ? [r.it, r.de, r.fr, r.en, ...(r.alt || [])] : []), ...(uff ? [uff, ...NOMI_COMUNI[uff]] : [])])]
}
export function nomePaese(p: string | null | undefined, lang: Lang): string {
  if (!p) return ''
  return lang === 'it' ? p : PAESI[p]?.[lang] ?? p
}
export function nomeCategoria(c: string | null | undefined, lang: Lang): string {
  if (!c) return ''
  return lang === 'it' ? c : CATEGORIE[c]?.[lang] ?? c
}
/** "in Germania" / "in Deutschland" / "en Allemagne" / "in Germany"; "negli USA", "in den USA", "aux États-Unis" */
export function inPaeseL(p: string, lang: Lang): string {
  const r = PAESI[p]
  if (lang === 'de') return r?.inDe ?? `in ${p}`
  if (lang === 'fr') return r?.inFr ?? `en ${p}`
  if (lang === 'en') return r?.inEn ?? `in ${p}`
  if (p === 'USA' || p === 'Stati Uniti') return `negli ${p}`
  if (p === 'Paesi Bassi') return `nei ${p}`
  return `in ${p}`
}
/** "a Zurigo" / "in Zürich" / "à Zurich" / "in Zurich" */
export function aCitta(c: string, lang: Lang): string {
  const nome = nomeCitta(c, lang)
  return lang === 'fr' ? `à ${nome}` : lang === 'it' ? `a ${nome}` : `in ${nome}`
}
/** "Zurigo, Svizzera" nella lingua */
export const luogoEv = (city: string | null, country: string | null, lang: Lang) =>
  [nomeCitta(city, lang), nomePaese(country, lang)].filter(Boolean).join(', ')

// Titoli al plurale delle pagine per categoria (a database le categorie sono al singolare).
export const CATEGORIA_TITOLO: Record<string, Nome> = {
  concerto: n('Concerti italiani', 'Italienische Konzerte', 'Concerts italiens', 'Italian concerts'),
  'opera-lirica': n('Opera lirica italiana', 'Italienische Oper', 'Opéra italien', 'Italian opera'),
  'spettacolo-comico': n('Spettacoli comici italiani', 'Italienische Comedy-Shows', 'Spectacles comiques italiens', 'Italian comedy shows'),
  'festa-associazione': n('Feste delle associazioni italiane', 'Feste der italienischen Vereine', 'Fêtes des associations italiennes', 'Italian community celebrations'),
  festival: n('Festival italiani', 'Italienische Festivals', 'Festivals italiens', 'Italian festivals'),
  teatro: n('Teatro italiano', 'Italienisches Theater', 'Théâtre italien', 'Italian theatre'),
  mostra: n('Mostre italiane', 'Italienische Ausstellungen', 'Expositions italiennes', 'Italian exhibitions'),
  cinema: n('Cinema italiano', 'Italienisches Kino', 'Cinéma italien', 'Italian cinema'),
  sport: n('Sport italiano', 'Italienischer Sport', 'Sport italien', 'Italian sport'),
  gastronomia: n('Eventi gastronomici italiani', 'Italienische Gastro-Events', 'Événements gastronomiques italiens', 'Italian food events'),
  'musica-classica': n('Musica classica italiana', 'Italienische klassische Musik', 'Musique classique italienne', 'Italian classical music'),
}

// ─── Testi dell'interfaccia ──────────────────────────────────────────────────
const T_IT = {
  // calendario
  h1: 'Eventi Italiani in Svizzera',
  sottotitolo: 'Scopri concerti, spettacoli, feste e festival della comunità italiana',
  segnala: 'Segnala un evento che manca e vinci 2 biglietti',
  cercaPh: 'Cerca per nome, città, artista…', cercaAria: 'Cerca eventi',
  tutti: 'Tutti', novita: 'Novità', concerti: 'Concerti',
  mostraFiltri: 'Mostra filtri', nascondiFiltri: 'Nascondi filtri',
  filtri: 'Filtri', filtraTitolo: 'Filtra eventi', filtraSub: 'Seleziona uno o più filtri per affinare la tua ricerca.',
  tutteCat: 'Tutte', tuttiPaesi: 'Tutti i paesi', tutteCitta: 'Tutte le città', resetFiltri: 'Azzera filtri', applica: 'Applica',
  categoria: 'Categoria', citta: 'Città', paese: 'Paese',
  vElenco: 'Elenco', vFoto: 'Foto grandi', vCalendario: 'Calendario', vMappa: 'Mostra su cartina',
  eventiAnno: (y: string) => `Eventi ${y}`, inProgramma: 'Eventi in programma',
  appuntamenti: (k: number) => `${k} appuntament${k === 1 ? 'o' : 'i'}`,
  togliFiltri: 'Togli i filtri',
  eventiDel: (d: string) => `Eventi del ${d}`, mostraTutti: 'mostra tutti',
  nessunoData: 'Nessun evento in questa data.',
  nessunoRicerca: 'Nessuna data in programma per questa ricerca.',
  nessunoFiltri: 'Nessun evento trovato con questi filtri.',
  giaSvolte: 'Date già svolte', mostraTutteDate: (k: number) => `Mostra tutte le ${k} date`, notizie: 'Notizie',
  mesePrec: 'Mese precedente', meseSucc: 'Mese successivo',
  giorniSett: ['Lu', 'Ma', 'Me', 'Gi', 'Ve', 'Sa', 'Do'],
  dettagli: 'Dettagli', scopri: 'Scopri di più',
  togliPreferiti: 'Togli dai preferiti', salvaPreferiti: 'Salva fra i preferiti', salvatoQui: 'Salvato su questo dispositivo',
  ultimiBiglietti: 'Ultimi biglietti',
  mappaNota: 'Solo gli eventi con posizione nota sono sulla mappa. Verde = evento, oro = Media Partner. Clicca un pin per i dettagli.',
  // indice sotto il calendario
  giaSvolti: 'Eventi già svolti', archivio: 'Archivio eventi',
  perCitta: 'Eventi italiani città per città', perCategoria: 'Eventi italiani per categoria', perPaese: 'Eventi italiani paese per paese',
  // scheda
  eventi: 'Eventi', percorso: 'Percorso',
  concluso: 'Evento concluso', annullato: 'Annullato', rimandato: 'Rimandato', ingressoLibero: 'Ingresso libero',
  locandinaTour: 'Locandina e tour',
  fallback: 'Un evento italiano in Svizzera da non perdere.',
  altriEventi: 'Altri eventi', calendarioCompleto: 'Vedi il calendario completo degli eventi →',
  // info
  data: 'Data', luogo: 'Luogo', orario: 'Orario', apriMappa: 'Apri la mappa',
  porte: 'Apertura porte', inizio: 'Inizio evento', tuttiA: (c: string) => `Tutti gli eventi italiani a ${c}`,
  // biglietti
  biglietti: 'Biglietti',
  dataAnnullata: 'Questa data è stata annullata. I biglietti non sono più in vendita.',
  svolto: (d: string, c: string) => `Questo evento si è svolto${d ? ` il ${d}` : ''}${c ? ` a ${c}` : ''}. I biglietti non sono più in vendita.`,
  soldOutTesto: 'Sold out: i biglietti sono esauriti.', ultimiDisponibili: 'Ultimi biglietti disponibili', prezzo: 'Biglietti da',
  maggioriInfo: 'Maggiori informazioni', acquista: 'Acquista i biglietti', altraRivendita: 'Altra rivendita',
  // tour
  ilTour: 'Il tour', laTappa: 'La tappa',
  unicaCh: 'Unica data in Svizzera ancora in programma', unaCh: 'Una data in Svizzera ancora in programma',
  nCh: (k: number) => `${k} date in Svizzera ancora in programma`,
  tappaDi: (a: number, b: number) => `Tappa ${a} di ${b}`, fraLeDate: 'fra le date ancora in programma',
  tappaPrec: 'Tappa precedente', tappaSucc: 'Tappa successiva', tutteLeDate: 'Tutte le date',
  // tabella date
  prossimeDate: (x: string) => `Prossime date di ${x}`,
  zTutte: 'Tutte', zSvizzera: 'Svizzera', zItalia: 'Italia', zMondo: 'Resto del mondo', filtraZona: 'Filtra le date per area',
  didascalia: (x: string) => `Prossime date di ${x}: data, città, sala, paese e biglietti`,
  colData: 'Data', colCitta: 'Città', colSala: 'Sala', colPaese: 'Paese', colBiglietti: 'Biglietti',
  questaData: 'Questa data', bigliettiPer: (c: string, q: string) => `Biglietti per ${c}, ${q}`,
  aggiornatoAl: (d: string) => `Elenco aggiornato al ${d}.`, altreInfo: ' Altre informazioni sul ', sitoUfficiale: (x: string) => `sito ufficiale di ${x}`,
  // articoli e gallerie
  articoliSu: (x: string) => `Articoli su ${x}`, tuttiArticoliSu: (x: string) => `Tutti gli articoli su ${x}`, nArticoli: (k: number) => `${k} articoli`,
  gallerieDi: (x: string) => `Gallerie fotografiche di ${x}`, apriGalleria: (t: string, k: number) => `Apri la galleria: ${t} (${k} foto)`,
  nFoto: (k: number) => `${k} foto`, tutteFotoArticolo: (k: number) => `Tutte le ${k} foto nell'articolo`, leggiArticolo: "Leggi l'articolo",
  // lightbox e locandina
  chiudi: 'Chiudi', fotoPrec: 'Foto precedente', fotoSucc: 'Foto successiva', vaiFoto: (k: number) => `Vai alla foto ${k}`, fotoN: (k: number) => `foto ${k}`,
  locandinaUfficiale: 'Locandina ufficiale', ingrandisci: (t: string) => `Ingrandisci la locandina di ${t}`,
  locandinaDi: (t: string) => `Locandina di ${t}`, locandinaTitolo: (t: string) => `Locandina: ${t}`,
  // concorso
  vinciBiglietti: 'Vinci i biglietti', vinciCd: 'Vinci il CD', concorso: 'Concorso',
  iscrizioniDal: (d: string) => `Iscrizioni dal ${d}`, estrazione: (d: string) => `Estrazione: ${d}`,
  scopriConcorso: 'Scopri il concorso', partecipa: 'Partecipa al concorso',
  // faq
  domandeFrequenti: 'Domande frequenti',
  orariSeguono: 'Gli orari seguiranno',
}
export type TestiEventi = typeof T_IT

const T_DE: TestiEventi = {
  h1: 'Italienische Events in der Schweiz',
  sottotitolo: 'Entdecke Konzerte, Shows, Feste und Festivals der italienischen Gemeinschaft',
  segnala: 'Melde einen fehlenden Event und gewinne 2 Tickets',
  cercaPh: 'Nach Name, Stadt, Künstler suchen…', cercaAria: 'Events suchen',
  tutti: 'Alle', novita: 'Neu', concerti: 'Konzerte',
  mostraFiltri: 'Filter anzeigen', nascondiFiltri: 'Filter ausblenden',
  filtri: 'Filter', filtraTitolo: 'Events filtern', filtraSub: 'Wähle einen oder mehrere Filter, um die Suche einzugrenzen.',
  tutteCat: 'Alle', tuttiPaesi: 'Alle Länder', tutteCitta: 'Alle Städte', resetFiltri: 'Filter zurücksetzen', applica: 'Anwenden',
  categoria: 'Kategorie', citta: 'Stadt', paese: 'Land',
  vElenco: 'Liste', vFoto: 'Grosse Bilder', vCalendario: 'Kalender', vMappa: 'Auf Karte zeigen',
  eventiAnno: y => `Events ${y}`, inProgramma: 'Kommende Events',
  appuntamenti: k => `${k} ${k === 1 ? 'Termin' : 'Termine'}`,
  togliFiltri: 'Filter zurücksetzen',
  eventiDel: d => `Events am ${d}`, mostraTutti: 'alle anzeigen',
  nessunoData: 'An diesem Datum gibt es keine Events.',
  nessunoRicerca: 'Für diese Suche sind keine Termine geplant.',
  nessunoFiltri: 'Mit diesen Filtern wurden keine Events gefunden.',
  giaSvolte: 'Vergangene Termine', mostraTutteDate: k => `Alle ${k} Termine anzeigen`, notizie: 'News',
  mesePrec: 'Vorheriger Monat', meseSucc: 'Nächster Monat',
  giorniSett: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  dettagli: 'Details', scopri: 'Mehr erfahren',
  togliPreferiti: 'Aus Favoriten entfernen', salvaPreferiti: 'Zu Favoriten hinzufügen', salvatoQui: 'Auf diesem Gerät gespeichert',
  ultimiBiglietti: 'Letzte Tickets',
  mappaNota: 'Auf der Karte stehen nur Events mit bekanntem Ort. Grün = Event, Gold = Media Partner. Klicke auf eine Markierung für die Details.',
  giaSvolti: 'Vergangene Events', archivio: 'Event-Archiv',
  perCitta: 'Italienische Events nach Stadt', perCategoria: 'Italienische Events nach Kategorie', perPaese: 'Italienische Events nach Land',
  eventi: 'Events', percorso: 'Pfad',
  concluso: 'Event vorbei', annullato: 'Abgesagt', rimandato: 'Verschoben', ingressoLibero: 'Eintritt frei',
  locandinaTour: 'Plakat und Tour',
  fallback: 'Ein italienisches Event in der Schweiz.',
  altriEventi: 'Weitere Events', calendarioCompleto: 'Zum vollständigen Eventkalender →',
  data: 'Datum', luogo: 'Ort', orario: 'Zeit', apriMappa: 'Karte öffnen',
  porte: 'Türöffnung', inizio: 'Beginn', tuttiA: c => `Alle italienischen Events in ${c}`,
  biglietti: 'Tickets',
  dataAnnullata: 'Dieser Termin wurde abgesagt. Tickets sind nicht mehr erhältlich.',
  svolto: (d, c) => `Dieses Event fand${d ? ` am ${d}` : ''}${c ? ` in ${c}` : ''} statt. Tickets sind nicht mehr erhältlich.`,
  soldOutTesto: 'Sold out: Die Tickets sind ausverkauft.', ultimiDisponibili: 'Nur noch wenige Tickets', prezzo: 'Tickets ab',
  maggioriInfo: 'Mehr Informationen', acquista: 'Tickets kaufen', altraRivendita: 'Weitere Verkaufsstelle',
  ilTour: 'Die Tour', laTappa: 'Der Tourstopp',
  unicaCh: 'Einziger noch geplanter Termin in der Schweiz', unaCh: 'Ein noch geplanter Termin in der Schweiz',
  nCh: k => `${k} noch geplante Termine in der Schweiz`,
  tappaDi: (a, b) => `Stopp ${a} von ${b}`, fraLeDate: 'unter den noch geplanten Terminen',
  tappaPrec: 'Vorheriger Stopp', tappaSucc: 'Nächster Stopp', tutteLeDate: 'Alle Termine',
  prossimeDate: x => `Nächste Termine von ${x}`,
  zTutte: 'Alle', zSvizzera: 'Schweiz', zItalia: 'Italien', zMondo: 'Rest der Welt', filtraZona: 'Termine nach Region filtern',
  didascalia: x => `Nächste Termine von ${x}: Datum, Stadt, Ort, Land und Tickets`,
  colData: 'Datum', colCitta: 'Stadt', colSala: 'Ort', colPaese: 'Land', colBiglietti: 'Tickets',
  questaData: 'Dieser Termin', bigliettiPer: (c, q) => `Tickets für ${c}, ${q}`,
  aggiornatoAl: d => `Liste aktualisiert am ${d}.`, altreInfo: ' Weitere Infos auf der ', sitoUfficiale: x => `offiziellen Website von ${x}`,
  articoliSu: x => `Artikel über ${x}`, tuttiArticoliSu: x => `Alle Artikel über ${x}`, nArticoli: k => `${k} Artikel`,
  gallerieDi: x => `Fotogalerien von ${x}`, apriGalleria: (t, k) => `Galerie öffnen: ${t} (${k} Fotos)`,
  nFoto: k => `${k} Fotos`, tutteFotoArticolo: k => `Alle ${k} Fotos im Artikel`, leggiArticolo: 'Artikel lesen',
  chiudi: 'Schliessen', fotoPrec: 'Vorheriges Foto', fotoSucc: 'Nächstes Foto', vaiFoto: k => `Zu Foto ${k}`, fotoN: k => `Foto ${k}`,
  locandinaUfficiale: 'Offizielles Plakat', ingrandisci: t => `Plakat von ${t} vergrössern`,
  locandinaDi: t => `Plakat von ${t}`, locandinaTitolo: t => `Plakat: ${t}`,
  vinciBiglietti: 'Gewinne Tickets', vinciCd: 'Gewinne die CD', concorso: 'Gewinnspiel',
  iscrizioniDal: d => `Teilnahme ab ${d}`, estrazione: d => `Ziehung: ${d}`,
  scopriConcorso: 'Zum Gewinnspiel', partecipa: 'Am Gewinnspiel teilnehmen',
  domandeFrequenti: 'Häufige Fragen',
  orariSeguono: 'Die Zeiten folgen',
}

const T_FR: TestiEventi = {
  h1: 'Événements italiens en Suisse',
  sottotitolo: 'Découvre les concerts, spectacles, fêtes et festivals de la communauté italienne',
  segnala: 'Signale un événement manquant et gagne 2 billets',
  cercaPh: 'Rechercher par nom, ville, artiste…', cercaAria: 'Rechercher des événements',
  tutti: 'Tous', novita: 'Nouveautés', concerti: 'Concerts',
  mostraFiltri: 'Afficher les filtres', nascondiFiltri: 'Masquer les filtres',
  filtri: 'Filtres', filtraTitolo: 'Filtrer les événements', filtraSub: 'Choisissez un ou plusieurs filtres pour affiner votre recherche.',
  tutteCat: 'Toutes', tuttiPaesi: 'Tous les pays', tutteCitta: 'Toutes les villes', resetFiltri: 'Effacer les filtres', applica: 'Appliquer',
  categoria: 'Catégorie', citta: 'Ville', paese: 'Pays',
  vElenco: 'Liste', vFoto: 'Grandes photos', vCalendario: 'Calendrier', vMappa: 'Voir sur la carte',
  eventiAnno: y => `Événements ${y}`, inProgramma: 'Événements à venir',
  appuntamenti: k => `${k} rendez-vous`,
  togliFiltri: 'Effacer les filtres',
  eventiDel: d => `Événements du ${d}`, mostraTutti: 'tout afficher',
  nessunoData: 'Aucun événement à cette date.',
  nessunoRicerca: 'Aucune date prévue pour cette recherche.',
  nessunoFiltri: 'Aucun événement trouvé avec ces filtres.',
  giaSvolte: 'Dates passées', mostraTutteDate: k => `Afficher les ${k} dates`, notizie: 'Actualités',
  mesePrec: 'Mois précédent', meseSucc: 'Mois suivant',
  giorniSett: ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'],
  dettagli: 'Détails', scopri: 'En savoir plus',
  togliPreferiti: 'Retirer des favoris', salvaPreferiti: 'Ajouter aux favoris', salvatoQui: 'Enregistré sur cet appareil',
  ultimiBiglietti: 'Derniers billets',
  mappaNota: 'Seuls les événements dont le lieu est connu figurent sur la carte. Vert = événement, or = Media Partner. Clique sur un repère pour les détails.',
  giaSvolti: 'Événements passés', archivio: 'Archives des événements',
  perCitta: 'Événements italiens ville par ville', perCategoria: 'Événements italiens par catégorie', perPaese: 'Événements italiens pays par pays',
  eventi: 'Événements', percorso: 'Fil d’Ariane',
  concluso: 'Événement terminé', annullato: 'Annulé', rimandato: 'Reporté', ingressoLibero: 'Entrée libre',
  locandinaTour: 'Affiche et tournée',
  fallback: 'Un événement italien en Suisse.',
  altriEventi: 'Autres événements', calendarioCompleto: 'Voir le calendrier complet des événements →',
  data: 'Date', luogo: 'Lieu', orario: 'Horaire', apriMappa: 'Ouvrir la carte',
  porte: 'Ouverture des portes', inizio: 'Début', tuttiA: c => `Tous les événements italiens à ${c}`,
  biglietti: 'Billets',
  dataAnnullata: 'Cette date a été annulée. Les billets ne sont plus en vente.',
  svolto: (d, c) => `Cet événement a eu lieu${d ? ` le ${d}` : ''}${c ? ` à ${c}` : ''}. Les billets ne sont plus en vente.`,
  soldOutTesto: 'Complet : les billets sont épuisés.', ultimiDisponibili: 'Derniers billets disponibles', prezzo: 'Billets dès',
  maggioriInfo: 'Plus d’informations', acquista: 'Acheter les billets', altraRivendita: 'Autre point de vente',
  ilTour: 'La tournée', laTappa: 'L’étape',
  unicaCh: 'Seule date encore prévue en Suisse', unaCh: 'Une date encore prévue en Suisse',
  nCh: k => `${k} dates encore prévues en Suisse`,
  tappaDi: (a, b) => `Étape ${a} sur ${b}`, fraLeDate: 'parmi les dates encore prévues',
  tappaPrec: 'Étape précédente', tappaSucc: 'Étape suivante', tutteLeDate: 'Toutes les dates',
  prossimeDate: x => `Prochaines dates de ${x}`,
  zTutte: 'Toutes', zSvizzera: 'Suisse', zItalia: 'Italie', zMondo: 'Reste du monde', filtraZona: 'Filtrer les dates par région',
  didascalia: x => `Prochaines dates de ${x} : date, ville, salle, pays et billets`,
  colData: 'Date', colCitta: 'Ville', colSala: 'Salle', colPaese: 'Pays', colBiglietti: 'Billets',
  questaData: 'Cette date', bigliettiPer: (c, q) => `Billets pour ${c}, ${q}`,
  aggiornatoAl: d => `Liste mise à jour le ${d}.`, altreInfo: ' Plus d’infos sur le ', sitoUfficiale: x => `site officiel de ${x}`,
  articoliSu: x => `Articles sur ${x}`, tuttiArticoliSu: x => `Tous les articles sur ${x}`, nArticoli: k => `${k} articles`,
  gallerieDi: x => `Galeries photos de ${x}`, apriGalleria: (t, k) => `Ouvrir la galerie : ${t} (${k} photos)`,
  nFoto: k => `${k} photos`, tutteFotoArticolo: k => `Les ${k} photos dans l’article`, leggiArticolo: 'Lire l’article',
  chiudi: 'Fermer', fotoPrec: 'Photo précédente', fotoSucc: 'Photo suivante', vaiFoto: k => `Aller à la photo ${k}`, fotoN: k => `photo ${k}`,
  locandinaUfficiale: 'Affiche officielle', ingrandisci: t => `Agrandir l’affiche de ${t}`,
  locandinaDi: t => `Affiche de ${t}`, locandinaTitolo: t => `Affiche : ${t}`,
  vinciBiglietti: 'Gagne des billets', vinciCd: 'Gagne le CD', concorso: 'Concours',
  iscrizioniDal: d => `Inscriptions dès le ${d}`, estrazione: d => `Tirage : ${d}`,
  scopriConcorso: 'Découvrir le concours', partecipa: 'Participer au concours',
  domandeFrequenti: 'Questions fréquentes',
  orariSeguono: 'Les horaires suivront',
}

const T_EN: TestiEventi = {
  h1: 'Italian events in Switzerland',
  sottotitolo: 'Discover concerts, shows, celebrations and festivals of the Italian community',
  segnala: 'Report a missing event and win 2 tickets',
  cercaPh: 'Search by name, city, artist…', cercaAria: 'Search events',
  tutti: 'All', novita: 'New', concerti: 'Concerts',
  mostraFiltri: 'Show filters', nascondiFiltri: 'Hide filters',
  filtri: 'Filters', filtraTitolo: 'Filter events', filtraSub: 'Pick one or more filters to narrow your search.',
  tutteCat: 'All', tuttiPaesi: 'All countries', tutteCitta: 'All cities', resetFiltri: 'Reset filters', applica: 'Apply',
  categoria: 'Category', citta: 'City', paese: 'Country',
  vElenco: 'List', vFoto: 'Large photos', vCalendario: 'Calendar', vMappa: 'Show on map',
  eventiAnno: y => `Events ${y}`, inProgramma: 'Upcoming events',
  appuntamenti: k => `${k} ${k === 1 ? 'event' : 'events'}`,
  togliFiltri: 'Clear filters',
  eventiDel: d => `Events on ${d}`, mostraTutti: 'show all',
  nessunoData: 'No events on this date.',
  nessunoRicerca: 'No upcoming dates for this search.',
  nessunoFiltri: 'No events found with these filters.',
  giaSvolte: 'Past dates', mostraTutteDate: k => `Show all ${k} dates`, notizie: 'News',
  mesePrec: 'Previous month', meseSucc: 'Next month',
  giorniSett: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  dettagli: 'Details', scopri: 'Find out more',
  togliPreferiti: 'Remove from favourites', salvaPreferiti: 'Save to favourites', salvatoQui: 'Saved on this device',
  ultimiBiglietti: 'Last tickets',
  mappaNota: 'Only events with a known location appear on the map. Green = event, gold = Media Partner. Click a pin for details.',
  giaSvolti: 'Past events', archivio: 'Event archive',
  perCitta: 'Italian events by city', perCategoria: 'Italian events by category', perPaese: 'Italian events by country',
  eventi: 'Events', percorso: 'Breadcrumb',
  concluso: 'Event over', annullato: 'Cancelled', rimandato: 'Postponed', ingressoLibero: 'Free admission',
  locandinaTour: 'Poster and tour',
  fallback: 'An Italian event in Switzerland.',
  altriEventi: 'More events', calendarioCompleto: 'See the full events calendar →',
  data: 'Date', luogo: 'Venue', orario: 'Time', apriMappa: 'Open map',
  porte: 'Doors open', inizio: 'Start', tuttiA: c => `All Italian events in ${c}`,
  biglietti: 'Tickets',
  dataAnnullata: 'This date has been cancelled. Tickets are no longer on sale.',
  svolto: (d, c) => `This event took place${d ? ` on ${d}` : ''}${c ? ` in ${c}` : ''}. Tickets are no longer on sale.`,
  soldOutTesto: 'Sold out: tickets are no longer available.', ultimiDisponibili: 'Last tickets available', prezzo: 'Tickets from',
  maggioriInfo: 'More information', acquista: 'Buy tickets', altraRivendita: 'Other ticket seller',
  ilTour: 'The tour', laTappa: 'The tour stop',
  unicaCh: 'Only remaining date in Switzerland', unaCh: 'One remaining date in Switzerland',
  nCh: k => `${k} remaining dates in Switzerland`,
  tappaDi: (a, b) => `Stop ${a} of ${b}`, fraLeDate: 'among the remaining dates',
  tappaPrec: 'Previous stop', tappaSucc: 'Next stop', tutteLeDate: 'All dates',
  prossimeDate: x => `Upcoming dates for ${x}`,
  zTutte: 'All', zSvizzera: 'Switzerland', zItalia: 'Italy', zMondo: 'Rest of the world', filtraZona: 'Filter dates by region',
  didascalia: x => `Upcoming dates for ${x}: date, city, venue, country and tickets`,
  colData: 'Date', colCitta: 'City', colSala: 'Venue', colPaese: 'Country', colBiglietti: 'Tickets',
  questaData: 'This date', bigliettiPer: (c, q) => `Tickets for ${c}, ${q}`,
  aggiornatoAl: d => `List updated on ${d}.`, altreInfo: ' More information on the ', sitoUfficiale: x => `official website of ${x}`,
  articoliSu: x => `Articles about ${x}`, tuttiArticoliSu: x => `All articles about ${x}`, nArticoli: k => `${k} articles`,
  gallerieDi: x => `Photo galleries of ${x}`, apriGalleria: (t, k) => `Open gallery: ${t} (${k} photos)`,
  nFoto: k => `${k} photos`, tutteFotoArticolo: k => `All ${k} photos in the article`, leggiArticolo: 'Read the article',
  chiudi: 'Close', fotoPrec: 'Previous photo', fotoSucc: 'Next photo', vaiFoto: k => `Go to photo ${k}`, fotoN: k => `photo ${k}`,
  locandinaUfficiale: 'Official poster', ingrandisci: t => `Enlarge the poster of ${t}`,
  locandinaDi: t => `Poster of ${t}`, locandinaTitolo: t => `Poster: ${t}`,
  vinciBiglietti: 'Win tickets', vinciCd: 'Win the CD', concorso: 'Competition',
  iscrizioniDal: d => `Entries open from ${d}`, estrazione: d => `Draw: ${d}`,
  scopriConcorso: 'See the competition', partecipa: 'Enter the competition',
  domandeFrequenti: 'Frequently asked questions',
  orariSeguono: 'Times to be announced',
}

export const TE: Record<Lang, TestiEventi> = { it: T_IT, de: T_DE, fr: T_FR, en: T_EN }

/** Lingua da un valore qualunque (prop facoltativa dei componenti): sconosciuta = italiano */
export const linguaEv = (l: string | null | undefined): Lang => (l === 'de' || l === 'fr' || l === 'en' ? l : 'it')
