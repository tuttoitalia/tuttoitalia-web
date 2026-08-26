'use client'

import { useState } from 'react'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

const T: Record<string, { placeholder: string; btn: string; ok: string; err: string }> = {
  it: { placeholder: 'Inserisci la tua e-mail', btn: 'Iscriviti', ok: 'Grazie! Abbiamo ricevuto la tua iscrizione.', err: 'Iscrizione al momento non disponibile — scrivici a info@tuttoitalia.ch' },
  de: { placeholder: 'E-Mail-Adresse eingeben', btn: 'Abonnieren', ok: 'Danke! Wir haben deine Anmeldung erhalten.', err: 'Anmeldung derzeit nicht verfügbar — schreib uns an info@tuttoitalia.ch' },
  fr: { placeholder: 'Saisis ton e-mail', btn: "S'inscrire", ok: 'Merci ! Nous avons bien reçu ton inscription.', err: 'Inscription momentanément indisponible — écris-nous à info@tuttoitalia.ch' },
  en: { placeholder: 'Enter your e-mail', btn: 'Subscribe', ok: 'Thanks! We received your subscription.', err: 'Subscription temporarily unavailable — write to info@tuttoitalia.ch' },
}

export default function NewsletterForm({ lang = 'it' }: { lang?: string }) {
  const [email, setEmail] = useState('')
  const [stato, setStato] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')
  const t = T[lang] || T.it

  async function invia(e: React.FormEvent) {
    e.preventDefault()
    if (!email.includes('@')) return
    setStato('sending')
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/form`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'newsletter', lang, replyTo: email, pagina: 'Newsletter (footer sito)',
          campi: [{ label: 'Email', value: email }],
        }),
      })
      setStato(r.ok ? 'ok' : 'err')
    } catch {
      setStato('err')
    }
  }

  if (stato === 'ok') return <p className="text-white font-sans text-[16px]">{t.ok}</p>

  return (
    <form onSubmit={invia} className="w-full">
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-0">
        <input
          type="email" required value={email} onChange={e => setEmail(e.target.value)}
          placeholder={t.placeholder}
          className="flex-1 h-[54px] px-5 font-sans text-[17px] text-ink bg-white border border-night outline-none focus:border-primary"
        />
        <button type="submit" disabled={stato === 'sending'} className="btn-red h-[54px] whitespace-nowrap disabled:opacity-60">
          {t.btn}
        </button>
      </div>
      {stato === 'err' && <p className="mt-3 text-[14px] text-red-300 font-sans">{t.err}</p>}
    </form>
  )
}
