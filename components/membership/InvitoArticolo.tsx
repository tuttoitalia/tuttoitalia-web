'use client'

import { useEffect, useState } from 'react'
import { HOME_HREF, type Lang } from '@/lib/i18n'
import { leggiMembro } from '@/lib/membro'
import { apriAccesso } from '@/lib/community'
import { TM } from './testi'

// Invito alla membership a metà articolo (variante C, 03.11.2026): l'articolo resta gratis e
// leggibile, il riquadro si chiude con la X per 30 giorni. Chi paga non lo vede mai
// (html[data-pagante] [data-invito-membro] in app/globals.css).
const CHIAVE = 'invito-membro-chiuso'
const PAUSA_MS = 30 * 864e5

export default function InvitoArticolo({ lang }: { lang: Lang }) {
  const t = (TM[lang] || TM.it).invito
  const [chiuso, setChiuso] = useState(false)
  const [ospite, setOspite] = useState(true)

  useEffect(() => {
    try { const v = Number(localStorage.getItem(CHIAVE) || 0); if (v && Date.now() - v < PAUSA_MS) setChiuso(true) } catch { /* storage */ }
    const agg = () => setOspite(!leggiMembro())
    agg()
    window.addEventListener('membro', agg)
    return () => window.removeEventListener('membro', agg)
  }, [])

  if (chiuso) return null
  const chiudi = () => { setChiuso(true); try { localStorage.setItem(CHIAVE, String(Date.now())) } catch { /* storage */ } }

  return (
    <aside data-invito-membro aria-label={t.kicker} className="relative my-12 rounded-[22px] bg-[rgb(var(--ev-verde)/.07)] border border-[rgb(var(--ev-verde)/.25)] p-6 sm:p-7">
      <button type="button" onClick={chiudi} aria-label={t.chiudi} className="absolute top-3 right-3 w-9 h-9 grid place-items-center rounded-full text-meta hover:text-ink hover:bg-black/5">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex-[1_1_300px] pr-6">
          <div className="font-cooper font-bold text-[12px] uppercase tracking-[.12em] text-[rgb(var(--ev-verde-testo))]">{t.kicker}</div>
          <p className="font-cooper font-bold text-ink text-[21px] sm:text-[23px] leading-[1.25] mt-2">{t.titolo}</p>
          <p className="font-sans text-[15px] leading-6 text-corpo mt-2">{t.testo}</p>
        </div>
        <div className="flex-[0_0_auto] flex flex-col items-center gap-2 w-full sm:w-auto">
          <a href={`${HOME_HREF[lang]}membri#piani`} className="inline-flex w-full sm:w-auto items-center justify-center rounded-full bg-[rgb(var(--ev-verde-btn))] hover:bg-[rgb(var(--ev-verde-btn-hover))] text-white font-cooper font-semibold text-[15px] px-7 py-3 transition-colors">{t.cta}</a>
          <span className="font-sans text-[13px] text-meta text-center">{t.poi}</span>
        </div>
      </div>
      {ospite && (
        <div className="mt-5 pt-4 border-t border-[rgb(var(--ev-verde)/.2)] flex flex-wrap items-center justify-between gap-3">
          <span className="font-sans text-[14px] text-corpo"><strong className="text-ink">{t.gia}</strong> {t.giaSub}</span>
          <button type="button" onClick={() => apriAccesso('login', { tipo: 'servizio', s: 'riservati' })} className="font-sans font-semibold text-[14px] text-[rgb(var(--ev-verde-testo))] underline underline-offset-2">{t.accedi}</button>
        </div>
      )}
    </aside>
  )
}
