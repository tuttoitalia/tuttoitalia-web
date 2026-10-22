'use client'

import { useEffect, useState } from 'react'
import { TESTI, numeri, schede, CSS, EMAIL_PROPOSTA } from '@/lib/media-partner-contenuto.mjs'

// Area riservata "Diventa Media Partner" (www.tuttoitalia.ch/diventa-media-partner, /de /fr /en).
// Senza codice: modulo per chiedere l'accesso (approvazione di Cirano in my.tuttoitalia.ch/admin/media-partner).
// Con il codice personale (?c=TI-MP-XXXX, poi ricordato nel browser): la mappa della visibilita'
// degli eventi Official Media Partner, versione «Standard» scelta da Cirano il 22.10.2026.
type Lang = 'it' | 'de' | 'fr' | 'en'
type Poster = { src: string; t: string }
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const API = `${ADMIN}/api/pubblico/media-partner`
const MEMO = 'tt-media-partner-codice'

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))
const leggi = () => { try { return localStorage.getItem(MEMO) || '' } catch { return '' } }
const salva = (c: string) => { try { if (c) localStorage.setItem(MEMO, c); else localStorage.removeItem(MEMO) } catch { /* */ } }

export default function DiventaMediaPartner({ lang, poster, nMP }: { lang: Lang; poster: Poster[]; nMP: number }) {
  const t = TESTI[lang] || TESTI.it
  const [fase, setFase] = useState<'verifica' | 'gate' | 'area'>('verifica')
  const [utente, setUtente] = useState<{ nome: string; agenzia: string } | null>(null)
  const [codice, setCodice] = useState('')
  const [codErr, setCodErr] = useState(false)

  async function prova(c: string) {
    const k = c.trim().toUpperCase()
    if (!k) { setFase('gate'); return }
    setFase('verifica'); setCodErr(false)
    try {
      const r = await fetch(`${API}?c=${encodeURIComponent(k)}`)
      const j = await r.json().catch(() => ({}))
      if (r.ok && j.ok) { salva(k); setUtente({ nome: j.nome, agenzia: j.agenzia }); setFase('area'); window.scrollTo(0, 0); return }
    } catch { /* rete: si torna al modulo */ }
    salva(''); setCodErr(true); setFase('gate')
  }
  useEffect(() => {
    let c = ''
    try { c = new URLSearchParams(window.location.search).get('c') || '' } catch { /* */ }
    c = c || leggi()
    setCodice(c)
    prova(c)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="dmp bg-[#f4f2ed] text-[#2b2b2b]">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {fase === 'verifica' && <div className="container-tt py-24 text-center font-sans text-[#62666d]">{t.verifica}</div>}
      {fase === 'gate' && <Accesso lang={lang} poster={poster} codice={codice} setCodice={setCodice} codErr={codErr} entra={() => prova(codice)} />}
      {fase === 'area' && utente && <Area lang={lang} poster={poster} nMP={nMP} utente={utente} esci={() => { salva(''); setUtente(null); setCodice(''); setFase('gate') }} />}
    </div>
  )
}

function Accesso({ lang, poster, codice, setCodice, codErr, entra }: { lang: Lang; poster: Poster[]; codice: string; setCodice: (s: string) => void; codErr: boolean; entra: () => void }) {
  const t = TESTI[lang] || TESTI.it
  const [f, setF] = useState({ nome: '', agenzia: '', email: '', telefono: '', ruolo: t.ruoli[0], sito: '', evento: '', consenso: false, hp: '' })
  const [stato, setStato] = useState<'' | 'invio' | 'ok' | 'gia'>('')
  const [err, setErr] = useState('')
  const set = (k: keyof typeof f, v: string | boolean) => setF(x => ({ ...x, [k]: v }))
  async function invia(e: React.FormEvent) {
    e.preventDefault(); setErr('')
    if (!f.nome.trim() || !f.agenzia.trim()) return setErr(t.errCampi)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) return setErr(t.errEmail)
    if (!f.consenso) return setErr(t.errConsenso)
    setStato('invio')
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, sito_web_hp: f.hp, lang }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) { setStato(''); return setErr(j.error === 'email' ? t.errEmail : j.error === 'consenso' ? t.errConsenso : j.error === 'campi' ? t.errCampi : t.errRete) }
      setStato('ok')
    } catch { setStato(''); setErr(t.errRete) }
  }
  const muro = [...poster, ...poster, ...poster].slice(0, 12)
  const campo = 'w-full rounded-[10px] border-[1.5px] border-[#c9c4b8] bg-white px-3 py-2.5 text-[16px] text-[#131313] focus:outline-none focus:border-[#0a7343]'
  const lab = 'block text-[13px] font-bold text-[#131313] mb-1'
  return (
    <div className="container-tt py-8 sm:py-12">
      <div className="grid md:grid-cols-[1fr_1.05fr] bg-white rounded-[24px] overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,.12)]">
        <div className="relative bg-[#121212] text-white p-7 sm:p-9 overflow-hidden min-h-[320px]">
          <div aria-hidden className="absolute inset-0 grid grid-cols-3 gap-2 p-2 opacity-35 [transform:rotate(-6deg)_scale(1.25)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {muro.map((p, i) => p.src ? <img key={i} src={p.src} alt="" className="w-full aspect-[4/5] object-cover rounded-[10px]" /> : <span key={i} />)}
          </div>
          <div className="relative z-[1] flex flex-col gap-3.5 h-full">
            <span className="font-barlow font-bold uppercase tracking-[.1em] text-[14px] text-[#f2c84b]">★ {t.gPill}</span>
            <h1 className="font-barlow font-bold text-[36px] sm:text-[48px] leading-[.95] mt-auto [text-wrap:balance]">{t.gH1}</h1>
            <p className="text-[15px] leading-[1.5] text-[#e8e8e8] max-w-[40ch]">{t.gP}</p>
            <ol className="grid gap-2 mt-1">
              {t.gPassi.map((p: string, i: number) => <li key={i} className="flex gap-2.5 items-start text-[14px] text-[#ddd]"><b className="flex-none w-[26px] h-[26px] rounded-full bg-[#d9a520] text-[#241800] grid place-items-center text-[13px]">{i + 1}</b>{p}</li>)}
            </ol>
          </div>
        </div>
        <div className="p-6 sm:p-9">
          <h2 className="font-barlow font-bold text-[28px] text-[#131313]">{t.gH2}</h2>
          <p className="text-[14.5px] text-[#62666d] mb-4">{t.gSub}</p>
          {stato === 'ok' || stato === 'gia' ? (
            <p className="rounded-xl bg-[#e9f6ee] border border-[#b8dfc6] text-[#0b5a33] px-4 py-3 text-[15px]">{stato === 'gia' ? t.okGia : t.ok}</p>
          ) : (
            <form onSubmit={invia} noValidate className="grid gap-2.5 sm:grid-cols-2">
              <div><label className={lab} htmlFor="mp-nome">{t.fNome}</label><input id="mp-nome" autoComplete="name" className={campo} value={f.nome} onChange={e => set('nome', e.target.value)} /></div>
              <div><label className={lab} htmlFor="mp-ag">{t.fAgenzia}</label><input id="mp-ag" autoComplete="organization" className={campo} value={f.agenzia} onChange={e => set('agenzia', e.target.value)} /></div>
              <div><label className={lab} htmlFor="mp-em">{t.fEmail}</label><input id="mp-em" type="email" autoComplete="email" className={campo} value={f.email} onChange={e => set('email', e.target.value)} /></div>
              <div><label className={lab} htmlFor="mp-tel">{t.fTel}</label><input id="mp-tel" type="tel" autoComplete="tel" className={campo} value={f.telefono} onChange={e => set('telefono', e.target.value)} /></div>
              <div><label className={lab} htmlFor="mp-ru">{t.fRuolo}</label><select id="mp-ru" className={campo} value={f.ruolo} onChange={e => set('ruolo', e.target.value)}>{t.ruoli.map((r: string) => <option key={r}>{r}</option>)}</select></div>
              <div><label className={lab} htmlFor="mp-si">{t.fSito}</label><input id="mp-si" type="url" placeholder="https://" className={campo} value={f.sito} onChange={e => set('sito', e.target.value)} /></div>
              <div className="sm:col-span-2"><label className={lab} htmlFor="mp-ev">{t.fEvento}</label><input id="mp-ev" className={campo} value={f.evento} onChange={e => set('evento', e.target.value)} /></div>
              <input tabIndex={-1} aria-hidden autoComplete="off" className="hidden" value={f.hp} onChange={e => set('hp', e.target.value)} />
              <label className="sm:col-span-2 flex gap-2 items-start text-[13.5px] mt-1"><input type="checkbox" className="mt-1" checked={f.consenso} onChange={e => set('consenso', e.target.checked)} />{t.fConsenso}</label>
              {err && <p className="sm:col-span-2 text-[14px] text-[#b00020]">{err}</p>}
              <div className="sm:col-span-2"><button type="submit" disabled={stato === 'invio'} className="rounded-full bg-[#131313] text-white font-bold text-[15px] px-6 py-3 disabled:opacity-60">{stato === 'invio' ? t.fInvio : t.fInvia}</button></div>
            </form>
          )}
          <div className="mt-6 pt-5 border-t border-[#e3e0d8] flex flex-wrap gap-2 items-end">
            <div className="flex-1 min-w-[180px]"><label className={lab} htmlFor="mp-cod">{t.hoCodice}</label>
              <input id="mp-cod" className={`${campo} font-mono uppercase`} placeholder="TI-MP-......" value={codice} onChange={e => setCodice(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') entra() }} /></div>
            <button type="button" onClick={entra} className="rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] text-[#241800] font-bold text-[15px] px-6 py-3">{t.entra}</button>
            {codErr && <p className="basis-full text-[14px] text-[#b00020]">{t.codErr}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function Area({ lang, poster, nMP, utente, esci }: { lang: Lang; poster: Poster[]; nMP: number; utente: { nome: string; agenzia: string }; esci: () => void }) {
  const t = TESTI[lang] || TESTI.it
  const [tel, setTel] = useState(false)
  const pdf = `/media-partner/tuttoitalia-media-partner-${lang}.pdf`
  const mail = `mailto:${EMAIL_PROPOSTA}?subject=${encodeURIComponent(`${t.oggetto}: ${utente.agenzia}`)}`
  const tre = [poster[1], poster[0], poster[3]].filter(Boolean)
  const btnScuro = 'inline-flex items-center rounded-full bg-[#131313] text-white font-bold text-[15px] px-6 py-3'
  const btnVuoto = 'inline-flex items-center rounded-full border-2 border-current font-bold text-[15px] px-6 py-3'
  const h2 = 'font-sans font-black tracking-[-.025em] text-[26px] sm:text-[36px] text-[#131313] leading-tight'
  return (
    <div className="container-tt pb-14">
      <div className="flex flex-wrap items-center justify-between gap-3 pt-5 text-[14px] text-[#62666d]">
        <span dangerouslySetInnerHTML={{ __html: t.benv(esc(utente.nome), esc(utente.agenzia)) }} />
        <button type="button" onClick={esci} className="underline underline-offset-2 hover:text-[#131313]">{t.esci}</button>
      </div>
      <section className="grid gap-7 items-center pt-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <span className="font-barlow font-bold uppercase tracking-[.1em] text-[14px] text-[#c8102e]">{t.pill}</span>
          <h1 className="font-sans font-black tracking-[-.035em] text-[34px] sm:text-[56px] leading-none text-[#131313] mt-2.5 mb-3.5 [text-wrap:balance] [&_em]:not-italic [&_em]:bg-[linear-gradient(transparent_62%,#f6d77a_62%)]" dangerouslySetInnerHTML={{ __html: t.h1 }} />
          <p className="text-[17px] leading-[1.55] max-w-[56ch] mb-5">{t.intro}</p>
          <div className="flex flex-wrap gap-2"><a href={mail} className={btnScuro}>{t.proposta}</a><a href={pdf} download className={`${btnVuoto} text-[#131313]`}>{t.pdf}</a></div>
        </div>
        <div className="relative h-[260px] sm:h-[400px]" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {tre.map((p, i) => <img key={i} src={p.src} alt="" className={`absolute w-[44%] aspect-[4/5] object-cover rounded-2xl shadow-[0_18px_40px_rgba(0,0,0,.25)] ${i === 0 ? 'left-[4%] top-[12%] -rotate-[7deg]' : i === 1 ? 'left-[30%] top-0 z-[2] outline outline-4 outline-[#d9a520]' : 'left-[54%] top-[14%] rotate-[6deg]'}`} />)}
        </div>
      </section>
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mt-6">
        {numeri(lang).map(([n, l]: string[]) => (
          <div key={l} className="bg-white border border-[#e3e0d8] rounded-[14px] p-3.5"><dd className="font-barlow font-bold text-[34px] leading-none text-[#131313] tabular-nums">{n}</dd><dt className="text-[13.5px] text-[#62666d] mt-1">{l}</dt></div>
        ))}
      </dl>

      <section className="pt-10">
        <h2 className={h2}>{t.mappaH}</h2>
        <p className="text-[#62666d] max-w-[64ch] mt-1.5 mb-4">{t.mappaP}</p>
        <div role="group" className="inline-flex bg-white border border-[#e3e0d8] rounded-xl p-1 gap-1 mb-4">
          {[[false, t.computer], [true, t.telefono]].map(([v, l]) => (
            <button key={String(v)} type="button" aria-pressed={tel === v} onClick={() => setTel(v as boolean)}
              className={`px-3.5 py-2 rounded-[9px] font-bold text-[14px] ${tel === v ? 'bg-[#131313] text-white' : 'text-[#62666d]'}`}>{l as string}</button>
          ))}
        </div>
        <div className={`dmp ${tel ? 'su-tel' : ''}`}><div className="s-griglia" dangerouslySetInnerHTML={{ __html: schede(lang, poster, nMP) }} /></div>
      </section>

      <section className="pt-12">
        <h2 className={h2}>{t.comeH}</h2>
        <p className="text-[#62666d] max-w-[64ch] mt-1.5 mb-4">{t.comeP}</p>
        <ol className="grid gap-3 lg:grid-cols-5">
          {t.passi.map(([ti, p]: string[], i: number) => (
            <li key={ti} className="bg-white border border-[#e3e0d8] rounded-2xl p-4"><b className="font-barlow text-[34px] leading-none text-[#d9a520]">{i + 1}</b><h3 className="font-barlow font-bold text-[20px] text-[#131313] my-1">{ti}</h3><p className="text-[13.5px] leading-[1.45]">{p}</p></li>
          ))}
        </ol>
      </section>

      <section className="mt-12 bg-[#131313] text-white rounded-[22px] p-6 sm:p-10 grid gap-4 items-center md:grid-cols-[1fr_auto]">
        <div><h2 className="font-sans font-black tracking-[-.02em] text-[26px] sm:text-[38px] leading-tight">{t.ctaH}</h2><p className="text-[#ddd] mt-1.5">{t.ctaP}</p></div>
        <div className="flex flex-wrap gap-2">
          <a href={mail} className="inline-flex items-center rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] text-[#241800] font-bold text-[15px] px-6 py-3">{t.proposta}</a>
          <a href={pdf} download className={`${btnVuoto} text-white`}>{t.pdf}</a>
        </div>
      </section>
    </div>
  )
}
