'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { origineIscrizione, tracciaIscrizione } from '@/lib/origine-iscrizione'
import DiventaMembro, { TESTI_MEMBRO } from '@/components/DiventaMembro'
import { leggiMembro } from '@/lib/membro'
import RecensioneGoogle from '@/components/RecensioneGoogle'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
// Antispam: verifica Cloudflare Turnstile (stessa chiave di Contatti e del popup di accesso)
// e millisecondi passati dall'apertura del modulo. Senza, un bot poteva iscrivere indirizzi
// altrui e far partire a ognuno l'email di benvenuto.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAEMjaYuHeHghXFjP'

type Lang = 'it' | 'de' | 'fr' | 'en'

const T: Record<Lang, {
  placeholder: string; continua: string; iscriviti: string; ok: string; conferma: string; confermaSotto: string; err: string; nota: string
  completa: string; completaSotto: string; prefTitolo: string; prefSotto: string; paeseLabel: string; paesePh: string; capLabel: string; capPh: string; capEsempio: (c: string) => string
}> = {
  it: {
    placeholder: 'Inserisci la tua e-mail', continua: 'Continua', iscriviti: 'Iscriviti',
    ok: 'Grazie! Abbiamo ricevuto la tua iscrizione.', conferma: 'Controlla la tua email', confermaSotto: 'Ti abbiamo scritto: clicca il link nell’email per confermare l’iscrizione.', err: 'Iscrizione al momento non disponibile: scrivici a info@tuttoitalia.ch',
    nota: 'Una sintesi al mese. Niente pubblicità a raffica, ti cancelli con un clic.',
    completa: 'Completa l’iscrizione', completaSotto: 'Ultimo passo: scegli cosa ti interessa e premi «Iscriviti».',
    prefTitolo: 'Cosa ti interessa di più?', prefSotto: 'Scegli uno o più argomenti: ti manderemo soprattutto quelli.',
    paeseLabel: 'Il tuo Paese', paesePh: 'Scrivi il tuo Paese…', capLabel: 'CAP / Codice postale', capPh: 'Es.', capEsempio: c => `${c} è il CAP d’esempio: se è davvero il tuo, premi di nuovo «Iscriviti».`,
  },
  de: {
    placeholder: 'E-Mail-Adresse eingeben', continua: 'Weiter', iscriviti: 'Abonnieren',
    ok: 'Danke! Wir haben deine Anmeldung erhalten.', conferma: 'Schau in dein Postfach', confermaSotto: 'Wir haben dir geschrieben: Klicke auf den Link in der E-Mail, um die Anmeldung zu bestätigen.', err: 'Anmeldung derzeit nicht verfügbar: schreib uns an info@tuttoitalia.ch',
    nota: 'Eine Zusammenfassung pro Monat. Kein Dauerwerbefeuer, Abmeldung mit einem Klick.',
    completa: 'Anmeldung abschliessen', completaSotto: 'Letzter Schritt: wähle deine Themen und klicke auf «Abonnieren».',
    prefTitolo: 'Was interessiert dich am meisten?', prefSotto: 'Wähle ein oder mehrere Themen: die schicken wir dir bevorzugt.',
    paeseLabel: 'Dein Land', paesePh: 'Land eingeben…', capLabel: 'PLZ / Postleitzahl', capPh: 'z. B.', capEsempio: c => `${c} ist nur ein Beispiel: wenn es wirklich deine PLZ ist, klicke nochmals auf «Abonnieren».`,
  },
  fr: {
    placeholder: 'Saisis ton e-mail', continua: 'Continuer', iscriviti: "S'inscrire",
    ok: 'Merci ! Nous avons bien reçu ton inscription.', conferma: 'Vérifie ta boîte mail', confermaSotto: 'Nous t’avons écrit : clique sur le lien de l’e-mail pour confirmer ton inscription.', err: 'Inscription momentanément indisponible : écris-nous à info@tuttoitalia.ch',
    nota: 'Un résumé par mois. Pas de publicité en rafale, désinscription en un clic.',
    completa: 'Termine ton inscription', completaSotto: 'Dernière étape : choisis tes sujets et clique sur « S’inscrire ».',
    prefTitolo: "Qu'est-ce qui t'intéresse le plus ?", prefSotto: 'Choisis un ou plusieurs sujets : nous te les enverrons en priorité.',
    paeseLabel: 'Ton pays', paesePh: 'Saisis ton pays…', capLabel: 'Code postal', capPh: 'Ex.', capEsempio: c => `${c} est un exemple : si c’est vraiment ton code postal, clique à nouveau sur « S’inscrire ».`,
  },
  en: {
    placeholder: 'Enter your e-mail', continua: 'Continue', iscriviti: 'Subscribe',
    ok: 'Thanks! We received your subscription.', conferma: 'Check your inbox', confermaSotto: 'We sent you an email: click the link in it to confirm your subscription.', err: 'Subscription temporarily unavailable: write to info@tuttoitalia.ch',
    nota: 'One digest a month. No advertising barrage, unsubscribe with one click.',
    completa: 'Complete your subscription', completaSotto: 'Last step: pick your topics and press “Subscribe”.',
    prefTitolo: 'What interests you most?', prefSotto: 'Pick one or more topics: those are what we’ll send you first.',
    paeseLabel: 'Your country', paesePh: 'Type your country…', capLabel: 'Postal code', capPh: 'e.g.', capEsempio: c => `${c} is only an example: if it really is your postal code, press “Subscribe” again.`,
  },
}

// Preferenze (stesse chiavi per tutte le lingue; etichette localizzate)
const PREFERENZE: { k: string; l: Record<Lang, string> }[] = [
  { k: 'turismo', l: { it: 'Turismo', de: 'Tourismus', fr: 'Tourisme', en: 'Tourism' } },
  { k: 'politica', l: { it: 'Politica', de: 'Politik', fr: 'Politique', en: 'Politics' } },
  { k: 'eventi', l: { it: 'Eventi', de: 'Veranstaltungen', fr: 'Événements', en: 'Events' } },
  { k: 'musica', l: { it: 'Musica', de: 'Musik', fr: 'Musique', en: 'Music' } },
  { k: 'gastronomia', l: { it: 'Gastronomia', de: 'Gastronomie', fr: 'Gastronomie', en: 'Food & wine' } },
]

// Paesi con alias multilingua (per l'autocomplete: "Ger" o "Deutsch" -> Germania).
// nome = etichetta mostrata; alias = forme accettate (minuscolo, senza accenti).
// cap = esempio di codice postale mostrato come segnaposto quando il Paese è scelto.
const PAESI: { nome: string; alias: string[]; cap: string }[] = [
  { nome: 'Svizzera', alias: ['svizzera', 'schweiz', 'suisse', 'svizra', 'switzerland'] , cap: '8048' },
  { nome: 'Italia', alias: ['italia', 'italien', 'italie', 'italy'] , cap: '20121' },
  { nome: 'Germania', alias: ['germania', 'deutschland', 'allemagne', 'germany'] , cap: '80331' },
  { nome: 'Francia', alias: ['francia', 'frankreich', 'france'] , cap: '75001' },
  { nome: 'Austria', alias: ['austria', 'osterreich', 'oesterreich', 'autriche'] , cap: '1010' },
  { nome: 'Liechtenstein', alias: ['liechtenstein'] , cap: '9490' },
  { nome: 'Spagna', alias: ['spagna', 'spanien', 'espagne', 'espana', 'spain'] , cap: '28001' },
  { nome: 'Portogallo', alias: ['portogallo', 'portugal'] , cap: '1100-148' },
  { nome: 'Regno Unito', alias: ['regno unito', 'united kingdom', 'uk', 'grossbritannien', 'royaume uni', 'inghilterra', 'england'] , cap: 'SW1A 1AA' },
  { nome: 'Irlanda', alias: ['irlanda', 'irland', 'irlande', 'ireland'] , cap: 'D02 X285' },
  { nome: 'Paesi Bassi', alias: ['paesi bassi', 'olanda', 'niederlande', 'nederland', 'pays bas', 'netherlands', 'holland'] , cap: '1012 AB' },
  { nome: 'Belgio', alias: ['belgio', 'belgien', 'belgique', 'belgium'] , cap: '1000' },
  { nome: 'Lussemburgo', alias: ['lussemburgo', 'luxemburg', 'luxembourg'] , cap: 'L-1009' },
  { nome: 'Danimarca', alias: ['danimarca', 'danemark', 'denmark', 'danemark'] , cap: '1050' },
  { nome: 'Svezia', alias: ['svezia', 'schweden', 'suede', 'sweden'] , cap: '111 22' },
  { nome: 'Norvegia', alias: ['norvegia', 'norwegen', 'norvege', 'norway'] , cap: '0150' },
  { nome: 'Finlandia', alias: ['finlandia', 'finnland', 'finlande', 'finland'] , cap: '00100' },
  { nome: 'Polonia', alias: ['polonia', 'polen', 'pologne', 'poland', 'polska'] , cap: '00-001' },
  { nome: 'Repubblica Ceca', alias: ['repubblica ceca', 'cechia', 'tschechien', 'tchequie', 'czech', 'cesko'] , cap: '110 00' },
  { nome: 'Slovacchia', alias: ['slovacchia', 'slowakei', 'slovaquie', 'slovakia'] , cap: '811 01' },
  { nome: 'Ungheria', alias: ['ungheria', 'ungarn', 'hongrie', 'hungary', 'magyar'] , cap: '1051' },
  { nome: 'Slovenia', alias: ['slovenia', 'slowenien', 'slovenie', 'slovenija'] , cap: '1000' },
  { nome: 'Croazia', alias: ['croazia', 'kroatien', 'croatie', 'croatia', 'hrvatska'] , cap: '10000' },
  { nome: 'Grecia', alias: ['grecia', 'griechenland', 'grece', 'greece'] , cap: '105 57' },
  { nome: 'Romania', alias: ['romania', 'rumanien', 'roumanie', 'romania'] , cap: '010011' },
  { nome: 'Serbia', alias: ['serbia', 'serbien', 'serbie', 'srbija'] , cap: '11000' },
  { nome: 'Turchia', alias: ['turchia', 'turkei', 'turquie', 'turkey', 'turkiye'] , cap: '34000' },
  { nome: 'Stati Uniti', alias: ['stati uniti', 'usa', 'united states', 'america', 'vereinigte staaten', 'etats unis'] , cap: '10001' },
  { nome: 'Canada', alias: ['canada', 'kanada'] , cap: 'M5V 2T6' },
  { nome: 'Australia', alias: ['australia', 'australien', 'australie'] , cap: '2000' },
  { nome: 'Argentina', alias: ['argentina', 'argentinien', 'argentine'] , cap: 'C1002' },
  { nome: 'Brasile', alias: ['brasile', 'brasilien', 'bresil', 'brazil', 'brasil'] , cap: '01310-100' },
]

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim()

// posizione: dove sta il modulo, per le statistiche delle iscrizioni (lib/origine-iscrizione.ts)
export default function NewsletterForm({ lang = 'it', posizione = 'nl_sezione' }: { lang?: string; posizione?: 'nl_sezione' | 'nl_home' | 'nl_piede' }) {
  const L = (['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang
  const t = T[L]

  const [fase, setFase] = useState<'email' | 'dettagli' | 'ok' | 'err'>('email')
  const [invio, setInvio] = useState(false)
  const [email, setEmail] = useState('')
  const [prefs, setPrefs] = useState<string[]>([])
  const [paeseInput, setPaeseInput] = useState('Svizzera')
  const [paeseOpen, setPaeseOpen] = useState(false)
  const [cap, setCap] = useState('')
  // campo trappola invisibile: le persone non lo vedono, i programmi lo compilano (il gestionale scarta in silenzio)
  const [hp, setHp] = useState('')
  // chi lascia il CAP d'esempio (es. 8048) di solito non ha letto il modulo: lo facciamo confermare una volta
  const [capAvviso, setCapAvviso] = useState(false)
  // invito firmato a diventare membro (solo se l'email non ha ancora un account)
  const [invito, setInvito] = useState('')
  const [noGrazie, setNoGrazie] = useState(false)
  const [captcha, setCaptcha] = useState('')
  // doppio opt-in (18.11.2026): i nuovi iscritti devono confermare dal link nell'email
  const [daConfermare, setDaConfermare] = useState(false)
  const aperto = useRef(Date.now())
  const tsRef = useRef<HTMLDivElement | null>(null)
  const tsId = useRef<string | null>(null)
  const conVerifica = fase === 'dettagli' || fase === 'err'

  // La verifica compare nel secondo passaggio (preferenze, Paese, CAP), prima di «Iscriviti»
  useEffect(() => {
    if (!conVerifica) return
    let vivo = true
    const w = window as any
    function render() {
      if (!vivo || !tsRef.current || tsId.current || !w.turnstile) return
      tsId.current = w.turnstile.render(tsRef.current, {
        sitekey: TURNSTILE_SITE_KEY, language: L, theme: 'dark', size: 'flexible',
        callback: (tk: string) => setCaptcha(tk),
        'expired-callback': () => setCaptcha(''),
        'error-callback': () => setCaptcha(''),
      })
    }
    if (w.turnstile) render()
    else {
      const ID = 'cf-turnstile-script'
      let sc = document.getElementById(ID) as HTMLScriptElement | null
      if (!sc) {
        sc = document.createElement('script')
        sc.id = ID; sc.async = true; sc.defer = true
        sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        document.head.appendChild(sc)
      }
      sc.addEventListener('load', render)
    }
    return () => {
      vivo = false
      try { if (tsId.current && w.turnstile) w.turnstile.remove(tsId.current) } catch { /* ignora */ }
      tsId.current = null; setCaptcha('')
    }
  }, [conVerifica, L])

  const suggerimenti = useMemo(() => {
    const q = norm(paeseInput)
    if (!q) return []
    const inizia = PAESI.filter(p => p.alias.some(a => a.startsWith(q)))
    const contiene = PAESI.filter(p => !inizia.includes(p) && p.alias.some(a => a.includes(q)))
    return [...inizia, ...contiene].slice(0, 6)
  }, [paeseInput])

  // Esempio CAP del Paese scritto (Germania -> 80331); Paese sconosciuto: nessun numero
  const paeseScelto = PAESI.find(p => p.alias.includes(norm(paeseInput)) || norm(p.nome) === norm(paeseInput))
  const capPlaceholder = paeseScelto ? `${t.capPh} ${paeseScelto.cap}` : ''

  const togglePref = (k: string) =>
    setPrefs(p => (p.includes(k) ? p.filter(x => x !== k) : [...p, k]))

  function vaiAiDettagli(e: React.FormEvent) {
    e.preventDefault()
    if (!email.includes('@')) return
    setFase('dettagli')
  }

  async function iscrivi(e: React.FormEvent) {
    e.preventDefault()
    if (invio) return
    // Paese e CAP obbligatori (required sul campo non basta: accetta solo spazi)
    if (!paeseInput.trim() || !cap.trim()) return
    const esempio = paeseScelto?.cap.replace(/\s/g, '')
    if (esempio && cap.replace(/\s/g, '') === esempio && !capAvviso) { setCapAvviso(true); return }
    setInvio(true)
    const etichettePref = prefs
      .map(k => PREFERENZE.find(p => p.k === k)?.l.it)
      .filter(Boolean)
      .join(', ')
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/form`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'newsletter', lang: L, replyTo: email, pagina: 'Newsletter (footer sito)', origine: origineIscrizione(posizione),
          captcha, ms: Date.now() - aperto.current, hp,
          campi: [
            { label: 'Email', value: email },
            { label: 'Preferenze', value: etichettePref || '(nessuna)' },
            { label: 'Paese', value: paeseInput.trim() },
            { label: 'CAP', value: cap.trim() },
          ],
        }),
      })
      const d = await r.json().catch(() => ({}))
      if (r.ok && d?.conferma) setDaConfermare(true)
      if (r.ok && typeof d?.invito === 'string' && !leggiMembro()) setInvito(d.invito)
      setFase(r.ok ? 'ok' : 'err')
      if (r.ok) tracciaIscrizione('newsletter', posizione)
      // il token Turnstile vale una volta sola: rigenerarlo per un nuovo tentativo
      if (!r.ok) { try { const w = window as any; if (tsId.current && w.turnstile) { w.turnstile.reset(tsId.current); setCaptcha('') } } catch { /* ignora */ } }
    } catch {
      setFase('err')
    } finally {
      setInvio(false)
    }
  }

  // Messaggio di conferma: grande e verde, con contorno verde. Leggibile sia sul
  // fondo scuro della sezione newsletter sia, per sicurezza, su fondo chiaro.
  if (fase === 'ok' && invito && !noGrazie) {
    // Iscritto senza account: il passo successivo è diventare membro (solo nome + password)
    return (
      <div className="w-full text-left rounded-2xl border-2 border-white px-4 py-7 sm:px-8 sm:py-9">
        <p className="flex items-center justify-center gap-2 font-sans font-semibold text-[15px] text-[#2fce6a] mb-4">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
          {TESTI_MEMBRO[L].iscritto}
        </p>
        <DiventaMembro invito={invito} email={email} lang={L} onNoGrazie={() => setNoGrazie(true)} />
      </div>
    )
  }
  if (fase === 'ok' && daConfermare) {
    return (
      <div className="mx-auto max-w-[560px] rounded-2xl border-2 border-[#22b455] bg-[#22b455]/10 px-6 py-7 text-center">
        <svg className="mx-auto mb-3 text-[#2fce6a]" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
        <p className="font-cooper font-bold text-[#2fce6a] text-[26px] sm:text-[32px] leading-tight">{t.conferma}</p>
        <p className="mt-3 font-sans text-[16px] leading-relaxed text-white/90">{t.confermaSotto}</p>
        <p className="mt-1 font-sans text-[14px] text-white/60 break-all">{email}</p>
      </div>
    )
  }
  if (fase === 'ok') {
    return (
      <div className="mx-auto max-w-[560px] rounded-2xl border-2 border-[#22b455] bg-[#22b455]/10 px-6 py-7 text-center">
        <p className="font-cooper font-bold text-[#2fce6a] text-[26px] sm:text-[32px] leading-tight">{t.ok}</p>
        {/* recensione su Google dopo l'iscrizione (Cirano, 11.11.2026): la sezione e' scura */}
        <RecensioneGoogle lang={L} scuro className="mt-5 text-left" />
      </div>
    )
  }

  // Campo chiaro (bianco, testo scuro): la sezione newsletter è SEMPRE scura, quindi
  // un campo chiaro stacca netto sia di giorno sia di notte (prima di notte bg-card
  // era scuro e il campo si confondeva col fondo).
  //
  // Il bordo è trasparente e diventa rosso al fuoco: così la riga non si sposta di
  // due pixel quando si entra nel campo. 17px di testo perché sotto i 16 iOS zuma
  // da solo sul campo e sballa tutta la pagina.
  const campoBase = 'w-full h-[56px] px-5 font-sans text-[17px] text-[#141414] bg-white placeholder:text-[#6b7280] border-2 border-transparent outline-none focus:border-primary'

  // Bottone: non usa .btn-red perché quella classe sta in globals.css DOPO le utility
  // Tailwind e vincerebbe sul padding, impedendo di rimpicciolirlo.
  const bottone = 'inline-flex items-center justify-center rounded-full bg-primary text-white font-cooper font-semibold tracking-[.01em] transition-[filter,transform] hover:brightness-90 active:scale-[.98]'

  // ── Passo 1: email ──
  if (fase === 'email') {
    return (
      // `flex-1` vale sull'asse del contenitore: su telefono, dove la riga diventa
      // una colonna, agiva in verticale e schiacciava il campo a 21px scavalcando
      // l'altezza (flex-basis batte height sull'asse principale). Da qui in poi
      // cresce solo da `sm` in su, dove la disposizione è davvero orizzontale.
      <form onSubmit={vaiAiDettagli} className="w-full max-w-[560px] mx-auto">
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-2.5">
          <input
            type="email" required value={email} onChange={e => setEmail(e.target.value)}
            autoComplete="email" inputMode="email" enterKeyHint="go"
            placeholder={t.placeholder}
            className={`${campoBase} rounded-full sm:flex-1 sm:h-[58px]`}
          />
          <button type="submit" className={`${bottone} self-center sm:self-auto h-[46px] sm:h-[58px] px-9 text-[15px] whitespace-nowrap`}>
            {t.continua}
          </button>
        </div>
        <p className="mt-4 font-sans text-[13px] leading-5 text-white/65">{t.nota}</p>
      </form>
    )
  }

  // ── Passo 2: preferenze + Paese + CAP ──
  return (
    <form onSubmit={iscrivi} className="w-full text-left rounded-2xl border-2 border-white px-4 py-7 sm:px-8 sm:py-9">
      {/* titolo del passo 2: senza, chi vede solo le preferenze non capisce che
          l'iscrizione non è ancora conclusa e se ne va */}
      <div className="text-center mb-7">
        <div className="font-cooper font-bold text-white text-[24px] sm:text-[30px] leading-tight">{t.completa}</div>
        <p className="text-white/85 font-sans text-[15px] mt-2">{t.completaSotto}</p>
        <p className="text-white/60 font-sans text-[14px] mt-1 break-all">{email}</p>
      </div>

      {/* preferenze */}
      <div className="mb-6">
        <div className="font-cooper font-semibold text-white text-[18px] text-center">{t.prefTitolo}</div>
        <p className="text-white/70 font-sans text-[14px] text-center mt-1 mb-4">{t.prefSotto}</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {PREFERENZE.map(p => {
            const on = prefs.includes(p.k)
            return (
              <button key={p.k} type="button" onClick={() => togglePref(p.k)} aria-pressed={on}
                className={`font-cooper font-semibold text-[15px] px-4 py-2 rounded-full border transition-colors ${
                  on ? 'bg-[#22b455] border-[#22b455] text-white' : 'border-white/35 text-white/85 hover:border-white'
                }`}>
                {p.l[L]}
              </button>
            )
          })}
        </div>
      </div>

      {/* Paese (autocomplete) + CAP */}
      <div className="grid sm:grid-cols-2 gap-3 max-w-[620px] mx-auto">
        <div className="relative">
          <label className="block text-white/70 font-sans text-[13px] mb-1">{t.paeseLabel} *</label>
          <input
            type="text" required value={paeseInput} autoComplete="off"
            onChange={e => { setPaeseInput(e.target.value); setPaeseOpen(true) }}
            onFocus={() => setPaeseOpen(true)}
            onBlur={() => setTimeout(() => setPaeseOpen(false), 150)}
            placeholder={t.paesePh} className={`${campoBase} rounded-xl`}
          />
          {paeseOpen && suggerimenti.length > 0 && (
            <ul className="notte-auto absolute z-20 left-0 right-0 mt-1 bg-white border border-black/10 dark:border-line rounded-lg shadow-lg overflow-hidden max-h-[240px] overflow-y-auto">
              {suggerimenti.map(s => (
                <li key={s.nome}>
                  <button type="button"
                    onMouseDown={() => { setPaeseInput(s.nome); setPaeseOpen(false) }}
                    className="w-full text-left px-4 py-2 font-sans text-[15px] text-[#141414] hover:bg-gray-100">
                    {s.nome}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <label className="block text-white/70 font-sans text-[13px] mb-1">{t.capLabel} *</label>
          <input type="text" required value={cap} onChange={e => { setCap(e.target.value); setCapAvviso(false) }} placeholder={capPlaceholder} className={`${campoBase} rounded-xl`} />
          {capAvviso && paeseScelto && <p className="mt-1.5 text-[13px] text-amber-200 font-sans">{t.capEsempio(paeseScelto.cap)}</p>}
          {/* trappola per i programmi: fuori schermo, non raggiungibile col tasto Tab */}
          <input type="text" name="sito_web" value={hp} onChange={e => setHp(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
        </div>
      </div>

      <div ref={tsRef} className="mt-6 flex justify-center min-h-[65px]" />

      <div className="text-center mt-4">
        <button type="submit" disabled={invio || !captcha} className={`${bottone} h-[50px] px-10 text-[15px] disabled:opacity-50 disabled:hover:brightness-100 disabled:active:scale-100`}>
          {t.iscriviti}
        </button>
      </div>

      {fase === 'err' && <p className="mt-3 text-[14px] text-red-300 font-sans text-center">{t.err}</p>}
    </form>
  )
}
