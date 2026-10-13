'use client'

import { useEffect, useState, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath } from '@/lib/i18n'
import { leggiMembro, salvaMembro } from '@/lib/membro'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

export type Commento = {
  id: string
  nome: string
  testo: string
  data: string | null
  su: number
  giu: number
  parent_id: string | null
  redazione?: boolean
}

type Membro = { token: string; nome: string } | null

export const T: Record<string, Record<string, string>> = {
  it: {
    titolo: 'Commenti', spunto: 'Lo spunto della redazione', scrivi: 'Scrivi un commento…',
    invia: 'Pubblica', rispondi: 'Rispondi', rispondiA: 'Rispondi a', annulla: 'Annulla',
    accedi: 'Accedi per commentare', soloMembri: 'Per commentare devi essere membro di Tuttoitalia.',
    login: 'Accedi', registrati: 'Registrati', haiAccount: 'Hai già un account?', nonHai: 'Non sei ancora membro?',
    email: 'Email', password: 'Password', nome: 'Nome e cognome', esci: 'Esci',
    ciao: 'Ciao', nessuno: 'Ancora nessun commento. Apri tu la discussione.',
    inArrivo: 'I commenti dei lettori aprono a breve. La parola, come sempre, prima a te.',
    errCredenziali: 'Email o password non corretti.', errGenerico: 'Qualcosa non ha funzionato, riprova.',
    caricamento: 'Un attimo…', redazione: 'Redazione Tuttoitalia',
    invitoTitolo: 'La discussione è tua', invitoTesto: 'Cosa ne pensi? Raccontaci la tua esperienza e il tuo punto di vista.',
    dimenticata: 'Password dimenticata?', recupera: 'Recupera la password', inviaLink: 'Invia il link', tornaAccesso: '← Torna all\'accesso',
    resetInviato: 'Se l\'email è registrata, ti abbiamo inviato un link per reimpostare la password. Controlla la posta.',
  },
  de: {
    titolo: 'Kommentare', spunto: 'Der Anstoss der Redaktion', scrivi: 'Schreibe einen Kommentar…',
    invia: 'Veröffentlichen', rispondi: 'Antworten', rispondiA: 'Antwort an', annulla: 'Abbrechen',
    accedi: 'Zum Kommentieren anmelden', soloMembri: 'Zum Kommentieren musst du Tuttoitalia-Mitglied sein.',
    login: 'Anmelden', registrati: 'Registrieren', haiAccount: 'Schon ein Konto?', nonHai: 'Noch kein Mitglied?',
    email: 'E-Mail', password: 'Passwort', nome: 'Vor- und Nachname', esci: 'Abmelden',
    ciao: 'Hallo', nessuno: 'Noch keine Kommentare. Eröffne du die Diskussion.',
    inArrivo: 'Die Leserkommentare öffnen bald. Das Wort hast, wie immer, zuerst du.',
    errCredenziali: 'E-Mail oder Passwort falsch.', errGenerico: 'Etwas ist schiefgelaufen, versuch es erneut.',
    caricamento: 'Einen Moment…', redazione: 'Redaktion Tuttoitalia',
    invitoTitolo: 'Die Diskussion gehört dir', invitoTesto: 'Was meinst du? Erzähl uns deine Erfahrung und deine Sicht.',
    dimenticata: 'Passwort vergessen?', recupera: 'Passwort zurücksetzen', inviaLink: 'Link senden', tornaAccesso: '← Zurück zur Anmeldung',
    resetInviato: 'Falls die E-Mail registriert ist, haben wir dir einen Link zum Zurücksetzen geschickt. Prüfe dein Postfach.',
  },
  fr: {
    titolo: 'Commentaires', spunto: 'Le point de départ de la rédaction', scrivi: 'Écrire un commentaire…',
    invia: 'Publier', rispondi: 'Répondre', rispondiA: 'Répondre à', annulla: 'Annuler',
    accedi: 'Se connecter pour commenter', soloMembri: 'Pour commenter, vous devez être membre de Tuttoitalia.',
    login: 'Se connecter', registrati: "S'inscrire", haiAccount: 'Déjà un compte?', nonHai: 'Pas encore membre?',
    email: 'E-mail', password: 'Mot de passe', nome: 'Nom et prénom', esci: 'Se déconnecter',
    ciao: 'Bonjour', nessuno: 'Aucun commentaire pour le moment. Ouvrez la discussion.',
    inArrivo: 'Les commentaires des lecteurs arrivent bientôt. La parole, comme toujours, est à vous.',
    errCredenziali: 'E-mail ou mot de passe incorrect.', errGenerico: "Une erreur s'est produite, réessayez.",
    caricamento: 'Un instant…', redazione: 'Rédaction Tuttoitalia',
    invitoTitolo: 'La discussion est à vous', invitoTesto: "Qu'en pensez-vous? Partagez votre expérience et votre point de vue.",
    dimenticata: 'Mot de passe oublié?', recupera: 'Réinitialiser le mot de passe', inviaLink: 'Envoyer le lien', tornaAccesso: '← Retour à la connexion',
    resetInviato: "Si l'e-mail est enregistrée, nous vous avons envoyé un lien pour réinitialiser le mot de passe. Vérifiez votre boîte.",
  },
  en: {
    titolo: 'Comments', spunto: "The newsroom's prompt", scrivi: 'Write a comment…',
    invia: 'Post', rispondi: 'Reply', rispondiA: 'Reply to', annulla: 'Cancel',
    accedi: 'Sign in to comment', soloMembri: 'To comment you must be a Tuttoitalia member.',
    login: 'Sign in', registrati: 'Register', haiAccount: 'Already have an account?', nonHai: 'Not a member yet?',
    email: 'Email', password: 'Password', nome: 'Full name', esci: 'Sign out',
    ciao: 'Hi', nessuno: 'No comments yet. Be the first to start the discussion.',
    inArrivo: 'Reader comments open soon. The floor, as always, is yours first.',
    errCredenziali: 'Wrong email or password.', errGenerico: 'Something went wrong, please try again.',
    caricamento: 'One moment…', redazione: 'Tuttoitalia newsroom',
    invitoTitolo: 'The discussion is yours', invitoTesto: 'What do you think? Tell us your experience and your point of view.',
    dimenticata: 'Forgot your password?', recupera: 'Reset your password', inviaLink: 'Send the link', tornaAccesso: '← Back to sign in',
    resetInviato: "If the email is registered, we've sent you a link to reset your password. Check your inbox.",
  },
}

function iniziali(nome: string): string {
  return nome.split(/\s+/).map(p => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
}

export default function Commenti({ slug }: { slug: string }) {
  const pathname = usePathname()
  const lang = langFromPath(pathname || '/')
  const t = T[lang] || T.it

  const [stato, setStato] = useState<'loading' | 'off' | 'on'>('loading')
  const [spunto, setSpunto] = useState<string | null>(null)
  const [lista, setLista] = useState<Commento[]>([])
  const [membro, setMembro] = useState<Membro>(null)

  // sessione membro dal browser, sincronizzata con l'header (evento 'membro')
  useEffect(() => {
    const agg = () => setMembro(leggiMembro())
    agg()
    window.addEventListener('membro', agg)
    window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [])

  const carica = useCallback(() => {
    fetch(`${ADMIN}/api/pubblico/commenti?articolo=${encodeURIComponent(slug)}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(senzaTrattinoDeep) // niente trattino lungo sul sito
      .then((d: { spunto?: string | null; commenti?: Commento[] }) => {
        setSpunto(d.spunto || null)
        setLista(Array.isArray(d.commenti) ? d.commenti : [])
        setStato('on')
      })
      .catch(() => setStato('off'))
  }, [slug])

  useEffect(() => { carica() }, [carica])

  function esci() { salvaMembro(null); setMembro(null) }

  const radici = lista.filter(c => !c.parent_id)
  const figli = (id: string) => lista.filter(c => c.parent_id === id)

  return (
    <section className="bg-card">
      <div className="container-tt py-6">
        <div className="max-w-[760px] mx-auto">
          <div className="flex items-baseline justify-between border-b border-line pb-3 mb-4">
            <h2 className="font-cooper font-bold text-ink text-[21px] sm:text-[24px]">{t.titolo}</h2>
            {stato === 'on' && <span className="meta-text">{lista.length}</span>}
          </div>

          {/* Spunto della redazione (sempre attribuito, mai un finto lettore) */}
          <div className="rounded-xl border border-line bg-page p-4 mb-5">
            <div className="uppercase-cat !no-underline text-primary">{t.spunto}</div>
            <p className="font-sans text-[15px] leading-6 text-corpo mt-1.5">
              {spunto || t.invitoTesto}
            </p>
          </div>

          {stato === 'loading' && <p className="meta-text">{t.caricamento}</p>}

          {stato === 'off' && (
            <p className="font-sans text-[15px] leading-7 text-meta">{t.inArrivo}</p>
          )}

          {stato === 'on' && (
            <>
              {/* Composer o gate login */}
              {membro ? (
                <Composer slug={slug} membro={membro} t={t} onNuovo={carica} onEsci={esci} />
              ) : (
                <AuthGate t={t} lang={lang} onEntra={(m) => { setMembro(m); salvaMembro(m) }} />
              )}

              {/* Lista commenti */}
              <div className="mt-6 space-y-6">
                {radici.length === 0 && <p className="meta-text">{t.nessuno}</p>}
                {radici.map(c => (
                  <CommentoRiga key={c.id} c={c} figli={figli(c.id)} t={t} slug={slug} membro={membro} onCambia={carica} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

// ── Riga commento con risposte annidate e reazioni ──────────────────────────
export function CommentoRiga({ c, figli, t, slug, membro, onCambia, extra }:
  { c: Commento; figli: Commento[]; t: Record<string, string>; slug: string; membro: Membro; onCambia: () => void; extra?: Record<string, string> }) {
  const [rispondendo, setRispondendo] = useState(false)
  const [su, setSu] = useState(c.su)
  const [giu, setGiu] = useState(c.giu)
  const [votato, setVotato] = useState<'su' | 'giu' | null>(null)

  function reagisci(voto: 'su' | 'giu') {
    if (votato) return
    setVotato(voto); voto === 'su' ? setSu(su + 1) : setGiu(giu + 1)
    fetch(`${ADMIN}/api/pubblico/commenti?action=reazione&id=${encodeURIComponent(c.id)}&voto=${voto}`, { method: 'POST', keepalive: true }).catch(() => {})
  }

  return (
    <div className={c.parent_id ? 'pl-5 sm:pl-6 border-l-2 border-line' : ''}>
      <div className="flex items-start gap-3">
        <span className={`w-9 h-9 rounded-full flex items-center justify-center font-cooper font-bold text-[13px] flex-none
          ${c.redazione ? 'bg-primary text-white' : 'bg-line text-night'}`}>
          {c.redazione ? 'T' : iniziali(c.nome)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-cooper font-semibold text-[15px] text-ink">{c.redazione ? t.redazione : c.nome}</span>
            {c.data && <span className="meta-text">{c.data}</span>}
          </div>
          <p className="font-sans text-[15px] leading-7 text-corpo mt-1 break-words">{c.testo}</p>
          <div className="flex items-center gap-4 mt-2">
            <button type="button" onClick={() => reagisci('su')} disabled={!!votato}
              className={`flex items-center gap-1 text-[13px] ${votato === 'su' ? 'text-primary' : 'text-meta hover:text-ink'}`}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 10v11M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" /></svg>
              {su > 0 && su}
            </button>
            <button type="button" onClick={() => reagisci('giu')} disabled={!!votato}
              className={`flex items-center gap-1 text-[13px] ${votato === 'giu' ? 'text-ink' : 'text-meta hover:text-ink'}`}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 14V3M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" /></svg>
              {giu > 0 && giu}
            </button>
            {membro && !c.parent_id && (
              <button type="button" onClick={() => setRispondendo(v => !v)} className="text-[13px] text-meta hover:text-primary">{t.rispondi}</button>
            )}
          </div>

          {rispondendo && membro && (
            <div className="mt-3">
              <Composer slug={slug} membro={membro} t={t} parentId={c.id} compatto extra={extra}
                onNuovo={() => { setRispondendo(false); onCambia() }} />
            </div>
          )}

          {figli.length > 0 && (
            <div className="mt-4 space-y-4">
              {figli.map(f => (
                <CommentoRiga key={f.id} c={f} figli={[]} t={t} slug={slug} membro={membro} onCambia={onCambia} extra={extra} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Composer (nuovo commento o risposta) ────────────────────────────────────
export function Composer({ slug, membro, t, parentId, compatto, onNuovo, onEsci, extra }:
  { slug: string; membro: Membro; t: Record<string, string>; parentId?: string; compatto?: boolean; onNuovo: () => void; onEsci?: () => void
    extra?: Record<string, string> }) {
  const [testo, setTesto] = useState('')
  const [invio, setInvio] = useState(false)
  const [err, setErr] = useState('')

  async function invia() {
    if (!testo.trim() || invio) return
    setInvio(true); setErr('')
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/commenti`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${membro!.token}` },
        body: JSON.stringify({ ...extra, articolo: slug, testo: testo.trim(), parent_id: parentId || null }),
      })
      if (!r.ok) throw new Error()
      setTesto(''); onNuovo()
    } catch { setErr(t.errGenerico) } finally { setInvio(false) }
  }

  return (
    <div className={compatto ? '' : 'rounded-2xl border border-line bg-page p-4 sm:p-5'}>
      {!compatto && (
        <div className="flex items-center justify-between mb-3">
          <span className="font-sans text-[14px] text-ink">{t.ciao}, {membro!.nome}</span>
          {onEsci && <button type="button" onClick={onEsci} className="text-[13px] text-meta hover:text-primary">{t.esci}</button>}
        </div>
      )}
      <textarea
        value={testo} onChange={e => setTesto(e.target.value)} rows={compatto ? 2 : 3}
        placeholder={parentId ? t.rispondi + '…' : t.scrivi}
        className="w-full resize-y rounded-xl border border-line bg-card px-3 py-2 font-sans text-[15px] text-ink placeholder:text-meta focus:outline-none focus:border-primary"
      />
      {err && <p className="text-[13px] text-primary mt-1">{err}</p>}
      <div className="flex justify-end mt-2">
        <button type="button" onClick={invia} disabled={!testo.trim() || invio}
          className="rounded-full bg-primary text-white font-sans text-[14px] px-5 py-2 disabled:opacity-50 hover:bg-primary/90 transition-colors">
          {t.invia}
        </button>
      </div>
    </div>
  )
}

// ── Gate login/registrazione inline (resta sulla pagina) ────────────────────
export function AuthGate({ t, lang, onEntra }: { t: Record<string, string>; lang: string; onEntra: (m: { token: string; nome: string }) => void }) {
  const [aperto, setAperto] = useState(false)
  const [modo, setModo] = useState<'login' | 'registra' | 'reset'>('login')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [invio, setInvio] = useState(false)
  const [err, setErr] = useState('')
  const [resetOk, setResetOk] = useState(false)

  async function inviaReset() {
    if (invio || !email.trim()) return
    setInvio(true); setErr('')
    try {
      await fetch(`${ADMIN}/api/pubblico/auth`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset-request', email: email.trim(), lang }),
      })
      setResetOk(true)   // risposta sempre "ok" per non rivelare se l'email esiste
    } catch { setErr(t.errGenerico) } finally { setInvio(false) }
  }

  async function submit() {
    if (invio) return
    setInvio(true); setErr('')
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: modo === 'login' ? 'login' : 'register', email: email.trim(), password, nome: nome.trim() }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d?.token) { setErr(r.status === 401 ? t.errCredenziali : (d?.error || t.errGenerico)); return }
      onEntra({ token: d.token, nome: d.nome || nome.trim() || email.trim() })
    } catch { setErr(t.errGenerico) } finally { setInvio(false) }
  }

  if (!aperto) {
    return (
      <div className="rounded-xl border border-line bg-page px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-center sm:text-left">
        <p className="font-sans text-[14px] text-corpo">{t.soloMembri}</p>
        <button type="button" onClick={() => setAperto(true)}
          className="rounded-full bg-primary text-white font-sans text-[14px] px-5 py-2 hover:bg-primary/90 transition-colors shrink-0">
          {t.accedi}
        </button>
      </div>
    )
  }

  const campo = 'w-full rounded-xl border border-line bg-card px-3 py-2 font-sans text-[15px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'

  if (modo === 'reset') {
    return (
      <div className="rounded-2xl border border-line bg-page p-5 sm:p-6">
        {resetOk ? (
          <>
            <p className="font-sans text-[15px] leading-6 text-corpo">{t.resetInviato}</p>
            <button type="button" onClick={() => { setModo('login'); setResetOk(false); setErr('') }}
              className="mt-3 font-sans text-[13px] text-primary hover:underline">{t.tornaAccesso}</button>
          </>
        ) : (
          <>
            <div className="font-cooper font-semibold text-ink text-[16px] mb-3">{t.recupera}</div>
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder={t.email} type="email" className={campo} autoComplete="email" />
            {err && <p className="text-[13px] text-primary mt-2">{err}</p>}
            <button type="button" onClick={inviaReset} disabled={invio || !email.trim()}
              className="mt-4 w-full rounded-full bg-primary text-white font-sans text-[15px] py-2.5 disabled:opacity-50 hover:bg-primary/90 transition-colors">
              {t.inviaLink}
            </button>
            <button type="button" onClick={() => { setModo('login'); setErr('') }}
              className="mt-3 block font-sans text-[13px] text-meta hover:text-ink">{t.tornaAccesso}</button>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-line bg-page p-5 sm:p-6">
      <div className="flex gap-2 mb-4">
        {(['login', 'registra'] as const).map(m => (
          <button key={m} type="button" onClick={() => { setModo(m); setErr('') }}
            className={`font-sans text-[14px] px-4 py-1.5 rounded-full border transition-colors
              ${modo === m ? 'border-primary text-primary bg-primary/5' : 'border-line text-meta hover:text-ink'}`}>
            {m === 'login' ? t.login : t.registrati}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {modo === 'registra' && (
          <input value={nome} onChange={e => setNome(e.target.value)} placeholder={t.nome} className={campo} autoComplete="name" />
        )}
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder={t.email} type="email" className={campo} autoComplete="email" />
        <input value={password} onChange={e => setPassword(e.target.value)} placeholder={t.password} type="password" className={campo}
          autoComplete={modo === 'login' ? 'current-password' : 'new-password'} />
      </div>
      {err && <p className="text-[13px] text-primary mt-2">{err}</p>}
      <button type="button" onClick={submit} disabled={invio || !email.trim() || !password}
        className="mt-4 w-full rounded-full bg-primary text-white font-sans text-[15px] py-2.5 disabled:opacity-50 hover:bg-primary/90 transition-colors">
        {modo === 'login' ? t.login : t.registrati}
      </button>
      {modo === 'login' && (
        <button type="button" onClick={() => { setModo('reset'); setErr('') }}
          className="mt-3 block mx-auto font-sans text-[13px] text-meta hover:text-primary">{t.dimenticata}</button>
      )}
    </div>
  )
}
