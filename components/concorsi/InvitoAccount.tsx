'use client'

// Invito a creare l'account nella pagina dei concorsi. Chi non e' entrato vede i vantaggi e il pulsante
// «Crea l'account gratis» (apre la stessa modale dell'header); chi e' gia' entrato vede un saluto.
// Lo stato arriva dal localStorage (lib/membro): nella pagina statica il primo disegno e' sempre
// quello per chi non e' entrato, poi si allinea.
import { useEffect, useState } from 'react'
import { leggiMembro, type Membro } from '@/lib/membro'
import { apriAccesso } from '@/lib/community'
import type { LangConc } from './formato'
import { TP } from './lingua'

function useMembro(): Membro {
  const [m, setM] = useState<Membro>(null)
  useEffect(() => {
    const agg = () => setM(leggiMembro())
    agg()
    window.addEventListener('membro', agg)
    window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [])
  return m
}

/** Pulsanti nella testata scura: registrazione per chi non e' entrato, saluto per chi c'e' gia'. */
export function AzioniTestata({ lang, haInCorso }: { lang: LangConc; haInCorso: boolean }) {
  const t = TP[lang]
  const m = useMembro()
  if (m) {
    return (
      <div className="mt-6">
        <p className="font-cooper text-[20px] font-bold leading-6 text-[#131313] dark:text-white">{t.ciao(m.nome?.split(' ')[0] || '')}</p>
        <p className="mt-1 font-sans text-[15px] leading-6 text-[#3a3a3a] dark:text-white/80">{t.prontoTesto}</p>
        {haInCorso && <a href="#in-corso" className="mt-4 inline-block rounded-full bg-primary px-6 py-3 font-cooper text-[16px] font-bold text-white hover:opacity-90">{t.vaiAiConcorsi}</a>}
      </div>
    )
  }
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button type="button" onClick={() => apriAccesso('registra')}
        className="rounded-full bg-primary px-6 py-3 font-cooper text-[16px] font-bold text-white hover:opacity-90">
        {t.creaAccount}
      </button>
      {haInCorso && (
        <a href="#in-corso" className="rounded-full border border-[#131313] px-6 py-3 font-cooper text-[16px] font-bold text-[#131313] hover:bg-black/5 dark:border-white/60 dark:text-white dark:hover:bg-white/10">{t.vaiAiConcorsi}</a>
      )}
      <p className="w-full font-sans text-[14px] text-[#3a3a3a] dark:text-white/75">
        {t.haiAccount}{' '}
        <button type="button" onClick={() => apriAccesso('login')} className="font-semibold text-[#131313] underline underline-offset-2 dark:text-white">{t.accedi}</button>
      </p>
    </div>
  )
}

/** Riquadro «Crea l'account gratis» sotto i concorsi in corso: sparisce per chi e' gia' entrato. */
export function RiquadroInvito({ lang }: { lang: LangConc }) {
  const t = TP[lang]
  const m = useMembro()
  if (m) return null
  return (
    <section className="mt-10 grid gap-5 rounded-2xl border-2 border-primary/30 bg-card p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-8">
      <div>
        <h2 className="font-cooper text-[24px] font-bold leading-7 text-ink">{t.invitoTitolo}</h2>
        <ul className="mt-3 grid gap-1.5 font-sans text-[16px] leading-6 text-corpo sm:grid-cols-3 sm:gap-4">
          {t.invitoPunti.map(p => (
            <li key={p} className="flex items-start gap-2">
              <span aria-hidden="true" className="mt-[3px] flex h-[18px] w-[18px] flex-none items-center justify-center rounded-full bg-[#0a7d33] text-[11px] font-bold text-white">✓</span>
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col items-start gap-2 sm:items-end">
        <button type="button" onClick={() => apriAccesso('registra')}
          className="rounded-full bg-primary px-7 py-3 font-cooper text-[16px] font-bold text-white hover:opacity-90">
          {t.creaAccount}
        </button>
        <p className="font-sans text-[14px] text-corpo">
          {t.haiAccount}{' '}
          <button type="button" onClick={() => apriAccesso('login')} className="font-semibold text-ink underline underline-offset-2">{t.accedi}</button>
        </p>
      </div>
    </section>
  )
}
