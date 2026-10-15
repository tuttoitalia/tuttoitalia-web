'use client'

import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

const T: Record<Lang, {
  nome: string; email: string; messaggio: string; invia: string; invio: string
  okT: string; okP: string; err1: string; err2: string
  phNome: string; phMsg: string
}> = {
  it: { nome: 'Nome e Cognome', email: 'E-mail', messaggio: 'Il tuo messaggio', invia: 'Invia messaggio', invio: 'Invio…', okT: 'Grazie, messaggio inviato.', okP: 'Ti risponderemo al più presto.', err1: 'Qualcosa non ha funzionato, riprova o scrivici a', err2: '.', phNome: 'Mario Rossi', phMsg: 'Scrivici la tua domanda, la richiesta di intervista o l’evento in programma…' },
  de: { nome: 'Vor- und Nachname', email: 'E-Mail', messaggio: 'Deine Nachricht', invia: 'Nachricht senden', invio: 'Wird gesendet…', okT: 'Danke, Nachricht gesendet.', okP: 'Wir melden uns so bald wie möglich.', err1: 'Etwas ist schiefgelaufen, versuch es erneut oder schreib uns an', err2: '.', phNome: 'Max Muster', phMsg: 'Schreib uns deine Frage, die Interviewanfrage oder die geplante Veranstaltung…' },
  fr: { nome: 'Nom et prénom', email: 'E-mail', messaggio: 'Votre message', invia: 'Envoyer le message', invio: 'Envoi…', okT: 'Merci, message envoyé.', okP: 'Nous vous répondrons au plus vite.', err1: 'Une erreur s’est produite, réessayez ou écrivez-nous à', err2: '.', phNome: 'Marie Dupont', phMsg: 'Écrivez-nous votre question, la demande d’interview ou l’événement prévu…' },
  en: { nome: 'Full name', email: 'Email', messaggio: 'Your message', invia: 'Send message', invio: 'Sending…', okT: 'Thank you, message sent.', okP: 'We’ll get back to you as soon as possible.', err1: 'Something went wrong, please try again or write to us at', err2: '.', phNome: 'John Smith', phMsg: 'Write your question, an interview request or your upcoming event…' },
}

// Modulo "Scrivici": manda al ricevitore unico dei form del gestionale
// (/api/pubblico/form, tipo 'contatti'), lo stesso di pubblicità e newsletter.
// Antispam: oltre al campo trappola, Cloudflare Turnstile (stessa chiave del popup
// di accesso) e i millisecondi passati dall'apertura del modulo.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAEMjaYuHeHghXFjP'

export default function ContattiForm({ lang }: { lang: Lang }) {
  const t = T[lang] || T.it
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [errore, setErrore] = useState(false)
  const [captcha, setCaptcha] = useState('')
  const aperto = useRef(Date.now())
  const tsRef = useRef<HTMLDivElement | null>(null)
  const tsId = useRef<string | null>(null)

  useEffect(() => {
    let vivo = true
    const w = window as any
    function render() {
      if (!vivo || !tsRef.current || tsId.current || !w.turnstile) return
      tsId.current = w.turnstile.render(tsRef.current, {
        sitekey: TURNSTILE_SITE_KEY, language: lang, theme: 'light', size: 'flexible',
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

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (String(f.get('azienda') || '')) { setSent(true); return }  // honeypot
    const email = String(f.get('email') || '')
    const campi = [
      { label: 'Nome e Cognome', value: String(f.get('nome') || '') },
      { label: 'Email', value: email },
      { label: 'Messaggio', value: String(f.get('msg') || '') },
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
      // il token Turnstile vale una volta sola: rigenerarlo per il prossimo tentativo
      try { const w = window as any; if (tsId.current && w.turnstile) { w.turnstile.reset(tsId.current); setCaptcha('') } } catch { /* ignora */ }
    } finally { setSending(false) }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-line bg-card p-6">
        <p className="font-cooper font-bold text-ink text-[16px]">{t.okT}</p>
        <p className="font-sans text-[15px] leading-6 text-corpo mt-1">{t.okP}</p>
      </div>
    )
  }

  const campo = 'w-full rounded-xl border border-line bg-card px-3.5 py-2.5 font-sans text-[15px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <input type="text" name="azienda" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div>
        <label htmlFor="c-nome" className="meta-text block mb-1 normal-case tracking-normal">{t.nome}</label>
        <input id="c-nome" name="nome" type="text" required autoComplete="name" className={campo} placeholder={t.phNome} />
      </div>
      <div>
        <label htmlFor="c-email" className="meta-text block mb-1 normal-case tracking-normal">{t.email}</label>
        <input id="c-email" name="email" type="email" required autoComplete="email" className={campo} placeholder="mario.rossi@email.ch" />
      </div>
      <div>
        <label htmlFor="c-msg" className="meta-text block mb-1 normal-case tracking-normal">{t.messaggio}</label>
        <textarea id="c-msg" name="msg" required rows={5} className={`${campo} resize-y`} placeholder={t.phMsg} />
      </div>
      <div ref={tsRef} />
      {errore &&<p className="text-[13px] text-primary">{t.err1} <a href="mailto:info@tuttoitalia.ch" className="underline">info@tuttoitalia.ch</a>{t.err2}</p>}
      <button type="submit" disabled={sending}
        className="rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-7 py-2.5 disabled:opacity-50 hover:bg-primary/90 transition-colors">
        {sending ? t.invio : t.invia}
      </button>
    </form>
  )
}
