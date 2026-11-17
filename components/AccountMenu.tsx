'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { aggiornaResidenza } from '@/lib/residenza'
import { HOME_HREF } from '@/lib/i18n'
import { TC } from '@/lib/community-testi'
import { ACCESSO_MEMBRI } from '@/lib/flags'
import AccessoModale, { TESTI_ACCESSO, type MotivoAccesso } from './AccessoModale'
import VerificaTelefono from './VerificaTelefono'
import Avatar from './Avatar'
import { avviaPresenza, dimenticaProfilo, profiloSalvato, salvaProfilo, type ProfiloMembro } from '@/lib/presenza'
import { dentroSchermo } from '@/lib/dentro-schermo'
import { daControllare, segnaPagante } from '@/lib/pagante'
import { tracciaIscrizione } from '@/lib/origine-iscrizione'

// Foto profilo e stato online nel menu (Cirano, 25.10.2026, lib/presenza.ts)
const TP: Record<Lang, { online: string; nascosto: string; foto: string; mostra: string }> = {
  it: { online: 'Online', nascosto: 'Stato online nascosto', foto: 'Cambia foto profilo', mostra: 'Mostra agli altri membri quando sono online' },
  de: { online: 'Online', nascosto: 'Online-Status verborgen', foto: 'Profilbild ändern', mostra: 'Anderen Mitgliedern zeigen, wenn ich online bin' },
  fr: { online: 'En ligne', nascosto: 'Statut en ligne masqué', foto: 'Changer la photo de profil', mostra: 'Montrer aux autres membres quand je suis en ligne' },
  en: { online: 'Online', nascosto: 'Online status hidden', foto: 'Change profile photo', mostra: 'Show other members when I am online' },
}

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

const VOCE_AVVISI: Record<Lang, string> = { it: 'Newsletter e avvisi elezioni', de: 'Newsletter & Wahlhinweise', fr: 'Newsletter & alertes élections', en: 'Newsletter & election alerts' }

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
  const [profilo, setProfilo] = useState<ProfiloMembro | null>(null)

  // con l'accesso fatto: «sono online» ogni 2 minuti e il profilo (foto, interruttore) dal gestionale
  useEffect(() => {
    if (!membro?.token) return
    setProfilo(profiloSalvato())
    const su = (e: Event) => setProfilo((e as CustomEvent).detail as ProfiloMembro | null)
    window.addEventListener('profilo-membro', su)
    const ferma = avviaPresenza(membro.token)
    return () => { ferma(); window.removeEventListener('profilo-membro', su) }
  }, [membro?.token])

  // membership a pagamento (niente pubblicità): riletta dal gestionale al massimo ogni 10 minuti
  useEffect(() => {
    if (!membro?.token || !daControllare()) return
    fetch(`${ADMIN}/api/pubblico/community/membership?leggero=1`, { headers: { Authorization: `Bearer ${membro.token}` } })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (d) segnaPagante(!!d.attivo, d.fino, !!d.pubblicita) })
      .catch(() => {})
  }, [membro?.token])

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
      try {
        const d = JSON.parse(ok)
        if (d?.token) salvaMembro({ token: d.token, nome: d.nome || '' })
        if (d?.nuovo) tracciaIscrizione('account', 'social', 'social')   // account appena creato col login social
      } catch { /* hash rovinato */ }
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
          <button type="button" onClick={() => setMenu(v => !v)} aria-expanded={menu} aria-label={`${t.area}: ${membro.nome}`}
            className="inline-flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-1 sm:pr-3 font-cooper font-semibold text-[13px] text-ink hover:border-primary hover:text-primary transition-colors">
            <Avatar nome={membro.nome} foto={profilo?.foto} stato={profilo?.mostraOnline === false ? null : 'online'} size={30} />
            <span className="hidden sm:inline max-w-[120px] truncate">{membro.nome.split(' ')[0] || membro.nome}</span>
          </button>
          {menu && (
            <div ref={dentroSchermo} className="absolute right-0 top-full mt-2 z-[60] bg-card border border-line shadow-lg rounded-xl py-1 w-[290px] max-w-[calc(100vw-24px)]">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-line">
                <Avatar nome={membro.nome} foto={profilo?.foto} stato={profilo?.mostraOnline === false ? null : 'online'} size={48} />
                <div className="min-w-0">
                  <div className="font-cooper font-semibold text-[15px] text-ink truncate">{membro.nome}</div>
                  {profilo && <div className={`font-sans text-[12.5px] font-semibold ${profilo.mostraOnline ? 'text-[#15803d]' : 'text-meta'}`}>{profilo.mostraOnline ? TP[L].online : TP[L].nascosto}</div>}
                  <a href={`${HOME_HREF[L]}account?tab=profilo`} onClick={() => setMenu(false)} className="font-sans text-[12.5px] text-[#0a7343] underline underline-offset-2">{TP[L].foto}</a>
                </div>
              </div>
              <a href={`${HOME_HREF[(['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang]}account`} onClick={() => setMenu(false)}
                className="block px-4 py-2.5 font-sans text-[14px] text-ink hover:bg-gray-50 hover:text-primary">{t.area}</a>
              {/* Newsletter e avvisi elezioni in due clic: nome in alto a destra, poi questa voce (Cirano, 06.11.2026) */}
              <a href={`${HOME_HREF[L]}account?tab=newsletter`} onClick={() => setMenu(false)}
                className="block px-4 py-2.5 font-sans text-[14px] text-ink hover:bg-gray-50 hover:text-primary">{VOCE_AVVISI[L]}</a>
              {(['annunci', 'messaggi'] as const).map(k => (
                <a key={k} href={`${HOME_HREF[(['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang]}account?tab=${k}`} onClick={() => setMenu(false)}
                  className="block px-4 py-2.5 font-sans text-[14px] text-ink hover:bg-gray-50 hover:text-primary">{TC[(['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang].acc[k]}</a>
              ))}
              {profilo && (
                <label className="flex items-center justify-between gap-3 px-4 py-2.5 border-t border-line font-sans text-[13.5px] text-ink cursor-pointer">
                  {TP[L].mostra}
                  <input type="checkbox" checked={profilo.mostraOnline} onChange={e => salvaProfilo(membro.token, { mostraOnline: e.target.checked })} className="w-5 h-5 accent-[#0a7343] flex-none" />
                </label>
              )}
              <button type="button" onClick={() => { salvaMembro(null); dimenticaProfilo(); setMenu(false) }}
                className="w-full text-left px-4 py-2.5 font-sans text-[14px] text-ink hover:bg-gray-50 hover:text-primary border-t border-line">{t.esci}</button>
            </div>
          )}
        </>
      ) : ACCESSO_MEMBRI ? (
        <>
          {/* Segnaposto del membro collegato (lib/membro-head.ts): si vede solo nel primo istante, prima che
              React legga l'accesso, con nome, iniziali e foto presi dal browser. Poi arriva il bottone vero. */}
          <span className="membro-segnaposto items-center gap-2 rounded-full border border-line py-1 pl-1 pr-1 sm:pr-3 font-cooper font-semibold text-[13px] text-ink" aria-hidden>
            <span className="membro-segnaposto-av" />
            <span className="membro-segnaposto-nome hidden sm:inline" />
          </span>
          <button type="button" onClick={() => { setIniziale('login'); setMotivo(null); setErroreSocial(''); setOpen(true) }} className={`${pill} membro-accedi`} aria-label={t.entra}>
            <UserIcon /><span className="hidden sm:inline">{t.entra}</span>
          </button>
        </>
      ) : null}

      {open && <AccessoModale lang={L} iniziale={iniziale} errore={erroreSocial} onChiudi={chiudi} motivo={motivo} />}
      <VerificaTelefono lang={L} />
    </div>
  )
}
