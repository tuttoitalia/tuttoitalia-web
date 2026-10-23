'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { aggiornaResidenza } from '@/lib/residenza'
import { HOME_HREF } from '@/lib/i18n'
import { TC } from '@/lib/community-testi'
import { ACCESSO_MEMBRI } from '@/lib/flags'
import AccessoModale, { TESTI_ACCESSO, type MotivoAccesso } from './AccessoModale'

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
  const L = (['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang
  const t = T[L]
  const [membro, setMembro] = useState<Membro>(null)
  const [open, setOpen] = useState(false)         // modale accesso
  const [menu, setMenu] = useState(false)          // dropdown utente loggato
  const [erroreSocial, setErroreSocial] = useState('')
  const [iniziale, setIniziale] = useState<'login' | 'registra'>('login')
  const [motivo, setMotivo] = useState<MotivoAccesso | null>(null) // es. «Salva questo articolo» in testa al popup
  const wrapRef = useRef<HTMLDivElement>(null)

  // stato membro dal localStorage, sincronizzato tra header e commenti
  useEffect(() => {
    const agg = () => { setMembro(leggiMembro()); aggiornaResidenza() }  // CAP di residenza per banner e notizie locali
    agg()
    window.addEventListener('membro', agg)
    window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [])

  // altre pagine (es. /membri) aprono la modale con: dispatchEvent(new CustomEvent('apri-accesso', { detail: 'registra' }))
  // oppure con { detail: { modo: 'registra', motivo: { tipo: 'salva', titolo } } } (apriAccesso in lib/community.ts)
  useEffect(() => {
    const apri = (e: Event) => {
      const d = (e as CustomEvent).detail
      const modo = typeof d === 'string' ? d : d?.modo
      setIniziale(modo === 'registra' ? 'registra' : 'login')
      setMotivo(d && typeof d === 'object' && d.motivo ? d.motivo : null)
      setErroreSocial(''); setOpen(true)
    }
    window.addEventListener('apri-accesso', apri)
    return () => window.removeEventListener('apri-accesso', apri)
  }, [])

  // ritorno dall'accesso con Google/Microsoft/Facebook (AccessoModale): il gestionale rimanda
  // su questa pagina con #accesso={token,nome} oppure #accesso-errore=<codice>
  useEffect(() => {
    const h = window.location.hash
    if (!h.startsWith('#accesso')) return
    const q = new URLSearchParams(h.slice(1))
    const pulisci = () => history.replaceState(null, '', window.location.pathname + window.location.search)
    const ok = q.get('accesso'), ko = q.get('accesso-errore')
    if (ok) {
      try { const d = JSON.parse(ok); if (d?.token) salvaMembro({ token: d.token, nome: d.nome || '' }) } catch { /* hash rovinato */ }
      pulisci()
    } else if (ko) {
      pulisci()
      setErroreSocial(TESTI_ACCESSO[L].social[ko] || TESTI_ACCESSO[L].social.generico); setOpen(true)
    }
  }, [L])

  // chiudi il dropdown utente cliccando fuori
  useEffect(() => {
    if (!menu) return
    const fuori = (e: PointerEvent) => { if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setMenu(false) }
    document.addEventListener('pointerdown', fuori)
    return () => document.removeEventListener('pointerdown', fuori)
  }, [menu])

  const chiudi = useCallback(() => { setOpen(false); setErroreSocial('') }, [])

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
        <button type="button" onClick={() => { setIniziale('login'); setMotivo(null); setErroreSocial(''); setOpen(true) }} className={pill} aria-label={t.entra}>
          <UserIcon /><span className="hidden sm:inline">{t.entra}</span>
        </button>
      ) : null}

      {open && <AccessoModale lang={L} iniziale={iniziale} errore={erroreSocial} onChiudi={chiudi} motivo={motivo} />}
    </div>
  )
}
