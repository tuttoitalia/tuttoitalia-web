// Concorsi presenti al momento del build (scripts/export-concorsi.mjs → content/concorsi.json e
// content/concorsi-termini.json) piu' l'archivio storico di Base44 (content/concorsi-storico.json, committato:
// vedi components/concorsi/storico.ts). SOLO server: legge i file con fs. Il modulo di partecipazione (client)
// non importa questo file: riceve i dati dalla pagina come proprieta'.
//
// Difensivo come il resto del sito: file mancanti o rotti = elenco vuoto, mai un errore di build.
// Nessun segreto e nessuna colonna privata: l'export legge con la chiave pubblica le sole colonne
// pubbliche (niente risposte_corrette, niente dati dei partecipanti).
//
// IMPORTANTE sul tempo: le pagine sono statiche, quindi "attivo" e "scaduto" qui sono calcolati
// all'ora del BUILD. Lo stato vero (iscrizioni aperte, chiuse, estratto) lo da' a chi apre la pagina
// l'API del gestionale, interrogata dal modulo; il sito si ricostruisce ogni notte e a ogni modifica
// pubblicata dal gestionale.
import fs from 'fs'
import path from 'path'
import type { ConcorsoPubblico, DomandaQuiz, DomandaSondaggio, Premio, StatoConcorso, TerminiPubblici, VincitorePubblico } from '@/components/concorsi/tipi'
import { fmtDataEvento, vincitoriMostrabili, type LangConc } from '@/components/concorsi/formato'
import { SITO, PREFISSO_EVENTI } from '@/components/concorsi/lingua'
import { leggiVociStorico, normalizzaTitolo, unisciStorico } from '@/components/concorsi/storico'
import { eventiConArchivio, eventoUrl } from '@/lib/eventi'

const DIR = path.join(process.cwd(), 'content')
const STATI_PUBBLICI: StatoConcorso[] = ['pubblicato', 'chiuso', 'estratto']

function leggiArray(file: string): unknown[] {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf-8'))
    return Array.isArray(j) ? j : []
  } catch { return [] }
}

const testo = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null)
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const stringhe = (v: unknown): string[] => lista(v).map(testo).filter((x): x is string => !!x)
const numero = (v: unknown, def: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : def)

/** Una riga del JSON diventa un ConcorsoPubblico con tutti i campi al loro posto, oppure null se manca l'essenziale. */
function normalizza(raw: unknown): ConcorsoPubblico | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const slug = testo(r.slug), titolo = testo(r.titolo), id = testo(r.id)
  const stato = r.stato as StatoConcorso
  if (!slug || !titolo || !id || !STATI_PUBBLICI.includes(stato)) return null

  const premi: Premio[] = lista(r.premi).flatMap(p => {
    const o = p as Record<string, unknown> | null
    const descrizione = testo(o?.descrizione)
    return o && descrizione ? [{ ordine: numero(o.ordine, 1), descrizione, vincitori: Math.max(1, numero(o.vincitori, 1)) }] : []
  }).sort((a, b) => a.ordine - b.ordine)

  const domande: DomandaQuiz[] = lista(r.domande).flatMap(d => {
    const o = d as Record<string, unknown> | null
    // le opzioni del quiz restano ESATTAMENTE come sono nel JSON (niente trim): il gestionale confronta la risposta sul testo
    // esatto, e un concorso importato da Base44 puo' avere un'opzione con lo spazio in coda ("Sette ") uguale alla risposta corretta.
    // Si scartano solo le opzioni vuote.
    const idd = testo(o?.id), t = testo(o?.testo)
    const opzioni = lista(o?.opzioni).filter((x): x is string => typeof x === 'string' && x.trim() !== '')
    return o && idd && t && opzioni.length ? [{ id: idd, testo: t, opzioni, obbligatoria: o.obbligatoria !== false }] : []
  })

  const sondaggio: DomandaSondaggio[] = lista(r.sondaggio).flatMap(d => {
    const o = d as Record<string, unknown> | null
    const ids = testo(o?.id), t = testo(o?.testo)
    const tipo = o?.tipo === 'multipla' || o?.tipo === 'testo' ? o.tipo : 'scelta'
    const opzioni = stringhe(o?.opzioni)
    // obbligatoria: lo decide il flag di ogni domanda (il server rifiuta l'iscrizione senza risposta, il modulo la chiede)
    // introduzione: la descrizione del sondaggio, sulla sua prima domanda (testo semplice: React lo mostra senza interpretarlo)
    const introduzione = testo(o?.introduzione)
    return o && ids && t && (tipo === 'testo' || opzioni.length) ? [{ id: ids, testo: t, tipo, opzioni, obbligatoria: o.obbligatoria === true, ...(introduzione ? { introduzione } : {}) }] : []
  })

  const vincitori: VincitorePubblico[] = lista(r.vincitori_pubblici).flatMap(v => {
    const o = v as Record<string, unknown> | null
    const nome = testo(o?.nome)
    return nome ? [{ nome, premio: testo(o?.premio) || '' }] : []
  })

  const usaQuiz = r.usa_quiz === true && domande.length > 0
  return {
    id, slug, titolo, stato,
    sottotitolo: testo(r.sottotitolo),
    tipo: testo(r.tipo) || 'Concerto',
    descrizione: testo(r.descrizione),
    immagine_url: testo(r.immagine_url),
    galleria_urls: stringhe(r.galleria_urls),
    evento_id: testo(r.evento_id),
    luogo: testo(r.luogo), venue: testo(r.venue), paese: testo(r.paese),
    data_evento: testo(r.data_evento),
    data_inizio: testo(r.data_inizio), data_fine: testo(r.data_fine), data_estrazione: testo(r.data_estrazione),
    premi,
    usa_quiz: usaQuiz,
    // il quiz a passi esiste solo se c'e' davvero un quiz da fare (stessa regola del server: flag acceso e almeno una domanda)
    quiz_a_passi: usaQuiz && r.quiz_a_passi === true,
    datato: r.datato === true,
    domande,
    sondaggio,
    termini_id: testo(r.termini_id),
    eta_minima: Math.max(0, Math.min(99, Math.round(numero(r.eta_minima, 18)))),
    paesi_ammessi: stringhe(r.paesi_ammessi),
    seo_title: testo(r.seo_title), seo_description: testo(r.seo_description), seo_keywords: stringhe(r.seo_keywords),
    traduzioni: r.traduzioni && typeof r.traduzioni === 'object' && !Array.isArray(r.traduzioni) ? r.traduzioni as ConcorsoPubblico['traduzioni'] : {},
    vincitori_pubblici: vincitori,
    pubblicato_at: testo(r.pubblicato_at),
    updated_at: testo(r.updated_at),
  }
}

let _concorsi: ConcorsoPubblico[] | null = null
/**
 * Tutti i concorsi non in bozza esportati dal gestionale (cache di modulo, ordine dell'export) piu' le voci
 * dell'archivio storico che il gestionale non ha ancora: dove lo stesso concorso c'e' in entrambi vince il gestionale.
 */
export function tuttiConcorsi(): ConcorsoPubblico[] {
  if (!_concorsi) {
    const visti = new Set<string>()
    const gestionale = leggiArray('concorsi.json')
      .map(normalizza)
      .filter((c): c is ConcorsoPubblico => !!c && !visti.has(c.slug) && !!visti.add(c.slug))
    _concorsi = unisciStorico(gestionale, leggiVociStorico(leggiArray('concorsi-storico.json')))
  }
  return _concorsi
}

export function concorsoBySlug(slug: string): ConcorsoPubblico | undefined {
  return tuttiConcorsi().find(c => c.slug === slug)
}

/**
 * Titolo della pagina per i motori di ricerca: quello SEO scritto nel gestionale, altrimenti il titolo del concorso. Due
 * concorsi con lo stesso titolo (due serate dello stesso artista: nell'archivio di Base44 "Andrea Pucci" ce n'e' due, e restano
 * due anche dopo l'importazione) avrebbero due pagine con lo stesso <title>: in quel caso si aggiunge la data dell'evento,
 * che li distingue. Senza data, o con un titolo SEO scritto a mano, resta il titolo com'e'.
 */
export function titoloPagina(c: ConcorsoPubblico, lang: LangConc = 'it'): string {
  if (c.seo_title) return c.seo_title
  const data = fmtDataEvento(c.data_evento, lang)
  if (!data) return c.titolo
  const mio = normalizzaTitolo(c.titolo)
  const omonimo = tuttiConcorsi().some(x => x.slug !== c.slug && !x.seo_title && normalizzaTitolo(x.titolo) === mio)
  return omonimo ? `${c.titolo} (${data})` : c.titolo
}

// ── Stato a una certa ora ─────────────────────────────────────────────────────

export type FaseConcorso = 'aperto' | 'non_ancora' | 'scaduto' | 'chiuso' | 'estratto'

const ms = (iso: string | null): number => (iso ? Date.parse(iso) : NaN)

/**
 * Dove si trova un concorso all'ora data (stato scritto nel gestionale + date):
 *  - datato (concorso gia' concluso inserito a mano) o estratto: concluso, senza modulo;
 *  - chiuso: lo dice il gestionale;
 *  - pubblicato ma con la chiusura gia' passata (o, senza chiusura, l'estrazione gia' passata): scaduto;
 *  - pubblicato con l'apertura ancora nel futuro: non_ancora;
 *  - altrimenti aperto.
 */
export function faseConcorso(c: ConcorsoPubblico, adesso: Date = new Date()): FaseConcorso {
  // un concorso datato non ha mai iscrizioni: anche se nel gestionale resta "pubblicato", con le date di un anno fa risulterebbe "scaduto"
  if (c.datato || c.stato === 'estratto') return 'estratto'
  if (c.stato !== 'pubblicato') return 'chiuso'
  const t = adesso.getTime()
  const fine = ms(c.data_fine), inizio = ms(c.data_inizio), estr = ms(c.data_estrazione)
  if (!Number.isNaN(fine) ? fine <= t : (!Number.isNaN(estr) && estr <= t)) return 'scaduto'
  if (!Number.isNaN(inizio) && inizio > t) return 'non_ancora'
  return 'aperto'
}

/** Il concorso e' ancora "in corso" (iscrizioni aperte o in apertura). */
export const eAttivo = (c: ConcorsoPubblico, adesso: Date = new Date()): boolean => {
  const f = faseConcorso(c, adesso)
  return f === 'aperto' || f === 'non_ancora'
}

/** Istante che serve per ordinare: estrazione, altrimenti chiusura, altrimenti data dell'evento. */
function chiaveData(c: ConcorsoPubblico): number {
  const v = [ms(c.data_estrazione), ms(c.data_fine), ms(c.data_evento ? `${c.data_evento}T12:00:00Z` : null)].find(x => !Number.isNaN(x))
  return v ?? Number.MAX_SAFE_INTEGER
}

/** Concorsi in corso, quello che si chiude per primo in alto. */
export function concorsiAttivi(adesso: Date = new Date()): ConcorsoPubblico[] {
  return tuttiConcorsi().filter(c => eAttivo(c, adesso)).sort((a, b) => chiaveData(a) - chiaveData(b) || a.titolo.localeCompare(b.titolo, 'it'))
}

/** Per l'archivio conta la data dell'evento, quella mostrata nella riga; poi estrazione e chiusura (Cirano, 03.11.2026:
 *  Pausini a Ginevra il 1° novembre finiva sotto Nek di aprile perche' si ordinava per estrazione). */
function chiaveArchivio(c: ConcorsoPubblico): number {
  const v = [ms(c.data_evento ? `${c.data_evento}T12:00:00Z` : null), ms(c.data_estrazione), ms(c.data_fine)].find(x => !Number.isNaN(x))
  return v ?? Number.MAX_SAFE_INTEGER
}

/** Concorsi finiti (chiusi, estratti, pubblicati scaduti), dal piu' recente. */
export function concorsiTerminati(adesso: Date = new Date()): ConcorsoPubblico[] {
  return tuttiConcorsi().filter(c => !eAttivo(c, adesso)).sort((a, b) => {
    const ka = chiaveArchivio(a), kb = chiaveArchivio(b)
    // senza nessuna data in fondo; il resto dal piu' recente
    if (ka === kb) return a.titolo.localeCompare(b.titolo, 'it')
    if (ka === Number.MAX_SAFE_INTEGER) return 1
    if (kb === Number.MAX_SAFE_INTEGER) return -1
    return kb - ka
  })
}

/**
 * Quanti concorsi abbiamo svolto e quanti vincitori hanno avuto: i concorsi conclusi (estratti, datati o dell'archivio)
 * e i nomi mostrabili dei loro vincitori. Un concorso chiuso con l'estrazione ancora da fare non e' "svolto".
 */
export function riepilogoSvolti(adesso: Date = new Date()): { concorsi: number; vincitori: number } {
  const svolti = tuttiConcorsi().filter(c => faseConcorso(c, adesso) === 'estratto')
  return { concorsi: svolti.length, vincitori: svolti.reduce((n, c) => n + vincitoriMostrabili(c.vincitori_pubblici).length, 0) }
}

/** Il concorso ATTIVO collegato a un evento del calendario (id dell'evento), se c'e'. */
export function concorsoPerEvento(eventoId: string | null | undefined, adesso: Date = new Date()): ConcorsoPubblico | undefined {
  if (!eventoId) return undefined
  return concorsiAttivi(adesso).find(c => c.evento_id === eventoId)
}

/** Vincitori da mostrare, con i nomi gia' ripuliti (vedi nomeVincitoreSicuro). */
export function vincitoriDelConcorso(c: ConcorsoPubblico) {
  return vincitoriMostrabili(c.vincitori_pubblici)
}

// ── Termini e condizioni ──────────────────────────────────────────────────────

let _termini: TerminiPubblici[] | null = null
function tuttiTermini(): TerminiPubblici[] {
  if (!_termini) {
    _termini = leggiArray('concorsi-termini.json').flatMap(raw => {
      const r = raw as Record<string, unknown> | null
      const id = testo(r?.id), contenuto = testo(r?.contenuto)
      if (!r || !id || !contenuto) return []
      const lingua = r.lingua === 'de' || r.lingua === 'fr' || r.lingua === 'en' ? r.lingua : 'it'
      return [{ id, titolo: testo(r.titolo) || 'Termini e condizioni', contenuto, lingua, versione: numero(r.versione, 1), updated_at: testo(r.updated_at) }]
    })
  }
  return _termini
}

/**
 * Pulizia prudente dell'HTML scritto nel gestionale (descrizioni, termini): toglie script, stili, frame,
 * moduli, gestori di eventi e indirizzi javascript:. NON e' un sanitizzatore completo: il testo lo scrive
 * un amministratore, e' una rete di sicurezza in piu'.
 */
export function htmlPulito(html: string | null | undefined): string {
  return (html || '')
    .replace(/<(script|style|iframe|object|embed|form)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?(script|style|iframe|object|embed|form|link|meta)\b[^>]*>/gi, '')
    // dentro i tag: <img/onerror=...> e <a href="x"onclick=...> il browser li legge come attributi; qui diventano attributi
    // normali separati da uno spazio, cosi' li toglie la riga seguente (gli indirizzi come ?next=/online=1 non si toccano)
    .replace(/<[a-z][^>]*>/gi, tag => tag.replace(/^(<[a-z][a-z0-9-]*)\/+(?=on[a-z]+\s*=)/i, '$1 ').replace(/(["'])(?=on[a-z]+\s*=)/gi, '$1 '))
    .replace(/\s(on[a-z]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src|xlink:href|action)\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*'|javascript:[^\s>]*)/gi, '$1="#"')
}

/**
 * I termini del concorso: quelli indicati dal concorso se sono tra gli attivi, altrimenti i piu' recenti in italiano.
 * L'`id` e' quello del testo mostrato: il modulo lo manda con l'iscrizione (termini_id) e il gestionale registra quello.
 */
export function terminiDelConcorso(c: ConcorsoPubblico): { id: string; titolo: string; contenuto: string } | null {
  const t = tuttiTermini()
  const piuRecenti = (x: TerminiPubblici[]) => [...x].sort((a, b) => b.versione - a.versione)[0]
  const scelti = (c.termini_id && t.find(x => x.id === c.termini_id)) || piuRecenti(t.filter(x => x.lingua === 'it')) || piuRecenti(t)
  return scelti ? { id: scelti.id, titolo: scelti.titolo, contenuto: htmlPulito(scelti.contenuto) } : null
}

// ── Evento collegato ──────────────────────────────────────────────────────────

export type EventoCollegato = { titolo: string; url: string; immagine: string | null; data: string | null; citta: string | null; venue: string | null }

/** L'evento del calendario a cui il concorso e' collegato (evento_id), se esiste ancora fra quelli pubblicati. */
export function eventoDelConcorso(c: ConcorsoPubblico, lang: LangConc = 'it'): EventoCollegato | null {
  if (!c.evento_id) return null
  try {
    const e = eventiConArchivio().find(x => x.id === c.evento_id)
    const url = (slug: string) => (lang === 'it' ? eventoUrl(slug) : `${SITO}${PREFISSO_EVENTI[lang]}/eventi/${slug}`)
    return e ? { titolo: e.title, url: url(e.slug), immagine: e.image, data: e.date, citta: e.city, venue: e.venue } : null
  } catch { return null }
}
