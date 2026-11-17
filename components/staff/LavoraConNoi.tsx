'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { imgW } from '@/lib/img'
import type { Lang } from '@/lib/i18n'
import { TESTI_LAVORA, STATO_L, LINGUE_L, RUOLI_L, type TestiLavora } from './testi'

// «Lavora con noi agli eventi»: stand, flyer, foto, interviste. Il membro del sito compila
// una volta il profilo e si candida ai singoli eventi, scegliendo il compenso in denaro
// oppure un biglietto omaggio (N turni, decisi dallo staff per ogni evento).
// La tariffa oraria NON va mostrata: chi viene confermato la riceve per email.
// Dati e regole: my.tuttoitalia.ch/api/pubblico/staff. Gestione: my.tuttoitalia.ch/admin/staff.
// Quattro lingue (prop lang): testi in ./testi.ts. Ruoli, lingue e stati viaggiano verso l'API
// sempre col valore italiano; si traduce solo l'etichetta mostrata.
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Ev = { id: string; title: string; date: string | null; orario: string | null; location: string | null; venue: string | null; poster_url: string | null; staff_tipi: string[] | null; staff_biglietto_turni: number | null; staff_biglietto_valore: number | null }
type Profilo = { nome: string; cognome: string; telefono: string; citta: string; data_nascita: string; ruoli: string[]; lingue: string[]; esperienza: string; portfolio_url: string; pagamento: string; iban: string; twint: string; stato?: string }
type Cand = { id: string; event_id: string; ruolo: string; compenso: 'denaro' | 'biglietto'; biglietto_event_id: string | null; stato: string; ore: number; pagato: boolean; evento: Ev | null }
type Progresso = { biglietto_event_id: string; svolti: number; prenotati: number; richiesti: number | null; consegnato: boolean; evento: { title: string; date: string | null } | null }
type Dati = { oreTurno: number; ruoli: string[]; eventi: Ev[]; biglietti: Ev[]; profilo?: Profilo | null; candidature?: Cand[]; progressi?: Progresso[] }

const LINGUE = ['Italiano', 'Tedesco', 'Francese', 'Inglese', 'Spagnolo']
const vuoto: Profilo = { nome: '', cognome: '', telefono: '', citta: '', data_nascita: '', ruoli: [], lingue: [], esperienza: '', portfolio_url: '', pagamento: '', iban: '', twint: '' }
const dataIt = (d?: string | null) => d ? d.slice(0, 10).split('-').reverse().join('.') : ''
const quando = (e: Ev) => [dataIt(e.date), e.orario?.slice(0, 5)].filter(Boolean).join(', ')
const dove = (e: Ev) => [e.location, e.venue].filter(Boolean).join(' · ')
const accedi = (modo: 'login' | 'registra') => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: modo }))
// IBAN e TWINT in due campi (17.11.2026): con un solo campo «IBAN o TWINT» c'era chi metteva il
// telefono credendo di aver dato l'IBAN. L'IBAN si controlla qui (modulo 97) e di nuovo nell'API.
// solo lettere e cifre: anche gli spazi invisibili copiati dall'app della banca e «IBAN» davanti
const ibanPulito = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^IBAN/, '')
// nel riepilogo: paese, controllo e ultime 4 cifre (CH23 •••• 8664)
const ibanCoperto = (v: string) => { const s = ibanPulito(v); return `${s.slice(0, 4)} •••• ${s.slice(-4)}` }
function ibanValido(v: string) {
  const s = ibanPulito(v)
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s)) return false
  if ((s.startsWith('CH') || s.startsWith('LI')) && s.length !== 21) return false
  let resto = 0
  for (const c of (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, x => String(x.charCodeAt(0) - 55))) resto = (resto * 10 + Number(c)) % 97
  return resto === 1
}
const ibanAGruppi = (v: string) => ibanPulito(v).replace(/(.{4})/g, '$1 ').trim()
const campo = 'w-full h-11 border border-line rounded-[12px] px-3.5 bg-[#f4f2ed] dark:bg-white/5 text-ink text-[16px] focus:outline-none focus:border-ink focus:bg-card'
const etichetta = 'block text-[11.5px] font-bold uppercase tracking-[.08em] text-meta mb-1.5'
const bottone = 'inline-flex items-center justify-center h-[42px] rounded-full bg-primary text-white font-sans font-bold text-[14.5px] px-5 disabled:opacity-50 hover:brightness-95'

export default function LavoraConNoi({ lang = 'it' }: { lang?: Lang }) {
  const t = TESTI_LAVORA[lang]
  const STATO = STATO_L[lang]
  const ruoloL = (r: string) => RUOLI_L[lang][r]?.nome ?? r
  const [membro, setMembro] = useState<Membro>(null)
  const [dati, setDati] = useState<Dati | null>(null)
  const [errore, setErrore] = useState('')
  const [modificaProfilo, setModificaProfilo] = useState(false)

  const carica = useCallback(async () => {
    const m = leggiMembro()
    setMembro(m)
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/staff`, { headers: m ? { Authorization: `Bearer ${m.token}` } : {} })
      if (r.status === 401 && m) { salvaMembro(null); return }
      if (!r.ok) throw new Error()
      setDati(await r.json())
    } catch { setErrore(t.erroreCarica) }
  }, [t])

  useEffect(() => {
    carica()
    window.addEventListener('membro', carica)
    return () => window.removeEventListener('membro', carica)
  }, [carica])

  async function chiama(metodo: 'PUT' | 'POST' | 'DELETE', body?: unknown, qs = '') {
    const m = leggiMembro()
    if (!m) { accedi('login'); throw new Error(t.accedi) }
    const r = await fetch(`${ADMIN}/api/pubblico/staff${qs}`, {
      method: metodo, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${m.token}` },
      body: body ? JSON.stringify(body) : undefined,
    })
    const j = await r.json().catch(() => ({}))
    // sessione scaduta: si riapre l'accesso e quello che e' stato scritto nel modulo resta li'
    if (r.status === 401) { accedi('login'); throw new Error(t.sessioneScaduta) }
    if (!r.ok) throw new Error(j.error || t.nonRiuscita)
    await carica()
    return j
  }

  const ore = dati?.oreTurno ?? 2
  const profilo = dati?.profilo
  const candidature = dati?.candidature ?? []

  return (
    <div className="container-tt py-8 sm:py-10 max-w-[1080px]">
      <section className="relative overflow-hidden rounded-2xl bg-night text-white px-6 py-10 sm:px-12 sm:py-14">
        <div aria-hidden className="absolute -right-24 -top-24 w-[340px] h-[340px] rounded-full bg-primary/25 blur-3xl" />
        <div className="relative max-w-[680px]">
          <div className="font-cooper font-bold uppercase tracking-[.14em] text-[12px] text-[#ff8a8a]">{t.occhiello}</div>
          <h1 className="font-cooper font-bold text-[34px] sm:text-[52px] leading-[1.05] mt-3">{t.h1}</h1>
          <p className="text-[17px] sm:text-[19px] leading-[1.55] text-white/85 mt-4">
            {t.intro1}
            {' '}{t.intro2}
          </p>
          <div className="flex flex-wrap gap-2 mt-6">
            {[t.chipOre(ore), t.chipCompenso, t.chipAccount].map(x => (
              <span key={x} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[14px]">{x}</span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 mt-8">
            {!membro ? <>
              <button type="button" className="rounded-full bg-primary text-white font-cooper font-semibold text-[16px] px-6 py-3 hover:brightness-110" onClick={() => accedi('registra')}>{t.candidatiOra}</button>
              <button type="button" className="rounded-full border border-white/60 text-white font-cooper font-semibold text-[16px] px-6 py-3 hover:bg-white/10" onClick={() => accedi('login')}>{t.hoAccount}</button>
            </> : (
              <a href="#eventi" className="rounded-full bg-primary text-white font-cooper font-semibold text-[16px] px-6 py-3 hover:brightness-110">{t.vediEventi}</a>
            )}
          </div>
          {!membro && <p className="text-[14px] text-white/70 mt-4">{t.serveAccount}</p>}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[28px]">{t.chiCerchiamo}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
          {(dati?.ruoli?.length ? dati.ruoli : Object.keys(RUOLI_INFO)).map(r => {
            const info = { icona: RUOLI_INFO[r]?.icona ?? 'stella', testo: RUOLI_L[lang][r]?.testo ?? '' }
            return (
              <div key={r} className="rounded-xl border border-line bg-card p-5 flex gap-4">
                <span className="shrink-0 w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center"><Icona nome={info.icona} /></span>
                <div>
                  <div className="font-cooper font-bold text-ink text-[17px] leading-snug">{ruoloL(r)}</div>
                  {info.testo && <p className="text-corpo text-[15px] leading-[22px] mt-1">{info.testo}</p>}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Riquadro «Un compenso per ogni turno / Oppure un biglietto omaggio» tolto (Cirano, 21.10.2026) */}

      <section className="mt-12">
        <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[28px]">{t.comeFunziona}</h2>
        <ol className="grid md:grid-cols-3 gap-4 mt-5">
          {t.passi.map(([tit, d], i) => (
            <li key={tit} className="rounded-xl bg-line/40 p-5">
              <span className="font-cooper font-bold text-primary text-[32px] leading-none">{i + 1}</span>
              <div className="font-cooper font-bold text-ink text-[18px] mt-3">{tit}</div>
              <p className="text-corpo text-[15px] leading-[22px] mt-1">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Compatto (21.10.2026): a sinistra il profilo e le candidature, a destra gli eventi in cui
          cerchiamo staff. Senza account gli eventi stanno da soli, a tutta larghezza. */}
      <div className={`mt-12 grid gap-8 items-start ${membro ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]' : ''}`}>
        {membro && <div className="min-w-0">
      {errore && <p className="mb-4 text-red-600">{errore}</p>}

      {membro && dati && (!profilo || modificaProfilo) && (
        <ModuloProfilo t={t} lang={lang} iniziale={profilo ? { ...vuoto, ...nonNulli(profilo) } : vuoto} ruoli={dati.ruoli} nuovo={!profilo}
          onSalva={async p => { await chiama('PUT', p); setModificaProfilo(false) }} onAnnulla={profilo ? () => setModificaProfilo(false) : undefined} />
      )}

      {membro && profilo && !modificaProfilo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-line bg-card p-4">
          <div>
            <div className="font-semibold text-ink">{profilo.nome} {profilo.cognome}</div>
            <div className="text-corpo text-[14px]">{[profilo.telefono, profilo.citta, profilo.ruoli?.map(ruoloL).join(', ')].filter(Boolean).join(' · ')}</div>
            {/* cosa e' salvato davvero (riletto dal server dopo il salvataggio), 17.11.2026 */}
            {profilo.iban
              ? <div className="text-corpo text-[14px]">IBAN <span className="font-mono">{ibanCoperto(profilo.iban)}</span>{profilo.twint ? ` · TWINT ${profilo.twint}` : ''}</div>
              : <button type="button" onClick={() => setModificaProfilo(true)} className="text-primary text-[14px] font-semibold underline mt-1">{t.ibanManca}</button>}
          </div>
          <button type="button" className="text-[14px] underline text-ink" onClick={() => setModificaProfilo(true)}>{t.modificaProfilo}</button>
        </div>
      )}

      {membro && profilo && (dati?.progressi?.length ?? 0) > 0 && (
        <section className="mt-10">
          <h2 className="font-cooper font-bold text-ink text-[22px] mb-3">{t.tuoiBiglietti}</h2>
          <div className="space-y-2">
            {dati!.progressi!.map(p => (
              <div key={p.biglietto_event_id} className="rounded-lg border border-line p-4">
                <div className="font-semibold text-ink">{p.evento?.title} <span className="text-corpo font-normal">{dataIt(p.evento?.date)}</span></div>
                <div className="text-[15px] text-corpo mt-1">
                  {p.consegnato ? t.consegnato
                    : p.richiesti && p.svolti >= p.richiesti ? t.completato
                    : t.progresso(p.svolti, p.richiesti, p.prenotati)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {membro && profilo && candidature.length > 0 && (
        <section className="mt-10">
          <h2 className="font-cooper font-bold text-ink text-[22px] mb-3">{t.tueCandidature}</h2>
          <div className="divide-y divide-line border-y border-line">
            {candidature.map(c => (
              <div key={c.id} className="py-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                <div className="min-w-[220px] flex-1">
                  <div className="font-semibold text-ink">{c.evento?.title}</div>
                  <div className="text-corpo text-[14px]">{c.evento ? `${quando(c.evento)} · ${dove(c.evento)}` : ''}</div>
                  <div className="text-corpo text-[14px]">{ruoloL(c.ruolo)} · {c.compenso === 'denaro' ? `${t.denaro}${c.pagato ? t.pagato : ''}` : t.biglietto}</div>
                </div>
                <span className="text-[14px] font-semibold text-ink">{STATO[c.stato] ?? c.stato}</span>
                {(c.stato === 'inviata' || c.stato === 'accettata') && (
                  <button type="button" className="text-[13px] underline text-corpo"
                    onClick={() => { if (confirm(t.confermaRitira)) chiama('DELETE', undefined, `?id=${c.id}`).catch(e => alert(e.message)) }}>{t.ritira}</button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

        </div>}
      <section className={membro ? 'lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)]' : ''}>
        <h2 id="eventi" className="scroll-mt-24 font-sans font-extrabold text-ink text-[22px] sm:text-[24px] tracking-[-.02em] mb-3">{t.eventiStaff}</h2>
        {!dati ? <p className="text-corpo">…</p>
          : dati.eventi.length === 0 ? <p className="text-corpo">{t.nessunEvento}</p>
          : (
            <div className="space-y-3">
              {dati.eventi.map(e => (
                <EventoAperto key={e.id} t={t} STATO={STATO} ruoloL={ruoloL} ev={e} ruoli={e.staff_tipi?.length ? e.staff_tipi : dati.ruoli} biglietti={dati.biglietti}
                  gia={candidature.find(c => c.event_id === e.id && c.stato !== 'ritirata')}
                  puo={!!membro && !!profilo}
                  senzaIban={!!profilo && !profilo.iban} onAggiungiIban={() => { setModificaProfilo(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                  onCandidati={b => chiama('POST', { event_id: e.id, ...b })} />
              ))}
            </div>
          )}
      </section>
      </div>
    </div>
  )
}

// Ruoli: icona per la sezione «Chi cerchiamo» (nomi come RUOLI_STAFF del gestionale; nome e
// descrizione tradotti in ./testi.ts, RUOLI_L).
const RUOLI_INFO: Record<string, { icona: string }> = {
  'Fotografo per stand e ospiti': { icona: 'foto' },
  'Hostess per flyering': { icona: 'flyer' },
  'Videomaker per Instagram': { icona: 'video' },
  'Fotografo per concerto': { icona: 'musica' },
  'Promoter per social': { icona: 'megafono' },
  'Intervistatore': { icona: 'microfono' },
}

const PERCORSI: Record<string, string> = {
  foto: 'M4 8h3l2-3h6l2 3h3v11H4z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  flyer: 'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7',
  video: 'M3 7h12v10H3z M15 10l6-3v10l-6-3',
  musica: 'M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  megafono: 'M3 10v4h4l8 5V5L7 10z M18 9a4 4 0 0 1 0 6',
  microfono: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M5 11a7 7 0 0 0 14 0 M12 18v3',
  compenso: 'M3 7h18v10H3z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 10v4 M18 10v4',
  biglietto: 'M3 8V6h18v2a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v2H3v-2a2 2 0 0 0 0-4 2 2 0 0 0 0-4z M14 6v12',
  stella: 'M12 3l2.7 5.6 6.3.9-4.5 4.4 1 6.1L12 17l-5.5 3 1-6.1L3 9.5l6.3-.9z',
}
function Icona({ nome }: { nome: string }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={PERCORSI[nome] ?? PERCORSI.stella} /></svg>
}

function nonNulli(p: Profilo): Partial<Profilo> {
  return Object.fromEntries(Object.entries(p).filter(([, v]) => v != null)) as Partial<Profilo>
}

function ModuloProfilo({ t, lang, iniziale, ruoli, nuovo, onSalva, onAnnulla }: { t: TestiLavora; lang: Lang; iniziale: Profilo; ruoli: string[]; nuovo: boolean; onSalva: (p: Profilo) => Promise<void>; onAnnulla?: () => void }) {
  const [p, setP] = useState(iniziale)
  const [invio, setInvio] = useState(false)
  const [err, setErr] = useState('')
  const set = <K extends keyof Profilo>(k: K, v: Profilo[K]) => setP(x => ({ ...x, [k]: v }))
  const alterna = (k: 'ruoli' | 'lingue', v: string) => set(k, p[k].includes(v) ? p[k].filter(x => x !== v) : [...p[k], v])
  async function invia(e: FormEvent) {
    e.preventDefault(); setErr('')
    if (p.iban.trim() && !ibanValido(p.iban)) { setErr(t.ibanNonValido); return }
    setInvio(true)
    try { await onSalva(p) } catch (x) { setErr((x as Error).message) } finally { setInvio(false) }
  }
  return (
    <form onSubmit={invia} className="rounded-[18px] border border-line bg-card p-5 sm:p-6 space-y-4">
      <div>
        <h2 className="font-sans font-extrabold text-ink text-[22px] tracking-[-.02em]">{nuovo ? t.profiloNuovo : t.modificaProfilo}</h2>
        {nuovo && <p className="text-corpo text-[14px] mt-0.5">{t.unaVolta}</p>}
      </div>
      <div className="grid sm:grid-cols-2 gap-x-3 gap-y-3">
        <label><span className={etichetta}>{t.nome}</span><input required value={p.nome} onChange={e => set('nome', e.target.value)} className={campo} /></label>
        <label><span className={etichetta}>{t.cognome}</span><input required value={p.cognome} onChange={e => set('cognome', e.target.value)} className={campo} /></label>
        <label><span className={etichetta}>{t.telefono}</span><input required type="tel" value={p.telefono} onChange={e => set('telefono', e.target.value)} className={campo} /></label>
        <label><span className={etichetta}>{t.dove}</span><input value={p.citta} onChange={e => set('citta', e.target.value)} placeholder={t.dovePh} className={campo} /></label>
        <label><span className={etichetta}>{t.nascita}</span><input type="date" value={p.data_nascita} onChange={e => set('data_nascita', e.target.value)} className={campo} /></label>
        <label><span className={etichetta}>{t.twint}</span><input type="tel" value={p.twint} onChange={e => set('twint', e.target.value)} placeholder="079 123 45 67" className={campo} /></label>
        <label className="sm:col-span-2"><span className={etichetta}>{t.iban}</span>
          <input value={p.iban} onChange={e => set('iban', e.target.value)} onBlur={e => ibanValido(e.target.value) && set('iban', ibanAGruppi(e.target.value))}
            placeholder="CH00 0000 0000 0000 0000 0" autoComplete="off" spellCheck={false} className={`${campo} font-mono`} />
          <span className="block text-corpo text-[13px] mt-1">{t.ibanAiuto}</span>
        </label>
      </div>
      <div>
        <span className={etichetta}>{t.cosaFare}</span>
        <div className="flex flex-wrap gap-2">
          {ruoli.map(r => (
            <button key={r} type="button" onClick={() => alterna('ruoli', r)} aria-pressed={p.ruoli.includes(r)}
              className={`rounded-full border px-3 h-[34px] text-[13.5px] font-semibold ${p.ruoli.includes(r) ? 'bg-ink text-white border-ink' : 'border-line text-ink hover:border-ink'}`}>{RUOLI_L[lang][r]?.nome ?? r}</button>
          ))}
        </div>
      </div>
      <div>
        <span className={etichetta}>{t.lingue}</span>
        <div className="flex flex-wrap gap-2">
          {LINGUE.map(l => (
            <button key={l} type="button" onClick={() => alterna('lingue', l)} aria-pressed={p.lingue.includes(l)}
              className={`rounded-full border px-3 h-[34px] text-[13.5px] font-semibold ${p.lingue.includes(l) ? 'bg-ink text-white border-ink' : 'border-line text-ink hover:border-ink'}`}>{LINGUE_L[lang][l] ?? l}</button>
          ))}
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
      <label className="block"><span className={etichetta}>{t.esperienza}</span><textarea rows={2} value={p.esperienza} onChange={e => set('esperienza', e.target.value)} placeholder={t.esperienzaPh} className={`${campo} h-auto py-2.5`} /></label>
      <label className="block"><span className={etichetta}>{t.portfolio}</span><input value={p.portfolio_url} onChange={e => set('portfolio_url', e.target.value)} placeholder="https://" className={campo} /></label>
      </div>
      {err && <p className="text-red-600 text-[14px]">{err}</p>}
      <div className="flex gap-3 items-center">
        <button type="submit" disabled={invio} className={bottone}>{invio ? t.salvataggio : t.salva}</button>
        {onAnnulla && <button type="button" onClick={onAnnulla} className="text-[14px] underline text-corpo">{t.annulla}</button>}
      </div>
    </form>
  )
}

function EventoAperto({ t, STATO, ruoloL, ev, ruoli, biglietti, gia, puo, onCandidati, senzaIban, onAggiungiIban }: {
  t: TestiLavora; STATO: Record<string, string>; ruoloL: (r: string) => string
  ev: Ev; ruoli: string[]; biglietti: Ev[]; gia?: Cand; puo: boolean; senzaIban?: boolean; onAggiungiIban?: () => void
  onCandidati: (b: { ruolo: string; compenso: 'denaro' | 'biglietto'; biglietto_event_id?: string; messaggio?: string }) => Promise<unknown>
}) {
  const [apri, setApri] = useState(false)
  const [ruolo, setRuolo] = useState(ruoli[0] || '')
  const [compenso, setCompenso] = useState<'denaro' | 'biglietto'>('denaro')
  const [biglietto, setBiglietto] = useState(biglietti[0]?.id || '')
  const [messaggio, setMessaggio] = useState('')
  const [invio, setInvio] = useState(false)
  const [esito, setEsito] = useState('')
  async function invia(e: FormEvent) {
    e.preventDefault(); setEsito(''); setInvio(true)
    try {
      await onCandidati({ ruolo, compenso, biglietto_event_id: compenso === 'biglietto' ? biglietto : undefined, messaggio: messaggio || undefined })
      setApri(false)
    } catch (x) { setEsito((x as Error).message) } finally { setInvio(false) }
  }
  return (
    <div className="rounded-[18px] border border-line bg-card p-3.5 sm:p-4 flex gap-3.5 hover:border-ink transition-colors">
      {ev.poster_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imgW(ev.poster_url, 240)} alt="" loading="lazy" className="w-[64px] h-[80px] object-cover rounded-[10px] shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <div className="font-sans font-extrabold text-ink text-[17px] leading-tight tracking-[-.01em]">{ev.title}</div>
        <div className="text-corpo text-[13.5px] mt-0.5">{quando(ev)} · {dove(ev)}</div>
        <div className="text-meta text-[13px] mt-1">{t.cerchiamo}{ruoli.map(ruoloL).join(', ')}</div>
        {ev.staff_biglietto_turni ? <div className="text-corpo text-[14px]">{t.bigliettoEvento(ev.staff_biglietto_turni)}</div> : null}
        {gia ? <p className="mt-2 text-[14px] font-semibold text-ink">{t.giaCandidato}{STATO[gia.stato] ?? gia.stato}</p>
          : !apri ? (
            <button type="button" className={`${bottone} mt-3`} onClick={() => puo ? setApri(true) : (leggiMembro() ? window.scrollTo({ top: 0, behavior: 'smooth' }) : accedi('registra'))}>{t.candidati}</button>
          ) : (
            <form onSubmit={invia} className="mt-3 space-y-3">
              <label className="block"><span className={etichetta}>{t.ruolo}</span>
                <select value={ruolo} onChange={e => setRuolo(e.target.value)} className={campo}>{ruoli.map(r => <option key={r} value={r}>{ruoloL(r)}</option>)}</select>
              </label>
              <fieldset>
                <span className={etichetta}>{t.compenso}</span>
                <label className="flex items-center gap-2 text-[15px] text-ink"><input type="radio" checked={compenso === 'denaro'} onChange={() => setCompenso('denaro')} /> {t.denaroOpz}</label>
                {biglietti.length > 0 && <label className="flex items-center gap-2 text-[15px] text-ink"><input type="radio" checked={compenso === 'biglietto'} onChange={() => setCompenso('biglietto')} /> {t.bigliettoOpz}</label>}
              </fieldset>
              {compenso === 'biglietto' && (
                <label className="block"><span className={etichetta}>{t.qualeEvento}</span>
                  <select value={biglietto} onChange={e => setBiglietto(e.target.value)} className={campo}>
                    {biglietti.map(b => <option key={b.id} value={b.id}>{b.title} · {dataIt(b.date)} · {b.location}: {b.staff_biglietto_turni} {t.turni(b.staff_biglietto_turni ?? 0)}{b.staff_biglietto_valore ? ` ${t.valore(b.staff_biglietto_valore)}` : ''}</option>)}
                  </select>
                  <span className="block text-corpo text-[13px] mt-1">{t.ogniTurno}</span>
                </label>
              )}
              {compenso === 'denaro' && senzaIban && (
                <p className="text-[14px] text-ink rounded-[12px] bg-primary/10 px-3 py-2">{t.ibanPerCompenso}{' '}
                  <button type="button" onClick={onAggiungiIban} className="font-semibold underline">{t.ibanAggiungi}</button></p>
              )}
              <label className="block"><span className={etichetta}>{t.messaggio}</span><textarea rows={2} value={messaggio} onChange={e => setMessaggio(e.target.value)} className={campo} /></label>
              {esito && <p className="text-red-600 text-[14px]">{esito}</p>}
              <div className="flex gap-3 items-center">
                <button type="submit" disabled={invio || !ruolo || (compenso === 'biglietto' && !biglietto)} className={bottone}>{invio ? t.invio : t.inviaCand}</button>
                <button type="button" onClick={() => setApri(false)} className="text-[14px] underline text-corpo">{t.annulla}</button>
              </div>
            </form>
          )}
      </div>
    </div>
  )
}
