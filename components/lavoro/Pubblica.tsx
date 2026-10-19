'use client'

import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { leggiMembro } from '@/lib/membro'
import { TL, PREF, SETTORI, CONTRATTI, CANTONI, apiLavoro, fileInDataUrl, type Offerta } from '@/lib/lavoro'

type Valori = {
  titolo: string; settore: string; cantone: string; localita: string; perc_min: string; perc_max: string; contratto: string; inizio: string
  descrizione: string; lingue: string[]; stip_min: string; stip_max: string; stip_unita: string
  modo: string; email_cv: string; email_cand: string; link: string; tel_cand: string; whatsapp: boolean
  azienda: string; azienda_sito: string; logo: string | null; email_azienda: string; referente: string; telefono: string
}
const VUOTO: Valori = {
  titolo: '', settore: '', cantone: '', localita: '', perc_min: '', perc_max: '', contratto: '', inizio: '', descrizione: '', lingue: ['it'],
  stip_min: '', stip_max: '', stip_unita: 'mese', modo: 'tuttoitalia', email_cv: '', email_cand: '', link: '', tel_cand: '', whatsapp: true,
  azienda: '', azienda_sito: '', logo: null, email_azienda: '', referente: '', telefono: '',
}
const s = (v: unknown) => (v === null || v === undefined ? '' : String(v))
export type OffertaMia = Offerta & { email_cv?: string | null; telefono?: string | null; referente?: string | null; candidatura_privata?: Offerta['candidatura'] | null }
function daOfferta(o: OffertaMia): Valori {
  const c = o.candidatura_privata || o.candidatura
  return {
    ...VUOTO, titolo: o.titolo, settore: s(o.settore), cantone: s(o.cantone), localita: s(o.localita), perc_min: s(o.perc_min), perc_max: s(o.perc_max),
    contratto: s(o.contratto), inizio: s(o.inizio), descrizione: s(o.descrizione), lingue: o.lingue || [], stip_min: s(o.stip_min), stip_max: s(o.stip_max),
    stip_unita: o.stip_unita || 'mese', modo: c?.modo || 'tuttoitalia', email_cv: s(o.email_cv), email_cand: s(c?.email), link: s(c?.link),
    tel_cand: s(c?.telefono), whatsapp: !!c?.whatsapp, azienda: o.azienda, azienda_sito: s(o.azienda_sito), logo: o.logo, referente: s(o.referente), telefono: s(o.telefono),
  }
}
// Fasce di occupazione a un tocco (si possono sempre scrivere i numeri a mano).
const PRESET_PERC: [string, string, string][] = [['100', '100', '100%'], ['80', '100', '80–100%'], ['50', '80', '50–80%'], ['20', '50', '20–50%']]

const campo = 'w-full rounded-xl border border-line bg-page px-3.5 py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
const eti = 'block font-sans text-[15px] font-semibold text-ink mb-1.5'
// nomi dei campi negli errori del server, quando sono diversi da quelli del modulo
const CAMPO_ERRORE: Partial<Record<string, string>> = { email_cand: 'email_candidatura', tel_cand: 'telefono_candidatura' }
const opz = (sel: boolean) => `rounded-xl border px-3.5 py-3 font-sans text-[15px] text-left transition-colors ${sel ? 'border-brand-green bg-brand-green/10 text-ink font-semibold' : 'border-line bg-page text-ink hover:border-ink/40'}`

/** Pubblica (o, con `modifica`, correggi) un'offerta. Senza account: basta l'email. */
export default function Pubblica({ lang, modifica, onFatto }: { lang: Lang; modifica?: OffertaMia | null; onFatto?: () => void }) {
  const t = TL[lang]
  const [modo, setModo] = useState<'' | 'form' | 'mail'>(modifica ? 'form' : '')
  const [passo, setPasso] = useState(1)
  const [v, setV] = useState<Valori>(modifica ? daOfferta(modifica) : VUOTO)
  const [logoFile, setLogoFile] = useState<string | null>(null)
  const [logoUrl, setLogoUrl] = useState('')
  const [logoUrlOk, setLogoUrlOk] = useState(false)
  const [loggato, setLoggato] = useState<string | null>(null)
  const [stato, setStato] = useState<'' | 'invio' | 'ok'>('')
  const [esito, setEsito] = useState<{ stato: string } | null>(null)
  const [err, setErr] = useState<{ msg: string; campo?: string } | null>(null)
  const hp = useRef<HTMLInputElement>(null)
  const top = useRef<HTMLDivElement>(null)
  // appena si corregge il campo segnalato, l'avviso sparisce (prima restava finché non si reinviava)
  const set = <K extends keyof Valori>(k: K, x: Valori[K]) => {
    setV(p => ({ ...p, [k]: x }))
    setErr(e => (e && (e.campo === k || e.campo === CAMPO_ERRORE[k]) ? null : e))
  }

  useEffect(() => {
    const m = leggiMembro(); setLoggato(m?.token || null)
    if (!modifica) {
      // Bozza salvata in questo browser: chi chiude la pagina per sbaglio non perde nulla.
      try { const b = JSON.parse(sessionStorage.getItem('lavoro-bozza') || 'null'); if (b?.titolo !== undefined) setV({ ...VUOTO, ...b, logo: null }) } catch { /* */ }
      if (new URLSearchParams(window.location.search).get('modo') === 'mail') setModo('mail')
    }
  }, [modifica])
  useEffect(() => { if (!modifica && modo === 'form') { try { sessionStorage.setItem('lavoro-bozza', JSON.stringify(v)) } catch { /* */ } } }, [v, modo, modifica])
  const vai = (p: number) => { setPasso(p); setErr(null); setTimeout(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0) }

  // Controlli di ogni passo prima di andare avanti (lo stesso li rifà il server).
  function controlla(p: number): { msg: string; campo: string } | null {
    if (p === 1) {
      if (v.titolo.trim().length < 3) return { msg: t.pRuolo, campo: 'titolo' }
      if (!v.settore) return { msg: t.pSettore, campo: 'settore' }
      if (!v.cantone) return { msg: t.pCantone, campo: 'cantone' }
    }
    if (p === 2 && v.descrizione.trim().length < 30) return { msg: t.pDescr, campo: 'descrizione' }
    return null
  }
  function avanti() { const e = controlla(passo); if (e) { setErr(e); return } vai(passo + 1) }

  async function pubblica(e: React.FormEvent) {
    e.preventDefault()
    if (stato === 'invio') return
    for (const p of [1, 2]) { const x = controlla(p); if (x) { vai(p); setErr(x); return } }
    setStato('invio'); setErr(null)
    const offerta = {
      titolo: v.titolo, settore: v.settore, cantone: v.cantone, localita: v.localita, perc_min: v.perc_min, perc_max: v.perc_max, contratto: v.contratto || null,
      inizio: v.inizio || null, descrizione: v.descrizione, lingue: v.lingue, stip_min: v.stip_min, stip_max: v.stip_max, stip_unita: v.stip_unita,
      candidatura: { modo: v.modo, email: v.email_cand, link: v.link, telefono: v.tel_cand, whatsapp: v.whatsapp },
      email_cv: v.modo === 'tuttoitalia' ? (v.email_cv || v.email_azienda) : undefined,
      azienda: v.azienda, azienda_sito: v.azienda_sito, logo: v.logo, referente: v.referente, telefono: v.telefono, lang,
    }
    const r = modifica
      ? await apiLavoro('/aziende', { method: 'PATCH', token: loggato, body: JSON.stringify({ id: modifica.id, modifica: offerta }) }).catch(() => null)
      : await apiLavoro('', { method: 'POST', token: loggato, body: JSON.stringify({ ...offerta, logo_data: logoFile, logo_url: logoFile ? undefined : logoUrl.trim() || undefined, email_azienda: v.email_azienda, hp: hp.current?.value || '' }) }).catch(() => null)
    if (!r?.ok) {
      setStato('')
      const c = r?.dati?.campo as string | undefined
      setErr({ msg: r?.dati?.error || t.errGen, campo: c })
      if (c && ['titolo', 'settore', 'cantone'].includes(c)) vai(1)
      else if (c === 'descrizione') vai(2)
      return
    }
    try { sessionStorage.removeItem('lavoro-bozza') } catch { /* */ }
    setEsito({ stato: r.dati.stato })
    setStato('ok')
    if (modifica) onFatto?.()
  }

  if (stato === 'ok' && !modifica) {
    return (
      <div className="rounded-2xl border border-line bg-card px-5 py-10 text-center max-w-[560px] mx-auto">
        <div className="mx-auto w-14 h-14 rounded-full bg-green-600 text-white flex items-center justify-center text-[28px]">✓</div>
        <p className="font-cooper font-bold text-ink text-[24px] mt-4">{t.pOk}</p>
        <p className="font-sans text-corpo text-[16px] mt-2">{esito?.stato === 'pubblicato' ? t.pOkSubVer : t.pOkSub}</p>
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          <a href={`${PREF[lang]}/lavoro`} className="rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-5 py-3">{t.altreOfferte}</a>
          <button type="button" onClick={() => { setV({ ...VUOTO, azienda: v.azienda, azienda_sito: v.azienda_sito, email_azienda: v.email_azienda, referente: v.referente, telefono: v.telefono, email_cv: v.email_cv }); setStato(''); vai(1) }}
            className="rounded-full border border-line font-cooper font-semibold text-[15px] px-5 py-3">{t.aNuova}</button>
        </div>
      </div>
    )
  }

  if (!modo) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 max-w-[760px]">
        <button type="button" onClick={() => setModo('form')} className="text-left rounded-2xl border-2 border-primary bg-card p-5 hover:bg-primary/5">
          <span className="inline-block rounded-full bg-primary px-2.5 py-1 font-sans text-[12px] font-bold uppercase tracking-wide text-white">{t.gratis}</span>
          <span className="block font-cooper font-bold text-ink text-[20px] mt-3">{t.pModoForm}</span>
          <span className="block font-sans text-corpo text-[15px] mt-1">{t.pModoFormSub}</span>
        </button>
        <button type="button" onClick={() => setModo('mail')} className="text-left rounded-2xl border border-line bg-card p-5 hover:border-ink/40">
          <span className="inline-block rounded-full bg-line px-2.5 py-1 font-sans text-[12px] font-bold uppercase tracking-wide text-ink">{t.gratis}</span>
          <span className="block font-cooper font-bold text-ink text-[20px] mt-3">{t.pModoMail}</span>
          <span className="block font-sans text-corpo text-[15px] mt-1">{t.pModoMailSub}</span>
        </button>
      </div>
    )
  }
  if (modo === 'mail') return <Mandaci lang={lang} onIndietro={() => setModo('')} />

  const errCampo = (c: string) => err?.campo === c
  const bordo = (c: string) => errCampo(c) ? ' border-primary' : ''

  return (
    <form onSubmit={pubblica} className="max-w-[680px]" noValidate>
      <div ref={top} className="scroll-mt-20" />
      <input ref={hp} name="sito_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 h-1.5 rounded-full bg-line overflow-hidden"><div className="h-full bg-primary transition-all" style={{ width: `${(passo / 3) * 100}%` }} /></div>
        <span className="font-sans text-[14px] text-meta whitespace-nowrap">{t.passo(passo, 3)}</span>
      </div>

      {passo === 1 && (
        <div className="space-y-5">
          <div><label className={eti} htmlFor="p-titolo">{t.pRuolo}</label>
            <input id="p-titolo" value={v.titolo} onChange={e => set('titolo', e.target.value)} placeholder={t.pRuoloPh} className={campo + bordo('titolo')} autoFocus={!modifica} /></div>
          <div><span className={eti}>{t.pSettore}</span>
            <div className={`grid grid-cols-2 sm:grid-cols-3 gap-2 ${errCampo('settore') ? 'rounded-xl ring-2 ring-primary p-1' : ''}`}>
              {SETTORI.map(x => <button key={x} type="button" onClick={() => set('settore', x)} className={opz(v.settore === x)}>{t.settori[x]}</button>)}
            </div></div>
          <div className="grid grid-cols-[120px_1fr] gap-2">
            <div><label className={eti} htmlFor="p-cantone">{t.pCantone}</label>
              <select id="p-cantone" value={v.cantone} onChange={e => set('cantone', e.target.value)} className={campo + bordo('cantone')}>
                <option value="">–</option>{CANTONI.map(c => <option key={c}>{c}</option>)}
              </select></div>
            <div><label className={eti} htmlFor="p-loc">{t.pLocalita}</label>
              <input id="p-loc" value={v.localita} onChange={e => set('localita', e.target.value)} className={campo} autoComplete="address-level2" /></div>
          </div>
          <div><span className={eti}>{t.pPerc}</span>
            <div className="flex flex-wrap gap-2">
              {PRESET_PERC.map(([a, b, l]) => <button key={l} type="button" onClick={() => { set('perc_min', a); set('perc_max', b) }} className={opz(v.perc_min === a && v.perc_max === b)}>{l}</button>)}
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <input value={v.perc_min} onChange={e => set('perc_min', e.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder={t.pPercDa} className={campo} />
              <input value={v.perc_max} onChange={e => set('perc_max', e.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder={t.pPercA} className={campo} />
            </div></div>
          <div><span className={eti}>{t.contratto} <span className="font-normal text-meta">({t.facoltativo})</span></span>
            <div className="flex flex-wrap gap-2">{CONTRATTI.map(x => <button key={x} type="button" onClick={() => set('contratto', v.contratto === x ? '' : x)} className={opz(v.contratto === x)}>{t.contratti[x]}</button>)}</div></div>
          <div><span className={eti}>{t.pInizio} <span className="font-normal text-meta">({t.facoltativo})</span></span>
            <div className="flex flex-wrap gap-2 items-center">
              <button type="button" onClick={() => set('inizio', v.inizio === 'subito' ? '' : 'subito')} className={opz(v.inizio === 'subito')}>{t.daSubito}</button>
              <input type="date" value={v.inizio && v.inizio !== 'subito' ? v.inizio : ''} onChange={e => set('inizio', e.target.value)} aria-label={t.pData} className={campo + ' max-w-[200px]'} />
            </div></div>
        </div>
      )}

      {passo === 2 && (
        <div className="space-y-5">
          <div><label className={eti} htmlFor="p-descr">{t.pDescr}</label>
            <textarea id="p-descr" rows={10} value={v.descrizione} onChange={e => set('descrizione', e.target.value)} placeholder={t.pDescrPh} className={campo + bordo('descrizione')} />
            <p className="font-sans text-[14px] text-meta mt-1.5">{t.pDescrNota}</p></div>
          <div><span className={eti}>{t.lingueRichieste}</span>
            <div className="flex flex-wrap gap-2">{['it', 'de', 'fr', 'en'].map(l => (
              <button key={l} type="button" onClick={() => set('lingue', v.lingue.includes(l) ? v.lingue.filter(x => x !== l) : [...v.lingue, l])} className={opz(v.lingue.includes(l))}>{t.lingue[l]}</button>
            ))}</div></div>
          <div><span className={eti}>{t.pStip} <span className="font-normal text-meta">({t.facoltativo})</span></span>
            <div className="grid grid-cols-[1fr_1fr_110px] gap-2">
              <input value={v.stip_min} onChange={e => set('stip_min', e.target.value.replace(/[^\d.']/g, ''))} inputMode="numeric" placeholder="4200" className={campo} aria-label="CHF min" />
              <input value={v.stip_max} onChange={e => set('stip_max', e.target.value.replace(/[^\d.']/g, ''))} inputMode="numeric" placeholder="4800" className={campo} aria-label="CHF max" />
              <select value={v.stip_unita} onChange={e => set('stip_unita', e.target.value)} className={campo} aria-label={t.stipendio}>
                <option value="mese">{t.perMese}</option><option value="ora">{t.perOra}</option><option value="anno">{t.perAnno}</option>
              </select>
            </div>
            <p className="font-sans text-[14px] text-meta mt-1.5">{t.pStipNota}</p></div>
        </div>
      )}

      {passo === 3 && (
        <div className="space-y-5">
          <div><span className={eti}>{t.pCome}</span>
            <div className="grid gap-2">{(['tuttoitalia', 'email', 'link', 'telefono'] as const).map(m => (
              <button key={m} type="button" onClick={() => set('modo', m)} className={opz(v.modo === m)}>{t.pModi[m]}</button>
            ))}</div>
            <div className="mt-2">
              {v.modo === 'tuttoitalia' && (modifica || loggato) && <input type="email" value={v.email_cv} onChange={e => set('email_cv', e.target.value)} placeholder={t.pEmailCv} inputMode="email" className={campo + bordo('email_cv')} />}
              {v.modo === 'email' && <input type="email" value={v.email_cand} onChange={e => set('email_cand', e.target.value)} placeholder={t.pEmailCand} inputMode="email" className={campo + bordo('email_candidatura')} />}
              {v.modo === 'link' && <input type="url" value={v.link} onChange={e => set('link', e.target.value)} placeholder="https://" inputMode="url" className={campo + bordo('link')} />}
              {v.modo === 'telefono' && <div className="space-y-2">
                <input type="tel" value={v.tel_cand} onChange={e => set('tel_cand', e.target.value)} placeholder={t.pTel} inputMode="tel" className={campo + bordo('telefono_candidatura')} />
                <label className="flex items-center gap-2 font-sans text-[15px] text-ink"><input type="checkbox" checked={v.whatsapp} onChange={e => set('whatsapp', e.target.checked)} className="w-5 h-5 accent-[rgb(var(--primary))]" />{t.pWa}</label>
              </div>}
            </div></div>

          <div><label className={eti} htmlFor="p-az">{t.pAzienda}</label>
            <input id="p-az" value={v.azienda} onChange={e => set('azienda', e.target.value)} className={campo + bordo('azienda')} autoComplete="organization" /></div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className={eti} htmlFor="p-sito">{t.pSito} <span className="font-normal text-meta">({t.facoltativo})</span></label>
              <input id="p-sito" value={v.azienda_sito} onChange={e => set('azienda_sito', e.target.value)} inputMode="url" placeholder="www." className={campo} /></div>
            {!modifica && <div><span className={eti}>{t.pLogo} <span className="font-normal text-meta">({t.facoltativo})</span></span>
              <label className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-page px-3 py-2 cursor-pointer min-h-[50px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {logoFile ? <img src={logoFile} alt="" className="w-9 h-9 rounded-lg object-contain bg-white" />
                  : logoUrlOk ? <img src={logoUrl.trim()} alt="" className="w-9 h-9 rounded-lg object-contain bg-white" />
                  : <span className="w-9 h-9 rounded-lg bg-line" />}
                <span className="font-sans text-[14px] text-meta">{t.pLogoSub}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={async e => { const f = e.target.files?.[0]; if (f) setLogoFile(await fileInDataUrl(f, 400)) }} />
              </label>
              {!logoFile && (
                <>
                  <input value={logoUrl} inputMode="url" placeholder={t.pLogoUrl} aria-label={t.pLogoUrl} className={`${campo + bordo('logo_url')} mt-2`}
                    onChange={e => {
                      const u = e.target.value; setLogoUrl(u); setLogoUrlOk(false); setErr(x => (x?.campo === 'logo_url' ? null : x))
                      // anteprima: si vede solo se il link porta davvero a un'immagine
                      if (/^https?:\/\/\S+\.\S+/i.test(u.trim())) { const img = new Image(); img.onload = () => setLogoUrlOk(true); img.src = u.trim() }
                    }} />
                </>
              )}
              {logoFile && <button type="button" onClick={() => setLogoFile(null)} className="font-sans text-[13px] text-meta hover:text-primary mt-1">{t.pLogoTogli}</button>}
            </div>}
          </div>

          {!modifica && !loggato && (
            <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
              <div><label className={eti} htmlFor="p-email">{t.pTuaEmail}</label>
                <input id="p-email" type="email" value={v.email_azienda} onChange={e => set('email_azienda', e.target.value)} inputMode="email" autoComplete="email" className={campo + bordo('email_azienda')} />
                <p className="font-sans text-[14px] text-meta mt-1.5">{t.pTuaEmailSub}</p></div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><label className={eti} htmlFor="p-ref">{t.pReferente}</label>
                  <input id="p-ref" value={v.referente} onChange={e => set('referente', e.target.value)} autoComplete="name" className={campo} /></div>
                <div><label className={eti} htmlFor="p-tel">{t.pTelAz} <span className="font-normal text-meta">({t.facoltativo})</span></label>
                  <input id="p-tel" type="tel" value={v.telefono} onChange={e => set('telefono', e.target.value)} inputMode="tel" autoComplete="tel" className={campo} /></div>
              </div>
            </div>
          )}
        </div>
      )}

      {err && <p role="alert" className="mt-4 rounded-xl bg-primary/10 px-4 py-3 font-sans text-[15px] text-ink">{err.msg}</p>}

      <div className="sticky bottom-0 -mx-4 px-4 sm:mx-0 sm:px-0 mt-6 py-3 bg-page/95 backdrop-blur border-t border-line flex gap-2" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        {(passo > 1 || !modifica) && (
          <button type="button" onClick={() => (passo > 1 ? vai(passo - 1) : setModo(''))} className="rounded-full border border-line font-cooper font-semibold text-[16px] px-5 py-3.5">{t.indietro}</button>
        )}
        {passo < 3
          ? <button type="button" onClick={avanti} className="flex-1 rounded-full bg-primary text-white font-cooper font-bold text-[16px] px-5 py-3.5">{t.avanti}</button>
          : <button type="submit" disabled={stato === 'invio'} className="flex-1 rounded-full bg-primary text-white font-cooper font-bold text-[16px] px-5 py-3.5 disabled:opacity-60">{stato === 'invio' ? t.pInvio : modifica ? t.aSalva : t.pPubblica}</button>}
      </div>
    </form>
  )
}

function Mandaci({ lang, onIndietro }: { lang: Lang; onIndietro: () => void }) {
  const t = TL[lang]
  const [v, setV] = useState({ azienda: '', nome: '', email: '', telefono: '', testo: '' })
  const [file, setFile] = useState<File | null>(null)
  const [stato, setStato] = useState<'' | 'invio' | 'ok'>('')
  const [err, setErr] = useState('')
  const hp = useRef<HTMLInputElement>(null)
  async function invia(e: React.FormEvent) {
    e.preventDefault()
    if (stato === 'invio') return
    setStato('invio'); setErr('')
    const dati = file ? await fileInDataUrl(file, 2000).catch(() => null) : null
    const r = await apiLavoro('', { method: 'POST', body: JSON.stringify({ azione: 'segnala', ...v, file: dati, file_nome: file?.name || null, lang, hp: hp.current?.value || '' }) }).catch(() => null)
    if (!r?.ok) { setErr(r?.dati?.error || t.errGen); setStato(''); return }
    setStato('ok')
  }
  if (stato === 'ok') {
    return (
      <div className="rounded-2xl border border-line bg-card px-5 py-10 text-center max-w-[560px]">
        <div className="mx-auto w-14 h-14 rounded-full bg-green-600 text-white flex items-center justify-center text-[28px]">✓</div>
        <p className="font-cooper font-bold text-ink text-[24px] mt-4">{t.mOk}</p>
        <p className="font-sans text-corpo text-[16px] mt-2">{t.mOkSub}</p>
      </div>
    )
  }
  return (
    <form onSubmit={invia} className="max-w-[640px] space-y-4">
      <input ref={hp} name="sito_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div><p className="font-cooper font-bold text-ink text-[22px]">{t.mTitolo}</p><p className="font-sans text-corpo text-[15px] mt-1">{t.mSub}</p></div>
      <div><label className={eti} htmlFor="m-testo">{t.mTesto}</label>
        <textarea id="m-testo" rows={8} value={v.testo} onChange={e => setV({ ...v, testo: e.target.value })} placeholder={t.mTestoPh} className={campo} /></div>
      <label className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-page px-3.5 py-3 cursor-pointer">
        <span className="font-sans text-[15px] text-ink flex-1 truncate">{file ? file.name : t.mFile}</span>
        <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="sr-only" onChange={e => setFile(e.target.files?.[0] || null)} />
      </label>
      <div className="grid sm:grid-cols-2 gap-3">
        <div><label className={eti} htmlFor="m-az">{t.pAzienda}</label><input id="m-az" required value={v.azienda} onChange={e => setV({ ...v, azienda: e.target.value })} className={campo} autoComplete="organization" /></div>
        <div><label className={eti} htmlFor="m-nome">{t.pReferente}</label><input id="m-nome" value={v.nome} onChange={e => setV({ ...v, nome: e.target.value })} className={campo} autoComplete="name" /></div>
        <div><label className={eti} htmlFor="m-email">{t.pTuaEmail}</label><input id="m-email" type="email" required value={v.email} onChange={e => setV({ ...v, email: e.target.value })} className={campo} inputMode="email" autoComplete="email" /></div>
        <div><label className={eti} htmlFor="m-tel">{t.pTelAz} <span className="font-normal text-meta">({t.facoltativo})</span></label><input id="m-tel" type="tel" value={v.telefono} onChange={e => setV({ ...v, telefono: e.target.value })} className={campo} inputMode="tel" autoComplete="tel" /></div>
      </div>
      {err && <p role="alert" className="rounded-xl bg-primary/10 px-4 py-3 font-sans text-[15px] text-ink">{err}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onIndietro} className="rounded-full border border-line font-cooper font-semibold text-[16px] px-5 py-3.5">{t.indietro}</button>
        <button type="submit" disabled={stato === 'invio'} className="flex-1 rounded-full bg-primary text-white font-cooper font-bold text-[16px] px-5 py-3.5 disabled:opacity-60">{stato === 'invio' ? t.pInvio : t.mInvia}</button>
      </div>
    </form>
  )
}
