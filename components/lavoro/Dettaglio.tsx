'use client'

import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import {
  TL, PREF, apiLavoro, fmtStipendio, fmtPerc, fmtLuogo, fmtData, fmtQuando, blocchiDescrizione, fileInDataUrl,
  leggiSalvate, scriviSalvate, type Offerta,
} from '@/lib/lavoro'
import { Logo } from './Bacheca'
import { useTurnstile } from '@/lib/useTurnstile'

const LS_CANDIDATO = 'lavoro-candidato'

/**
 * Dettaglio di un'offerta. `iniziale` arriva dal build (pagina statica) oppure è null
 * (pagina /lavoro/offerta?id=…): in entrambi i casi si ricarica dall'API per sapere se
 * l'offerta è ancora aperta.
 */
export default function Dettaglio({ lang, iniziale }: { lang: Lang; iniziale: Offerta | null }) {
  const t = TL[lang]
  const [o, setO] = useState<Offerta | null>(iniziale)
  const [chiusa, setChiusa] = useState(false)
  const [nonTrovata, setNonTrovata] = useState(false)
  const [salvata, setSalvata] = useState(false)
  const [foglio, setFoglio] = useState(false)
  const [copiato, setCopiato] = useState(false)

  useEffect(() => {
    const id = iniziale?.id || new URLSearchParams(window.location.search).get('id')
    if (!id) { setNonTrovata(true); return }
    setSalvata(leggiSalvate().includes(id))
    apiLavoro(`?id=${encodeURIComponent(id)}`).then(r => {
      if (r.ok && r.dati.offerta) setO(r.dati.offerta)
      else if (r.status === 410) setChiusa(true)
      else if (!iniziale) setNonTrovata(true)
    }).catch(() => {})
    if (new URLSearchParams(window.location.search).get('candidati') === '1') setFoglio(true)
  }, [iniziale])

  if (chiusa || nonTrovata) {
    return (
      <div className="container-tt py-12 max-w-[640px]">
        <h1 className="font-cooper font-bold text-ink text-[26px] leading-tight">{t.chiusa}</h1>
        <p className="font-sans text-corpo text-[16px] mt-2">{t.chiusaSub}</p>
        <a href={`${PREF[lang]}/lavoro`} className="inline-flex mt-5 rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-5 py-3">{t.altreOfferte}</a>
      </div>
    )
  }
  if (!o) return <div className="container-tt py-16 text-center font-sans text-meta">{t.caricamento}</div>

  const c = o.candidatura
  const fatti: [string, string][] = ([
    [t.luogo, fmtLuogo(o)],
    [t.occupazione, fmtPerc(o) || ''],
    [t.contratto, o.contratto ? t.contratti[o.contratto] : ''],
    [t.stipendio, fmtStipendio(o, lang) || ''],
    [t.inizio, o.inizio === 'subito' ? t.daSubito : o.inizio ? `${t.dal} ${fmtData(o.inizio, lang)}` : ''],
    [t.lingueRichieste, (o.lingue || []).map(l => t.lingue[l]).join(', ')],
  ] as [string, string][]).filter(([, v]) => v)

  function salva() {
    const s = leggiSalvate()
    const nuove = s.includes(o!.id) ? s.filter(x => x !== o!.id) : [o!.id, ...s]
    scriviSalvate(nuove); setSalvata(nuove.includes(o!.id))
  }
  async function condividi() {
    const url = window.location.href.split('?')[0] + (window.location.search.includes('id=') ? `?id=${o!.id}` : '')
    const testo = `${o!.titolo} · ${o!.azienda}`
    try {
      if (navigator.share) { await navigator.share({ title: testo, text: testo, url }); return }
    } catch { return }
    try { await navigator.clipboard.writeText(url); setCopiato(true); setTimeout(() => setCopiato(false), 2000) } catch { /* */ }
  }

  // Azione principale secondo come si candida: modulo, link, email o telefono.
  const tel = (c.telefono || '').replace(/[^\d+]/g, '')
  const wa = tel ? `https://wa.me/${tel.replace(/^\+/, '').replace(/^00/, '').replace(/^0/, '41')}?text=${encodeURIComponent(`${o.titolo} (tuttoItalia.ch)`)}` : ''
  const primario = c.modo === 'tuttoitalia'
    ? <button type="button" onClick={() => setFoglio(true)} className="flex-1 rounded-full bg-primary text-white font-cooper font-bold text-[16px] px-5 py-3.5">{t.candidati}</button>
    : c.modo === 'link' && c.link
      ? <a href={c.link} target="_blank" rel="noopener noreferrer" className="flex-1 text-center rounded-full bg-primary text-white font-cooper font-bold text-[16px] px-5 py-3.5">{t.candidati}</a>
      : c.modo === 'email' && c.email
        ? <a href={`mailto:${c.email}?subject=${encodeURIComponent(`${t.candidati}: ${o.titolo}`)}`} className="flex-1 text-center rounded-full bg-primary text-white font-cooper font-bold text-[16px] px-5 py-3.5">{t.candidati}</a>
        : tel
          ? <a href={`tel:${tel}`} className="flex-1 text-center rounded-full bg-primary text-white font-cooper font-bold text-[16px] px-5 py-3.5">{t.chiama}</a>
          : null

  return (
    <>
      <article className="container-tt pt-4 pb-32 lg:pb-16">
        <a href={`${PREF[lang]}/lavoro`} className="inline-flex items-center gap-1 font-sans text-[15px] text-primary py-2">‹ {t.torna}</a>
        <div className="lg:grid lg:grid-cols-[1fr_340px] lg:gap-10 mt-2">
          <div className="min-w-0">
            <div className="flex gap-4 items-start">
              <Logo o={o} grande />
              <div className="min-w-0">
                <h1 className="font-cooper font-bold text-ink text-[26px] leading-[31px] sm:text-[34px] sm:leading-[40px]">{o.titolo}</h1>
                <p className="font-sans text-[17px] text-corpo mt-1">
                  {o.azienda_sito ? <a href={o.azienda_sito} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{o.azienda}</a> : o.azienda}
                  {o.verificata && <span className="text-green-700 text-[14px] whitespace-nowrap"> ✓ {t.verificata}</span>}
                </p>
                <p className="font-sans text-[14px] text-meta mt-1">{t.pubblicata} {fmtQuando(o.pubblicato_at, lang)}</p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 mt-5">
              {fatti.map(([k, v]) => (
                <div key={k} className="rounded-xl border border-line bg-card px-3.5 py-2.5">
                  <dt className="font-sans text-[12px] uppercase tracking-wide text-meta">{k}</dt>
                  <dd className="font-sans text-[15px] font-semibold text-ink mt-0.5">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 font-sans text-[17px] leading-[28px] text-corpo space-y-4">
              {blocchiDescrizione(o.descrizione || '').map((b, i) => b.t === 'p'
                ? <p key={i}>{b.v}</p>
                : <ul key={i} className="list-disc pl-5 space-y-1.5">{b.v.map((x, j) => <li key={j}>{x}</li>)}</ul>)}
            </div>
            {o.scade_at && <p className="font-sans text-[14px] text-meta mt-6">{t.scade} {fmtData(o.scade_at, lang)}</p>}
          </div>

          {/* Desktop: riquadro azioni a lato. Mobile: barra fissa in basso (sotto). */}
          <aside className="hidden lg:block">
            <div className="sticky top-[calc(var(--hdr-h,64px)+16px)] rounded-2xl border border-line bg-card p-5 space-y-3">
              <div className="flex">{primario}</div>
              {c.modo === 'telefono' && c.whatsapp && wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="block text-center rounded-full border border-line font-cooper font-semibold text-[15px] px-5 py-3">{t.whatsapp}</a>}
              <div className="flex gap-2">
                <button type="button" onClick={salva} className="flex-1 rounded-full border border-line font-cooper font-semibold text-[15px] px-4 py-2.5">{salvata ? t.salvata : t.salva}</button>
                <button type="button" onClick={condividi} className="flex-1 rounded-full border border-line font-cooper font-semibold text-[15px] px-4 py-2.5">{copiato ? t.copiato : t.condividi}</button>
              </div>
            </div>
          </aside>
        </div>
      </article>

      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-page/95 backdrop-blur px-3 pt-2.5" style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
        <div className="flex items-center gap-2">
          <button type="button" onClick={salva} aria-pressed={salvata} aria-label={salvata ? t.salvata : t.salva} className="w-12 h-12 shrink-0 rounded-full border border-line flex items-center justify-center text-ink">
            <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill={salvata ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M6 3h12v18l-6-4-6 4z" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" onClick={condividi} aria-label={t.condividi} className="w-12 h-12 shrink-0 rounded-full border border-line flex items-center justify-center text-ink">
            <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></svg>
          </button>
          {c.modo === 'telefono' && c.whatsapp && wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-full border border-line font-cooper font-semibold text-[15px] px-4 py-3">{t.whatsapp}</a>}
          {primario}
        </div>
        {copiato && <p className="text-center font-sans text-[13px] text-meta pt-1">{t.copiato}</p>}
      </div>

      {foglio && <FoglioCandidatura o={o} lang={lang} onChiudi={() => setFoglio(false)} />}
    </>
  )
}

function FoglioCandidatura({ o, lang, onChiudi }: { o: Offerta; lang: Lang; onChiudi: () => void }) {
  const t = TL[lang]
  const [v, setV] = useState({ nome: '', email: '', telefono: '', messaggio: '' })
  const [cv, setCv] = useState<File | null>(null)
  const [stato, setStato] = useState<'' | 'invio' | 'ok'>('')
  const [err, setErr] = useState('')
  const hp = useRef<HTMLInputElement>(null)

  // Dati del candidato ricordati da una candidatura precedente (solo in questo browser).
  useEffect(() => {
    try { const c = JSON.parse(localStorage.getItem(LS_CANDIDATO) || 'null'); if (c) setV(p => ({ ...p, nome: c.nome || '', email: c.email || '', telefono: c.telefono || '' })) } catch { /* */ }
    const y = window.scrollY
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onChiudi() }
    window.addEventListener('keydown', esc)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', esc); window.scrollTo(0, y) }
  }, [onChiudi])

  const ts = useTurnstile(lang)   // verifica anti-bot: la conferma parte verso l'email scritta
  async function invia(e: React.FormEvent) {
    e.preventDefault()
    if (stato === 'invio') return
    setStato('invio'); setErr('')
    try {
      if (cv && cv.size > 12_000_000) throw new Error(t.cErr)
      const cvData = cv ? await fileInDataUrl(cv, 2000) : null
      if (cvData && cvData.length > 4_300_000) { setErr(lang === 'de' ? 'Der Lebenslauf ist zu gross (max. 3 MB).' : lang === 'fr' ? 'Le CV est trop lourd (3 Mo max.).' : lang === 'en' ? 'The CV is too large (max 3 MB).' : 'Il CV è troppo grande (massimo 3 MB).'); setStato(''); return }
      const r = await apiLavoro('/candidatura', {
        method: 'POST',
        body: JSON.stringify({ offerta_id: o.id, ...v, cv: cvData, cv_nome: cv?.name || null, lang, hp: hp.current?.value || '', captcha: ts.token }),
      })
      if (!r.ok) { setErr(r.dati?.error || t.cErr); setStato(''); ts.reset(); return }
      try { localStorage.setItem(LS_CANDIDATO, JSON.stringify({ nome: v.nome, email: v.email, telefono: v.telefono })) } catch { /* */ }
      setStato('ok')
    } catch { setErr(t.cErr); setStato('') }
  }

  const campo = 'w-full rounded-xl border border-line bg-page px-3.5 py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
  const eti = 'block font-sans text-[14px] font-medium text-ink mb-1.5'
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="titolo-cand">
      <div className="absolute inset-0 bg-black/50" onClick={onChiudi} />
      <div className="relative w-full sm:max-w-[520px] max-h-[100dvh] sm:max-h-[90vh] overflow-y-auto bg-card sm:rounded-2xl rounded-t-2xl shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-card border-b border-line px-5 py-3.5">
          <div className="min-w-0">
            <h2 id="titolo-cand" className="font-cooper font-bold text-ink text-[19px] leading-tight">{t.cTitolo}</h2>
            <p className="font-sans text-[14px] text-meta truncate">{o.titolo} · {o.azienda}</p>
          </div>
          <button type="button" onClick={onChiudi} aria-label={t.chiudi} className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full text-ink text-[26px] leading-none hover:bg-line/60">×</button>
        </div>

        {stato === 'ok' ? (
          <div className="px-5 py-8 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-green-600 text-white flex items-center justify-center text-[28px]">✓</div>
            <p className="font-cooper font-bold text-ink text-[22px] mt-4">{t.cOk}</p>
            <p className="font-sans text-corpo text-[16px] mt-2">{t.cOkSub}</p>
            <button type="button" onClick={onChiudi} className="mt-6 rounded-full bg-primary text-white font-cooper font-semibold text-[16px] px-6 py-3">{t.chiudi}</button>
          </div>
        ) : (
          <form onSubmit={invia} className="px-5 py-4 space-y-4" style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}>
            <input ref={hp} name="sito_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <div><label className={eti} htmlFor="c-nome">{t.cNome}</label>
              <input id="c-nome" required value={v.nome} onChange={e => setV({ ...v, nome: e.target.value })} autoComplete="name" className={campo} /></div>
            <div><label className={eti} htmlFor="c-email">{t.cEmail}</label>
              <input id="c-email" type="email" required value={v.email} onChange={e => setV({ ...v, email: e.target.value })} autoComplete="email" inputMode="email" className={campo} /></div>
            <div><label className={eti} htmlFor="c-tel">{t.cTel} <span className="font-normal text-meta">({t.facoltativo})</span></label>
              <input id="c-tel" type="tel" value={v.telefono} onChange={e => setV({ ...v, telefono: e.target.value })} autoComplete="tel" inputMode="tel" className={campo} /></div>
            <div>
              <span className={eti}>{t.cCv}</span>
              <label className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-page px-3.5 py-3 cursor-pointer">
                <span className="w-10 h-10 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M12 18v-6M9 15l3-3 3 3" /></svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-sans text-[15px] text-ink truncate">{cv ? cv.name : t.cCv}</span>
                  <span className="block font-sans text-[13px] text-meta">{cv ? t.cCvCambia : t.cCvSub}</span>
                </span>
                <input type="file" className="sr-only" accept=".pdf,.doc,.docx,image/jpeg,image/png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={e => setCv(e.target.files?.[0] || null)} />
              </label>
            </div>
            <div><label className={eti} htmlFor="c-msg">{t.cMsg} <span className="font-normal text-meta">({t.facoltativo})</span></label>
              <textarea id="c-msg" rows={4} value={v.messaggio} onChange={e => setV({ ...v, messaggio: e.target.value })} placeholder={t.cMsgPh} className={campo} /></div>
            {err && <p role="alert" className="font-sans text-[15px] text-primary">{err}</p>}
            <div ref={ts.ref} className="min-h-[65px]" />
            <button type="submit" disabled={stato === 'invio' || !ts.token} className="w-full rounded-full bg-primary text-white font-cooper font-bold text-[17px] px-5 py-3.5 disabled:opacity-60">{stato === 'invio' ? t.cInvio : t.cInvia}</button>
            <p className="font-sans text-[13px] text-meta text-center">{t.cPrivacy}</p>
          </form>
        )}
      </div>
    </div>
  )
}
