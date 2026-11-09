'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { api, apriAccesso, CANTONI } from '@/lib/community'
import { TC, type TestiCommunity } from '@/lib/community-testi'
import { useMembro, campo, btnPieno, btnVuoto } from './Annunci'

type Club = { id: string; nome: string; sport: string; citta: string | null; regione: string | null; descrizione: string | null; sito: string | null; email: string | null; foto: string | null; iscritti: number; iscritto: boolean }
const etichetta = 'meta-text block mb-1'

export default function ClubSportivi({ lang }: { lang: Lang }) {
  const t = TC[lang] || TC.it
  const c = t.club
  const membro = useMembro()
  const [sport, setSport] = useState(''); const [regione, setRegione] = useState('')
  const [lista, setLista] = useState<Club[] | null>(null); const [attivo, setAttivo] = useState(true)
  const [proponi, setProponi] = useState(false)

  const carica = useCallback(async () => {
    const p = new URLSearchParams(); if (sport) p.set('sport', sport); if (regione) p.set('regione', regione)
    const r = await api(`club?${p}`).catch(() => null)
    setLista(r?.dati?.club || []); if (r?.dati?.attivo === false) setAttivo(false)
  }, [sport, regione])
  useEffect(() => { carica() }, [carica, membro?.token])

  async function iscrizione(club: Club) {
    if (!membro) { apriAccesso('registra', { tipo: 'servizio', s: 'club' }); return }
    const azione = club.iscritto ? 'lascia' : 'unisciti'
    const r = await api('club', { method: 'POST', body: JSON.stringify({ azione, id: club.id }) }).catch(() => null)
    if (r?.ok) setLista(l => (l || []).map(x => x.id === club.id ? { ...x, iscritto: !club.iscritto, iscritti: x.iscritti + (club.iscritto ? -1 : 1) } : x))
  }

  const sel = `${campo} !py-2 text-[14px]`
  return (
    <div className="container-tt py-10 max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="max-w-2xl">
          <div className="font-cooper font-bold text-[12px] uppercase tracking-[.14em] text-primary mb-2">{c.coni}</div>
          <h1 className="font-cooper font-bold text-ink text-[30px] sm:text-[36px] leading-tight">{c.titolo}</h1>
          <p className="font-sans text-[16px] leading-7 text-corpo mt-2">{c.intro}</p>
        </div>
        <button type="button" onClick={() => (membro ? setProponi(true) : apriAccesso('registra', { tipo: 'servizio', s: 'club' }))} className={btnPieno}>+ {c.proponi}</button>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 grid gap-3 sm:grid-cols-2 mb-6 max-w-2xl">
        <select value={sport} onChange={e => setSport(e.target.value)} className={sel} aria-label={c.sportL}>
          <option value="">{c.sportL}: {t.tutte}</option>
          {Object.entries(c.sport).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={regione} onChange={e => setRegione(e.target.value)} className={sel} aria-label={t.inc.cantone}>
          <option value="">{t.inc.cantone}: {t.tutte}</option>
          {CANTONI.map(x => <option key={x} value={x}>{x}</option>)}
        </select>
      </div>

      {!attivo && <div className="rounded-xl border border-line bg-card p-4 mb-5 font-sans text-[15px] text-corpo">{t.inArrivo}</div>}
      {lista === null ? <p className="text-meta">{t.caricamento}</p>
        : lista.length === 0 ? <div className="rounded-2xl border border-dashed border-line p-10 text-center text-meta font-sans">{c.nessuno}</div>
        : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lista.map(x => (
              <div key={x.id} className="rounded-2xl border border-line bg-card p-5 flex flex-col">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-cooper font-semibold text-[11px] uppercase tracking-[.08em] rounded-full px-2.5 py-1 bg-primary/10 text-primary">{c.sport[x.sport] || x.sport}</span>
                  <span className="meta-text">{x.iscritti} {c.iscritti}</span>
                </div>
                <h2 className="card-title mt-3">{x.nome}</h2>
                <div className="font-sans text-[14px] text-meta mt-1">{[x.citta, x.regione].filter(Boolean).join(', ')}</div>
                {x.descrizione && <p className="font-sans text-[14px] leading-[22px] text-corpo mt-2 line-clamp-4">{x.descrizione}</p>}
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 font-sans text-[13px]">
                  {x.sito && <a href={x.sito} target="_blank" rel="noopener noreferrer nofollow" className="text-primary hover:underline">{c.sito}</a>}
                  {x.email && <a href={`mailto:${x.email}`} className="text-primary hover:underline">{c.emailL}</a>}
                </div>
                <div className="mt-auto pt-4">
                  <button type="button" onClick={() => iscrizione(x)} className={x.iscritto ? `${btnVuoto} w-full` : `${btnPieno} w-full`}>{x.iscritto ? c.lascia : c.unisciti}</button>
                </div>
              </div>
            ))}
          </div>
        )}
      {proponi && <FormClub t={t} onChiudi={() => setProponi(false)} />}
    </div>
  )
}

function FormClub({ t, onChiudi }: { t: TestiCommunity; onChiudi: () => void }) {
  const c = t.club
  const [nome, setNome] = useState(''); const [sport, setSport] = useState(''); const [citta, setCitta] = useState(''); const [regione, setRegione] = useState('')
  const [descrizione, setDescrizione] = useState(''); const [sito, setSito] = useState(''); const [email, setEmail] = useState('')
  const [invio, setInvio] = useState(false); const [ok, setOk] = useState(false); const [err, setErr] = useState('')
  async function invia() {
    setInvio(true); setErr('')
    const r = await api('club', { method: 'POST', body: JSON.stringify({ azione: 'proponi', nome, sport, citta, regione, descrizione, sito, email }) }).catch(() => null)
    setInvio(false)
    if (r?.ok) setOk(true); else setErr(r?.dati?.error || t.errGen)
  }
  return (
    <div className="fixed inset-0 z-[90] bg-black/50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-card rounded-2xl border border-line shadow-xl w-full max-w-[560px] my-8 p-6 relative" onClick={e => e.stopPropagation()}>
        <button type="button" onClick={onChiudi} aria-label={t.chiudi} className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-meta hover:text-ink hover:bg-gray-100">×</button>
        <h2 className="font-cooper font-bold text-ink text-[22px] mb-5 pr-8">{c.proponi}</h2>
        {ok ? (
          <><p className="font-sans text-[15px] text-corpo">{c.propostoOk}</p><button type="button" onClick={onChiudi} className={`${btnPieno} mt-5`}>{t.chiudi}</button></>
        ) : (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block sm:col-span-2"><span className={etichetta}>{c.nome}</span><input value={nome} onChange={e => setNome(e.target.value)} maxLength={100} className={campo} /></label>
              <label className="block"><span className={etichetta}>{c.sportL}</span>
                <select value={sport} onChange={e => setSport(e.target.value)} className={campo}><option value="">…</option>{Object.entries(c.sport).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="block"><span className={etichetta}>{t.inc.cantone}</span>
                <select value={regione} onChange={e => setRegione(e.target.value)} className={campo}><option value="">…</option>{CANTONI.map(x => <option key={x} value={x}>{x}</option>)}</select></label>
              <label className="block"><span className={etichetta}>{t.inc.citta}</span><input value={citta} onChange={e => setCitta(e.target.value)} maxLength={60} className={campo} /></label>
              <label className="block"><span className={etichetta}>{c.sito}</span><input value={sito} onChange={e => setSito(e.target.value)} type="url" placeholder="https://" className={campo} /></label>
              <label className="block sm:col-span-2"><span className={etichetta}>{c.emailL}</span><input value={email} onChange={e => setEmail(e.target.value)} type="email" className={campo} /></label>
            </div>
            <label className="block"><span className={etichetta}>{c.descrizione}</span><textarea value={descrizione} onChange={e => setDescrizione(e.target.value)} rows={4} maxLength={1500} className={campo} /></label>
            {err && <p className="text-[14px] text-primary">{err}</p>}
            <div className="flex gap-2"><button type="button" onClick={invia} disabled={invio || nome.trim().length < 3 || !sport} className={btnPieno}>{t.invia}</button><button type="button" onClick={onChiudi} className={btnVuoto}>{t.annulla}</button></div>
          </div>
        )}
      </div>
    </div>
  )
}
