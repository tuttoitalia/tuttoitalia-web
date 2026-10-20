'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const MAX_MSG = 2000

type Motivo = 'domanda' | 'intervista' | 'evento' | 'pubblicita'
const MOTIVI: Motivo[] = ['domanda', 'intervista', 'evento', 'pubblicita']

// Prima riga del messaggio che arriva alla redazione (sempre in italiano, la legge la redazione)
const MOTIVO_IT: Record<Motivo, string> = { domanda: 'Domanda', intervista: 'Intervista', evento: 'Evento', pubblicita: 'Pubblicità' }

// Testo sotto il titolo del modulo: prima del link, testo del link, dopo il link.
// Il link (se c'è) porta a «Segnala un evento» o alla pagina Pubblicità.
type Aiuto = { ph: string; pre: string; link?: string; post?: string }

const T: Record<Lang, {
  gruppo: string; pill: Record<Motivo, string>; aiuto: Record<Motivo, Aiuto>
  modT: string; nome: string; email: string; messaggio: string; invia: string; invio: string
  privacy: string; okT: string; okP: string; altro: string; err1: string; err2: string
  phNome: string; copia: string; copiato: string
}> = {
  it: {
    gruppo: 'Motivo del messaggio',
    pill: { domanda: 'Una domanda', intervista: 'Un’intervista', evento: 'Un evento', pubblicita: 'Pubblicità' },
    aiuto: {
      domanda: { ph: 'Scrivi qui la tua domanda', pre: 'Rispondiamo all’indirizzo email che ci lasci.' },
      intervista: { ph: 'Chi vorresti intervistare, o chi sei tu? Data, luogo, contatto del tuo ufficio stampa', pre: 'Le richieste di intervista arrivano direttamente alla redazione.' },
      evento: { ph: 'Nome, data, città e sala dell’evento, link ai biglietti', pre: 'Per un evento c’è anche il modulo ', link: '«Segnala un evento»', post: ': chi segnala per primo vince 2 biglietti.' },
      pubblicita: { ph: 'La tua azienda, il periodo, cosa vorresti promuovere', pre: 'Ti mandiamo un preventivo su misura. Prezzi e formati sono nella pagina ', link: '«Pubblicità»', post: '.' },
    },
    modT: 'Il tuo messaggio', nome: 'Nome e cognome', email: 'Email', messaggio: 'Messaggio',
    invia: 'Invia il messaggio', invio: 'Invio…', privacy: 'Usiamo i tuoi dati solo per risponderti.',
    okT: 'Messaggio ricevuto', okP: 'Grazie. Ti rispondiamo all’indirizzo email che ci hai lasciato.', altro: 'Scrivi un altro messaggio',
    err1: 'Qualcosa non ha funzionato, riprova o scrivici a', err2: '.', phNome: 'Mario Rossi', copia: 'Copia', copiato: 'Copiato',
  },
  de: {
    gruppo: 'Grund der Nachricht',
    pill: { domanda: 'Eine Frage', intervista: 'Ein Interview', evento: 'Eine Veranstaltung', pubblicita: 'Werbung' },
    aiuto: {
      domanda: { ph: 'Schreib hier deine Frage', pre: 'Wir antworten an die E-Mail-Adresse, die du uns angibst.' },
      intervista: { ph: 'Wen möchtest du interviewen oder wer bist du? Datum, Ort, Kontakt deiner Pressestelle', pre: 'Interviewanfragen gehen direkt an die Redaktion.' },
      evento: { ph: 'Name, Datum, Stadt und Saal der Veranstaltung, Link zu den Tickets', pre: 'Für Veranstaltungen gibt es auch das Formular ', link: '«Event melden»', post: ': Wer zuerst meldet, gewinnt 2 Tickets.' },
      pubblicita: { ph: 'Dein Unternehmen, der Zeitraum, was du bewerben möchtest', pre: 'Wir schicken dir ein Angebot nach Mass. Preise und Formate findest du auf der Seite ', link: '«Werbung»', post: '.' },
    },
    modT: 'Deine Nachricht', nome: 'Vor- und Nachname', email: 'E-Mail', messaggio: 'Nachricht',
    invia: 'Nachricht senden', invio: 'Wird gesendet…', privacy: 'Wir verwenden deine Daten nur, um dir zu antworten.',
    okT: 'Nachricht erhalten', okP: 'Danke. Wir antworten dir an die E-Mail-Adresse, die du uns hinterlassen hast.', altro: 'Eine weitere Nachricht schreiben',
    err1: 'Etwas ist schiefgelaufen, versuch es erneut oder schreib uns an', err2: '.', phNome: 'Max Muster', copia: 'Kopieren', copiato: 'Kopiert',
  },
  fr: {
    gruppo: 'Motif du message',
    pill: { domanda: 'Une question', intervista: 'Une interview', evento: 'Un événement', pubblicita: 'Publicité' },
    aiuto: {
      domanda: { ph: 'Écrivez ici votre question', pre: 'Nous répondons à l’adresse e-mail que vous nous laissez.' },
      intervista: { ph: 'Qui souhaitez-vous interviewer, ou qui êtes-vous ? Date, lieu, contact de votre service de presse', pre: 'Les demandes d’interview arrivent directement à la rédaction.' },
      evento: { ph: 'Nom, date, ville et salle de l’événement, lien vers les billets', pre: 'Pour un événement il existe aussi le formulaire ', link: '« Signaler un événement »', post: ' : le premier à le signaler gagne 2 billets.' },
      pubblicita: { ph: 'Votre entreprise, la période, ce que vous souhaitez promouvoir', pre: 'Nous vous envoyons un devis sur mesure. Tarifs et formats sur la page ', link: '« Publicité »', post: '.' },
    },
    modT: 'Votre message', nome: 'Nom et prénom', email: 'E-mail', messaggio: 'Message',
    invia: 'Envoyer le message', invio: 'Envoi…', privacy: 'Nous utilisons vos données uniquement pour vous répondre.',
    okT: 'Message reçu', okP: 'Merci. Nous vous répondons à l’adresse e-mail que vous nous avez laissée.', altro: 'Écrire un autre message',
    err1: 'Une erreur s’est produite, réessayez ou écrivez-nous à', err2: '.', phNome: 'Marie Dupont', copia: 'Copier', copiato: 'Copié',
  },
  en: {
    gruppo: 'Reason for your message',
    pill: { domanda: 'A question', intervista: 'An interview', evento: 'An event', pubblicita: 'Advertising' },
    aiuto: {
      domanda: { ph: 'Write your question here', pre: 'We reply to the email address you give us.' },
      intervista: { ph: 'Who would you like to interview, or who are you? Date, place, your press office contact', pre: 'Interview requests go straight to the newsroom.' },
      evento: { ph: 'Name, date, city and venue of the event, link to tickets', pre: 'For events there is also the ', link: '“Report an event”', post: ' form: the first to report it wins 2 tickets.' },
      pubblicita: { ph: 'Your company, the period, what you would like to promote', pre: 'We will send you a tailored quote. Prices and formats are on the ', link: 'Advertising', post: ' page.' },
    },
    modT: 'Your message', nome: 'Full name', email: 'Email', messaggio: 'Message',
    invia: 'Send message', invio: 'Sending…', privacy: 'We only use your details to reply to you.',
    okT: 'Message received', okP: 'Thank you. We will reply to the email address you left us.', altro: 'Write another message',
    err1: 'Something went wrong, please try again or write to us at', err2: '.', phNome: 'John Smith', copia: 'Copy', copiato: 'Copied',
  },
}

const ICONE: Record<Motivo, ReactNode> = {
  domanda: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" /></svg>,
  intervista: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>,
  evento: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /></svg>,
  pubblicita: <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden><path d="M4 10v4h3l6 4V6L7 10z" /><path d="M17 9a4 4 0 0 1 0 6" /></svg>,
}

// Bottone «Copia» della scheda recapiti (telefono, email): per qualche secondo diventa «Copiato».
export function CopiaBottone({ valore, lang }: { valore: string; lang: Lang }) {
  const t = T[lang] || T.it
  const [fatto, setFatto] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  async function copia() {
    try { await navigator.clipboard.writeText(valore) } catch { return }
    setFatto(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setFatto(false), 2000)
  }
  return (
    <button type="button" onClick={copia} aria-live="polite"
      className="min-h-[44px] rounded-full border border-white/25 px-3.5 font-sans font-bold text-[13px] text-white hover:bg-white/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
      {fatto ? t.copiato : t.copia}
    </button>
  )
}

// Modulo "Scrivi alla redazione": manda al ricevitore unico dei form del gestionale
// (/api/pubblico/form, tipo 'contatti'), lo stesso di pubblicità e newsletter.
// Antispam: oltre al campo trappola, Cloudflare Turnstile (stessa chiave del popup
// di accesso) e i millisecondi passati dall'apertura del modulo.
// Le pillole del motivo cambiano il testo d'aiuto; il motivo scelto va come prima riga
// del messaggio («Motivo: Intervista»), l'API resta la stessa.
// `children` è la colonna destra (recapiti e pubblicità), resa dal componente server.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAEMjaYuHeHghXFjP'

export default function ContattiForm({ lang, children }: { lang: Lang; children?: ReactNode }) {
  const t = T[lang] || T.it
  const [motivo, setMotivo] = useState<Motivo>('domanda')
  const [msg, setMsg] = useState('')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [errore, setErrore] = useState(false)
  const [captcha, setCaptcha] = useState('')
  const aperto = useRef(Date.now())
  const tsRef = useRef<HTMLDivElement | null>(null)
  const tsId = useRef<string | null>(null)
  const msgRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    let vivo = true
    const w = window as any
    function render() {
      if (!vivo || !tsRef.current || tsId.current || !w.turnstile) return
      const scuro = document.documentElement.getAttribute('data-theme') === 'dark'
      tsId.current = w.turnstile.render(tsRef.current, {
        sitekey: TURNSTILE_SITE_KEY, language: lang, theme: scuro ? 'dark' : 'light', size: 'flexible',
        callback: (tk: string) => setCaptcha(tk),
        'expired-callback': () => setCaptcha(''),
        'error-callback': () => setCaptcha(''),
      })
    }
    if (w.turnstile) render()
    else {
      const ID = 'cf-turnstile-script'
      let s = document.getElementById(ID) as HTMLScriptElement | null
      if (!s) {
        s = document.createElement('script')
        s.id = ID; s.async = true; s.defer = true
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        document.head.appendChild(s)
      }
      s.addEventListener('load', render)
    }
    return () => {
      vivo = false
      try { if (tsId.current && w.turnstile) w.turnstile.remove(tsId.current) } catch { /* ignora */ }
      tsId.current = null; setCaptcha('')
    }
  }, [lang])

  function resetTurnstile() {
    // il token Turnstile vale una volta sola: rigenerarlo per il prossimo invio
    try { const w = window as any; if (tsId.current && w.turnstile) { w.turnstile.reset(tsId.current); setCaptcha('') } } catch { /* ignora */ }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (String(f.get('azienda') || '')) { setSent(true); return }  // honeypot
    const email = String(f.get('email') || '')
    const testo = String(f.get('msg') || '')
    const campi = [
      { label: 'Nome e Cognome', value: String(f.get('nome') || '') },
      { label: 'Email', value: email },
      { label: 'Messaggio', value: testo.trim() ? `Motivo: ${MOTIVO_IT[motivo]}\n\n${testo}` : '' },
    ]
    setSending(true); setErrore(false)
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/form`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo: 'contatti', lang, replyTo: email, pagina: 'Contatti', campi, captcha, ms: Date.now() - aperto.current }),
      })
      if (!r.ok) throw new Error()
      setSent(true)
    } catch {
      setErrore(true)
      resetTurnstile()
    } finally { setSending(false) }
  }

  function altroMessaggio() {
    setSent(false); setErrore(false); setMsg('')
    resetTurnstile()
    aperto.current = Date.now()
    setTimeout(() => msgRef.current?.focus(), 0)
  }

  function scegli(m: Motivo) {
    setMotivo(m)
    if (!sent) msgRef.current?.focus()
  }

  const a = t.aiuto[motivo]
  const linkAiuto = motivo === 'evento' ? (lang === 'it' ? '/segnala-evento' : `/${lang}/segnala-evento`) : (lang === 'it' ? '/pubblicita' : `/${lang}/pubblicita`)

  const campo = 'w-full rounded-xl border-[1.5px] border-line bg-ink/[.025] text-ink font-sans text-[16px] px-3.5 pt-[26px] pb-[9px] placeholder:text-meta/80 transition-colors focus:outline-none focus:border-ink focus:bg-card'
  const etichetta = 'pointer-events-none absolute left-[15px] top-[9px] font-sans font-bold text-[12px] leading-4 tracking-[.06em] uppercase text-meta'

  return (
    <>
      <div role="group" aria-label={t.gruppo} className="mt-[26px] flex flex-wrap gap-2">
        {MOTIVI.map(m => {
          const on = m === motivo
          return (
            <button key={m} type="button" aria-pressed={on} onClick={() => scegli(m)}
              className={`inline-flex items-center gap-2 h-11 px-4 rounded-full border-[1.5px] font-sans font-bold text-[15px] transition-colors ${on ? 'bg-ink text-page border-ink' : 'bg-card text-ink border-line hover:border-ink'}`}>
              {ICONE[m]}{t.pill[m]}
            </button>
          )
        })}
      </div>

      <div className="mt-[30px] grid gap-8 items-start min-[920px]:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-labelledby="c-titolo-modulo"
          className="min-w-0 rounded-[22px] border border-line bg-card p-[18px] sm:p-[30px] shadow-[0_18px_40px_-24px_rgba(20,20,20,.28)] dark:shadow-[0_18px_40px_-24px_rgba(0,0,0,.7)]">
          {sent ? (
            <div role="status">
              <span className="grid place-items-center w-[54px] h-[54px] rounded-full bg-[#0a7343]/10 text-[#0a7343] dark:bg-[#54cd96]/15 dark:text-[#54cd96]" aria-hidden>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              </span>
              <h2 id="c-titolo-modulo" className="mt-4 font-sans font-black text-[24px] leading-tight tracking-[-.02em] text-ink">{t.okT}</h2>
              <p className="mt-1.5 font-sans text-[16px] leading-6 text-corpo">{t.okP}</p>
              <button type="button" onClick={altroMessaggio}
                className="mt-[18px] inline-flex items-center h-[46px] px-5 rounded-full border-[1.5px] border-ink text-ink font-sans font-bold text-[15px] hover:bg-ink hover:text-page transition-colors">
                {t.altro}
              </button>
            </div>
          ) : null}

          {/* il modulo resta montato anche dopo l'invio (solo nascosto): così il widget Turnstile non va ricreato */}
          <form onSubmit={submit} className={sent ? 'hidden' : ''}>
            <h2 id={sent ? undefined : 'c-titolo-modulo'} className="font-sans font-black text-[24px] leading-tight tracking-[-.02em] text-ink">{t.modT}</h2>
            <p className="mt-1 mb-[22px] font-sans text-[14.5px] leading-[1.5] text-meta" aria-live="polite">
              {a.pre}
              {a.link && <a href={linkAiuto} className="font-bold text-ink underline underline-offset-2 hover:text-primary">{a.link}</a>}
              {a.post}
            </p>

            <input type="text" name="azienda" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="relative">
                <input id="c-nome" name="nome" type="text" required autoComplete="name" className={campo} placeholder={t.phNome} />
                <label htmlFor="c-nome" className={etichetta}>{t.nome}</label>
              </div>
              <div className="relative">
                <input id="c-email" name="email" type="email" required autoComplete="email" className={campo} placeholder="mario.rossi@email.ch" />
                <label htmlFor="c-email" className={etichetta}>{t.email}</label>
              </div>
              <div className="relative sm:col-span-2">
                <textarea id="c-msg" name="msg" required ref={msgRef} maxLength={MAX_MSG} value={msg}
                  onChange={e => setMsg(e.target.value)} placeholder={a.ph} aria-describedby="c-conta"
                  className={`${campo} min-h-[170px] resize-y leading-[1.5] !pt-[30px] !pb-8 block`} />
                <label htmlFor="c-msg" className={etichetta}>{t.messaggio}</label>
                <span id="c-conta" className="pointer-events-none absolute right-3 bottom-2.5 font-sans text-[12px] text-meta tabular-nums">{msg.length} / {MAX_MSG}</span>
              </div>
            </div>

            {/* verifica anti robot Cloudflare Turnstile (widget vero), in una cornice come i campi.
                Su telefono la cornice sparisce e il widget sborda di poco: «flexible» vuole almeno 300 px */}
            <div className="mt-4 -mx-2 sm:mx-0 sm:rounded-xl sm:border-[1.5px] sm:border-line sm:bg-ink/[.025] sm:p-3">
              <div ref={tsRef} className="min-h-[65px]" />
            </div>

            {errore && <p className="mt-3 font-sans text-[14px] text-primary">{t.err1} <a href="mailto:info@tuttoitalia.ch" className="underline">info@tuttoitalia.ch</a>{t.err2}</p>}

            <div className="mt-[18px] flex flex-wrap items-center gap-4">
              <button type="submit" disabled={sending}
                className="inline-flex w-full sm:w-auto items-center justify-center h-[54px] px-[30px] rounded-full bg-primary text-white font-sans font-black text-[17px] transition-[background-color,transform] hover:bg-[#a50b0b] dark:hover:bg-primary/85 active:scale-[.98] disabled:opacity-50">
                {sending ? t.invio : t.invia}
              </button>
              <span className="max-w-[40ch] font-sans text-[13px] leading-[1.45] text-meta">{t.privacy}</span>
            </div>
          </form>
        </section>

        {children && <aside className="min-w-0">{children}</aside>}
      </div>
    </>
  )
}
