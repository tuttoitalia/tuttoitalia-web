import type { Evento } from './eventi'
import { giornoOrd } from '@/lib/primo-del-mese'
import type { Focus } from './foto-focus'

// Scelte di presentazione della scheda evento (components/evento/*): quali foto
// vanno dove, come si scrivono le date. Nessun accesso a file o rete: solo dati
// dell'evento in ingresso, cosi' il risultato e' lo stesso a ogni build.

// ─── Foto ────────────────────────────────────────────────────────────────────

export type FotoHeader = {
  src: string
  focus: Focus | null
  /** posizione scelta a mano nel gestionale (x, y in %): vince sul punto focale automatico */
  pos?: { x: number; y: number; mx?: number; my?: number } | null
  /** piena = ritaglio 2:1 a tutta larghezza; contenuta = foto piccola, mostrata intera su sfondo sfocato. */
  modo: 'piena' | 'contenuta'
}
export type FotoPoster = { src: string; w: number | null; h: number | null }
export type FotoScheda = {
  /** Foto in testa alla scheda; null = nessuna foto d'artista, serve il ripiego grafico. */
  header: FotoHeader | null
  /** Locandina verticale per il riquadro a destra; null = nessun riquadro. */
  poster: FotoPoster | null
}

type Dim = { w: number; h: number }

/**
 * Misure note di una foto: dai dati di foto-focus (url -> w,h) oppure, per le anteprime di
 * biglietteria, dal nome del file ("/teaser/222x222/"). Sconosciute = null: in quel caso si
 * presume una foto normale (le caricate dal gestionale lo sono quasi sempre).
 */
function dimensioni(url: string, focus: Focus | null): Dim | null {
  if (focus && focus.w && focus.h) return { w: focus.w, h: focus.h }
  const m = url.match(/\/(\d{2,4})x(\d{2,4})\//)
  return m ? { w: Number(m[1]), h: Number(m[2]) } : null
}

// Sotto questa larghezza una foto non regge un ritaglio a tutta larghezza (le anteprime
// di biglietteria sono 222x222): meglio mostrarla intera, nitida, su uno sfondo sfocato.
const LARGHEZZA_MIN_BANNER = 800
// Sotto questa larghezza una locandina e' un francobollo (97x134): non vale un riquadro.
const LARGHEZZA_MIN_POSTER = 250

/**
 * Smista le foto dell'evento. Regole (contratto dell'export, vedi scripts/export-eventi.mjs):
 *  - locandina = solo il poster caricato nel gestionale, headerImage = foto d'artista;
 *  - senza poster la sola foto che c'e' (image) fa da header, senza riquadro locandina;
 *  - una foto in piedi (h > 1,2 x w) e' una locandina: non si ritaglia mai in un banner largo,
 *    diventa il poster e l'header passa al ripiego grafico.
 */
export function fotoScheda(e: Evento): FotoScheda {
  const focusDi = (url: string): Focus | null =>
    (url === e.image ? e.focus ?? null : null) ?? (url === e.headerImage ? e.headerFocus ?? null : null)

  let poster: string | null = e.locandina || null
  let header: string | null = e.headerImage || (!poster ? e.image : null) || null

  // Foto header caricata nel gestionale accanto a un poster: resta in testa anche se in piedi,
  // ritagliata con Su e giù / Lati come nell'anteprima del gestionale (18.11.2026)
  const headerScelto = !!(e.headerImage && poster && e.headerImage !== poster)
  if (header && !headerScelto) {
    const d = dimensioni(header, focusDi(header))
    if (d && d.h > d.w * 1.2) {
      if (!poster) poster = header
      header = null
    }
  }

  let fotoPoster: FotoPoster | null = null
  if (poster) {
    const d = dimensioni(poster, focusDi(poster))
    // «Mostra sempre il poster» spuntato nel gestionale: esce anche piccola (alla sua misura, mai ingrandita)
    if (!d || d.w >= LARGHEZZA_MIN_POSTER || e.posterSempre) fotoPoster = { src: poster, w: d?.w ?? null, h: d?.h ?? null }
  }

  let fotoHeader: FotoHeader | null = null
  if (header) {
    const focus = focusDi(header)
    const d = dimensioni(header, focus)
    fotoHeader = { src: header, focus, pos: e.headerPos ?? null, modo: d && d.w < LARGHEZZA_MIN_BANNER ?'contenuta' : 'piena' }
  }
  return { header: fotoHeader, poster: fotoPoster }
}

// ─── Date ────────────────────────────────────────────────────────────────────

const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato']
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']

/** Giorno, mese e anno di una data YYYY-MM-DD, senza passare dal fuso orario del server. */
export function partiData(iso: string | null | undefined) {
  const m = (iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return null
  const y = Number(m[1]), mese = Number(m[2]), g = Number(m[3])
  const sett = new Date(Date.UTC(y, mese - 1, g)).getUTCDay()
  return { anno: y, mese, giorno: g, nomeMese: MESI[mese - 1], nomeGiorno: GIORNI[sett] }
}

/** "Martedì 26 gennaio 2027" */
export function dataConGiorno(iso: string | null | undefined): string {
  const p = partiData(iso)
  if (!p) return ''
  const gg = p.nomeGiorno.charAt(0).toUpperCase() + p.nomeGiorno.slice(1)
  return `${gg} ${giornoOrd(p.giorno, 'it')} ${p.nomeMese} ${p.anno}`
}

/** Per la tabella: { sett: "mar", data: "26 gen 2027" } */
export function dataTabella(iso: string): { sett: string; data: string } {
  const p = partiData(iso)
  if (!p) return { sett: '', data: iso }
  return { sett: p.nomeGiorno.slice(0, 3), data: `${giornoOrd(p.giorno, 'it')} ${p.nomeMese.slice(0, 3)} ${p.anno}` }
}

/** "26 gennaio" (senza anno), per le righe di tappa precedente/successiva */
export function dataSenzaAnno(iso: string): string {
  const p = partiData(iso)
  return p ? `${giornoOrd(p.giorno, 'it')} ${p.nomeMese}` : iso
}
