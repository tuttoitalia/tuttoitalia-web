'use client'

import { useState } from 'react'
import { useTurnstile } from '@/lib/useTurnstile'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type L = 'it' | 'de' | 'fr' | 'en'
const T: Record<L, { okT: string; okP: (n: string) => string; nome: string; email: string; msg: string; nota: (n: string) => string; err: string; invia: string; invio: string; annulla: string }> = {
  it: { okT: 'Grazie, messaggio inviato.', okP: n => `Lo abbiamo inoltrato a ${n}.`, nome: 'Nome e cognome', email: 'La tua e-mail (per la risposta)', msg: 'Messaggio',
    nota: n => `Il messaggio arriva alla redazione di tuttoItalia.ch che lo inoltra a ${n}. I tuoi dati servono solo per rispondere.`, err: 'Invio non riuscito. Riprova tra poco oppure scrivi a info@tuttoitalia.ch.', invia: 'Invia messaggio', invio: 'Invio…', annulla: 'Annulla' },
  de: { okT: 'Danke, Nachricht gesendet.', okP: n => `Wir haben sie an ${n} weitergeleitet.`, nome: 'Vor- und Nachname', email: 'Deine E-Mail (für die Antwort)', msg: 'Nachricht',
    nota: n => `Die Nachricht geht an die Redaktion von tuttoItalia.ch, die sie an ${n} weiterleitet. Deine Daten dienen nur der Antwort.`, err: 'Senden fehlgeschlagen. Versuch es gleich nochmals oder schreib an info@tuttoitalia.ch.', invia: 'Nachricht senden', invio: 'Wird gesendet…', annulla: 'Abbrechen' },
  fr: { okT: 'Merci, message envoyé.', okP: n => `Nous l’avons transmis à ${n}.`, nome: 'Nom et prénom', email: 'Votre e-mail (pour la réponse)', msg: 'Message',
    nota: n => `Le message arrive à la rédaction de tuttoItalia.ch, qui le transmet à ${n}. Vos données servent uniquement à vous répondre.`, err: 'L’envoi a échoué. Réessayez dans un instant ou écrivez à info@tuttoitalia.ch.', invia: 'Envoyer le message', invio: 'Envoi…', annulla: 'Annuler' },
  en: { okT: 'Thank you, message sent.', okP: n => `We have forwarded it to ${n}.`, nome: 'Full name', email: 'Your email (for the reply)', msg: 'Message',
    nota: n => `Your message goes to the tuttoItalia.ch editorial team, who forward it to ${n}. Your details are only used to reply.`, err: 'Sending failed. Please try again shortly or write to info@tuttoitalia.ch.', invia: 'Send message', invio: 'Sending…', annulla: 'Cancel' },
}

// "Contatta il collaboratore / la collaboratrice": il messaggio NON va all'email del
// collaboratore (che resta privata) ma al gestionale (/api/pubblico/contatta-collaboratore):
// lo leggono l'admin su my.tuttoitalia.ch e il collaboratore nella sua area riservata.
export default function ContattaCollaboratore({ slug, nome, etichetta, lang = 'it' }: { slug: string; nome: string; etichetta: string; lang?: L }) {
  const t = T[lang] || T.it
  const [aperto, setAperto] = useState(false)
  const [stato, setStato] = useState<'pronto' | 'invio' | 'ok' | 'errore'>('pronto')
  const ts = useTurnstile(lang, aperto && stato !== 'ok')   // verifica anti-bot solo a modulo aperto

  async function invia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (String(f.get('sito') || '')) { setStato('ok'); return }  // honeypot: i robot lo compilano
    setStato('invio')
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/contatta-collaboratore`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug, nome: String(f.get('nome') || ''), email: String(f.get('email') || ''),
          messaggio: String(f.get('messaggio') || ''), pagina: location.href, captcha: ts.token,
        }),
      })
      setStato(r.ok ? 'ok' : 'errore')
      if (!r.ok) ts.reset()
    } catch { setStato('errore') }
  }

  const campo = 'w-full rounded-xl border border-line bg-card px-3.5 py-2.5 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
  const etichettaCampo = 'meta-text block mb-1 normal-case tracking-normal'

  return (
    <div className="mt-6">
      {!aperto && (
        <button type="button" onClick={() => setAperto(true)}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-cooper font-semibold text-[15px] text-white hover:opacity-90 transition-opacity">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          {etichetta}
        </button>
      )}

      {aperto && stato === 'ok' && (
        <div className="max-w-[560px] rounded-xl border border-line bg-card p-5">
          <p className="font-cooper font-bold text-ink text-[16px]">{t.okT}</p>
          <p className="font-sans text-[15px] leading-6 text-corpo mt-1">{t.okP(nome)}</p>
        </div>
      )}

      {aperto && stato !== 'ok' && (
        <form onSubmit={invia} className="max-w-[560px] rounded-xl border border-line bg-card p-5 space-y-3.5">
          <p className="font-cooper font-bold text-ink text-[16px]">{etichetta}</p>
          <div>
            <label htmlFor="cc-nome" className={etichettaCampo}>{t.nome}</label>
            <input id="cc-nome" name="nome" required maxLength={120} autoComplete="name" className={campo} />
          </div>
          <div>
            <label htmlFor="cc-email" className={etichettaCampo}>{t.email}</label>
            <input id="cc-email" name="email" type="email" required maxLength={200} autoComplete="email" className={campo} />
          </div>
          <div>
            <label htmlFor="cc-msg" className={etichettaCampo}>{t.msg}</label>
            <textarea id="cc-msg" name="messaggio" required minLength={10} maxLength={4000} rows={5} className={campo} />
          </div>
          {/* campo trappola per i robot: invisibile alle persone */}
          <input name="sito" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <p className="font-sans text-[13px] leading-5 text-corpo">{t.nota(nome)}</p>
          <div ref={ts.ref} className="min-h-[65px]" />
          {stato === 'errore' && <p className="font-sans text-[14px] text-primary">{t.err}</p>}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={stato === 'invio' || !ts.token}
              className="rounded-full bg-primary px-5 py-2.5 font-cooper font-semibold text-[15px] text-white disabled:opacity-60">
              {stato === 'invio' ? t.invio : t.invia}
            </button>
            <button type="button" onClick={() => { setAperto(false); setStato('pronto') }} className="font-sans text-[14px] text-corpo hover:text-ink">{t.annulla}</button>
          </div>
        </form>
      )}
    </div>
  )
}
