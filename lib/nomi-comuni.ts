// Nomi dei comuni svizzeri nelle quattro lingue (Cirano, 03.11.2026): in ogni casella del sito dove si
// scrive una città si può scrivere Zurigo, Zürich o Zurich, Lucerna, Luzern o Lucerne, Ginevra, Genf,
// Genève o Geneva, e si trova sempre lo stesso comune. La proposta esce nella lingua della pagina.
// Chiave = nome ufficiale in public/comuni-ch.json; valori it, de, fr, en. Modulo puro (anche client).
import type { Lang } from './i18n'

export const NOMI_COMUNI: Record<string, [string, string, string, string]> = {
  'Zürich': ['Zurigo', 'Zürich', 'Zurich', 'Zurich'],
  'Luzern': ['Lucerna', 'Luzern', 'Lucerne', 'Lucerne'],
  'Genève': ['Ginevra', 'Genf', 'Genève', 'Geneva'],
  'Bern': ['Berna', 'Bern', 'Berne', 'Bern'],
  'Basel': ['Basilea', 'Basel', 'Bâle', 'Basel'],
  'Lausanne': ['Losanna', 'Lausanne', 'Lausanne', 'Lausanne'],
  'St. Gallen': ['San Gallo', 'St. Gallen', 'Saint-Gall', 'St. Gallen'],
  'Zug': ['Zugo', 'Zug', 'Zoug', 'Zug'],
  'Chur': ['Coira', 'Chur', 'Coire', 'Chur'],
  'Schaffhausen': ['Sciaffusa', 'Schaffhausen', 'Schaffhouse', 'Schaffhausen'],
  'Solothurn': ['Soletta', 'Solothurn', 'Soleure', 'Solothurn'],
  'Fribourg': ['Friburgo', 'Freiburg', 'Fribourg', 'Fribourg'],
  'Biel/Bienne': ['Bienne', 'Biel', 'Bienne', 'Biel/Bienne'],
  'Neuchâtel': ['Neuchâtel', 'Neuenburg', 'Neuchâtel', 'Neuchâtel'],
  'Sion': ['Sion', 'Sitten', 'Sion', 'Sion'],
  'Brig-Glis': ['Briga', 'Brig', 'Brigue', 'Brig'],
  'Thun': ['Thun', 'Thun', 'Thoune', 'Thun'],
  'Sierre': ['Sierre', 'Siders', 'Sierre', 'Sierre'],
  'Delémont': ['Delémont', 'Delsberg', 'Delémont', 'Delémont'],
  'Murten': ['Morat', 'Murten', 'Morat', 'Murten'],
  'Visp': ['Visp', 'Visp', 'Viège', 'Visp'],
  'Martigny': ['Martigny', 'Martinach', 'Martigny', 'Martigny'],
  'Glarus': ['Glarona', 'Glarus', 'Glaris', 'Glarus'],
  'Altdorf (UR)': ['Altdorf', 'Altdorf', 'Altdorf', 'Altdorf'],
  'Schwyz': ['Svitto', 'Schwyz', 'Schwyz', 'Schwyz'],
  'Bellinzona': ['Bellinzona', 'Bellenz', 'Bellinzone', 'Bellinzona'],
  'Locarno': ['Locarno', 'Luggarus', 'Locarno', 'Locarno'],
  'Porrentruy': ['Porrentruy', 'Pruntrut', 'Porrentruy', 'Porrentruy'],
  'Disentis/Mustér': ['Disentis', 'Disentis', 'Disentis', 'Disentis'],
  'St. Moritz': ['San Maurizio', 'St. Moritz', 'Saint-Moritz', 'St. Moritz'],
  'Samedan': ['Samedan', 'Samaden', 'Samedan', 'Samedan'],
  'Scuol': ['Scuol', 'Schuls', 'Scuol', 'Scuol'],
}

const IDX: Record<Lang, number> = { it: 0, de: 1, fr: 2, en: 3 }
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/** Tutti i modi di scrivere il comune (ufficiale + 4 lingue), già normalizzati: senza accenti, minuscoli. */
export function nomiComune(ufficiale: string): string[] {
  return [...new Set([ufficiale, ...(NOMI_COMUNI[ufficiale] ?? [])].map(norm))]
}

/** Nome del comune nella lingua della pagina (Zürich → Zurigo in italiano). */
export function nomeComuneIn(ufficiale: string, lang: Lang): string {
  return NOMI_COMUNI[ufficiale]?.[IDX[lang] ?? 0] ?? ufficiale
}

/** Quanto il testo scritto somiglia al comune: 0 uguale, 1 inizia così, 2 contiene, -1 niente. */
export function rangoComune(ufficiale: string, testoNorm: string): number {
  let r = -1
  for (const nn of nomiComune(ufficiale)) {
    const v = nn === testoNorm ? 0 : nn.startsWith(testoNorm) ? 1 : nn.includes(testoNorm) ? 2 : -1
    if (v >= 0 && (r < 0 || v < r)) r = v
  }
  return r
}

/** Testo scritto (in qualunque lingua) → nome ufficiale, se è uno dei comuni con più nomi. «Zurigo» → «Zürich». */
export function comuneUfficiale(testo: string): string | null {
  const t = norm(testo)
  for (const n of Object.keys(NOMI_COMUNI)) if (nomiComune(n).includes(t)) return n
  return null
}

/** Nel testo di un indirizzo, il nome della città in fondo diventa quello ufficiale:
 *  «Bahnhofstrasse 1 Zurigo» → «Bahnhofstrasse 1 Zürich» (l'elenco della Confederazione conosce solo questi).
 *  Solo in fondo: «Via Zurigo 5 Lugano» resta com'è. */
export function conNomiUfficiali(testo: string): string {
  const parole = testo.trimEnd().split(/(\s+)/)
  // la città può essere di una o due parole («San Gallo»)
  for (const n of [3, 1]) {
    if (parole.length < n + 2) continue
    const coda = parole.slice(-n).join('')
    const uff = comuneUfficiale(coda)
    if (uff) return parole.slice(0, -n).join('') + uff
  }
  return testo
}
