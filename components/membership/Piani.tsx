'use client'

import { useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { TP } from '@/lib/promozione-testi'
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
const btnPayPal = 'inline-flex w-full items-center justify-center rounded-full bg-[#FFC439] hover:bg-[#F2BA36] text-[#003087] font-sans font-bold text-[14px] px-6 py-2.5 mt-2 transition-colors disabled:opacity-60'
const btnVuoto = 'inline-flex w-full items-center justify-center rounded-full border-[1.5px] border-ink text-ink font-cooper font-semibold text-[15px] px-6 py-3 hover:border-[rgb(var(--ev-verde))] hover:text-[rgb(var(--ev-verde))] transition-colors disabled:opacity-60'

function Spunta() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="flex-none mt-[3px] text-[rgb(var(--ev-verde))]" aria-hidden>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

const INCLUSI = ['pubblicita', 'alimentazione', 'tessera', 'famiglia'] as const
type Incluso = typeof INCLUSI[number]

// Disegni delle card «Tutto incluso»: solo forme e colori del tema, nessuna foto (valgono anche in tema scuro).
function Illustrazione({ k, giorni }: { k: Incluso; giorni: string[] }) {
  const verde = 'rgb(var(--ev-verde))'
  if (k === 'pubblicita') return (
    // pagina d'articolo: righe di testo, il riquadro del banner sbarrato
    <svg width="150" height="104" viewBox="0 0 150 104">
      <rect x="1" y="1" width="148" height="102" rx="10" fill="rgb(var(--card))" stroke="rgb(var(--line))" />
      <rect x="14" y="14" width="78" height="9" rx="4.5" fill="rgb(var(--ink) / .85)" />
      <rect x="14" y="31" width="122" height="5" rx="2.5" fill="rgb(var(--meta) / .45)" />
      <rect x="14" y="41" width="104" height="5" rx="2.5" fill="rgb(var(--meta) / .45)" />
      <rect x="14" y="56" width="122" height="34" rx="6" fill="none" stroke="rgb(var(--meta) / .55)" strokeDasharray="4 4" />
      <path d="M58 64l34 18M92 64L58 82" stroke="rgb(var(--meta) / .7)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="136" cy="14" r="11" fill={verde} />
      <path d="M131 14l3.5 3.5 6.5-7" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
  if (k === 'alimentazione') return (
    // la settimana del piano: un giorno per riquadro
    <div className="grid grid-cols-7 gap-1.5 px-3">
      {giorni.map((g, i) => (
        <div key={i} className="w-[26px] h-[58px] rounded-lg bg-card border border-line flex flex-col items-center justify-between py-1.5">
          <span className="font-cooper font-bold text-[11px] text-ink">{g}</span>
          <span className="flex flex-col gap-[3px]">
            {[0, 1, 2].map(j => <span key={j} className="block w-[12px] h-[4px] rounded-full" style={{ background: j === (i % 3) ? verde : 'rgb(var(--meta) / .35)' }} />)}
          </span>
        </div>
      ))}
    </div>
  )
  if (k === 'tessera') return (
    // telefono con la tessera
    <svg width="120" height="112" viewBox="0 0 120 112">
      <rect x="30" y="2" width="60" height="108" rx="12" fill="rgb(var(--card))" stroke="rgb(var(--ink) / .7)" strokeWidth="2" />
      <rect x="50" y="8" width="20" height="4" rx="2" fill="rgb(var(--ink) / .4)" />
      <rect x="37" y="30" width="46" height="30" rx="5" fill="rgb(11 122 75)" />
      <rect x="41" y="34" width="14" height="5" rx="1.5" fill="#fff" />
      <rect x="41" y="49" width="26" height="4" rx="2" fill="rgb(255 255 255 / .85)" />
      <rect x="41" y="55" width="18" height="2.5" rx="1.25" fill="rgb(255 255 255 / .6)" />
      <rect x="37" y="68" width="46" height="4" rx="2" fill="rgb(var(--meta) / .4)" />
      <rect x="37" y="76" width="32" height="4" rx="2" fill="rgb(var(--meta) / .4)" />
    </svg>
  )
  return (
    // famiglia: quattro persone, una per account
    <div className="flex -space-x-3">
      {[0, 1, 2, 3].map(i => (
        <span key={i} className="w-[52px] h-[52px] rounded-full border-[3px] border-card flex items-center justify-center"
          style={{ background: i === 0 ? verde : 'rgb(var(--ev-verde) / .22)', color: i === 0 ? '#fff' : verde }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21c0-3.87 3.13-7 7-7s7 3.13 7 7" /></svg>
        </span>
      ))}
    </div>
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
  const [recesso, setRecesso] = useState(false)

  async function vai(s: Scelta, chiave: string) {
    if (!recesso) { setErr(t.recessoErr); document.getElementById('recesso')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return }
    setBusy(chiave); setErr('')
    const e = await paga({ ...s, recesso: true }, lang)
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
      if (s) vai(s, `${s.azione === 'regalo' ? 'regalo' : s.piano || 'membro'}${s.metodo ? '-pp' : ''}`)
    }
    window.addEventListener('membro', dopoAccesso)
    window.addEventListener('membro-pagante', agg)
    return () => { window.removeEventListener('membro', dopoAccesso); window.removeEventListener('membro-pagante', agg) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const registrati = () => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: { modo: 'registra', motivo: { tipo: 'servizio', s: 'membership' } } }))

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

        <label id="recesso" className="mt-8 flex gap-3 items-start max-w-3xl mx-auto rounded-2xl border border-line bg-card p-4 cursor-pointer">
          <input type="checkbox" checked={recesso} onChange={e => { setRecesso(e.target.checked); if (e.target.checked) setErr('') }} className="mt-1 h-[18px] w-[18px] flex-none accent-[rgb(var(--ev-verde-btn))]" />
          <span className="font-sans text-[15px] leading-6 text-corpo">{t.recesso} <a href={`${home}condizioni`} target="_blank" rel="noopener" className="font-semibold text-[rgb(var(--ev-verde-testo))] underline underline-offset-2">{t.condizioni}</a></span>
        </label>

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
                <div className="mt-4 min-h-[94px]">
                  {!prezzo ? (
                    <><div className="font-cooper font-bold text-ink text-[34px] leading-none">CHF 0</div><div className="font-sans text-[13px] text-meta mt-2">{t.perSempre}</div></>
                  ) : periodo === 'mese' ? (
                    <><div className="flex items-baseline gap-1.5"><span className="font-cooper font-bold text-ink text-[34px] leading-none">CHF 1</span><span className="font-sans text-[13px] text-meta">{t.primoMese}</span></div>
                      <div className="font-sans text-[13px] text-corpo mt-2">{t.poi(chf(prezzo.mese))}</div></>
                  ) : (
                    <><div className="flex items-baseline gap-1.5"><span className="font-cooper font-bold text-ink text-[34px] leading-none">CHF {chf(prezzo.anno)}</span><span className="font-sans text-[13px] text-meta">{t.allAnno}</span></div>
                      <div className="font-sans text-[13px] text-corpo mt-2">{t.pariA(chf(Math.round(prezzo.anno / 12 * 100) / 100))}</div>
                      {/* risparmio in franchi rispetto a 12 mesi pagati mese per mese */}
                      <div className="font-sans font-semibold text-[13px] text-[rgb(var(--ev-verde-testo))] mt-0.5">{t.risparmi(chf(Math.round((prezzo.mese * 12 - prezzo.anno) * 100) / 100))}</div></>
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
                  {id !== 'gratis' && (
                    <button type="button" disabled={!!busy || pagante} onClick={() => vai({ azione: 'checkout', piano: id, periodo, metodo: 'paypal' }, `${id}-pp`)} className={btnPayPal}>
                      {busy === `${id}-pp` ? t.attendi : t.paypal}
                    </button>
                  )}
                  <div className="font-sans text-[12px] text-meta text-center mt-2 min-h-[18px]">{id !== 'gratis' && t.disdici}</div>
                </div>
              </div>
            )
          })}
        </div>
        {err && <p className="font-sans text-[14px] text-primary text-center mt-4">{err}</p>}
        {/* chi cerca un abbonamento per i propri annunci finisce qui (richiesta del 01.12.2026): rimando alla promozione */}
        <p className="font-sans text-[14px] leading-6 text-corpo text-center mt-6">{(TP[lang] || TP.it).membership} <a href={`${home}account?tab=annunci`} className="text-primary font-semibold hover:underline whitespace-nowrap">{(TP[lang] || TP.it).vaiAnnunci}</a></p>

        {/* Tutto incluso: una card illustrata per vantaggio (idea dalla pagina abbonati di QN, 05.11.2026) */}
        <div className="mt-14 border-t border-line pt-10">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[28px] leading-[1.15]">{t.inclusiH}</h2>
            <p className="font-sans text-[15px] leading-6 text-corpo mt-2">{t.inclusiSub}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">
            {INCLUSI.map(k => {
              const [titolo, testo] = t.inclusi[k]
              return (
                <div key={k} className="rounded-[20px] border border-line bg-card p-4 flex flex-col">
                  <div aria-hidden className="h-[132px] rounded-[14px] bg-[rgb(var(--ev-verde)/.08)] flex items-center justify-center overflow-hidden">
                    <Illustrazione k={k} giorni={t.giorni} />
                  </div>
                  <h3 className="font-cooper font-bold text-ink text-[17px] mt-4 px-1">{titolo}</h3>
                  <p className="font-sans text-[14px] leading-[21px] text-corpo mt-1 px-1">{testo}</p>
                </div>
              )
            })}
          </div>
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
          <button type="button" disabled={!!busy} onClick={() => vai({ azione: 'regalo', metodo: 'paypal' }, 'regalo-pp')} className={btnPayPal}>{busy === 'regalo-pp' ? t.attendi : t.paypal}</button>
        </div>
      </section>
    </>
  )
}
