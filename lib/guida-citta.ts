import dati from '@/content/ristoranti-citta.json'
import type { Lang } from '@/lib/i18n'
import type { Coord } from '@/lib/luoghi-coord'

// Dati della guida ristoranti comuni a pagine (server) e componenti (client):
// citta, elenchi dei locali, titoli delle pagine di una citta. Usati da
// components/rubrica/RistorantiCitta.tsx e da app/rubrica/[slug]/guida.
export type Locale = { nome: string; indirizzo: string; cap: string; localita: string; sito?: string; fonte: string; fonteUrl?: string; nota?: string; lat?: number; lon?: number; foto?: string; fotoCredito?: string; fotoAltre?: string[]; note?: Partial<Record<Lang, string>> }
export type Elenco = { ristoranti: Locale[]; pizzerie: Locale[] }
export type Citta = 'zurigo' | 'basilea' | 'berna' | 'ginevra' | 'losanna' | 'lugano' | 'argovia'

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
]

export const ELENCHI = (dati as { citta: Partial<Record<Citta, Elenco>> }).citta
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
