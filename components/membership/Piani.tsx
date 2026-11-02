'use client'

import { useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { leggiMembro, type Membro } from '@/lib/membro'
import { ePagante } from '@/lib/pagante'
import { TM, PREZZI, chf, type PianoId, type Periodo } from './testi'
import { paga, sceltaInSospeso, type Scelta } from './checkout'
import Tessera from './Tessera'

// Piani della membership (variante A del confronto con la Luzerner Zeitung, 03.11.2026):
// quattro piani affiancati, Membro in evidenza, interruttore mensile/annuale, primo mese a CHF 1.
// Sotto: i quattro vantaggi, la tessera (variante B), i partner in arrivo e il regalo.
const PIANI: PianoId[] = ['gratis', 'membro', 'famiglia', 'sostenitore']

const ICONE = [
  'M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 10h18M7 15h4',
  'M4 4l16 16M9.9 4.24A9 9 0 0 1 21 12a9 9 0 0 1-1.5 5M6.6 6.6A9 9 0 0 0 12 21a9 9 0 0 0 5.4-1.8',
  'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
  'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
]

const verde = 'bg-[rgb(var(--ev-verde-btn))] hover:bg-[rgb(var(--ev-verde-btn-hover))] text-white'
const btnPieno = `inline-flex w-full items-center justify-center rounded-full ${verde} font-cooper font-semibold text-[15px] px-6 py-3 transition-colors disabled:opacity-60`
const btnVuoto = 'inline-flex w-full items-center justify-center rounded-full border-[1.5px] border-ink text-ink font-cooper font-semibold text-[15px] px-6 py-3 hover:border-[rgb(var(--ev-verde))] hover:text-[rgb(var(--ev-verde))] transition-colors disabled:opacity-60'

function Spunta() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="flex-none mt-[3px] text-[rgb(var(--ev-verde))]" aria-hidden>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export default function Piani({ lang }: { lang: Lang }) {
  const t = TM[lang] || TM.it
  const home = HOME_HREF[lang]
  const [periodo, setPeriodo] = useState<Periodo>('mese')
  const [membro, setMembro] = useState<Membro>(null)
  const [pagante, setPagante] = useState(false)
  const [busy, setBusy] = useState<string>('')
  const [err, setErr] = useState('')

  async function vai(s: Scelta, chiave: string) {
    setBusy(chiave); setErr('')
    const e = await paga(s, lang)
    if (e) { setErr(e); setBusy('') }
    else if (!leggiMembro()) setBusy('')   // si è aperto il popup di registrazione
  }

  useEffect(() => {
    const agg = () => { setMembro(leggiMembro()); setPagante(ePagante()) }
    agg()
    // registrato o entrato dal popup: riprende la scelta fatta prima
    const dopoAccesso = () => {
      agg()
      if (!leggiMembro()) return
      const s = sceltaInSospeso()
      if (s) vai(s, s.azione === 'regalo' ? 'regalo' : s.piano || 'membro')
    }
    window.addEventListener('membro', dopoAccesso)
    window.addEventListener('membro-pagante', agg)
    return () => { window.removeEventListener('membro', dopoAccesso); window.removeEventListener('membro-pagante', agg) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const registrati = () => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: 'registra' }))

  return (
    <>
      <section id="piani" className="mt-14 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto">
          <div className="font-cooper font-bold text-[12px] uppercase tracking-[.14em] text-[rgb(var(--ev-verde-testo))]">{t.kicker}</div>
          <h2 className="font-cooper font-bold text-ink text-[28px] sm:text-[36px] leading-[1.1] mt-2">{t.titolo}</h2>
          <p className="font-sans text-[16px] leading-7 text-corpo mt-3">{t.sub}</p>
          <div role="group" aria-label={`${t.mensile} / ${t.annuale}`} className="inline-flex mt-6 p-1 rounded-full bg-[rgb(var(--adfill))] gap-1">
            {(['mese', 'anno'] as Periodo[]).map(p => (
              <button key={p} type="button" aria-pressed={periodo === p} onClick={() => setPeriodo(p)}
                className={`rounded-full px-5 h-10 font-sans font-bold text-[14px] transition-colors ${periodo === p ? 'bg-card text-ink shadow-[0_1px_3px_rgba(0,0,0,.14)]' : 'text-meta hover:text-ink'}`}>
                {p === 'mese' ? t.mensile : <>{t.annuale} <span className="text-[rgb(var(--ev-verde-testo))] font-semibold">· {t.risparmio}</span></>}
              </button>
            ))}
          </div>
        </div>

        {pagante && (
          <div className="mt-6 rounded-2xl border border-[rgb(var(--ev-verde)/.35)] bg-[rgb(var(--ev-verde)/.08)] p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-cooper font-semibold text-ink text-[16px]">{t.giaMembro}</span>
            <a href={`${home}account?tab=membership`} className="font-sans font-semibold text-[15px] text-[rgb(var(--ev-verde-testo))] underline underline-offset-2">{t.vaiMembership}</a>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 items-stretch">
          {PIANI.map(id => {
            const p = t.piani[id]
            const top = id === 'membro'
            const prezzo = id === 'gratis' ? null : PREZZI[id]
            return (
              <div key={id} className={`relative rounded-[20px] p-6 flex flex-col ${top ? 'border-2 border-[rgb(var(--ev-verde))] bg-[rgb(var(--ev-verde)/.06)] lg:-my-2 lg:py-8' : 'border border-line bg-card'}`}>
                {top && <span className="absolute -top-3 left-6 h-6 px-3 rounded-full bg-[rgb(var(--ev-verde-btn))] text-white font-cooper font-bold text-[11px] uppercase tracking-[.06em] inline-flex items-center">{t.badge}</span>}
                <h3 className="font-cooper font-bold text-ink text-[20px]">{p.nome}</h3>
                <p className="font-sans text-[14px] text-meta mt-0.5">{p.desc}</p>
                <div className="mt-4 min-h-[76px]">
                  {!prezzo ? (
                    <><div className="font-cooper font-bold text-ink text-[34px] leading-none">CHF 0</div><div className="font-sans text-[13px] text-meta mt-2">{t.perSempre}</div></>
                  ) : periodo === 'mese' ? (
                    <><div className="flex items-baseline gap-1.5"><span className="font-cooper font-bold text-ink text-[34px] leading-none">CHF 1</span><span className="font-sans text-[13px] text-meta">{t.primoMese}</span></div>
                      <div className="font-sans text-[13px] text-corpo mt-2">{t.poi(chf(prezzo.mese))}</div></>
                  ) : (
                    <><div className="flex items-baseline gap-1.5"><span className="font-cooper font-bold text-ink text-[34px] leading-none">CHF {chf(prezzo.anno)}</span><span className="font-sans text-[13px] text-meta">{t.allAnno}</span></div>
                      <div className="font-sans text-[13px] text-corpo mt-2">{t.pariA(chf(Math.round(prezzo.anno / 12 * 100) / 100))}</div></>
                  )}
                </div>
                <ul className="mt-5 space-y-2.5 flex-1">
                  {p.voci.map(v => <li key={v} className="font-sans text-[15px] leading-6 text-corpo flex gap-2.5"><Spunta />{v}</li>)}
                </ul>
                <div className="mt-6">
                  {id === 'gratis' ? (
                    membro ? <a href={`${home}account`} className={btnVuoto}>{t.tuoAccount}</a>
                      : <button type="button" onClick={registrati} className={btnVuoto}>{p.cta}</button>
                  ) : (
                    <button type="button" disabled={!!busy || pagante} onClick={() => vai({ azione: 'checkout', piano: id, periodo }, id)} className={top ? btnPieno : btnVuoto}>
                      {busy === id ? t.attendi : p.cta}
                    </button>
                  )}
                  <div className="font-sans text-[12px] text-meta text-center mt-2 min-h-[18px]">{id !== 'gratis' && t.disdici}</div>
                </div>
              </div>
            )
          })}
        </div>
        {err && <p className="font-sans text-[14px] text-primary text-center mt-4">{err}</p>}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 border-t border-line pt-8">
          {t.vantaggi.map(([titolo, testo], i) => (
            <div key={titolo} className="flex gap-3">
              <span className="ev-cerchio"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ICONE[i]} /></svg></span>
              <div><div className="font-cooper font-bold text-ink text-[16px]">{titolo}</div><p className="font-sans text-[14px] leading-[21px] text-corpo mt-0.5">{testo}</p></div>
            </div>
          ))}
        </div>
        <p className="font-sans text-[13px] leading-5 text-meta mt-8 max-w-3xl">{t.nota}</p>
      </section>

      {/* tessera (variante B) */}
      <section className="mt-14 rounded-[24px] bg-[#10291C] text-white px-6 py-10 sm:px-10 sm:py-14 flex flex-wrap items-center gap-10">
        <div className="flex-[1_1_340px]">
          <div className="font-cooper font-bold text-[12px] uppercase tracking-[.14em] text-[#9FD3B4]">{t.tessera.kicker}</div>
          <h2 className="font-cooper font-bold text-[28px] sm:text-[36px] leading-[1.1] mt-2">{t.tessera.titolo}</h2>
          <p className="font-sans text-[16px] leading-7 text-white/80 mt-3 max-w-xl">{t.tessera.testo}</p>
          <div className="mt-6 rounded-2xl border border-white/15 bg-white/[.05] p-5 max-w-xl">
            <div className="flex items-center gap-2.5">
              <span className="font-cooper font-bold text-[16px]">{t.partner.titolo}</span>
              <span className="font-cooper font-semibold text-[11px] uppercase tracking-[.08em] rounded-full px-2.5 py-1 bg-white/15">{t.partner.presto}</span>
            </div>
            <p className="font-sans text-[14px] leading-[22px] text-white/75 mt-1.5">{t.partner.testo} <a href={`${home}contatti`} className="text-white font-semibold underline underline-offset-2">{t.partner.cta}</a></p>
          </div>
        </div>
        <div className="flex-[0_1_420px] flex justify-center w-full"><Tessera lang={lang} inclinata /></div>
      </section>

      {/* regalo */}
      <section id="regalo" className="mt-6 scroll-mt-24 rounded-[24px] border border-line bg-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
        <div className="flex gap-4 flex-[1_1_380px]">
          <span className="ev-cerchio"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ICONE[2]} /></svg></span>
          <div>
            <h2 className="font-cooper font-bold text-ink text-[22px]">{t.regalo.titolo}</h2>
            <p className="font-sans text-[15px] leading-6 text-corpo mt-1 max-w-xl">{t.regalo.testo}</p>
            {!membro && <p className="font-sans text-[13px] text-meta mt-1">{t.regalo.accedi}</p>}
          </div>
        </div>
        <div className="w-full sm:w-auto sm:min-w-[260px]">
          <button type="button" disabled={!!busy} onClick={() => vai({ azione: 'regalo' }, 'regalo')} className={btnPieno}>{busy === 'regalo' ? t.attendi : t.regalo.cta}</button>
        </div>
      </section>
    </>
  )
}
