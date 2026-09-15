'use client'

import { useState } from 'react'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

// Modulo "Scrivici" della pagina Contatti: manda al ricevitore unico dei form del
// gestionale (/api/pubblico/form, tipo 'contatti'), lo stesso di pubblicità e
// newsletter. Niente form nativo, niente servizi terzi.
export default function ContattiForm() {
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [errore, setErrore] = useState(false)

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
        body: JSON.stringify({ tipo: 'contatti', lang: 'it', replyTo: email, pagina: 'Contatti', campi }),
      })
      if (!r.ok) throw new Error()
      setSent(true)
    } catch { setErrore(true) } finally { setSending(false) }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-line bg-card p-6">
        <p className="font-cooper font-bold text-ink text-[16px]">Grazie, messaggio inviato.</p>
        <p className="font-sans text-[15px] leading-6 text-corpo mt-1">Ti risponderemo al più presto.</p>
      </div>
    )
  }

  const campo = 'w-full rounded-xl border border-line bg-card px-3.5 py-2.5 font-sans text-[15px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'

  return (
    <form onSubmit={submit} className="space-y-3.5">
      {/* honeypot anti-spam, nascosto */}
      <input type="text" name="azienda" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div>
        <label htmlFor="c-nome" className="meta-text block mb-1 normal-case tracking-normal">Nome e Cognome</label>
        <input id="c-nome" name="nome" type="text" required autoComplete="name" className={campo} placeholder="Mario Rossi" />
      </div>
      <div>
        <label htmlFor="c-email" className="meta-text block mb-1 normal-case tracking-normal">E-mail</label>
        <input id="c-email" name="email" type="email" required autoComplete="email" className={campo} placeholder="mario.rossi@email.ch" />
      </div>
      <div>
        <label htmlFor="c-msg" className="meta-text block mb-1 normal-case tracking-normal">Il tuo messaggio</label>
        <textarea id="c-msg" name="msg" required rows={5} className={`${campo} resize-y`} placeholder="Scrivici la tua domanda, la richiesta di intervista o l'evento in programma…" />
      </div>
      {errore && <p className="text-[13px] text-primary">Qualcosa non ha funzionato, riprova o scrivici a <a href="mailto:cirano@tuttoitalia.ch" className="underline">cirano@tuttoitalia.ch</a>.</p>}
      <button type="submit" disabled={sending}
        className="rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-7 py-2.5 disabled:opacity-50 hover:bg-primary/90 transition-colors">
        {sending ? 'Invio…' : 'Invia messaggio'}
      </button>
    </form>
  )
}
