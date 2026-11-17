'use client'

import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { fileInDataUrl } from '@/lib/lavoro'
import { useTurnstile } from '@/lib/useTurnstile'
import { AMBITI, TESTI_SPONTANEA } from './testi-spontanea'

// Candidatura spontanea (17.11.2026): il ramo «In redazione e in agenzia» di Lavora con noi.
// Senza account, stessa forma della candidatura a passi dello staff (CandidaturaPassi.tsx):
// una domanda per schermata, Indietro stretto a sinistra, Continua largo, riepilogo prima di inviare.
// Arriva in my.tuttoitalia.ch/admin/candidature (POST /api/pubblico/candidatura), che manda
// subito la ricevuta per email. Ambito verso l'API sempre in italiano.
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
type Passo = 'ambito' | 'contatti' | 'te' | 'riepilogo' | 'fatto'
const PASSI: Passo[] = ['ambito', 'contatti', 'te', 'riepilogo', 'fatto']

export default function CandidaturaSpontanea({ lang, onChiudi }: { lang: Lang; onChiudi: () => void }) {
  const t = TESTI_SPONTANEA[lang]
  const [v, setV] = useState({ ambito: '', nome: '', email: '', telefono: '', citta: '', testo: '', link: '' })
  const set = (k: keyof typeof v, x: string) => setV(p => ({ ...p, [k]: x }))
  const [cv, setCv] = useState<File | null>(null)
  const [i, setI] = useState(0)
  const [invio, setInvio] = useState(false)
  const [err, setErr] = useState('')
  const corpo = useRef<HTMLDivElement>(null)
  const hp = useRef<HTMLInputElement>(null)
  const aperto = useRef(Date.now())
  const passo = PASSI[i]
  const ts = useTurnstile(lang, passo === 'riepilogo')   // verifica anti-bot: parte una ricevuta verso l'email scritta

  useEffect(() => {
    const prima = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !invio) onChiudi() }
    window.addEventListener('keydown', esc)
    return () => { document.body.style.overflow = prima; window.removeEventListener('keydown', esc) }
  }, [onChiudi, invio])
  useEffect(() => { corpo.current?.scrollTo({ top: 0 }) }, [i])

  const puoContinuare =
    passo === 'ambito' ? !!v.ambito
    : passo === 'contatti' ? v.nome.trim().length >= 2 && EMAIL_RE.test(v.email.trim())
    : passo === 'te' ? v.testo.trim().length >= 20
    : true

  async function avanti() {
    setErr('')
    if (passo === 'fatto') return onChiudi()
    if (passo !== 'riepilogo') { setI(x => x + 1); return }
    setInvio(true)
    try {
      if (cv && cv.size > 12_000_000) throw new Error(t.cvTroppo)
      const cvData = cv ? await fileInDataUrl(cv, 2000) : null
      if (cvData && cvData.length > 4_300_000) throw new Error(t.cvTroppo)
      const r = await fetch(`${ADMIN}/api/pubblico/candidatura`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...v, email: v.email.trim(), cv: cvData, cv_nome: cv?.name || null, lang, hp: hp.current?.value || '', ms: Date.now() - aperto.current, captcha: ts.token }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) { ts.reset(); throw new Error(j.error || t.errore) }
      setI(PASSI.indexOf('fatto'))
    } catch (e) { setErr((e as Error).message || t.errore) } finally { setInvio(false) }
  }
  const vaiA = (x: Passo) => { setErr(''); setI(PASSI.indexOf(x)) }

  const etichetta = 'block text-[12px] font-bold uppercase tracking-[.08em] text-meta mb-1.5'
  const campo = 'w-full h-[52px] border-[1.5px] border-line rounded-[14px] px-4 bg-card text-ink text-[16px] focus:outline-none focus:border-ink'
  const chip = (on: boolean) => `rounded-full border-[1.5px] px-4 h-[42px] text-[15px] font-semibold ${on ? 'bg-ink text-card border-ink' : 'border-line text-ink hover:border-ink/50'}`
  const titolo = 'font-sans font-extrabold text-ink text-[26px] leading-[1.12] tracking-[-.025em]'
  const occhiello = 'text-[12px] font-bold uppercase tracking-[.1em] text-primary'
  const opz = <span className="normal-case tracking-normal font-normal">({t.facoltativo})</span>

  return (
    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-black/55" onClick={e => { if (e.target === e.currentTarget && !invio) onChiudi() }}>
      <div role="dialog" aria-modal="true" aria-label={t.agenziaTit}
        className="bg-card w-full sm:max-w-[480px] h-[100dvh] sm:h-[min(760px,92vh)] sm:rounded-[24px] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 pt-4 pb-0 shrink-0" style={{ paddingTop: 'max(16px, env(safe-area-inset-top))' }}>
          <div className="flex items-center gap-3">
            <span className="font-sans font-extrabold text-[15px] tracking-[-.02em] text-ink">tutto<span className="text-primary">Italia</span> {t.marchio}</span>
            <button type="button" onClick={onChiudi} disabled={invio} className="ml-auto text-[14px] text-corpo underline">{t.chiudi}</button>
          </div>
          <div className="h-1 rounded-full bg-line mt-3 overflow-hidden" aria-hidden>
            <div className="h-full rounded-full bg-ink transition-[width] duration-300" style={{ width: `${Math.round((i + 1) / PASSI.length * 100)}%` }} />
          </div>
        </div>

        <div ref={corpo} className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-4">
          <input ref={hp} name="sito_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

          {passo === 'ambito' && <>
            <span className={occhiello}>{t.passo(1, 3)}</span>
            <h2 className={titolo}>{t.qAmbito}</h2>
            <div className="flex flex-wrap gap-2">
              {AMBITI.map(a => <button key={a} type="button" aria-pressed={v.ambito === a} className={chip(v.ambito === a)} onClick={() => set('ambito', a)}>{t.ambiti[a]}</button>)}
            </div>
          </>}

          {passo === 'contatti' && <>
            <span className={occhiello}>{t.passo(2, 3)}</span>
            <h2 className={titolo}>{t.qContatti}</h2>
            <label><span className={etichetta}>{t.nome}</span><input autoComplete="name" value={v.nome} onChange={e => set('nome', e.target.value)} className={campo} /></label>
            <label><span className={etichetta}>{t.email}</span><input type="email" inputMode="email" autoComplete="email" value={v.email} onChange={e => set('email', e.target.value)} className={campo} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label><span className={etichetta}>{t.telefono} {opz}</span><input type="tel" inputMode="tel" autoComplete="tel" value={v.telefono} onChange={e => set('telefono', e.target.value)} className={campo} /></label>
              <label><span className={etichetta}>{t.dove} {opz}</span><input autoComplete="address-level2" value={v.citta} onChange={e => set('citta', e.target.value)} placeholder={t.dovePh} className={campo} /></label>
            </div>
          </>}

          {passo === 'te' && <>
            <span className={occhiello}>{t.passo(3, 3)}</span>
            <h2 className={titolo}>{t.qTe}</h2>
            <label><span className={etichetta}>{t.testo}</span><textarea rows={5} maxLength={3000} value={v.testo} onChange={e => set('testo', e.target.value)} placeholder={t.testoPh} className={`${campo} h-auto py-3`} /></label>
            <label><span className={etichetta}>{t.link} {opz}</span><input inputMode="url" value={v.link} onChange={e => set('link', e.target.value)} placeholder="https://" className={campo} /></label>
            <label className="flex items-center gap-3 rounded-[14px] border-[1.5px] border-dashed border-line px-4 py-3 cursor-pointer hover:border-ink/50">
              <span className="w-10 h-10 shrink-0 rounded-[10px] bg-primary/10 text-primary flex items-center justify-center" aria-hidden>
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M12 18v-6M9 15l3-3 3 3" /></svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-ink truncate">{cv ? cv.name : t.cv}</span>
                <span className="block text-[13px] text-corpo">{cv ? t.cvCambia : t.cvSotto}</span>
              </span>
              <input type="file" className="sr-only" accept=".pdf,.doc,.docx,image/jpeg,image/png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={e => setCv(e.target.files?.[0] || null)} />
            </label>
          </>}

          {passo === 'riepilogo' && <>
            <span className={occhiello}>{t.controlla}</span>
            <h2 className={titolo}>{t.tutto}</h2>
            <dl className="rounded-[16px] border border-line divide-y divide-line text-[15px]">
              {([
                [t.rAmbito, v.ambito ? t.ambiti[v.ambito as (typeof AMBITI)[number]] : '', 'ambito'],
                [t.rNome, v.nome.trim(), 'contatti'],
                [t.rEmail, v.email.trim(), 'contatti'],
                ...(v.citta.trim() ? [[t.rDove, v.citta.trim(), 'contatti'] as [string, string, Passo]] : []),
                ...(v.link.trim() ? [[t.rLink, v.link.trim(), 'te'] as [string, string, Passo]] : []),
                [t.rCv, cv ? cv.name : t.cvNo, 'te'],
              ] as [string, string, Passo][]).map(([k, x, dest], n) => (
                <div key={n} className="flex items-start gap-3 px-4 py-3">
                  <dt className="text-corpo w-[84px] shrink-0">{k}</dt>
                  <dd className="flex-1 min-w-0 text-ink font-semibold break-words">{x}</dd>
                  <button type="button" onClick={() => vaiA(dest)} className="text-[13px] underline text-corpo shrink-0">{t.modifica}</button>
                </div>
              ))}
            </dl>
            <div ref={ts.ref} />
            {err && <p className="text-primary text-[14px]" role="alert">{err}</p>}
          </>}

          {passo === 'fatto' && (
            <div className="flex-1 grid place-items-center text-center gap-3 py-8">
              <span className="w-[72px] h-[72px] rounded-full bg-[#e5f2ea] dark:bg-[#163024] grid place-items-center" aria-hidden>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-[#0b6e3c] dark:text-[#5cc98f]"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </span>
              <h2 className={titolo}>{t.inviata}</h2>
              <p className="text-corpo text-[15px] max-w-[34ch]">{t.inviataTesto(v.email.trim())}</p>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-line px-5 pt-3.5 flex gap-2.5 bg-card" style={{ paddingBottom: 'max(18px, env(safe-area-inset-bottom))' }}>
          {i > 0 && passo !== 'fatto' && (
            <button type="button" onClick={() => { setErr(''); setI(x => Math.max(0, x - 1)) }} disabled={invio}
              className="h-[52px] px-4 rounded-[14px] border-[1.5px] border-line text-ink font-semibold text-[14.5px] shrink-0 hover:border-ink/50">{t.indietro}</button>
          )}
          <button type="button" onClick={avanti} disabled={!puoContinuare || invio}
            className="flex-1 h-[52px] rounded-[14px] bg-primary text-white font-bold text-[15.5px] disabled:opacity-40 hover:brightness-95">
            {passo === 'riepilogo' ? (invio ? t.invio : t.invia) : passo === 'fatto' ? t.fine : t.continua}
          </button>
        </div>
      </div>
    </div>
  )
}
