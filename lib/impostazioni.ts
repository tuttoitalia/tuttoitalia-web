/**
 * impostazioni.ts
 *
 * Menu, home e speciali arrivano dal gestionale (my.tuttoitalia.ch, tabella
 * sito_impostazioni). Durante la ricostruzione `scripts/sync-impostazioni.mjs`
 * li scarica dentro `content/impostazioni.json`, che qui viene importato come
 * un qualsiasi modulo: cosi' funziona anche nei componenti client, dove non si
 * puo' leggere dal disco.
 *
 * Se il gestionale non risponde, resta l'ultimo file scaricato (o quello
 * versionato nel repo): il sito non si costruisce mai senza menu.
 */
import dati from '@/content/impostazioni.json'
import { senzaTrattinoDeep } from './senza-trattino.mjs'

export type Lang = 'it' | 'de' | 'fr' | 'en'

export type VoceMenu = { slug: string; label: string; visibile?: boolean }
export type Speciale = {
  slug: string
  lang: Lang
  titolo: string
  sottotitolo?: string
  tag: string
  visibile?: boolean
  inMenu?: boolean
}
export type BlocchiHome = {
  heroEvidenza: boolean
  sezioneVideo: boolean
  boxEventi: boolean
  newsletter: boolean
}

/** Quante notizie mostra ogni sezione della home (si decide nell'Anteprima Home del gestionale). */
export type QuantitaHome = {
  regione: number   // Dalla tua regione
  ultime: number    // Ultime News (accanto alla notizia principale)
  colonna: number   // colonna destra
  video: number     // Video della settimana
  cinema: number    // Al cinema
  rubrica: number   // ogni rubrica in home
}

/** Appuntamento del calendario in cima a una rubrica (gestionale: Menu & Home sito > Appuntamenti). */
export type Appuntamento = {
  id: string
  rubrica: string   // slug italiano della rubrica
  titolo: string
  luogo?: string
  articolo?: string  // slug dell'articolo del bottone «Dettagli»
  giorni: { data: string; dalle?: string; alle?: string }[]
  visibile?: boolean
}

type Impostazioni = {
  menu?: Partial<Record<Lang, VoceMenu[]>>
  home?: { rubriche?: Partial<Record<Lang, string[]>>; blocchi?: Partial<BlocchiHome>; quantita?: Partial<QuantitaHome> }
  speciali?: Speciale[]
  pagine?: Record<string, { bannerTop?: boolean }>
  appuntamenti?: Appuntamento[]
}

const I = senzaTrattinoDeep(dati) as Impostazioni

const BLOCCHI_BASE: BlocchiHome = {
  heroEvidenza: true, sezioneVideo: true, boxEventi: true, newsletter: true,
}

/** Voci di menu visibili di una lingua, gia' in ordine. */
export function menuDi(lang: Lang): VoceMenu[] {
  const voci = I.menu?.[lang] ?? []
  return voci.filter(v => v.slug && v.visibile !== false)
}

/** Rubriche scelte per la home; vuoto = decide il sito (le piu' ricche di articoli). */
export function rubricheHome(lang: Lang): string[] {
  return (I.home?.rubriche?.[lang] ?? []).filter(Boolean)
}

// Valori con cui la home e' nata; limiti per non rompere l'impaginazione.
export const QUANTITA_BASE: QuantitaHome = { regione: 4, ultime: 7, colonna: 5, video: 2, cinema: 3, rubrica: 4 }
const QUANTITA_MAX: QuantitaHome = { regione: 8, ultime: 15, colonna: 10, video: 4, cinema: 6, rubrica: 8 }

export function quantitaHome(): QuantitaHome {
  const q = I.home?.quantita ?? {}
  const out = { ...QUANTITA_BASE }
  for (const k of Object.keys(QUANTITA_BASE) as (keyof QuantitaHome)[]) {
    const v = Number(q[k])
    if (Number.isFinite(v)) out[k] = Math.max(0, Math.min(QUANTITA_MAX[k], Math.round(v)))
  }
  return out
}

export function blocchiHome(): BlocchiHome {
  return { ...BLOCCHI_BASE, ...(I.home?.blocchi ?? {}) }
}

/** Speciali pubblicati, di tutte le lingue. */
export function tuttiSpeciali(): Speciale[] {
  return (I.speciali ?? []).filter(s => s.slug && s.tag && s.visibile !== false)
}

export function specialiDi(lang: Lang): Speciale[] {
  return tuttiSpeciali().filter(s => s.lang === lang)
}

/** Tutti gli appuntamenti salvati nel gestionale (anche passati o nascosti: filtra lib/appuntamenti.ts). */
export function tuttiAppuntamenti(): Appuntamento[] {
  return Array.isArray(I.appuntamenti) ? I.appuntamenti : []
}

export function specialeBySlug(slug: string): Speciale | undefined {
  return tuttiSpeciali().find(s => s.slug === slug)
}

// Pagine con impostazioni proprie (gestionale, Menu & Home > Pagine): id -> percorso.
// Il banner TOP sopra la testata e' nascosto se la pagina ha bannerTop = false.
// Senza impostazione salvata, la pagina Eventi parte senza banner (13.10.2026).
// Home e calendario Eventi valgono per tutte le lingue (/, /de, /fr, /en; /eventi, /de/eventi...).
const PAGINE_PERCORSO: Record<string, string[]> = {
  home: ['/', '/de', '/fr', '/en'],
  eventi: ['/eventi', '/de/eventi', '/fr/eventi', '/en/eventi'],
}
const BANNER_TOP_BASE: Record<string, boolean> = { home: true, eventi: false }

export function bannerTopVisibile(pathname: string): boolean {
  const p = (pathname || '/').replace(/\/+$/, '') || '/'
  for (const [id, percorsi] of Object.entries(PAGINE_PERCORSO)) {
    if (!percorsi.includes(p)) continue
    return I.pagine?.[id]?.bannerTop ?? BANNER_TOP_BASE[id] ?? true
  }
  return true
}
