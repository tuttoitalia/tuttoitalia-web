'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { imgW } from '@/lib/img'
import { caricaFoto } from '@/lib/community'
import { TESTI_PASSI } from './testi-passi'
import CampoIndirizzo from './CampoIndirizzo'
import { LINGUE_L, RUOLI_L } from './testi'
import { formattaTel, telCompleto, telVuoto, suInputTel, ibanPulito, ibanValido, ibanAGruppi, suInputIban, suInputAvs, sembraTelefono, avsValido, avsAGruppi } from './dati-contatto'

// Candidatura a passi (proposta A, scelta da Cirano il 17.11.2026): una domanda per schermata,
// barra di avanzamento, Indietro stretto a sinistra e Continua largo a destra, riepilogo
// prima di inviare. Quattro lingue (testi-passi.ts). Il profilo staff si crea o si aggiorna
// con la candidatura: chi ha gia' un profilo trova tutto compilato.
// Valori verso l'API sempre in italiano (ruoli, lingue): si traduce solo l'etichetta.

export type EvPassi = { id: string; title: string; date: string | null; orario: string | null; location: string | null; venue: string | null; poster_url: string | null; staff_biglietto_turni: number | null; staff_descrizione?: string | null }
export type ProfiloPassi = {
  nome: string; cognome: string; telefono: string; citta: string; data_nascita: string; ruoli: string[]; lingue: string[]
  esperienza: string; portfolio_url: string; pagamento: string; iban: string; twint: string
  // via, NPA e numero AVS (18.11.2026): servono per la Lohnabrechnung
  indirizzo: string; cap: string; numero_avs: string
  // foto della persona (17.11.2026): almeno una, al massimo MAX_FOTO; vanno in community/staff/<id>
  foto: string[]
  // come arriva agli eventi (18.11.2026): auto, treno o entrambi; abbonamento dei treni
  mezzo: string; abbonamento: string
  // Signora / Signor: arriva a Pagamenti staff come Frau / Herr (18.11.2026)
  anrede: string
  // CV facoltativo (18.11.2026): cv = file nuovo come data URL (solo se scelto ora), cv_nome = nome del file salvato
  cv?: string; cv_nome?: string
}
export type InvioPassi = {
  profilo: ProfiloPassi
  candidatura: { ruolo: string; compenso: 'denaro' | 'biglietto'; biglietto_event_id?: string; messaggio?: string }
}

const LINGUE = ['Italiano', 'Tedesco', 'Francese', 'Inglese', 'Spagnolo']
const DATA_L: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }
const MAX_FOTO = 6
type Passo = 'intro' | 'ruolo' | 'contatti' | 'foto' | 'viaggio' | 'lingue' | 'compenso' | 'pagamento' | 'te' | 'riepilogo' | 'fatto'

export default function CandidaturaPassi({ lang, ev, ruoli, biglietti, profilo, nomeAccount, ore, onInvia, onChiudi }: {
  lang: Lang; ev: EvPassi; ruoli: string[]; biglietti: EvPassi[]; profilo: ProfiloPassi | null; nomeAccount: string; ore: number
  onInvia: (d: InvioPassi) => Promise<void>; onChiudi: () => void
}) {
  const t = TESTI_PASSI[lang]
  const ruoloL = (r: string) => RUOLI_L[lang][r]?.nome ?? r
  const parti = (nomeAccount || '').trim().split(/\s+/)
  const [p, setP] = useState<ProfiloPassi>(() => ({
    nome: profilo?.nome || parti[0] || '', cognome: profilo?.cognome || parti.slice(1).join(' ') || '',
    telefono: profilo?.telefono ? formattaTel(profilo.telefono) : '+41 ', citta: profilo?.citta || '', data_nascita: profilo?.data_nascita || '',
    ruoli: profilo?.ruoli || [], lingue: profilo?.lingue?.length ? profilo.lingue : ['Italiano'],
    esperienza: profilo?.esperienza || '', portfolio_url: profilo?.portfolio_url || '', pagamento: profilo?.pagamento || '',
    iban: profilo?.iban ? ibanAGruppi(profilo.iban) : '', twint: profilo?.twint || '',
    indirizzo: profilo?.indirizzo || '', cap: profilo?.cap || '', numero_avs: profilo?.numero_avs || '',
    foto: profilo?.foto || [],
    mezzo: profilo?.mezzo || '', abbonamento: profilo?.abbonamento || '', anrede: profilo?.anrede || '',
    cv_nome: profilo?.cv_nome || '',
  }))
  const set = <K extends keyof ProfiloPassi>(k: K, v: ProfiloPassi[K]) => setP(x => ({ ...x, [k]: v }))
  const [ruolo, setRuolo] = useState(ruoli.length === 1 ? ruoli[0] : '')
  const [compenso, setCompenso] = useState<'denaro' | 'biglietto'>('denaro')
  const [biglietto, setBiglietto] = useState(biglietti[0]?.id || '')
  const [messaggio, setMessaggio] = useState('')
  const [i, setI] = useState(0)
  const [invio, setInvio] = useState(false)
  const [err, setErr] = useState('')
  const corpo = useRef<HTMLDivElement>(null)
  const sceltaFoto = useRef<HTMLInputElement>(null)
  const [caricoFoto, setCaricoFoto] = useState(0)
  const sceltaCv = useRef<HTMLInputElement>(null)
  function scegliCv(f: File | undefined) {
    if (sceltaCv.current) sceltaCv.current.value = ''
    if (!f) return
    const ok = /\.(pdf|docx?|jpe?g|png)$/i.test(f.name) && f.size <= 3_000_000
    if (!ok) { setErr(t.cvErr); return }
    setErr('')
    const r = new FileReader()
    r.onload = () => setP(x => ({ ...x, cv: String(r.result), cv_nome: f.name }))
    r.readAsDataURL(f)
  }
  async function aggiungiFoto(files: FileList | null) {
    const lista = [...(files || [])].slice(0, MAX_FOTO - p.foto.length)
    if (sceltaFoto.current) sceltaFoto.current.value = ''
    if (!lista.length) return
    setErr(''); setCaricoFoto(lista.length)
    for (const f of lista) {
      try { const url = await caricaFoto(f, 'staff'); setP(x => ({ ...x, foto: [...x.foto, url].slice(0, MAX_FOTO) })) }
      catch { setErr(t.fotoErr) }
      setCaricoFoto(n => n - 1)
    }
  }

  // Chi ha gia' un profilo completo salta i passi dei dati: ruolo, compenso, riepilogo (21.11.2026).
  // L'IBAN non si chiede piu' qui: lo si chiede solo a chi viene confermato.
  const profiloCompleto = !!(profilo && profilo.nome && profilo.cognome && profilo.anrede && telCompleto(profilo.telefono || '') && profilo.foto?.length && profilo.mezzo && profilo.lingue?.length)
  const [tutti, setTutti] = useState(!profiloCompleto)
  const PIENI: Passo[] = ['intro', 'ruolo', 'contatti', 'foto', 'viaggio', 'lingue', 'compenso', 'te', 'riepilogo', 'fatto']
  const passi = useMemo<Passo[]>(() => tutti ? PIENI : ['intro', 'ruolo', 'compenso', 'riepilogo', 'fatto'], [tutti])
  const numerati = passi.filter(x => !['intro', 'riepilogo', 'fatto'].includes(x))
  const passo = passi[i]
  const nPasso = numerati.indexOf(passo) + 1

  // pagina sotto ferma, Esc chiude, ogni passo riparte dall'alto
  useEffect(() => {
    const prima = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !invio) onChiudi() }
    window.addEventListener('keydown', esc)
    return () => { document.body.style.overflow = prima; window.removeEventListener('keydown', esc) }
  }, [onChiudi, invio])
  useEffect(() => { corpo.current?.scrollTo({ top: 0 }) }, [i])

  const ibanOk = ibanValido(p.iban)
  const puoContinuare = (() => {
    if (passo === 'ruolo') return !!ruolo
    if (passo === 'contatti') return !!p.anrede && !!p.nome.trim() && !!p.cognome.trim() && telCompleto(p.telefono)
    if (passo === 'foto') return p.foto.length > 0 && !caricoFoto
    if (passo === 'viaggio') return !!p.mezzo && (p.mezzo === 'auto' || !!p.abbonamento)
    if (passo === 'lingue') return p.lingue.length > 0
    if (passo === 'compenso') return compenso === 'denaro' || !!biglietto
    if (passo === 'pagamento') return ibanOk && (!p.numero_avs.trim() || avsValido(p.numero_avs))
    return true
  })()

  async function avanti() {
    setErr('')
    if (passo === 'fatto') return onChiudi()
    if (passo !== 'riepilogo') { setI(x => Math.min(passi.length - 1, x + 1)); return }
    setInvio(true)
    try {
      await onInvia({
        profilo: {
          ...p, telefono: formattaTel(p.telefono), iban: ibanPulito(p.iban),
          twint: '', // niente TWINT: tuttoitalia GmbH paga solo con bonifico (17.11.2026)
          ruoli: [...new Set([...p.ruoli, ruolo])],
        },
        candidatura: { ruolo, compenso, biglietto_event_id: compenso === 'biglietto' ? biglietto : undefined, messaggio: messaggio.trim() || undefined },
      })
      setI(passi.indexOf('fatto'))
    } catch (e) { setErr((e as Error).message) } finally { setInvio(false) }
  }
  const vaiA = (x: Passo) => { setErr(''); if (!passi.includes(x)) { setTutti(true); setI(PIENI.indexOf(x)) } else setI(passi.indexOf(x)) }

  const quando = ev.date ? new Date(ev.date + 'T12:00:00').toLocaleDateString(DATA_L[lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const dove = [ev.venue, ev.location].filter(Boolean).join(', ')
  const nomeBig = biglietti.find(b => b.id === biglietto)?.title

  const etichetta = 'block text-[12px] font-bold uppercase tracking-[.08em] text-meta mb-1.5'
  const campo = 'w-full h-[52px] border-[1.5px] border-line rounded-[14px] px-4 bg-card text-ink text-[16px] focus:outline-none focus:border-ink'
  const scelta = (on: boolean) => `w-full flex items-center gap-3 text-left rounded-[16px] border-[1.5px] p-4 ${on ? 'border-ink ring-1 ring-ink bg-ink/[.03]' : 'border-line hover:border-ink/50'}`
  const chip = (on: boolean) => `rounded-full border-[1.5px] px-4 h-[42px] text-[15px] font-semibold ${on ? 'bg-ink text-card border-ink' : 'border-line text-ink hover:border-ink/50'}`
  const titolo = 'font-sans font-extrabold text-ink text-[26px] leading-[1.12] tracking-[-.025em]'
  const occhiello = 'text-[12px] font-bold uppercase tracking-[.1em] text-primary'

  return (
    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-black/55" onClick={e => { if (e.target === e.currentTarget && !invio) onChiudi() }}>
      <div role="dialog" aria-modal="true" aria-label={t.lavora}
        className="bg-card w-full sm:max-w-[480px] h-[100dvh] sm:h-[min(760px,92vh)] sm:rounded-[24px] flex flex-col overflow-hidden shadow-2xl">
        {/* testata: marchio, chiudi, avanzamento */}
        <div className="px-5 pt-4 pb-0 shrink-0" style={{ paddingTop: 'max(16px, env(safe-area-inset-top))' }}>
          <div className="flex items-center gap-3">
            <span className="font-sans font-extrabold text-[15px] tracking-[-.02em] text-ink">tutto<span className="text-primary">Italia</span> staff</span>
            <button type="button" onClick={onChiudi} disabled={invio} className="ml-auto text-[14px] text-corpo underline">{t.chiudi}</button>
          </div>
          <div className="h-1 rounded-full bg-line mt-3 overflow-hidden" aria-hidden>
            <div className="h-full rounded-full bg-ink transition-[width] duration-300" style={{ width: `${Math.round(i / (passi.length - 1) * 100)}%` }} />
          </div>
        </div>

        <div ref={corpo} className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-4">
          {passo === 'intro' && <>
            <span className={occhiello}>{t.lavora}</span>
            <div className="flex gap-4 items-start">
              {ev.poster_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imgW(ev.poster_url, 240)} alt="" className="w-[72px] h-[90px] object-cover rounded-[12px] shrink-0" />
              )}
              <h2 className={titolo}>{ev.title}</h2>
            </div>
            <ul className="grid gap-2 text-[15px] text-ink">
              {quando && <li className="first-letter:uppercase">{quando}{ev.orario ? `, ${ev.orario.slice(0, 5)}` : ''}</li>}
              {dove && <li>{dove}</li>}
              <li>{t.turno(ore)}</li>
            </ul>
            {ev.staff_descrizione && (
              <div className="descrizione-staff text-[15px] leading-[1.55] text-ink [&_p]:my-2 [&_h3]:font-extrabold [&_h3]:text-[16px] [&_h3]:mt-4 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-0.5 [&_a]:underline [&_b]:font-bold [&_strong]:font-bold"
                dangerouslySetInnerHTML={{ __html: ev.staff_descrizione }} />
            )}
            <p className="text-corpo text-[15px]">{profiloCompleto && p.nome ? t.ciaoRitorno(p.nome) : p.nome ? t.ciao(p.nome) : t.ciaoAnonimo}</p>
          </>}

          {passo === 'ruolo' && <>
            <span className={occhiello}>{t.passo(nPasso, numerati.length)}</span>
            <h2 className={titolo}>{t.qRuolo}</h2>
            <div className="grid gap-2.5">
              {ruoli.map(r => (
                <button key={r} type="button" aria-pressed={ruolo === r} onClick={() => setRuolo(r)} className={scelta(ruolo === r)}>
                  <span className="min-w-0"><b className="block text-[16px] text-ink">{ruoloL(r)}</b>
                    {RUOLI_L[lang][r]?.testo && <span className="block text-[13.5px] text-corpo mt-0.5">{RUOLI_L[lang][r].testo}</span>}</span>
                </button>
              ))}
            </div>
          </>}

          {passo === 'contatti' && <>
            <span className={occhiello}>{t.passo(nPasso, numerati.length)}</span>
            <h2 className={titolo}>{t.qContatti}</h2>
            <div className="flex gap-2">
              {(['Frau', 'Herr'] as const).map(a => (
                <button key={a} type="button" aria-pressed={p.anrede === a} className={chip(p.anrede === a)} onClick={() => set('anrede', a)}>{t.anrede[a]}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label><span className={etichetta}>{t.nome}</span><input autoComplete="given-name" value={p.nome} onChange={e => set('nome', e.target.value)} className={campo} /></label>
              <label><span className={etichetta}>{t.cognome}</span><input autoComplete="family-name" value={p.cognome} onChange={e => set('cognome', e.target.value)} className={campo} /></label>
            </div>
            <label><span className={etichetta}>{t.cellulare}</span>
              <input type="tel" inputMode="tel" autoComplete="tel" value={p.telefono}
                onChange={e => set('telefono', suInputTel(e.target.value, p.telefono))}
                onBlur={e => set('telefono', formattaTel(e.target.value))}
                onFocus={e => { const el = e.currentTarget; setTimeout(() => el.setSelectionRange(el.value.length, el.value.length), 0) }}
                className={`${campo} tabular-nums`} />
              <span className="block text-[13px] text-corpo mt-1">{!telVuoto(p.telefono) && !telCompleto(p.telefono) && p.telefono.replace(/\D/g, '').length > 10 ? t.telNonValido : t.telAiuto}</span>
            </label>
            <div className="grid grid-cols-[minmax(0,1fr)_104px] gap-3">
              <label><span className={etichetta}>{t.via}</span><CampoIndirizzo value={p.indirizzo} onChange={v => set('indirizzo', v)} onScelta={i => { set('indirizzo', i.via); set('cap', i.cap); set('citta', i.citta) }} className={campo} /></label>
              <label><span className={etichetta}>{t.cap}</span><input inputMode="numeric" autoComplete="postal-code" value={p.cap} onChange={e => set('cap', e.target.value)} className={campo} /></label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label><span className={etichetta}>{t.dove}</span><input autoComplete="address-level2" value={p.citta} onChange={e => set('citta', e.target.value)} placeholder={t.dovePh} className={campo} /></label>
              <label><span className={etichetta}>{t.nascita}</span><input type="date" autoComplete="bday" value={p.data_nascita} onChange={e => set('data_nascita', e.target.value)} className={campo} /></label>
            </div>
          </>}

          {passo === 'foto' && <>
            <span className={occhiello}>{t.passo(nPasso, numerati.length)}</span>
            <h2 className={titolo}>{t.qFoto}</h2>
            <p className="text-corpo text-[15px]">{t.hFoto}</p>
            <div className="grid grid-cols-3 gap-2.5">
              {p.foto.map((u, n) => (
                <div key={u} className="relative aspect-[3/4] rounded-[14px] overflow-hidden bg-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt="" className="w-full h-full object-cover" />
                  {n === 0 && <span className="absolute left-1.5 bottom-1.5 rounded-full bg-ink text-card text-[11px] font-bold px-2 py-0.5">{t.fotoPrincipale}</span>}
                  <button type="button" onClick={() => set('foto', p.foto.filter(x => x !== u))} aria-label={t.fotoTogli}
                    className="absolute right-1.5 top-1.5 w-8 h-8 rounded-full bg-black/60 text-white text-[18px] leading-none grid place-items-center">×</button>
                </div>
              ))}
              {Array.from({ length: caricoFoto }).map((_, n) => (
                <div key={`c${n}`} className="aspect-[3/4] rounded-[14px] bg-line animate-pulse grid place-items-center text-[13px] text-corpo">{t.fotoCarico}</div>
              ))}
              {p.foto.length + caricoFoto < MAX_FOTO && (
                <button type="button" onClick={() => sceltaFoto.current?.click()}
                  className="aspect-[3/4] rounded-[14px] border-[1.5px] border-dashed border-line hover:border-ink/50 grid place-items-center text-center text-ink px-2">
                  <span><span className="block text-[28px] leading-none">+</span><span className="block text-[13.5px] font-semibold mt-1">{t.fotoAggiungi}</span></span>
                </button>
              )}
            </div>
            <input ref={sceltaFoto} type="file" accept="image/*" multiple className="hidden" onChange={e => aggiungiFoto(e.target.files)} />
            {err && <p className="text-primary text-[14px]" role="alert">{err}</p>}
          </>}

          {passo === 'viaggio' && <>
            <span className={occhiello}>{t.passo(nPasso, numerati.length)}</span>
            <h2 className={titolo}>{t.qViaggio}</h2>
            <div className="grid gap-2.5">
              {(['treno', 'auto', 'entrambi'] as const).map(m => (
                <button key={m} type="button" aria-pressed={p.mezzo === m} onClick={() => set('mezzo', m)} className={scelta(p.mezzo === m)}>
                  <b className="text-[16px] text-ink">{t.mezzi[m]}</b>
                </button>
              ))}
            </div>
            {p.mezzo && p.mezzo !== 'auto' && <>
              <span className={`${etichetta} mt-2`}>{t.qAbbonamento}</span>
              <div className="flex flex-wrap gap-2">
                {(['ga', 'meta', 'nessuno'] as const).map(a => (
                  <button key={a} type="button" aria-pressed={p.abbonamento === a} className={chip(p.abbonamento === a)} onClick={() => set('abbonamento', a)}>{t.abbonamenti[a]}</button>
                ))}
              </div>
            </>}
          </>}

          {passo === 'lingue' && <>
            <span className={occhiello}>{t.passo(nPasso, numerati.length)}</span>
            <h2 className={titolo}>{t.qLingue}</h2>
            <p className="text-corpo text-[15px]">{t.hLingue}</p>
            <div className="flex flex-wrap gap-2">
              {LINGUE.map(l => {
                const on = p.lingue.includes(l)
                return <button key={l} type="button" aria-pressed={on} className={chip(on)} onClick={() => set('lingue', on ? p.lingue.filter(x => x !== l) : [...p.lingue, l])}>{LINGUE_L[lang][l] ?? l}</button>
              })}
            </div>
          </>}

          {passo === 'compenso' && <>
            <span className={occhiello}>{t.passo(nPasso, numerati.length)}</span>
            <h2 className={titolo}>{t.qCompenso}</h2>
            <div className="grid gap-2.5">
              <button type="button" aria-pressed={compenso === 'denaro'} onClick={() => setCompenso('denaro')} className={scelta(compenso === 'denaro')}>
                <span><b className="block text-[16px] text-ink">{t.denaro}</b><span className="block text-[13.5px] text-corpo mt-0.5">{t.denaroSotto}</span></span>
              </button>
              {biglietti.length > 0 && (
                <button type="button" aria-pressed={compenso === 'biglietto'} onClick={() => setCompenso('biglietto')} className={scelta(compenso === 'biglietto')}>
                  <span><b className="block text-[16px] text-ink">{t.biglietto}</b><span className="block text-[13.5px] text-corpo mt-0.5">{t.bigliettoSotto}</span></span>
                </button>
              )}
            </div>
            {compenso === 'biglietto' && (
              <label><span className={etichetta}>{t.qualeEvento}</span>
                <select value={biglietto} onChange={e => setBiglietto(e.target.value)} className={campo}>
                  {biglietti.map(b => <option key={b.id} value={b.id}>{b.title}{b.date ? ` · ${b.date.slice(0, 10).split('-').reverse().join('.')}` : ''}</option>)}
                </select>
              </label>
            )}
          </>}

          {passo === 'pagamento' && <>
            <span className={occhiello}>{t.passo(nPasso, numerati.length)}</span>
            <h2 className={titolo}>{t.qPagamento}</h2>
            <label><span className={etichetta}>{t.iban}</span>
              <span className="relative block">
                <input value={p.iban} onChange={e => set('iban', suInputIban(e.target))} onBlur={e => ibanValido(e.target.value) && set('iban', ibanAGruppi(e.target.value))}
                  placeholder="CH00 0000 0000 0000 0000 0" autoComplete="off" spellCheck={false} aria-invalid={!!p.iban.trim() && !ibanOk}
                  className={`${campo} tabular-nums pr-16 ${ibanOk ? '!border-[#0b6e3c]' : p.iban.trim() && (sembraTelefono(p.iban) || ibanPulito(p.iban).length >= 21) ? '!border-primary' : ''}`} />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] font-bold tabular-nums">
                  {ibanOk ? <span className="text-[#0b6e3c] dark:text-[#5cc98f]">OK</span> : p.iban.trim() ? <span className="text-meta">{ibanPulito(p.iban).length}/21</span> : null}
                </span>
              </span>
              <span className={`block text-[13px] mt-1 ${ibanOk ? 'text-[#0b6e3c] dark:text-[#5cc98f]' : p.iban.trim() && (sembraTelefono(p.iban) || ibanPulito(p.iban).length >= 21) ? 'text-primary' : 'text-corpo'}`}>
                {ibanOk ? t.ibanOk : p.iban.trim() && sembraTelefono(p.iban) ? t.ibanTel : p.iban.trim() && ibanPulito(p.iban).length >= 21 ? t.ibanKo : t.ibanAiuto}
              </span>
            </label>
            <label><span className={etichetta}>{t.avs}</span>
              <input value={p.numero_avs} onChange={e => set('numero_avs', suInputAvs(e.target))} onBlur={e => avsValido(e.target.value) && set('numero_avs', avsAGruppi(e.target.value))}
                placeholder="756.0000.0000.00" inputMode="numeric" autoComplete="off" spellCheck={false} aria-invalid={!!p.numero_avs.trim() && !avsValido(p.numero_avs)} className={`${campo} tabular-nums`} />
              <span className={`block text-[13px] mt-1 ${p.numero_avs.replace(/D/g, '').length >= 13 && !avsValido(p.numero_avs) ? 'text-primary' : 'text-corpo'}`}>{p.numero_avs.replace(/D/g, '').length >= 13 && !avsValido(p.numero_avs) ? t.avsKo : t.avsAiuto}</span>
            </label>
          </>}

          {passo === 'te' && <>
            <span className={occhiello}>{t.passo(nPasso, numerati.length)}</span>
            <h2 className={titolo}>{t.qTe}</h2>
            <p className="text-corpo text-[15px]">{t.hTe}</p>
            <label><span className={etichetta}>{t.messaggio}</span><textarea rows={3} value={messaggio} maxLength={1000} onChange={e => setMessaggio(e.target.value)} placeholder={t.messaggioPh} className={`${campo} h-auto py-3`} /></label>
            <label><span className={etichetta}>{t.esperienza}</span><textarea rows={3} value={p.esperienza} maxLength={2000} onChange={e => set('esperienza', e.target.value)} placeholder={t.esperienzaPh} className={`${campo} h-auto py-3`} /></label>
            <label><span className={etichetta}>{t.portfolio}</span><input value={p.portfolio_url} onChange={e => set('portfolio_url', e.target.value)} placeholder="https://" className={campo} /></label>
            <div>
              <span className={etichetta}>{t.cv}</span>
              <input ref={sceltaCv} type="file" accept=".pdf,.doc,.docx,image/jpeg,image/png" className="hidden" onChange={e => scegliCv(e.target.files?.[0])} />
              <button type="button" onClick={() => sceltaCv.current?.click()} className={`${campo} flex items-center justify-between gap-3 text-left`}>
                <span className={`min-w-0 truncate ${p.cv_nome ? 'text-ink font-semibold' : 'text-corpo'}`}>{p.cv_nome || t.cvAggiungi}</span>
                <span className="shrink-0 text-[14px] underline text-corpo">{p.cv_nome ? t.cvCambia : t.cvScegli}</span>
              </button>
              <span className="block mt-1.5 text-[13px] text-corpo">{t.cvSub}</span>
            </div>
          </>}

          {passo === 'riepilogo' && <>
            <span className={occhiello}>{t.controlla}</span>
            <h2 className={titolo}>{t.tutto}</h2>
            <dl className="rounded-[16px] border border-line divide-y divide-line text-[15px]">
              {([
                [t.rEvento, ev.title, null],
                [t.rRuolo, ruoloL(ruolo), 'ruolo'],
                [t.rNome, `${p.nome} ${p.cognome}`.trim(), 'contatti'],
                [t.rTelefono, formattaTel(p.telefono), 'contatti'],
                [t.rFoto, String(p.foto.length), 'foto'],
                [t.rViaggio, [t.mezzi[p.mezzo as 'treno'], p.mezzo !== 'auto' ? t.abbonamenti[p.abbonamento as 'ga'] : ''].filter(Boolean).join(' · '), 'viaggio'],
                [t.rLingue, p.lingue.map(l => LINGUE_L[lang][l] ?? l).join(', '), 'lingue'],
                [t.rCompenso, compenso === 'denaro' ? t.denaro : `${t.biglietto}${nomeBig ? `: ${nomeBig}` : ''}`, 'compenso'],
                ...(p.cv_nome ? [[t.cv, p.cv_nome, 'te'] as [string, string, Passo]] : []),
              ] as [string, string, Passo | null][]).map(([k, v, dest], n) => (
                <div key={n} className="flex items-start gap-3 px-4 py-3">
                  <dt className="text-corpo w-[96px] shrink-0">{k}</dt>
                  <dd className={`flex-1 min-w-0 text-ink font-semibold break-words ${k === t.iban ? 'tabular-nums' : ''}`}>{v}</dd>
                  {dest && <button type="button" onClick={() => vaiA(dest)} className="text-[13px] underline text-corpo shrink-0">{t.modifica}</button>}
                </div>
              ))}
            </dl>
            {compenso === 'denaro' && !ibanValido(p.iban) && <p className="text-corpo text-[14px]">{t.ibanDopo}</p>}
            {err && <p className="text-primary text-[14px]" role="alert">{err}</p>}
          </>}

          {passo === 'fatto' && (
            <div className="flex-1 grid place-items-center text-center gap-3 py-8">
              <span className="w-[72px] h-[72px] rounded-full bg-[#e5f2ea] dark:bg-[#163024] grid place-items-center" aria-hidden>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-[#0b6e3c] dark:text-[#5cc98f]"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </span>
              <h2 className={titolo}>{t.inviata}</h2>
              <p className="text-corpo text-[15px] max-w-[34ch]">{t.inviataTesto}</p>
              <p className="text-ink font-semibold text-[15px] max-w-[34ch]">{t.datiSalvati}</p>
            </div>
          )}
        </div>

        {/* piede: Indietro stretto a sinistra, Continua largo (posizione 3, 17.11.2026) */}
        <div className="shrink-0 border-t border-line px-5 pt-3.5 flex gap-2.5 bg-card" style={{ paddingBottom: 'max(18px, env(safe-area-inset-bottom))' }}>
          {i > 0 && passo !== 'fatto' && (
            <button type="button" onClick={() => { setErr(''); setI(x => Math.max(0, x - 1)) }} disabled={invio}
              className="h-[52px] px-4 rounded-[14px] border-[1.5px] border-line text-ink font-semibold text-[14.5px] shrink-0 hover:border-ink/50">{t.indietro}</button>
          )}
          <button type="button" onClick={avanti} disabled={!puoContinuare || invio}
            className="flex-1 h-[52px] rounded-[14px] bg-primary text-white font-bold text-[15.5px] disabled:opacity-40 hover:brightness-95">
            {passo === 'intro' ? t.inizia : passo === 'riepilogo' ? (invio ? t.invio : t.invia) : passo === 'fatto' ? t.fine : t.continua}
          </button>
        </div>
      </div>
    </div>
  )
}
