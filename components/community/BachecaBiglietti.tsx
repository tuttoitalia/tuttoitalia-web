'use client'

// Bacheca «Biglietti cercati e offerti» (/biglietti, 09.11.2026).
// Sotto i post sugli eventi i lettori si scrivevano «vendo 4 biglietti a 80» nei commenti:
// qui lo fanno con account registrato, prezzo mai sopra l'originale, annunci controllati
// dalla redazione e contatto coi messaggi del sito. tuttoItalia non vende né garantisce nulla.
// Dati: API my.tuttoitalia.ch /api/pubblico/community/biglietti (righe di community_annunci).
import { nomeCitta } from '@/lib/eventi-i18n'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { api, apriAccesso, dataBreve } from '@/lib/community'
import VerificaInline, { useIdentita, identitaPronta } from './VerificaInline'
import { TC } from '@/lib/community-testi'
import { TB, type TestiBacheca } from '@/lib/biglietti-bacheca-testi'
import { useMembro, Segnala, campo, btnPieno, btnVuoto } from '@/components/community/Annunci'

export type EventoBacheca = { id: string; slug: string; title: string; date: string; city: string | null; venue: string | null }

type Annuncio = {
  id: string; titolo: string; descrizione: string; prezzo: number | null; valuta: string
  dettagli: { biglietti?: 'vendo' | 'cerco'; evento_id?: string; evento_slug?: string; evento_titolo?: string; evento_data?: string; evento_luogo?: string; quantita?: number; settore?: string; prezzo_originale?: number; nota?: string }
  pubblicato_at: string | null; autore: string | null; mio: boolean
}
type Mio = { id: string; titolo: string; stato: string; nota_moderazione: string | null; scade_at: string | null; dettagli: Annuncio['dettagli'] }

const etichetta = 'font-cooper font-bold text-[11.5px] tracking-[.08em] uppercase text-ink block mb-1.5'
const ombra = 'shadow-[0_18px_40px_-18px_rgba(19,19,19,.28)]'
const soldi = (n: number | null | undefined, v: string) => n == null ? '' : `${v} ${Number(n).toLocaleString('de-CH', { maximumFractionDigits: 2 })}`
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

function leggiParam(k: string): string | null {
  try { return new URLSearchParams(window.location.search).get(k) } catch { return null }
}

export default function BachecaBiglietti({ lang, eventi: tutti }: { lang: Lang; eventi: EventoBacheca[] }) {
  const t = TB[lang] || TB.it
  const tc = TC[lang] || TC.it
  const membro = useMembro()
  // solo eventi non ancora passati (la pagina è statica: il filtro si rifà nel browser)
  const eventi = useMemo(() => {
    const oggi = new Date().toISOString().slice(0, 10)
    return tutti.filter(e => e.date >= oggi)
  }, [tutti])
  const [righe, setRighe] = useState<Annuncio[] | null>(null)
  const [errore, setErrore] = useState(false)
  const [filtroEv, setFiltroEv] = useState('')
  const [verso, setVerso] = useState<'' | 'vendo' | 'cerco'>('')
  const [form, setForm] = useState<null | 'vendo' | 'cerco'>(null)
  const [miei, setMiei] = useState<Mio[]>([])

  // ?evento=<slug> dalla scheda evento: filtro già impostato
  useEffect(() => {
    const s = leggiParam('evento')
    const e = s ? tutti.find(x => x.slug === s || x.id === s) : null
    if (e) setFiltroEv(e.id)
  }, [tutti])

  const carica = useCallback(async () => {
    try {
      const r = await api('biglietti')
      setRighe(r.dati.annunci || []); setErrore(!r.ok)
    } catch { setErrore(true); setRighe([]) }
  }, [])
  useEffect(() => { carica() }, [carica])

  const caricaMiei = useCallback(async () => {
    if (!membro) { setMiei([]); return }
    const r = await api('biglietti?miei=1').catch(() => null)
    setMiei(r?.dati?.annunci || [])
  }, [membro])
  useEffect(() => { caricaMiei() }, [caricaMiei])

  const apriForm = (v: 'vendo' | 'cerco') => { if (!membro) apriAccesso('registra', { tipo: 'servizio', s: 'biglietti' }); else setForm(v) }

  // eventi che hanno annunci, per il filtro (più quello scelto dalla scheda evento)
  const conAnnunci = useMemo(() => {
    const m = new Map<string, { id: string; titolo: string; data: string; n: number }>()
    for (const a of righe || []) {
      const id = a.dettagli.evento_id
      if (!id) continue
      const x = m.get(id) || { id, titolo: a.dettagli.evento_titolo || '', data: a.dettagli.evento_data || '', n: 0 }
      x.n++; m.set(id, x)
    }
    if (filtroEv && !m.has(filtroEv)) {
      const e = tutti.find(x => x.id === filtroEv)
      if (e) m.set(e.id, { id: e.id, titolo: e.title, data: e.date, n: 0 })
    }
    return [...m.values()].sort((a, b) => a.data.localeCompare(b.data))
  }, [righe, filtroEv, tutti])

  const visibili = (righe || []).filter(a => (!filtroEv || a.dettagli.evento_id === filtroEv) && (!verso || a.dettagli.biglietti === verso))
  // raggruppati per evento, il più vicino prima
  const gruppi = useMemo(() => {
    const m = new Map<string, Annuncio[]>()
    for (const a of visibili) { const k = a.dettagli.evento_id || a.id; m.set(k, [...(m.get(k) || []), a]) }
    return [...m.values()].sort((a, b) => (a[0].dettagli.evento_data || '').localeCompare(b[0].dettagli.evento_data || ''))
  }, [visibili])
  const eventoScelto = filtroEv ? tutti.find(e => e.id === filtroEv) : null

  return (
    <div className="container-tt py-8 sm:py-10">
      <section className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-start pb-10">
        <div>
          <div className="font-cooper font-bold text-[12px] tracking-[.12em] uppercase text-primary">{t.occhiello}</div>
          <h1 className="font-cooper font-bold text-ink text-[34px] sm:text-[46px] lg:text-[54px] leading-[1.04] mt-3 [text-wrap:balance]">
            {t.titolo} <span className="text-primary">{t.titoloRosso}</span>
          </h1>
          <p className="font-sans text-[17px] sm:text-[18px] leading-[1.6] text-corpo mt-4 max-w-[52ch]">{t.lead}</p>
          <div className="flex flex-wrap gap-2.5 mt-6">
            <button type="button" onClick={() => apriForm('vendo')} className={btnPieno}>{t.vendoBtn}</button>
            <button type="button" onClick={() => apriForm('cerco')} className={`${btnVuoto} bg-card`}>{t.cercoBtn}</button>
          </div>
          <ul className="list-none p-0 m-0 mt-6 grid gap-2 font-sans text-[14.5px] text-corpo">
            {t.regole.map(r => <li key={r} className="flex items-center gap-2"><IcoOk />{r}</li>)}
          </ul>
        </div>
        <ol className="list-none p-0 m-0 grid gap-5 rounded-[22px] border border-line bg-line/20 p-6">
          <li className="font-cooper font-bold text-ink text-[20px]">{t.comeTitolo}</li>
          {t.come.map((p, i) => (
            <li key={p.t} className="grid grid-cols-[34px_1fr] gap-3">
              <span className="font-cooper font-bold text-primary text-[26px] leading-none">{i + 1}</span>
              <span><b className="block font-cooper font-bold text-ink text-[16.5px]">{p.t}</b><span className="font-sans text-[14.5px] leading-6 text-corpo">{p.d}</span></span>
            </li>
          ))}
        </ol>
      </section>

      {miei.length > 0 && <MieiAnnunci miei={miei} t={t} lang={lang} onCambio={() => { caricaMiei(); carica() }} />}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_330px] items-start">
        <div className="min-w-0">
          <div className={`rounded-[20px] border border-line bg-card p-3.5 mb-6 flex flex-col sm:flex-row gap-3 sm:items-center ${ombra}`}>
            <label className="flex-1 min-w-0">
              <span className="sr-only">{t.filtroEvento}</span>
              <select value={filtroEv} onChange={e => setFiltroEv(e.target.value)} className={campo}>
                <option value="">{t.tuttiEventi}</option>
                {conAnnunci.map(e => <option key={e.id} value={e.id}>{e.titolo} · {dataBreve(e.data, lang)}{e.n ? ` (${e.n})` : ''}</option>)}
              </select>
            </label>
            <div className="flex gap-1.5">
              {([['', t.tutti], ['vendo', t.vendo], ['cerco', t.cerco]] as const).map(([k, l]) => (
                <button key={k || 'tutti'} type="button" onClick={() => setVerso(k)} aria-pressed={verso === k}
                  className={`font-cooper font-semibold text-[14px] px-3.5 py-2 rounded-full transition-colors ${verso === k ? 'bg-ink text-page' : 'text-meta hover:text-ink'}`}>{l}</button>
              ))}
            </div>
          </div>

          {righe === null ? <p className="text-meta">{t.caricamento}</p>
            : gruppi.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line p-8 sm:p-10 text-center font-sans">
                <p className="text-corpo m-0">{errore ? t.errore : eventoScelto ? t.nessunoEvento : t.nessuno}</p>
                {!errore && (
                  <div className="flex flex-wrap justify-center gap-2.5 mt-5">
                    <button type="button" onClick={() => apriForm('vendo')} className={btnPieno}>{t.vendoBtn}</button>
                    <button type="button" onClick={() => apriForm('cerco')} className={btnVuoto}>{t.cercoBtn}</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid gap-10">
                {gruppi.map(g => {
                  const d = g[0].dettagli
                  return (
                    <section key={d.evento_id || g[0].id}>
                      <div className="flex flex-wrap items-end justify-between gap-2 border-t-2 border-ink pt-3 mb-4">
                        <div>
                          <h2 className="font-cooper font-bold text-ink text-[22px] leading-tight">{d.evento_titolo}</h2>
                          <div className="font-sans text-[14px] text-meta mt-0.5">{[dataBreve(d.evento_data, lang), d.evento_luogo].filter(Boolean).join(' · ')}</div>
                        </div>
                        {d.evento_slug && <a href={`${HOME_HREF[lang]}eventi/${d.evento_slug}`} className="leggi">{t.scheda}</a>}
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {g.map(a => <Card key={a.id} a={a} t={t} lang={lang} membro={!!membro} tc={tc} />)}
                      </div>
                    </section>
                  )
                })}
              </div>
            )}
        </div>

        <aside className="grid gap-4 lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)]">
          <div className="rounded-[20px] border border-line bg-card p-5">
            <h2 className="font-cooper font-bold text-ink text-[18px] mb-3">{t.sicurezzaTitolo}</h2>
            <ul className="list-none p-0 m-0 grid gap-3">
              {t.sicurezza.map(s => <li key={s} className="font-sans text-[14px] leading-[1.55] text-corpo border-l-[3px] border-[#0a7343] pl-3">{s}</li>)}
            </ul>
          </div>
          <p className="font-sans text-[13px] leading-5 text-meta m-0">{t.avvertenza}</p>
        </aside>
      </div>

      {form && <FormBiglietti verso={form} eventi={eventi} preferito={filtroEv} lang={lang} t={t} onChiudi={() => setForm(null)} onInviato={caricaMiei} />}
    </div>
  )
}

function Card({ a, t, tc, lang, membro }: { a: Annuncio; t: TestiBacheca; tc: typeof TC.it; lang: Lang; membro: boolean }) {
  const d = a.dettagli
  const vendo = d.biglietti !== 'cerco'
  const q = Number(d.quantita || 1)
  const [aperto, setAperto] = useState(false)
  const [testo, setTesto] = useState(''); const [invio, setInvio] = useState(false); const [esito, setEsito] = useState<{ ok?: boolean; err?: string }>({})
  // nota scritta dall'autore (dettagli.nota)
  const nota = typeof d.nota === 'string' ? d.nota : ''

  async function invia() {
    setInvio(true); setEsito({})
    try {
      const r = await api('messaggi', { method: 'POST', body: JSON.stringify({ annuncio_id: a.id, testo, lang }) })
      if (r.ok) { setEsito({ ok: true }); setTesto('') } else setEsito({ err: r.dati.error || t.errore })
    } catch { setEsito({ err: t.errore }) } finally { setInvio(false) }
  }

  return (
    <article className="rounded-[18px] border border-line bg-card p-4 sm:p-5 grid gap-3 content-start">
      <div className="flex items-center justify-between gap-3">
        <span className={`rounded-full px-3 py-1 font-cooper font-bold text-[12px] tracking-[.08em] uppercase ${vendo ? 'bg-[#e6f4ec] text-[#0a7343] dark:bg-[#17302a] dark:text-[#54cd96]' : 'bg-primary/10 text-primary'}`}>
          {vendo ? t.vendo : t.cerco}
        </span>
        <span className="font-sans text-[12.5px] text-meta">{dataBreve(a.pubblicato_at, lang)}</span>
      </div>
      <div className="font-cooper font-bold text-ink text-[20px] leading-tight">{q} {q === 1 ? t.biglietto : t.biglietti}{d.settore ? <span className="font-sans font-normal text-[15px] text-corpo"> · {d.settore}</span> : null}</div>
      {a.prezzo != null && (
        <div className="font-sans text-[14.5px] text-corpo">
          {vendo ? <><b className="font-cooper text-ink text-[19px] tabular-nums">{soldi(a.prezzo, a.valuta)}</b> {t.aBiglietto}</>
            : <>{t.budget} <b className="text-ink tabular-nums">{soldi(a.prezzo, a.valuta)}</b> {t.aBiglietto}</>}
          {vendo && d.prezzo_originale != null && <span className="block text-[13px] text-meta">{t.prezzoOriginale}: {soldi(d.prezzo_originale, a.valuta)}</span>}
        </div>
      )}
      {nota && <p className="font-sans text-[14px] leading-[1.55] text-corpo m-0 whitespace-pre-line">{nota}</p>}
      <div className="font-sans text-[13px] text-meta">{t.daNome} {a.autore || 'tuttoItalia'}</div>
      {a.mio ? null : esito.ok ? (
        <p className="font-sans text-[14px] text-green-700 dark:text-[rgb(var(--ev-verde-testo))] m-0">{t.inviato} <a href={`${HOME_HREF[lang]}account?tab=messaggi`} className="underline">{t.vaiMessaggi}</a></p>
      ) : !aperto ? (
        <button type="button" onClick={() => membro ? setAperto(true) : apriAccesso('registra', { tipo: 'servizio', s: 'messaggio' })} className={`${btnPieno} w-full`}>{t.scrivi}</button>
      ) : (
        <div className="grid gap-2">
          <textarea value={testo} onChange={e => setTesto(e.target.value)} rows={3} maxLength={2000} placeholder={t.scriviPh} className={`${campo} !rounded-2xl`} />
          {esito.err && <p className="text-[13px] text-primary m-0">{esito.err}</p>}
          <button type="button" onClick={invia} disabled={invio || testo.trim().length < 2} className={`${btnPieno} w-full`}>{t.invia}</button>
        </div>
      )}
      {!a.mio && <Segnala tipo="annuncio" id={a.id} t={tc} />}
    </article>
  )
}

function MieiAnnunci({ miei, t, lang, onCambio }: { miei: Mio[]; t: TestiBacheca; lang: Lang; onCambio: () => void }) {
  const ora = new Date().toISOString()
  async function ritira(id: string) {
    if (!window.confirm(t.ritiraConf)) return
    await api(`annunci?id=${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => null)
    onCambio()
  }
  return (
    <section className="rounded-[20px] border border-line bg-card p-5 mb-10">
      <h2 className="font-cooper font-bold text-ink text-[20px] mb-3">{t.miei}</h2>
      <ul className="list-none p-0 m-0 grid gap-2.5">
        {miei.map(m => {
          const stato = m.stato === 'pubblicato' && m.scade_at && m.scade_at <= ora ? 'scaduto' : m.stato
          return (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-2.5">
              <div className="min-w-0">
                <div className="font-sans text-[15px] text-ink">{m.titolo}</div>
                <div className="font-sans text-[13px] text-meta">{t.stati[stato] || stato} · {dataBreve(m.dettagli?.evento_data, lang)}{m.nota_moderazione ? ` · ${t.nota}: ${m.nota_moderazione}` : ''}</div>
              </div>
              {stato !== 'scaduto' && <button type="button" onClick={() => ritira(m.id)} className="font-sans text-[13px] text-meta hover:text-primary">{t.ritira}</button>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function FormBiglietti({ verso: versoIniziale, eventi, preferito, lang, t, onChiudi, onInviato }: {
  verso: 'vendo' | 'cerco'; eventi: EventoBacheca[]; preferito: string; lang: Lang; t: TestiBacheca; onChiudi: () => void; onInviato: () => void
}) {
  const f = t.form
  const [verso, setVerso] = useState(versoIniziale)
  const [evId, setEvId] = useState(eventi.some(e => e.id === preferito) ? preferito : '')
  const [cerca, setCerca] = useState('')
  const [quantita, setQuantita] = useState('2')
  const [settore, setSettore] = useState('')
  const [valuta, setValuta] = useState<'CHF' | 'EUR'>('CHF')
  const [originale, setOriginale] = useState('')
  const [prezzo, setPrezzo] = useState('')
  const [nota, setNota] = useState('')
  const [conferma, setConferma] = useState(false)
  const [invio, setInvio] = useState(false); const [err, setErr] = useState(''); const [ok, setOk] = useState(false)
  const identita = useIdentita()

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onChiudi() }
    window.addEventListener('keydown', k)
    const prima = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prima }
  }, [onChiudi])

  const ev = eventi.find(e => e.id === evId) || null
  const trovati = useMemo(() => {
    const parole = norm(cerca).split(/\s+/).filter(Boolean)
    if (!parole.length) return eventi.slice(0, 8)
    return eventi.filter(e => { const k = norm(`${e.title} ${e.city || ''} ${e.venue || ''}`); return parole.every(p => k.includes(p)) }).slice(0, 8)
  }, [cerca, eventi])
  const num = (s: string) => { const n = Number(s.replace(',', '.')); return s.trim() && Number.isFinite(n) ? n : null }
  const sopra = verso === 'vendo' && num(prezzo) !== null && num(originale) !== null && num(prezzo)! > num(originale)!
  const pronto = !!ev && Number(quantita) >= 1 && !sopra && (verso === 'cerco' || (num(originale)! > 0 && num(prezzo)! > 0 && conferma))

  async function invia() {
    setInvio(true); setErr('')
    try {
      const r = await api('biglietti', {
        method: 'POST',
        body: JSON.stringify({ evento_id: ev!.id, evento_slug: ev!.slug, verso, quantita: Number(quantita), settore, valuta, prezzo_originale: num(originale), prezzo: num(prezzo), nota, lang }),
      })
      if (r.ok) { setOk(true); onInviato() } else setErr(r.dati.error || t.errore)
    } catch { setErr(t.errore) } finally { setInvio(false) }
  }

  return (
    <div className="fixed inset-0 z-[90] bg-black/50 flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true" aria-label={f.titolo} onClick={onChiudi}>
      <div className="bg-page w-full sm:max-w-[560px] max-h-[92vh] overflow-y-auto rounded-t-[22px] sm:rounded-[22px] p-5 sm:p-7" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="font-cooper font-bold text-ink text-[22px]">{f.titolo}</h2>
          <button type="button" onClick={onChiudi} className="font-sans text-[14px] text-meta hover:text-ink">{f.chiudi}</button>
        </div>
        {ok ? (
          <div className="grid gap-4">
            <p className="font-sans text-[16px] leading-7 text-corpo m-0">{f.ok}</p>
            <button type="button" onClick={onChiudi} className={btnPieno}>{f.chiudi}</button>
          </div>
        ) : (
          <div className="grid gap-5">
            <div>
              <span className={etichetta}>{f.verso}</span>
              <div className="flex gap-2">
                {(['vendo', 'cerco'] as const).map(v => (
                  <button key={v} type="button" onClick={() => setVerso(v)} aria-pressed={verso === v}
                    className={`flex-1 rounded-xl border px-3 py-2.5 font-cooper font-semibold text-[15px] transition-colors ${verso === v ? 'border-primary text-primary bg-primary/5' : 'border-line text-ink'}`}>
                    {v === 'vendo' ? t.vendoBtn : t.cercoBtn}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className={etichetta}>{f.evento}</span>
              {ev ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-primary bg-primary/5 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="font-cooper font-semibold text-ink text-[15px]">{ev.title}</div>
                    <div className="font-sans text-[13px] text-meta">{[dataBreve(ev.date, lang), ev.venue, nomeCitta(ev.city, lang)].filter(Boolean).join(' · ')}</div>
                  </div>
                  <button type="button" onClick={() => setEvId('')} className="font-sans text-[13px] text-meta hover:text-primary flex-none">✕</button>
                </div>
              ) : (
                <>
                  <input value={cerca} onChange={e => setCerca(e.target.value)} placeholder={f.eventoPh} className={campo} autoFocus />
                  <ul className="list-none p-0 m-0 mt-2 grid gap-1 max-h-[260px] overflow-y-auto">
                    {trovati.map(e => (
                      <li key={e.id}>
                        <button type="button" onClick={() => setEvId(e.id)} className="w-full text-left rounded-xl border border-line px-3.5 py-2 hover:border-primary">
                          <span className="block font-cooper font-semibold text-ink text-[15px]">{e.title}</span>
                          <span className="block font-sans text-[13px] text-meta">{[dataBreve(e.date, lang), e.venue, nomeCitta(e.city, lang)].filter(Boolean).join(' · ')}</span>
                        </button>
                      </li>
                    ))}
                    {trovati.length === 0 && <li className="font-sans text-[14px] text-meta">{f.eventoNessuno}</li>}
                  </ul>
                </>
              )}
            </div>

            <div className="grid grid-cols-[110px_1fr] gap-3">
              <label><span className={etichetta}>{f.quantita}</span>
                <select value={quantita} onChange={e => setQuantita(e.target.value)} className={campo}>
                  {Array.from({ length: 10 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
                </select></label>
              <label><span className={etichetta}>{t.settore}</span>
                <input value={settore} onChange={e => setSettore(e.target.value)} maxLength={80} placeholder={f.settorePh} className={campo} /></label>
            </div>

            <div className={`grid gap-3 ${verso === 'vendo' ? 'sm:grid-cols-[90px_1fr_1fr]' : 'grid-cols-[90px_1fr]'}`}>
              <label><span className={etichetta}>{f.valuta}</span>
                <select value={valuta} onChange={e => setValuta(e.target.value as 'CHF' | 'EUR')} className={campo}><option>CHF</option><option>EUR</option></select></label>
              {verso === 'vendo' && (
                <label><span className={etichetta}>{f.originale}</span>
                  <input value={originale} onChange={e => setOriginale(e.target.value.replace(/[^\d.,]/g, ''))} inputMode="decimal" className={campo} />
                  <span className="block font-sans text-[12px] text-meta mt-1">{f.originaleAiuto}</span></label>
              )}
              <label><span className={etichetta}>{verso === 'vendo' ? f.prezzo : f.prezzoCerco}</span>
                <input value={prezzo} onChange={e => setPrezzo(e.target.value.replace(/[^\d.,]/g, ''))} inputMode="decimal" className={`${campo} ${sopra ? '!border-primary' : ''}`} />
                {sopra && <span className="block font-sans text-[12.5px] text-primary mt-1">{f.sopraOriginale}</span>}</label>
            </div>

            <label><span className={etichetta}>{f.notaL}</span>
              <textarea value={nota} onChange={e => setNota(e.target.value)} rows={3} maxLength={1000} placeholder={f.notaPh} className={`${campo} !rounded-2xl`} /></label>

            {verso === 'vendo' && (
              <label className="flex gap-2.5 items-start font-sans text-[14px] leading-[1.5] text-corpo">
                <input type="checkbox" checked={conferma} onChange={e => setConferma(e.target.checked)} className="mt-1 w-4 h-4 accent-[#c30d0d]" />
                {f.conferma}
              </label>
            )}

            <VerificaInline lang={lang} stato={identita.stato} onCambio={identita.leggi} />
            {err && <p className="font-sans text-[14px] text-primary m-0">{err}</p>}
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={invia} disabled={!pronto || invio || !identitaPronta(identita.stato)} className={btnPieno}>{f.invia}</button>
              <button type="button" onClick={onChiudi} className={btnVuoto}>{f.annulla}</button>
            </div>
            <p className="font-sans text-[12.5px] leading-5 text-meta m-0">{t.avvertenza}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function IcoOk() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="flex-none text-[#0a7343] dark:text-[#54cd96]"><path d="M20 6 9 17l-5-5" /></svg>
}
