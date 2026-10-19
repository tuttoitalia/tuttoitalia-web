'use client'

// Quiz a passi dei concorsi con quiz_a_passi (come su Base44): una domanda per schermata, barra di avanzamento,
// risposta con Conferma e subito "Corretto!" oppure "Non è corretto" con la risposta giusta, poi la domanda dopo.
// Alla fine il punteggio. Si partecipa SOLO con tutte le risposte giuste: il superamento da' un gettone firmato dal
// gestionale (RispostaQuizEsito.token, valido 30 minuti) che il modulo manda insieme all'iscrizione; senza gettone il
// server rifiuta. Chi non supera il quiz deve aspettare 30 minuti, e l'attesa la applica il SERVER: il browser puo'
// solo mostrarla (cancellare la memoria locale non serve a niente).
//
// Una risposta SBAGLIATA chiude il tentativo (con tutte giuste si supera): il gestionale registra subito il blocco di 30
// minuti e lo scrive in `riprova_dopo` nella stessa risposta di quiz/verifica, dopo aver rivelato la risposta giusta.
// Da quel momento verifica ed esito rispondono quiz_bloccato, quindi qui il quiz si ferma e non si chiedono altre domande.
// (Se un gestionale piu' vecchio non manda riprova_dopo si continua come su Base44 e il punteggio arriva da quiz/esito.)
//
// Il browser NON decide nulla: la correttezza di ogni risposta e l'esito li calcola il gestionale
//   POST /api/pubblico/concorsi/quiz/verifica   una risposta  → { corretta, rispostaGiusta? }
//   POST /api/pubblico/concorsi/quiz/esito      tutte le risposte → superato + gettone, oppure riprova_dopo
// Le domande arrivano dalla copia pubblica del concorso (senza risposte giuste: nessuna risposta giusta e' nella pagina).
//
// Accessibilita': le risposte sono radio nativi (frecce, Spazio), dopo Conferma il focus va sull'esito (che e' anche
// un'area role="status"), alla domanda dopo il focus va al titolo della domanda, a fine quiz sul punteggio. Il giusto e lo
// sbagliato si distinguono anche senza colore (testo "Risposta giusta" / "La tua risposta").
import { useEffect, useId, useRef, useState } from 'react'
import { leggiMembro } from '@/lib/membro'
import type { DomandaQuiz, RichiestaQuizEsito, RichiestaQuizVerifica, RispostaQuizEsito, RispostaQuizVerifica } from './tipi'
import type { TestiForm } from './testi'
import { fmtQuando, type LangConc } from './formato'
import { postJson } from './api'
import { salvaQuizSuperato, type QuizSuperato } from './quizMemoria'
import Scadenza from './Scadenza'

/** Un errore del gestionale che cambia la schermata del concorso: lo gestisce chi sta sopra (FormPartecipazione). */
export type ErroreServer = { errore: string; riprova_dopo?: string }

/** I codici che FormPartecipazione (daServer) sa tradurre in una nuova schermata: gli altri li mostra il quiz stesso. */
const CODICI_SCHERMATA = [
  'non_autenticato', 'concorso_inesistente', 'concorso_non_aperto', 'concorso_chiuso', 'gia_partecipato',
  'attendi_intervallo', 'quiz_non_superato', 'quiz_bloccato',
]

type Props = {
  slug: string
  domande: DomandaQuiz[]
  /** email dell'account: lega il gettone salvato in sessione a chi l'ha ottenuto */
  email: string
  T: TestiForm
  lang: LangConc
  onServer: (e: ErroreServer) => void
  /** chiamata quando chi ha superato il quiz preme "Continua con l'iscrizione" */
  onSuperato: (q: QuizSuperato) => void
}

type Risultato =
  | { superato: true; punteggio: number; totale: number; quiz: QuizSuperato }
  | { superato: false; punteggio: number; totale: number; riprovaDopo: string }

export default function QuizAPassi({ slug, domande, email, T, lang, onServer, onSuperato }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const n = domande.length
  const [i, setI] = useState(0)
  const [risposte, setRisposte] = useState<Record<string, string>>({})
  const [scelta, setScelta] = useState('')
  const [esito, setEsito] = useState<{ corretta: boolean; giusta: string | null } | null>(null)
  /** quando una risposta sbagliata chiude il tentativo: da quando si puo' riprovare (ISO) */
  const [chiuso, setChiuso] = useState<string | null>(null)
  const [occupato, setOccupato] = useState(false)
  const [errore, setErrore] = useState<string | null>(null)
  const [risultato, setRisultato] = useState<Risultato | null>(null)
  const [puoRiprovare, setPuoRiprovare] = useState(false)
  /** quante volte si e' ricominciato: fa scattare il focus sulla prima domanda anche quando `i` era gia' 0 */
  const [giro, setGiro] = useState(0)
  const occupatoRef = useRef(false)
  const spostato = useRef(false)       // il focus segue il cambio di domanda, ma non al primo caricamento
  const titoloRef = useRef<HTMLHeadingElement>(null)
  const esitoRef = useRef<HTMLDivElement>(null)
  const risultatoRef = useRef<HTMLDivElement>(null)

  useEffect(() => { if (esito) esitoRef.current?.focus() }, [esito])
  useEffect(() => { if (risultato) risultatoRef.current?.focus() }, [risultato])
  useEffect(() => { if (spostato.current) titoloRef.current?.focus() }, [i, giro])

  const d = domande[i]

  /**
   * Errori del gestionale: quelli che cambiano la schermata (CODICI_SCHERMATA) li passa a chi sta sopra, tutti gli altri restano
   * qui sotto il pulsante. Mai silenzio: un codice che chi sta sopra non saprebbe mostrare diventa un messaggio qui.
   */
  function gestisciErrore(e: { errore: string; riprova_dopo?: string }, locale: string) {
    if (e.errore === 'troppe_richieste') setErrore(T.sTroppeRichieste)
    else if (e.errore === 'errore_server') setErrore(T.sErroreServer)
    else if (e.errore === 'dati_non_validi') setErrore(locale)
    // la pagina e' rimasta indietro rispetto al gestionale (una risposta o una domanda cambiata dopo l'ultima ricostruzione): lo si dice
    else if (e.errore === 'risposte_mancanti') setErrore(T.qzNonDisponibile)
    else if (CODICI_SCHERMATA.includes(e.errore)) onServer(e)
    else setErrore(locale)
  }

  async function conferma(ev: React.FormEvent) {
    ev.preventDefault()
    if (occupatoRef.current || esito) return
    if (!scelta) { setErrore(T.eRisposta); return }
    const m = leggiMembro()
    if (!m) { onServer({ errore: 'non_autenticato' }); return }
    occupatoRef.current = true
    setOccupato(true); setErrore(null)
    try {
      const body: RichiestaQuizVerifica = { slug, domandaId: d.id, risposta: scelta }
      const { dati } = await postJson<RispostaQuizVerifica>('quiz/verifica', m.token, body, 15000)
      if (dati && dati.ok === true && typeof dati.corretta === 'boolean') {
        setRisposte(r => ({ ...r, [d.id]: scelta }))
        setEsito({ corretta: dati.corretta, giusta: dati.corretta ? null : (typeof dati.rispostaGiusta === 'string' ? dati.rispostaGiusta : null) })
        if (!dati.corretta && typeof dati.riprova_dopo === 'string' && dati.riprova_dopo) { setPuoRiprovare(false); setChiuso(dati.riprova_dopo) }
      } else if (dati && dati.ok === false) gestisciErrore(dati, T.qzErroreVerifica)
      else setErrore(T.qzErroreVerifica)
    } catch {
      setErrore(T.qzErroreRete)
    } finally {
      occupatoRef.current = false
      setOccupato(false)
    }
  }

  async function calcolaRisultato() {
    if (occupatoRef.current) return
    const m = leggiMembro()
    if (!m) { onServer({ errore: 'non_autenticato' }); return }
    occupatoRef.current = true
    setOccupato(true); setErrore(null)
    try {
      const body: RichiestaQuizEsito = { slug, risposte }
      const { dati } = await postJson<RispostaQuizEsito>('quiz/esito', m.token, body, 20000)
      if (dati && dati.ok === true && dati.superato === true && typeof dati.token === 'string' && dati.token) {
        const quiz: QuizSuperato = { token: dati.token, scade: dati.scade }
        salvaQuizSuperato(slug, email, quiz)
        setRisultato({ superato: true, punteggio: dati.punteggio, totale: dati.totale, quiz })
      } else if (dati && dati.ok === true && dati.superato === false) {
        setPuoRiprovare(false)
        setRisultato({ superato: false, punteggio: dati.punteggio, totale: dati.totale, riprovaDopo: dati.riprova_dopo })
      } else if (dati && dati.ok === false) gestisciErrore(dati, T.qzErroreEsito)
      else setErrore(T.qzErroreEsito)
    } catch {
      setErrore(T.qzErroreRete)
    } finally {
      occupatoRef.current = false
      setOccupato(false)
    }
  }

  function prossima() {
    if (!esito || occupatoRef.current) return
    if (i + 1 < n) {
      spostato.current = true
      setI(i + 1); setScelta(''); setEsito(null); setErrore(null)
    } else void calcolaRisultato()
  }

  function ricomincia() {
    // il pulsante "Rifai il quiz" sparisce: il focus passa al titolo della prima domanda (anche se `i` era gia' 0, per questo `giro`)
    spostato.current = true
    setI(0); setRisposte({}); setScelta(''); setEsito(null); setErrore(null); setRisultato(null); setPuoRiprovare(false); setChiuso(null)
    setGiro(g => g + 1)
  }

  // ── punteggio ──
  if (risultato) {
    const { punteggio, totale } = risultato
    const titolo = risultato.superato ? T.qzPerfetto : punteggio * 2 >= totale ? T.qzOttimo : T.qzRiprovaTitolo
    return (
      <section aria-labelledby={`${uid}-ris`} className="conc-quiz rounded-xl border-2 bg-card p-5 sm:p-7"
        style={{ borderColor: risultato.superato ? 'rgb(var(--ev-verde))' : 'rgb(var(--meta))' }}>
        <div ref={risultatoRef} tabIndex={-1} role="status" className="outline-none">
          <h3 id={`${uid}-ris`} className="font-cooper text-[24px] font-bold leading-8 text-ink">{titolo}</h3>
          <p className="mt-1 font-sans text-[17px] font-semibold leading-6 text-ink">{T.qzPunteggio(punteggio, totale)}</p>
          {risultato.superato ? (
            <p className="mt-2 font-sans text-[16px] leading-6 text-corpo">{T.qzPerfettoTesto}</p>
          ) : (
            <>
              <p className="mt-2 font-sans text-[16px] leading-6 text-corpo">{T.qzNonBasta}</p>
              <p className="mt-2 font-sans text-[16px] font-semibold leading-6 text-ink">{T.qzRiprovaDopo(fmtQuando(risultato.riprovaDopo, lang))}</p>
              <Scadenza quando={risultato.riprovaDopo} quandoScaduto={() => setPuoRiprovare(true)} />
            </>
          )}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {risultato.superato
            ? <button type="button" className="conc-btn" onClick={() => onSuperato(risultato.quiz)}>{T.qzContinua}</button>
            : puoRiprovare ? <button type="button" className="conc-btn" onClick={ricomincia}>{T.qzRifai}</button> : null}
        </div>
      </section>
    )
  }

  // ── una domanda ──
  const nomeGruppo = `${uid}-q${i}`
  const ultima = i + 1 === n
  const classeOpzione = (o: string): string => {
    if (!esito) return ''
    if (esito.corretta) return o === scelta ? 'conc-opz-giusta' : ''
    if (o === scelta) return 'conc-opz-sbagliata'
    return esito.giusta !== null && o === esito.giusta ? 'conc-opz-giusta' : ''
  }
  const marca = (o: string): string => {
    if (!esito) return ''
    if (o === scelta && !esito.corretta) return T.qzMarcaTua
    if (esito.corretta ? o === scelta : (esito.giusta !== null && o === esito.giusta)) return T.qzMarcaGiusta
    return ''
  }

  return (
    <section aria-labelledby={`${uid}-tit`} className="conc-quiz rounded-xl border border-line bg-card p-5 sm:p-7">
      <h3 id={`${uid}-tit`} className="font-cooper text-[22px] font-bold leading-7 text-ink">{T.qzTitolo}</h3>
      {i === 0 && !esito && <p className="mt-1 font-sans text-[15px] leading-6 text-corpo">{T.qzIntro(n)}</p>}

      <div className="mt-4">
        <p className="font-sans text-[13px] font-bold uppercase tracking-[.08em] text-meta">{T.qzProgresso(i + 1, n)}</p>
        <div className="conc-quiz-barra mt-1.5" role="progressbar" aria-label={T.qzProgresso(i + 1, n)} aria-valuemin={0} aria-valuemax={n} aria-valuenow={i + (esito ? 1 : 0)}>
          <span style={{ width: `${Math.round(((i + (esito ? 1 : 0)) / n) * 100)}%` }} />
        </div>
      </div>

      <form onSubmit={conferma} noValidate className="mt-5">
        <h4 id={`${uid}-d`} ref={titoloRef} tabIndex={-1} className="font-cooper text-[19px] font-bold leading-6 text-ink outline-none">{d.testo}</h4>
        {!esito && <p className="mt-1 font-sans text-[14px] leading-5 text-meta">{T.qzIstruzione}</p>}
        <div role="radiogroup" aria-labelledby={`${uid}-d`} aria-describedby={errore ? `${uid}-e` : undefined} className="mt-3 grid gap-2">
          {d.opzioni.map((o, i) => (
            <label key={o} className={`conc-opz ${classeOpzione(o)}`}>
              <input type="radio" name={nomeGruppo} value={o} checked={scelta === o} disabled={!!esito || occupato}
                onChange={() => { setScelta(o); setErrore(null) }} />
              <span>
                {d.etichette?.[i] ?? o}
                {marca(o) && <span className="conc-quiz-marca">{marca(o)}</span>}
              </span>
            </label>
          ))}
        </div>
        {errore && <p id={`${uid}-e`} role="alert" className="conc-err">{errore}</p>}

        {esito ? (
          <div ref={esitoRef} tabIndex={-1} role="status" className={`conc-quiz-esito mt-4 ${esito.corretta ? 'conc-quiz-esito-ok' : 'conc-quiz-esito-ko'}`}>
            <p className="font-cooper text-[18px] font-bold leading-6">{esito.corretta ? T.qzCorretta : T.qzSbagliata}</p>
            {!esito.corretta && esito.giusta && <p className="mt-1 font-sans text-[15px] leading-6">{T.qzGiusta(esito.giusta)}</p>}
            {chiuso && (
              <>
                <p className="mt-2 font-sans text-[15px] leading-6">{T.qzFermo}</p>
                <p className="mt-1 font-sans text-[15px] font-semibold leading-6">{T.qzRiprovaDopo(fmtQuando(chiuso, lang))}</p>
                <Scadenza quando={chiuso} quandoScaduto={() => setPuoRiprovare(true)} />
              </>
            )}
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3">
          {chiuso ? (
            // tentativo chiuso: niente altre domande; a fine attesa si puo' rifare il quiz da capo
            puoRiprovare ? <button type="button" className="conc-btn" onClick={ricomincia}>{T.qzRifai}</button> : null
          ) : esito ? (
            <button type="button" className="conc-btn" onClick={prossima} disabled={occupato} aria-busy={occupato}>
              {occupato ? T.qzControllo : ultima ? T.qzVediRisultato : T.qzProssima}
            </button>
          ) : (
            <button type="submit" className="conc-btn" disabled={occupato} aria-busy={occupato}>{occupato ? T.qzControllo : T.qzConferma}</button>
          )}
        </div>
      </form>
    </section>
  )
}
