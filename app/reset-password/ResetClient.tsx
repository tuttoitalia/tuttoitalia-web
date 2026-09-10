'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { HOME_HREF, type Lang } from '@/lib/i18n'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

// Pagina di reimpostazione password: si arriva dal link ricevuto via email
// (?token=&email=&lang=). Imposta la nuova password chiamando l'endpoint
// reset-confirm; al successo l'utente resta loggato (token nel browser).
const T: Record<Lang, {
  eyebrow: string; titolo: string; sotto: string; nuova: string; ripeti: string; salva: string
  fatto: string; vaiHome: string; corta: string; diverse: string; errore: string; linkNonValido: string; home: string
}> = {
  it: { eyebrow: 'Account Tuttoitalia', titolo: 'Reimposta la password', sotto: 'Scegli una nuova password per il tuo account.', nuova: 'Nuova password', ripeti: 'Ripeti la password', salva: 'Salva la nuova password', fatto: 'Password aggiornata. Ora sei di nuovo dentro.', vaiHome: 'Vai al sito', corta: 'La password deve avere almeno 8 caratteri.', diverse: 'Le due password non coincidono.', errore: 'Qualcosa non ha funzionato, riprova.', linkNonValido: 'Link non valido o incompleto.', home: 'Torna alla home' },
  de: { eyebrow: 'Tuttoitalia-Konto', titolo: 'Passwort zurücksetzen', sotto: 'Wähle ein neues Passwort für dein Konto.', nuova: 'Neues Passwort', ripeti: 'Passwort wiederholen', salva: 'Neues Passwort speichern', fatto: 'Passwort aktualisiert. Du bist wieder angemeldet.', vaiHome: 'Zur Website', corta: 'Das Passwort muss mindestens 8 Zeichen haben.', diverse: 'Die Passwörter stimmen nicht überein.', errore: 'Etwas ist schiefgelaufen, versuch es erneut.', linkNonValido: 'Ungültiger oder unvollständiger Link.', home: 'Zur Startseite' },
  fr: { eyebrow: 'Compte Tuttoitalia', titolo: 'Réinitialiser le mot de passe', sotto: 'Choisissez un nouveau mot de passe pour votre compte.', nuova: 'Nouveau mot de passe', ripeti: 'Répétez le mot de passe', salva: 'Enregistrer le nouveau mot de passe', fatto: 'Mot de passe mis à jour. Vous êtes de nouveau connecté.', vaiHome: 'Aller au site', corta: 'Le mot de passe doit contenir au moins 8 caractères.', diverse: 'Les deux mots de passe ne correspondent pas.', errore: "Une erreur s'est produite, réessayez.", linkNonValido: 'Lien invalide ou incomplet.', home: "Retour à l'accueil" },
  en: { eyebrow: 'Tuttoitalia account', titolo: 'Reset your password', sotto: 'Choose a new password for your account.', nuova: 'New password', ripeti: 'Repeat password', salva: 'Save the new password', fatto: "Password updated. You're signed back in.", vaiHome: 'Go to the site', corta: 'The password must be at least 8 characters.', diverse: 'The two passwords do not match.', errore: 'Something went wrong, please try again.', linkNonValido: 'Invalid or incomplete link.', home: 'Back to home' },
}

export default function ResetClient() {
  const sp = useSearchParams()
  const token = sp.get('token') || ''
  const email = sp.get('email') || ''
  const lang = ((['it', 'de', 'fr', 'en'].includes(sp.get('lang') || '') ? sp.get('lang') : 'it') as Lang)
  const t = T[lang] || T.it

  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [err, setErr] = useState('')
  const [ok, setOk] = useState(false)
  const [invio, setInvio] = useState(false)

  async function submit() {
    if (invio) return
    setErr('')
    if (pw.length < 8) { setErr(t.corta); return }
    if (pw !== pw2) { setErr(t.diverse); return }
    setInvio(true)
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/auth`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset-confirm', email, token, password: pw }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d?.token) { setErr(d?.error || t.errore); return }
      try { localStorage.setItem('membro', JSON.stringify({ token: d.token, nome: d.nome })) } catch {}
      setOk(true)
    } catch { setErr(t.errore) } finally { setInvio(false) }
  }

  const campo = 'w-full h-[52px] rounded-lg border border-line bg-card px-4 font-sans text-[16px] text-ink placeholder:text-meta outline-none focus:border-primary'

  return (
    <main className="container-tt py-16 min-h-[60vh] flex justify-center">
      <div className="w-full max-w-[440px]">
        <div className="uppercase-cat !no-underline text-primary">{t.eyebrow}</div>
        <h1 className="font-cooper font-bold text-ink text-[26px] sm:text-[30px] mt-1 mb-2">{t.titolo}</h1>
        {!token || !email ? (
          <p className="font-sans text-[15px] text-corpo">{t.linkNonValido} <Link href={HOME_HREF[lang]} className="text-primary underline underline-offset-2">{t.home}</Link></p>
        ) : ok ? (
          <div>
            <p className="font-sans text-[16px] text-corpo">{t.fatto}</p>
            <Link href={HOME_HREF[lang]} className="btn-red mt-5 inline-block">{t.vaiHome}</Link>
          </div>
        ) : (
          <>
            <p className="font-sans text-[15px] text-corpo mb-5">{t.sotto}</p>
            <div className="space-y-3">
              <input value={pw} onChange={e => setPw(e.target.value)} type="password" placeholder={t.nuova} className={campo} autoComplete="new-password" />
              <input value={pw2} onChange={e => setPw2(e.target.value)} type="password" placeholder={t.ripeti} className={campo} autoComplete="new-password" />
            </div>
            {err && <p className="text-[13px] text-primary mt-2">{err}</p>}
            <button type="button" onClick={submit} disabled={invio || !pw || !pw2}
              className="mt-5 w-full rounded-full bg-primary text-white font-sans text-[16px] py-3 disabled:opacity-50 hover:bg-primary/90 transition-colors">
              {t.salva}
            </button>
          </>
        )}
      </div>
    </main>
  )
}
