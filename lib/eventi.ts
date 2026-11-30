import fs from 'fs'
import type { Focus } from './foto-focus'
import path from 'path'
import { senzaTrattinoDeep } from './senza-trattino.mjs'
import { improntaEvento } from './eventi-impronta.mjs'
import type { Lang } from './i18n'
import { eventoPathL } from './eventi-i18n'

// Gli eventi stanno sul sito principale: www.tuttoitalia.ch/eventi/<slug>, senza barra
// finale come il resto del sito. Fino al 14.10.2026 vivevano sul sottodominio
// eventi.tuttoitalia.ch, che ora rimanda qui con un 301 pagina per pagina
// (eventi-redirect/.htaccess, deploy-eventi.yml). Tutto su un dominio: le schede evento
// prendono la forza di www e i link fra articoli ed eventi restano interni.
export const EVENTI_BASE = 'https://www.tuttoitalia.ch'
// URL nativa della rotta Next (/eventi/[slug]): coincide con file, link e canonical.
export const eventoUrl = (slug: string) => `${EVENTI_BASE}/eventi/${slug}` // URL pubblica canonica
export const eventoPath = (slug: string) => `/eventi/${slug}`              // path del route (dev + build)
export const eventoOgImage = (slug: string) => `${EVENTI_BASE}/og/eventi/${slug}.png` // card social brandizzata

export type Evento = {
  id: string
  slug: string
  base44Id: string | null
  title: string
  date: string | null            // YYYY-MM-DD
  dateISO: string | null         // ISO datetime inizio
  venditaDa?: string | null      // validFrom dei dati strutturati: inizio vendita o ingresso nel calendario
  endISO: string | null
  time: string | null            // HH:MM
  doors?: string | null          // HH:MM, apertura porte (colonna orario_apertura_porte, copiata da Base44)
  orariSeguono?: boolean         // orari non ancora noti: la scheda scrive che seguiranno
  city: string | null
  venue: string | null
  address: string | null
  country: string
  lat: number | null
  lng: number | null
  category: string | null
  /** quando la scheda e' entrata nel gestionale: <lastmod> della sitemap */
  creato?: string | null
  /** compare con qualsiasi filtro di categoria del calendario (scheda evento, 28.10.2026) */
  /** biglietti caricati nel gestionale: seguirà un concorso */
  bigliettiCaricati?: boolean
  sempreVisibile?: boolean
  /** filtri di categoria in cui compare oltre alla sua */
  categorieExtra?: string[]
  description: string | null     // può contenere HTML
  image: string | null           // card/lista/OG: poster, poi foto (compatibilita': non cambia)
  headerImage?: string | null    // foto d'artista in testa alla scheda (immagine_header_upload, poi immagine_url); null = solo poster
  ticketUrl: string | null
  ticketUrl2: string | null
  ticketInfo: string | null
  price?: string | null          // prezzo biglietto come testo libero, se noto
  soldOut: boolean
  freeEntry: boolean
  lastTickets: boolean
  mediaPartner: boolean
  locandina?: string | null      // Poster caricato nel gestionale (solo quello, non la foto header)
  locandina2?: string | null     // Poster 2 del gestionale: colonna destra, sotto il banner
  carosello?: boolean            // casella «Carosello locandine» del gestionale
  posterSempre?: boolean         // casella «Mostra sempre il poster»: locandina anche se piccola
  nuovo: boolean
  stato: string | null
  seoTitle: string | null
  seoDescription: string | null
  keywords?: string[]             // Tags / keywords della scheda SEO del gestionale
  passato?: boolean              // true solo per le schede d'archivio
  breve?: boolean                // archivio senza testo vero: pagina viva ma noindex, fuori dal sitemap
  focus?: Focus | null           // volti nella foto (scripts/foto-focus.mjs): per centrare il ritaglio
  segnalatiDopo?: string[]  // membri che l'hanno segnalato quando era già in calendario: «Segnalato in seguito da»
  headerPos?: { x: number; y: number; mx?: number; my?: number } | null  // posizione della foto di testa scelta a mano nel gestionale (object-position in %)
  headerFocus?: Focus | null     // idem per headerImage (la foto d'artista in testa alla scheda, ritaglio 2:1)
}

// Le schede d'archivio "brevi" (solo titolo, data e locandina) esistono solo in italiano: tradotte sarebbero
// tremila pagine vuote in piu' da costruire e caricare. Stava in components/eventi/SchedaEvento.tsx: e' qui dal
// 30.11.2026 perche' serve anche alle pagine che linkano una scheda (gallerie, pagine artista).
export const schedaTradotta = (e: Evento) => !e.breve
/** Percorso della scheda nella lingua della pagina, o di quella italiana se la traduzione non esiste.
 *  /de/eventi/<scheda breve> risponde 301 verso /eventi/<slug> (public/.htaccess, regola 3c-ter): le gallerie
 *  de/fr/en linkavano 177 indirizzi in reindirizzamento, che Google riscopriva a ogni passaggio (30.11.2026). */
export const schedaPathL = (e: Evento, lang: Lang) => eventoPathL(e.slug, schedaTradotta(e) ? lang : 'it')

const FILE = path.join(process.cwd(), 'content', 'eventi.json')
const FILE_ARCHIVIO = path.join(process.cwd(), 'content', 'eventi-archivio.json')

// Punto focale delle foto eventi (url -> volti), scritto da scripts/foto-focus.mjs.
const FILE_FOCUS = path.join(process.cwd(), 'content', 'foto-focus-eventi.json')
let _focus: Record<string, Focus> | null = null
function focusFoto(url: string | null): Focus | null {
  if (!url) return null
  if (!_focus) { try { _focus = JSON.parse(fs.readFileSync(FILE_FOCUS, 'utf-8')) } catch { _focus = {} } }
  const f = _focus![url]
  // solo i campi che servono al ritaglio: la pagina resta leggera
  return f ? { w: f.w, h: f.h, ft: f.ft, fb: f.fb, fl: f.fl ?? null, fr: f.fr ?? null, pa: f.pa } : null
}

function leggi(file: string): Evento[] {
  // senzaTrattinoDeep: rete di sicurezza contro il trattino lungo nei dati eventi
  const lista = fs.existsSync(file) ? (senzaTrattinoDeep(JSON.parse(fs.readFileSync(file, 'utf-8'))) as Evento[]) : []
  for (const e of lista) { e.focus = focusFoto(e.image); e.headerFocus = focusFoto(e.headerImage ?? null) }
  return lista
}

let _ev: Evento[] | null = null
/** Solo gli eventi in programma: è quello che vedono calendario, hub e liste. */
export function tuttiEventi(): Evento[] {
  if (!_ev) {
    _ev = leggi(FILE)
    // ordine cronologico crescente (i più imminenti prima)
    _ev.sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  }
  return _ev
}

let _arch: Evento[] | null = null
/**
 * Archivio: eventi già passati che hanno un testo redazionale vero.
 * Tengono la stessa URL che avevano da futuri: una pagina che il giorno dopo
 * il concerto diventa 404 butta via tutto il posizionamento che si era fatto.
 * Non entrano nel calendario né negli hub: quelli restano "cosa c'è in giro".
 */
/** Locandine per il carosello della rubrica Eventi: eventi media partner non ancora svolti,
 *  con il Poster caricato e la casella «Carosello locandine» attiva nel gestionale. */
export function locandineCarosello(): { slug: string; title: string; locandina: string; url: string; data: string; luogo: string }[] {
  const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
  return tuttiEventi()
    .filter(e => e.carosello && e.mediaPartner && e.locandina && ((e.endISO || '').slice(0, 10) || e.date || '') >= oggi)
    .map(e => ({
      slug: e.slug, title: e.title, locandina: e.locandina!, url: eventoUrl(e.slug),
      data: e.date ? e.date.split('-').reverse().join('.') : '', luogo: e.city || '',
    }))
}

export function eventiArchivio(): Evento[] {
  if (!_arch) {
    _arch = leggi(FILE_ARCHIVIO)
    _arch.sort((a, b) => (b.date || '').localeCompare(a.date || '')) // dal più recente
  }
  return _arch
}

/** Futuri + archivio: serve a chi deve generare o risolvere le pagine. */
export function eventiConArchivio(): Evento[] {
  return [...tuttiEventi(), ...eventiArchivio()]
}

export function eventoBySlug(slug: string): Evento | undefined {
  return tuttiEventi().find(e => e.slug === slug) ?? eventiArchivio().find(e => e.slug === slug)
}

// Correlati: stessa città o stessa categoria, sempre fra gli eventi FUTURI,
// escluso sé stesso. Vale anche per una scheda d'archivio: chi arriva su un
// concerto già passato deve trovare quello che può ancora andare a vedere.
export function eventiCorrelati(e: Evento, n = 4): Evento[] {
  const others = tuttiEventi().filter(x => x.slug !== e.slug)
  const scored = others
    .map(x => ({
      x,
      score: (x.city && x.city === e.city ? 2 : 0) + (x.category && x.category === e.category ? 1 : 0),
    }))
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(s => s.x)
  // se non bastano, completa con i prossimi in ordine cronologico
  const fill = others.filter(x => !scored.includes(x))
  return [...scored, ...fill].slice(0, n)
}

// Testo semplice ripulito dall'HTML (per meta description / anteprime)
export function testoPiano(html: string | null, max = 160): string {
  if (!html) return ''
  const t = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}

// Raggruppa per mese (chiave "YYYY-MM") mantenendo l'ordine cronologico
export function eventiPerMese(): { key: string; label: string; eventi: Evento[] }[] {
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
  const groups = new Map<string, Evento[]>()
  for (const e of tuttiEventi()) {
    const key = (e.date || '0000-00').slice(0, 7)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(e)
  }
  return [...groups.entries()].map(([key, eventi]) => {
    const [y, m] = key.split('-')
    const label = `${MESI[Number(m) - 1] || ''} ${y}`.trim()
    return { key, label: label.charAt(0).toUpperCase() + label.slice(1), eventi }
  })
}

// ─── Testi tradotti delle schede (/de/eventi, /fr/eventi, /en/eventi) ───────
// content/eventi-traduzioni.json: id evento -> { h: impronta dei testi italiani, de: {...}, fr: {...}, en: {...} }.
// Lo scrive scripts/traduci-eventi.mjs (copia anche in Supabase, tabella impostazioni,
// righe traduzione_evento:<id>, che sync-impostazioni.mjs riscarica a ogni build).
// Una traduzione vale solo se l'impronta coincide con il testo italiano di oggi: se il
// testo e' cambiato si mostra l'italiano, mai una traduzione di un testo vecchio.
type TestiTradotti = { description?: string | null; seoTitle?: string | null; seoDescription?: string | null; ticketInfo?: string | null }
type Traduzione = { h: string } & Partial<Record<Exclude<Lang, 'it'>, TestiTradotti>>
const FILE_TRAD = path.join(process.cwd(), 'content', 'eventi-traduzioni.json')
let _trad: Record<string, Traduzione> | null = null
function traduzioni(): Record<string, Traduzione> {
  if (!_trad) {
    try { _trad = senzaTrattinoDeep(JSON.parse(fs.readFileSync(FILE_TRAD, 'utf-8'))) as Record<string, Traduzione> } catch { _trad = {} }
  }
  return _trad!
}

/** L'evento con i testi nella lingua chiesta, se tradotti e aggiornati; altrimenti com'e'. */
export function eventoInLingua(e: Evento, lang: Lang): Evento {
  if (lang === 'it') return e
  const t = traduzioni()[e.id]
  const l = t && t.h === improntaEvento(e) ? t[lang] : undefined
  if (!l) return e
  return {
    ...e,
    description: l.description ?? e.description,
    seoTitle: l.seoTitle ?? e.seoTitle,
    seoDescription: l.seoDescription ?? e.seoDescription,
    ticketInfo: l.ticketInfo ?? e.ticketInfo,
  }
}
