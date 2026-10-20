// Offerte di lavoro presenti al momento del build (scripts/sync-lavoro.mjs). Solo server.
import fs from 'fs'
import path from 'path'
import offerteJson from '@/content/lavoro.json'
import { PREF, type Offerta } from '@/lib/lavoro'
import type { Lang } from '@/lib/i18n'
import { senzaTrattinoDeep } from './senza-trattino.mjs'
import { improntaOfferta, linguaOfferta } from './lavoro-impronta.mjs'

const offerte = senzaTrattinoDeep(offerteJson as unknown as Offerta[])

export function offerteStatiche(): Offerta[] {
  return offerte.filter(o => o.slug)
}
/** Versione leggera per la bacheca (senza descrizione): la pagina resta piccola. Con `lang`, titoli nella lingua chiesta. */
export function offerteLista(lang?: Lang): Offerta[] {
  return offerteStatiche().map(x => {
    const { descrizione: _d, ...o } = lang ? offertaInLingua(x, lang) : x
    void _d
    if (o.originale) o.originale = { titolo: o.originale.titolo }
    return o as Offerta
  })
}
export function offertaPerSlug(slug: string): Offerta | undefined {
  return offerteStatiche().find(o => o.slug === slug)
}

// ─── Testi tradotti delle offerte (/lavoro/<slug>, /de/lavoro/<slug>, /fr/..., /en/...) ───
// content/lavoro-traduzioni.json: id offerta -> { h: impronta del testo originale, lang: lingua
// originale, <lingua>: { titolo, descrizione } per le altre tre lingue }.
// Lo scrive scripts/traduci-lavoro.mjs (copia anche in Supabase, tabella impostazioni, righe
// traduzione_lavoro:<id>, che sync-impostazioni.mjs riscarica a ogni build).
// Una traduzione vale solo se l'impronta coincide col testo di oggi: se il testo e' cambiato si
// mostra l'originale, mai la traduzione di un testo vecchio.
type TestiTradotti = { titolo?: string; descrizione?: string }
type Traduzione = { h: string; lang?: string } & Partial<Record<Lang, TestiTradotti>>
const FILE_TRAD = path.join(process.cwd(), 'content', 'lavoro-traduzioni.json')
let _trad: Record<string, Traduzione> | null = null
function traduzioni(): Record<string, Traduzione> {
  if (!_trad) {
    try { _trad = senzaTrattinoDeep(JSON.parse(fs.readFileSync(FILE_TRAD, 'utf-8'))) as Record<string, Traduzione> } catch { _trad = {} }
  }
  return _trad!
}

/** C'e' una traduzione aggiornata dell'offerta in questa lingua (o la lingua e' quella originale)? */
export function offertaTradotta(o: Offerta, lang: Lang): boolean {
  if (linguaOfferta(o) === lang) return true
  const t = traduzioni()[o.id]
  return !!(t && t.h === improntaOfferta(o) && t[lang]?.titolo)
}

/**
 * L'offerta con titolo e descrizione nella lingua chiesta, se tradotti e aggiornati; altrimenti
 * com'e'. Quando sostituisce il testo mette in `originale` quello di partenza: la pagina nel
 * browser ricarica l'offerta dall'API (testo originale) e tiene la traduzione solo se il testo
 * originale non e' cambiato nel frattempo (conTraduzione in lib/lavoro.ts).
 */
export function offertaInLingua(o: Offerta, lang: Lang): Offerta {
  if (linguaOfferta(o) === lang) return o
  const t = traduzioni()[o.id]
  const l = t && t.h === improntaOfferta(o) ? t[lang] : undefined
  if (!l || !l.titolo) return o
  return {
    ...o,
    titolo: l.titolo,
    descrizione: l.descrizione ?? o.descrizione,
    originale: { titolo: o.titolo, descrizione: o.descrizione || '' },
  }
}

/** Versioni linguistiche con il testo davvero in quella lingua (originale o traduzione aggiornata): hreflang e sitemap. */
export function lingueOfferta(o: Offerta): Lang[] {
  return (['it', 'de', 'fr', 'en'] as Lang[]).filter(l => offertaTradotta(o, l))
}

/** Indirizzo pubblico dell'offerta nella lingua chiesta: /lavoro/<slug>, /de/lavoro/<slug>... */
export const urlOfferta = (slug: string, lang: Lang) => `https://www.tuttoitalia.ch${PREF[lang]}/lavoro/${slug}`
