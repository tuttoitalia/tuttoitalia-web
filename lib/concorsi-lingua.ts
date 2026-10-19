// Un concorso nella lingua della pagina: i testi scritti nel gestionale tradotti da scripts/traduci-concorsi.mjs
// (content/concorsi-traduzioni.json). Vale solo se l'impronta dei testi italiani e' la stessa del momento della
// traduzione: se nel gestionale si cambia il testo, finche' non si ritraduce resta l'italiano. SOLO server.
import fs from 'fs'
import path from 'path'
import type { ConcorsoPubblico } from '@/components/concorsi/tipi'
import type { LangConc } from '@/components/concorsi/formato'
import { improntaConcorso } from './concorsi-impronta.mjs'

type Traduzione = { h: string } & Partial<Record<'de' | 'fr' | 'en', Record<string, string>>>

let _trad: Record<string, Traduzione> | null = null
function traduzioni(): Record<string, Traduzione> {
  if (!_trad) {
    try { _trad = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'concorsi-traduzioni.json'), 'utf-8')) || {} }
    catch { _trad = {} }
  }
  return _trad!
}

const cache = new Map<string, ConcorsoPubblico>()

export function concorsoInLingua(c: ConcorsoPubblico, lang: LangConc): ConcorsoPubblico {
  if (lang === 'it') return c
  const k = `${lang}:${c.slug}`
  const giaFatto = cache.get(k)
  if (giaFatto) return giaFatto
  const t = traduzioni()[c.slug]
  const l = t && t.h === improntaConcorso(c) ? t[lang] : undefined
  if (!l) { cache.set(k, c); return c }
  const tr = (chiave: string, it: string | null) => l[chiave] || it
  const out: ConcorsoPubblico = {
    ...c,
    titolo: tr('titolo', c.titolo) as string,
    sottotitolo: tr('sottotitolo', c.sottotitolo),
    descrizione: tr('descrizione', c.descrizione),
    seo_title: c.seo_title ? tr('seo_title', c.seo_title) : null,
    seo_description: c.seo_description ? tr('seo_description', c.seo_description) : null,
    premi: c.premi.map((p, i) => ({ ...p, descrizione: l[`premio_${i}`] || p.descrizione })),
    domande: c.domande.map(d => ({
      ...d,
      testo: l[`q_${d.id}`] || d.testo,
      etichette: d.opzioni.map((o, i) => l[`q_${d.id}_o${i}`] || o),
    })),
    sondaggio: c.sondaggio.map(d => ({
      ...d,
      testo: l[`s_${d.id}`] || d.testo,
      ...(d.introduzione ? { introduzione: l[`s_${d.id}_i`] || d.introduzione } : {}),
      etichette: d.opzioni.map((o, i) => l[`s_${d.id}_o${i}`] || o),
    })),
  }
  cache.set(k, out)
  return out
}
