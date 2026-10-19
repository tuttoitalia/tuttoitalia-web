'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { leggiMembro, salvaMembro } from '@/lib/membro'
import { TL, PREF, apiLavoro, fmtLuogo, fmtData } from '@/lib/lavoro'
import Pubblica, { type OffertaMia } from './Pubblica'
import { Logo } from './Bacheca'
import { useTurnstile } from '@/lib/useTurnstile'

type Mia = OffertaMia & { stato: string; nota_moderazione: string | null; visite: number; candidature: number; created_at: string }
type Candidatura = { id: string; nome: string; email: string; telefono: string | null; messaggio: string | null; cv_nome: string | null; cv_url: string | null; creato: string }

const campo = 'w-full rounded-xl border border-line bg-page px-3.5 py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
const btn = 'rounded-full border border-line font-cooper font-semibold text-[14px] px-4 py-2.5 hover:border-ink/40 disabled:opacity-50'

/** Area aziende: accesso col link via email (token nell'URL ?t=), poi offerte e candidature. */
export default function Aziende({ lang }: { lang: Lang }) {
  const t = TL[lang]
  const [token, setToken] = useState<string | null>(null)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    const u = new URL(window.location.href)
    const tk = u.searchParams.get('t')
    if (tk) {
      // Link dall'email: entra e toglie il token dalla barra degli indirizzi.
      salvaMembro({ token: tk, nome: '' })
      u.searchParams.delete('t'); window.history.replaceState(null, '', u.toString())
    }
    setToken(leggiMembro()?.token || null)
    setPronto(true)
  }, [])

  if (!pronto) return <div className="py-16 text-center font-sans text-meta">{t.caricamento}</div>
  if (!token) return <Accesso lang={lang} />
  return <Pannello lang={lang} token={token} onEsci={() => { salvaMembro(null); setToken(null) }} />
}

function Accesso({ lang }: { lang: Lang }) {
  const t = TL[lang]
  const [email, setEmail] = useState('')
  const [stato, setStato] = useState<'' | 'invio' | 'ok'>('')
  const [err, setErr] = useState('')
  const hp = useRef<HTMLInputElement>(null)
  const ts = useTurnstile(lang)   // verifica anti-bot: il link di accesso parte verso l'email scritta
  async function invia(e: React.FormEvent) {
    e.preventDefault()
    if (stato === 'invio') return
    setStato('invio'); setErr('')
    const r = await apiLavoro('/aziende', { method: 'POST', body: JSON.stringify({ azione: 'accesso', email, lang, hp: hp.current?.value || '', captcha: ts.token }) }).catch(() => null)
    if (!r?.ok) { setErr(r?.dati?.error || t.errGen); setStato(''); ts.reset(); return }
    setStato('ok')
  }
  return (
    <div className="max-w-[520px]">
      {stato === 'ok' ? (
        <div className="rounded-2xl border border-line bg-card px-5 py-8 text-center">
          <p className="font-cooper font-bold text-ink text-[22px]">{t.aOk}</p>
          <p className="font-sans text-corpo text-[16px] mt-2">{t.aOkSub}</p>
        </div>
      ) : (
        <form onSubmit={invia} className="rounded-2xl border border-line bg-card p-5 space-y-3">
          <input ref={hp} name="sito_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <label className="block font-sans text-[15px] font-semibold text-ink" htmlFor="a-email">{t.aEmail}</label>
          <input id="a-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} inputMode="email" autoComplete="email" className={campo} />
          <div ref={ts.ref} className="min-h-[65px]" />
          {err && <p role="alert" className="font-sans text-[15px] text-primary">{err}</p>}
          <button type="submit" disabled={stato === 'invio' || !ts.token} className="w-full rounded-full bg-primary text-white font-cooper font-bold text-[16px] px-5 py-3.5 disabled:opacity-60">{t.aBtn}</button>
        </form>
      )}
      <p className="font-sans text-[15px] text-corpo mt-5">
        <a href={`${PREF[lang]}/lavoro/pubblica`} className="text-primary font-semibold underline underline-offset-2">{t.pubblicaGratis}</a>
      </p>
    </div>
  )
}

function Pannello({ lang, token, onEsci }: { lang: Lang; token: string; onEsci: () => void }) {
  const t = TL[lang]
  const [dati, setDati] = useState<{ profilo: { nome: string; email: string; verificata: boolean }; offerte: Mia[] } | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [aperta, setAperta] = useState<string | null>(null)
  const [modifica, setModifica] = useState<Mia | null>(null)
  const [err, setErr] = useState('')

  const leggi = useCallback(async () => {
    const r = await apiLavoro('/aziende', { token }).catch(() => null)
    if (r?.status === 401) { onEsci(); return }
    if (r?.ok) setDati(r.dati); else setErr(t.errGen)
  }, [token, onEsci, t])
  useEffect(() => { leggi() }, [leggi])

  async function azione(id: string, az: 'rinnova' | 'chiudi' | 'riapri') {
    if (az === 'chiudi' && !confirm(t.aChiudiConf)) return
    setBusy(id + az)
    const r = await apiLavoro('/aziende', { method: 'PATCH', token, body: JSON.stringify({ id, azione: az }) }).catch(() => null)
    setBusy(null)
    if (!r?.ok) { alert(r?.dati?.error || t.errGen); return }
    leggi()
  }

  if (modifica) {
    return (
      <div>
        <button type="button" onClick={() => setModifica(null)} className="font-sans text-[15px] text-primary py-2 mb-2">‹ {t.aAnnulla}</button>
        <Pubblica lang={lang} modifica={modifica} onFatto={() => { setModifica(null); leggi() }} />
      </div>
    )
  }
  if (!dati) return <div className="py-16 text-center font-sans text-meta">{err || t.caricamento}</div>

  return (
    <div className="max-w-[820px]">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="min-w-0 flex-1">
          <p className="font-cooper font-bold text-ink text-[19px] truncate">{dati.profilo.nome || dati.profilo.email}</p>
          <p className="font-sans text-[14px] text-meta truncate">{dati.profilo.email}</p>
        </div>
        <a href={`${PREF[lang]}/lavoro/pubblica`} className="rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-5 py-3">+ {t.aNuova}</a>
        <button type="button" onClick={onEsci} className={btn}>{t.aEsci}</button>
      </div>
      {dati.profilo.verificata && <p className="mb-4 rounded-xl bg-green-50 dark:bg-green-900/20 px-4 py-3 font-sans text-[15px] text-green-800 dark:text-green-300">✓ {t.aVerificata}</p>}

      {dati.offerte.length === 0 && <div className="rounded-2xl border border-line bg-card px-5 py-8 text-center font-sans text-corpo">{t.aNessuna}</div>}
      <ul className="space-y-3">
        {dati.offerte.map(o => (
          <li key={o.id} className="rounded-2xl border border-line bg-card p-4">
            <div className="flex gap-3">
              <Logo o={o} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 font-sans text-[12px] font-bold ${o.stato === 'pubblicato' ? 'bg-green-600 text-white' : o.stato === 'in_attesa' ? 'bg-amber-400 text-black' : 'bg-line text-ink'}`}>{t.aStati[o.stato] || o.stato}</span>
                  {o.stato === 'pubblicato' && o.scade_at && <span className="font-sans text-[13px] text-meta">{t.aScadeIl} {fmtData(o.scade_at, lang)}</span>}
                </div>
                <p className="font-cooper font-bold text-ink text-[17px] leading-tight mt-1">{o.titolo}</p>
                <p className="font-sans text-[14px] text-meta">{fmtLuogo(o)} · {t.aVisite(o.visite)}</p>
                {o.nota_moderazione && <p className="font-sans text-[14px] text-primary mt-1">{t.aNota}: {o.nota_moderazione}</p>}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {o.candidatura_privata?.modo === 'tuttoitalia' && (
                <button type="button" onClick={() => setAperta(aperta === o.id ? null : o.id)} className={`${btn} ${o.candidature ? 'border-primary text-primary' : ''}`}>{t.aCand(o.candidature)}</button>
              )}
              {o.stato === 'pubblicato' && <a href={`${PREF[lang]}/lavoro/offerta?id=${o.id}`} className={btn}>{t.aVedi}</a>}
              <button type="button" onClick={() => setModifica(o)} className={btn}>{t.aModifica}</button>
              {o.stato === 'pubblicato' && <button type="button" disabled={!!busy} onClick={() => azione(o.id, 'rinnova')} className={btn}>{t.aRinnova}</button>}
              {o.stato === 'pubblicato' && <button type="button" disabled={!!busy} onClick={() => azione(o.id, 'chiudi')} className={btn}>{t.aChiudi}</button>}
              {o.stato === 'scaduto' && <button type="button" disabled={!!busy} onClick={() => azione(o.id, 'riapri')} className={btn}>{t.aRiapri}</button>}
            </div>
            {aperta === o.id && <Candidature lang={lang} token={token} offerta={o.id} onCambio={leggi} />}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Candidature({ lang, token, offerta, onCambio }: { lang: Lang; token: string; offerta: string; onCambio: () => void }) {
  const t = TL[lang]
  const [lista, setLista] = useState<Candidatura[] | null>(null)
  const leggi = useCallback(async () => {
    const r = await apiLavoro(`/candidatura?offerta=${offerta}`, { token }).catch(() => null)
    setLista(r?.ok ? r.dati.candidature : [])
  }, [token, offerta])
  useEffect(() => { leggi() }, [leggi])
  async function elimina(id: string) {
    if (!confirm(t.aEliminaConf)) return
    await apiLavoro(`/candidatura?offerta=${offerta}&id=${id}`, { method: 'DELETE', token }).catch(() => null)
    leggi(); onCambio()
  }
  if (!lista) return <p className="font-sans text-[14px] text-meta mt-3">{t.caricamento}</p>
  return (
    <div className="mt-3 border-t border-line pt-3">
      <p className="font-cooper font-semibold text-ink text-[16px] mb-2">{t.aCandTitolo}</p>
      {lista.length === 0 && <p className="font-sans text-[15px] text-meta">{t.aNessunaCand}</p>}
      <ul className="space-y-2">
        {lista.map(c => (
          <li key={c.id} className="rounded-xl bg-page border border-line p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-sans text-[16px] font-semibold text-ink">{c.nome}</span>
              <span className="font-sans text-[13px] text-meta">{fmtData(c.creato, lang)}</span>
            </div>
            <p className="font-sans text-[15px] mt-0.5 break-all">
              <a href={`mailto:${c.email}`} className="text-primary">{c.email}</a>{c.telefono && <> · <a href={`tel:${c.telefono.replace(/\s/g, '')}`} className="text-primary">{c.telefono}</a></>}
            </p>
            {c.messaggio && <p className="font-sans text-[15px] text-corpo whitespace-pre-line mt-1.5">{c.messaggio}</p>}
            <div className="flex flex-wrap gap-2 mt-2">
              {c.cv_url && <a href={c.cv_url} className="rounded-full bg-primary text-white font-cooper font-semibold text-[14px] px-4 py-2">{t.aScaricaCv}</a>}
              <button type="button" onClick={() => elimina(c.id)} className="rounded-full border border-line font-cooper font-semibold text-[14px] px-4 py-2">{t.aElimina}</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
