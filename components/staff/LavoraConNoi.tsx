'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { imgW } from '@/lib/img'
import type { Lang } from '@/lib/i18n'
import { TESTI_LAVORA, STATO_L, LINGUE_L, RUOLI_L, type TestiLavora } from './testi'
import { avsValido, avsAGruppi, ibanValido, ibanAGruppi, suInputIban, suInputAvs, ibanCoperto, formattaTel, suInputTel, telVuoto } from './dati-contatto'
import VotoLavoro from './VotoLavoro'
import CandidaturaPassi, { type InvioPassi } from './CandidaturaPassi'
import CandidaturaSpontanea from './CandidaturaSpontanea'
import { TESTI_SPONTANEA } from './testi-spontanea'
import { TESTI_VETRINA } from './testi-vetrina'
import CampoIndirizzo from './CampoIndirizzo'

// «Lavora con noi agli eventi»: stand, flyer, foto, interviste. Il membro del sito compila
// una volta il profilo e si candida ai singoli eventi, scegliendo il compenso in denaro
// oppure un biglietto omaggio (N turni, decisi dallo staff per ogni evento).
// La tariffa oraria NON va mostrata: chi viene confermato la riceve per email.
// Dati e regole: my.tuttoitalia.ch/api/pubblico/staff. Gestione: my.tuttoitalia.ch/admin/staff.
// Quattro lingue (prop lang): testi in ./testi.ts. Ruoli, lingue e stati viaggiano verso l'API
// sempre col valore italiano; si traduce solo l'etichetta mostrata.
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Ev = { id: string; title: string; date: string | null; orario: string | null; location: string | null; venue: string | null; poster_url: string | null; staff_tipi: string[] | null; staff_biglietto_turni: number | null; staff_biglietto_valore: number | null; staff_numero?: number | null; staff_occupati?: number; staff_descrizione?: string | null }
type Profilo = { nome: string; cognome: string; telefono: string; citta: string; data_nascita: string; ruoli: string[]; lingue: string[]; esperienza: string; portfolio_url: string; pagamento: string; iban: string; twint: string; foto?: string[]; mezzo?: string; abbonamento?: string; anrede?: string; cv_nome?: string; stato?: string; indirizzo: string; cap: string; numero_avs: string }
type Cand = { id: string; event_id: string; ruolo: string; compenso: 'denaro' | 'biglietto'; biglietto_event_id: string | null; stato: string; ore: number; pagato: boolean; evento: Ev | null; mio_voto?: { stelle: number; commento?: string | null } | null }
type Progresso = { biglietto_event_id: string; svolti: number; prenotati: number; richiesti: number | null; consegnato: boolean; evento: { title: string; date: string | null } | null }
type Dati = { oreTurno: number; ruoli: string[]; eventi: Ev[]; biglietti: Ev[]; profilo?: Profilo | null; candidature?: Cand[]; progressi?: Progresso[]; timbrature?: Timbro[] }
// scheda di lavoro: entrata e uscita timbrate il giorno dell'evento, poi approvate dal team manager (18.11.2026)
type Timbro = { candidatura_id: string; entrata_at: string | null; uscita_at: string | null; stato: 'aperta' | 'da_approvare' | 'approvata' | 'respinta'; ore_approvate?: number | null }
const oraZurigo = (iso?: string | null) => iso ? new Date(iso).toLocaleTimeString('it-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' }) : ''
const oggiZurigo = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })

const LINGUE = ['Italiano', 'Tedesco', 'Francese', 'Inglese', 'Spagnolo']
const vuoto: Profilo = { nome: '', cognome: '', telefono: '', citta: '', data_nascita: '', ruoli: [], lingue: [], esperienza: '', portfolio_url: '', pagamento: '', iban: '', twint: '', foto: [], mezzo: '', abbonamento: '', anrede: '', indirizzo: '', cap: '', numero_avs: '' }
const dataIt = (d?: string | null) => d ? d.slice(0, 10).split('-').reverse().join('.') : ''
const quando = (e: Ev) => [dataIt(e.date), e.orario?.slice(0, 5)].filter(Boolean).join(', ')
const dove = (e: Ev) => [e.location, e.venue].filter(Boolean).join(' · ')
const accedi = (modo: 'login' | 'registra') => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: modo }))
// IBAN e telefono: regole comuni in ./dati-contatto.ts (anche per la candidatura a passi)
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
  // candidatura a passi (17.11.2026): evento aperto; e quello scelto prima di accedere,
  // che si apre da solo appena la persona ha creato l'account o ha fatto l'accesso
  const [aperto, setAperto] = useState<string | null>(null)
  const [inAttesa, setInAttesa] = useState<string | null>(null)
  // candidatura spontanea per redazione e agenzia, senza account (17.11.2026)
  const [spontanea, setSpontanea] = useState(false)
  const ts = TESTI_SPONTANEA[lang]
  const tv = TESTI_VETRINA[lang]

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

  async function chiama(metodo: 'PUT' | 'POST' | 'PATCH' | 'DELETE', body?: unknown, qs = '') {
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

  useEffect(() => {
    if (membro && inAttesa && dati) { setAperto(inAttesa); setInAttesa(null) }
  }, [membro, inAttesa, dati])
  function candidati(id: string) {
    if (leggiMembro()) setAperto(id)
    else { setInAttesa(id); accedi('registra') }
  }
  async function inviaPassi(id: string, d: InvioPassi) {
    await chiama('PUT', d.profilo)
    await chiama('POST', { event_id: id, ...d.candidatura })
  }

  const ore = dati?.oreTurno ?? 2
  const profilo = dati?.profilo
  const candidature = dati?.candidature ?? []
  const timbro = (id: string) => dati?.timbrature?.find(x => x.candidatura_id === id)
  const [timbrando, setTimbrando] = useState<string | null>(null)
  const timbra = (id: string, azione: 'entrata' | 'uscita') => {
    setTimbrando(id)
    chiama('PATCH', { candidatura_id: id, azione }).catch(e => alert(e.message)).finally(() => setTimbrando(null))
  }
  // timbratura sotto la candidatura: entrata il giorno dell'evento, uscita anche il giorno dopo (turni oltre mezzanotte)
  function rigaTimbro(c: Cand) {
    const s = timbro(c.id)
    if (s?.entrata_at && s.uscita_at) {
      const esito = s.stato === 'approvata' ? t.schedaApprovata + (s.ore_approvate ? ` (${s.ore_approvate} ${t.oreLavoro})` : '')
        : s.stato === 'respinta' ? t.schedaRespinta : t.attesaApprovazione
      return <span className="basis-full text-[14px] text-corpo tabular-nums">{oraZurigo(s.entrata_at)} - {oraZurigo(s.uscita_at)} · {esito}</span>
    }
    if (c.stato !== 'accettata') return null
    if (s?.entrata_at) return (
      <span className="basis-full flex flex-wrap items-center gap-3">
        <span className="text-[14px] text-corpo tabular-nums">{t.iniziatoAlle} {oraZurigo(s.entrata_at)}</span>
        <button type="button" className={bottone} disabled={timbrando === c.id} onClick={() => timbra(c.id, 'uscita')}>{t.timbraUscita}</button>
      </span>
    )
    if (c.evento?.date?.slice(0, 10) !== oggiZurigo()) return null
    return <span className="basis-full"><button type="button" className={bottone} disabled={timbrando === c.id} onClick={() => timbra(c.id, 'entrata')}>{t.timbraEntrata}</button></span>
  }

  // QR al punto di ritrovo (Cirano, 18.12.2026): /lavora-con-noi?timbra=<id evento> apre in cima
  // la timbratura di quell'evento, senza doverlo cercare nell'elenco.
  const [daQr, setDaQr] = useState('')
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('timbra')
    if (v) setDaQr(v)
  }, [])
  const candQr = daQr ? candidature.find(c => c.event_id === daQr && c.stato !== 'ritirata') : undefined
  const evQr = candQr?.evento ?? dati?.eventi?.find(e => e.id === daQr) ?? null

  return (
    <div className="container-tt pt-2 pb-8 sm:pt-3 sm:pb-10 max-w-[1080px]">
      {daQr && (
        <section className="mb-4 rounded-2xl border-2 border-primary bg-white px-5 py-5 sm:px-7">
          <div className="text-[13px] font-semibold uppercase tracking-[.08em] text-corpo">{t.timbraQui}</div>
          {evQr && <h2 className="font-cooper font-bold text-[22px] sm:text-[26px] leading-tight">{evQr.title}</h2>}
          {candQr
            ? <div className="mt-3 flex flex-wrap items-center gap-3">{rigaTimbro(candQr)}</div>
            : <p className="mt-2 text-[15px] text-corpo">{membro ? t.timbraNessuna : t.timbraEntra}</p>}
          {!membro && <button type="button" className={bottone + ' mt-3'} onClick={() => accedi('login')}>{t.hoAccount}</button>}
        </section>
      )}

      {/* Proposta B (24.11.2026): i posti aperti sono l'apertura stessa, niente occhiello ne' sottotitolo */}
      <section id="eventi" className="relative overflow-hidden scroll-mt-24 rounded-2xl bg-night text-white px-5 py-7 sm:px-10 sm:py-10">
        <div aria-hidden className="absolute -right-24 -top-24 w-[340px] h-[340px] rounded-full bg-primary/25 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-cooper font-bold text-[28px] sm:text-[42px] leading-[1.08] max-w-[720px]">{tv.h1}</h1>
          {!membro && (
            <button type="button" className="rounded-full border border-white/60 text-white font-cooper font-semibold text-[15px] px-5 py-2.5 hover:bg-white/10" onClick={() => accedi('login')}>{t.hoAccount}</button>
          )}
        </div>
        {dati && dati.eventi.length > 0 && (() => {
          const conNumero = dati.eventi.filter(e => e.staff_numero)
          const posti = conNumero.length === dati.eventi.length ? conNumero.reduce((x, e) => x + Math.max(0, (e.staff_numero || 0) - (e.staff_occupati || 0)), 0) : null
          return (
            <div className="relative mt-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[13.5px] font-semibold">
              <span aria-hidden className="w-2 h-2 rounded-full bg-[#ff8a8a]" />{tv.riepilogo(dati.eventi.length, posti)}
            </div>
          )
        })()}
        <div className="relative mt-5">
          {errore && <p className="mb-3 text-[#ffb4b4]">{errore}</p>}
          {!dati ? <p className="text-white/80">…</p>
            : dati.eventi.length === 0 ? (
              <div className="rounded-[16px] border border-white/15 bg-white/[.07] p-5 flex flex-wrap items-center justify-between gap-3">
                <div><div className="font-sans font-extrabold text-[17px]">{tv.nessunPosto}</div><p className="text-white/80 text-[15px] mt-0.5">{tv.nessunPostoSotto}</p></div>
                {!membro && <button type="button" className={bottone} onClick={() => accedi('registra')}>{tv.registrati}</button>}
              </div>
            ) : (
              <div className={`grid gap-2.5 ${dati.eventi.length > 2 ? 'lg:grid-cols-2' : ''}`}>
                {dati.eventi.map(e => (
                  <PostoAperto key={e.id} t={t} tv={tv} STATO={STATO} ev={e}
                    gia={candidature.find(c => c.event_id === e.id && c.stato !== 'ritirata')}
                    onCandidati={() => candidati(e.id)} />
                ))}
              </div>
            )}
        </div>
      </section>

      {/* Area personale: profilo, biglietti omaggio e candidature di chi ha l'account */}
      {/* Il profilo nasce dalla prima candidatura (21.11.2026): niente modulo vuoto in pagina */}
      {membro && dati && profilo && (
        <section id="tuoi-dati" className="mt-10 scroll-mt-24">
          <h2 className="font-cooper font-bold text-ink text-[22px] mb-3">{tv.ilTuoProfilo}</h2>
          {modificaProfilo && (
            <ModuloProfilo t={t} lang={lang} iniziale={profilo ? { ...vuoto, ...nonNulli(profilo) } : vuoto} ruoli={dati.ruoli} nuovo={!profilo}
              onSalva={async p => { await chiama('PUT', p); setModificaProfilo(false) }} onAnnulla={profilo ? () => setModificaProfilo(false) : undefined} />
          )}
          {profilo && !modificaProfilo && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-line bg-card p-4">
              <div>
                <div className="font-semibold text-ink">{profilo.nome} {profilo.cognome}</div>
                <div className="text-corpo text-[14px]">{[profilo.telefono, profilo.citta, profilo.ruoli?.map(ruoloL).join(', ')].filter(Boolean).join(' · ')}</div>
                {/* cosa e' salvato davvero (riletto dal server dopo il salvataggio), 17.11.2026 */}
                {/* l'IBAN si chiede solo a chi e' confermato (riga sotto la candidatura), 21.11.2026 */}
                {profilo.iban && <div className="text-corpo text-[14px]">IBAN <span className="tabular-nums">{ibanCoperto(profilo.iban)}</span></div>}
              </div>
              <button type="button" className="text-[14px] underline text-ink" onClick={() => setModificaProfilo(true)}>{t.modificaProfilo}</button>
            </div>
          )}

          {profilo && (dati.progressi?.length ?? 0) > 0 && (
            <div className="mt-6">
              <h3 className="font-cooper font-bold text-ink text-[18px] mb-2">{t.tuoiBiglietti}</h3>
              <div className="space-y-2">
                {dati.progressi!.map(p => (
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
            </div>
          )}

          {profilo && candidature.length > 0 && (
            <div className="mt-6">
              <h3 className="font-cooper font-bold text-ink text-[18px] mb-2">{t.tueCandidature}</h3>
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
                    {c.compenso === 'denaro' && (c.stato === 'accettata' || c.stato === 'svolta') && !profilo.iban && (
                      <span className="basis-full text-[14px] text-ink">{t.ibanPerCompenso} <button type="button" onClick={() => { setModificaProfilo(true); document.getElementById('tuoi-dati')?.scrollIntoView({ behavior: 'smooth' }) }} className="text-primary font-semibold underline">{t.ibanAggiungi}</button></span>
                    )}
                    {rigaTimbro(c)}
                    {c.stato === 'svolta' && <VotoLavoro lang={lang} mioVoto={c.mio_voto ?? null} onInvia={(stelle, commento) => chiama('POST', { voto: { candidatura_id: c.id, stelle, commento } }).then(() => {})} />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* In breve (dalla proposta B): Dove, Chi cerchiamo, Come funziona in tre colonne */}
      <section className="mt-10 grid sm:grid-cols-3 rounded-[18px] border border-line bg-card overflow-hidden">
        <div className="p-5">
          <h2 className="font-sans font-extrabold text-ink text-[18px] mb-3">{tv.dove}</h2>
          <div className="grid gap-2.5">
            <a href="#eventi" className="flex items-center gap-2.5 text-[15px] font-semibold text-ink hover:text-primary"><span className={iconaPiccola}><Icona nome="stella" piccola /></span>{ts.eventiTit}</a>
            <button type="button" onClick={() => setSpontanea(true)} className="flex items-center gap-2.5 text-left text-[15px] font-semibold text-ink hover:text-primary"><span className={iconaPiccola}><Icona nome="penna" piccola /></span>{ts.agenziaTit}</button>
          </div>
        </div>
        <div className="p-5 border-t sm:border-t-0 sm:border-l border-line">
          <h2 className="font-sans font-extrabold text-ink text-[18px] mb-3">{tv.chi}</h2>
          <div className="grid gap-2.5">
            {tv.chiRighe.map((r, i) => (
              <div key={r} className="flex items-center gap-2.5 text-[15px] font-semibold text-ink"><span className={iconaPiccola}><Icona nome={['flyer', 'foto', 'video'][i]} piccola /></span>{r}</div>
            ))}
          </div>
        </div>
        <div className="p-5 border-t sm:border-t-0 sm:border-l border-line">
          <h2 className="font-sans font-extrabold text-ink text-[18px] mb-3">{tv.come}</h2>
          <ol className="grid gap-2.5">
            {tv.comeRighe.map((r, i) => (
              <li key={r} className="flex items-center gap-2.5 text-[15px] font-semibold text-ink"><span className="w-6 h-6 rounded-full bg-primary text-white grid place-items-center text-[12px] font-extrabold shrink-0">{i + 1}</span>{r}</li>
            ))}
          </ol>
        </div>
      </section>
      {spontanea && <CandidaturaSpontanea lang={lang} onChiudi={() => setSpontanea(false)} />}
      {aperto && dati && (() => {
        const ev = dati.eventi.find(x => x.id === aperto)
        if (!ev) return null
        return (
          <CandidaturaPassi lang={lang} ev={ev} ruoli={ev.staff_tipi?.length ? ev.staff_tipi : dati.ruoli} biglietti={dati.biglietti}
            profilo={profilo ? { ...vuoto, ...nonNulli(profilo), foto: profilo.foto || [], mezzo: profilo.mezzo || '', abbonamento: profilo.abbonamento || '', anrede: profilo.anrede || '', cv_nome: profilo.cv_nome || '' } : null} nomeAccount={membro?.nome || ''} ore={ore}
            onInvia={d => inviaPassi(ev.id, d)} onChiudi={() => setAperto(null)} />
        )
      })()}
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
  penna: 'M4 20h4L19 9l-4-4L4 16z M14 6l4 4',
}
const iconaPiccola = 'w-8 h-8 rounded-[10px] bg-primary/10 text-primary grid place-items-center shrink-0'
function Icona({ nome, piccola }: { nome: string; piccola?: boolean }) {
  return <svg width={piccola ? 16 : 22} height={piccola ? 16 : 22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={PERCORSI[nome] ?? PERCORSI.stella} /></svg>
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
    if (p.numero_avs.trim() && !avsValido(p.numero_avs)) { setErr(t.avsKo); return }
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
        <label><span className={etichetta}>{t.telefono}</span><input required type="tel" inputMode="tel" autoComplete="tel" value={p.telefono || '+41 '} onChange={e => set('telefono', suInputTel(e.target.value, p.telefono || '+41 '))} onBlur={e => set('telefono', telVuoto(e.target.value) ? '' : formattaTel(e.target.value))} className={campo} /></label>
        <label><span className={etichetta}>{t.via}</span><CampoIndirizzo value={p.indirizzo} onChange={v => set('indirizzo', v)} onScelta={i => setP(x => ({ ...x, indirizzo: i.via, cap: i.cap, citta: i.citta }))} className={campo} /></label>
        <label><span className={etichetta}>{t.cap}</span><input inputMode="numeric" autoComplete="postal-code" value={p.cap} onChange={e => set('cap', e.target.value)} className={campo} /></label>
        <label><span className={etichetta}>{t.dove}</span><input value={p.citta} onChange={e => set('citta', e.target.value)} placeholder={t.dovePh} className={campo} /></label>
        <label><span className={etichetta}>{t.nascita}</span><input type="date" value={p.data_nascita} onChange={e => set('data_nascita', e.target.value)} className={campo} /></label>
        <label className="sm:col-span-2"><span className={etichetta}>{t.iban}</span>
          <input value={p.iban} onChange={e => set('iban', suInputIban(e.target))} onBlur={e => ibanValido(e.target.value) && set('iban', ibanAGruppi(e.target.value))}
            placeholder="CH00 0000 0000 0000 0000 0" autoComplete="off" spellCheck={false} className={`${campo} tabular-nums`} />
          <span className="block text-corpo text-[13px] mt-1">{t.ibanAiuto}</span>
        </label>
        <label className="sm:col-span-2"><span className={etichetta}>{t.avs}</span>
          <input value={p.numero_avs} onChange={e => set('numero_avs', suInputAvs(e.target))} onBlur={e => avsValido(e.target.value) && set('numero_avs', avsAGruppi(e.target.value))}
            placeholder="756.0000.0000.00" inputMode="numeric" autoComplete="off" spellCheck={false} className={`${campo} tabular-nums`} />
          <span className="block text-corpo text-[13px] mt-1">{t.avsAiuto}</span>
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

// Niente ruoli nella scheda (25.11.2026): si scoprono solo dopo «Candidati», nel passo del ruolo.
function PostoAperto({ t, tv, STATO, ev, gia, onCandidati }: {
  t: TestiLavora; tv: (typeof TESTI_VETRINA)[Lang]; STATO: Record<string, string>
  ev: Ev; gia?: Cand; onCandidati: () => void
}) {
  const totale = ev.staff_numero || 0
  const liberi = Math.max(0, totale - (ev.staff_occupati || 0))
  const pieno = totale > 0 && liberi === 0
  return (
    <div className="rounded-[16px] border border-white/15 bg-white/[.07] p-3 flex flex-wrap sm:flex-nowrap items-center gap-3 hover:bg-white/[.11] transition-colors">
      {ev.poster_url
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={imgW(ev.poster_url, 240)} alt="" loading="lazy" className="w-[56px] h-[70px] object-cover rounded-[10px] shrink-0" />
        : <span aria-hidden className="w-[56px] h-[70px] rounded-[10px] shrink-0 bg-white/10" />}
      <div className="min-w-0 flex-1">
        <div className="font-sans font-extrabold text-[17px] leading-tight tracking-[-.01em]">{ev.title}</div>
        <div className="text-white/80 text-[13.5px] mt-0.5">{quando(ev)} · {dove(ev)}</div>
      </div>
      <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
        {totale > 0 && <span className={`text-[13px] font-bold whitespace-nowrap ${pieno ? 'text-white/70' : 'text-[#ff8a8a]'}`}>{pieno ? tv.completo : tv.liberi(liberi, totale)}</span>}
        {gia ? <span className="text-[13px] font-semibold text-right">{STATO[gia.stato] ?? gia.stato}</span>
          : !pieno && <button type="button" className="inline-flex items-center justify-center h-[38px] rounded-full bg-primary text-white font-sans font-bold text-[14px] px-4 hover:brightness-110 shrink-0" onClick={onCandidati}>{t.candidati}</button>}
      </div>
    </div>
  )
}
