import dati from '@/content/ristoranti-citta.json'
import adesioni from '@/content/guida-adesioni.json'
import type { Lang } from '@/lib/i18n'
import type { Coord } from '@/lib/luoghi-coord'

// Dati della guida ristoranti comuni a pagine (server) e componenti (client):
// citta, elenchi dei locali, titoli delle pagine di una citta. Usati da
// components/rubrica/RistorantiCitta.tsx e da app/rubrica/[slug]/guida.
export type Locale = { nome: string; indirizzo: string; cap: string; localita: string; sito?: string; fonte: string; fonteUrl?: string; nota?: string; lat?: number; lon?: number; foto?: string; fotoCredito?: string; fotoAltre?: string[]; note?: Partial<Record<Lang, string>>; scheda?: boolean; evidenza?: boolean; telefono?: string; orari?: string; menu?: string }
export type Elenco = { ristoranti: Locale[]; pizzerie: Locale[] }
export type Citta = 'zurigo' | 'basilea' | 'berna' | 'ginevra' | 'losanna' | 'lugano' | 'argovia'
  | 'svizzera-centrale' | 'svizzera-orientale' | 'grigioni' | 'soletta' | 'vallese' | 'friburgo' | 'neuchatel'

// a = «a Zurigo» / «in Argovia» (titoli), di = «di Zurigo» / «dell'Argovia» (link alla guida).
type Frasi = Record<Lang, string>
const fr = (it: string, de: string, frn: string, en: string): Frasi => ({ it, de, fr: frn, en })
export const CITTA: { k: Citta; c: Coord; nome: Frasi; a: Frasi; di: Frasi }[] = [
  { k: 'zurigo', c: [47.37, 8.54], nome: fr('Zurigo', 'Zürich', 'Zurich', 'Zurich'), a: fr('a Zurigo', 'in Zürich', 'à Zurich', 'in Zurich'), di: fr('di Zurigo', 'in Zürich', 'à Zurich', 'in Zurich') },
  { k: 'argovia', c: [47.39, 8.04], nome: fr('Argovia', 'Aargau', 'Argovie', 'Aargau'), a: fr('in Argovia', 'im Aargau', 'en Argovie', 'in Aargau'), di: fr("dell'Argovia", 'im Aargau', 'en Argovie', 'in Aargau') },
  { k: 'basilea', c: [47.56, 7.59], nome: fr('Basilea', 'Basel', 'Bâle', 'Basel'), a: fr('a Basilea', 'in Basel', 'à Bâle', 'in Basel'), di: fr('di Basilea', 'in Basel', 'à Bâle', 'in Basel') },
  { k: 'berna', c: [46.95, 7.45], nome: fr('Berna', 'Bern', 'Berne', 'Bern'), a: fr('a Berna', 'in Bern', 'à Berne', 'in Bern'), di: fr('di Berna', 'in Bern', 'à Berne', 'in Bern') },
  { k: 'ginevra', c: [46.20, 6.14], nome: fr('Ginevra', 'Genf', 'Genève', 'Geneva'), a: fr('a Ginevra', 'in Genf', 'à Genève', 'in Geneva'), di: fr('di Ginevra', 'in Genf', 'à Genève', 'in Geneva') },
  { k: 'losanna', c: [46.52, 6.63], nome: fr('Losanna', 'Lausanne', 'Lausanne', 'Lausanne'), a: fr('a Losanna', 'in Lausanne', 'à Lausanne', 'in Lausanne'), di: fr('di Losanna', 'in Lausanne', 'à Lausanne', 'in Lausanne') },
  { k: 'lugano', c: [46.00, 8.95], nome: fr('Lugano', 'Lugano', 'Lugano', 'Lugano'), a: fr('a Lugano', 'in Lugano', 'à Lugano', 'in Lugano'), di: fr('di Lugano', 'in Lugano', 'à Lugano', 'in Lugano') },
  // Zone aggiunte il 10.12.2026 per i locali che aderiscono alla guida fuori dalle 7 città: compaiono solo con almeno un locale
  { k: 'svizzera-centrale', c: [47.05, 8.31], nome: fr('Svizzera centrale', 'Zentralschweiz', 'Suisse centrale', 'Central Switzerland'), a: fr('nella Svizzera centrale', 'in der Zentralschweiz', 'en Suisse centrale', 'in Central Switzerland'), di: fr('della Svizzera centrale', 'in der Zentralschweiz', 'en Suisse centrale', 'in Central Switzerland') },
  { k: 'svizzera-orientale', c: [47.42, 9.37], nome: fr('Svizzera orientale', 'Ostschweiz', 'Suisse orientale', 'Eastern Switzerland'), a: fr('nella Svizzera orientale', 'in der Ostschweiz', 'en Suisse orientale', 'in Eastern Switzerland'), di: fr('della Svizzera orientale', 'in der Ostschweiz', 'en Suisse orientale', 'in Eastern Switzerland') },
  { k: 'grigioni', c: [46.85, 9.53], nome: fr('Grigioni', 'Graubünden', 'Grisons', 'Graubünden'), a: fr('nei Grigioni', 'in Graubünden', 'aux Grisons', 'in Graubünden'), di: fr('dei Grigioni', 'in Graubünden', 'aux Grisons', 'in Graubünden') },
  { k: 'soletta', c: [47.21, 7.54], nome: fr('Soletta', 'Solothurn', 'Soleure', 'Solothurn'), a: fr('a Soletta', 'in Solothurn', 'à Soleure', 'in Solothurn'), di: fr('di Soletta', 'in Solothurn', 'à Soleure', 'in Solothurn') },
  { k: 'vallese', c: [46.23, 7.36], nome: fr('Vallese', 'Wallis', 'Valais', 'Valais'), a: fr('in Vallese', 'im Wallis', 'en Valais', 'in Valais'), di: fr('del Vallese', 'im Wallis', 'en Valais', 'in Valais') },
  { k: 'friburgo', c: [46.80, 7.15], nome: fr('Friburgo', 'Freiburg', 'Fribourg', 'Fribourg'), a: fr('a Friburgo', 'in Freiburg', 'à Fribourg', 'in Fribourg'), di: fr('di Friburgo', 'in Freiburg', 'à Fribourg', 'in Fribourg') },
  { k: 'neuchatel', c: [46.99, 6.93], nome: fr('Neuchâtel', 'Neuenburg', 'Neuchâtel', 'Neuchâtel'), a: fr('a Neuchâtel', 'in Neuenburg', 'à Neuchâtel', 'in Neuchâtel'), di: fr('di Neuchâtel', 'in Neuenburg', 'à Neuchâtel', 'in Neuchâtel') },
]

// Schede dei locali che hanno aderito (scripts/guida-adesioni.mjs, pubblicate dalla redazione): ognuna va
// nella zona del suo cantone; chi ha pagato l'offerta ha evidenza e sale in cima (piuVicini in RistorantiCitta).
type Scheda = { nome: string; categoria: string | null; indirizzo: string | null; cap: string | null; citta: string | null; cantone: string | null; telefono: string | null; sito: string | null; descrizione: string | null; orari: string | null; menu_url: string | null; foto: string[] | null; evidenza: boolean; lat: number | null; lon: number | null }
const ZONA: Record<string, Citta> = {
  Zurigo: 'zurigo', Argovia: 'argovia', 'Basilea Città': 'basilea', 'Basilea Campagna': 'basilea', Berna: 'berna', Ginevra: 'ginevra', Vaud: 'losanna', Ticino: 'lugano',
  Lucerna: 'svizzera-centrale', Obvaldo: 'svizzera-centrale', Nidvaldo: 'svizzera-centrale', Uri: 'svizzera-centrale', Svitto: 'svizzera-centrale', Zugo: 'svizzera-centrale',
  'San Gallo': 'svizzera-orientale', 'Appenzello Esterno': 'svizzera-orientale', 'Appenzello Interno': 'svizzera-orientale', Turgovia: 'svizzera-orientale', Glarona: 'svizzera-orientale', Sciaffusa: 'svizzera-orientale',
  Grigioni: 'grigioni', Soletta: 'soletta', Vallese: 'vallese', Friburgo: 'friburgo', 'Neuchâtel': 'neuchatel',
}
const piano = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
function unisci(base: Partial<Record<Citta, Elenco>>, schede: Scheda[]): Partial<Record<Citta, Elenco>> {
  const out: Partial<Record<Citta, Elenco>> = {}
  for (const [k, e] of Object.entries(base) as [Citta, Elenco][]) out[k] = { ristoranti: [...e.ristoranti], pizzerie: [...e.pizzerie] }
  for (const s of schede) {
    const k = s.cantone ? ZONA[s.cantone] : undefined
    if (!k || !s.nome) continue
    const e = (out[k] ||= { ristoranti: [], pizzerie: [] })
    // già nella selezione della redazione: resta quella scheda, con l'evidenza se pagata
    const gia = [...e.ristoranti, ...e.pizzerie].find(l => piano(l.nome) === piano(s.nome))
    if (gia) { if (s.evidenza) gia.evidenza = true; continue }
    const testo = s.descrizione || undefined
    const [foto, ...fotoAltre] = s.foto || []
    const l: Locale = {
      nome: s.nome, indirizzo: s.indirizzo || '', cap: s.cap || '', localita: s.citta || '', fonte: '', scheda: true, evidenza: s.evidenza,
      ...(s.sito ? { sito: s.sito } : {}), ...(s.telefono ? { telefono: s.telefono } : {}), ...(s.orari ? { orari: s.orari } : {}), ...(s.menu_url ? { menu: s.menu_url } : {}),
      ...(testo ? { nota: testo, note: { de: testo, fr: testo, en: testo } } : {}),
      ...(Number.isFinite(s.lat) && Number.isFinite(s.lon) ? { lat: s.lat!, lon: s.lon! } : {}),
      ...(foto ? { foto, ...(fotoAltre.length ? { fotoAltre } : {}) } : {}),
    }
    ;(/pizz/i.test(s.categoria || '') ? e.pizzerie : e.ristoranti).push(l)
  }
  return out
}
export const ELENCHI = unisci((dati as { citta: Partial<Record<Citta, Elenco>> }).citta, (adesioni as { schede: Scheda[] }).schede || [])
// Ancora della scheda di un locale nella pagina della sua citta' (usata anche dalla Ricerca del sito)
export const idLocaleDi = (tipo: string, nome: string, localita: string) =>
  `locale-${`${tipo} ${nome} ${localita}`.normalize('NFD').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/ +/g, '-')}`
export const DISPONIBILI = CITTA.filter(c => (ELENCHI[c.k]?.ristoranti?.length || 0) + (ELENCHI[c.k]?.pizzerie?.length || 0) > 0)

// Titolo delle pagine di una citta, usato anche per i link in fondo alla guida e per i metadati
/** Nome della guida (scelto da Cirano, 25.11.2026): uguale nelle 4 lingue, mai tradotto */
export const NOME_GUIDA = 'tuttoItalia in tavola'

export const TITOLO_CITTA: Record<Lang, (a: string) => string> = {
  it: a => `Ristoranti italiani e pizzerie ${a}`,
  de: a => `Italienische Restaurants und Pizzerien ${a}`,
  fr: a => `Restaurants italiens et pizzerias ${a}`,
  en: a => `Italian restaurants and pizzerias ${a}`,
}
