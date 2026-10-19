'use client'

import MieiEventi, { ETICHETTA_MIEI_EVENTI } from '@/components/account/MieiEventi'
import { useEffect, useState, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, HOME_HREF } from '@/lib/i18n'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { TC } from '@/lib/community-testi'
import { MieiAnnunci, Messaggi, Membership } from '@/components/community/AccountCommunity'
import { MieSegnalazioni } from '@/components/SegnalaEvento'
import { TESTI_ACCESSO } from '@/components/AccessoModale'
import { apriAccesso } from '@/lib/community'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
type Lang = 'it' | 'de' | 'fr' | 'en'
type Tab = 'profilo' | 'salvati' | 'eventi' | 'concorsi' | 'segnalazioni' | 'newsletter' | 'annunci' | 'messaggi' | 'membership'
const TABS: Tab[] = ['profilo', 'salvati', 'eventi', 'concorsi', 'segnalazioni', 'newsletter', 'annunci', 'messaggi', 'membership']

type Salvato = { slug: string; titolo: string | null; url: string | null; foto: string | null; lang: string | null; salvato_at: string }
type Partecipazione = { concorso: string; evento: string | null; esito: string; premio: string | null; data: string }
type Prefs = { newsletter: boolean; avvisi_politici: boolean; comune: string; lingua: string; cap?: string; cantone?: string }
type Profilo = { email: string; nome: string; dal: string; origine: string | null; contatori: { salvati: number; partecipazioni: number } }

const T: Record<Lang, Record<string, string>> = {
  it: {
    segnalazioni: 'Eventi segnalati', segnalaNuovo: 'Segnala un nuovo evento e vinci 2 biglietti',
    titolo: 'Il tuo account', accedi: 'Accedi per vedere la tua area riservata.', esci: 'Esci',
    profilo: 'Profilo', salvati: 'Articoli salvati', concorsi: 'Concorsi', newsletter: 'Newsletter e avvisi',
    nome: 'Nome e cognome', email: 'Email', membroDal: 'Membro dal', salva: 'Salva', salvato: 'Salvato',
    cambiaPw: 'Cambia password', pwAttuale: 'Password attuale', pwNuova: 'Nuova password (min 8 caratteri)',
    aggiornaPw: 'Aggiorna la password', pwOk: 'Password aggiornata.', profOk: 'Profilo aggiornato.', confEmailPw: 'Per cambiare email, conferma con la password attuale',
    elimina: 'Elimina account', eliminaConf: 'Per eliminare l\'account inserisci la tua password. L\'operazione è definitiva.',
    eliminaBtn: 'Elimina definitivamente', annulla: 'Annulla',
    nessunSalvato: 'Non hai ancora salvato nessun articolo. Usa il pulsante «Salva» in fondo agli articoli.',
    rimuovi: 'Rimuovi', apri: 'Leggi',
    nessunConcorso: 'Non risultano tue partecipazioni a concorsi. Quando parteciperai a un concorso del sito, lo troverai qui con l\'esito.',
    esitoIncorso: 'In corso', esitoVinto: 'Hai vinto!', esitoNonVinto: 'Non premiato', premio: 'Premio',
    nlDesc: 'Scegli cosa vuoi ricevere. Puoi cambiare idea quando vuoi.',
    nlGenerale: 'Newsletter di Tuttoitalia', nlGeneraleSub: 'Le notizie e gli eventi della settimana per gli italiani in Svizzera.',
    nlPolitica: 'Avvisi elezioni e votazioni', nlPoliticaSub: 'Ti avvisiamo quando si vota (comunali, regionali, referendum) per il tuo comune di origine.',
    comune: 'Comune di origine (facoltativo)', prefOk: 'Preferenze salvate.', errGen: 'Qualcosa non ha funzionato, riprova.',
  },
  de: {
    segnalazioni: 'Gemeldete Events', segnalaNuovo: 'Neues Event melden und 2 Tickets gewinnen',
    titolo: 'Dein Konto', accedi: 'Melde dich an, um deinen Bereich zu sehen.', esci: 'Abmelden',
    profilo: 'Profil', salvati: 'Gespeicherte Artikel', concorsi: 'Gewinnspiele', newsletter: 'Newsletter & Hinweise',
    nome: 'Vor- und Nachname', email: 'E-Mail', membroDal: 'Mitglied seit', salva: 'Speichern', salvato: 'Gespeichert',
    cambiaPw: 'Passwort ändern', pwAttuale: 'Aktuelles Passwort', pwNuova: 'Neues Passwort (min. 8 Zeichen)',
    aggiornaPw: 'Passwort aktualisieren', pwOk: 'Passwort aktualisiert.', profOk: 'Profil aktualisiert.', confEmailPw: 'Zum Ändern der E-Mail mit aktuellem Passwort bestätigen',
    elimina: 'Konto löschen', eliminaConf: 'Gib zum Löschen dein Passwort ein. Der Vorgang ist endgültig.',
    eliminaBtn: 'Endgültig löschen', annulla: 'Abbrechen',
    nessunSalvato: 'Du hast noch keine Artikel gespeichert. Nutze den «Speichern»-Button unter den Artikeln.',
    rimuovi: 'Entfernen', apri: 'Lesen',
    nessunConcorso: 'Keine Teilnahmen an Gewinnspielen gefunden. Sobald du an einem Gewinnspiel teilnimmst, erscheint es hier mit dem Ergebnis.',
    esitoIncorso: 'Läuft', esitoVinto: 'Gewonnen!', esitoNonVinto: 'Nicht gewonnen', premio: 'Preis',
    nlDesc: 'Wähle, was du erhalten möchtest. Jederzeit änderbar.',
    nlGenerale: 'Tuttoitalia-Newsletter', nlGeneraleSub: 'Nachrichten und Events der Woche für Italiener in der Schweiz.',
    nlPolitica: 'Wahl- und Abstimmungshinweise', nlPoliticaSub: 'Wir benachrichtigen dich bei Wahlen und Abstimmungen für deine Herkunftsgemeinde.',
    comune: 'Herkunftsgemeinde (optional)', prefOk: 'Einstellungen gespeichert.', errGen: 'Etwas ist schiefgelaufen, versuch es erneut.',
  },
  fr: {
    segnalazioni: 'Événements signalés', segnalaNuovo: 'Signaler un nouvel événement et gagner 2 billets',
    titolo: 'Votre compte', accedi: 'Connectez-vous pour voir votre espace.', esci: 'Se déconnecter',
    profilo: 'Profil', salvati: 'Articles enregistrés', concorsi: 'Concours', newsletter: 'Newsletter & alertes',
    nome: 'Nom et prénom', email: 'E-mail', membroDal: 'Membre depuis', salva: 'Enregistrer', salvato: 'Enregistré',
    cambiaPw: 'Changer le mot de passe', pwAttuale: 'Mot de passe actuel', pwNuova: 'Nouveau mot de passe (min. 8 caractères)',
    aggiornaPw: 'Mettre à jour', pwOk: 'Mot de passe mis à jour.', profOk: 'Profil mis à jour.', confEmailPw: 'Pour changer l\'e-mail, confirmez avec le mot de passe actuel',
    elimina: 'Supprimer le compte', eliminaConf: 'Pour supprimer le compte, entrez votre mot de passe. Action définitive.',
    eliminaBtn: 'Supprimer définitivement', annulla: 'Annuler',
    nessunSalvato: 'Vous n\'avez enregistré aucun article. Utilisez le bouton «Enregistrer» au bas des articles.',
    rimuovi: 'Retirer', apri: 'Lire',
    nessunConcorso: 'Aucune participation à des concours. Dès que vous participerez à un concours du site, il apparaîtra ici avec le résultat.',
    esitoIncorso: 'En cours', esitoVinto: 'Gagné !', esitoNonVinto: 'Non gagné', premio: 'Prix',
    nlDesc: 'Choisissez ce que vous voulez recevoir. Modifiable à tout moment.',
    nlGenerale: 'Newsletter Tuttoitalia', nlGeneraleSub: 'Les actualités et événements de la semaine pour les Italiens en Suisse.',
    nlPolitica: 'Alertes élections et votations', nlPoliticaSub: 'Nous vous avertissons lors des votes pour votre commune d\'origine.',
    comune: 'Commune d\'origine (facultatif)', prefOk: 'Préférences enregistrées.', errGen: 'Une erreur s\'est produite, réessayez.',
  },
  en: {
    segnalazioni: 'Reported events', segnalaNuovo: 'Report a new event and win 2 tickets',
    titolo: 'Your account', accedi: 'Sign in to see your area.', esci: 'Sign out',
    profilo: 'Profile', salvati: 'Saved articles', concorsi: 'Contests', newsletter: 'Newsletter & alerts',
    nome: 'Full name', email: 'Email', membroDal: 'Member since', salva: 'Save', salvato: 'Saved',
    cambiaPw: 'Change password', pwAttuale: 'Current password', pwNuova: 'New password (min 8 characters)',
    aggiornaPw: 'Update password', pwOk: 'Password updated.', profOk: 'Profile updated.', confEmailPw: 'To change your email, confirm with your current password',
    elimina: 'Delete account', eliminaConf: 'To delete your account enter your password. This is permanent.',
    eliminaBtn: 'Delete permanently', annulla: 'Cancel',
    nessunSalvato: 'You haven\'t saved any articles yet. Use the «Save» button at the bottom of articles.',
    rimuovi: 'Remove', apri: 'Read',
    nessunConcorso: 'No contest entries found. Once you enter a contest on the site, it will show here with the result.',
    esitoIncorso: 'Ongoing', esitoVinto: 'You won!', esitoNonVinto: 'Not selected', premio: 'Prize',
    nlDesc: 'Choose what you want to receive. Change your mind anytime.',
    nlGenerale: 'Tuttoitalia newsletter', nlGeneraleSub: 'The week\'s news and events for Italians in Switzerland.',
    nlPolitica: 'Election and vote alerts', nlPoliticaSub: 'We notify you when there are votes for your town of origin.',
    comune: 'Town of origin (optional)', prefOk: 'Preferences saved.', errGen: 'Something went wrong, please try again.',
  },
}

export default function AccountPanel() {
  const pathname = usePathname() || '/'
  const lang = langFromPath(pathname) as Lang
  const t = T[lang] || T.it

  const [membro, setMembro] = useState<Membro>(null)
  const [pronto, setPronto] = useState(false)
  const [tab, setTab] = useState<Tab>('profilo')

  // ?tab=messaggi (link dalle email di avviso e dalle pagine community)
  useEffect(() => {
    try { const q = new URLSearchParams(window.location.search).get('tab') as Tab | null; if (q && TABS.includes(q)) setTab(q) } catch { /* */ }
  }, [])

  useEffect(() => {
    const agg = () => { setMembro(leggiMembro()); setPronto(true) }
    agg()
    window.addEventListener('membro', agg)
    window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [])

  const auth = useCallback(async (path: string, init?: RequestInit) => {
    const m = leggiMembro()
    if (!m) throw new Error('no-auth')
    const r = await fetch(`${ADMIN}/api/pubblico/${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${m.token}`, ...(init?.headers || {}) },
    })
    if (r.status === 401) { salvaMembro(null); throw new Error('scaduto') }
    return r
  }, [])

  if (!pronto) return <div className="max-w-[900px] mx-auto px-4 py-16 text-meta">…</div>

  if (!membro) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-16">
        <h1 className="font-cooper font-bold text-ink text-[26px] mb-3">{t.titolo}</h1>
        <p className="text-corpo">{t.accedi}</p>
        {/* login e registrazione: popup unico del sito (components/AccessoModale.tsx) */}
        <div className="flex flex-wrap gap-3 mt-5">
          <button type="button" onClick={() => apriAccesso('login')} className="rounded-full bg-primary text-white font-sans font-semibold text-[15px] px-6 py-2.5 hover:bg-primary/90 transition-colors">{TESTI_ACCESSO[lang].tabAccedi}</button>
          <button type="button" onClick={() => apriAccesso('registra')} className="rounded-full border border-ink text-ink font-sans font-semibold text-[15px] px-6 py-2.5 hover:border-primary hover:text-primary transition-colors">{TESTI_ACCESSO[lang].tabRegistrati}</button>
        </div>
      </div>
    )
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'profilo', label: t.profilo }, { id: 'salvati', label: t.salvati }, { id: 'eventi', label: ETICHETTA_MIEI_EVENTI[lang] || ETICHETTA_MIEI_EVENTI.it },
    { id: 'concorsi', label: t.concorsi }, { id: 'segnalazioni', label: t.segnalazioni }, { id: 'newsletter', label: t.newsletter },
    { id: 'annunci', label: TC[lang].acc.annunci }, { id: 'messaggi', label: TC[lang].acc.messaggi },
    { id: 'membership', label: TC[lang].acc.membership },
  ]

  return (
    <div className="max-w-[980px] mx-auto px-4 py-10">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="font-cooper font-bold text-ink text-[26px] sm:text-[32px]">{t.titolo}</h1>
        <button type="button" onClick={() => salvaMembro(null)}
          className="rounded-full border border-line px-4 py-1.5 font-cooper font-semibold text-[13px] text-ink hover:border-primary hover:text-primary transition-colors">{t.esci}</button>
      </div>

      <div className="flex flex-wrap gap-2 mb-8 border-b border-line pb-3">
        {tabs.map(x => (
          <button key={x.id} type="button" onClick={() => setTab(x.id)}
            className={`font-cooper font-semibold text-[14px] px-4 py-2 rounded-full border transition-colors ${tab === x.id ? 'border-primary text-primary bg-primary/5' : 'border-line text-meta hover:text-ink'}`}>
            {x.label}
          </button>
        ))}
      </div>

      {tab === 'profilo' && <Profilo t={t} auth={auth} />}
      {tab === 'salvati' && <Salvati t={t} lang={lang} auth={auth} />}
      {tab === 'eventi' && <MieiEventi lang={lang} auth={auth} />}
      {tab === 'concorsi' && <Concorsi t={t} auth={auth} />}
      {tab === 'segnalazioni' && (
        <div>
          <a href={lang === 'it' ? '/segnala-evento' : `/${lang}/segnala-evento`} className="inline-block mb-5 rounded-full bg-primary text-white font-cooper font-semibold text-[14px] px-4 py-2">{t.segnalaNuovo}</a>
          <MieSegnalazioni lang={lang} />
        </div>
      )}
      {tab === 'newsletter' && <Newsletter t={t} lang={lang} auth={auth} />}
      {tab === 'annunci' && <MieiAnnunci lang={lang} />}
      {tab === 'messaggi' && <Messaggi lang={lang} />}
      {tab === 'membership' && <Membership lang={lang} />}
    </div>
  )
}

type Tt = Record<string, string>
type Auth = (path: string, init?: RequestInit) => Promise<Response>
const box = 'rounded-2xl border border-line bg-card p-5 sm:p-6'
const campo = 'w-full rounded-xl border border-line bg-card px-3 py-2 font-sans text-[15px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
// Residenza in Svizzera per l'edizione regionale (vedere prima le notizie della propria zona).
const CANTONI_CH = ['AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE', 'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH']
const RESID: Record<string, { titolo: string; sub: string; cap: string; cantone: string }> = {
  it: { titolo: 'Dove abiti in Svizzera', sub: 'Per vedere prima le notizie della tua regione.', cap: 'CAP', cantone: 'Cantone' },
  de: { titolo: 'Wo du in der Schweiz wohnst', sub: 'Um zuerst die News aus deiner Region zu sehen.', cap: 'PLZ', cantone: 'Kanton' },
  fr: { titolo: 'Où tu habites en Suisse', sub: 'Pour voir d’abord les actus de ta région.', cap: 'NPA', cantone: 'Canton' },
  en: { titolo: 'Where you live in Switzerland', sub: 'To see your region’s news first.', cap: 'Postcode', cantone: 'Canton' },
}
const btn = 'rounded-full bg-primary text-white font-sans text-[14px] px-5 py-2.5 disabled:opacity-50 hover:bg-primary/90 transition-colors'

function Msg({ ok, err }: { ok?: string; err?: string }) {
  if (!ok && !err) return null
  return <p className={`text-[13px] mt-2 ${err ? 'text-primary' : 'text-green-600'}`}>{err || ok}</p>
}

function Profilo({ t, auth }: { t: Tt; auth: Auth }) {
  const [p, setP] = useState<Profilo | null>(null)
  const [nome, setNome] = useState(''); const [email, setEmail] = useState('')
  const [pwEmail, setPwEmail] = useState('')
  const [vecchia, setVecchia] = useState(''); const [nuova, setNuova] = useState('')
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({})
  const [pwMsg, setPwMsg] = useState<{ ok?: string; err?: string }>({})
  const [delOpen, setDelOpen] = useState(false); const [delPw, setDelPw] = useState(''); const [delErr, setDelErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    auth('account').then(r => r.json()).then((d: Profilo) => { setP(d); setNome(d.nome || ''); setEmail(d.email || '') }).catch(() => {})
  }, [auth])

  async function salvaProfilo() {
    setBusy(true); setMsg({})
    try {
      const r = await auth('account', { method: 'PATCH', body: JSON.stringify({ action: 'profilo', nome, email, vecchia: pwEmail }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { setMsg({ err: d?.error || t.errGen }); return }
      if (d.token) salvaMembro({ token: d.token, nome: d.nome })
      setPwEmail(''); setMsg({ ok: t.profOk })
    } catch { setMsg({ err: t.errGen }) } finally { setBusy(false) }
  }
  async function cambiaPassword() {
    setBusy(true); setPwMsg({})
    try {
      const r = await auth('account', { method: 'PATCH', body: JSON.stringify({ action: 'password', vecchia, nuova }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { setPwMsg({ err: d?.error || t.errGen }); return }
      setPwMsg({ ok: t.pwOk }); setVecchia(''); setNuova('')
    } catch { setPwMsg({ err: t.errGen }) } finally { setBusy(false) }
  }
  async function elimina() {
    setBusy(true); setDelErr('')
    try {
      const r = await auth('account', { method: 'DELETE', body: JSON.stringify({ password: delPw }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { setDelErr(d?.error || t.errGen); return }
      salvaMembro(null)
    } catch { setDelErr(t.errGen) } finally { setBusy(false) }
  }

  const dal = p?.dal ? new Date(p.dal).toLocaleDateString() : ''

  return (
    <div className="space-y-5">
      <div className={box}>
        <div className="space-y-3">
          <label className="block"><span className="meta-text block mb-1">{t.nome}</span>
            <input value={nome} onChange={e => setNome(e.target.value)} className={campo} autoComplete="name" /></label>
          <label className="block"><span className="meta-text block mb-1">{t.email}</span>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" className={campo} autoComplete="email" /></label>
          {p && email.trim().toLowerCase() !== (p.email || '').toLowerCase() && (
            <label className="block"><span className="meta-text block mb-1">{t.confEmailPw}</span>
              <input value={pwEmail} onChange={e => setPwEmail(e.target.value)} type="password" className={campo} autoComplete="current-password" /></label>
          )}
          {dal && <p className="text-[13px] text-meta">{t.membroDal} {dal}</p>}
        </div>
        <button type="button" onClick={salvaProfilo} disabled={busy} className={`${btn} mt-4`}>{t.salva}</button>
        <Msg {...msg} />
      </div>

      <div className={box}>
        <div className="font-cooper font-semibold text-ink text-[16px] mb-3">{t.cambiaPw}</div>
        <div className="space-y-3">
          <input value={vecchia} onChange={e => setVecchia(e.target.value)} type="password" placeholder={t.pwAttuale} className={campo} autoComplete="current-password" />
          <input value={nuova} onChange={e => setNuova(e.target.value)} type="password" placeholder={t.pwNuova} className={campo} autoComplete="new-password" />
        </div>
        <button type="button" onClick={cambiaPassword} disabled={busy || !vecchia || nuova.length < 8} className={`${btn} mt-4`}>{t.aggiornaPw}</button>
        <Msg {...pwMsg} />
      </div>

      <div className={`${box} border-primary/30`}>
        {!delOpen ? (
          <button type="button" onClick={() => setDelOpen(true)} className="font-sans text-[14px] text-primary hover:underline">{t.elimina}</button>
        ) : (
          <>
            <p className="text-[14px] text-corpo mb-3">{t.eliminaConf}</p>
            <input value={delPw} onChange={e => setDelPw(e.target.value)} type="password" placeholder={t.pwAttuale} className={campo} autoComplete="current-password" />
            {delErr && <p className="text-[13px] text-primary mt-2">{delErr}</p>}
            <div className="flex gap-2 mt-4">
              <button type="button" onClick={elimina} disabled={busy || !delPw}
                className="rounded-full bg-primary text-white font-sans text-[14px] px-5 py-2.5 disabled:opacity-50">{t.eliminaBtn}</button>
              <button type="button" onClick={() => { setDelOpen(false); setDelPw(''); setDelErr('') }}
                className="rounded-full border border-line text-ink font-sans text-[14px] px-5 py-2.5">{t.annulla}</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Salvati({ t, lang, auth }: { t: Tt; lang: Lang; auth: Auth }) {
  const [lista, setLista] = useState<Salvato[] | null>(null)
  useEffect(() => { auth('salvati').then(r => r.json()).then(d => setLista(d.salvati || [])).catch(() => setLista([])) }, [auth])
  async function rimuovi(slug: string) {
    setLista(l => (l || []).filter(x => x.slug !== slug))
    try { await auth(`salvati?slug=${encodeURIComponent(slug)}`, { method: 'DELETE' }) } catch { /* ignore */ }
  }
  if (!lista) return <div className="text-meta">…</div>
  if (!lista.length) return <div className={box}><p className="text-corpo">{t.nessunSalvato}</p></div>
  return (
    <div className="space-y-3">
      {lista.map(s => {
        const href = s.url || `${HOME_HREF[lang] === '/' ? '' : HOME_HREF[lang].replace(/\/$/, '')}/news/${s.slug}`
        return (
          <div key={s.slug} className={`${box} flex items-center gap-4`}>
            {s.foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.foto} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />}
            <div className="min-w-0 flex-1">
              <a href={href} className="font-cooper font-semibold text-ink text-[16px] leading-snug hover:text-primary line-clamp-2">{s.titolo || s.slug}</a>
              <div className="mt-1 flex gap-3 text-[13px]">
                <a href={href} className="text-primary hover:underline">{t.apri}</a>
                <button type="button" onClick={() => rimuovi(s.slug)} className="text-meta hover:text-primary">{t.rimuovi}</button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Concorsi({ t, auth }: { t: Tt; auth: Auth }) {
  const [lista, setLista] = useState<Partecipazione[] | null>(null)
  useEffect(() => { auth('partecipazioni').then(r => r.json()).then(d => setLista(d.partecipazioni || [])).catch(() => setLista([])) }, [auth])
  if (!lista) return <div className="text-meta">…</div>
  if (!lista.length) return <div className={box}><p className="text-corpo">{t.nessunConcorso}</p></div>
  const esito = (e: string) => e === 'vinto' ? t.esitoVinto : e === 'non-vinto' ? t.esitoNonVinto : t.esitoIncorso
  return (
    <div className="space-y-3">
      {lista.map((p, i) => (
        <div key={i} className={box}>
          <div className="font-cooper font-semibold text-ink text-[16px]">{p.concorso}</div>
          {p.evento && <div className="text-[13px] text-meta mt-0.5">{p.evento}</div>}
          <div className="mt-2 flex items-center gap-2">
            <span className={`text-[12px] font-cooper font-semibold px-2.5 py-1 rounded-full ${p.esito === 'vinto' ? 'bg-green-100 text-green-700' : p.esito === 'non-vinto' ? 'bg-gray-100 text-meta' : 'bg-primary/10 text-primary'}`}>{esito(p.esito)}</span>
            {p.premio && <span className="text-[13px] text-corpo">{t.premio}: {p.premio}</span>}
          </div>
        </div>
      ))}
    </div>
  )
}

function Newsletter({ t, lang, auth }: { t: Tt; lang: Lang; auth: Auth }) {
  const [p, setP] = useState<Prefs | null>(null)
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({})
  const [busy, setBusy] = useState(false)
  useEffect(() => { auth('preferenze').then(r => r.json()).then((d: Prefs) => setP({ ...d })).catch(() => setP({ newsletter: false, avvisi_politici: false, comune: '', lingua: lang })) }, [auth, lang])
  async function salva() {
    if (!p) return
    setBusy(true); setMsg({})
    try {
      const r = await auth('preferenze', { method: 'PATCH', body: JSON.stringify({ ...p, lingua: lang }) })
      if (!r.ok) { const d = await r.json().catch(() => ({})); setMsg({ err: d?.error || t.errGen }); return }
      setMsg({ ok: t.prefOk })
    } catch { setMsg({ err: t.errGen }) } finally { setBusy(false) }
  }
  if (!p) return <div className="text-meta">…</div>
  const Toggle = ({ on, onClick }: { on: boolean; onClick: () => void }) => (
    <button type="button" role="switch" aria-checked={on} onClick={onClick}
      className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${on ? 'bg-primary' : 'bg-gray-300'}`}>
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
    </button>
  )
  return (
    <div className={box}>
      <p className="text-[14px] text-corpo mb-4">{t.nlDesc}</p>
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div><div className="font-cooper font-semibold text-ink text-[15px]">{t.nlGenerale}</div><div className="text-[13px] text-meta mt-0.5">{t.nlGeneraleSub}</div></div>
          <Toggle on={p.newsletter} onClick={() => setP({ ...p, newsletter: !p.newsletter })} />
        </div>
        <div className="flex items-start justify-between gap-4 border-t border-line pt-4">
          <div><div className="font-cooper font-semibold text-ink text-[15px]">{t.nlPolitica}</div><div className="text-[13px] text-meta mt-0.5">{t.nlPoliticaSub}</div></div>
          <Toggle on={p.avvisi_politici} onClick={() => setP({ ...p, avvisi_politici: !p.avvisi_politici })} />
        </div>
        {p.avvisi_politici && (
          <label className="block"><span className="meta-text block mb-1">{t.comune}</span>
            <input value={p.comune} onChange={e => setP({ ...p, comune: e.target.value })} className={campo} /></label>
        )}
      </div>
      <div className="border-t border-line pt-4 mt-4">
        <div className="font-cooper font-semibold text-ink text-[15px]">{(RESID[lang] || RESID.it).titolo}</div>
        <div className="text-[13px] text-meta mt-0.5 mb-2">{(RESID[lang] || RESID.it).sub}</div>
        <div className="flex gap-3">
          <label className="block w-28"><span className="meta-text block mb-1">{(RESID[lang] || RESID.it).cap}</span>
            <input value={p.cap || ''} inputMode="numeric" maxLength={4}
              onChange={e => setP({ ...p, cap: e.target.value.replace(/\D/g, '').slice(0, 4) })} className={campo} /></label>
          <label className="block flex-1"><span className="meta-text block mb-1">{(RESID[lang] || RESID.it).cantone}</span>
            <select value={p.cantone || ''} onChange={e => setP({ ...p, cantone: e.target.value })} className={campo}>
              <option value="">-</option>
              {CANTONI_CH.map(c => <option key={c} value={c}>{c}</option>)}
            </select></label>
        </div>
      </div>
      <button type="button" onClick={salva} disabled={busy} className={`${btn} mt-5`}>{t.salva}</button>
      <Msg {...msg} />
    </div>
  )
}
