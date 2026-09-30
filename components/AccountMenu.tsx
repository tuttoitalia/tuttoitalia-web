'use client'

import { useEffect, useRef, useState } from 'react'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { HOME_HREF } from '@/lib/i18n'
import { TC } from '@/lib/community-testi'
import { ACCESSO_MEMBRI } from '@/lib/flags'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Lang = 'it' | 'de' | 'fr' | 'en'
const T: Record<Lang, {
  entra: string; accedi: string; registrati: string; email: string; password: string; nome: string
  esci: string; ciao: string; titolo: string; dimenticata: string; recupera: string; inviaLink: string
  tornaAccesso: string; resetInviato: string; errCred: string; errGen: string; area: string
}> = {
  it: { entra: 'Accedi / Registrati', accedi: 'Accedi', registrati: 'Registrati', email: 'Email', password: 'Password', nome: 'Nome e cognome', esci: 'Esci', ciao: 'Ciao', titolo: 'Area membri', dimenticata: 'Password dimenticata?', recupera: 'Recupera la password', inviaLink: 'Invia il link', tornaAccesso: '← Torna all\'accesso', resetInviato: 'Se l\'email è registrata, ti abbiamo inviato un link per reimpostare la password.', errCred: 'Email o password non corretti.', errGen: 'Qualcosa non ha funzionato, riprova.', area: 'Il tuo account' },
  de: { entra: 'Anmelden / Registrieren', accedi: 'Anmelden', registrati: 'Registrieren', email: 'E-Mail', password: 'Passwort', nome: 'Vor- und Nachname', esci: 'Abmelden', ciao: 'Hallo', titolo: 'Mitgliederbereich', dimenticata: 'Passwort vergessen?', recupera: 'Passwort zurücksetzen', inviaLink: 'Link senden', tornaAccesso: '← Zurück zur Anmeldung', resetInviato: 'Falls die E-Mail registriert ist, haben wir dir einen Link zum Zurücksetzen geschickt.', errCred: 'E-Mail oder Passwort falsch.', errGen: 'Etwas ist schiefgelaufen, versuch es erneut.', area: 'Dein Konto' },
  fr: { entra: 'Se connecter / S\'inscrire', accedi: 'Se connecter', registrati: "S'inscrire", email: 'E-mail', password: 'Mot de passe', nome: 'Nom et prénom', esci: 'Se déconnecter', ciao: 'Bonjour', titolo: 'Espace membres', dimenticata: 'Mot de passe oublié?', recupera: 'Réinitialiser le mot de passe', inviaLink: 'Envoyer le lien', tornaAccesso: '← Retour à la connexion', resetInviato: "Si l'e-mail est enregistrée, nous vous avons envoyé un lien pour réinitialiser le mot de passe.", errCred: 'E-mail ou mot de passe incorrect.', errGen: "Une erreur s'est produite, réessayez.", area: 'Votre compte' },
  en: { entra: 'Sign in / Register', accedi: 'Sign in', registrati: 'Register', email: 'Email', password: 'Password', nome: 'Full name', esci: 'Sign out', ciao: 'Hi', titolo: 'Members area', dimenticata: 'Forgot your password?', recupera: 'Reset your password', inviaLink: 'Send the link', tornaAccesso: '← Back to sign in', resetInviato: "If the email is registered, we've sent you a link to reset your password.", errCred: 'Wrong email or password.', errGen: 'Something went wrong, please try again.', area: 'Your account' },
}

function UserIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="8" r="4" /><path d="M4 21c0-3.87 3.58-7 8-7s8 3.13 8 7" />
    </svg>
  )
}

export default function AccountMenu({ lang }: { lang: string }) {
  const t = T[(['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang]
  const [membro, setMembro] = useState<Membro>(null)
  const [open, setOpen] = useState(false)         // modale accesso
  const [menu, setMenu] = useState(false)          // dropdown utente loggato
  const [modo, setModo] = useState<'login' | 'registra' | 'reset'>('login')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [invio, setInvio] = useState(false)
  const [err, setErr] = useState('')
  const [resetOk, setResetOk] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  // stato membro dal localStorage, sincronizzato tra header e commenti
  useEffect(() => {
    const agg = () => setMembro(leggiMembro())
    agg()
    window.addEventListener('membro', agg)
    window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [])

  // altre pagine (es. /membri) aprono la modale con: dispatchEvent(new CustomEvent('apri-accesso', { detail: 'registra' }))
  useEffect(() => {
    const apri = (e: Event) => {
      setModo((e as CustomEvent).detail === 'registra' ? 'registra' : 'login'); setErr(''); setOpen(true)
    }
    window.addEventListener('apri-accesso', apri)
    return () => window.removeEventListener('apri-accesso', apri)
  }, [])

  // chiudi il dropdown utente cliccando fuori
  useEffect(() => {
    if (!menu) return
    const fuori = (e: PointerEvent) => { if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setMenu(false) }
    document.addEventListener('pointerdown', fuori)
    return () => document.removeEventListener('pointerdown', fuori)
  }, [menu])

  function chiudi() { setOpen(false); setErr(''); setResetOk(false); setPassword(''); setModo('login') }

  async function submit() {
    if (invio || !email.trim() || !password) return
    setInvio(true); setErr('')
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/auth`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: modo === 'login' ? 'login' : 'register', email: email.trim(), password, nome: nome.trim() }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d?.token) { setErr(r.status === 401 ? t.errCred : (d?.error || t.errGen)); return }
      salvaMembro({ token: d.token, nome: d.nome || nome.trim() || email.trim() })
      chiudi()
    } catch { setErr(t.errGen) } finally { setInvio(false) }
  }

  async function inviaReset() {
    if (invio || !email.trim()) return
    setInvio(true); setErr('')
    try {
      await fetch(`${ADMIN}/api/pubblico/auth`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset-request', email: email.trim(), lang }),
      })
      setResetOk(true)
    } catch { setErr(t.errGen) } finally { setInvio(false) }
  }

  const campo = 'w-full rounded-xl border border-line bg-card px-3 py-2 font-sans text-[15px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
  const pill = 'inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-cooper font-semibold text-[13px] text-ink hover:border-primary hover:text-primary transition-colors'

  return (
    <div className="relative" ref={wrapRef}>
      {membro ? (
        <>
          <button type="button" onClick={() => setMenu(v => !v)} className={pill} aria-expanded={menu}>
            <UserIcon /><span className="hidden sm:inline max-w-[120px] truncate">{membro.nome.split(' ')[0] || membro.nome}</span>
          </button>
          {menu && (
            <div className="absolute right-0 top-full mt-2 z-[60] bg-card border border-line shadow-lg rounded-xl py-1 min-w-[190px]">
              <div className="px-4 py-2 border-b border-line">
                <div className="font-cooper font-semibold text-[14px] text-ink truncate">{membro.nome}</div>
              </div>
              <a href={`${HOME_HREF[(['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang]}account`} onClick={() => setMenu(false)}
                className="block px-4 py-2.5 font-sans text-[14px] text-ink hover:bg-gray-50 hover:text-primary">{t.area}</a>
              {(['annunci', 'messaggi'] as const).map(k => (
                <a key={k} href={`${HOME_HREF[(['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang]}account?tab=${k}`} onClick={() => setMenu(false)}
                  className="block px-4 py-2.5 font-sans text-[14px] text-ink hover:bg-gray-50 hover:text-primary">{TC[(['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang].acc[k]}</a>
              ))}
              <button type="button" onClick={() => { salvaMembro(null); setMenu(false) }}
                className="w-full text-left px-4 py-2.5 font-sans text-[14px] text-ink hover:bg-gray-50 hover:text-primary border-t border-line">{t.esci}</button>
            </div>
          )}
        </>
      ) : ACCESSO_MEMBRI ? (
        <button type="button" onClick={() => { setOpen(true); setModo('login') }} className={pill} aria-label={t.entra}>
          <UserIcon /><span className="hidden sm:inline">{t.entra}</span>
        </button>
      ) : null}

      {open && (
        <div className="fixed inset-0 z-[90] bg-black/50 flex items-start sm:items-center justify-center p-4 pt-20 sm:pt-4" onClick={chiudi}>
          <div className="bg-card rounded-2xl border border-line shadow-xl w-full max-w-[400px] p-6 relative" onClick={e => e.stopPropagation()}>
            <button type="button" onClick={chiudi} aria-label="×"
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-meta hover:text-ink hover:bg-gray-100">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
            <div className="font-cooper font-bold text-ink text-[20px] mb-4">{t.titolo}</div>

            {modo === 'reset' ? (
              resetOk ? (
                <>
                  <p className="font-sans text-[15px] leading-6 text-corpo">{t.resetInviato}</p>
                  <button type="button" onClick={() => { setModo('login'); setResetOk(false); setErr('') }} className="mt-3 font-sans text-[13px] text-primary hover:underline">{t.tornaAccesso}</button>
                </>
              ) : (
                <>
                  <div className="font-cooper font-semibold text-ink text-[15px] mb-3">{t.recupera}</div>
                  <input value={email} onChange={e => setEmail(e.target.value)} placeholder={t.email} type="email" className={campo} autoComplete="email" />
                  {err && <p className="text-[13px] text-primary mt-2">{err}</p>}
                  <button type="button" onClick={inviaReset} disabled={invio || !email.trim()}
                    className="mt-4 w-full rounded-full bg-primary text-white font-sans text-[15px] py-2.5 disabled:opacity-50 hover:bg-primary/90 transition-colors">{t.inviaLink}</button>
                  <button type="button" onClick={() => { setModo('login'); setErr('') }} className="mt-3 block font-sans text-[13px] text-meta hover:text-ink">{t.tornaAccesso}</button>
                </>
              )
            ) : (
              <>
                <div className="flex gap-2 mb-4">
                  {(['login', 'registra'] as const).map(m => (
                    <button key={m} type="button" onClick={() => { setModo(m); setErr('') }}
                      className={`font-sans text-[14px] px-4 py-1.5 rounded-full border transition-colors ${modo === m ? 'border-primary text-primary bg-primary/5' : 'border-line text-meta hover:text-ink'}`}>
                      {m === 'login' ? t.accedi : t.registrati}
                    </button>
                  ))}
                </div>
                <div className="space-y-3">
                  {modo === 'registra' && <input value={nome} onChange={e => setNome(e.target.value)} placeholder={t.nome} className={campo} autoComplete="name" />}
                  <input value={email} onChange={e => setEmail(e.target.value)} placeholder={t.email} type="email" className={campo} autoComplete="email" />
                  <input value={password} onChange={e => setPassword(e.target.value)} placeholder={t.password} type="password" className={campo} autoComplete={modo === 'login' ? 'current-password' : 'new-password'} />
                </div>
                {err && <p className="text-[13px] text-primary mt-2">{err}</p>}
                <button type="button" onClick={submit} disabled={invio || !email.trim() || !password}
                  className="mt-4 w-full rounded-full bg-primary text-white font-sans text-[15px] py-2.5 disabled:opacity-50 hover:bg-primary/90 transition-colors">
                  {modo === 'login' ? t.accedi : t.registrati}
                </button>
                {modo === 'login' && (
                  <button type="button" onClick={() => { setModo('reset'); setErr('') }} className="mt-3 block mx-auto font-sans text-[13px] text-meta hover:text-primary">{t.dimenticata}</button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
