// Chiave anti-doppione delle date tour: "2027-01-26|zurigo".
//
// ATTENZIONE: copia IDENTICA di tuttoitalia-platform/src/lib/tour/chiave.ts (normalizzaCitta
// e chiaveData, con la tabella delle grafie). Il gestionale salva nel DB la chiave
// calcolata con quella funzione: se qui si cambia anche solo una grafia, una data scritta
// a mano e la stessa data del calendario del sito non si riconoscono piu' e la tabella
// "Prossime date" mostra due righe. Tenere SEMPRE allineate le due copie (si possono
// aggiungere alias, mai cambiare quelli esistenti).
// Non e' inclusa slugArtista(): il sito usa slugTag() di lib/tag-artista.ts, che e' la stessa cosa.

const sennaAccenti = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')

// forma canonica (italiana) -> grafie accettate, tutte gia' normalizzate (minuscole, senza accenti)
const CITTA: Record<string, string[]> = {
  zurigo: ['zurich', 'zuerich', 'zurigo'],
  berna: ['bern', 'berne', 'berna'],
  basilea: ['basel', 'bale', 'basilea'],
  ginevra: ['geneve', 'geneva', 'genf', 'ginevra'],
  losanna: ['lausanne', 'losanna'],
  lucerna: ['luzern', 'lucerne', 'lucerna'],
  'san gallo': ['st gallen', 'st. gallen', 'sankt gallen', 'saint gall', 'san gallo'],
  friburgo: ['fribourg', 'freiburg', 'friburgo'],
  neuchatel: ['neuenburg', 'neuchatel'],
  bienne: ['biel', 'bienne'],
  coira: ['chur', 'coire', 'coira'],
  sciaffusa: ['schaffhausen', 'schaffhouse', 'sciaffusa'],
  milano: ['milan', 'mailand', 'milano'],
  roma: ['rome', 'rom', 'roma'],
  napoli: ['naples', 'neapel', 'napoli'],
  torino: ['turin', 'torino'],
  firenze: ['florence', 'florenz', 'firenze'],
  venezia: ['venice', 'venedig', 'venezia'],
  genova: ['genoa', 'genua', 'genova'],
  bologna: ['bologna'],
  verona: ['verona'],
  padova: ['padua', 'padova'],
  londra: ['london', 'londra'],
  parigi: ['paris', 'parigi'],
  'monaco di baviera': ['munich', 'munchen', 'muenchen', 'monaco di baviera'],
  vienna: ['wien', 'vienna'],
  berlino: ['berlin', 'berlino'],
  francoforte: ['frankfurt', 'frankfurt am main', 'francoforte'],
  colonia: ['koln', 'koeln', 'cologne', 'colonia'],
  amburgo: ['hamburg', 'amburgo'],
  bruxelles: ['brussels', 'brussel', 'bruxelles'],
  lisbona: ['lisbon', 'lisboa', 'lisbona'],
  'new york': ['new york', 'new york city', 'nyc'],
}
const INVERSO = new Map<string, string>()
for (const [canonica, grafie] of Object.entries(CITTA)) for (const g of grafie) INVERSO.set(g, canonica)

// Sigla di provincia o paese scritta fra parentesi dopo la citta': "Milano (MI)", "Zurich (CH)", "Torino (Italia)".
// Altre parentesi (es. "Frankfurt (Oder)") restano parte del nome.
const SIGLA_TRA_PARENTESI = /\s*\(\s*(?:[a-z]{2,3}|italia|italy|italien|svizzera|schweiz|suisse|switzerland)\s*\)/g

/**
 * Nome di citta' normalizzato: minuscolo, senza accenti ne' punteggiatura, con le grafie note ricondotte all'italiano.
 * Provincia, sigla del paese e tutto cio' che segue la prima virgola non fanno parte del nome ("Milano (MI)",
 * "Zurich, Switzerland" e "Milano" sono la stessa citta'): altrimenti la stessa data letta in due modi diventa due righe.
 */
export function normalizzaCitta(citta: string): string {
  const minuscola = sennaAccenti((citta || '').toLowerCase()).replace(SIGLA_TRA_PARENTESI, ' ')
  const nome = minuscola.split(',')[0].trim() || minuscola
  const base = nome.replace(/[’'`´]/g, '').replace(/[^a-z0-9. ]+/g, ' ').replace(/\s+/g, ' ').trim()
  const senzaPunti = base.replace(/\./g, '').replace(/\s+/g, ' ').trim()
  return INVERSO.get(base) ?? INVERSO.get(senzaPunti) ?? senzaPunti
}

/** Chiave della data: "<YYYY-MM-DD>|<citta normalizzata>". */
export function chiaveData(data: string, citta: string): string {
  return `${data.slice(0, 10)}|${normalizzaCitta(citta)}`
}
