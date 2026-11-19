'use client'

// Modulo di partecipazione a un concorso. Parla con le API pubbliche del gestionale
// (NEXT_PUBLIC_ADMIN_URL, come AccountMenu e i commenti):
//   GET  /api/pubblico/concorsi/stato?slug=<slug>     stato del concorso e, con il token, profilo, "gia' partecipato",
//                                                     pausa fra due iscrizioni e blocco del quiz
//   POST /api/pubblico/concorsi/partecipa              iscrizione (token OBBLIGATORIO)
//   POST /api/pubblico/concorsi/quiz/verifica|esito    quiz a passi (vedi QuizAPassi.tsx)
// Il token e' quello del membro del sito (lib/membro.ts, nel localStorage). Chi non e' collegato vede
// l'invito ad accedere o registrarsi: la finestra di accesso e' quella dell'header (AccountMenu), che si
// apre con l'evento 'apri-accesso'; dopo l'accesso il modulo si aggiorna da solo, senza lasciare la pagina.
//
// Il browser NON decide nulla: la correttezza del quiz, l'eta', il paese, i doppioni, la pausa di 24 ore fra due
// iscrizioni e l'orario di chiusura li stabilisce il server; i controlli qui sotto servono solo a risparmiare un giro
// a chi sbaglia (e a dare messaggi chiari). Ogni codice errore del contratto ha il suo messaggio (testi.ts).
//
// Quale schermata si vede (nell'ordine): concorso inesistente, chiuso, estratto o non ancora aperto · invito
// all'accesso · gia' partecipato · senza termini attivi non si partecipa · pausa di 24 ore · quiz a passi (bloccato,
// da fare, superato) · modulo con tutti i dati obbligatori.
import '@/lib/primo-del-mese'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import Link from '@/components/Link'
import { leggiMembro } from '@/lib/membro'
import type { DomandaQuiz, DomandaSondaggio, RichiestaPartecipa, RispostaPartecipa, RispostaStato } from './tipi'
import TelefonoPaese, { telefonoSvizzeroValido } from './TelefonoPaese'
import IndirizzoSuggerito from './IndirizzoSuggerito'
import { TESTI_FORM, type TestiForm } from './testi'
import { eFuturo, fmtDataOra, fmtQuando, type LangConc } from './formato'
import { ADMIN, postJson } from './api'
import QuizAPassi, { type ErroreServer } from './QuizAPassi'
import { dimenticaQuizSuperato, leggiQuizSuperato, type QuizSuperato } from './quizMemoria'
import Scadenza from './Scadenza'
import { segnaPartecipato } from './giaPartecipato'
import ConfermaPremium, { type InfoConcorso } from './ConfermaPremium'

const STATI_VALIDI = ['aperto', 'non_ancora', 'chiuso', 'estratto', 'inesistente']
const NAZIONI_SUGGERITE = ['Svizzera', 'Liechtenstein', 'Italia', 'Germania', 'Francia', 'Austria']
const SESSI = ['F', 'M', 'altro'] as const

type Props = {
  slug: string
  usaQuiz: boolean
  /** quiz a passi (valore del build: il gestionale lo conferma o lo corregge con RispostaStato.quizAPassi) */
  quizAPassi: boolean
  domande: DomandaQuiz[]
  sondaggio: DomandaSondaggio[]
  etaMinima: number
  paesiAmmessi: string[]
  /** testo dei termini mostrato: `id` e' quello che il server registra come accettato (termini_id) */
  termini: { id: string; titolo: string; contenuto: string } | null
  /** Estrazione scritta nella pagina: serve se l'API non manda la data. */
  estrazione: string | null
  lang?: LangConc
  /** dati del concorso per il biglietto di conferma (titolo, premio, luogo, locandina, link) */
  info?: InfoConcorso
}

type Fase =
  | { t: 'carico' }
  | { t: 'rete' }
  | { t: 'stato'; s: RispostaStato; conToken: boolean }
  | { t: 'fatto'; email: string; estrazione: string | null }

type Dati = {
  nome: string; cognome: string; data_nascita: string; sesso: string; telefono: string
  indirizzo: string; numero_civico: string; cap: string; luogo: string; nazione: string
}

const str = (x: unknown): string => (typeof x === 'string' ? x : '')

// ── date ──────────────────────────────────────────────────────────────────────

function leggiData(s: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim())
  if (!m) return null
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3])
  const dt = new Date(Date.UTC(y, mo - 1, d))
  if (y < 1900 || dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null
  return { y, m: mo, d }
}
const dopo = (a: { y: number; m: number; d: number }, b: { y: number; m: number; d: number }) =>
  a.y !== b.y ? a.y > b.y : a.m !== b.m ? a.m > b.m : a.d > b.d
function etaAnni(n: { y: number; m: number; d: number }, oggi: { y: number; m: number; d: number }): number {
  return oggi.y - n.y - (oggi.m < n.m || (oggi.m === n.m && oggi.d < n.d) ? 1 : 0)
}
/** Telefono come lo vede il gestionale: i punti (comuni in Svizzera, "079.123.45.67") diventano spazi, spazi multipli ridotti. */
// stessa frase a meno di maiuscole, spazi e punteggiatura finale
const uguali = (a: string, b: string): boolean => {
  const n = (x: string) => x.toLowerCase().replace(/\s+/g, ' ').replace(/[\s.?!:;]+$/, '').trim()
  return n(a) === n(b)
}
const telefonoPulito = (s: string): string => s.replace(/\./g, ' ').replace(/\s+/g, ' ').trim()
const oggiLocale = () => { const o = new Date(); return { y: o.getFullYear(), m: o.getMonth() + 1, d: o.getDate() } }
const oggiTesto = () => { const o = oggiLocale(); return `${o.y}-${String(o.m).padStart(2, '0')}-${String(o.d).padStart(2, '0')}` }
/** Il sesso del profilo nel formato del modulo (F, M, altro); qualunque altra cosa = non scelto. */
const sessoDaProfilo = (x: unknown): string => {
  const v = str(x).trim().toLowerCase()
  return v === 'f' ? 'F' : v === 'm' ? 'M' : v === 'altro' ? 'altro' : ''
}
/** Un gettone del quiz che vale ancora abbastanza per compilare il modulo (almeno un minuto). */
const gettoneVivo = (q: QuizSuperato | null): q is QuizSuperato => !!q && Date.parse(q.scade) - Date.now() > 60_000

// ── altezza del modulo, per non far saltare la pagina ─────────────────────────

// Durante il controllo dello stato si riserva lo spazio di quello che comparira': l'invito all'accesso, il quiz a passi
// oppure il modulo per chi e' collegato. Senza, Termini e condizioni e gli altri concorsi, sotto, scendono tutti insieme
// di mille pixel o piu'. Costanti misurate sul modulo vero (schermo stretto / largo, dal punto di rottura sm): e' una
// stima, basta a evitare il salto.
const ALTEZZA_INVITO = { stretto: 256, largo: 192 }
const ALTEZZA_QUIZ = { stretto: 544, largo: 488 }
function altezzaModulo(p: Props, stretto: boolean): number {
  if (p.quizAPassi && p.domande.length) return stretto ? ALTEZZA_QUIZ.stretto : ALTEZZA_QUIZ.largo
  const legenda = stretto ? 44 : 22
  const opzioni = (n: number) => legenda + 54 * n
  const gruppo = (righe: number[]) => (righe.length ? 24 + 62 + 20 * (righe.length - 1) + righe.reduce((a, b) => a + b, 0) : 0)
  const quiz = p.usaQuiz ? p.domande.map(d => opzioni(d.opzioni.length)) : []
  const sondaggio = p.sondaggio.map(d => (d.tipo === 'testo' ? (stretto ? 144 : 122) : d.tipo === 'multipla' ? opzioni(d.opzioni.length) : (stretto ? 98 : 76)))
  return (stretto ? 1344 : 916) + gruppo(quiz) + gruppo(sondaggio)
}

// ── componente principale: stato del concorso ─────────────────────────────────

export default function FormPartecipazione(p: Props) {
  const lang: LangConc = p.lang && TESTI_FORM[p.lang] ? p.lang : 'it'
  const T = TESTI_FORM[lang]
  const [fase, setFase] = useState<Fase>({ t: 'carico' })
  const [conToken, setConToken] = useState(false) // chi e' collegato vedra' il modulo, gli altri l'invito: serve a riservare lo spazio giusto
  // quiz a passi superato in questa pagina (la copia in sessionStorage copre il ricaricamento); legato all'email dell'account
  const [superato, setSuperato] = useState<{ q: QuizSuperato; email: string } | null>(null)
  const [avvisoQuiz, setAvvisoQuiz] = useState<string | null>(null)
  const ctrl = useRef<AbortController | null>(null)
  const fatto = useRef(false)
  const dopoLogin = useRef(false)
  const dopoQuiz = useRef(false)   // il quiz appena superato ha lasciato il posto al modulo: il focus va al suo titolo
  const slug = p.slug

  const carica = useCallback(async () => {
    ctrl.current?.abort()
    const c = new AbortController()
    ctrl.current = c
    const timer = setTimeout(() => c.abort(), 15000)
    const m = leggiMembro()
    setConToken(!!m)
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/concorsi/stato?slug=${encodeURIComponent(slug)}`, {
        headers: m ? { Authorization: `Bearer ${m.token}` } : undefined,
        signal: c.signal,
        cache: 'no-store',
      })
      const d = await r.json().catch(() => null) as RispostaStato | null
      if (!d || typeof d !== 'object' || !STATI_VALIDI.includes(d.stato)) throw new Error('risposta non valida')
      if (ctrl.current === c && !fatto.current) { setFase({ t: 'stato', s: d, conToken: !!m }); segnaPartecipato(slug, !!(d.email && d.giaPartecipato)) }
    } catch {
      // una richiesta sostituita da una piu' recente non e' un errore
      if (ctrl.current === c && !fatto.current) setFase({ t: 'rete' })
    } finally { clearTimeout(timer) }
  }, [slug])

  useEffect(() => {
    carica()
    // accesso o uscita dall'header (stesso evento di AccountMenu e dei commenti), anche da un'altra scheda
    const ricarica = () => { if (!fatto.current) carica() }
    const daStorage = (e: StorageEvent) => { if (e.key === null || e.key === 'membro') ricarica() }
    window.addEventListener('membro', ricarica)
    window.addEventListener('storage', daStorage)
    return () => {
      window.removeEventListener('membro', ricarica)
      window.removeEventListener('storage', daStorage)
      ctrl.current?.abort()
    }
  }, [carica])

  /** Errori del gestionale che cambiano la schermata (li mandano il quiz e il modulo): lo stato si corregge qui, subito. */
  const daServer = useCallback((e: ErroreServer) => {
    const aggiorna = (f: (s: RispostaStato) => RispostaStato) => setFase(x => (x.t === 'stato' ? { ...x, s: f(x.s) } : x))
    switch (e.errore) {
      case 'non_autenticato': aggiorna(s => ({ ...s, email: undefined })); break
      case 'concorso_inesistente': aggiorna(s => ({ ...s, stato: 'inesistente' })); break
      case 'concorso_non_aperto': case 'concorso_chiuso': carica(); break
      case 'gia_partecipato': aggiorna(s => ({ ...s, giaPartecipato: true })); segnaPartecipato(slug); break
      case 'attendi_intervallo':
        if (e.riprova_dopo) aggiorna(s => ({ ...s, prossimaIscrizione: e.riprova_dopo })); else carica()
        break
      case 'quiz_non_superato':
        // il gettone non vale piu' (scaduto, o di un altro account): si butta e si riparte dal quiz
        dimenticaQuizSuperato(slug); setSuperato(null); setAvvisoQuiz(TESTI_FORM[lang].qzNonSuperatoServer)
        if (e.riprova_dopo) aggiorna(s => ({ ...s, quizRiprovaDopo: e.riprova_dopo })); else carica()
        break
      case 'quiz_bloccato':
        if (e.riprova_dopo) aggiorna(s => ({ ...s, quizRiprovaDopo: e.riprova_dopo })); else carica()
        break
      default: carica()
    }
  }, [carica, slug, lang])

  /** Il gettone del quiz superato che vale ancora per questo account: quello di questa pagina, altrimenti quello in sessionStorage. */
  const gettoneDi = (email: string): QuizSuperato | null => {
    if (superato && superato.email === email && gettoneVivo(superato.q)) return superato.q
    const salvato = leggiQuizSuperato(slug, email)
    return gettoneVivo(salvato) ? salvato : null
  }

  const messaggio = (testo: string, extra?: React.ReactNode) => (
    <div role="status" className="rounded-xl border border-line bg-card p-5">
      <p className="font-sans text-[16px] leading-6 text-ink">{testo}</p>
      {extra}
    </div>
  )

  let corpo: React.ReactNode
  if (fase.t === 'carico') {
    const riserva = conToken
      ? { '--conc-attesa': `${altezzaModulo(p, true)}px`, '--conc-attesa-sm': `${altezzaModulo(p, false)}px` }
      : { '--conc-attesa': `${ALTEZZA_INVITO.stretto}px`, '--conc-attesa-sm': `${ALTEZZA_INVITO.largo}px` }
    corpo = (
      <div role="status" aria-busy="true" className="conc-attesa" style={riserva as React.CSSProperties}>
        <p className="font-sans text-[15px] text-meta">{T.caricamento}</p>
      </div>
    )
  } else if (fase.t === 'rete') {
    corpo = messaggio(T.erroreRete, <button type="button" onClick={carica} className="conc-btn conc-btn-contorno mt-4">{T.riprova}</button>)
  } else if (fase.t === 'fatto') {
    corpo = p.info ? <BigliettoConferma info={p.info} lang={lang} T={T} email={fase.email} estrazione={fase.estrazione} /> : <Conferma T={T} lang={lang} email={fase.email} estrazione={fase.estrazione} />
  } else {
    const s = fase.s
    const email = str(s.email)
    // il gestionale dice se il concorso ha il quiz a passi; se non lo dice (o non ancora) vale quello che sapeva il build
    const quizAPassi = s.quizAPassi ?? p.quizAPassi
    if (s.stato === 'inesistente') corpo = messaggio(T.inesistente)
    else if (s.stato === 'chiuso') corpo = messaggio(T.chiuso)
    else if (s.stato === 'estratto') corpo = messaggio(T.estratto)
    else if (s.stato === 'non_ancora') {
      corpo = messaggio(`${T.nonAncora}${s.apre && fmtDataOra(s.apre, lang) ? ' ' + T.nonAncoraDal(fmtDataOra(s.apre, lang)) : ''}`)
    } else if (!email) {
      // nessun account riconosciuto: o non e' collegato, o il token e' scaduto
      corpo = <Invito T={T} scaduta={fase.conToken} onClic={() => { dopoLogin.current = true }} />
    } else if (s.giaPartecipato) {
      const d = fmtDataOra(s.estrazione || p.estrazione, lang)
      corpo = p.info ? <BigliettoConferma info={p.info} lang={lang} T={T} email={null} estrazione={s.estrazione || p.estrazione} gia />
        : messaggio(`${T.giaPartecipato}${d ? ' ' + T.giaPartecipatoEstrazione(d) : ''}`)
    } else if (!p.termini) {
      // senza il testo dei termini non si fa accettare nulla: il consenso sarebbe a vuoto
      corpo = messaggio(T.terminiNonDisponibili)
    } else if (eFuturo(s.prossimaIscrizione)) {
      // una partecipazione a un altro concorso e' troppo recente: niente modulo, solo l'orario in cui si potra' partecipare
      corpo = <Attesa T={T} titolo={T.pausaTitolo} testo={T.pausaTesto(fmtQuando(s.prossimaIscrizione, lang))} quando={str(s.prossimaIscrizione)} onScaduto={carica} />
    } else {
      const gettone = quizAPassi ? gettoneDi(email) : null
      if (quizAPassi && !p.domande.length) {
        // il gestionale dice quiz a passi ma questa pagina (costruita prima) non ha le domande: si aggiorna con la prossima ricostruzione
        corpo = messaggio(T.qzNonDisponibile)
      } else if (quizAPassi && !gettone && eFuturo(s.quizRiprovaDopo)) {
        corpo = <Attesa T={T} titolo={T.qzBloccatoTitolo} testo={T.qzBloccatoTesto(fmtQuando(s.quizRiprovaDopo, lang))} quando={str(s.quizRiprovaDopo)} onScaduto={carica} />
      } else if (quizAPassi && !gettone) {
        corpo = (
          <>
            {avvisoQuiz && <div role="alert" className="conc-avviso mb-4">{avvisoQuiz}</div>}
            <QuizAPassi
              slug={slug} domande={p.domande} email={email} T={T} lang={lang} onServer={daServer}
              onSuperato={q => { dopoQuiz.current = true; setSuperato({ q, email }); setAvvisoQuiz(null) }}
            />
          </>
        )
      } else {
        corpo = (
          <Modulo
            p={p} T={T} stato={s} focusIniziale={dopoLogin.current || dopoQuiz.current}
            quizSuperato={gettone}
            onFatto={() => { fatto.current = true; dimenticaQuizSuperato(slug); segnaPartecipato(slug); setFase({ t: 'fatto', email, estrazione: s.estrazione || p.estrazione }) }}
            onServer={daServer}
            onRicarica={carica}
          />
        )
      }
    }
  }

  return (
    <div>
      {corpo}
      <noscript><p className="font-sans text-[15px] text-meta">{T.nessunJs}</p></noscript>
    </div>
  )
}

// ── invito all'accesso ────────────────────────────────────────────────────────

function apriAccesso(modo: 'login' | 'registra') {
  try { window.dispatchEvent(new CustomEvent('apri-accesso', { detail: { modo, motivo: { tipo: 'servizio', s: 'concorso' } } })) } catch { /* ambiente senza window */ }
}

function Invito({ T, scaduta, onClic }: { T: TestiForm; scaduta: boolean; onClic: () => void }) {
  return (
    <div className="rounded-xl border border-line bg-card p-5 sm:p-6">
      {scaduta ? (
        <p role="status" className="font-sans text-[16px] leading-6 text-ink">{T.sessioneScaduta}</p>
      ) : (
        <>
          <h3 className="font-cooper text-[20px] font-bold leading-6 text-ink">{T.accediTitolo}</h3>
          <p className="mt-2 max-w-[560px] font-sans text-[15px] leading-6 text-corpo">{T.accediTesto}</p>
        </>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="conc-btn" onClick={() => { onClic(); apriAccesso('login') }}>{T.accedi}</button>
        <button type="button" className="conc-btn conc-btn-contorno" onClick={() => { onClic(); apriAccesso('registra') }}>{T.registrati}</button>
      </div>
    </div>
  )
}

// ── attesa: pausa di 24 ore fra due iscrizioni, quiz fermo per 30 minuti ────────

/** Niente modulo e niente conto alla rovescia: l'orario in cui si potra' partecipare (Zurigo). A quell'ora la schermata si aggiorna da sola. */
function Attesa({ T, titolo, testo, quando, onScaduto }: { T: TestiForm; titolo: string; testo: string; quando: string; onScaduto: () => void }) {
  return (
    <div role="status" className="rounded-xl border border-line bg-card p-5 sm:p-6">
      <h3 className="font-cooper text-[20px] font-bold leading-6 text-ink">{titolo}</h3>
      <p className="mt-2 max-w-[560px] font-sans text-[16px] leading-6 text-corpo">{testo}</p>
      <Scadenza quando={quando} quandoScaduto={onScaduto} etichette={T.timer} />
      <div className="mt-4">
        <Link href="/concorsi" className="conc-btn conc-btn-contorno">{T.okTorna}</Link>
      </div>
    </div>
  )
}

// ── conferma ──────────────────────────────────────────────────────────────────

/** Biglietto d'oro: data dell'estrazione divisa in giorno e ora per la matrice. */
function BigliettoConferma({ info, lang, T, email, estrazione, gia = false }: { info: InfoConcorso; lang: LangConc; T: TestiForm; email: string | null; estrazione: string | null; gia?: boolean }) {
  const loc = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }[lang]
  const dt = estrazione ? new Date(estrazione) : null
  const ok = dt && !Number.isNaN(dt.getTime())
  const giorno = ok ? dt!.toLocaleDateString(loc, { timeZone: 'Europe/Zurich', day: 'numeric', month: 'long' }) : ''
  const ora = ok ? `${dt!.toLocaleDateString(loc, { timeZone: 'Europe/Zurich', weekday: 'long' })} · ${dt!.toLocaleTimeString(loc, { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' })}` : ''
  return <ConfermaPremium lang={lang} info={info} estrazione={fmtDataOra(estrazione, lang)} giorno={giorno} ora={ora} testoEmail={email ? T.okEmail(email) : null} gia={gia} />
}

function Conferma({ T, lang, email, estrazione }: { T: TestiForm; lang: LangConc; email: string; estrazione: string | null }) {
  const titolo = useRef<HTMLHeadingElement>(null)
  useEffect(() => { titolo.current?.focus() }, [])
  const d = fmtDataOra(estrazione, lang)
  const casa = lang === 'it' ? '' : `/${lang}`
  return (
    <div role="status" className="rounded-xl border-2 border-[#0a7d33] bg-card p-5 sm:p-6">
      <h3 ref={titolo} tabIndex={-1} className="font-cooper text-[22px] font-bold leading-7 text-ink outline-none">{T.okTitolo}</h3>
      <p className="mt-2 font-sans text-[16px] leading-6 text-corpo">{T.okTesto}</p>
      {d && <p className="mt-2 font-sans text-[16px] leading-6 text-corpo">{T.okEstrazione(d)} {T.okVincita}</p>}
      {email && <p className="mt-2 font-sans text-[16px] leading-6 text-corpo">{T.okEmail(email)}</p>}
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/concorsi" className="conc-btn">{T.okTorna}</Link>
        <a href={`${casa}/account?tab=concorsi`} className="conc-btn conc-btn-contorno">{T.okAccount}</a>
      </div>
    </div>
  )
}

// ── campi ─────────────────────────────────────────────────────────────────────

type CampoProps = {
  id: string; name: string; label: string; valore: string; onChange: (v: string) => void
  T: TestiForm; errore?: string; opzionale?: boolean; aiuto?: string
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'name' | 'value' | 'onChange'>

function Campo({ id, name, label, valore, onChange, T, errore, opzionale, aiuto, ...extra }: CampoProps) {
  const errId = `${id}-e`, aiutoId = `${id}-a`
  const obbligatorio = !opzionale && !extra.readOnly
  const descr = [errore ? errId : '', aiuto ? aiutoId : ''].filter(Boolean).join(' ') || undefined
  return (
    <div>
      <label htmlFor={id} className="conc-label">
        {label}
        {opzionale ? <span className="conc-label-opz"> ({T.facoltativo})</span> : obbligatorio ? <span aria-hidden="true"> *</span> : null}
      </label>
      <input
        id={id} name={name} value={valore} onChange={e => onChange(e.target.value)} data-campo={name}
        className="conc-campo mt-1" aria-invalid={errore ? true : undefined} aria-describedby={descr}
        aria-required={obbligatorio ? true : undefined} {...extra}
      />
      {aiuto && <p id={aiutoId} className="conc-aiuto">{aiuto}</p>}
      {errore && <p id={errId} className="conc-err">{errore}</p>}
    </div>
  )
}

// ── modulo vero e proprio ─────────────────────────────────────────────────────

type ModuloProps = {
  p: Props; T: TestiForm; stato: RispostaStato; focusIniziale: boolean
  /** quiz a passi superato: il gettone parte con l'iscrizione */
  quizSuperato: QuizSuperato | null
  onFatto: () => void; onServer: (e: ErroreServer) => void; onRicarica: () => void
}
type Generale = { testo: string; sessione?: boolean }

// Limiti come nel gestionale (src/lib/concorsi/valida.ts, LIMITI_CAMPI); solo il CAP e' un po' piu' corto (10 invece di 12): basta per ogni CAP vero
const MAX = { nome: 80, cognome: 80, indirizzo: 150, civico: 12, cap: 10, luogo: 80, nazione: 60 } as const
const haTag = (s: string) => /[<>]/.test(s)

function Modulo({ p: p0, T, stato, focusIniziale, quizSuperato, onFatto, onServer, onRicarica }: ModuloProps) {
  // i sondaggi gia' compilati in un altro concorso non si ripropongono (elenco delle domande dal server)
  const saltate = stato.sondaggioSaltato
  const p = saltate?.length ? { ...p0, sondaggio: p0.sondaggio.filter(d => !saltate.includes(d.id)) } : p0
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const idc = (n: string) => `${uid}-${n}`
  // le domande stanno nel modulo solo senza quiz a passi (con il quiz a passi si sono gia' fatte prima)
  const quiz = p.usaQuiz && !quizSuperato ? p.domande : []
  const paesi = p.paesiAmmessi
  const sondaggioObbl = p.sondaggio.some(d => d.obbligatoria)

  const [v, setV] = useState<Dati>(() => {
    const pr = stato.profilo || {}
    const predefinita = paesi.length ? (paesi.includes('Svizzera') ? 'Svizzera' : paesi[0]) : 'Svizzera'
    const naz = str(pr.nazione)
    return {
      nome: str(pr.nome), cognome: str(pr.cognome), data_nascita: str(pr.data_nascita).slice(0, 10), sesso: sessoDaProfilo(pr.sesso),
      telefono: str(pr.telefono), indirizzo: str(pr.indirizzo), numero_civico: str(pr.numero_civico), cap: str(pr.cap), luogo: str(pr.luogo),
      nazione: naz && (!paesi.length || paesi.includes(naz)) ? naz : predefinita,
    }
  })
  // I dati personali si compilano una volta sola (regola di Base44): se arrivano completi dal profilo
  // il modulo mostra un riassunto con «Modifica i dati» e chiede solo domande e sondaggio.
  const CAMPI_DATI = ['nome', 'cognome', 'data_nascita', 'sesso', 'telefono', 'indirizzo', 'numero_civico', 'cap', 'luogo', 'nazione'] as const
  const [modificaDati, setModificaDati] = useState(() => CAMPI_DATI.some(k => !v[k].trim()) || !(SESSI as readonly string[]).includes(v.sesso))
  const [risp, setRisp] = useState<Record<string, string>>({})
  const [sond, setSond] = useState<Record<string, string | string[]>>({})
  const [termini, setTermini] = useState(false)
  const [marketing, setMarketing] = useState(false)
  const [hp, setHp] = useState('')
  const [err, setErr] = useState<Record<string, string>>({})
  const [generale, setGenerale] = useState<Generale | null>(null)
  const [invio, setInvio] = useState(false)
  const [tick, setTick] = useState(0)
  const invioRef = useRef(false)
  const aperturaRef = useRef(Date.now())
  const formRef = useRef<HTMLFormElement>(null)
  const titoloRef = useRef<HTMLHeadingElement>(null)
  const avvisoRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const errRef = useRef(err)
  errRef.current = err
  // un errore su un dato personale (anche dal server) riapre i campi, se no non si vedrebbe dove correggere
  useEffect(() => { if (!modificaDati && Object.keys(err).some(k => (CAMPI_DATI as readonly string[]).includes(k))) setModificaDati(true) }, [err, modificaDati])

  // dopo l'accesso dalla finestra dell'header il focus era andato perso: lo si riporta sul titolo del modulo
  useEffect(() => { if (focusIniziale) titoloRef.current?.focus({ preventScroll: true }) }, [focusIniziale])

  // primo campo con errore, nell'ordine in cui compare nella pagina
  useEffect(() => {
    if (!tick) return
    const campi = Array.from(formRef.current?.querySelectorAll<HTMLElement>('[data-campo]') ?? [])
    const primo = campi.find(el => el.dataset.campo && errRef.current[el.dataset.campo])
    if (primo) primo.focus()
    else avvisoRef.current?.focus()
  }, [tick])

  const imposta = (k: keyof Dati) => (val: string) => { setV(x => ({ ...x, [k]: val })); if (err[k]) setErr(e => { const { [k]: _t, ...resto } = e; void _t; return resto }) }
  const togliErr = (k: string) => { if (err[k]) setErr(e => { const { [k]: _t, ...resto } = e; void _t; return resto }) }

  /** Testo breve obbligatorio: pieno, non piu' lungo del limite, senza < e > (come il gestionale). */
  function breve(valore: string, max: number): string | null {
    const x = valore.trim()
    if (!x) return T.eObbl
    if (x.length > max) return T.eLungo(max)
    if (haTag(x)) return T.eCaratteri
    return null
  }

  function valida(): Record<string, string> {
    const e: Record<string, string> = {}
    const messaggioNome = (k: 'nome' | 'cognome') => {
      const m = breve(v[k], MAX[k])
      if (m) e[k] = m
      else if (!/\p{L}/u.test(v[k])) e[k] = T.eNonValido
    }
    messaggioNome('nome'); messaggioNome('cognome')
    if (!v.data_nascita.trim()) e.data_nascita = T.eObbl
    else {
      const n = leggiData(v.data_nascita), o = oggiLocale()
      if (!n) e.data_nascita = T.eDataNonValida
      else if (dopo(n, o)) e.data_nascita = T.eFuturo
      else if (etaAnni(n, o) < p.etaMinima) e.data_nascita = T.eEta(p.etaMinima)
    }
    if (!(SESSI as readonly string[]).includes(v.sesso)) e.sesso = T.eSesso
    // tutti obbligatori, come su Base44. Telefono: da 7 a 20 caratteri (cifre, spazi e + - ( ) /, almeno 6 cifre)
    const tel = telefonoPulito(v.telefono)
    if (!tel) e.telefono = T.eObbl
    else if (!telefonoSvizzeroValido(tel)) e.telefono = T.eTelefonoCH
    else if (tel.length < 7 || tel.length > 20 || !/^[0-9 +()/-]+$/.test(tel) || tel.replace(/\D/g, '').length < 6) e.telefono = T.eTelefono
    const ind = breve(v.indirizzo, MAX.indirizzo); if (ind) e.indirizzo = ind
    // numero civico come "12", "12a", "12 bis", "3/B", "3-5": stesso criterio del gestionale
    const civ = breve(v.numero_civico, MAX.civico)
    if (civ) e.numero_civico = civ
    else if (!/^[A-Za-z0-9][A-Za-z0-9 /.-]*$/.test(v.numero_civico.trim())) e.numero_civico = T.eCivico
    const cap = v.cap.trim()
    if (!cap) e.cap = T.eObbl
    else if (cap.length > MAX.cap) e.cap = T.eLungo(MAX.cap)
    else if (!/^[A-Za-z0-9][A-Za-z0-9 -]*$/.test(cap)) e.cap = T.eCap
    const luo = breve(v.luogo, MAX.luogo); if (luo) e.luogo = luo
    const naz = v.nazione.trim()
    if (!naz) e.nazione = T.eObbl
    else if (naz.length > MAX.nazione) e.nazione = T.eLungo(MAX.nazione)
    else if (haTag(naz)) e.nazione = T.eCaratteri
    else if (paesi.length && !paesi.includes(naz)) e.nazione = T.eNazione
    for (const d of quiz) if (d.obbligatoria && !risp[d.id]) e[`q_${d.id}`] = T.eRisposta
    // sondaggio: le domande obbligatorie vanno risposte (stesso criterio del gestionale: flag `obbligatoria` di ogni domanda)
    for (const d of p.sondaggio) {
      if (!d.obbligatoria) continue
      const x = sond[d.id]
      if (Array.isArray(x) ? x.length === 0 : !(x || '').trim()) e[`s_${d.id}`] = d.tipo === 'multipla' ? T.eAlmenoUna : T.eRispostaObbl
    }
    if (!termini) e.termini = T.eTermini
    return e
  }

  // chiavi dei campi come le manda il server → chiavi dei campi di questo modulo
  function mappaCampi(campi?: Record<string, string>): Record<string, string> {
    const out: Record<string, string> = {}
    for (const [k0, msg] of Object.entries(campi || {})) {
      const k = k0.replace(/^(dati|risposte|sondaggio)\./, '')
      const chiave = quiz.some(d => d.id === k) ? `q_${k}` : p.sondaggio.some(d => d.id === k) ? `s_${k}` : k
      out[chiave] = str(msg) || T.sDatiNonValidi
    }
    return out
  }

  function mostra(errori: Record<string, string>, g: Generale | null) {
    setErr(errori); setGenerale(g); setTick(x => x + 1)
  }

  function gestisci(d: Extract<RispostaPartecipa, { ok: false }>) {
    const campi = mappaCampi(d.campi)
    switch (d.errore) {
      case 'non_autenticato': mostra({}, { testo: T.sNonAutenticato, sessione: true }); break
      case 'concorso_inesistente': case 'concorso_non_aperto': case 'concorso_chiuso': case 'gia_partecipato':
      case 'quiz_non_superato':
        onServer({ errore: d.errore, riprova_dopo: d.riprova_dopo }); break
      case 'attendi_intervallo':
        // con l'orario si passa alla schermata d'attesa; senza, un messaggio e si rilegge lo stato (che lo conosce)
        if (d.riprova_dopo) onServer({ errore: d.errore, riprova_dopo: d.riprova_dopo })
        else { mostra({}, { testo: T.sAttendi }); onRicarica() }
        break
      case 'dati_non_validi': mostra(campi, Object.keys(campi).length ? null : { testo: T.sDatiNonValidi }); break
      case 'eta_minima': mostra({ ...campi, data_nascita: T.sEta(p.etaMinima) }, null); break
      case 'paese_non_ammesso': mostra({ ...campi, nazione: T.sPaese }, null); break
      case 'termini_non_accettati': mostra({ ...campi, termini: T.sTermini }, null); break
      case 'risposte_mancanti': {
        const mancanti = { ...campi }
        if (!Object.keys(mancanti).length) for (const q of quiz) if (!risp[q.id]) mancanti[`q_${q.id}`] = T.eRisposta
        mostra(mancanti, Object.keys(mancanti).length ? null : { testo: T.sRisposte }); break
      }
      case 'troppe_richieste': mostra({}, { testo: T.sTroppeRichieste }); break
      case 'errore_server': mostra({}, { testo: T.sErroreServer }); break
      default: mostra({}, { testo: T.sErroreServer })
    }
  }

  async function invia(ev: React.FormEvent) {
    ev.preventDefault()
    if (invioRef.current) return // doppio clic o invio mentre la richiesta e' in corso
    const e = valida()
    if (Object.keys(e).length) { mostra(e, null); return }
    const m = leggiMembro()
    if (!m) { mostra({}, { testo: T.sNonAutenticato, sessione: true }); return }

    // tutti i dati del profilo sono obbligatori (la validazione qui sopra ne ha gia' verificata la presenza);
    // il gestionale accetta nel telefono solo cifre, spazi e + - ( ) /: i punti diventano spazi prima dell'invio
    const dati: RichiestaPartecipa['dati'] = {
      nome: v.nome.trim(), cognome: v.cognome.trim(), data_nascita: v.data_nascita.trim(), sesso: v.sesso,
      telefono: telefonoPulito(v.telefono), indirizzo: v.indirizzo.trim(), numero_civico: v.numero_civico.trim(),
      cap: v.cap.trim(), luogo: v.luogo.trim(), nazione: v.nazione.trim(),
    }
    const body: RichiestaPartecipa = {
      slug: p.slug, dati, termini: true, marketing, hp,
      t: Math.max(0, Math.round(Date.now() - aperturaRef.current)),
    }
    // il testo dei termini che questa pagina ha davvero mostrato: il server registra quello come accettato
    if (p.termini?.id) body.termini_id = p.termini.id
    if (quizSuperato) {
      // quiz a passi: basta il gettone firmato dal gestionale (le risposte le ha gia' controllate lui e registra quelle giuste);
      // senza gettone il server rifiuta con quiz_non_superato
      body.quiz_token = quizSuperato.token
    } else if (quiz.length) body.risposte = Object.fromEntries(quiz.filter(d => risp[d.id]).map(d => [d.id, risp[d.id]]))
    const sondaggioRisposto: Record<string, string | string[]> = {}
    for (const d of p.sondaggio) {
      const x = sond[d.id]
      if (Array.isArray(x) ? x.length : (x || '').trim()) sondaggioRisposto[d.id] = Array.isArray(x) ? x : (x as string).trim()
    }
    if (Object.keys(sondaggioRisposto).length) body.sondaggio = sondaggioRisposto

    invioRef.current = true
    setInvio(true); setErr({}); setGenerale(null)
    try {
      const { ok, dati: d } = await postJson<RispostaPartecipa>('partecipa', m.token, body, 25000)
      if (d && d.ok === true) onFatto()
      else if (d && d.ok === false) gestisci(d)
      else mostra({}, { testo: ok ? T.sRispostaIncerta : T.sErroreServer })
    } catch {
      mostra({}, { testo: T.sRete })
    } finally {
      invioRef.current = false
      setInvio(false)
    }
  }

  const etichettaCampo = (k: string): string => {
    if (k === 'nome') return T.nome
    if (k === 'cognome') return T.cognome
    if (k === 'data_nascita') return T.dataNascita
    if (k === 'sesso') return T.sesso
    if (k === 'telefono') return T.telefono
    if (k === 'indirizzo') return T.indirizzo
    if (k === 'numero_civico') return T.numeroCivico
    if (k === 'cap') return T.cap
    if (k === 'luogo') return T.luogo
    if (k === 'nazione') return T.nazione
    if (k === 'termini') return T.terminiLink
    if (k.startsWith('q_')) return quiz.find(d => d.id === k.slice(2))?.testo ?? k
    if (k.startsWith('s_')) return p.sondaggio.find(d => d.id === k.slice(2))?.testo ?? k
    return k
  }
  const focusCampo = (k: string) => formRef.current?.querySelector<HTMLElement>(`[data-campo="${CSS.escape(k)}"]`)?.focus()
  const righeErrore = Object.entries(err)

  const naz = (
    paesi.length ? (
      <div>
        <label htmlFor={idc('nazione')} className="conc-label">{T.nazione}<span aria-hidden="true"> *</span></label>
        <select id={idc('nazione')} name="nazione" data-campo="nazione" className="conc-campo mt-1" value={v.nazione}
          onChange={e => imposta('nazione')(e.target.value)} aria-required="true" autoComplete="country-name"
          aria-invalid={err.nazione ? true : undefined} aria-describedby={err.nazione ? idc('nazione-e') : undefined}>
          {paesi.map(x => <option key={x} value={x}>{x}</option>)}
        </select>
        {err.nazione && <p id={idc('nazione-e')} className="conc-err">{err.nazione}</p>}
      </div>
    ) : (
      <>
        <Campo id={idc('nazione')} name="nazione" label={T.nazione} valore={v.nazione} onChange={imposta('nazione')} T={T}
          errore={err.nazione} autoComplete="country-name" maxLength={MAX.nazione} list={idc('nazioni')} />
        <datalist id={idc('nazioni')}>{NAZIONI_SUGGERITE.map(x => <option key={x} value={x} />)}</datalist>
      </>
    )
  )

  const etichettaSesso = (c: string) => (c === 'F' ? T.sessoF : c === 'M' ? T.sessoM : T.sessoAltro)

  return (
    <>
      <form ref={formRef} onSubmit={invia} noValidate aria-labelledby={idc('titolo')} className="rounded-xl border border-line bg-card p-5 sm:p-7">
        <h3 id={idc('titolo')} ref={titoloRef} tabIndex={-1} className="font-cooper text-[22px] font-bold leading-7 text-ink outline-none">{T.titolo}</h3>
        {quizSuperato && <p className="conc-quiz-superato mt-2 font-sans text-[15px] font-semibold leading-6">{T.qzSuperato}</p>}

        {/* errori: riepilogo con i collegamenti ai campi e messaggi generali del server */}
        {(righeErrore.length > 0 || generale) && (
          <div ref={avvisoRef} tabIndex={-1} role="alert" className="conc-avviso mt-4">
            {righeErrore.length > 0 && <p className="font-semibold">{T.riepilogo(righeErrore.length)}</p>}
            {righeErrore.length > 0 && (
              <ul className="mt-1.5 list-disc pl-5">
                {righeErrore.map(([k, msg]) => (
                  <li key={k}>
                    <a href={`#${idc(k)}`} onClick={ev => { ev.preventDefault(); focusCampo(k) }}>{etichettaCampo(k)}</a>: {msg}
                  </li>
                ))}
              </ul>
            )}
            {generale && <p className={righeErrore.length ? 'mt-2' : ''}>{generale.testo}</p>}
            {generale?.sessione && (
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" className="conc-btn conc-btn-piccolo" onClick={() => apriAccesso('login')}>{T.accedi}</button>
              </div>
            )}
          </div>
        )}

        {!modificaDati && (
          <div className="conc-gruppo mt-5 rounded-xl border border-line bg-card p-4">
            <p className="conc-legenda">{T.datiTitolo}</p>
            <p className="font-sans text-[16px] leading-6 text-ink">
              <strong>{v.nome} {v.cognome}</strong> · {str(stato.email)}<br />
              {v.indirizzo} {v.numero_civico}, {v.cap} {v.luogo}, {v.nazione} · {v.telefono}
            </p>
            <p className="mt-1 font-sans text-[14px] leading-5 text-corpo">{T.datiSalvati}</p>
            <button type="button" className="conc-btn conc-btn-piccolo mt-3" onClick={() => setModificaDati(true)}>{T.datiModifica}</button>
          </div>
        )}
        <fieldset className="conc-gruppo mt-5" hidden={!modificaDati}>
          <legend className="conc-legenda">{T.datiTitolo}</legend>
          <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
            <Campo id={idc('nome')} name="nome" label={T.nome} valore={v.nome} onChange={imposta('nome')} T={T} errore={err.nome} autoComplete="given-name" maxLength={MAX.nome} />
            <Campo id={idc('cognome')} name="cognome" label={T.cognome} valore={v.cognome} onChange={imposta('cognome')} T={T} errore={err.cognome} autoComplete="family-name" maxLength={MAX.cognome} />
            <div className="sm:col-span-2">
              <Campo id={idc('email')} name="email" label={T.email} valore={str(stato.email)} onChange={() => {}} T={T} type="email" readOnly aiuto={T.emailNota} autoComplete="email" />
            </div>
            <Campo id={idc('data_nascita')} name="data_nascita" label={T.dataNascita} valore={v.data_nascita} onChange={imposta('data_nascita')} T={T}
              errore={err.data_nascita} type="date" min="1900-01-01" max={oggiTesto()} autoComplete="bday" placeholder="AAAA-MM-GG" />
            <div>
              <label htmlFor={idc('sesso')} className="conc-label">{T.sesso}<span aria-hidden="true"> *</span></label>
              <select id={idc('sesso')} name="sesso" data-campo="sesso" className="conc-campo mt-1" value={v.sesso}
                onChange={e => imposta('sesso')(e.target.value)} aria-required="true" autoComplete="sex"
                aria-invalid={err.sesso ? true : undefined} aria-describedby={err.sesso ? idc('sesso-e') : undefined}>
                <option value="">{T.sessoScegli}</option>
                {SESSI.map(c => <option key={c} value={c}>{etichettaSesso(c)}</option>)}
              </select>
              {err.sesso && <p id={idc('sesso-e')} className="conc-err">{err.sesso}</p>}
            </div>
            {/* Nazione sopra l'indirizzo e, a destra, il telefono col prefisso del paese (23.10.2026) */}
            {naz}
            <TelefonoPaese id={idc('telefono')} nazione={v.nazione} valore={v.telefono} onChange={imposta('telefono')} errore={err.telefono} T={T} />
            <div className="grid gap-x-4 gap-y-4 sm:col-span-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,11rem)]">
              <IndirizzoSuggerito id={idc('indirizzo')} valore={v.indirizzo} nazione={v.nazione} onChange={imposta('indirizzo')} T={T}
                errore={err.indirizzo} maxLength={MAX.indirizzo}
                onScegli={sug => setV(x => ({ ...x, indirizzo: sug.via.slice(0, MAX.indirizzo), numero_civico: (sug.civico || x.numero_civico).slice(0, MAX.civico), cap: (sug.cap || x.cap).slice(0, MAX.cap), luogo: (sug.luogo || x.luogo).slice(0, MAX.luogo) }))} />
              <Campo id={idc('numero_civico')} name="numero_civico" label={T.numeroCivico} valore={v.numero_civico} onChange={imposta('numero_civico')} T={T}
                errore={err.numero_civico} autoComplete="off" maxLength={MAX.civico} />
            </div>
            <Campo id={idc('cap')} name="cap" label={T.cap} valore={v.cap} onChange={imposta('cap')} T={T}
              errore={err.cap} autoComplete="postal-code" maxLength={MAX.cap} />
            <Campo id={idc('luogo')} name="luogo" label={T.luogo} valore={v.luogo} onChange={imposta('luogo')} T={T}
              errore={err.luogo} autoComplete="address-level2" maxLength={MAX.luogo} />
          </div>
        </fieldset>

        {quiz.length > 0 && (
          <fieldset className="conc-gruppo mt-6">
            <legend className="conc-legenda">{T.quizTitolo}</legend>
            <p className="-mt-1 mb-3 font-sans text-[14px] leading-5 text-meta">{T.quizIntro}</p>
            <div className="space-y-5">
              {quiz.map(d => {
                const k = `q_${d.id}`
                return (
                  <fieldset key={d.id} className="conc-domanda" aria-describedby={err[k] ? idc(`${k}-e`) : undefined}>
                    <legend className="conc-domanda-testo">
                      {d.testo}
                      {d.obbligatoria && <><span aria-hidden="true"> *</span><span className="sr-only"> ({T.eObbl})</span></>}
                    </legend>
                    <div className="mt-2 grid gap-2">
                      {d.opzioni.map((o, i) => (
                        <label key={o} className="conc-opz">
                          <input type="radio" name={idc(k)} value={o} checked={risp[d.id] === o}
                            data-campo={i === 0 ? k : undefined} aria-invalid={err[k] ? true : undefined}
                            onChange={() => { setRisp(r => ({ ...r, [d.id]: o })); togliErr(k) }} />
                          <span>{d.etichette?.[i] ?? o}</span>
                        </label>
                      ))}
                    </div>
                    {err[k] && <p id={idc(`${k}-e`)} className="conc-err">{err[k]}</p>}
                  </fieldset>
                )
              })}
            </div>
          </fieldset>
        )}

        {p.sondaggio.length > 0 && (
          <fieldset className="conc-gruppo mt-6">
            <legend className="conc-legenda">{sondaggioObbl ? T.sondaggioTitoloMisto : T.sondaggioTitolo}</legend>
            <p className="-mt-1 mb-3 font-sans text-[14px] leading-5 text-meta">{sondaggioObbl ? T.sondaggioIntroMisto : T.sondaggioIntro}</p>
            <div className="space-y-5">
              {p.sondaggio.map(d => {
                const k = `s_${d.id}`
                const obbl = d.obbligatoria === true
                // se il sondaggio e' misto, le domande facoltative lo dicono; se e' tutto facoltativo lo dice l'introduzione
                const segno = obbl ? <span aria-hidden="true"> *</span> : sondaggioObbl ? <span className="conc-label-opz"> ({T.facoltativo})</span> : null
                const errore = err[k] ? <p id={idc(`${k}-e`)} className="conc-err">{err[k]}</p> : null
                const descr = err[k] ? idc(`${k}-e`) : undefined
                let blocco: React.ReactNode
                if (d.tipo === 'testo') {
                  blocco = (
                    <div>
                      <label htmlFor={idc(k)} className="conc-domanda-testo">{d.testo}{segno}</label>
                      <textarea id={idc(k)} rows={3} maxLength={500} data-campo={k} className="conc-campo mt-2"
                        aria-required={obbl ? true : undefined} aria-invalid={err[k] ? true : undefined} aria-describedby={descr}
                        value={typeof sond[d.id] === 'string' ? (sond[d.id] as string) : ''}
                        onChange={e => { setSond(s => ({ ...s, [d.id]: e.target.value })); togliErr(k) }} />
                      {errore}
                    </div>
                  )
                } else if (d.tipo === 'multipla') {
                  const scelte = Array.isArray(sond[d.id]) ? (sond[d.id] as string[]) : []
                  blocco = (
                    <fieldset className="conc-domanda" aria-describedby={descr}>
                      <legend className="conc-domanda-testo">
                        {d.testo}{segno}
                        {obbl && <span className="sr-only"> ({T.eObbl})</span>}
                      </legend>
                      <div className="mt-2 grid gap-2">
                        {d.opzioni.map((o, i) => (
                          <label key={o} className="conc-opz">
                            <input type="checkbox" checked={scelte.includes(o)} data-campo={i === 0 ? k : undefined} aria-invalid={err[k] ? true : undefined}
                              onChange={e => { setSond(s => ({ ...s, [d.id]: e.target.checked ? [...scelte, o] : scelte.filter(x => x !== o) })); togliErr(k) }} />
                            <span>{d.etichette?.[i] ?? o}</span>
                          </label>
                        ))}
                      </div>
                      {errore}
                    </fieldset>
                  )
                } else {
                  blocco = (
                    <div>
                      <label htmlFor={idc(k)} className="conc-domanda-testo">{d.testo}{segno}</label>
                      <select id={idc(k)} data-campo={k} className="conc-campo mt-2"
                        aria-required={obbl ? true : undefined} aria-invalid={err[k] ? true : undefined} aria-describedby={descr}
                        value={typeof sond[d.id] === 'string' ? (sond[d.id] as string) : ''}
                        onChange={e => { setSond(s => ({ ...s, [d.id]: e.target.value })); togliErr(k) }}>
                        <option value="">{obbl ? T.scegliRisposta : T.nessunaRisposta}</option>
                        {d.opzioni.map((o, i) => <option key={o} value={o}>{d.etichette?.[i] ?? o}</option>)}
                      </select>
                      {errore}
                    </div>
                  )
                }
                return (
                  <div key={d.id}>
                    {/* la descrizione del sondaggio sta sulla sua prima domanda (copia pubblica di concorsi.sondaggio): va sopra le domande */}
                    {/* ...ma non se ripete la domanda stessa: si vedeva la stessa frase 2 volte (Cirano, 23.10.2026) */}
                    {d.introduzione && uguali(d.introduzione, d.testo) === false && <p className="mb-3 font-sans text-[15px] leading-6 text-corpo" data-sondaggio-intro="">{d.introduzione}</p>}
                    {blocco}
                  </div>
                )
              })}
            </div>
          </fieldset>
        )}

        <div className="mt-6 space-y-3">
          <div>
            <label className="conc-opz conc-opz-semplice">
              <input type="checkbox" checked={termini} data-campo="termini" aria-required="true"
                aria-invalid={err.termini ? true : undefined} aria-describedby={err.termini ? idc('termini-e') : undefined}
                onChange={e => { setTermini(e.target.checked); togliErr('termini') }} />
              <span>
                {T.terminiPrima}
                <button type="button" className="conc-link" onClick={() => dialogRef.current?.showModal()}>{T.terminiLink}</button>
                {T.terminiDopo}<span aria-hidden="true"> *</span>
              </span>
            </label>
            {err.termini && <p id={idc('termini-e')} className="conc-err">{err.termini}</p>}
          </div>
          <label className="conc-opz conc-opz-semplice">
            <input type="checkbox" checked={marketing} onChange={e => setMarketing(e.target.checked)} />
            <span>{T.marketing}</span>
          </label>
        </div>

        {/* trappola per i robot: fuori dallo schermo, saltata dalla tastiera e dagli screen reader; un essere umano non la compila */}
        <div className="conc-hp" aria-hidden="true">
          <label>Sito web <input type="text" name="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={e => setHp(e.target.value)} /></label>
        </div>

        <div className="mt-6">
          <button type="submit" className="conc-btn" disabled={invio} aria-busy={invio}>{invio ? T.invio : T.invia}</button>
        </div>
      </form>

      {/* testo dei termini e condizioni: <dialog> nativo (focus nella finestra, Esc per chiudere, sfondo inerte) */}
      {p.termini && (
        <dialog ref={dialogRef} className="conc-dialog" aria-labelledby={idc('dlg')}
          onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
          <div className="conc-dialog-testa">
            <h2 id={idc('dlg')} className="font-cooper text-[19px] font-bold leading-6 text-ink">{p.termini.titolo}</h2>
            <button type="button" className="conc-chiudi" aria-label={T.chiudi} onClick={() => dialogRef.current?.close()}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="conc-dialog-corpo article-body" tabIndex={0} role="region" aria-labelledby={idc('dlg')}
            dangerouslySetInnerHTML={{ __html: p.termini.contenuto }} />
          <div className="conc-dialog-piede">
            <button type="button" className="conc-btn conc-btn-contorno" onClick={() => dialogRef.current?.close()}>{T.chiudi}</button>
          </div>
        </dialog>
      )}
    </>
  )
}
