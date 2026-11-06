'use client'

import { useEffect, useState } from 'react'
import { salvaMembro } from '@/lib/membro'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Lang = 'it' | 'de' | 'fr' | 'en'

// Dopo l'iscrizione alla newsletter: invito a diventare membro con un solo passo
// (nome + password). L'email è già nota e viaggia nel token firmato `invito`
// (action 'attiva' su /api/pubblico/auth, repo tuttoitalia-platform). Usato nel
// riquadro scuro della newsletter (variante 'scuro') e nella pagina /attiva-account
// a cui porta la mail di benvenuto (variante 'chiaro').
export const TESTI_MEMBRO: Record<Lang, {
  iscritto: string; titolo: string; sotto: string; vantaggi: string[]; nome: string; password: string; minimo: string
  crea: string; noGrazie: string; fatto: string; vaiAccount: string; giaAccount: string; accedi: string; errore: string
  mostra: string; nascondi: string; privacy: string; con: (p: string) => string; oppure: string
}> = {
  it: {
    iscritto: 'Sei iscritto alla newsletter', titolo: 'Diventa membro: ti manca solo la password', sotto: 'Gratis, in 10 secondi. Con il tuo account puoi:',
    vantaggi: ['partecipare ai concorsi per vincere biglietti', 'commentare gli articoli', 'pubblicare annunci nella bacheca dei membri'],
    nome: 'Come ti chiami?', password: 'Scegli una password', minimo: 'Almeno 8 caratteri', crea: 'Crea il mio account', noGrazie: 'No grazie, solo la newsletter',
    fatto: 'Benvenuto! Il tuo account è pronto e sei già dentro.', vaiAccount: 'Vai al tuo account', giaAccount: 'Hai già un account con questa email.', accedi: 'Accedi',
    errore: 'Qualcosa non ha funzionato, riprova.', mostra: 'Mostra password', nascondi: 'Nascondi password',
    privacy: 'Creando l\'account accetti l\'informativa sulla privacy di tuttoItalia.ch.', con: p => `Continua con ${p}`, oppure: 'oppure',
  },
  de: {
    iscritto: 'Du bist für den Newsletter angemeldet', titolo: 'Werde Mitglied: es fehlt nur noch das Passwort', sotto: 'Kostenlos, in 10 Sekunden. Mit deinem Konto kannst du:',
    vantaggi: ['an Wettbewerben teilnehmen und Tickets gewinnen', 'Artikel kommentieren', 'Inserate auf der Mitgliederpinnwand veröffentlichen'],
    nome: 'Wie heisst du?', password: 'Wähle ein Passwort', minimo: 'Mindestens 8 Zeichen', crea: 'Mein Konto erstellen', noGrazie: 'Nein danke, nur der Newsletter',
    fatto: 'Willkommen! Dein Konto ist bereit und du bist schon angemeldet.', vaiAccount: 'Zu deinem Konto', giaAccount: 'Mit dieser E-Mail gibt es schon ein Konto.', accedi: 'Anmelden',
    errore: 'Etwas ist schiefgelaufen, versuch es erneut.', mostra: 'Passwort anzeigen', nascondi: 'Passwort verbergen',
    privacy: 'Mit dem Konto akzeptierst du die Datenschutzerklärung von tuttoItalia.ch.', con: p => `Weiter mit ${p}`, oppure: 'oder',
  },
  fr: {
    iscritto: 'Vous êtes inscrit à la newsletter', titolo: 'Devenez membre: il ne manque que le mot de passe', sotto: 'Gratuit, en 10 secondes. Avec votre compte, vous pouvez:',
    vantaggi: ['participer aux concours pour gagner des billets', 'commenter les articles', 'publier des annonces sur le tableau des membres'],
    nome: 'Comment vous appelez-vous?', password: 'Choisissez un mot de passe', minimo: 'Au moins 8 caractères', crea: 'Créer mon compte', noGrazie: 'Non merci, juste la newsletter',
    fatto: 'Bienvenue! Votre compte est prêt et vous êtes déjà connecté.', vaiAccount: 'Aller à votre compte', giaAccount: 'Un compte existe déjà avec cet e-mail.', accedi: 'Se connecter',
    errore: "Une erreur s'est produite, réessayez.", mostra: 'Afficher le mot de passe', nascondi: 'Masquer le mot de passe',
    privacy: 'En créant le compte, vous acceptez la politique de confidentialité de tuttoItalia.ch.', con: p => `Continuer avec ${p}`, oppure: 'ou',
  },
  en: {
    iscritto: 'You are subscribed to the newsletter', titolo: 'Become a member: only the password is missing', sotto: 'Free, in 10 seconds. With your account you can:',
    vantaggi: ['enter competitions to win tickets', 'comment on articles', 'post ads on the members\' board'],
    nome: 'What is your name?', password: 'Choose a password', minimo: 'At least 8 characters', crea: 'Create my account', noGrazie: 'No thanks, just the newsletter',
    fatto: 'Welcome! Your account is ready and you are already signed in.', vaiAccount: 'Go to your account', giaAccount: 'There is already an account with this email.', accedi: 'Sign in',
    errore: 'Something went wrong, please try again.', mostra: 'Show password', nascondi: 'Hide password',
    privacy: 'By creating the account you accept the tuttoItalia.ch privacy policy.', con: p => `Continue with ${p}`, oppure: 'or',
  },
}

const ACCOUNT_HREF: Record<Lang, string> = { it: '/account', de: '/de/account', fr: '/fr/account', en: '/en/account' }
const SOCIAL_NOMI: Record<string, string> = { google: 'Google', microsoft: 'Microsoft', facebook: 'Facebook' }

export default function DiventaMembro({ invito, email, lang, variante = 'scuro', onNoGrazie }: {
  invito: string; email?: string; lang: Lang; variante?: 'scuro' | 'chiaro'; onNoGrazie?: () => void
}) {
  const t = TESTI_MEMBRO[lang]
  const scuro = variante === 'scuro'
  const [nome, setNome] = useState('')
  const [pw, setPw] = useState('')
  const [vedi, setVedi] = useState(false)
  const [invio, setInvio] = useState(false)
  const [err, setErr] = useState('')
  const [stato, setStato] = useState<'form' | 'ok' | 'esiste'>('form')
  const [social, setSocial] = useState<string[]>([])

  // bottoni social solo per i provider attivi sul gestionale (come nel popup Area membri)
  useEffect(() => {
    fetch(`${ADMIN}/api/pubblico/auth/oauth`).then(r => (r.ok ? r.json() : null)).then(d => setSocial(d?.provider ?? [])).catch(() => {})
  }, [])

  async function crea(e: React.FormEvent) {
    e.preventDefault()
    if (invio || nome.trim().length < 2 || pw.length < 8) return
    setInvio(true); setErr('')
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/auth`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'attiva', token: invito, nome: nome.trim(), password: pw }),
      })
      const d = await r.json().catch(() => ({}))
      if (r.status === 409) { setStato('esiste'); return }
      if (!r.ok || !d?.token) { setErr(d?.error || t.errore); return }
      salvaMembro({ token: d.token, nome: d.nome || nome.trim() })
      setStato('ok')
    } catch { setErr(t.errore) } finally { setInvio(false) }
  }

  const testo = scuro ? 'text-white' : 'text-[#131313]'
  const tenue = scuro ? 'text-white/80' : 'text-[#4a4f57]'
  const campo = 'w-full h-[52px] px-4 font-sans text-[16px] text-[#141414] bg-white placeholder:text-[#6b7280] border outline-none rounded-lg ' +
    (scuro ? 'border-white/25 focus:border-[#22b455]' : 'border-[#d9dde3] focus:border-[#007a3d]')
  const etichetta = `block font-sans text-[13px] mb-1 ${tenue}`
  const verde = 'w-full sm:w-auto rounded-full bg-[#007a3d] hover:bg-[#006532] text-white font-sans font-semibold text-[16px] px-8 h-[52px] disabled:opacity-50 transition-colors'
  const apriAccesso = () => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: 'login' }))

  if (stato === 'ok') {
    return (
      <div className="text-center">
        <p className={`font-cooper font-bold text-[22px] sm:text-[26px] leading-tight ${scuro ? 'text-[#2fce6a]' : 'text-[#0b5e30]'}`}>{t.fatto}</p>
        <a href={ACCOUNT_HREF[lang]} className={`${verde} inline-flex items-center justify-center mt-5`}>{t.vaiAccount}</a>
      </div>
    )
  }

  if (stato === 'esiste') {
    return (
      <div className="text-center">
        <p className={`font-sans text-[16px] ${testo}`}>{t.giaAccount}</p>
        <button type="button" onClick={apriAccesso} className={`${verde} mt-4`}>{t.accedi}</button>
      </div>
    )
  }

  return (
    <form onSubmit={crea} className="text-left">
      <div className="text-center">
        <div className={`font-cooper font-bold text-[22px] sm:text-[28px] leading-tight ${testo}`}>{t.titolo}</div>
        <p className={`font-sans text-[15px] mt-2 ${tenue}`}>{t.sotto}</p>
      </div>
      <ul className="mt-3 mx-auto max-w-[420px] space-y-1.5">
        {t.vantaggi.map(v => (
          <li key={v} className={`flex items-start gap-2.5 font-sans text-[15px] ${testo}`}>
            <svg className="shrink-0 mt-[3px]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22b455" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
            {v}
          </li>
        ))}
      </ul>

      {email && <p className={`text-center font-sans text-[14px] mt-5 break-all ${tenue}`}>{email}</p>}

      <div className="grid sm:grid-cols-2 gap-3 mt-3 max-w-[620px] mx-auto">
        <label className="block"><span className={etichetta}>{t.nome}</span>
          <input value={nome} onChange={e => setNome(e.target.value)} required minLength={2} autoComplete="name" className={campo} />
        </label>
        <label className="block"><span className={etichetta}>{t.password}</span>
          <span className="relative block">
            <input value={pw} onChange={e => setPw(e.target.value)} required minLength={8} type={vedi ? 'text' : 'password'}
              autoComplete="new-password" placeholder={t.minimo} className={`${campo} pr-12`} />
            <button type="button" onClick={() => setVedi(v => !v)} aria-label={vedi ? t.nascondi : t.mostra}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6b7280] hover:text-[#131313]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
                {vedi && <path d="M3 3l18 18" />}
              </svg>
            </button>
          </span>
        </label>
      </div>

      {err && <p className={`text-center font-sans text-[14px] mt-3 ${scuro ? 'text-red-300' : 'text-[#c30d0d]'}`}>{err}</p>}

      <div className="text-center mt-5">
        <button type="submit" disabled={invio || nome.trim().length < 2 || pw.length < 8} className={verde}>{t.crea}</button>
      </div>

      {social.length > 0 && (
        <div className="mt-4 text-center">
          <div className={`font-sans text-[13px] mb-2 ${tenue}`}>{t.oppure}</div>
          <div className="flex flex-wrap justify-center gap-2">
            {social.filter(p => SOCIAL_NOMI[p]).map(p => (
              <a key={p} href={`${ADMIN}/api/pubblico/auth/oauth/${p}?ritorno=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href.split('#')[0] : '')}`}
                className="rounded-full bg-white dark:bg-card border border-[#d9dde3] dark:border-line px-5 py-2.5 font-sans font-medium text-[14px] text-[#131313] dark:text-ink hover:bg-[#f5f6f7] dark:hover:bg-white/5">
                {t.con(SOCIAL_NOMI[p])}
              </a>
            ))}
          </div>
        </div>
      )}

      <p className={`text-center font-sans text-[12px] mt-4 ${tenue}`}>{t.privacy}</p>
      {onNoGrazie && (
        <div className="text-center mt-2">
          <button type="button" onClick={onNoGrazie} className={`font-sans text-[14px] underline underline-offset-2 ${tenue} hover:opacity-80`}>{t.noGrazie}</button>
        </div>
      )}
    </form>
  )
}
