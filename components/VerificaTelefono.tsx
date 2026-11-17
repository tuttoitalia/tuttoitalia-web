'use client'

// Conferma del cellulare con codice SMS (Cirano, 17.11.2026). Si apre da sola quando il gestionale
// risponde codice 'telefono' a una pubblicazione (profilo incontri, annuncio, biglietti): lib/community.ts
// api() manda l'evento 'verifica-telefono' e, a numero confermato, ripete la richiesta.
// Montata una volta in AccountMenu, presente su ogni pagina.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Lang } from '@/lib/i18n'
import { ADMIN } from '@/lib/community'
import { leggiMembro } from '@/lib/membro'

type Testi = {
  titolo: string; numero: string; esempio: string; invia: string; codice: string; conferma: string
  ancora: string; cambia: string; annulla: string; fatto: string
  err: Record<'numero' | 'usato' | 'troppi' | 'codice' | 'scaduto' | 'servizio' | 'generico', string>
}

const T: Record<Lang, Testi> = {
  it: {
    titolo: 'Conferma il tuo cellulare', numero: 'Numero di cellulare', esempio: '079 123 45 67', invia: 'Invia il codice',
    codice: 'Codice ricevuto via SMS', conferma: 'Conferma', ancora: 'Invia di nuovo', cambia: 'Cambia numero', annulla: 'Annulla',
    fatto: 'Numero confermato',
    err: {
      numero: 'Numero non valido. Scrivilo con il prefisso del paese, ad esempio +41 79 123 45 67 o +39 333 123 4567.',
      usato: 'Questo numero è già collegato ad altri account.',
      troppi: 'Troppi tentativi. Riprova più tardi.',
      codice: 'Codice sbagliato. Controlla l\'SMS e riprova.',
      scaduto: 'Il codice è scaduto. Fatti inviare un codice nuovo.',
      servizio: 'Invio non riuscito. Riprova tra qualche minuto.',
      generico: 'Qualcosa non ha funzionato. Riprova.',
    },
  },
  de: {
    titolo: 'Bestätige deine Handynummer', numero: 'Handynummer', esempio: '079 123 45 67', invia: 'Code senden',
    codice: 'Code aus der SMS', conferma: 'Bestätigen', ancora: 'Erneut senden', cambia: 'Nummer ändern', annulla: 'Abbrechen',
    fatto: 'Nummer bestätigt',
    err: {
      numero: 'Ungültige Nummer. Schreibe sie mit der Landesvorwahl, zum Beispiel +41 79 123 45 67 oder +49 151 1234567.',
      usato: 'Diese Nummer ist bereits mit anderen Konten verbunden.',
      troppi: 'Zu viele Versuche. Versuche es später noch einmal.',
      codice: 'Falscher Code. Prüfe die SMS und versuche es erneut.',
      scaduto: 'Der Code ist abgelaufen. Lass dir einen neuen senden.',
      servizio: 'Versand fehlgeschlagen. Versuche es in ein paar Minuten noch einmal.',
      generico: 'Etwas hat nicht funktioniert. Versuche es erneut.',
    },
  },
  fr: {
    titolo: 'Confirmez votre numéro de portable', numero: 'Numéro de portable', esempio: '079 123 45 67', invia: 'Envoyer le code',
    codice: 'Code reçu par SMS', conferma: 'Confirmer', ancora: 'Renvoyer', cambia: 'Changer de numéro', annulla: 'Annuler',
    fatto: 'Numéro confirmé',
    err: {
      numero: 'Numéro non valable. Écrivez-le avec l\'indicatif du pays, par exemple +41 79 123 45 67 ou +33 6 12 34 56 78.',
      usato: 'Ce numéro est déjà lié à d\'autres comptes.',
      troppi: 'Trop de tentatives. Réessayez plus tard.',
      codice: 'Code erroné. Vérifiez le SMS et réessayez.',
      scaduto: 'Le code a expiré. Demandez-en un nouveau.',
      servizio: 'L\'envoi a échoué. Réessayez dans quelques minutes.',
      generico: 'Quelque chose n\'a pas fonctionné. Réessayez.',
    },
  },
  en: {
    titolo: 'Confirm your mobile number', numero: 'Mobile number', esempio: '079 123 45 67', invia: 'Send the code',
    codice: 'Code received by SMS', conferma: 'Confirm', ancora: 'Send again', cambia: 'Change number', annulla: 'Cancel',
    fatto: 'Number confirmed',
    err: {
      numero: 'Invalid number. Write it with the country code, for example +41 79 123 45 67 or +1 212 555 0123.',
      usato: 'This number is already linked to other accounts.',
      troppi: 'Too many attempts. Please try again later.',
      codice: 'Wrong code. Check the SMS and try again.',
      scaduto: 'The code has expired. Request a new one.',
      servizio: 'Sending failed. Please try again in a few minutes.',
      generico: 'Something went wrong. Please try again.',
    },
  },
}

const campo = 'w-full rounded-xl border border-line bg-card px-3 py-2.5 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
const btnPieno = 'inline-flex items-center justify-center rounded-full bg-primary text-white font-cooper font-semibold text-[14px] px-5 py-2.5 hover:bg-primary/90 transition-colors disabled:opacity-50'
const btnVuoto = 'inline-flex items-center justify-center rounded-full border border-line text-ink font-cooper font-semibold text-[14px] px-5 py-2.5 hover:border-primary hover:text-primary transition-colors disabled:opacity-50'

async function chiama(corpo: Record<string, string>) {
  const m = leggiMembro()
  const r = await fetch(`${ADMIN}/api/pubblico/community/telefono`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(m ? { Authorization: `Bearer ${m.token}` } : {}) },
    body: JSON.stringify(corpo),
  })
  const d = await r.json().catch(() => ({}))
  return { ok: r.ok, codice: String(d?.codice || '') }
}

export default function VerificaTelefono({ lang }: { lang: Lang }) {
  const t = T[lang] || T.it
  const [aperta, setAperta] = useState(false)
  const [fase, setFase] = useState<'numero' | 'codice' | 'fatto'>('numero')
  const [tel, setTel] = useState('')
  const [codice, setCodice] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const esito = useRef<((ok: boolean) => void) | null>(null)

  useEffect(() => {
    const w = window as unknown as { __verificaTelefono?: boolean }
    w.__verificaTelefono = true
    const apri = (e: Event) => {
      esito.current?.(false)
      esito.current = (e as CustomEvent<{ esito: (ok: boolean) => void }>).detail?.esito || null
      setFase('numero'); setCodice(''); setErr(''); setAperta(true)
    }
    window.addEventListener('verifica-telefono', apri)
    return () => { window.removeEventListener('verifica-telefono', apri); w.__verificaTelefono = false }
  }, [])

  function chiudi(ok: boolean) {
    setAperta(false)
    const f = esito.current; esito.current = null
    f?.(ok)
  }

  const messaggio = (c: string) => (t.err as Record<string, string>)[c] || t.err.generico

  async function invia() {
    setBusy(true); setErr('')
    try {
      const r = await chiama({ azione: 'invia', telefono: tel, lang })
      if (r.ok) { setFase('codice'); setCodice('') } else setErr(messaggio(r.codice))
    } catch { setErr(t.err.generico) } finally { setBusy(false) }
  }

  async function conferma() {
    setBusy(true); setErr('')
    try {
      const r = await chiama({ azione: 'verifica', telefono: tel, codice })
      if (r.ok) { setFase('fatto'); setTimeout(() => chiudi(true), 900) } else setErr(messaggio(r.codice))
    } catch { setErr(t.err.generico) } finally { setBusy(false) }
  }

  if (!aperta) return null
  // portale su <body>: dentro l'intestazione restava sotto le finestre dei moduli community
  return createPortal(
    <div className="fixed inset-0 z-[200] bg-black/50 flex items-start justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-label={t.titolo}>
      <div className="bg-card rounded-2xl border border-line shadow-xl w-full max-w-[420px] my-16 p-6 relative">
        <button type="button" onClick={() => chiudi(false)} aria-label={t.annulla} className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-meta hover:text-ink hover:bg-gray-100">×</button>
        <h2 className="font-cooper font-bold text-ink text-[22px] mb-5 pr-8">{t.titolo}</h2>

        {fase === 'fatto' ? (
          <p className="font-sans text-[15px] text-ink font-semibold">{t.fatto}</p>
        ) : fase === 'numero' ? (
          <form onSubmit={e => { e.preventDefault(); if (!busy && tel.trim()) invia() }}>
            <label className="block font-sans text-[14px] font-semibold text-ink mb-1.5" htmlFor="vt-tel">{t.numero}</label>
            <input id="vt-tel" type="tel" inputMode="tel" autoComplete="tel" className={campo} placeholder={t.esempio} value={tel} onChange={e => setTel(e.target.value)} autoFocus />
            {err && <p className="mt-3 font-sans text-[14px] text-primary">{err}</p>}
            <div className="flex flex-wrap gap-2 mt-5">
              <button type="submit" className={btnPieno} disabled={busy || !tel.trim()}>{t.invia}</button>
              <button type="button" className={btnVuoto} onClick={() => chiudi(false)}>{t.annulla}</button>
            </div>
          </form>
        ) : (
          <form onSubmit={e => { e.preventDefault(); if (!busy && codice.trim()) conferma() }}>
            <p className="font-sans text-[15px] text-ink mb-3">{tel}</p>
            <label className="block font-sans text-[14px] font-semibold text-ink mb-1.5" htmlFor="vt-codice">{t.codice}</label>
            <input id="vt-codice" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={10} className={`${campo} tracking-[0.3em]`} value={codice} onChange={e => setCodice(e.target.value.replace(/\D/g, ''))} autoFocus />
            {err && <p className="mt-3 font-sans text-[14px] text-primary">{err}</p>}
            <div className="flex flex-wrap gap-2 mt-5">
              <button type="submit" className={btnPieno} disabled={busy || codice.length < 4}>{t.conferma}</button>
              <button type="button" className={btnVuoto} disabled={busy} onClick={invia}>{t.ancora}</button>
              <button type="button" className="font-sans text-[14px] text-ink underline px-2" onClick={() => { setFase('numero'); setErr('') }}>{t.cambia}</button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  )
}
