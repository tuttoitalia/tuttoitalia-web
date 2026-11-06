'use client'

// In fondo agli articoli (30.10.2026): «Vuoi essere avvisato quando pubblicheremo articoli simili?»
// Gli argomenti sono i tag visibili dell'articolo (es. Burnout, Terapia online, Psicologo online):
// tutti scelti all'inizio, un clic su un argomento lo toglie o lo rimette.
//  - membro: basta un clic sul flag, l'avviso e' salvato (un altro clic lo spegne);
//  - senza account: il box spiega che serve un account gratuito e apre il popup Area membri
//    (registrazione o accesso) SENZA lasciare la pagina; la richiesta resta nel browser
//    (lib/avvisa-simili.ts) e appena il membro entra l'avviso si attiva da solo, qui, con la
//    conferma. Anche chi passa da Google/Microsoft/Facebook o dal link per la password torna
//    su questo articolo (#avvisami).
// Email: cron del gestionale (tuttoitalia-platform, lib/avvisi-argomenti.ts).
import { useEffect, useRef, useState } from 'react'
import { leggiMembro } from '@/lib/membro'
import { apriAccesso } from '@/lib/community'
import { leggiInAttesa, salvaInAttesa, togliInAttesa, type Argomento } from '@/lib/avvisa-simili'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
type Lang = 'it' | 'de' | 'fr' | 'en'

const T: Record<Lang, {
  domanda: string; flag: string; attivo: string; fatto: (a: string) => string; spento: string
  ospite: string; registrati: string; accedi: string; scegli: string; errore: string; tocca: string
}> = {
  it: {
    domanda: 'Vuoi essere avvisato quando pubblicheremo articoli simili?',
    flag: 'Sì, avvisatemi via email sui nuovi articoli su questi argomenti',
    attivo: 'Avviso attivo: ti scriviamo quando pubblichiamo su questi argomenti',
    fatto: a => `Fatto. Ti scriveremo all'indirizzo del tuo account quando pubblicheremo articoli su ${a}.`,
    spento: 'Avviso disattivato per questi argomenti.',
    ospite: "Per ricevere l'avviso serve un account gratuito di tuttoItalia.ch. Registrati in un minuto oppure accedi: resti su questo articolo e l'avviso si attiva da solo, senza dover tornare a cercarlo.",
    registrati: 'Registrati gratis e attiva l’avviso', accedi: 'Ho già un account: accedi',
    scegli: 'Scegli almeno un argomento', errore: 'Non è stato possibile salvare, riprova fra poco.',
    tocca: 'Tocca un argomento per toglierlo o rimetterlo.',
  },
  de: {
    domanda: 'Möchtest du benachrichtigt werden, wenn wir ähnliche Artikel veröffentlichen?',
    flag: 'Ja, informiert mich per E-Mail über neue Artikel zu diesen Themen',
    attivo: 'Hinweis aktiv: Wir schreiben dir, wenn wir zu diesen Themen veröffentlichen',
    fatto: a => `Erledigt. Wir schreiben dir an die Adresse deines Kontos, wenn wir Artikel zu ${a} veröffentlichen.`,
    spento: 'Hinweis für diese Themen deaktiviert.',
    ospite: 'Für den Hinweis brauchst du ein kostenloses Konto bei tuttoItalia.ch. Registriere dich in einer Minute oder melde dich an: Du bleibst bei diesem Artikel und der Hinweis wird automatisch aktiviert.',
    registrati: 'Kostenlos registrieren und Hinweis aktivieren', accedi: 'Ich habe schon ein Konto: anmelden',
    scegli: 'Wähle mindestens ein Thema', errore: 'Speichern nicht möglich, bitte später erneut versuchen.',
    tocca: 'Tippe auf ein Thema, um es zu entfernen oder wieder hinzuzufügen.',
  },
  fr: {
    domanda: 'Voulez-vous être prévenu quand nous publierons des articles similaires ?',
    flag: 'Oui, prévenez-moi par e-mail des nouveaux articles sur ces sujets',
    attivo: 'Alerte active : nous vous écrivons quand nous publions sur ces sujets',
    fatto: a => `C'est fait. Nous vous écrirons à l'adresse de votre compte quand nous publierons des articles sur ${a}.`,
    spento: 'Alerte désactivée pour ces sujets.',
    ospite: "Pour recevoir l'alerte, il faut un compte gratuit tuttoItalia.ch. Inscrivez-vous en une minute ou connectez-vous : vous restez sur cet article et l'alerte s'active toute seule.",
    registrati: "S'inscrire gratuitement et activer l'alerte", accedi: "J'ai déjà un compte : me connecter",
    scegli: 'Choisissez au moins un sujet', errore: "Impossible d'enregistrer, réessayez dans un instant.",
    tocca: 'Touchez un sujet pour le retirer ou le remettre.',
  },
  en: {
    domanda: 'Would you like to be notified when we publish similar articles?',
    flag: 'Yes, email me about new articles on these topics',
    attivo: 'Alert on: we will write when we publish on these topics',
    fatto: a => `Done. We will write to your account address when we publish articles on ${a}.`,
    spento: 'Alert turned off for these topics.',
    ospite: 'To get the alert you need a free tuttoItalia.ch account. Sign up in a minute or sign in: you stay on this article and the alert switches on by itself.',
    registrati: 'Sign up free and turn on the alert', accedi: 'I already have an account: sign in',
    scegli: 'Choose at least one topic', errore: 'Could not save, please try again shortly.',
    tocca: 'Tap a topic to remove it or add it back.',
  },
}

export default function AvvisaSimili({ slug, lang: l, argomenti }: { slug: string; lang: string; argomenti: Argomento[] }) {
  const lang = ((['it', 'de', 'fr', 'en'].includes(l) ? l : 'it') as Lang)
  const t = T[lang]
  const boxRef = useRef<HTMLDivElement>(null)
  const [loggato, setLoggato] = useState(false)
  // Finche' il browser non ha letto l'accesso, niente riquadro «Registrati»: chi e' gia' dentro lo vedrebbe lampeggiare
  const [pronto, setPronto] = useState(false)
  const [scelti, setScelti] = useState<string[]>(argomenti.map(a => a.slug))
  const [attivo, setAttivo] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)

  const nomi = (slugs: string[]) => argomenti.filter(a => slugs.includes(a.slug)).map(a => a.nome)

  async function segui(token: string, slugs: string[]) {
    const r = await fetch(`${ADMIN}/api/pubblico/argomenti`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ argomenti: argomenti.filter(a => slugs.includes(a.slug)), lang, origine: slug }),
    })
    if (!r.ok) throw new Error('salvataggio')
  }
  const seguiRef = useRef(segui)
  seguiRef.current = segui

  useEffect(() => {
    const agg = () => {
      const m = leggiMembro()
      setLoggato(!!m); setPronto(true)
      if (!m) { setAttivo(false); return }
      // Appena entrato dopo aver toccato il flag: l'avviso si attiva da solo, qui
      const attesa = leggiInAttesa()
      if (attesa && attesa.slug === slug) {
        togliInAttesa()
        const slugs = attesa.argomenti.map(a => a.slug)
        setScelti(slugs); setBusy(true)
        seguiRef.current(m.token, slugs)
          .then(() => { setAttivo(true); setMsg({ ok: true, t: t.fatto(nomi(slugs).join(', ')) }) })
          .catch(() => setMsg({ ok: false, t: t.errore }))
          .finally(() => { setBusy(false); boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) })
        return
      }
      // Argomenti gia' seguiti
      fetch(`${ADMIN}/api/pubblico/argomenti?lang=${lang}`, { headers: { Authorization: `Bearer ${m.token}` } })
        .then(r => r.ok ? r.json() : { argomenti: [] })
        .then(d => {
          const seguiti = new Set<string>((d.argomenti || []).map((x: Argomento) => x.slug))
          const qui = argomenti.filter(a => seguiti.has(a.slug)).map(a => a.slug)
          if (qui.length) { setAttivo(true); setScelti(qui) }
        })
        .catch(() => {})
    }
    agg()
    window.addEventListener('membro', agg)
    window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  function chiediAccesso(modo: 'registra' | 'login') {
    if (!scelti.length) { setMsg({ ok: false, t: t.scegli }); return }
    salvaInAttesa({ slug, url: window.location.href.split('#')[0], lang, argomenti: argomenti.filter(a => scelti.includes(a.slug)) })
    apriAccesso(modo, { tipo: 'avvisa', argomenti: nomi(scelti) })
  }

  async function flag() {
    const m = leggiMembro()
    if (!m) { chiediAccesso('registra'); return }
    if (busy) return
    if (!attivo && !scelti.length) { setMsg({ ok: false, t: t.scegli }); return }
    setBusy(true); setMsg(null)
    try {
      if (attivo) {
        await Promise.all(argomenti.map(a => fetch(`${ADMIN}/api/pubblico/argomenti?slug=${encodeURIComponent(a.slug)}&lang=${lang}`, { method: 'DELETE', headers: { Authorization: `Bearer ${m.token}` } })))
        setAttivo(false); setMsg({ ok: true, t: t.spento })
      } else {
        await segui(m.token, scelti)
        setAttivo(true); setMsg({ ok: true, t: t.fatto(nomi(scelti).join(', ')) })
      }
    } catch { setMsg({ ok: false, t: t.errore }) } finally { setBusy(false) }
  }

  async function alternaArgomento(s: string) {
    const nuovi = scelti.includes(s) ? scelti.filter(x => x !== s) : [...scelti, s]
    setScelti(nuovi)
    // Avviso gia' attivo: il cambio vale subito
    const m = leggiMembro()
    if (!m || !attivo) return
    try {
      if (nuovi.includes(s)) await segui(m.token, [s])
      else await fetch(`${ADMIN}/api/pubblico/argomenti?slug=${encodeURIComponent(s)}&lang=${lang}`, { method: 'DELETE', headers: { Authorization: `Bearer ${m.token}` } })
      if (!nuovi.length) setAttivo(false)
    } catch { setMsg({ ok: false, t: t.errore }) }
  }

  if (!argomenti.length) return null
  return (
    <div id="avvisami" ref={boxRef} className="notte-auto mt-10 rounded-2xl border border-line bg-[#f3f8f5] px-5 py-5 sm:px-6 scroll-mt-28">
      <div className="font-cooper font-semibold text-[19px] leading-snug text-ink">{t.domanda}</div>

      <div className="flex flex-wrap gap-2 mt-3.5">
        {argomenti.map(a => {
          const on = scelti.includes(a.slug)
          return (
            <button key={a.slug} type="button" onClick={() => alternaArgomento(a.slug)} aria-pressed={on}
              className={`font-sans text-[14px] leading-5 px-3 py-1.5 rounded-full border transition-colors ${on ? 'bg-white border-[#007a3d] text-[#0b5e30] font-semibold' : 'bg-transparent border-line text-corpo line-through decoration-1'}`}>
              {on ? '✓ ' : ''}{a.nome}
            </button>
          )
        })}
      </div>
      {argomenti.length > 1 && <p className="font-sans text-[13px] text-corpo mt-2">{t.tocca}</p>}

      <label className={`mt-4 flex items-start gap-3 cursor-pointer select-none ${busy ? 'opacity-60' : ''}`}>
        <input type="checkbox" checked={attivo && loggato} onChange={flag} disabled={busy}
          className="mt-0.5 w-6 h-6 shrink-0 accent-[#007a3d] cursor-pointer" />
        <span className="font-sans font-semibold text-[16px] leading-6 text-ink">{attivo && loggato ? t.attivo : t.flag}</span>
      </label>

      {pronto && !loggato && (
        <div className="mt-4 rounded-xl bg-white border border-line px-4 py-4">
          <p className="font-sans text-[15px] leading-6 text-ink">{t.ospite}</p>
          <div className="mt-3.5 flex flex-col sm:flex-row gap-2.5">
            <button type="button" onClick={() => chiediAccesso('registra')}
              className="rounded-xl bg-[#007a3d] hover:bg-[#006532] text-white font-sans font-semibold text-[15px] px-5 py-3 transition-colors">{t.registrati}</button>
            <button type="button" onClick={() => chiediAccesso('login')}
              className="rounded-xl border border-[#007a3d] text-[#0b5e30] hover:bg-[#e8f4ec] font-sans font-semibold text-[15px] px-5 py-3 transition-colors">{t.accedi}</button>
          </div>
        </div>
      )}

      {msg && <p role="status" className={`mt-3.5 font-sans text-[15px] leading-6 rounded-lg px-3 py-2.5 ${msg.ok ? 'bg-[#e8f4ec] text-[#0b5e30]' : 'bg-[#fdecec] text-[#a40d0d]'}`}>{msg.t}</p>}
    </div>
  )
}
