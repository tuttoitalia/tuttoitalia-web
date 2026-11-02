'use client'

// Schede community dell'area account: I miei annunci, Messaggi, Membership.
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

const box = 'rounded-2xl border border-line bg-card p-5 sm:p-6'
const PAGINA_TIPO: Record<string, string> = { lavoro: 'lavoro/cerco', mercatino: 'mercatino', immobiliare: 'immobiliare', casa_vacanza: 'immobiliare' }

export function MieiAnnunci({ lang }: { lang: Lang }) {
  const t = TC[lang] || TC.it
  const [lista, setLista] = useState<Annuncio[] | null>(null)
  const [modifica, setModifica] = useState<Annuncio | null>(null)
  const [msg, setMsg] = useState('')

  const carica = useCallback(() => { api('annunci?miei=1').then(r => setLista(r.dati.annunci || [])).catch(() => setLista([])) }, [])
  useEffect(() => { carica() }, [carica])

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
      </div>
      {msg && <p className="text-[13px] text-green-600">{msg}</p>}
      {!lista.length && <div className={box}><p className="text-corpo">{t.acc.nessunAnnuncio}</p></div>}
      {lista.map(a => {
        const scaduto = a.stato === 'pubblicato' && a.scade_at && new Date(a.scade_at) < new Date()
        const stato = scaduto ? 'scaduto' : a.stato || 'in_attesa'
        const colore = stato === 'pubblicato' ? 'bg-green-100 text-green-700' : stato === 'rifiutato' || stato === 'scaduto' ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-meta'
        return (
          <div key={a.id} className={`${box} flex gap-4`}>
            {a.foto?.[0] && /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.foto[0]} alt="" className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[12px] font-cooper font-semibold px-2.5 py-1 rounded-full ${colore}`}>{t.stati[stato]}</span>
                <span className="meta-text !text-[12px]">{t.tipi[a.tipo].titolo}</span>
              </div>
              <a href={`${home}${PAGINA_TIPO[a.tipo]}?id=${a.id}`} className="block font-cooper font-semibold text-ink text-[16px] leading-snug hover:text-primary mt-1.5">{a.titolo}</a>
              <div className="font-sans text-[13px] text-meta mt-0.5">
                {[formatPrezzo(a.prezzo, a.valuta, a.prezzo_unita, t.perUnita), a.visite ? `${a.visite} ${t.visite}` : null, a.scade_at && stato === 'pubblicato' ? `${t.scade} ${dataBreve(a.scade_at, lang)}` : null].filter(Boolean).join(' · ')}
              </div>
              {a.nota_moderazione && <p className="font-sans text-[13px] text-primary mt-1">{t.acc.nota}: {a.nota_moderazione}</p>}
              <div className="flex flex-wrap gap-4 mt-2 font-sans text-[13px]">
                <button type="button" onClick={() => apriModifica(a)} className="text-primary hover:underline">{t.modifica}</button>
                {(stato === 'pubblicato' || stato === 'scaduto') && <button type="button" onClick={() => rinnova(a)} className="text-primary hover:underline">{t.rinnova}</button>}
                <button type="button" onClick={() => ritira(a)} className="text-meta hover:text-primary">{t.ritira}</button>
              </div>
            </div>
          </div>
        )
      })}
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

export function Membership({ lang }: { lang: Lang }) {
  const t = TC[lang] || TC.it
  const a = t.acc
  const [s, setS] = useState<{ attivo: boolean; gestibile: boolean; disponibile: boolean } | null>(null)
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [appena, setAppena] = useState(false)

  useEffect(() => {
    const sid = new URLSearchParams(window.location.search).get('session_id')
    api(`membership${sid ? `?session_id=${encodeURIComponent(sid)}` : ''}`).then(r => {
      setS({ attivo: !!r.dati.attivo, gestibile: !!r.dati.gestibile, disponibile: !!r.dati.disponibile })
      if (sid && r.dati.attivo) setAppena(true)
    }).catch(() => setS({ attivo: false, gestibile: false, disponibile: false }))
  }, [])

  async function vai(azione: 'checkout' | 'portale') {
    setBusy(true); setErr('')
    const r = await api('membership', { method: 'POST', body: JSON.stringify({ azione, lang }) }).catch(() => null)
    if (r?.ok && r.dati.url) { window.location.href = r.dati.url; return }
    setBusy(false); setErr(r?.dati?.error || t.errGen)
  }

  if (!s) return <div className="text-meta">…</div>
  return (
    <div className={box}>
      {appena && <p className="font-cooper font-semibold text-green-700 text-[16px] mb-3">{a.attivato}</p>}
      <div className="font-cooper font-bold text-ink text-[20px]">{s.attivo ? a.pianoMembro : a.pianoGratis}</div>
      <p className="font-sans text-[15px] leading-6 text-corpo mt-2">{s.attivo ? a.membroDesc : a.gratisDesc}</p>
      <div className="flex flex-wrap items-center gap-3 mt-5">
        {s.attivo
          ? s.gestibile && <button type="button" onClick={() => vai('portale')} disabled={busy} className={btnVuoto}>{a.gestisci}</button>
          : s.disponibile
            ? <button type="button" onClick={() => vai('checkout')} disabled={busy} className={btnPieno}>{a.diventa}</button>
            : <p className="font-sans text-[14px] text-meta">{a.nonDisponibile}</p>}
        <a href={`${HOME_HREF[lang]}membri#piani`} className="font-sans text-[14px] text-primary hover:underline">{a.vantaggi}</a>
      </div>
      {!s.attivo && <p className="font-sans text-[13px] text-meta mt-4">{a.membroDesc}</p>}
      {err && <p className="text-[13px] text-primary mt-3">{err}</p>}
    </div>
  )
}
