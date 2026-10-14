'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { imgW } from '@/lib/img'

// «Lavora con noi agli eventi»: stand, flyer, foto, interviste. Il membro del sito compila
// una volta il profilo e si candida ai singoli eventi, scegliendo il compenso in denaro
// oppure un biglietto omaggio (N turni, decisi dallo staff per ogni evento).
// La tariffa oraria NON va mostrata: chi viene confermato la riceve per email.
// Dati e regole: my.tuttoitalia.ch/api/pubblico/staff. Gestione: my.tuttoitalia.ch/admin/staff.
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Ev = { id: string; title: string; date: string | null; orario: string | null; location: string | null; venue: string | null; poster_url: string | null; staff_tipi: string[] | null; staff_biglietto_turni: number | null; staff_biglietto_valore: number | null }
type Profilo = { nome: string; cognome: string; telefono: string; citta: string; data_nascita: string; ruoli: string[]; lingue: string[]; esperienza: string; portfolio_url: string; pagamento: string; stato?: string }
type Cand = { id: string; event_id: string; ruolo: string; compenso: 'denaro' | 'biglietto'; biglietto_event_id: string | null; stato: string; ore: number; pagato: boolean; evento: Ev | null }
type Progresso = { biglietto_event_id: string; svolti: number; prenotati: number; richiesti: number | null; consegnato: boolean; evento: { title: string; date: string | null } | null }
type Dati = { oreTurno: number; ruoli: string[]; eventi: Ev[]; biglietti: Ev[]; profilo?: Profilo | null; candidature?: Cand[]; progressi?: Progresso[] }

const LINGUE = ['Italiano', 'Tedesco', 'Francese', 'Inglese', 'Spagnolo']
const STATO: Record<string, string> = { inviata: 'In attesa di conferma', accettata: 'Confermata: ci vediamo all\'evento', rifiutata: 'Non selezionata questa volta', ritirata: 'Ritirata', svolta: 'Svolta, grazie!', assente: 'Assente' }
const vuoto: Profilo = { nome: '', cognome: '', telefono: '', citta: '', data_nascita: '', ruoli: [], lingue: [], esperienza: '', portfolio_url: '', pagamento: '' }
const dataIt = (d?: string | null) => d ? d.slice(0, 10).split('-').reverse().join('.') : ''
const quando = (e: Ev) => [dataIt(e.date), e.orario?.slice(0, 5)].filter(Boolean).join(', ')
const dove = (e: Ev) => [e.location, e.venue].filter(Boolean).join(' · ')
const accedi = (modo: 'login' | 'registra') => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: modo }))
const campo = 'w-full border border-line rounded-lg px-3 py-2 bg-transparent text-ink text-[15px]'
const etichetta = 'block text-[13px] font-semibold text-ink mb-1'
const bottone = 'rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-5 py-2.5 disabled:opacity-50'

export default function LavoraConNoi() {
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
    } catch { setErrore('Al momento la pagina non è disponibile, riprova più tardi.') }
  }, [])

  useEffect(() => {
    carica()
    window.addEventListener('membro', carica)
    return () => window.removeEventListener('membro', carica)
  }, [carica])

  async function chiama(metodo: 'PUT' | 'POST' | 'DELETE', body?: unknown, qs = '') {
    const m = leggiMembro()
    if (!m) { accedi('login'); throw new Error('Accedi per continuare') }
    const r = await fetch(`${ADMIN}/api/pubblico/staff${qs}`, {
      method: metodo, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${m.token}` },
      body: body ? JSON.stringify(body) : undefined,
    })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(j.error || 'Operazione non riuscita')
    await carica()
    return j
  }

  const ore = dati?.oreTurno ?? 2
  const profilo = dati?.profilo
  const candidature = dati?.candidature ?? []

  return (
    <div className="container-tt py-8 sm:py-10 max-w-[1080px]">
      <section className="relative overflow-hidden rounded-2xl bg-night text-white px-6 py-10 sm:px-12 sm:py-14">
        <div aria-hidden className="absolute inset-y-0 right-0 w-[6px] sm:w-[10px] flex flex-col">
          <span className="flex-1 bg-brand-green" /><span className="flex-1 bg-white" /><span className="flex-1 bg-brand-red" />
        </div>
        <div aria-hidden className="absolute -right-24 -top-24 w-[340px] h-[340px] rounded-full bg-primary/25 blur-3xl" />
        <div className="relative max-w-[680px]">
          <div className="font-cooper font-bold uppercase tracking-[.14em] text-[12px] text-[#ff8a8a]">Staff eventi tuttoItalia</div>
          <h1 className="font-cooper font-bold text-[34px] sm:text-[52px] leading-[1.05] mt-3">Vivi i concerti italiani da dietro le quinte</h1>
          <p className="text-[17px] sm:text-[19px] leading-[1.55] text-white/85 mt-4">
            Ai concerti e agli eventi italiani in Svizzera di cui siamo media partner allestiamo lo stand, distribuiamo flyer, facciamo foto e interviste al pubblico.
            Cerchiamo persone con energia e voglia di esserci.
          </p>
          <div className="flex flex-wrap gap-2 mt-6">
            {[`Turni di circa ${ore} ore`, 'Compenso o biglietto omaggio', 'Account gratuito'].map(t => (
              <span key={t} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[14px]">{t}</span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 mt-8">
            {!membro ? <>
              <button type="button" className="rounded-full bg-primary text-white font-cooper font-semibold text-[16px] px-6 py-3 hover:brightness-110" onClick={() => accedi('registra')}>Candidati ora</button>
              <button type="button" className="rounded-full border border-white/60 text-white font-cooper font-semibold text-[16px] px-6 py-3 hover:bg-white/10" onClick={() => accedi('login')}>Ho già un account</button>
            </> : (
              <a href="#eventi" className="rounded-full bg-primary text-white font-cooper font-semibold text-[16px] px-6 py-3 hover:brightness-110">Vedi gli eventi aperti</a>
            )}
          </div>
          {!membro && <p className="text-[14px] text-white/70 mt-4">Per candidarti serve un account tuttoItalia: compili il profilo una volta sola e poi ti candidi agli eventi con un clic.</p>}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[28px]">Chi cerchiamo</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
          {(dati?.ruoli?.length ? dati.ruoli : Object.keys(RUOLI_INFO)).map(r => {
            const info = RUOLI_INFO[r] ?? { icona: 'stella', testo: '' }
            return (
              <div key={r} className="rounded-xl border border-line bg-card p-5 flex gap-4">
                <span className="shrink-0 w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center"><Icona nome={info.icona} /></span>
                <div>
                  <div className="font-cooper font-bold text-ink text-[17px] leading-snug">{r}</div>
                  {info.testo && <p className="text-corpo text-[15px] leading-[22px] mt-1">{info.testo}</p>}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mt-12 grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-line bg-card p-6">
          <span className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center"><Icona nome="compenso" /></span>
          <h3 className="font-cooper font-bold text-ink text-[20px] mt-4">Un compenso per ogni turno</h3>
          <p className="text-corpo text-[15px] leading-[23px] mt-2">Ogni turno di lavoro viene pagato dopo l&apos;evento. Le condizioni te le inviamo per email quando confermiamo la tua candidatura.</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-6">
          <span className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center"><Icona nome="biglietto" /></span>
          <h3 className="font-cooper font-bold text-ink text-[20px] mt-4">Oppure un biglietto omaggio</h3>
          <p className="text-corpo text-[15px] leading-[23px] mt-2">Scegli un concerto fra quelli indicati: per ognuno trovi quanti turni servono. Raggiunto il numero di turni, il biglietto è tuo.</p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[28px]">Come funziona</h2>
        <ol className="grid md:grid-cols-3 gap-4 mt-5">
          {[
            ['Crea il tuo profilo', 'Registrati gratis e racconta cosa ti piace fare, le lingue che parli e la tua esperienza.'],
            ['Candidati agli eventi', 'Scegli l\'evento, il ruolo e se preferisci il compenso o un biglietto omaggio.'],
            ['Vieni all\'evento', 'Quando confermiamo ricevi per email tutti i dettagli. Lo stato delle candidature lo vedi sempre qui.'],
          ].map(([t, d], i) => (
            <li key={t} className="rounded-xl bg-line/40 p-5">
              <span className="font-cooper font-bold text-primary text-[32px] leading-none">{i + 1}</span>
              <div className="font-cooper font-bold text-ink text-[18px] mt-3">{t}</div>
              <p className="text-corpo text-[15px] leading-[22px] mt-1">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {errore && <p className="mt-6 text-red-600">{errore}</p>}

      {membro && dati && (!profilo || modificaProfilo) && (
        <ModuloProfilo iniziale={profilo ? { ...vuoto, ...nonNulli(profilo) } : vuoto} ruoli={dati.ruoli} nuovo={!profilo}
          onSalva={async p => { await chiama('PUT', p); setModificaProfilo(false) }} onAnnulla={profilo ? () => setModificaProfilo(false) : undefined} />
      )}

      {membro && profilo && !modificaProfilo && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line p-4">
          <div>
            <div className="font-semibold text-ink">{profilo.nome} {profilo.cognome}</div>
            <div className="text-corpo text-[14px]">{[profilo.telefono, profilo.citta, profilo.ruoli?.join(', ')].filter(Boolean).join(' · ')}</div>
          </div>
          <button type="button" className="text-[14px] underline text-ink" onClick={() => setModificaProfilo(true)}>Modifica profilo</button>
        </div>
      )}

      {membro && profilo && (dati?.progressi?.length ?? 0) > 0 && (
        <section className="mt-10">
          <h2 className="font-cooper font-bold text-ink text-[22px] mb-3">I tuoi biglietti omaggio</h2>
          <div className="space-y-2">
            {dati!.progressi!.map(p => (
              <div key={p.biglietto_event_id} className="rounded-lg border border-line p-4">
                <div className="font-semibold text-ink">{p.evento?.title} <span className="text-corpo font-normal">{dataIt(p.evento?.date)}</span></div>
                <div className="text-[15px] text-corpo mt-1">
                  {p.consegnato ? 'Biglietto consegnato, buon concerto!'
                    : p.richiesti && p.svolti >= p.richiesti ? 'Hai completato i turni: ti contatteremo per il biglietto.'
                    : `Turni svolti ${p.svolti} di ${p.richiesti ?? '?'}${p.prenotati ? `, ${p.prenotati} in programma` : ''}.`}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {membro && profilo && candidature.length > 0 && (
        <section className="mt-10">
          <h2 className="font-cooper font-bold text-ink text-[22px] mb-3">Le tue candidature</h2>
          <div className="divide-y divide-line border-y border-line">
            {candidature.map(c => (
              <div key={c.id} className="py-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                <div className="min-w-[220px] flex-1">
                  <div className="font-semibold text-ink">{c.evento?.title}</div>
                  <div className="text-corpo text-[14px]">{c.evento ? `${quando(c.evento)} · ${dove(c.evento)}` : ''}</div>
                  <div className="text-corpo text-[14px]">{c.ruolo} · {c.compenso === 'denaro' ? `compenso in denaro${c.pagato ? ' (pagato)' : ''}` : 'biglietto omaggio'}</div>
                </div>
                <span className="text-[14px] font-semibold text-ink">{STATO[c.stato] ?? c.stato}</span>
                {(c.stato === 'inviata' || c.stato === 'accettata') && (
                  <button type="button" className="text-[13px] underline text-corpo"
                    onClick={() => { if (confirm('Vuoi ritirare la candidatura?')) chiama('DELETE', undefined, `?id=${c.id}`).catch(e => alert(e.message)) }}>Ritira</button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 id="eventi" className="scroll-mt-24 font-cooper font-bold text-ink text-[24px] sm:text-[28px] mb-4">Eventi in cui cerchiamo staff</h2>
        {!dati ? <p className="text-corpo">…</p>
          : dati.eventi.length === 0 ? <p className="text-corpo">Al momento non ci sono eventi aperti. Registrati e compila il profilo: ti scriveremo quando ce ne saranno.</p>
          : (
            <div className="space-y-4">
              {dati.eventi.map(e => (
                <EventoAperto key={e.id} ev={e} ruoli={e.staff_tipi?.length ? e.staff_tipi : dati.ruoli} biglietti={dati.biglietti}
                  gia={candidature.find(c => c.event_id === e.id && c.stato !== 'ritirata')}
                  puo={!!membro && !!profilo}
                  onCandidati={b => chiama('POST', { event_id: e.id, ...b })} />
              ))}
            </div>
          )}
      </section>
    </div>
  )
}

// Ruoli: descrizione e icona per la sezione «Chi cerchiamo» (nomi come RUOLI_STAFF del gestionale).
const RUOLI_INFO: Record<string, { icona: string; testo: string }> = {
  'Fotografo per stand e ospiti': { icona: 'foto', testo: 'Ritratti al nostro stand e foto del pubblico prima del concerto.' },
  'Hostess per flyering': { icona: 'flyer', testo: 'Accogli il pubblico, distribuisci flyer e racconti le nostre iniziative.' },
  'Videomaker per Instagram': { icona: 'video', testo: "Reel e storie dall'evento per i nostri canali social." },
  'Fotografo per concerto': { icona: 'musica', testo: 'Le foto del concerto da pubblicare nel nostro reportage.' },
  'Promoter per social': { icona: 'megafono', testo: 'Fai conoscere tuttoItalia e i nostri concorsi a chi è in fila.' },
  'Intervistatore': { icona: 'microfono', testo: 'Brevi interviste al pubblico, microfono in mano.' },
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

function ModuloProfilo({ iniziale, ruoli, nuovo, onSalva, onAnnulla }: { iniziale: Profilo; ruoli: string[]; nuovo: boolean; onSalva: (p: Profilo) => Promise<void>; onAnnulla?: () => void }) {
  const [p, setP] = useState(iniziale)
  const [invio, setInvio] = useState(false)
  const [err, setErr] = useState('')
  const set = <K extends keyof Profilo>(k: K, v: Profilo[K]) => setP(x => ({ ...x, [k]: v }))
  const alterna = (k: 'ruoli' | 'lingue', v: string) => set(k, p[k].includes(v) ? p[k].filter(x => x !== v) : [...p[k], v])
  async function invia(e: FormEvent) {
    e.preventDefault(); setErr(''); setInvio(true)
    try { await onSalva(p) } catch (x) { setErr((x as Error).message) } finally { setInvio(false) }
  }
  return (
    <form onSubmit={invia} className="mt-8 rounded-lg border border-line p-5 space-y-4">
      <h2 className="font-cooper font-bold text-ink text-[22px]">{nuovo ? 'Il tuo profilo' : 'Modifica profilo'}</h2>
      {nuovo && <p className="text-corpo text-[15px] -mt-2">Lo compili una volta sola: vale per tutte le candidature.</p>}
      <div className="grid sm:grid-cols-2 gap-4">
        <label><span className={etichetta}>Nome *</span><input required value={p.nome} onChange={e => set('nome', e.target.value)} className={campo} /></label>
        <label><span className={etichetta}>Cognome *</span><input required value={p.cognome} onChange={e => set('cognome', e.target.value)} className={campo} /></label>
        <label><span className={etichetta}>Telefono *</span><input required type="tel" value={p.telefono} onChange={e => set('telefono', e.target.value)} className={campo} /></label>
        <label><span className={etichetta}>Dove abiti</span><input value={p.citta} onChange={e => set('citta', e.target.value)} placeholder="es. Zurigo" className={campo} /></label>
        <label><span className={etichetta}>Data di nascita</span><input type="date" value={p.data_nascita} onChange={e => set('data_nascita', e.target.value)} className={campo} /></label>
        <label><span className={etichetta}>IBAN o numero TWINT (per il compenso)</span><input value={p.pagamento} onChange={e => set('pagamento', e.target.value)} className={campo} /></label>
      </div>
      <div>
        <span className={etichetta}>Cosa ti piacerebbe fare</span>
        <div className="flex flex-wrap gap-2">
          {ruoli.map(r => (
            <button key={r} type="button" onClick={() => alterna('ruoli', r)} aria-pressed={p.ruoli.includes(r)}
              className={`rounded-full border px-3 py-1.5 text-[14px] ${p.ruoli.includes(r) ? 'bg-ink text-white border-ink' : 'border-line text-ink'}`}>{r}</button>
          ))}
        </div>
      </div>
      <div>
        <span className={etichetta}>Lingue che parli</span>
        <div className="flex flex-wrap gap-2">
          {LINGUE.map(l => (
            <button key={l} type="button" onClick={() => alterna('lingue', l)} aria-pressed={p.lingue.includes(l)}
              className={`rounded-full border px-3 py-1.5 text-[14px] ${p.lingue.includes(l) ? 'bg-ink text-white border-ink' : 'border-line text-ink'}`}>{l}</button>
          ))}
        </div>
      </div>
      <label className="block"><span className={etichetta}>Esperienza</span><textarea rows={3} value={p.esperienza} onChange={e => set('esperienza', e.target.value)} placeholder="Eventi, fiere, fotografia, social…" className={campo} /></label>
      <label className="block"><span className={etichetta}>Portfolio o profilo Instagram (link)</span><input value={p.portfolio_url} onChange={e => set('portfolio_url', e.target.value)} placeholder="https://" className={campo} /></label>
      {err && <p className="text-red-600 text-[14px]">{err}</p>}
      <div className="flex gap-3 items-center">
        <button type="submit" disabled={invio} className={bottone}>{invio ? 'Salvataggio…' : 'Salva profilo'}</button>
        {onAnnulla && <button type="button" onClick={onAnnulla} className="text-[14px] underline text-corpo">Annulla</button>}
      </div>
    </form>
  )
}

function EventoAperto({ ev, ruoli, biglietti, gia, puo, onCandidati }: {
  ev: Ev; ruoli: string[]; biglietti: Ev[]; gia?: Cand; puo: boolean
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
    <div className="rounded-xl border border-line bg-card p-4 sm:p-5 flex gap-4">
      {ev.poster_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imgW(ev.poster_url, 240)} alt="" loading="lazy" className="w-[72px] h-[100px] object-cover rounded shrink-0 hidden sm:block" />
      )}
      <div className="flex-1 min-w-0">
        <div className="font-cooper font-bold text-ink text-[18px]">{ev.title}</div>
        <div className="text-corpo text-[15px]">{quando(ev)} · {dove(ev)}</div>
        <div className="text-corpo text-[14px] mt-1">Cerchiamo: {ruoli.join(', ')}</div>
        {ev.staff_biglietto_turni ? <div className="text-corpo text-[14px]">Biglietto omaggio per questo evento: {ev.staff_biglietto_turni} {ev.staff_biglietto_turni === 1 ? 'turno' : 'turni'} di lavoro</div> : null}
        {gia ? <p className="mt-2 text-[14px] font-semibold text-ink">Ti sei candidato: {STATO[gia.stato] ?? gia.stato}</p>
          : !apri ? (
            <button type="button" className={`${bottone} mt-3`} onClick={() => puo ? setApri(true) : (leggiMembro() ? window.scrollTo({ top: 0, behavior: 'smooth' }) : accedi('registra'))}>Candidati</button>
          ) : (
            <form onSubmit={invia} className="mt-3 space-y-3">
              <label className="block"><span className={etichetta}>Ruolo</span>
                <select value={ruolo} onChange={e => setRuolo(e.target.value)} className={campo}>{ruoli.map(r => <option key={r}>{r}</option>)}</select>
              </label>
              <fieldset>
                <span className={etichetta}>Compenso</span>
                <label className="flex items-center gap-2 text-[15px] text-ink"><input type="radio" checked={compenso === 'denaro'} onChange={() => setCompenso('denaro')} /> Compenso in denaro (le condizioni arrivano per email alla conferma)</label>
                {biglietti.length > 0 && <label className="flex items-center gap-2 text-[15px] text-ink"><input type="radio" checked={compenso === 'biglietto'} onChange={() => setCompenso('biglietto')} /> Biglietto omaggio</label>}
              </fieldset>
              {compenso === 'biglietto' && (
                <label className="block"><span className={etichetta}>Per quale evento vuoi il biglietto?</span>
                  <select value={biglietto} onChange={e => setBiglietto(e.target.value)} className={campo}>
                    {biglietti.map(b => <option key={b.id} value={b.id}>{b.title} · {dataIt(b.date)} · {b.location}: {b.staff_biglietto_turni} {b.staff_biglietto_turni === 1 ? 'turno' : 'turni'}{b.staff_biglietto_valore ? ` (valore ${b.staff_biglietto_valore} CHF)` : ''}</option>)}
                  </select>
                  <span className="block text-corpo text-[13px] mt-1">Ogni turno svolto conta per il biglietto scelto: quando arrivi al numero di turni, il biglietto è tuo.</span>
                </label>
              )}
              <label className="block"><span className={etichetta}>Messaggio (facoltativo)</span><textarea rows={2} value={messaggio} onChange={e => setMessaggio(e.target.value)} className={campo} /></label>
              {esito && <p className="text-red-600 text-[14px]">{esito}</p>}
              <div className="flex gap-3 items-center">
                <button type="submit" disabled={invio || !ruolo || (compenso === 'biglietto' && !biglietto)} className={bottone}>{invio ? 'Invio…' : 'Invia candidatura'}</button>
                <button type="button" onClick={() => setApri(false)} className="text-[14px] underline text-corpo">Annulla</button>
              </div>
            </form>
          )}
      </div>
    </div>
  )
}
