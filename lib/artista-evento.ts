import fs from 'fs'
import path from 'path'
import { tuttiEventi, eventiConArchivio, type Evento } from './eventi'
import { tuttiArticoli, tagBySlug, aliasTag, traduzioniDi, articoloBySlug, type Articolo } from './content'
import type { Lang } from './i18n'
import { slugTag } from './tag-artista'
import { chiaveData, normalizzaCitta } from './tour-chiave'
import { nomeArtistaDaTitolo, eSpettacoloOmaggio, normNome, contieneFrase, nomeDiUnaParola } from './artista-nome'
import { senzaTrattinoDeep } from './senza-trattino.mjs'
import { galleriaNascosta } from './foto'

// CONTRATTO dati della scheda evento "stile Base44" (artista, tappa, tour, articoli, gallerie).
// Il tipo e' fisso: la pagina (app/eventi/[slug]/page.tsx + componenti) lo consuma, questo
// modulo lo produce a build time dai file in content/ (articoli.json, eventi.json,
// eventi-archivio.json, artisti.json, artisti-date.json). Nessuna chiamata di rete a runtime.

export type StatoDataTour = 'confermata' | 'sold_out' | 'annullata' | 'rinviata'

/** Una riga della tabella "Prossime date": futura (o di oggi), mai gia' passata. */
export type RigaTour = {
  data: string                 // YYYY-MM-DD
  ora: string | null           // HH:MM
  citta: string
  venue: string | null
  paese: string                // nome italiano ("Svizzera", "Italia", "Stati Uniti")
  italia: boolean
  tour: string | null
  stato: StatoDataTour
  ticketUrl: string | null     // biglietti (esterni) per quella data
  eventoSlug: string | null    // se la data ha la scheda su eventi.tuttoitalia.ch
  corrente: boolean            // e' la data della pagina che si sta guardando
  fonte: 'tuttoitalia' | 'manuale' | 'auto'
  aggiunta?: string | null     // quando la data e' entrata nel gestionale (validFrom dei dati strutturati)
}

export type TappaTour = {
  numero: number               // posizione di questa data fra le date del tour (1 = la prima)
  totale: number               // quante date ha il tour (future + questa)
  inSvizzera: number           // quante date svizzere
  unicaInSvizzera: boolean
  precedente: RigaTour | null  // tappa prima di questa (se ancora futura)
  successiva: RigaTour | null
}

export type GalleriaArtista = {
  slug: string                 // slug dell'articolo (/news/<slug>)
  title: string
  date: string | null
  cover: string                // prima foto
  count: number
  images: string[]             // tutte le foto della galleria
}

export type DatiArtista = {
  nome: string                 // "Afterhours"
  slug: string                 // slugTag(nome)
  /** Tour a cui appartiene la data corrente (nome e testo dal gestionale, se scritti). */
  tour: { nome: string | null; descrizione: string | null } | null
  tappa: TappaTour | null
  /** Stato della data della pagina (anche quello scritto nel gestionale): null su una scheda d'archivio. */
  statoCorrente: StatoDataTour | null
  /** Tutte le prossime date dell'artista, nel mondo, in ordine di data; include la corrente. */
  date: RigaTour[]
  /** Articoli pubblicati sull'artista (italiano), piu' recenti prima, al massimo `max` richiesti. */
  articoli: Articolo[]
  articoliTotale: number
  /** Pagina /tags/<slug> con TUTTI gli articoli sull'artista, se esiste. */
  tagSlug: string | null
  /** Gallerie fotografiche di eventi passati dell'artista (articoli con foto), piu' recenti prima. */
  gallerie: GalleriaArtista[]
  sitoWeb: string | null
  /** Slug della pagina /artisti/<slug> se l'artista e' nel gestionale (artisti.json). */
  paginaArtista: string | null
  /** Date gia' svolte dello stesso artista nel calendario di tuttoitalia, piu' recenti prima (esclusa la pagina). */
  passati: Evento[]
}

// ─── Lettura difensiva dei file in content/ ──────────────────────────────────
// artisti.json e artisti-date.json li scrive scripts/export-eventi.mjs dalle tabelle
// artisti / artisti_date del gestionale. Finche' le tabelle non esistono (o il build gira
// senza rete) i file mancano o sono vuoti: in quel caso tutto degrada a "nessuna anagrafica,
// nessuna riga", mai a un errore. La build genera oltre 300 pagine: gli indici si costruiscono
// una volta sola per processo.

const DIR = path.join(process.cwd(), 'content')
function leggiJson(file: string): unknown {
  try { return senzaTrattinoDeep(JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf-8'))) } catch { return null }
}
const testo = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null)
const oggiZurigo = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })

type Anagrafica = {
  slug: string
  nome: string
  alias: string[]
  sitoWeb: string | null
  tourCorrente: string | null
  tourDescrizione: string | null
  /** Grafie con cui l'artista puo' comparire nei titoli (nome + alias), gia' normalizzate; la piu' lunga vince. */
  grafie: string[]
  slugGrafie: Set<string>
}
let _anag: Anagrafica[] | null = null
function anagrafiche(): Anagrafica[] {
  if (_anag) return _anag
  const grezzo = leggiJson('artisti.json')
  const out: Anagrafica[] = []
  for (const r of Array.isArray(grezzo) ? grezzo : []) {
    const o = (r || {}) as Record<string, unknown>
    const nome = testo(o.nome)
    if (!nome) continue
    const alias = (Array.isArray(o.alias) ? o.alias : []).map(testo).filter((x): x is string => !!x)
    const nomi = [nome, ...alias]
    out.push({
      slug: testo(o.slug) || slugTag(nome),
      nome,
      alias,
      sitoWeb: testo(o.sitoWeb),
      tourCorrente: testo(o.tourCorrente),
      tourDescrizione: testo(o.tourDescrizione),
      grafie: [...new Set(nomi.map(normNome).filter(Boolean))],
      slugGrafie: new Set(nomi.map(slugTag).filter(Boolean)),
    })
  }
  return (_anag = out)
}

type RigaGrezza = {
  data: string; ora: string | null; citta: string; venue: string | null; paese: string | null
  tour: string | null; ticketUrl: string | null; stato: StatoDataTour; fonte: 'manuale' | 'auto'; aggiunta: string | null
}
const STATI: StatoDataTour[] = ['confermata', 'sold_out', 'annullata', 'rinviata']
const _righePer = new Map<string, Map<string, RigaGrezza[]>>()
/** Righe di artisti-date.json (o dell'archivio artisti-date-passate.json) raggruppate per slug dell'artista. */
function righeTour(file = 'artisti-date.json'): Map<string, RigaGrezza[]> {
  if (_righePer.has(file)) return _righePer.get(file)!
  const _righe = new Map<string, RigaGrezza[]>()
  _righePer.set(file, _righe)
  const grezzo = leggiJson(file)
  for (const r of Array.isArray(grezzo) ? grezzo : []) {
    const o = (r || {}) as Record<string, unknown>
    const artista = testo(o.artista), data = testo(o.data)?.slice(0, 10), citta = testo(o.citta)
    if (!artista || !data || !/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(data) || !citta) continue
    const stato = STATI.includes(o.stato as StatoDataTour) ? (o.stato as StatoDataTour) : 'confermata'
    const riga: RigaGrezza = {
      data, citta, stato,
      ora: testo(o.ora)?.slice(0, 5) || null,
      venue: testo(o.venue),
      paese: testo(o.paese),
      tour: testo(o.tour),
      ticketUrl: testo(o.ticketUrl),
      fonte: o.fonte === 'auto' ? 'auto' : 'manuale',
      aggiunta: testo(o.aggiunta),
    }
    if (!_righe.has(artista)) _righe.set(artista, [])
    _righe.get(artista)!.push(riga)
  }
  return _righe
}

// ─── Chi e' l'artista di un evento ───────────────────────────────────────────

export type IdentitaArtista = {
  /** Nome mostrato: quello dell'anagrafica se c'e', altrimenti ricavato dal titolo. */
  nome: string
  /** slugTag(nome): pagina /tags/<slug>. */
  slug: string
  /** Nome ricavato dal solo titolo dell'evento (prima di guardare l'anagrafica). */
  derivato: string
  /** Slug dell'anagrafica collegata (artisti.json), se c'e'. */
  anagrafica: string | null
  /** Chiave per unire eventi e righe tour: slug dell'anagrafica oppure slugTag del nome ricavato. */
  chiave: string
}
const _identita = new Map<string, IdentitaArtista>()
/**
 * Artista di un evento. Il collegamento all'anagrafica avviene (nell'ordine) per slug del nome
 * ricavato dal titolo, per alias, oppure perche' il titolo contiene come parole intere il nome o
 * un alias: vince la grafia piu' lunga. Cosi' un nome scritto un po' diversamente nel
 * gestionale ("Nino D Angelo") non fa perdere il collegamento.
 * Due eccezioni, perche' "contenuto nel titolo" li unirebbe a chi non c'entra: una grafia di una
 * sola parola ("Elio", "Elisa") vale solo per uguaglianza con il nome ricavato (altrimenti
 * "Elio Germano" sarebbe Elio e le Storie Tese); uno spettacolo di omaggio ("Eine Hommage an
 * Ludovico Einaudi") e' lo spettacolo stesso, non l'artista omaggiato: nome e chiave sono del
 * titolo intero e si collega solo a un'anagrafica scritta apposta con quel nome.
 */
export function identitaArtista(titolo: string): IdentitaArtista {
  const gia = _identita.get(titolo)
  if (gia) return gia
  const omaggio = eSpettacoloOmaggio(titolo)
  const derivato = nomeArtistaDaTitolo(titolo, { tieniOmaggio: omaggio })
  const dSlug = slugTag(derivato)
  const titoloN = normNome(titolo)
  let miglior: Anagrafica | null = null
  let lunghezza = 0
  for (const a of anagrafiche()) {
    // uguaglianza del nome ricavato con il nome o un alias: batte qualsiasi "contenuto nel titolo"
    let punti = (a.slug === dSlug || a.slugGrafie.has(dSlug)) ? 1000 + normNome(a.nome).length : 0
    if (!omaggio) {
      for (const g of a.grafie) if (!nomeDiUnaParola(g) && contieneFrase(titoloN, g)) punti = Math.max(punti, g.length)
    }
    if (punti > lunghezza) { miglior = a; lunghezza = punti }
  }
  const nome = miglior ? miglior.nome : derivato
  const id: IdentitaArtista = {
    nome, slug: slugTag(nome), derivato,
    anagrafica: miglior ? miglior.slug : null,
    chiave: miglior ? miglior.slug : dSlug,
  }
  _identita.set(titolo, id)
  return id
}
function anagraficaDi(id: IdentitaArtista): Anagrafica | null {
  return id.anagrafica ? anagrafiche().find(a => a.slug === id.anagrafica) ?? null : null
}

// ─── Articoli e gallerie ─────────────────────────────────────────────────────
// Stessa regola di parlaDi() (lib/tag-artista.ts): il titolo o un tag contiene il nome come
// parole intere, senza accenti. Qui sul testo gia' normalizzato una volta sola (con gli
// apostrofi tipografici che parlaDi non vede) e con un indice, per non riscansionare gli
// articoli a ogni pagina.

type ArticoloIx = { a: Articolo; titolo: string; tag: string[]; data: string }
let _artIx: ArticoloIx[] | null = null
function articoliIt(): ArticoloIx[] {
  if (_artIx) return _artIx
  const visti = new Set<string>()
  _artIx = []
  for (const a of tuttiArticoli()) { // gia' piu' recenti prima
    if (a.lang !== 'it' || !a.title || !a.slug || visti.has(a.slug)) continue
    visti.add(a.slug)
    _artIx.push({ a, titolo: normNome(a.title), tag: (a.tags || []).map(t => normNome(t.name)).filter(Boolean), data: (a.date || '').slice(0, 10) })
  }
  return _artIx
}

// Rubriche in cui un nome di una parola nel titolo basta (articolo senza tag: «"Locura Tour» di
// Lazza»): l'articolo su una ricetta con lo zucchero sta in gastronomia, non qui.
const RUBRICHE_SPETTACOLO = new Set(['eventi', 'musica', 'cinema'])

/**
 * Un soggetto = una grafia normalizzata dell'artista. Un nome di PIU' parole si cerca nel
 * titolo o in un tag. Un nome di UNA parola ("Zucchero", "Pupo", "Carmen", "Elisa") puo' essere
 * una parola comune: serve un tag che sia esattamente quel nome, oppure un tag che inizi con
 * il nome ("Pupo Zurigo", "Lazza Tour 2025") insieme al nome nel titolo, oppure il nome nel
 * titolo di un articolo delle rubriche eventi/musica/cinema.
 */
function parlaDiSoggetto(x: ArticoloIx, s: string, unaParola: boolean): boolean {
  if (!unaParola) return contieneFrase(x.titolo, s) || x.tag.some(t => contieneFrase(t, s))
  if (x.tag.some(t => t === s)) return true
  if (!contieneFrase(x.titolo, s)) return false
  return x.tag.some(t => t.startsWith(s + ' ')) || RUBRICHE_SPETTACOLO.has(x.a.category_slug || '')
}

/** "Placido Domingo e Andrea Bocelli": un duo di nomi interi si cerca anche per ciascuno dei due. */
function soggettiDaNome(nome: string, alias: string[]): { norm: string; unaParola: boolean }[] {
  const grafie = new Set<string>()
  for (const n of [nome, ...alias]) {
    const nn = normNome(n)
    if (!nn) continue
    grafie.add(nn)
    const duo = n.split(/\s+(?:e|ed|&|and|und|et)\s+/i)
    if (duo.length === 2 && duo.every(p => normNome(p).split(' ').length >= 2)) duo.forEach(p => grafie.add(normNome(p)))
  }
  return [...grafie].map(norm => ({ norm, unaParola: nomeDiUnaParola(norm) }))
}

/**
 * Gli articoli sull'artista nella lingua della pagina: al posto di ogni articolo italiano la sua traduzione
 * (content/traduzioni.json, la stessa degli hreflang), se e' sul sito; altrimenti resta l'italiano.
 * Fino al 30.11.2026 le pagine artista e le schede evento tradotte linkavano solo gli articoli italiani, anche
 * quando la traduzione c'era: circa 3.100 link interni che non arrivavano mai alle traduzioni.
 * Stesso numero di card e stesso ordine: una traduzione gia' usata non si ripete, una senza foto prende quella
 * dell'originale.
 */
export function articoliInLingua(articoli: Articolo[], lang: Lang): Articolo[] {
  if (lang === 'it') return articoli
  const usati = new Set<string>()
  return articoli.map(a => {
    const s = traduzioniDi(a.slug)?.[lang]
    const t = s && !usati.has(s) ? articoloBySlug(s) : undefined
    if (!t || t.lang !== lang) return a
    usati.add(t.slug)
    return t.thumb || t.image ? t : { ...t, thumb: a.thumb, image: a.image }
  })
}

const _cacheArticoli = new Map<string, ArticoloIx[]>()
function articoliDi(soggetti: { norm: string; unaParola: boolean }[]): ArticoloIx[] {
  const k = soggetti.map(s => s.norm).join('|')
  let r = _cacheArticoli.get(k)
  if (!r) {
    r = articoliIt().filter(x => soggetti.some(s => parlaDiSoggetto(x, s.norm, s.unaParola)))
    _cacheArticoli.set(k, r)
  }
  return r
}

// Una "galleria fotografica di un evento passato" e' il resoconto di un concerto con le sue foto.
// Il campo galleria degli articoli e' usato anche per altro: gli annunci di un concerto (« X
// annuncia », « X torna in Svizzera », « vinci i biglietti ») hanno 3-7 foto promozionali, i
// concorsi dei negozi (rubrica imprese), gli articoli di cinema o attualita' hanno foto di
// scena o di repertorio, i festival con molti artisti (Moon & Stars, Castle On Air) hanno foto
// di tutti. Sono gallerie solo gli articoli:
//  - delle rubriche eventi e musica;
//  - con un segnale positivo: la parola foto/galleria nel titolo o in un tag (caso tipico: il
//    tag « Foto concerti italiani in Svizzera »), oppure almeno 10 foto (un resoconto che nel
//    titolo cita anche l'annuncio del nuovo tour, « Il Volo trionfa a Zurigo ... e l'annuncio
//    del nuovo tour », 24 foto), oppure da 6 foto in su se il titolo non e' un annuncio;
//  - che non citano due o piu' artisti del calendario (vedi artistiPerArticolo).
const RUBRICHE_GALLERIE = new Set(['eventi', 'musica'])
const TITOLO_ANNUNCIO = /\b(annunci\w*|arriv\w+|torn\w+|ritorno|nuov[ae] dat\w+|vinci|biglietti|prevendita|conto alla rovescia|in arrivo|aggiunt\w+)\b/
const PAROLE_FOTO = /\b(foto|fotogallery|galleria|gallery|scatti|immagini|photos?)\b/
function galleriaDiEvento(x: ArticoloIx, nFoto: number): boolean {
  if (!RUBRICHE_GALLERIE.has(x.a.category_slug || '')) return false
  if (PAROLE_FOTO.test(x.titolo) || x.tag.some(t => PAROLE_FOTO.test(t))) return true
  if (nFoto >= 10) return true
  return nFoto >= 6 && !TITOLO_ANNUNCIO.test(x.titolo)
}

// Quanti artisti diversi del calendario (eventi futuri e d'archivio) cita ciascun articolo,
// con la stessa regola degli articoli di una scheda. Un articolo che ne cita due o piu' e' un
// festival o una serata collettiva: le sue foto non sono di uno solo di loro.
let _artistiPerArticolo: Map<string, number> | null = null
function artistiPerArticolo(): Map<string, number> {
  if (_artistiPerArticolo) return _artistiPerArticolo
  _artistiPerArticolo = new Map()
  const visti = new Set<string>()
  for (const e of eventiConArchivio()) {
    if (!e.title) continue
    const id = identitaArtista(e.title)
    if (visti.has(id.chiave)) continue
    visti.add(id.chiave)
    for (const x of articoliDi(soggettiDaNome(id.nome, anagraficaDi(id)?.alias || []))) {
      _artistiPerArticolo.set(x.a.slug, (_artistiPerArticolo.get(x.a.slug) || 0) + 1)
    }
  }
  return _artistiPerArticolo
}

// ─── Paesi ───────────────────────────────────────────────────────────────────
// Nome italiano del paese. Il calendario del sito scrive "USA", le fonti ufficiali dei tour
// "United States" o "Switzerland": tutte le grafie note diventano il nome italiano.
const PAESI: Record<string, string> = {
  'usa': 'Stati Uniti', 'us': 'Stati Uniti', 'u s a': 'Stati Uniti', 'united states': 'Stati Uniti', 'united states of america': 'Stati Uniti',
  'stati uniti': 'Stati Uniti', 'stati uniti d america': 'Stati Uniti', 'etats unis': 'Stati Uniti', 'vereinigte staaten': 'Stati Uniti',
  'italy': 'Italia', 'italien': 'Italia', 'italie': 'Italia', 'italia': 'Italia',
  'switzerland': 'Svizzera', 'schweiz': 'Svizzera', 'suisse': 'Svizzera', 'svizzera': 'Svizzera',
  'germany': 'Germania', 'deutschland': 'Germania', 'allemagne': 'Germania', 'germania': 'Germania',
  'austria': 'Austria', 'osterreich': 'Austria', 'autriche': 'Austria',
  'france': 'Francia', 'frankreich': 'Francia', 'francia': 'Francia',
  'spain': 'Spagna', 'spanien': 'Spagna', 'espana': 'Spagna', 'espagne': 'Spagna', 'spagna': 'Spagna',
  'portugal': 'Portogallo', 'portogallo': 'Portogallo',
  'united kingdom': 'Regno Unito', 'uk': 'Regno Unito', 'u k': 'Regno Unito', 'great britain': 'Regno Unito', 'england': 'Regno Unito', 'regno unito': 'Regno Unito', 'gran bretagna': 'Regno Unito',
  'ireland': 'Irlanda', 'irlanda': 'Irlanda',
  'netherlands': 'Paesi Bassi', 'the netherlands': 'Paesi Bassi', 'holland': 'Paesi Bassi', 'niederlande': 'Paesi Bassi', 'olanda': 'Paesi Bassi', 'paesi bassi': 'Paesi Bassi',
  'belgium': 'Belgio', 'belgien': 'Belgio', 'belgique': 'Belgio', 'belgio': 'Belgio',
  'luxembourg': 'Lussemburgo', 'luxemburg': 'Lussemburgo', 'lussemburgo': 'Lussemburgo',
  'sweden': 'Svezia', 'schweden': 'Svezia', 'svezia': 'Svezia',
  'norway': 'Norvegia', 'norwegen': 'Norvegia', 'norvegia': 'Norvegia',
  'denmark': 'Danimarca', 'danemark': 'Danimarca', 'danimarca': 'Danimarca',
  'finland': 'Finlandia', 'finlandia': 'Finlandia',
  'poland': 'Polonia', 'polen': 'Polonia', 'polonia': 'Polonia',
  'czech republic': 'Repubblica Ceca', 'czechia': 'Repubblica Ceca', 'tschechien': 'Repubblica Ceca', 'repubblica ceca': 'Repubblica Ceca',
  'hungary': 'Ungheria', 'ungarn': 'Ungheria', 'ungheria': 'Ungheria',
  'croatia': 'Croazia', 'kroatien': 'Croazia', 'croazia': 'Croazia',
  'slovenia': 'Slovenia', 'greece': 'Grecia', 'griechenland': 'Grecia', 'grecia': 'Grecia',
  'liechtenstein': 'Liechtenstein', 'monaco': 'Monaco', 'malta': 'Malta',
  // codici ISO: il paese di una data scritta a mano nel gestionale e' testo libero ("CH")
  'ch': 'Svizzera', 'it': 'Italia', 'de': 'Germania', 'at': 'Austria', 'fr': 'Francia', 'es': 'Spagna', 'pt': 'Portogallo', 'gb': 'Regno Unito',
  'ie': 'Irlanda', 'nl': 'Paesi Bassi', 'be': 'Belgio', 'lu': 'Lussemburgo', 'se': 'Svezia', 'no': 'Norvegia', 'dk': 'Danimarca', 'fi': 'Finlandia',
  'pl': 'Polonia', 'cz': 'Repubblica Ceca', 'hu': 'Ungheria', 'hr': 'Croazia', 'si': 'Slovenia', 'gr': 'Grecia', 'li': 'Liechtenstein', 'mc': 'Monaco',
  'mt': 'Malta', 'ca': 'Canada', 'mx': 'Messico', 'br': 'Brasile', 'ar': 'Argentina', 'cl': 'Cile', 'pe': 'Perù', 'co': 'Colombia', 'uy': 'Uruguay',
  'au': 'Australia', 'jp': 'Giappone', 'cn': 'Cina',
  'canada': 'Canada', 'mexico': 'Messico', 'messico': 'Messico', 'brazil': 'Brasile', 'brasil': 'Brasile', 'brasilien': 'Brasile', 'brasile': 'Brasile',
  'argentina': 'Argentina', 'chile': 'Cile', 'cile': 'Cile', 'peru': 'Perù', 'colombia': 'Colombia', 'uruguay': 'Uruguay',
  'australia': 'Australia', 'japan': 'Giappone', 'giappone': 'Giappone', 'china': 'Cina', 'cina': 'Cina',
}
function paeseItaliano(p: string | null): string {
  const t = testo(p)
  if (!t) return ''
  const k = normNome(t)
  return Object.hasOwn(PAESI, k) ? PAESI[k] : t // hasOwn: un paese scritto "constructor" non deve pescare dal prototipo
}
// Paesi europei: solo qui il nome di una citta' certa puo' correggere il paese del calendario.
// Fuori dall'Europa i nomi italiani e europei hanno omonimi veri (Naples in Florida, Venice in
// California, Paris in Texas, London in Ontario) e il paese del calendario e' quello giusto.
const EUROPA = new Set([
  'Svizzera', 'Italia', 'Germania', 'Austria', 'Francia', 'Spagna', 'Portogallo', 'Regno Unito', 'Irlanda', 'Paesi Bassi', 'Belgio', 'Lussemburgo',
  'Svezia', 'Norvegia', 'Danimarca', 'Finlandia', 'Polonia', 'Repubblica Ceca', 'Ungheria', 'Croazia', 'Slovenia', 'Grecia', 'Liechtenstein',
  'Monaco', 'Malta', 'Slovacchia', 'Romania', 'Bulgaria', 'Serbia', 'Estonia', 'Lettonia', 'Lituania', 'Islanda', 'Cipro', 'San Marino',
])
// Citta' (nella forma di normalizzaCitta) il cui paese non e' ambiguo. Serve a due cose:
// riempire il paese delle righe che non ce l'hanno e correggere i dati del calendario quando
// contraddicono una citta' certa (capita: "München" marcata Austria), ma solo se il paese del
// calendario e' europeo (vedi EUROPA).
const PAESE_DI_CITTA: Record<string, string> = {
  zurigo: 'Svizzera', berna: 'Svizzera', basilea: 'Svizzera', ginevra: 'Svizzera', losanna: 'Svizzera', lucerna: 'Svizzera',
  'san gallo': 'Svizzera', friburgo: 'Svizzera', neuchatel: 'Svizzera', bienne: 'Svizzera', coira: 'Svizzera', sciaffusa: 'Svizzera',
  milano: 'Italia', roma: 'Italia', napoli: 'Italia', torino: 'Italia', firenze: 'Italia', venezia: 'Italia', genova: 'Italia',
  bologna: 'Italia', verona: 'Italia', padova: 'Italia',
  londra: 'Regno Unito', parigi: 'Francia', 'monaco di baviera': 'Germania', vienna: 'Austria', berlino: 'Germania',
  francoforte: 'Germania', colonia: 'Germania', amburgo: 'Germania', bruxelles: 'Belgio', lisbona: 'Portogallo', 'new york': 'Stati Uniti',
}
// Citta' svizzere e italiane in piu': solo per riempire il paese mancante, mai per correggere.
const PAESE_DI_CITTA_DEBOLE: Record<string, string> = {
  lugano: 'Svizzera', locarno: 'Svizzera', bellinzona: 'Svizzera', winterthur: 'Svizzera', montreux: 'Svizzera', sion: 'Svizzera',
  palermo: 'Italia', bari: 'Italia', catania: 'Italia', cagliari: 'Italia', trieste: 'Italia', parma: 'Italia', brescia: 'Italia', bergamo: 'Italia',
  verbania: 'Italia', como: 'Italia', rimini: 'Italia', pisa: 'Italia', perugia: 'Italia', ancona: 'Italia', lecce: 'Italia',
}

// ─── Date del tour ───────────────────────────────────────────────────────────

function statoDaEvento(e: Evento): StatoDataTour {
  const s = (e.stato || '').toLowerCase()
  if (/annull|cancel|abgesagt/.test(s)) return 'annullata'
  if (/rimand|rinvi|postpon|verschoben/.test(s)) return 'rinviata'
  return e.soldOut ? 'sold_out' : 'confermata'
}

function cittaDaEvento(e: Evento, paese: string): string {
  const c = (e.city || '').trim()
  // "Monaco" in Germania e' Monaco di Baviera: senza questo non si riconosce la riga "Munich"
  // delle fonti ufficiali e la tabella mostra due date uguali
  if (paese === 'Germania' && normNome(c) === 'monaco') return 'Monaco di Baviera'
  return c
}

function rigaDaEvento(e: Evento, corrente: boolean): RigaTour {
  let paese = paeseItaliano(e.country)
  const citta0 = (e.city || '').trim()
  const certo = PAESE_DI_CITTA[normalizzaCitta(citta0)]
  if (certo && paese !== certo && (!paese || EUROPA.has(paese))) paese = certo
  const citta = cittaDaEvento(e, paese)
  return {
    data: (e.date || '').slice(0, 10),
    ora: e.time ? e.time.slice(0, 5) : null,
    citta, venue: e.venue || null, paese, italia: paese === 'Italia',
    tour: null,
    stato: statoDaEvento(e),
    ticketUrl: e.ticketUrl || e.ticketUrl2 || null,
    eventoSlug: e.slug,
    corrente,
    fonte: 'tuttoitalia',
  }
}

/**
 * Date del tour gia' svolte (archivio, content/artisti-date-passate.json), dalla piu' recente:
 * le loro pagine restano online (lib/tappe.ts). Fuori quelle che hanno una scheda nel calendario
 * del sito (stesso giorno e stessa citta'), che restano sulla loro scheda evento d'archivio.
 */
export function datePassateTour(slug: string): RigaTour[] {
  const oggi = oggiZurigo()
  const schede = eventiPassatiDi(slug, oggi).map(e => rigaDaEvento(e, false))
  return (righeTour('artisti-date-passate.json').get(slug) || [])
    .filter(g => g.data < oggi && g.stato !== 'annullata' && !schede.some(r => stessaData(r, g)))
    .map(rigaDaGrezza)
    .sort((a, b) => b.data.localeCompare(a.data))
}

function rigaDaGrezza(g: RigaGrezza): RigaTour {
  const cn = normalizzaCitta(g.citta)
  const paese = paeseItaliano(g.paese) || PAESE_DI_CITTA[cn] || PAESE_DI_CITTA_DEBOLE[cn] || ''
  return {
    data: g.data, ora: g.ora, citta: g.citta, venue: g.venue, paese, italia: paese === 'Italia',
    tour: g.tour, stato: g.stato, ticketUrl: g.ticketUrl, eventoSlug: null, corrente: false, fonte: g.fonte, aggiunta: g.aggiunta,
  }
}

const stessoLocale = (a: string | null, b: string | null) => {
  const x = normNome(a || ''), y = normNome(b || '')
  return !!x && !!y && (x === y || x.startsWith(y + ' ') || y.startsWith(x + ' '))
}

/** La riga dell'evento e la riga del gestionale sono la stessa data (chiave data+citta', oppure stesso giorno e stesso locale). */
function stessaData(r: RigaTour, g: RigaGrezza): boolean {
  if (r.data !== g.data) return false
  return chiaveData(r.data, r.citta) === chiaveData(g.data, g.citta) || stessoLocale(r.venue, g.venue)
}

/**
 * Ultima rete anti-doppione: il calendario del sito scrive le citta' in italiano ("Stoccolma",
 * "Monaco"), le fonti ufficiali nella lingua locale ("Stockholm", "Munich") e la tabella delle
 * grafie (tour-chiave.ts) ne conosce poche. Se quel giorno la scheda del sito e' l'unica data
 * dell'artista in quel paese, la riga del gestionale e' la stessa data: nessun artista suona
 * in due citta' dello stesso paese nello stesso giorno.
 */
function gemellaPerPaese(righe: RigaTour[], g: RigaGrezza): RigaTour | undefined {
  const paese = rigaDaGrezza(g).paese
  if (!paese) return undefined
  const candidate = righe.filter(r => r.fonte === 'tuttoitalia' && r.data === g.data && r.paese === paese)
  return candidate.length === 1 ? candidate[0] : undefined
}

const ordineData = (a: RigaTour, b: RigaTour) =>
  a.data.localeCompare(b.data) || (a.ora || '99:99').localeCompare(b.ora || '99:99') || a.citta.localeCompare(b.citta)

// Eventi del calendario per artista (chiave dell'identita'), costruito una volta sola.
let _perArtista: Map<string, Evento[]> | null = null
function eventiPerArtista(): Map<string, Evento[]> {
  if (_perArtista) return _perArtista
  _perArtista = new Map()
  for (const e of tuttiEventi()) {
    if (!e.date || !e.title) continue
    const k = identitaArtista(e.title).chiave
    if (!_perArtista.has(k)) _perArtista.set(k, [])
    _perArtista.get(k)!.push(e)
  }
  return _perArtista
}

/**
 * Unione delle date: eventi futuri del calendario del sito (qualsiasi paese) + righe del
 * gestionale (manuali o lette dalle fonti ufficiali). A parita' di data vince la scheda del
 * sito, arricchita con tour, biglietti e orario della riga se mancano.
 * `e`: la scheda evento che si sta guardando (la sua riga e' "corrente"); null sulla pagina artista.
 */
function dateTour(e: Evento | null, chiave: string, oggi: string): RigaTour[] {
  const righe: RigaTour[] = []
  const eventi = (eventiPerArtista().get(chiave) || []).filter(x => (x.date || '') >= oggi)
  if (e && (e.date || '') >= oggi && !eventi.some(x => x.slug === e.slug)) eventi.push(e) // la pagina stessa c'e' sempre
  for (const x of eventi) righe.push(rigaDaEvento(x, !!e && x.slug === e.slug))

  for (const g of righeTour().get(chiave) || []) {
    if (g.data < oggi) continue
    const gemella = righe.find(r => stessaData(r, g)) ?? gemellaPerPaese(righe, g)
    if (gemella) {
      if (gemella.fonte === 'tuttoitalia') {
        if (!gemella.tour) gemella.tour = g.tour
        if (!gemella.ticketUrl) gemella.ticketUrl = g.ticketUrl
        if (!gemella.ora) gemella.ora = g.ora
        if (!gemella.venue) gemella.venue = g.venue
        if (!gemella.paese) { gemella.paese = paeseItaliano(g.paese); gemella.italia = gemella.paese === 'Italia' }
        // annullata o rinviata scritta nel gestionale vale piu' di un calendario non ancora aggiornato
        if (g.stato === 'annullata' || g.stato === 'rinviata') gemella.stato = g.stato
        else if (g.stato === 'sold_out' && gemella.stato === 'confermata') gemella.stato = 'sold_out'
      }
      continue
    }
    righe.push(rigaDaGrezza(g))
  }
  return righe.sort(ordineData)
}

// ─── Tour e tappa ────────────────────────────────────────────────────────────

function tourEtappa(e: Evento, anag: Anagrafica | null, date: RigaTour[], oggi: string): { tour: DatiArtista['tour']; tappa: TappaTour | null } {
  // Una scheda d'archivio non ha un tour "in corso": niente tour ne' tappa.
  if (!e.date || e.date < oggi) return { tour: null, tappa: null }
  const corrente = date.find(r => r.corrente) ?? null

  // Nome: la riga della data (stessa chiave dell'evento), poi il tour in corso dell'anagrafica.
  const dellaRiga = corrente?.tour ?? null
  const nome = dellaRiga || anag?.tourCorrente || null
  // La descrizione e' scritta per il tour in corso: vale solo se il nome non la contraddice.
  const coerente = !dellaRiga || !anag?.tourCorrente || normNome(dellaRiga) === normNome(anag.tourCorrente)
  const descrizione = coerente ? anag?.tourDescrizione ?? null : null
  const tour = nome || descrizione ? { nome, descrizione } : null

  // Una data annullata resta nella tabella (con il suo stato) ma non e' una tappa: non si conta
  // ne' si indica come precedente o successiva, e vale anche per la pagina stessa.
  if (corrente?.stato === 'annullata') return { tour, tappa: null }

  // Tappa: fra le date dello stesso tour (con nome: quelle col nome o senza nome; senza nome: tutte).
  const nomeN = nome ? normNome(nome) : null
  const insieme = date.filter(r => r.corrente || (r.stato !== 'annullata' && (!nomeN || !r.tour || normNome(r.tour) === nomeN)))
  if (insieme.length < 2 || !corrente) return { tour, tappa: null }
  const i = insieme.indexOf(corrente)
  const inSvizzera = insieme.filter(r => r.paese === 'Svizzera').length
  return {
    tour,
    tappa: {
      numero: i + 1,
      totale: insieme.length,
      inSvizzera,
      unicaInSvizzera: inSvizzera === 1 && corrente.paese === 'Svizzera',
      precedente: i > 0 ? insieme[i - 1] : null,
      successiva: i < insieme.length - 1 ? insieme[i + 1] : null,
    },
  }
}

// ─── API ─────────────────────────────────────────────────────────────────────

/** Slug della pagina /tags/<slug> dell'artista, se esiste (seguendo gli alias dei tag gemelli). */
function paginaTag(id: IdentitaArtista, anag: Anagrafica | null): string | null {
  const candidati = [id.slug, ...(anag ? [...anag.slugGrafie] : [])]
  const alias = aliasTag()
  for (const c of candidati) {
    const slug = alias.get(c)?.canonico_slug ?? c
    if (tagBySlug(slug)) return slug
  }
  return null
}

/**
 * Dati della scheda per l'evento `e` (futuro o d'archivio). Sezioni vuote = array vuoti / null.
 * Funzione pura a parita' di file in content/ e di data: nessun accesso alla rete.
 * `oggi` (YYYY-MM-DD, default la data di Zurigo al momento della build) serve solo ai test.
 */
export function datiArtista(e: Evento, opzioni?: { maxArticoli?: number; maxGallerie?: number; oggi?: string }): DatiArtista {
  const maxArticoli = Math.max(0, opzioni?.maxArticoli ?? 8)
  const maxGallerie = Math.max(0, opzioni?.maxGallerie ?? 6)
  const oggi = opzioni?.oggi || oggiZurigo()

  const id = identitaArtista(e.title)
  const anag = anagraficaDi(id)
  const date = dateTour(e, id.chiave, oggi)
  const { tour, tappa } = tourEtappa(e, anag, date, oggi)

  const articoli = articoliDi(soggettiDaNome(id.nome, anag?.alias || []))
  const gallerie = gallerieDi(articoli, oggi, maxGallerie)

  return {
    nome: id.nome,
    slug: id.slug,
    tour,
    tappa,
    statoCorrente: date.find(r => r.corrente)?.stato ?? null,
    date,
    articoli: articoli.slice(0, maxArticoli).map(x => x.a),
    articoliTotale: articoli.length,
    tagSlug: paginaTag(id, anag),
    gallerie,
    sitoWeb: anag?.sitoWeb ?? null,
    paginaArtista: anag?.slug ?? null,
    passati: eventiPassatiDi(id.chiave, oggi).filter(x => x.id !== e.id && x.slug !== e.slug),
  }
}

// Gallerie: articoli con almeno 3 foto, gia' usciti, che sono il resoconto di un evento di
// questo artista (vedi galleriaDiEvento). Sono "gallerie di eventi passati": le foto
// promozionali di un concerto ancora da venire non lo sono.
function gallerieDi(articoli: ArticoloIx[], oggi: string, max: number): GalleriaArtista[] {
  const gallerie: GalleriaArtista[] = []
  const artistiCitati = artistiPerArticolo()
  for (const x of articoli) {
    if (gallerie.length >= max) break
    const foto = (x.a.gallery || []).filter(u => typeof u === 'string' && u)
    if (foto.length < 3 || (x.data && x.data > oggi) || !galleriaDiEvento(x, foto.length)) continue
    if ((artistiCitati.get(x.a.slug) || 0) >= 2) continue
    // spunta «Non far comparire le foto nella galleria» del gestionale (lib/foto.ts)
    if (galleriaNascosta(x.a.slug)) continue
    gallerie.push({ slug: x.a.slug, title: x.a.title, date: x.a.date || null, cover: foto[0], count: foto.length, images: foto })
  }
  return gallerie
}

// ─── Pagine /artisti ─────────────────────────────────────────────────────────
// Una pagina per ogni artista del gestionale (artisti.json), sempre online: anche quando
// l'artista non ha date in programma restano articoli, foto ed eventi gia' passati.

export type SchedaArtista = {
  slug: string
  nome: string
  sitoWeb: string | null
  tour: { nome: string | null; descrizione: string | null } | null
  /** Tutte le prossime date nel mondo (eventi del sito + gestionale), nessuna "corrente". */
  date: RigaTour[]
  /** Eventi del calendario di tuttoitalia: in programma e gia' svolti (piu' recenti prima). */
  eventi: Evento[]
  passati: Evento[]
  articoli: Articolo[]
  articoliTotale: number
  tagSlug: string | null
  gallerie: GalleriaArtista[]
  /** Foto d'artista presa dal suo evento piu' vicino (o piu' recente), se c'e'. */
  foto: string | null
}

export type VoceArtista = {
  slug: string
  nome: string
  foto: string | null
  date: number
  prossima: RigaTour | null
  /** Prima data in Svizzera, se ce n'e' una. */
  svizzera: RigaTour | null
}

const _passatiPer = new Map<string, Evento[]>()
let _passatiPronti = false
function eventiPassatiDi(chiave: string, oggi: string): Evento[] {
  if (!_passatiPronti) {
    _passatiPronti = true
    for (const e of eventiConArchivio()) {
      if (!e.date || !e.title || e.date >= oggi) continue
      const k = identitaArtista(e.title).chiave
      if (!_passatiPer.has(k)) _passatiPer.set(k, [])
      _passatiPer.get(k)!.push(e)
    }
    for (const l of _passatiPer.values()) l.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  }
  return _passatiPer.get(chiave) || []
}

function fotoArtista(eventi: Evento[], passati: Evento[]): string | null {
  for (const e of [...eventi, ...passati]) {
    const f = e.headerImage || e.image
    if (f) return f
  }
  return null
}

/** Slug di tutte le pagine artista (una per anagrafica del gestionale). */
export function slugArtisti(): string[] {
  return [...new Set(anagrafiche().map(a => a.slug))]
}

/** Tutti gli artisti del gestionale, in ordine alfabetico, con il riassunto delle prossime date. */
export function elencoArtisti(opzioni?: { oggi?: string }): VoceArtista[] {
  const oggi = opzioni?.oggi || oggiZurigo()
  const visti = new Set<string>()
  const out: VoceArtista[] = []
  for (const a of anagrafiche()) {
    if (visti.has(a.slug)) continue
    visti.add(a.slug)
    const date = dateTour(null, a.slug, oggi).filter(r => r.stato !== 'annullata')
    const eventi = (eventiPerArtista().get(a.slug) || []).filter(x => (x.date || '') >= oggi)
    out.push({
      slug: a.slug, nome: a.nome,
      foto: fotoArtista(eventi, eventiPassatiDi(a.slug, oggi)),
      date: date.length,
      prossima: date[0] ?? null,
      svizzera: date.find(r => r.paese === 'Svizzera') ?? null,
    })
  }
  return out.sort((x, y) => x.nome.localeCompare(y.nome, 'it'))
}

/** Dati della pagina /artisti/<slug>; null se l'artista non e' nel gestionale. */
export function schedaArtista(slug: string, opzioni?: { maxArticoli?: number; maxGallerie?: number; oggi?: string }): SchedaArtista | null {
  const anag = anagrafiche().find(a => a.slug === slug)
  if (!anag) return null
  const oggi = opzioni?.oggi || oggiZurigo()
  const eventi = (eventiPerArtista().get(anag.slug) || []).filter(x => (x.date || '') >= oggi)
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  const passati = eventiPassatiDi(anag.slug, oggi)
  const articoli = articoliDi(soggettiDaNome(anag.nome, anag.alias))
  const id: IdentitaArtista = { nome: anag.nome, slug: slugTag(anag.nome), derivato: anag.nome, anagrafica: anag.slug, chiave: anag.slug }
  const tour = anag.tourCorrente || anag.tourDescrizione ? { nome: anag.tourCorrente, descrizione: anag.tourDescrizione } : null
  return {
    slug: anag.slug,
    nome: anag.nome,
    sitoWeb: anag.sitoWeb,
    tour,
    date: dateTour(null, anag.slug, oggi),
    eventi,
    passati,
    articoli: articoli.slice(0, Math.max(0, opzioni?.maxArticoli ?? 12)).map(x => x.a),
    articoliTotale: articoli.length,
    tagSlug: paginaTag(id, anag),
    gallerie: gallerieDi(articoli, oggi, Math.max(0, opzioni?.maxGallerie ?? 6)),
    foto: fotoArtista(eventi, passati),
  }
}
