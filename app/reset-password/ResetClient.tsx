'use client'

import Link from '@/components/Link'
import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { HOME_HREF, type Lang } from '@/lib/i18n'
import { salvaMembro } from '@/lib/membro'
import { leggiInAttesa } from '@/lib/avvisa-simili'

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

const TORNA: Record<Lang, string> = { it: "Torna all'articolo", de: 'Zurück zum Artikel', fr: "Retour à l'article", en: 'Back to the article' }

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
  // Arrivato qui dal box «Avvisami per articoli simili»: si torna all'articolo, dove l'avviso si attiva da solo
  const [torna, setTorna] = useState<string | null>(null)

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
      salvaMembro({ token: d.token, nome: d.nome || '' })
      setOk(true)
      const attesa = leggiInAttesa()
      if (attesa?.url) {
        const u = attesa.url + '#avvisami'
        setTorna(u)
        setTimeout(() => { window.location.href = u }, 2500)
      }
    } catch { setErr(t.errore) } finally { setInvio(false) }
  }

  // Stesso aspetto del popup Area membri (components/AccessoModale.tsx).
  const campo = 'w-full rounded-xl border border-[#d9dde3] bg-white px-4 py-3 font-sans text-[16px] text-[#131313] placeholder:text-[#8a9099] focus:outline-none focus:border-[#007a3d] focus:ring-2 focus:ring-[#007a3d]/15'
  const bottone = 'block w-full text-center rounded-xl bg-[#007a3d] text-white font-sans font-semibold text-[16px] py-3.5 hover:bg-[#006532] disabled:opacity-50 transition-colors'

  return (
    <main className="container-tt py-10 sm:py-16 min-h-[60vh] flex justify-center">
      <div className="notte-auto w-full max-w-[440px] rounded-3xl overflow-hidden shadow-xl border border-line bg-white">
        <div className="px-6 pt-7 pb-6 text-center" style={{ background: 'linear-gradient(135deg, #0b5e30 0%, #007a3d 100%)' }}>
          <span className="inline-block bg-white rounded-2xl shadow-md px-6 py-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="tuttoItalia.ch" width={170} height={38} className="h-[34px] w-auto" />
          </span>
          <div className="mt-3 font-sans font-semibold uppercase tracking-[.12em] text-[13px] text-white/90">{t.eyebrow}</div>
        </div>
        <div className="px-6 sm:px-8 pt-6 pb-7">
          <h1 className="font-sans font-bold text-[22px] text-[#131313]">{t.titolo}</h1>
          {!token || !email ? (
            <p className="font-sans text-[15px] text-[#2b2b2b] mt-2">{t.linkNonValido} <Link href={HOME_HREF[lang]} className="text-[#007a3d] underline underline-offset-2">{t.home}</Link></p>
          ) : ok ? (
            <>
              <p className="font-sans text-[15px] leading-6 text-[#0b5e30] bg-[#e8f4ec] rounded-lg px-3 py-2.5 mt-3">{t.fatto}</p>
              {torna
                ? <a href={torna} className={`${bottone} mt-5`}>{TORNA[lang]}</a>
                : <Link href={HOME_HREF[lang]} className={`${bottone} mt-5`}>{t.vaiHome}</Link>}
            </>
          ) : (
            <form onSubmit={e => { e.preventDefault(); submit() }}>
              <p className="font-sans text-[15px] text-[#62666d] mt-1">{t.sotto}</p>
              <div className="font-sans text-[14px] text-[#131313] bg-[#f3f5f4] rounded-xl px-4 py-3 mt-5 truncate">{email}</div>
              <label className="block mt-4"><span className="block font-sans text-[14px] font-medium text-[#131313] mb-1.5">{t.nuova}</span>
                <input value={pw} onChange={e => setPw(e.target.value)} type="password" className={campo} autoComplete="new-password" />
              </label>
              <label className="block mt-4"><span className="block font-sans text-[14px] font-medium text-[#131313] mb-1.5">{t.ripeti}</span>
                <input value={pw2} onChange={e => setPw2(e.target.value)} type="password" className={campo} autoComplete="new-password" />
              </label>
              {err && <p className="font-sans text-[14px] text-[#c30d0d] mt-3">{err}</p>}
              <button type="submit" disabled={invio || !pw || !pw2} className={`${bottone} mt-5`}>{t.salva}</button>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}
