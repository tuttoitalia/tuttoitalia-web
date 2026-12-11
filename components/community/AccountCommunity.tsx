'use client'

// Schede community dell'area account: I miei annunci, Messaggi (Membership: components/membership/AccountMembership).
import '@/lib/primo-del-mese'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { api, formatPrezzo, dataBreve } from '@/lib/community'
import { TC } from '@/lib/community-testi'
import Avatar from '@/components/Avatar'
import { leggiMembro } from '@/lib/membro'
import { presenzaDi, testoStato, type Presenza } from '@/lib/presenza'
import { FormAnnuncio, Segnala, campo, btnPieno, btnVuoto, type Annuncio } from './Annunci'
import Promozione, { type StatoPromo } from './Promozione'
import { TP } from '@/lib/promozione-testi'

const box = 'rounded-2xl border border-line bg-card p-5 sm:p-6'
const PAGINA_TIPO: Record<string, string> = { lavoro: 'lavoro/cerco', mercatino: 'mercatino', immobiliare: 'immobiliare', casa_vacanza: 'immobiliare' }

export function MieiAnnunci({ lang }: { lang: Lang }) {
  const t = TC[lang] || TC.it
  const [lista, setLista] = useState<Annuncio[] | null>(null)
  const [modifica, setModifica] = useState<Annuncio | null>(null)
  const [msg, setMsg] = useState('')
  // promozione a pagamento (components/community/Promozione.tsx): offerte, evidenze attive, ritorno da Stripe
  const tp = TP[lang] || TP.it
  const [promo, setPromo] = useState<StatoPromo | null>(null)
  const [promuovi, setPromuovi] = useState<Annuncio | null>(null)

  const carica = useCallback(() => { api('annunci?miei=1').then(r => setLista(r.dati.annunci || [])).catch(() => setLista([])) }, [])
  useEffect(() => { carica() }, [carica])
  useEffect(() => {
    let sid = ''
    try { sid = new URLSearchParams(window.location.search).get('session_id') || '' } catch { /* */ }
    const conSessione = /^cs_[A-Za-z0-9_]+$/.test(sid)
    api(`promozione${conSessione ? `?session_id=${sid}` : ''}`).then(r => {
      if (!r.ok) return
      setPromo(r.dati)
      if (conSessione) {
        if (r.dati.attivata) { setMsg(tp.attivata); carica() }
        try { const u = new URL(window.location.href); u.searchParams.delete('session_id'); history.replaceState(null, '', u.toString()) } catch { /* */ }
      }
    }).catch(() => {})
  }, [carica, tp.attivata])

  async function apriModifica(a: Annuncio) {
    const r = await api(`annunci?id=${a.id}`).catch(() => null)
    if (r?.ok) setModifica(r.dati.annuncio)
  }
  async function ritira(a: Annuncio) {
    if (!confirm(t.ritiraConf)) return
    const r = await api(`annunci?id=${a.id}`, { method: 'DELETE' }).catch(() => null)
    if (r?.ok) setLista(l => (l || []).filter(x => x.id !== a.id))
  }
  async function rinnova(a: Annuncio) {
    const r = await api('annunci', { method: 'PATCH', body: JSON.stringify({ id: a.id, azione: 'rinnova' }) }).catch(() => null)
    if (r?.ok) { setLista(l => (l || []).map(x => x.id === a.id ? { ...x, scade_at: r.dati.scade_at } : x)); setMsg(t.rinnovato) }
  }

  if (!lista) return <div className="text-meta">…</div>
  const home = HOME_HREF[lang]
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 mb-2">
        {(['lavoro', 'mercatino', 'immobiliare'] as const).map(k => (
          <a key={k} href={`${home}${k}`} className={btnVuoto}>+ {t.tipi[k].titolo}</a>
        ))}
        <a href={`${home}case-vacanza`} className={btnVuoto}>+ {tp.casaVacanza}</a>
      </div>
      {msg && <p className="text-[13px] text-green-600">{msg}</p>}
      {!lista.length && <div className={box}><p className="text-corpo">{t.acc.nessunAnnuncio}</p></div>}
      {lista.map(a => {
        const scaduto = a.stato === 'pubblicato' && a.scade_at && new Date(a.scade_at) < new Date()
        const stato = scaduto ? 'scaduto' : a.stato || 'in_attesa'
        const colore = stato === 'pubblicato' ? 'bg-green-100 text-green-700' : stato === 'rifiutato' || stato === 'scaduto' ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-meta'
        return (
          <div key={a.id} className={`${box} flex gap-4`}>
            {a.foto?.[0] && /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.foto[0]} alt="" onError={e => { e.currentTarget.style.display = 'none' }} className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[12px] font-cooper font-semibold px-2.5 py-1 rounded-full ${colore}`}>{t.stati[stato]}</span>
                {promo?.evidenza?.[a.id] && stato === 'pubblicato' && <span className="text-[12px] font-cooper font-semibold px-2.5 py-1 rounded-full bg-[#fde8ec] text-primary dark:bg-primary/20">{tp.evidenzaFino} {dataBreve(promo.evidenza[a.id], lang)}</span>}
                <span className="meta-text !text-[12px]">{t.tipi[a.tipo].titolo}</span>
              </div>
              <a href={`${home}${PAGINA_TIPO[a.tipo]}?id=${a.id}`} className="block font-cooper font-semibold text-ink text-[16px] leading-snug hover:text-primary mt-1.5">{a.titolo}</a>
              <div className="font-sans text-[13px] text-meta mt-0.5">
                {[formatPrezzo(a.prezzo, a.valuta, a.prezzo_unita, t.perUnita), a.visite ? `${a.visite} ${t.visite}` : null, a.scade_at && stato === 'pubblicato' ? `${t.scade} ${dataBreve(a.scade_at, lang)}` : null].filter(Boolean).join(' · ')}
              </div>
              {a.nota_moderazione && <p className="font-sans text-[13px] text-primary mt-1">{t.acc.nota}: {a.nota_moderazione}</p>}
              <div className="flex flex-wrap gap-4 mt-2 font-sans text-[13px]">
                {stato === 'pubblicato' && promo?.disponibile && <button type="button" onClick={() => setPromuovi(a)} className="rounded-xl bg-primary text-white font-semibold px-3 py-1 hover:bg-primary/90">{tp.metti}</button>}
                <button type="button" onClick={() => apriModifica(a)} className="text-primary hover:underline">{t.modifica}</button>
                {(stato === 'pubblicato' || stato === 'scaduto') && <button type="button" onClick={() => rinnova(a)} className="text-primary hover:underline">{t.rinnova}</button>}
                <button type="button" onClick={() => ritira(a)} className="text-meta hover:text-primary">{t.ritira}</button>
              </div>
            </div>
          </div>
        )
      })}
      {promuovi && promo && <Promozione annuncio={promuovi} offerte={promo.offerte} fasce={promo.newsletter} lang={lang} onChiudi={() => setPromuovi(null)} />}
      {modifica && <FormAnnuncio tipo={modifica.tipo} lang={lang} t={t} esistente={modifica} onChiudi={() => setModifica(null)} onSalvato={carica} />}
    </div>
  )
}

type Conv = { con: string; nome: string; ultimo: string; data: string; mio: boolean; nonLetti: number; annuncio: string | null }
type Msg = { id: string; mio: boolean; testo: string; created_at: string }

export function Messaggi({ lang }: { lang: Lang }) {
  const t = TC[lang] || TC.it
  const m = t.msg
  const [conv, setConv] = useState<Conv[] | null>(null)
  const [aperta, setAperta] = useState<string | null>(null)
  const [pres, setPres] = useState<Record<string, Presenza>>({})

  const carica = useCallback(() => { api('messaggi').then(r => setConv(r.dati.conversazioni || [])).catch(() => setConv([])) }, [])
  useEffect(() => { carica() }, [carica])
  // foto e stato online di chi ti scrive (lib/presenza.ts), aggiornati ogni minuto
  const ids = (conv || []).map(c => c.con).join(',')
  useEffect(() => {
    if (!ids) return
    const leggi = () => presenzaDi(ids.split(','), leggiMembro()?.token).then(setPres).catch(() => {})
    leggi(); const tm = setInterval(leggi, 60_000); return () => clearInterval(tm)
  }, [ids])

  if (!conv) return <div className="text-meta">…</div>
  if (aperta) return <Conversazione con={aperta} lang={lang} onIndietro={() => { setAperta(null); carica() }} />
  if (!conv.length) return <div className={box}><p className="text-corpo">{m.nessuno}</p></div>
  return (
    <div className="rounded-2xl border border-line bg-card divide-y divide-line overflow-hidden">
      {conv.map(c => (
        <button key={c.con} type="button" onClick={() => setAperta(c.con)} className="w-full text-left px-5 py-4 hover:bg-primary/5 transition-colors flex items-start gap-3">
          <Avatar nome={c.nome || '?'} foto={pres[c.con]?.foto} stato={pres[c.con]?.stato || null} size={40} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate">
                <span className={`font-cooper text-[15px] text-ink ${c.nonLetti ? 'font-bold' : 'font-semibold'}`}>{c.nome || '…'}</span>
                {testoStato(pres[c.con], lang) && <span className={`ml-2 font-sans text-[12px] font-semibold ${pres[c.con]?.stato === 'online' ? 'text-[#15803d]' : 'text-[#b45309]'}`}>{testoStato(pres[c.con], lang)}</span>}
              </span>
              <span className="meta-text !text-[12px] flex-none">{dataBreve(c.data, lang)}</span>
            </span>
            {c.annuncio && <span className="block font-sans text-[12px] text-meta truncate">{m.annuncio}: {c.annuncio}</span>}
            <span className={`block font-sans text-[14px] truncate ${c.nonLetti ? 'text-ink' : 'text-meta'}`}>{c.mio ? `${m.tu}: ` : ''}{c.ultimo}</span>
          </span>
          {c.nonLetti > 0 && <span className="min-w-[1.25rem] h-5 px-1.5 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center flex-none">{c.nonLetti}</span>}
        </button>
      ))}
    </div>
  )
}

function Conversazione({ con, lang, onIndietro }: { con: string; lang: Lang; onIndietro: () => void }) {
  const t = TC[lang] || TC.it
  const m = t.msg
  const [dati, setDati] = useState<{ nome: string; bloccato: boolean; messaggi: Msg[] } | null>(null)
  const [testo, setTesto] = useState(''); const [invio, setInvio] = useState(false); const [err, setErr] = useState('')
  const fondo = useRef<HTMLDivElement>(null)

  const carica = useCallback(() => {
    api(`messaggi?con=${con}`).then(r => setDati({ nome: r.dati.con?.nome || '', bloccato: !!r.dati.bloccato, messaggi: r.dati.messaggi || [] })).catch(() => {})
  }, [con])
  useEffect(() => { carica(); const tm = setInterval(carica, 20000); return () => clearInterval(tm) }, [carica])
  useEffect(() => { fondo.current?.scrollIntoView({ block: 'end' }) }, [dati?.messaggi.length])

  async function invia() {
    setInvio(true); setErr('')
    const r = await api('messaggi', { method: 'POST', body: JSON.stringify({ a_id: con, testo, lang }) }).catch(() => null)
    setInvio(false)
    if (r?.ok) { setTesto(''); carica() } else setErr(r?.dati?.error || t.errGen)
  }
  async function blocco() {
    if (dati?.bloccato) await api(`blocca?id=${con}`, { method: 'DELETE' }).catch(() => null)
    else { if (!confirm(t.inc.bloccaConf)) return; await api('blocca', { method: 'POST', body: JSON.stringify({ id: con }) }).catch(() => null) }
    carica()
  }

  if (!dati) return <div className="text-meta">…</div>
  const ultimoAltrui = [...dati.messaggi].reverse().find(x => !x.mio)
  return (
    <div className={box}>
      <div className="flex items-center justify-between gap-3 mb-4">
        <button type="button" onClick={onIndietro} className="leggi">← {m.titolo}</button>
        <div className="font-cooper font-bold text-ink text-[17px]">{dati.nome}</div>
      </div>
      <div className="max-h-[480px] overflow-y-auto space-y-2 pr-1">
        {dati.messaggi.map(x => (
          <div key={x.id} className={`flex ${x.mio ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 font-sans text-[15px] leading-6 whitespace-pre-line ${x.mio ? 'bg-primary text-white rounded-br-md' : 'bg-line/60 text-ink rounded-bl-md'}`}>
              {x.testo}
              <div className={`text-[11px] mt-1 ${x.mio ? 'text-white/70' : 'text-meta'}`}>{new Date(x.created_at).toLocaleString(lang === 'en' ? 'en-GB' : `${lang}-CH`, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
            </div>
          </div>
        ))}
        <div ref={fondo} />
      </div>
      {dati.bloccato ? <p className="font-sans text-[14px] text-meta mt-4">{m.bloccato}</p> : (
        <div className="mt-4">
          <textarea value={testo} onChange={e => setTesto(e.target.value)} rows={3} maxLength={2000} placeholder={m.risposta} className={campo} />
          {err && <p className="text-[13px] text-primary mt-1">{err}</p>}
          <button type="button" onClick={invia} disabled={invio || testo.trim().length < 2} className={`${btnPieno} mt-2`}>{t.invia}</button>
        </div>
      )}
      <div className="flex items-center gap-5 mt-4 border-t border-line pt-3">
        <button type="button" onClick={blocco} className="font-sans text-[13px] text-meta hover:text-primary">{dati.bloccato ? m.sblocca : m.blocca}</button>
        {ultimoAltrui && <Segnala tipo="messaggio" id={ultimoAltrui.id} t={t} />}
      </div>
    </div>
  )
}

// ── Statistiche del profilo incontri: chi l'ha visto, da dove, ultime visite ──
type StatProfilo = {
  profilo?: boolean; visto?: number; aperto?: number; scritto?: number
  giorni?: { giorno: string; n: number }[]; cantoni?: { cantone: string; n: number }[]
  ultime?: { genere: string | null; eta: number | null; citta: string | null; regione: string | null; quando: string; scheda: boolean }[]
}
const LOCALE_STAT: Record<string, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }

export function StatisticheProfilo({ lang }: { lang: Lang }) {
  const t = TC[lang] || TC.it
  const a = t.acc
  const i = t.inc
  const [s, setS] = useState<StatProfilo | null>(null)
  useEffect(() => { api('profili/statistiche').then(r => setS(r.dati || {})).catch(() => setS({})) }, [])

  if (!s) return <div className="text-meta">…</div>
  if (!s.profilo) return (
    <div className={box}>
      <p className="text-corpo">{a.stSenzaProfilo}</p>
      <a href={`${HOME_HREF[lang]}incontri`} className={`${btnPieno} mt-4`}>+ {i.creaProfilo}</a>
    </div>
  )
  const giorni = s.giorni || [], cantoni = s.cantoni || [], ultime = s.ultime || []
  const max = Math.max(1, ...giorni.map(g => g.n))
  const maxC = Math.max(1, ...cantoni.map(c => c.n))
  const giorno = (g?: string) => g ? new Date(`${g}T12:00:00`).toLocaleDateString(LOCALE_STAT[lang] || 'it-CH', { day: 'numeric', month: 'long' }) : ''
  const etichetta = 'meta-text block mb-3'
  return (
    <div className={`${box} space-y-8`}>
      <div className="font-sans text-[13px] text-meta">{a.stPeriodo}</div>
      <div className="grid grid-cols-2 sm:grid-cols-[1.3fr_1fr_1fr] gap-6 items-end">
        <div className="col-span-2 sm:col-span-1">
          <div className="font-cooper font-bold text-primary text-[64px] sm:text-[84px] leading-[0.9] tabular-nums">{s.visto || 0}</div>
          <p className="font-sans text-[15px] text-corpo mt-2">{a.stVisto}</p>
        </div>
        <div>
          <div className="font-cooper font-bold text-ink text-[36px] leading-none tabular-nums">{s.aperto || 0}</div>
          <p className="font-sans text-[15px] text-corpo mt-2">{a.stAperto}</p>
        </div>
        <div>
          <div className="font-cooper font-bold text-ink text-[36px] leading-none tabular-nums">{s.scritto || 0}</div>
          <p className="font-sans text-[15px] text-corpo mt-2">{a.stScritto}</p>
        </div>
      </div>

      <div>
        <span className={etichetta}>{a.stGiorni}</span>
        <div className="flex items-end gap-[3px] h-[120px] border-b border-line">
          {giorni.map(g => (
            <div key={g.giorno} title={`${giorno(g.giorno)}: ${g.n}`} className={`flex-1 min-w-0 rounded-t-[3px] ${g.n ? 'bg-primary' : 'bg-line'}`} style={{ height: g.n ? `${(g.n / max) * 100}%` : 2 }} />
          ))}
        </div>
        <div className="flex justify-between font-sans text-[12px] text-meta mt-1.5"><span>{giorno(giorni[0]?.giorno)}</span><span>{giorno(giorni[giorni.length - 1]?.giorno)}</span></div>
      </div>

      {cantoni.length > 0 && (
        <div>
          <span className={etichetta}>{a.stDove}</span>
          <div className="grid gap-2.5">
            {cantoni.map(c => (
              <div key={c.cantone} className="grid grid-cols-[minmax(70px,150px)_1fr_32px] gap-3 items-center font-sans text-[14px] text-ink">
                <span className="truncate">{c.cantone}</span>
                <div className="h-2.5 rounded-full bg-line/60 overflow-hidden"><div className="h-full rounded-full bg-green-600" style={{ width: `${(c.n / maxC) * 100}%` }} /></div>
                <span className="text-right font-semibold tabular-nums">{c.n}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <span className={etichetta}>{a.stUltime}</span>
        {ultime.length === 0 ? <p className="font-sans text-[15px] text-corpo">{a.stNessuna}</p> : (
          <div className="divide-y divide-line">
            {ultime.map((u, k) => {
              const dove = [u.citta, u.regione].filter(Boolean).join(', ')
              const chi = [u.genere && i.generi[u.genere], u.eta && `${u.eta} ${i.anni}`].filter(Boolean).join(', ')
              return (
                <div key={k} className="flex items-center gap-3.5 py-3">
                  <div className="w-10 h-10 rounded-full bg-line/60 flex-none flex items-center justify-center font-cooper font-bold text-[12px] text-corpo">{u.regione || '·'}</div>
                  <div className="min-w-0 flex-1">
                    <div className="font-sans font-semibold text-[15px] text-ink">
                      {dove || a.stIgnota}
                      {u.scheda && <span className="ml-2 inline-block rounded-full bg-green-600/10 text-green-700 dark:text-[rgb(var(--ev-verde-testo))] font-sans font-semibold text-[12px] px-2.5 py-0.5">{a.stScheda}</span>}
                    </div>
                    {chi && <div className="font-sans text-[13px] text-meta">{chi}</div>}
                  </div>
                  <span className="meta-text !text-[12px] flex-none">{dataBreve(u.quando, lang)}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
