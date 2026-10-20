'use client'

import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import {
  TL, PREF, apiLavoro, fmtStipendio, fmtPerc, fmtLuogo, fmtData, fileInDataUrl,
  leggiSalvate, scriviSalvate, type Offerta,
} from '@/lib/lavoro'
import DescrizioneOfferta from './DescrizioneOfferta'
import { useTurnstile } from '@/lib/useTurnstile'

const LS_CANDIDATO = 'lavoro-candidato'

// Testi della scheda (in aggiunta a TL di lib/lavoro): 4 lingue.
type TestiScheda = {
  occhiello: string; inBreve: string; ilLavoro: string; come: string; azienda: string; candidatiOra: string
  aperte: string; ultimoGiorno: string; ancora: (n: number) => string; pubblicataIl: string; scadeIl: string; scade: string
  codice: string; vicino: (c: string) => string; settore: string; luogoLavoro: string; svizzera: string
  viaTI: string; viaEmail: string; scadenzaAria: string; candidaturaAria: string
  p1t: string; p1: string; p2t: string; p2: (a: string) => string; p3t: string; p3: string
}
const TD: Record<Lang, TestiScheda> = {
  it: {
    occhiello: 'Offerta di lavoro', inBreve: 'In breve', ilLavoro: 'Il lavoro', come: 'Come candidarsi', azienda: "L'azienda", candidatiOra: 'Candidati ora',
    aperte: 'Candidature aperte', ultimoGiorno: 'ultimo giorno', ancora: n => n === 1 ? 'ancora 1 giorno' : `ancora ${n} giorni`, pubblicataIl: 'Pubblicata il', scadeIl: 'scade il', scade: 'Scade',
    codice: 'Codice annuncio', vicino: c => `Altre offerte vicino a ${c}`, settore: 'Settore', luogoLavoro: 'Luogo di lavoro', svizzera: 'Svizzera',
    viaTI: 'Candidatura tramite tuttoItalia', viaEmail: "Si apre un'email già pronta", scadenzaAria: "Scadenza dell'annuncio", candidaturaAria: 'Candidatura',
    p1t: 'Premi «Candidati ora»', p1: 'Scrivi nome ed email. Il CV è facoltativo: PDF, Word o una foto.',
    p2t: 'tuttoItalia la inoltra', p2: a => `La candidatura arriva a ${a} senza passaggi in più.`,
    p3t: "L'azienda ti risponde", p3: 'Ti contatta direttamente per un colloquio.',
  },
  de: {
    occhiello: 'Stellenangebot', inBreve: 'Auf einen Blick', ilLavoro: 'Die Stelle', come: 'So bewirbst du dich', azienda: 'Das Unternehmen', candidatiOra: 'Jetzt bewerben',
    aperte: 'Bewerbungen offen', ultimoGiorno: 'letzter Tag', ancora: n => n === 1 ? 'noch 1 Tag' : `noch ${n} Tage`, pubblicataIl: 'Veröffentlicht am', scadeIl: 'läuft ab am', scade: 'Läuft ab',
    codice: 'Inserat-Nr.', vicino: c => `Weitere Angebote in der Nähe von ${c}`, settore: 'Branche', luogoLavoro: 'Arbeitsort', svizzera: 'Schweiz',
    viaTI: 'Bewerbung über tuttoItalia', viaEmail: 'Öffnet eine vorbereitete E-Mail', scadenzaAria: 'Ablauf des Inserats', candidaturaAria: 'Bewerbung',
    p1t: 'Tippe auf «Jetzt bewerben»', p1: 'Gib Name und E-Mail ein. Der Lebenslauf ist freiwillig: PDF, Word oder ein Foto.',
    p2t: 'tuttoItalia leitet sie weiter', p2: a => `Die Bewerbung geht ohne Umwege an ${a}.`,
    p3t: 'Das Unternehmen meldet sich', p3: 'Es kontaktiert dich direkt für ein Gespräch.',
  },
  fr: {
    occhiello: "Offre d'emploi", inBreve: 'En bref', ilLavoro: 'Le poste', come: 'Comment postuler', azienda: "L'entreprise", candidatiOra: 'Postuler maintenant',
    aperte: 'Candidatures ouvertes', ultimoGiorno: 'dernier jour', ancora: n => n === 1 ? 'encore 1 jour' : `encore ${n} jours`, pubblicataIl: 'Publiée le', scadeIl: 'expire le', scade: 'Expire',
    codice: "Code de l'annonce", vicino: c => `Autres offres près de ${c}`, settore: 'Secteur', luogoLavoro: 'Lieu de travail', svizzera: 'Suisse',
    viaTI: 'Candidature via tuttoItalia', viaEmail: 'Ouvre un e-mail déjà prêt', scadenzaAria: "Échéance de l'annonce", candidaturaAria: 'Candidature',
    p1t: 'Appuie sur « Postuler maintenant »', p1: 'Indique ton nom et ton e-mail. Le CV est facultatif : PDF, Word ou une photo.',
    p2t: 'tuttoItalia la transmet', p2: a => `La candidature arrive directement chez ${a}.`,
    p3t: "L'entreprise te répond", p3: 'Elle te contacte directement pour un entretien.',
  },
  en: {
    occhiello: 'Job offer', inBreve: 'At a glance', ilLavoro: 'The job', come: 'How to apply', azienda: 'The company', candidatiOra: 'Apply now',
    aperte: 'Applications open', ultimoGiorno: 'last day', ancora: n => n === 1 ? '1 day left' : `${n} days left`, pubblicataIl: 'Posted on', scadeIl: 'expires on', scade: 'Expires',
    codice: 'Job ID', vicino: c => `More jobs near ${c}`, settore: 'Sector', luogoLavoro: 'Place of work', svizzera: 'Switzerland',
    viaTI: 'Application via tuttoItalia', viaEmail: 'Opens a ready-made email', scadenzaAria: 'Listing deadline', candidaturaAria: 'Application',
    p1t: 'Tap "Apply now"', p1: 'Enter your name and email. Your CV is optional: PDF, Word or a photo.',
    p2t: 'tuttoItalia forwards it', p2: a => `Your application goes straight to ${a}.`,
    p3t: 'The company replies', p3: 'They contact you directly for an interview.',
  },
}

// Giorno di calendario (UTC a mezzanotte) di una data ISO, nell'ora locale del visitatore.
const giorno = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
const dataBreve = (iso: string) => new Date(iso).toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' })
const dominio = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }

// ── icone (tratto, colore dal testo) ──
const Ic = ({ d, s = 20 }: { d: React.ReactNode; s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
)
const IcPin = (p: { s?: number }) => <Ic {...p} d={<><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>} />
const IcGrado = (p: { s?: number }) => <Ic {...p} d={<><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5V12h8.5" /></>} />
const IcValigia = (p: { s?: number }) => <Ic {...p} d={<><rect x="3.5" y="7" width="17" height="12.5" rx="2" /><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7" /></>} />
const IcFreccia = (p: { s?: number }) => <Ic {...p} d={<path d="M5 12h14M13 6l6 6-6 6" />} />
const IcCalendario = (p: { s?: number }) => <Ic {...p} d={<><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /></>} />
const IcFumetto = (p: { s?: number }) => <Ic {...p} d={<path d="M4 5h16v11H8l-4 4z" />} />
const IcSettore = (p: { s?: number }) => <Ic {...p} d={<path d="M3 9V7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5V9a3 3 0 0 0 0 6v1.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V15a3 3 0 0 0 0-6z" />} />
const IcSoldi = (p: { s?: number }) => <Ic {...p} d={<><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6.5 9.5v.01M17.5 14.5v.01" /></>} />

const VERDE_TENUE = 'bg-[rgb(var(--ev-verde)/.12)] text-[rgb(var(--ev-verde))]'
const BTN_ROSSO = 'flex items-center justify-center gap-2 rounded-full bg-primary text-white font-sans font-black tracking-[.01em] transition hover:brightness-90 active:scale-[.98]'
const BTN_BORDO = 'flex items-center justify-center gap-2 h-[46px] rounded-full border-[1.5px] border-line bg-card text-ink font-sans font-bold text-[15px] px-3 transition-colors hover:border-ink'

function TesseraLogo({ src, azienda, piccola = false }: { src: string; azienda: string; piccola?: boolean }) {
  return (
    <div className={`${piccola ? 'w-[150px] h-[60px]' : 'w-[160px] h-[60px] sm:w-[196px] sm:h-[72px]'} shrink-0 rounded-[14px] bg-white border border-line flex items-center justify-center px-4 py-2.5`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={`Logo ${azienda}`} className="max-w-full max-h-full object-contain block" />
    </div>
  )
}

/**
 * Dettaglio di un'offerta. `iniziale` arriva dal build (pagina statica) oppure è null
 * (pagina /lavoro/offerta?id=…): in entrambi i casi si ricarica dall'API per sapere se
 * l'offerta è ancora aperta. `vicine`: altre offerte della bacheca nella stessa zona (dal build).
 */
export default function Dettaglio({ lang, iniziale, vicine = [] }: { lang: Lang; iniziale: Offerta | null; vicine?: Offerta[] }) {
  const t = TL[lang]
  const d = TD[lang]
  const [o, setO] = useState<Offerta | null>(iniziale)
  const [chiusa, setChiusa] = useState(false)
  const [nonTrovata, setNonTrovata] = useState(false)
  const [salvata, setSalvata] = useState(false)
  const [foglio, setFoglio] = useState(false)
  const [copiato, setCopiato] = useState(false)
  // Oggi si calcola solo nel browser: la pagina è statica, i giorni rimasti cambiano ogni giorno.
  const [oggi, setOggi] = useState<number | null>(null)

  useEffect(() => {
    setOggi(giorno(new Date()))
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
  const luogo = fmtLuogo(o)
  const citta = o.localita || o.cantone || ''
  const perc = fmtPerc(o)
  const percMax = o.perc_max ?? o.perc_min
  const contratto = o.contratto ? t.contratti[o.contratto] || '' : ''
  const inizio = o.inizio === 'subito' ? t.daSubito : o.inizio ? `${t.dal} ${fmtData(o.inizio, lang)}` : ''
  const stipendio = fmtStipendio(o, lang)
  const settore = o.settore ? t.settori[o.settore] || '' : ''
  const lingue = (o.lingue || []).filter(l => t.lingue[l])
  const codice = (o.slug || o.id || '').replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase()

  // Scadenza: giorni rimasti e quota di tempo trascorso fra pubblicazione e scadenza.
  const sca = o.scade_at ? giorno(new Date(o.scade_at)) : null
  const pub = o.pubblicato_at ? giorno(new Date(o.pubblicato_at)) : null
  const rimasti = sca != null && oggi != null ? Math.max(0, Math.round((sca - oggi) / 864e5)) : null
  const quota = sca != null && pub != null && oggi != null && sca > pub ? Math.min(1, Math.max(0.04, (oggi - pub) / (sca - pub))) : null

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
  const haAzione = c.modo === 'tuttoitalia' || (c.modo === 'link' && !!c.link) || (c.modo === 'email' && !!c.email) || !!tel
  function primario(cls: string, breve: boolean) {
    const testo = breve ? t.candidati : d.candidatiOra
    if (c.modo === 'tuttoitalia') return <button type="button" onClick={() => setFoglio(true)} className={cls}>{testo}</button>
    if (c.modo === 'link' && c.link) return <a href={c.link} target="_blank" rel="noopener noreferrer" className={cls}>{testo}</a>
    if (c.modo === 'email' && c.email) return <a href={`mailto:${c.email}?subject=${encodeURIComponent(`${t.candidati}: ${o!.titolo}`)}`} className={cls}>{testo}</a>
    if (tel) return <a href={`tel:${tel}`} className={cls}>{t.chiama}</a>
    return null
  }
  const sottoBtn = c.modo === 'tuttoitalia' ? d.viaTI
    : c.modo === 'link' && c.link ? t.candidatiSito
    : c.modo === 'email' && c.email ? d.viaEmail
    : tel ? (c.telefono || '') : ''

  const chips: [React.ReactNode, string][] = ([
    [<IcPin key="l" s={16} />, luogo],
    [<IcGrado key="g" s={16} />, perc || ''],
    [<IcValigia key="c" s={16} />, contratto],
    [<IcFreccia key="i" s={16} />, inizio],
  ] as [React.ReactNode, string][]).filter(([, v]) => v)

  type Dato = { k: string; icona: React.ReactNode; etichetta: string; valore: React.ReactNode; sotto?: string }
  const dati: Dato[] = []
  if (citta) dati.push({ k: 'luogo', icona: <IcPin />, etichetta: d.luogoLavoro, valore: citta, sotto: [o.localita && o.cantone ? o.cantone : '', o.zona ? t.zone[o.zona] : d.svizzera].filter(Boolean).join(' · ') })
  if (perc) dati.push({ k: 'grado', icona: <IcGrado />, etichetta: t.occupazione, valore: perc, sotto: percMax ? (percMax >= 90 ? t.fasce.pieno : t.fasce.parziale) : undefined })
  if (contratto) dati.push({ k: 'contratto', icona: <IcValigia />, etichetta: t.contratto, valore: contratto })
  if (inizio) dati.push({ k: 'inizio', icona: <IcCalendario />, etichetta: t.inizio, valore: inizio })
  if (lingue.length) dati.push({
    k: 'lingue', icona: <IcFumetto />, etichetta: t.lingueRichieste,
    valore: (
      <span className="flex flex-wrap gap-1.5 mt-1">
        {lingue.map(l => (
          <span key={l} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ink/[.04] pl-1.5 pr-2.5 py-[3px] text-[14px] font-bold text-ink">
            <i className="not-italic text-[10.5px] font-black tracking-[.04em] rounded-full bg-ink text-page px-1.5 py-0.5">{l.toUpperCase()}</i>{t.lingue[l]}
          </span>
        ))}
      </span>
    ),
  })
  if (settore) dati.push({ k: 'settore', icona: <IcSettore />, etichetta: d.settore, valore: settore })
  if (stipendio) dati.push({ k: 'stipendio', icona: <IcSoldi />, etichetta: t.stipendio, valore: stipendio })

  const descr = (o.descrizione || '').trim()

  return (
    <>
      <article className="container-tt pt-4 pb-32 lg:pb-16">
        <a href={`${PREF[lang]}/lavoro`} className="inline-flex items-center gap-1.5 min-h-[44px] font-sans text-[15px] font-medium text-meta hover:text-primary">
          <Ic s={16} d={<path d="M19 12H5M11 6l-6 6 6 6" />} />
          {t.altreOfferte}
        </a>

        {/* ── testata ── */}
        <header className="relative mt-1 rounded-[22px] border border-line bg-ink/[.03] overflow-hidden">
          <div aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: 'linear-gradient(90deg, #0a7343 0 33.3%, #ffffff 33.3% 66.6%, #c8102e 66.6%)' }} />
          <div className="grid gap-5 md:gap-7 md:grid-cols-[minmax(0,1fr)_auto] md:items-end px-5 pt-[26px] pb-[22px] md:px-[34px] md:pt-[34px] md:pb-[30px]">
            <div className="min-w-0">
              {o.logo && <div className="mb-[22px]"><TesseraLogo src={o.logo} azienda={o.azienda} /></div>}
              <p className="font-sans text-[12px] font-bold tracking-[.14em] uppercase text-primary">{d.occhiello}{settore ? ` · ${settore}` : ''}</p>
              <h1 className="mt-1.5 font-sans font-black text-ink text-[38px] sm:text-[48px] lg:text-[60px] leading-none tracking-[-.035em] [text-wrap:balance] break-words">{o.titolo}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-2.5 font-sans text-[17px]">
                {o.azienda_sito
                  ? <a href={o.azienda_sito} target="_blank" rel="noopener noreferrer" className="font-bold text-ink underline decoration-line underline-offset-4 hover:decoration-current">{o.azienda}</a>
                  : <span className="font-bold text-ink">{o.azienda}</span>}
                {o.verificata && (
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-bold ${VERDE_TENUE}`}>
                    <Ic s={13} d={<path d="M20 6 9 17l-5-5" />} />{t.verificata}
                  </span>
                )}
              </div>
              {chips.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {chips.map(([ic, v]) => (
                    <span key={v} className="inline-flex items-center gap-[7px] h-[38px] px-3.5 rounded-full bg-card border border-line font-sans text-[14.5px] font-medium text-ink">
                      <span className="text-meta flex">{ic}</span>{v}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {(o.scade_at || o.pubblicato_at) && (
              <aside aria-label={d.scadenzaAria} className="md:min-w-[230px] md:max-w-[280px] rounded-[14px] border border-line bg-card px-[18px] py-4 font-sans">
                <small className="block text-[12px] font-bold tracking-[.1em] uppercase text-meta">{d.aperte}</small>
                {o.scade_at && (
                  <strong className="block mt-1 min-h-[34px] text-[26px] font-black text-ink tracking-[-.02em] tabular-nums">
                    {rimasti == null ? '' : rimasti === 0 ? d.ultimoGiorno : d.ancora(rimasti)}
                  </strong>
                )}
                {quota != null && (
                  <div aria-hidden className="mt-2.5 h-1.5 rounded-full bg-line overflow-hidden">
                    <i className="block h-full rounded-full bg-[rgb(var(--ev-verde))]" style={{ width: `${Math.round(quota * 100)}%` }} />
                  </div>
                )}
                <p className="mt-2 text-[13px] text-meta">
                  {o.pubblicato_at && <>{d.pubblicataIl} {fmtData(o.pubblicato_at, lang)}</>}
                  {o.pubblicato_at && o.scade_at && ' · '}
                  {o.scade_at && <>{o.pubblicato_at ? d.scadeIl : t.scade} {fmtData(o.scade_at, lang)}</>}
                </p>
              </aside>
            )}
          </div>
        </header>

        {/* ── corpo ── */}
        <div className="mt-[34px] grid gap-11 lg:grid-cols-[minmax(0,1fr)_340px] items-start">
          <div className="min-w-0 space-y-11">
            {dati.length > 0 && (
              <section aria-labelledby="t-dati">
                <h2 id="t-dati" className="font-sans font-black text-ink text-[26px] tracking-[-.02em] mb-4">{d.inBreve}</h2>
                <dl className="grid sm:grid-cols-2 rounded-[14px] border border-line bg-card overflow-hidden">
                  {dati.map((x, i) => (
                    <div key={x.k} className={`flex gap-3.5 items-start px-5 py-[18px] border-line ${i < dati.length - 1 ? 'border-b' : ''} ${i < dati.length - (dati.length % 2 === 0 ? 2 : 1) ? 'sm:border-b' : 'sm:border-b-0'} ${i % 2 === 0 && i < dati.length - 1 ? 'sm:border-r' : ''} ${i === dati.length - 1 && dati.length % 2 === 1 ? 'sm:col-span-2' : ''}`}>
                      <span aria-hidden className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${VERDE_TENUE}`}>{x.icona}</span>
                      <div className="min-w-0 font-sans">
                        <dt className="text-[12px] font-bold tracking-[.09em] uppercase text-meta">{x.etichetta}</dt>
                        <dd className="mt-[3px] text-[17px] font-bold text-ink leading-[1.3] break-words">
                          {x.valore}
                          {x.sotto && <span className="block mt-0.5 text-[13.5px] font-normal text-meta">{x.sotto}</span>}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {descr && (
              <section aria-labelledby="t-lavoro">
                <h2 id="t-lavoro" className="font-sans font-black text-ink text-[26px] tracking-[-.02em] mb-4">{d.ilLavoro}</h2>
                <DescrizioneOfferta testo={descr} />
              </section>
            )}

            {c.modo === 'tuttoitalia' && (
              <section aria-labelledby="t-come">
                <h2 id="t-come" className="font-sans font-black text-ink text-[26px] tracking-[-.02em] mb-4">{d.come}</h2>
                <ol className="grid gap-3 md:grid-cols-3">
                  {([[d.p1t, d.p1], [d.p2t, d.p2(o.azienda)], [d.p3t, d.p3]] as [string, string][]).map(([titolo, testo], i) => (
                    <li key={i} className="rounded-[14px] border border-line bg-card p-[18px] font-sans">
                      <span aria-hidden className="w-[30px] h-[30px] rounded-full bg-ink text-page font-black text-[14px] flex items-center justify-center">{i + 1}</span>
                      <b className="block mt-3 text-ink text-[16px]">{titolo}</b>
                      <p className="mt-1 text-[14px] text-meta leading-[1.45]">{testo}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section aria-labelledby="t-azienda">
              <h2 id="t-azienda" className="font-sans font-black text-ink text-[26px] tracking-[-.02em] mb-4">{d.azienda}</h2>
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 rounded-[14px] border border-line bg-card p-5 font-sans">
                {o.logo && <TesseraLogo src={o.logo} azienda={o.azienda} piccola />}
                <div className="min-w-0">
                  <b className="block text-[19px] text-ink">{o.azienda}</b>
                  {luogo && <p className="mt-1 text-[14.5px] text-meta">{luogo}</p>}
                  {o.azienda_sito && (
                    <a href={o.azienda_sito} target="_blank" rel="noopener noreferrer" className="mt-2.5 inline-flex items-center gap-1.5 min-h-[44px] font-bold text-[14.5px] text-[rgb(var(--ev-verde))] hover:underline underline-offset-[3px] break-all">
                      {dominio(o.azienda_sito)}
                      <Ic s={14} d={<path d="M14 4h6v6M20 4l-9 9M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />} />
                    </a>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Riquadro candidatura: fisso a destra su desktop, nel flusso su telefono (con la barra in basso). */}
          <aside aria-label={d.candidaturaAria} className="lg:sticky lg:top-[calc(var(--hdr-h,64px)+16px)] rounded-[22px] border border-line bg-card p-[22px] shadow-[0_18px_40px_-24px_rgba(20,20,20,.28)] font-sans">
            {primario(`${BTN_ROSSO} w-full h-14 text-[17px] px-5 text-center`, false)}
            {sottoBtn && <p className="mt-2.5 text-center text-[13px] text-meta">{sottoBtn}</p>}
            {c.modo === 'telefono' && c.whatsapp && wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={`${BTN_BORDO} mt-3 w-full`}>{t.whatsapp}</a>
            )}
            <div className={`grid grid-cols-2 gap-2 ${haAzione ? 'mt-4' : ''}`}>
              <button type="button" onClick={salva} aria-pressed={salvata} className={`${BTN_BORDO} ${salvata ? '!bg-ink !text-page !border-ink' : ''}`}>
                <Ic s={17} d={<path d="M6 3.5h12v17l-6-4-6 4z" fill={salvata ? 'currentColor' : 'none'} />} />
                {salvata ? t.salvata : t.salva}
              </button>
              <button type="button" onClick={condividi} className={BTN_BORDO}>
                <Ic s={17} d={<><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" /></>} />
                {copiato ? t.copiato : t.condividi}
              </button>
            </div>
            <dl className="mt-5 pt-4 border-t border-line grid gap-2.5 text-[14px]">
              {o.pubblicato_at && <div className="flex justify-between gap-3"><dt className="text-meta">{t.pubblicata}</dt><dd className="font-bold text-ink text-right tabular-nums">{dataBreve(o.pubblicato_at)}</dd></div>}
              {o.scade_at && <div className="flex justify-between gap-3"><dt className="text-meta">{d.scade}</dt><dd className="font-bold text-ink text-right tabular-nums">{dataBreve(o.scade_at)}</dd></div>}
              {codice && <div className="flex justify-between gap-3"><dt className="text-meta">{d.codice}</dt><dd className="font-bold text-ink text-right tabular-nums">{codice}</dd></div>}
            </dl>
          </aside>
        </div>

        {/* ── altre offerte vere della bacheca nella stessa zona ── */}
        {vicine.length > 0 && citta && (
          <section aria-labelledby="t-altre" className="mt-14 pt-7 border-t border-line">
            <h2 id="t-altre" className="font-sans font-black text-ink text-[26px] tracking-[-.02em] mb-4">{d.vicino(citta)}</h2>
            <ul className="grid gap-3 md:grid-cols-3">
              {vicine.map(v => {
                const dettagli = [fmtLuogo(v), fmtPerc(v)].filter(Boolean).join(' · ')
                return (
                  <li key={v.id} className="relative flex gap-3.5 items-start rounded-[14px] border border-line bg-card p-[18px] font-sans transition-colors hover:border-ink">
                    {v.logo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={v.logo} alt="" loading="lazy" className="w-12 h-12 shrink-0 rounded-xl object-contain bg-white border border-line p-1" />
                    )}
                    <div className="min-w-0">
                      <a href={`/lavoro/${v.slug}`} className="block font-bold text-ink text-[16px] leading-snug after:absolute after:inset-0 after:content-[''] focus:outline-none focus-visible:underline">{v.titolo}</a>
                      <p className="mt-1 text-[14px] text-corpo">{v.azienda}</p>
                      {dettagli && <p className="mt-0.5 text-[13px] text-meta">{dettagli}</p>}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </article>

      {/* Telefono: barra fissa in basso con titolo, azienda e bottone. */}
      {haAzione && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card px-4 pt-2.5 shadow-[0_-10px_30px_rgba(0,0,0,.1)]" style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
          <div className="flex items-center gap-3 max-w-[640px] mx-auto font-sans">
            <div className="min-w-0 flex-1">
              <b className="block text-ink text-[15px] truncate">{o.titolo} · {o.azienda}</b>
              <span className="block text-[12.5px] text-meta truncate">{[citta, o.scade_at ? `${d.scadeIl} ${dataBreve(o.scade_at)}` : ''].filter(Boolean).join(' · ')}</span>
            </div>
            {primario(`${BTN_ROSSO} shrink-0 h-12 px-6 text-[16px]`, true)}
          </div>
          {copiato && <p className="text-center font-sans text-[13px] text-meta pt-1">{t.copiato}</p>}
        </div>
      )}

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
    return () => { document.body.style.overflow = ''; window.scrollTo(0, y) }
  }, [])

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
      <div className="absolute inset-0 bg-black/50" />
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
