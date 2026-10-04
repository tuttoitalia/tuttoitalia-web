'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { imgW } from '@/lib/img'

// «Lavora con noi agli eventi»: stand, flyer, foto, interviste. Il membro del sito compila
// una volta il profilo e si candida ai singoli eventi, scegliendo il compenso: 20 CHF/ora
// oppure un biglietto omaggio (N turni, decisi dallo staff per ogni evento).
// Dati e regole: my.tuttoitalia.ch/api/pubblico/staff. Gestione: my.tuttoitalia.ch/admin/staff.
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Ev = { id: string; title: string; date: string | null; orario: string | null; location: string | null; venue: string | null; poster_url: string | null; staff_tipi: string[] | null; staff_biglietto_turni: number | null; staff_biglietto_valore: number | null }
type Profilo = { nome: string; cognome: string; telefono: string; citta: string; data_nascita: string; ruoli: string[]; lingue: string[]; esperienza: string; portfolio_url: string; pagamento: string; stato?: string }
type Cand = { id: string; event_id: string; ruolo: string; compenso: 'denaro' | 'biglietto'; biglietto_event_id: string | null; stato: string; ore: number; pagato: boolean; evento: Ev | null }
type Progresso = { biglietto_event_id: string; svolti: number; prenotati: number; richiesti: number | null; consegnato: boolean; evento: { title: string; date: string | null } | null }
type Dati = { tariffa: number; oreTurno: number; ruoli: string[]; eventi: Ev[]; biglietti: Ev[]; profilo?: Profilo | null; candidature?: Cand[]; progressi?: Progresso[] }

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

  const tariffa = dati?.tariffa ?? 20, ore = dati?.oreTurno ?? 2
  const profilo = dati?.profilo
  const candidature = dati?.candidature ?? []

  return (
    <div className="container-tt py-10 max-w-[980px]">
      <h1 className="font-cooper font-bold text-ink text-[30px] sm:text-[40px] leading-tight">Lavora con noi agli eventi</h1>
      <p className="font-sans text-[17px] leading-[27px] text-corpo mt-3 max-w-[760px]">
        Ai concerti e agli eventi italiani in Svizzera di cui tuttoItalia è media partner allestiamo lo stand, distribuiamo flyer, facciamo foto e interviste al pubblico.
        Cerchiamo hostess, fotografi, videomaker e promoter. Un turno dura di solito {ore} ore.
      </p>
      <div className="grid sm:grid-cols-2 gap-4 mt-6">
        <div className="rounded-lg border border-line p-4">
          <div className="font-cooper font-bold text-ink text-[18px]">{tariffa} CHF all&apos;ora</div>
          <p className="text-corpo text-[15px] mt-1">Un turno da {ore} ore vale {tariffa * ore} CHF, pagati dopo l&apos;evento.</p>
        </div>
        <div className="rounded-lg border border-line p-4">
          <div className="font-cooper font-bold text-ink text-[18px]">Oppure un biglietto omaggio</div>
          <p className="text-corpo text-[15px] mt-1">Per un concerto a tua scelta fra quelli indicati: per ognuno trovi quanti turni servono.</p>
        </div>
      </div>

      {errore && <p className="mt-6 text-red-600">{errore}</p>}

      {!membro && (
        <div className="mt-8 rounded-lg bg-line/40 p-5">
          <p className="text-ink font-semibold">Per candidarti serve un account tuttoItalia (è gratis).</p>
          <p className="text-corpo text-[15px] mt-1">Compili il profilo una volta sola e poi ti candidi agli eventi con un clic. Qui vedi sempre lo stato delle tue candidature.</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <button type="button" className={bottone} onClick={() => accedi('registra')}>Registrati</button>
            <button type="button" className="rounded-full border border-ink text-ink font-cooper font-semibold text-[15px] px-5 py-2.5" onClick={() => accedi('login')}>Accedi</button>
          </div>
        </div>
      )}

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
                  <div className="text-corpo text-[14px]">{c.ruolo} · {c.compenso === 'denaro' ? `${c.ore * tariffa} CHF${c.pagato ? ' (pagati)' : ''}` : 'biglietto omaggio'}</div>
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

      <section className="mt-10">
        <h2 className="font-cooper font-bold text-ink text-[22px] mb-3">Eventi in cui cerchiamo staff</h2>
        {!dati ? <p className="text-corpo">…</p>
          : dati.eventi.length === 0 ? <p className="text-corpo">Al momento non ci sono eventi aperti. Registrati e compila il profilo: ti scriveremo quando ce ne saranno.</p>
          : (
            <div className="space-y-4">
              {dati.eventi.map(e => (
                <EventoAperto key={e.id} ev={e} ruoli={e.staff_tipi?.length ? e.staff_tipi : dati.ruoli} biglietti={dati.biglietti} tariffa={tariffa} ore={ore}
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

function EventoAperto({ ev, ruoli, biglietti, tariffa, ore, gia, puo, onCandidati }: {
  ev: Ev; ruoli: string[]; biglietti: Ev[]; tariffa: number; ore: number; gia?: Cand; puo: boolean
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
    <div className="rounded-lg border border-line p-4 flex gap-4">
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
                <label className="flex items-center gap-2 text-[15px] text-ink"><input type="radio" checked={compenso === 'denaro'} onChange={() => setCompenso('denaro')} /> {tariffa * ore} CHF ({tariffa} CHF/ora per {ore} ore)</label>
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
