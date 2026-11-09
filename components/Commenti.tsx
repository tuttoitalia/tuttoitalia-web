'use client'

import { useEffect, useState, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath } from '@/lib/i18n'
import { leggiMembro, salvaMembro } from '@/lib/membro'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'
import Avatar from './Avatar'
import { testoStato, type Stato } from '@/lib/presenza'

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
  // foto profilo e stato online dell'autore (lib/presenza.ts)
  foto?: string | null
  stato?: Stato
  visto_at?: string | null
}

type Membro = { token: string; nome: string } | null

export const T: Record<string, Record<string, string>> = {
  it: {
    lab: 'Commenti', parola: 'La parola ai lettori', serve: 'Serve l’account gratuito.', o: 'o',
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
    lab: 'Kommentare', parola: 'Das Wort den Lesern', serve: 'Dafür brauchst du das kostenlose Konto.', o: 'oder',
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
    lab: 'Commentaires', parola: 'La parole aux lecteurs', serve: 'Il faut le compte gratuit.', o: 'ou',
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
    lab: 'Comments', parola: 'Over to our readers', serve: 'You need the free account.', o: 'or',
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


// card: la versione «La parola ai lettori» accanto alla colonna del parere (proposta B, 20.10.2026):
// lo spunto della redazione passa alla colonna (evento 'spunto-articolo').
export default function Commenti({ slug, lang: langProp, card }: { slug: string; lang?: string; card?: boolean }) {
  const pathname = usePathname()
  // gli articoli stanno su /news/<slug> senza prefisso: la lingua arriva dalla pagina
  const lang = langProp || langFromPath(pathname || '/')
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
    // con l'accesso fatto il gestionale aggiunge lo stato online degli autori
    fetch(`${ADMIN}/api/pubblico/commenti?articolo=${encodeURIComponent(slug)}`, membro?.token ? { headers: { Authorization: `Bearer ${membro.token}` } } : undefined)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(senzaTrattinoDeep) // niente trattino lungo sul sito
      .then((d: { spunto?: string | null; commenti?: Commento[] }) => {
        setSpunto(d.spunto || null)
        window.dispatchEvent(new CustomEvent('spunto-articolo', { detail: d.spunto || null }))
        setLista(Array.isArray(d.commenti) ? d.commenti : [])
        setStato('on')
      })
      .catch(() => setStato('off'))
  }, [slug, membro?.token])

  useEffect(() => { carica() }, [carica])

  function esci() { salvaMembro(null); setMembro(null) }

  const radici = lista.filter(c => !c.parent_id)
  const figli = (id: string) => lista.filter(c => c.parent_id === id)

  if (card) {
    const apri = (modo: 'login' | 'registra') => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: { modo, motivo: { tipo: 'servizio', s: 'commento' } } }))
    return (
      <div className="rounded-[18px] border border-line bg-card px-5 sm:px-6 py-5">
        <p className="font-sans font-bold text-[11.5px] tracking-[.14em] uppercase text-[#c8102e] dark:text-primary">{t.lab}</p>
        <h2 className="font-sans font-extrabold text-ink text-[22px] tracking-[-.025em] mt-0.5 mb-3.5">
          {t.parola}{stato === 'on' && lista.length > 0 && <span className="ml-2 font-medium text-[15px] text-meta tracking-normal">{lista.length}</span>}
        </h2>
        {stato === 'loading' && <p className="meta-text">{t.caricamento}</p>}
        {stato === 'off' && <p className="font-sans text-[15px] leading-7 text-meta">{t.inArrivo}</p>}
        {stato === 'on' && (
          <>
            {membro ? (
              <Composer slug={slug} membro={membro} t={t} onNuovo={carica} onEsci={esci} />
            ) : (
              <div>
                <div className="flex items-center gap-2.5">
                  <span aria-hidden className="w-10 h-10 flex-none rounded-full border border-dashed border-[#cfc9bc] bg-[#f4f2ed] dark:bg-white/5 flex items-center justify-center font-sans font-bold text-[13px] text-meta">?</span>
                  <button type="button" onClick={() => apri('registra')} className="flex-1 min-w-0 h-11 rounded-full border border-line bg-[#f4f2ed] dark:bg-white/5 px-[18px] text-left font-sans text-[15px] text-meta hover:border-ink truncate">{t.scrivi}</button>
                  <button type="button" onClick={() => apri('registra')} className="hidden sm:inline-flex h-11 items-center rounded-full bg-ink text-[rgb(var(--bg))] px-5 font-sans font-bold text-[14px] hover:bg-black dark:hover:bg-white">{t.invia}</button>
                </div>
                <p className="font-sans text-[12.5px] text-meta mt-2 sm:ml-[50px]">
                  {t.serve} <button type="button" onClick={() => apri('registra')} className="underline underline-offset-2 text-ink">{t.registrati}</button> {t.o} <button type="button" onClick={() => apri('login')} className="underline underline-offset-2 text-ink">{t.login}</button>
                </p>
              </div>
            )}
            <div className={radici.length ? 'mt-2 divide-y divide-line' : 'mt-4'}>
              {radici.length === 0 && <p className="font-sans text-[14.5px] text-corpo">{t.nessuno}</p>}
              {radici.map(c => (
                <div key={c.id} className="py-4 first:pt-3"><CommentoRiga c={c} figli={figli(c.id)} t={t} slug={slug} membro={membro} onCambia={carica} /></div>
              ))}
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    // Compatto (19.10.2026): titolo e spunto della redazione in testa, niente fascia colorata
    // ne' riquadri doppi; stessa colonna (760px) di «La tua opinione conta».
    <section className="container-tt mt-6">
        <div className="max-w-[760px] mx-auto">
          <div className="flex items-baseline gap-2">
            <h2 className="font-cooper font-bold text-ink text-[18px] leading-6">{t.titolo}</h2>
            {stato === 'on' && lista.length > 0 && <span className="meta-text">({lista.length})</span>}
          </div>

          {/* Spunto della redazione (sempre attribuito, mai un finto lettore) */}
          <p className="font-sans text-[14px] leading-6 text-corpo mt-1 mb-3">
            <span className="font-semibold text-primary">{t.spunto}:</span> {spunto || t.invitoTesto}
          </p>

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
              <div className={radici.length ? 'mt-6 space-y-6' : 'mt-2'}>
                {radici.length === 0 && <p className="meta-text">{t.nessuno}</p>}
                {radici.map(c => (
                  <CommentoRiga key={c.id} c={c} figli={figli(c.id)} t={t} slug={slug} membro={membro} onCambia={carica} />
                ))}
              </div>
            </>
          )}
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
  const lang = langFromPath(usePathname() || '/')
  const statoTxt = c.redazione ? '' : testoStato(c.stato ? { stato: c.stato, visto_at: c.visto_at || null } : null, lang)

  function reagisci(voto: 'su' | 'giu') {
    if (votato) return
    setVotato(voto); voto === 'su' ? setSu(su + 1) : setGiu(giu + 1)
    fetch(`${ADMIN}/api/pubblico/commenti?action=reazione&id=${encodeURIComponent(c.id)}&voto=${voto}`, { method: 'POST', keepalive: true }).catch(() => {})
  }

  return (
    <div className={c.parent_id ? 'pl-5 sm:pl-6 border-l-2 border-line' : ''}>
      <div className="flex items-start gap-3">
        {c.redazione ? (
          <span className="w-9 h-9 rounded-full flex items-center justify-center font-cooper font-bold text-[13px] flex-none bg-primary text-white">T</span>
        ) : (
          <Avatar nome={c.nome} foto={c.foto} stato={c.stato || null} size={36} titolo={statoTxt || undefined} />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-cooper font-semibold text-[15px] text-ink">{c.redazione ? t.redazione : c.nome}</span>
            {statoTxt && <span className={`font-sans text-[12px] font-semibold ${c.stato === 'online' ? 'text-[#15803d]' : 'text-[#b45309]'}`}>{statoTxt}</span>}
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
    <div>
      <textarea
        value={testo} onChange={e => setTesto(e.target.value)} rows={2}
        placeholder={parentId ? t.rispondi + '…' : t.scrivi}
        className="w-full resize-y rounded-[12px] border border-line bg-[#f4f2ed] dark:bg-white/5 px-3.5 py-2.5 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-ink focus:bg-card"
      />
      {err && <p className="text-[13px] text-primary mt-1">{err}</p>}
      <div className="flex items-center justify-between gap-3 mt-2">
        {!compatto ? (
          <span className="font-sans text-[13px] text-meta min-w-0 truncate">
            {t.ciao}, {membro!.nome}
            {onEsci && <> · <button type="button" onClick={onEsci} className="underline hover:text-primary">{t.esci}</button></>}
          </span>
        ) : <span />}
        <button type="button" onClick={invia} disabled={!testo.trim() || invio}
          className="shrink-0 h-[40px] rounded-full bg-ink text-[rgb(var(--bg))] font-sans font-bold text-[14px] px-5 disabled:opacity-40 hover:bg-black dark:hover:bg-white transition-colors">
          {t.invia}
        </button>
      </div>
    </div>
  )
}

// ── Invito ad accedere: login e registrazione passano dal popup unico del sito
// (components/AccessoModale.tsx, aperto da AccountMenu con l'evento 'apri-accesso').
// Al login salvaMembro emette 'membro' e Commenti/DomandeEvento si aggiornano da soli.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function AuthGate({ t, lang, onEntra }: { t: Record<string, string>; lang: string; onEntra?: (m: { token: string; nome: string }) => void }) {
  const apri = (modo: 'login' | 'registra') => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: { modo, motivo: { tipo: 'servizio', s: 'commento' } } }))
  return (
    <div className="rounded-xl border border-line bg-page px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-center sm:text-left">
      <p className="font-sans text-[15px] text-corpo">{t.soloMembri}</p>
      <div className="flex justify-center gap-2 shrink-0">
        <button type="button" onClick={() => apri('registra')}
          className="rounded-full bg-primary text-white font-sans font-semibold text-[14px] px-5 py-2 hover:bg-primary/90 transition-colors">{t.registrati}</button>
        <button type="button" onClick={() => apri('login')}
          className="rounded-full border border-ink text-ink font-sans font-semibold text-[14px] px-5 py-2 hover:border-primary hover:text-primary transition-colors">{t.login}</button>
      </div>
    </div>
  )
}
