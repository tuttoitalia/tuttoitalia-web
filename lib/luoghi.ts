// Luoghi dei profili community (Cirano, 17.11.2026): iscrizioni da tutto il mondo.
// Dove vive il membro = città + zona, zona salvata come 'CC' o 'CC-zona' (CH-SH, IT-MI, US-California),
// CC = codice ISO del paese. Svizzera: cantone; Italia: provincia (sigla); altri paesi: regione libera.
// Suggerimenti mentre si scrive: comuni svizzeri da /comuni-ch.json, il resto del mondo da Photon
// (photon.komoot.io, dati OpenStreetMap, senza chiave: si manda solo il testo scritto).
import type { Lang } from '@/lib/i18n'

export const CANTONI_CH = ['AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE', 'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH']

export const PROVINCE_IT: [string, string][] = [
  ['AG', 'Agrigento'], ['AL', 'Alessandria'], ['AN', 'Ancona'], ['AO', 'Aosta'], ['AP', 'Ascoli Piceno'], ['AQ', "L'Aquila"],
  ['AR', 'Arezzo'], ['AT', 'Asti'], ['AV', 'Avellino'], ['BA', 'Bari'], ['BG', 'Bergamo'], ['BI', 'Biella'], ['BL', 'Belluno'],
  ['BN', 'Benevento'], ['BO', 'Bologna'], ['BR', 'Brindisi'], ['BS', 'Brescia'], ['BT', 'Barletta-Andria-Trani'], ['BZ', 'Bolzano'],
  ['CA', 'Cagliari'], ['CB', 'Campobasso'], ['CE', 'Caserta'], ['CH', 'Chieti'], ['CL', 'Caltanissetta'], ['CN', 'Cuneo'],
  ['CO', 'Como'], ['CR', 'Cremona'], ['CS', 'Cosenza'], ['CT', 'Catania'], ['CZ', 'Catanzaro'], ['EN', 'Enna'], ['FC', 'Forlì-Cesena'],
  ['FE', 'Ferrara'], ['FG', 'Foggia'], ['FI', 'Firenze'], ['FM', 'Fermo'], ['FR', 'Frosinone'], ['GE', 'Genova'], ['GO', 'Gorizia'],
  ['GR', 'Grosseto'], ['IM', 'Imperia'], ['IS', 'Isernia'], ['KR', 'Crotone'], ['LC', 'Lecco'], ['LE', 'Lecce'], ['LI', 'Livorno'],
  ['LO', 'Lodi'], ['LT', 'Latina'], ['LU', 'Lucca'], ['MB', 'Monza e Brianza'], ['MC', 'Macerata'], ['ME', 'Messina'], ['MI', 'Milano'],
  ['MN', 'Mantova'], ['MO', 'Modena'], ['MS', 'Massa-Carrara'], ['MT', 'Matera'], ['NA', 'Napoli'], ['NO', 'Novara'], ['NU', 'Nuoro'],
  ['OR', 'Oristano'], ['PA', 'Palermo'], ['PC', 'Piacenza'], ['PD', 'Padova'], ['PE', 'Pescara'], ['PG', 'Perugia'], ['PI', 'Pisa'],
  ['PN', 'Pordenone'], ['PO', 'Prato'], ['PR', 'Parma'], ['PT', 'Pistoia'], ['PU', 'Pesaro e Urbino'], ['PV', 'Pavia'], ['PZ', 'Potenza'],
  ['RA', 'Ravenna'], ['RC', 'Reggio Calabria'], ['RE', 'Reggio Emilia'], ['RG', 'Ragusa'], ['RI', 'Rieti'], ['RM', 'Roma'], ['RN', 'Rimini'],
  ['RO', 'Rovigo'], ['SA', 'Salerno'], ['SI', 'Siena'], ['SO', 'Sondrio'], ['SP', 'La Spezia'], ['SR', 'Siracusa'], ['SS', 'Sassari'],
  ['SU', 'Sud Sardegna'], ['SV', 'Savona'], ['TA', 'Taranto'], ['TE', 'Teramo'], ['TN', 'Trento'], ['TO', 'Torino'], ['TP', 'Trapani'],
  ['TR', 'Terni'], ['TS', 'Trieste'], ['TV', 'Treviso'], ['UD', 'Udine'], ['VA', 'Varese'], ['VB', 'Verbano-Cusio-Ossola'], ['VC', 'Vercelli'],
  ['VE', 'Venezia'], ['VI', 'Vicenza'], ['VR', 'Verona'], ['VT', 'Viterbo'], ['VV', 'Vibo Valentia'],
]

export const REGIONI_ITALIA = ['Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna', 'Friuli-Venezia Giulia', 'Lazio', 'Liguria', 'Lombardia', 'Marche', 'Molise', 'Piemonte', 'Puglia', 'Sardegna', 'Sicilia', 'Toscana', 'Trentino-Alto Adige', 'Umbria', "Valle d'Aosta", 'Veneto']

// Paesi ISO 3166-1; i nomi arrivano dal browser (Intl.DisplayNames) nella lingua della pagina.
const ISO = ('AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ ' +
  'DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP ' +
  'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ ' +
  'OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ ' +
  'UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW').split(' ')
const IN_TESTA = ['CH', 'IT', 'DE', 'FR', 'AT', 'LI']

export function nomePaese(cc: string, lang: Lang): string {
  try { return new Intl.DisplayNames([lang], { type: 'region' }).of(cc) || cc } catch { return cc }
}

/** Paesi per la tendina: i vicini in testa, poi tutti in ordine alfabetico nella lingua della pagina. */
export function elencoPaesi(lang: Lang): { cc: string; nome: string }[] {
  const resto = ISO.filter(c => !IN_TESTA.includes(c)).map(cc => ({ cc, nome: nomePaese(cc, lang) })).sort((a, b) => a.nome.localeCompare(b.nome, lang))
  return [...IN_TESTA.map(cc => ({ cc, nome: nomePaese(cc, lang) })), ...resto]
}

/** 'CH-SH' -> { paese:'CH', zona:'SH' }; i cantoni senza paese dei profili di prima valgono CH. */
export function leggiZona(v: string | null | undefined): { paese: string; zona: string } {
  const s = (v || '').trim()
  if (CANTONI_CH.includes(s)) return { paese: 'CH', zona: s }
  const m = s.match(/^([A-Z]{2})(?:-(.+))?$/)
  return m ? { paese: m[1], zona: m[2] || '' } : { paese: '', zona: '' }
}

export function scriviZona(paese: string, zona: string): string {
  return paese ? (zona.trim() ? `${paese}-${zona.trim()}` : paese) : ''
}

/** Testo breve per le schede: «Milano, MI» · «Zurigo, ZH» · «Lione, Francia» · «Austin, Texas, Stati Uniti». */
export function luogoBreve(citta: string | null | undefined, regione: string | null | undefined, lang: Lang): string {
  const { paese, zona } = leggiZona(regione)
  const parti = [citta || '']
  if (paese === 'CH' || paese === 'IT') parti.push(zona)
  else if (paese) parti.push(zona, nomePaese(paese, lang))
  else if (regione) parti.push(regione)
  return parti.filter(Boolean).join(', ')
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Sigla della provincia dal nome che dà OpenStreetMap («Città metropolitana di Milano», «Provincia di Lecce»). */
export function siglaProvincia(nome: string | undefined): string {
  if (!nome) return ''
  const n = norm(nome)
  if (/bozen|sudtirol|alto adige/.test(n)) return 'BZ'
  const hit = [...PROVINCE_IT].sort((a, b) => b[1].length - a[1].length).find(([, p]) => n.includes(norm(p)))
  return hit ? hit[0] : ''
}

export type LuogoTrovato = { citta: string; paese: string; zona: string; etichetta: string; stato?: string }

type Comune = [string, string, number, number, string]
let comuniCH: Promise<Comune[]> | null = null
const caricaComuni = () => (comuniCH ??= fetch('/comuni-ch.json').then(r => (r.ok ? r.json() : [])).catch(() => []))

/** Città mentre si scrive. `paese` vuoto = tutto il mondo; 'CH' = comuni svizzeri. */
export async function cercaCitta(testo: string, paese: string, lang: Lang, segnale: AbortSignal): Promise<LuogoTrovato[]> {
  const q = testo.trim()
  if (q.length < 2) return []
  const out: LuogoTrovato[] = []
  if (!paese || paese === 'CH') {
    const nq = norm(q)
    const comuni = await caricaComuni()
    for (const c of comuni) {
      const nome = c[0].replace(/\s*\([A-Z]{2}\)$/, '')
      if (norm(nome).startsWith(nq)) out.push({ citta: nome, paese: 'CH', zona: c[1], etichetta: `${nome}, ${c[1]}, ${nomePaese('CH', lang)}` })
      if (out.length >= 5) break
    }
    if (paese === 'CH') return out
  }
  const l = lang === 'it' ? 'default' : lang
  const u = `https://photon.komoot.io/api/?limit=12&lang=${l}&q=${encodeURIComponent(q)}&osm_tag=place:city&osm_tag=place:town&osm_tag=place:village`
  const r = await fetch(u, { signal: segnale }).catch(() => null)
  if (!r?.ok) return out
  const j = await r.json().catch(() => null)
  type P = { properties?: { name?: string; countrycode?: string; state?: string; county?: string } }
  for (const f of (j?.features || []) as P[]) {
    const p = f.properties || {}
    const cc = (p.countrycode || '').toUpperCase()
    if (!p.name || !cc || (paese && cc !== paese) || cc === 'CH') continue
    const zona = cc === 'IT' ? siglaProvincia(p.county) || siglaProvincia(p.name) : (p.state || '')
    if (out.some(x => x.citta === p.name && x.paese === cc && x.zona === zona)) continue
    out.push({ citta: p.name, paese: cc, zona, stato: p.state, etichetta: [p.name, cc === 'IT' ? zona : p.state, nomePaese(cc, lang)].filter(Boolean).join(', ') })
    if (out.length >= 8) break
  }
  return out
}

/** Origine in Italia mentre si scrive: regioni, province e paesi italiani. */
export async function cercaOrigine(testo: string, lang: Lang, segnale: AbortSignal): Promise<string[]> {
  const q = norm(testo.trim())
  if (q.length < 2) return []
  const fissi = [
    ...REGIONI_ITALIA.filter(r => norm(r).startsWith(q)),
    ...PROVINCE_IT.filter(([, p]) => norm(p).startsWith(q)).map(([s, p]) => `${p} (${s})`),
  ]
  const citta = await cercaCitta(testo, 'IT', lang, segnale).catch(() => [])
  const altri = citta.map(c => (c.zona ? `${c.citta} (${c.zona})` : c.citta))
  return [...new Set([...fissi, ...altri])].slice(0, 8)
}

/** Regione italiana dal nome di OpenStreetMap («Trentino-Alto Adige/Südtirol» -> «Trentino-Alto Adige»). */
export function regioneItalia(nome: string | undefined): string {
  if (!nome) return ''
  const n = norm(nome)
  return REGIONI_ITALIA.find(r => n.startsWith(norm(r).split(/[-' ]/)[0])) || ''
}

export type TestiLuoghi = {
  paese: string; cantone: string; provincia: string; regioneStato: string; citta: string
  origineLocale: string; origineEstero: string; dove: string; tutti: string; altriPaesi: string
}
export const TL: Record<Lang, TestiLuoghi> = {
  it: { paese: 'Paese', cantone: 'Cantone', provincia: 'Provincia', regioneStato: 'Regione o stato', citta: 'Città', origineLocale: 'Sei locale o originario di dove?', origineEstero: 'Di dove sei originario in Italia?', dove: 'Dove', tutti: 'tutti', altriPaesi: 'Altri paesi' },
  de: { paese: 'Land', cantone: 'Kanton', provincia: 'Provinz', regioneStato: 'Region oder Bundesland', citta: 'Stadt', origineLocale: 'Bist du von hier oder woher stammst du?', origineEstero: 'Woher in Italien stammst du?', dove: 'Wo', tutti: 'alle', altriPaesi: 'Weitere Länder' },
  fr: { paese: 'Pays', cantone: 'Canton', provincia: 'Province', regioneStato: 'Région ou État', citta: 'Ville', origineLocale: "Êtes-vous d'ici ou originaire d'où ?", origineEstero: "D'où êtes-vous originaire en Italie ?", dove: 'Où', tutti: 'tous', altriPaesi: 'Autres pays' },
  en: { paese: 'Country', cantone: 'Canton', provincia: 'Province', regioneStato: 'Region or state', citta: 'City', origineLocale: 'Are you local, or where are you originally from?', origineEstero: 'Where in Italy are you originally from?', dove: 'Where', tutti: 'all', altriPaesi: 'Other countries' },
}
