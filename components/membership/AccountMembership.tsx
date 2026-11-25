'use client'

import { useEffect, useState } from 'react'
import { HOME_HREF, type Lang } from '@/lib/i18n'
import { api } from '@/lib/community'
import { segnaPagante } from '@/lib/pagante'
import Tessera from './Tessera'
import { PREZZI, REGALO_CHF, chf, TM } from './testi'
import { paga } from './checkout'
import RecensioneGoogle from '@/components/RecensioneGoogle'

// Scheda Membership dell'account: tessera, rinnovo, familiari del piano Famiglia, regali
// comprati e codice regalo da attivare (API /api/pubblico/community/membership).
type Stato = {
  attivo: boolean; tipo: 'membro' | 'famiglia' | 'sostenitore' | 'regalo' | 'famigliare' | null; periodo: 'mese' | 'anno' | null
  rinnovo: string | null; disdetto: boolean; gestibile: boolean; disponibile: boolean; primoMese: boolean; paypal?: boolean
  nome: string; numero: string; dal: string | null
  famiglia: { email: string; stato: 'attivo' | 'invitato' }[] | null; posti: number
  regali: { codice: string; riscattato: boolean }[]; regaloAppena: string | null
}

const T: Record<Lang, {
  attivata: string; gratis: string; gratisSub: string; diventa: (primo: boolean) => string; piani: string
  tipo: Record<string, string>; rinnova: (d: string) => string; finoAl: (d: string) => string; famigliare: string
  gestisci: string; famigliaH: string; famigliaSub: (n: number) => string; email: string; salva: string; salvato: string
  attivo: string; invitato: string; regaliH: string; regaliSub: string; regala: string; usato: string; daUsare: string; copia: string; copiato: string
  codiceH: string; codiceSub: string; codicePh: string; attiva: string; codiceOk: (d: string) => string; regaloAppena: string
  nonDisponibile: string; errore: string; attendi: string
}> = {
  it: {
    attivata: 'Benvenuto tra i membri! La tua membership è attiva.', gratis: 'Piano gratuito', gratisSub: 'Con la membership: niente pubblicità sul sito, il piano alimentare completo e la tessera Membro.',
    diventa: p => p ? 'Diventa Membro: primo mese a CHF 1' : `Diventa Membro: CHF ${chf(PREZZI.membro.mese)} al mese`, piani: 'Confronta tutti i piani',
    tipo: { membro: 'Membro', famiglia: 'Famiglia', sostenitore: 'Sostenitore', regalo: 'Membro (regalo)', famigliare: 'Membro del piano Famiglia' },
    rinnova: d => `Si rinnova il ${d}`, finoAl: d => `Attiva fino al ${d}`, famigliare: 'La membership è inclusa nel piano Famiglia di un tuo familiare.',
    gestisci: "Gestisci l'abbonamento", famigliaH: 'La tua famiglia', famigliaSub: n => `Inserisci l'email di fino a ${n} familiari. Chi non ha ancora un account riceve la membership appena si registra con quell'email.`,
    email: 'Email del familiare', salva: 'Salva', salvato: 'Salvato.', attivo: 'Attivo', invitato: 'In attesa di registrazione',
    regaliH: 'Regala la membership', regaliSub: `Un anno di Membro a CHF ${REGALO_CHF}. Ricevi un codice da inoltrare.`, regala: 'Compra un regalo', usato: 'Già usato', daUsare: 'Da usare', copia: 'Copia', copiato: 'Copiato',
    codiceH: 'Hai un codice regalo?', codiceSub: 'Inseriscilo qui: un anno di Membro, senza rinnovo automatico.', codicePh: 'TI-XXXX-XXXX', attiva: 'Attiva',
    codiceOk: d => `Fatto! Sei Membro fino al ${d}.`, regaloAppena: 'Grazie! Ecco il codice da regalare:',
    nonDisponibile: 'La membership sarà disponibile a breve.', errore: 'Qualcosa non ha funzionato, riprova.', attendi: 'Un momento…',
  },
  de: {
    attivata: 'Willkommen bei den Mitgliedern! Deine Mitgliedschaft ist aktiv.', gratis: 'Kostenloser Plan', gratisSub: 'Mit der Mitgliedschaft: keine Werbung auf der Website, der vollständige Ernährungsplan und die Mitgliederkarte.',
    diventa: p => p ? 'Mitglied werden: erster Monat für CHF 1' : `Mitglied werden: CHF ${chf(PREZZI.membro.mese)} pro Monat`, piani: 'Alle Pläne vergleichen',
    tipo: { membro: 'Mitglied', famiglia: 'Familie', sostenitore: 'Unterstützer', regalo: 'Mitglied (Geschenk)', famigliare: 'Mitglied im Familienplan' },
    rinnova: d => `Verlängert sich am ${d}`, finoAl: d => `Aktiv bis ${d}`, famigliare: 'Die Mitgliedschaft ist im Familienplan eines Familienmitglieds enthalten.',
    gestisci: 'Abo verwalten', famigliaH: 'Deine Familie', famigliaSub: n => `Gib die E-Mail von bis zu ${n} Familienmitgliedern ein. Wer noch kein Konto hat, wird Mitglied, sobald er sich mit dieser E-Mail registriert.`,
    email: 'E-Mail des Familienmitglieds', salva: 'Speichern', salvato: 'Gespeichert.', attivo: 'Aktiv', invitato: 'Wartet auf Registrierung',
    regaliH: 'Mitgliedschaft verschenken', regaliSub: `Ein Jahr Mitglied für CHF ${REGALO_CHF}. Du erhältst einen Code zum Weiterleiten.`, regala: 'Geschenk kaufen', usato: 'Bereits verwendet', daUsare: 'Noch offen', copia: 'Kopieren', copiato: 'Kopiert',
    codiceH: 'Hast du einen Geschenkcode?', codiceSub: 'Gib ihn hier ein: ein Jahr Mitglied, ohne automatische Verlängerung.', codicePh: 'TI-XXXX-XXXX', attiva: 'Aktivieren',
    codiceOk: d => `Fertig! Du bist Mitglied bis ${d}.`, regaloAppena: 'Danke! Hier ist der Code zum Verschenken:',
    nonDisponibile: 'Die Mitgliedschaft ist bald verfügbar.', errore: 'Etwas ist schiefgelaufen, versuch es erneut.', attendi: 'Einen Moment…',
  },
  fr: {
    attivata: 'Bienvenue parmi les membres! Votre adhésion est active.', gratis: 'Offre gratuite', gratisSub: "Avec l'adhésion: aucune publicité sur le site, le plan alimentaire complet et la carte de Membre.",
    diventa: p => p ? 'Devenir Membre: premier mois à CHF 1' : `Devenir Membre: CHF ${chf(PREZZI.membro.mese)} par mois`, piani: 'Comparer toutes les offres',
    tipo: { membro: 'Membre', famiglia: 'Famille', sostenitore: 'Soutien', regalo: 'Membre (cadeau)', famigliare: "Membre de l'offre Famille" },
    rinnova: d => `Renouvellement le ${d}`, finoAl: d => `Active jusqu'au ${d}`, famigliare: "L'adhésion est incluse dans l'offre Famille d'un de vos proches.",
    gestisci: "Gérer l'abonnement", famigliaH: 'Votre famille', famigliaSub: n => `Saisissez l'e-mail de ${n} proches au maximum. Ceux qui n'ont pas encore de compte reçoivent l'adhésion dès qu'ils s'inscrivent avec cet e-mail.`,
    email: 'E-mail du proche', salva: 'Enregistrer', salvato: 'Enregistré.', attivo: 'Actif', invitato: "En attente d'inscription",
    regaliH: "Offrir l'adhésion", regaliSub: `Une année de Membre pour CHF ${REGALO_CHF}. Vous recevez un code à transférer.`, regala: 'Acheter un cadeau', usato: 'Déjà utilisé', daUsare: 'À utiliser', copia: 'Copier', copiato: 'Copié',
    codiceH: 'Vous avez un code cadeau?', codiceSub: 'Saisissez-le ici: une année de Membre, sans renouvellement automatique.', codicePh: 'TI-XXXX-XXXX', attiva: 'Activer',
    codiceOk: d => `C'est fait! Vous êtes Membre jusqu'au ${d}.`, regaloAppena: 'Merci! Voici le code à offrir:',
    nonDisponibile: "L'adhésion sera bientôt disponible.", errore: "Une erreur s'est produite, réessayez.", attendi: 'Un instant…',
  },
  en: {
    attivata: 'Welcome to the members! Your membership is active.', gratis: 'Free plan', gratisSub: 'With the membership: no ads on the site, the full meal plan and the membership card.',
    diventa: p => p ? 'Become a Member: first month for CHF 1' : `Become a Member: CHF ${chf(PREZZI.membro.mese)} per month`, piani: 'Compare all plans',
    tipo: { membro: 'Member', famiglia: 'Family', sostenitore: 'Supporter', regalo: 'Member (gift)', famigliare: 'Member of a Family plan' },
    rinnova: d => `Renews on ${d}`, finoAl: d => `Active until ${d}`, famigliare: "Your membership is included in a family member's Family plan.",
    gestisci: 'Manage subscription', famigliaH: 'Your family', famigliaSub: n => `Enter the email of up to ${n} family members. Anyone without an account gets the membership as soon as they register with that email.`,
    email: "Family member's email", salva: 'Save', salvato: 'Saved.', attivo: 'Active', invitato: 'Waiting for registration',
    regaliH: 'Give the membership', regaliSub: `One year as a Member for CHF ${REGALO_CHF}. You get a code to forward.`, regala: 'Buy a gift', usato: 'Already used', daUsare: 'Not used yet', copia: 'Copy', copiato: 'Copied',
    codiceH: 'Do you have a gift code?', codiceSub: 'Enter it here: one year as a Member, no automatic renewal.', codicePh: 'TI-XXXX-XXXX', attiva: 'Activate',
    codiceOk: d => `Done! You are a Member until ${d}.`, regaloAppena: 'Thank you! Here is the code to give:',
    nonDisponibile: 'The membership will be available soon.', errore: 'Something went wrong, please try again.', attendi: 'One moment…',
  },
}

const box = 'rounded-2xl border border-line bg-card p-5 sm:p-6'
const btnPieno = 'inline-flex items-center justify-center rounded-full bg-[rgb(var(--ev-verde-btn))] hover:bg-[rgb(var(--ev-verde-btn-hover))] text-white font-cooper font-semibold text-[15px] px-6 py-3 transition-colors disabled:opacity-60'
const btnVuoto = 'inline-flex items-center justify-center rounded-full border-[1.5px] border-ink text-ink font-cooper font-semibold text-[14px] px-5 py-2.5 hover:border-[rgb(var(--ev-verde))] hover:text-[rgb(var(--ev-verde))] transition-colors disabled:opacity-60'
const campo = 'w-full rounded-xl border border-line bg-page px-4 py-3 text-[16px] text-ink focus:outline-none focus:border-[rgb(var(--ev-verde))]'

export default function AccountMembership({ lang }: { lang: Lang }) {
  const t = T[lang] || T.it
  const [s, setS] = useState<Stato | null>(null)
  const [appena, setAppena] = useState(false)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [emails, setEmails] = useState<string[]>([])
  const [famOk, setFamOk] = useState(false)
  const [codice, setCodice] = useState('')
  const [codiceOk, setCodiceOk] = useState('')
  const [copiato, setCopiato] = useState('')
  const data = (d: string | null) => d ? new Date(d).toLocaleDateString(lang === 'en' ? 'en-GB' : `${lang}-CH`, { day: 'numeric', month: 'long', year: 'numeric' }) : ''

  async function carica(sid?: string | null, pp?: string) {
    const r = await api(`membership${sid ? `?session_id=${encodeURIComponent(sid)}` : pp ? `?${pp}` : ''}`).catch(() => null)
    if (!r?.ok) { setS(null); setErr(t.errore); return }
    const d = r.dati as Stato
    setS(d)
    setEmails([...(d.famiglia || []).map(f => f.email), '', '', ''].slice(0, d.posti || 3))
    // stato «senza pubblicità» di questo browser: subito, senza aspettare il controllo della testata
    const fino = d.rinnovo ? new Date(new Date(d.rinnovo).getTime() + 3 * 864e5).toISOString() : null
    segnaPagante(d.attivo, fino, !!(d as { pubblicita?: boolean }).pubblicita)
    return d
  }

  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const sid = q.get('session_id')
    // ritorno da PayPal: pp=abbonamento&subscription_id=... oppure pp=regalo&token=...
    const ppq = q.get('pp') ? new URLSearchParams(['pp', 'subscription_id', 'token'].filter(k => q.get(k)).map(k => [k, q.get(k)!])).toString() : ''
    carica(sid, ppq).then(d => {
      if ((sid || ppq) && d?.attivo && !d.regaloAppena) setAppena(true)
      // via session_id dall'indirizzo: un ricaricamento non deve ripetere il controllo
      if (ppq) for (const k of ['pp', 'subscription_id', 'token', 'ba_token']) q.delete(k)
      if (sid || ppq) { q.delete('session_id'); history.replaceState(null, '', `${window.location.pathname}${q.toString() ? `?${q}` : ''}`) }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function post(azione: string, extra: Record<string, unknown> = {}) {
    setBusy(azione); setErr('')
    const r = await api('membership', { method: 'POST', body: JSON.stringify({ azione, lang, ...extra }) }).catch(() => null)
    setBusy('')
    if (!r?.ok) { setErr(r?.dati?.error || t.errore); return null }
    return r.dati
  }

  async function checkout(azione: 'checkout' | 'regalo', paypal = false) {
    setBusy(paypal ? `${azione}-pp` : azione); setErr('')
    const metodo = paypal ? 'paypal' as const : undefined
    const e = await paga(azione === 'regalo' ? { azione, metodo } : { azione, piano: 'membro', periodo: 'mese', metodo }, lang)
    if (e) { setErr(e); setBusy('') }
  }

  async function portale() {
    const d = await post('portale')
    if (d?.url) window.location.href = d.url
  }

  async function salvaFamiglia() {
    setFamOk(false)
    const d = await post('famiglia', { emails: emails.filter(Boolean) })
    if (d?.ok) { setS(v => v ? { ...v, famiglia: d.famiglia } : v); setFamOk(true) }
  }

  async function riscatta() {
    setCodiceOk('')
    const d = await post('riscatta', { codice })
    if (d?.ok) { setCodice(''); setCodiceOk(t.codiceOk(data(d.fino))); await carica() }
  }

  function copia(c: string) {
    navigator.clipboard?.writeText(c).then(() => { setCopiato(c); setTimeout(() => setCopiato(''), 2000) }).catch(() => {})
  }

  if (!s) return <div className="text-meta">{err || '…'}</div>
  const proprio = s.tipo === 'membro' || s.tipo === 'famiglia' || s.tipo === 'sostenitore'

  return (
    <div className="space-y-5">
      {appena && <p className="rounded-2xl bg-[rgb(var(--ev-verde)/.1)] text-[rgb(var(--ev-verde-testo))] font-cooper font-semibold text-[16px] p-4">{t.attivata}</p>}
      {/* recensione su Google subito dopo l'attivazione (Cirano, 11.11.2026) */}
      {appena && <RecensioneGoogle lang={lang} />}
      {s.regaloAppena && (
        <div className="rounded-2xl bg-[rgb(var(--ev-verde)/.1)] p-4">
          <p className="font-cooper font-semibold text-[16px] text-[rgb(var(--ev-verde-testo))]">{t.regaloAppena}</p>
          <p className="font-mono font-bold text-ink text-[22px] tracking-[.08em] mt-1 select-all">{s.regaloAppena}</p>
        </div>
      )}

      {s.attivo ? (
        <div className={`${box} flex flex-wrap gap-6 items-center`}>
          <div className="flex-[0_1_380px] w-full"><Tessera lang={lang} nome={s.nome} numero={s.numero} dal={s.dal} tipo={s.tipo || 'membro'} /></div>
          <div className="flex-[1_1_220px]">
            <div className="font-cooper font-bold text-ink text-[22px]">{t.tipo[s.tipo || 'membro']}</div>
            {s.tipo === 'famigliare' ? <p className="font-sans text-[15px] leading-6 text-corpo mt-1">{t.famigliare}</p>
              : s.rinnovo && <p className="font-sans text-[15px] leading-6 text-corpo mt-1">{proprio && !s.disdetto ? t.rinnova(data(s.rinnovo)) : t.finoAl(data(s.rinnovo))}</p>}
            {s.gestibile && <button type="button" onClick={portale} disabled={!!busy} className={`${btnVuoto} mt-4`}>{busy === 'portale' ? t.attendi : t.gestisci}</button>}
          </div>
        </div>
      ) : (
        <div className={box}>
          <div className="font-cooper font-bold text-ink text-[20px]">{t.gratis}</div>
          <p className="font-sans text-[15px] leading-6 text-corpo mt-2">{t.gratisSub}</p>
          <div className="flex flex-wrap items-center gap-4 mt-5">
            {s.disponibile
              ? <button type="button" onClick={() => checkout('checkout')} disabled={!!busy} className={btnPieno}>{busy === 'checkout' ? t.attendi : t.diventa(s.primoMese)}</button>
              : <p className="font-sans text-[14px] text-meta">{t.nonDisponibile}</p>}
            {s.disponibile && s.paypal && <button type="button" onClick={() => checkout('checkout', true)} disabled={!!busy} className="inline-flex items-center justify-center rounded-full bg-[#FFC439] hover:bg-[#F2BA36] text-[#003087] font-sans font-bold text-[14px] px-6 py-2.5 transition-colors disabled:opacity-60">{busy === 'checkout-pp' ? t.attendi : TM[lang].paypal}</button>}
            <a href={`${HOME_HREF[lang]}membri#piani`} className="font-sans font-semibold text-[14px] text-[rgb(var(--ev-verde-testo))] underline underline-offset-2">{t.piani}</a>
          </div>
        </div>
      )}

      {s.tipo === 'famiglia' && (
        <div className={box}>
          <div className="font-cooper font-bold text-ink text-[18px]">{t.famigliaH}</div>
          <p className="font-sans text-[14px] leading-[22px] text-meta mt-1">{t.famigliaSub(s.posti)}</p>
          <div className="mt-4 space-y-2.5">
            {emails.map((e, i) => {
              const st = s.famiglia?.find(f => f.email === e.trim().toLowerCase())
              return (
                <div key={i} className="flex flex-wrap items-center gap-3">
                  <input type="email" value={e} onChange={ev => { const n = [...emails]; n[i] = ev.target.value; setEmails(n); setFamOk(false) }}
                    placeholder={t.email} autoComplete="off" className={`${campo} flex-[1_1_240px]`} />
                  {st && <span className={`font-sans text-[12px] font-semibold rounded-full px-2.5 py-1 ${st.stato === 'attivo' ? 'bg-[rgb(var(--ev-verde)/.12)] text-[rgb(var(--ev-verde-testo))]' : 'bg-[rgb(var(--adfill))] text-meta'}`}>{st.stato === 'attivo' ? t.attivo : t.invitato}</span>}
                </div>
              )
            })}
          </div>
          <div className="flex items-center gap-3 mt-4">
            <button type="button" onClick={salvaFamiglia} disabled={!!busy} className={btnVuoto}>{busy === 'famiglia' ? t.attendi : t.salva}</button>
            {famOk && <span className="font-sans text-[14px] text-[rgb(var(--ev-verde-testo))]">{t.salvato}</span>}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        <div className={box}>
          <div className="font-cooper font-bold text-ink text-[18px]">{t.regaliH}</div>
          <p className="font-sans text-[14px] leading-[22px] text-meta mt-1">{t.regaliSub}</p>
          {s.regali.length > 0 && (
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {s.regali.map(r => (
                <li key={r.codice} className="flex items-center justify-between gap-3 py-2.5">
                  <span className={`font-mono font-bold text-[15px] tracking-[.06em] ${r.riscattato ? 'text-meta line-through' : 'text-ink'}`}>{r.codice}</span>
                  {r.riscattato ? <span className="font-sans text-[12px] text-meta">{t.usato}</span>
                    : <button type="button" onClick={() => copia(r.codice)} className="font-sans font-semibold text-[13px] text-[rgb(var(--ev-verde-testo))]">{copiato === r.codice ? t.copiato : t.copia}</button>}
                </li>
              ))}
            </ul>
          )}
          {s.disponibile && <button type="button" onClick={() => checkout('regalo')} disabled={!!busy} className={`${btnVuoto} mt-4`}>{busy === 'regalo' ? t.attendi : `${t.regala} · CHF ${REGALO_CHF}`}</button>}
          {s.disponibile && s.paypal && <button type="button" onClick={() => checkout('regalo', true)} disabled={!!busy} className="inline-flex items-center justify-center rounded-full bg-[#FFC439] hover:bg-[#F2BA36] text-[#003087] font-sans font-bold text-[14px] px-6 py-2.5 transition-colors disabled:opacity-60 mt-4 ml-3">{busy === 'regalo-pp' ? t.attendi : TM[lang].paypal}</button>}
        </div>

        {!(proprio && s.attivo) && (
          <div className={box}>
            <div className="font-cooper font-bold text-ink text-[18px]">{t.codiceH}</div>
            <p className="font-sans text-[14px] leading-[22px] text-meta mt-1">{t.codiceSub}</p>
            <div className="flex flex-wrap gap-3 mt-4">
              <input value={codice} onChange={e => setCodice(e.target.value.toUpperCase())} placeholder={t.codicePh} autoComplete="off" spellCheck={false}
                className={`${campo} flex-[1_1_180px] font-mono tracking-[.06em]`} />
              <button type="button" onClick={riscatta} disabled={!!busy || codice.trim().length < 12} className={btnPieno}>{busy === 'riscatta' ? t.attendi : t.attiva}</button>
            </div>
            {codiceOk && <p className="font-sans text-[14px] text-[rgb(var(--ev-verde-testo))] mt-3">{codiceOk}</p>}
          </div>
        )}
      </div>

      {err && <p className="font-sans text-[14px] text-primary">{err}</p>}
    </div>
  )
}
