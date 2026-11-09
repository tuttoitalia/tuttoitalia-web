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
      <button type="button" onClick={() => apriAccesso('registra', { tipo: 'servizio', s: 'concorso' })}
        className="rounded-full bg-primary px-6 py-3 font-cooper text-[16px] font-bold text-white hover:opacity-90">
        {t.creaAccount}
      </button>
      {haInCorso && (
        <a href="#in-corso" className="rounded-full border border-[#131313] px-6 py-3 font-cooper text-[16px] font-bold text-[#131313] hover:bg-black/5 dark:border-white/60 dark:text-white dark:hover:bg-white/10">{t.vaiAiConcorsi}</a>
      )}
      <p className="w-full font-sans text-[14px] text-[#3a3a3a] dark:text-white/75">
        {t.haiAccount}{' '}
        <button type="button" onClick={() => apriAccesso('login', { tipo: 'servizio', s: 'concorso' })} className="font-semibold text-[#131313] underline underline-offset-2 dark:text-white">{t.accedi}</button>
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
        <button type="button" onClick={() => apriAccesso('registra', { tipo: 'servizio', s: 'concorso' })}
          className="rounded-full bg-primary px-7 py-3 font-cooper text-[16px] font-bold text-white hover:opacity-90">
          {t.creaAccount}
        </button>
        <p className="font-sans text-[14px] text-corpo">
          {t.haiAccount}{' '}
          <button type="button" onClick={() => apriAccesso('login', { tipo: 'servizio', s: 'concorso' })} className="font-semibold text-ink underline underline-offset-2">{t.accedi}</button>
        </p>
      </div>
    </section>
  )
}

/** «Istruzioni: come partecipare» (proposta C della simulazione, Cirano 02.11.2026): i due blocchi di
 *  prima («Crea l'account gratis e partecipa» e «Come funziona») in un solo percorso a frecce che finisce
 *  sul pulsante. Chi e' gia' entrato vede il percorso senza pulsante di registrazione. */
export function IstruzioniConcorsi({ lang }: { lang: LangConc }) {
  const t = TP[lang]
  const m = useMembro()
  const freccia = 'polygon(0 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,0 100%,16px 50%)'
  return (
    <section aria-labelledby="conc-come" className="mt-10 rounded-2xl bg-card p-4 shadow-[0_0_0_1px_rgb(var(--line))] sm:px-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="conc-come" className="font-cooper text-[24px] font-bold uppercase leading-7 text-ink">
          <span className="text-primary">{t.istruzioni}:</span> {t.comePartecipare}
        </h2>
        <span className="font-sans text-[14px] font-bold text-[#0a7d33] dark:text-[#5ccf86]">✓ {t.gratisBreve}</span>
      </div>
      <div className="flex flex-col gap-1.5 md:flex-row md:items-stretch md:gap-0">
        <ol className="contents">
          {t.passiBrevi.map((p, i) => (
            <li key={p.titolo}
              className={`flex-1 rounded-[10px] bg-[#fdecef] px-3.5 py-2.5 dark:bg-primary/20 md:rounded-none md:py-3 md:[clip-path:var(--freccia)] ${i === 0 ? 'md:rounded-l-[10px] md:pl-4 md:pr-6' : 'md:-ml-2 md:pl-7 md:pr-6'}`}
              style={{ ['--freccia' as string]: i === 0 ? 'polygon(0 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,0 100%)' : freccia }}>
              <span className="block font-cooper text-[14px] font-bold uppercase tracking-[.08em] text-primary">{t.passo} {i + 1}</span>
              <span className="block font-cooper text-[18px] font-bold leading-6 text-ink">{p.titolo}</span>
              <span className="block font-sans text-[14px] leading-5 text-corpo">{p.testo}</span>
            </li>
          ))}
        </ol>
        {!m && (
          <div className="flex flex-none flex-col items-start gap-1.5 pt-2 md:items-center md:justify-center md:pl-4 md:pt-0">
            <button type="button" onClick={() => apriAccesso('registra', { tipo: 'servizio', s: 'concorso' })}
              className="whitespace-nowrap rounded-full bg-primary px-6 py-3 font-cooper text-[16px] font-bold text-white hover:opacity-90">
              {t.creaAccount}
            </button>
            <p className="font-sans text-[13.5px] text-corpo">
              {t.haiAccount}{' '}
              <button type="button" onClick={() => apriAccesso('login', { tipo: 'servizio', s: 'concorso' })} className="font-semibold text-ink underline underline-offset-2">{t.accedi}</button>
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
