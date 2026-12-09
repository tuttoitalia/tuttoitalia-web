'use client'

// Accesso e registrazione a passi con codice monouso via email (Cirano, 30.11.2026, dalla simulazione approvata).
// email → (password se l'account ce l'ha, oppure codice) → nome e cognome → data di nascita (16 anni) → Paese e CAP
// → password → tessera. Il codice conferma anche l'email. API: tuttoitalia-platform src/app/api/pubblico/auth/route.ts
// (check-email, codice-invia, codice-verifica, registra-codice, login).
// «Ultimo usato» (Cirano, 7.12.2026, dalla simulazione approvata): il browser ricorda email, nome e l'ultimo modo di
// entrare (codice, password, Google...). Chi torna vede «Bentornato» con i modi di entrare e il suo ultimo in cima.
// «Mandami il codice» manda sempre il codice (prima, con un account con password, apriva la password senza dirlo).
// Prove: ?prova-accesso=nuovo|codice|password|google (con &email=…&nome=…) imposta il ricordo e apre lo scenario.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '@/components/AccessoModale'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAEMjaYuHeHghXFjP'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Passo = 'email' | 'torna' | 'login' | 'codice' | 'nome' | 'data' | 'luogo' | 'password' | 'tessera'
const PREC: Partial<Record<Passo, Passo>> = { data: 'nome', luogo: 'data', password: 'luogo' }

const T = {
  it: {
    h1: 'Accedi o registrati', s1: 'Senza password: ti mandiamo un codice.', email: 'Email', phEmail: 'nome@esempio.ch', ricevi: 'Mandami il codice', oppure: 'oppure', con: (p: string) => `Continua con ${p}`,
    legale: ['Continuando accetti le ', "condizioni d'uso", " e prendi atto dell'", 'informativa sulla privacy', '.'],
    bentornato: 'Bentornato', cambia: 'Cambia', password: 'Password', mostra: 'Mostra', nascondi: 'Nascondi', accedi: 'Accedi', usaCodice: 'Entra invece con un codice via email', pwErr: 'Password non corretta.',
    h2: 'Controlla la posta', s2: 'Codice inviato a', entra: 'Entra', nonArr: 'Non è arrivato?', rimanda: 'Rimanda il codice', cambiaEmail: 'Cambia email', inviato: 'Nuovo codice inviato.', verifica: 'Verifica in corso…', corretto: 'Codice corretto',
    h3: 'Benvenuto in tuttoItalia', s3: 'Email confermata. Come ti chiami?', nome: 'Nome', cognome: 'Cognome', continua: 'Continua',
    h4: 'Quando sei nato?', s4: 'Devi avere almeno 16 anni.', cond: "Condizioni d'uso", nascita: 'Data di nascita', gg: 'GG', mm: 'MM', aa: 'AAAA', dataNo: 'Inserisci una data valida.', minore: 'Per iscriverti devi avere almeno 16 anni.',
    h5: 'Dove ti trovi?', s5: 'Così ti mostriamo eventi e notizie della tua zona.', paese: 'Paese', altro: 'Altro…', cap: 'CAP',
    h6: 'Scegli una password', s6: 'La prossima volta potrai entrare con la password o con un codice via email.', minimo: 'Almeno 8 caratteri', crea: 'Crea account',
    ciao: (n: string) => `Ciao ${n}, sei dentro`, attivo: 'Il tuo account è attivo: concorsi, commenti, preferiti e annunci.', diventa: (p: string) => `Diventa ${p.toLowerCase()}, il primo mese costa CHF 1`, poi: (c: string) => `Poi CHF ${c} al mese. Disdici quando vuoi.`, dopo: 'Più tardi, vai al sito', dal: 'dal',
    liv: { bronzo: ['Membro', 'Leggi senza pubblicità e ricevi la tessera con il tuo nome.'], argento: ['Famiglia', 'Il pacchetto Membro per tutta la famiglia, una tessera per ognuno.'], oro: ['Sostenitore', 'Sostieni il giornale: niente pubblicità e il tuo nome tra i sostenitori.'] },
    oppureEmail: 'oppure con la tua email', haiPw: 'Hai una password?', giaPw: 'Ho già una password', entraPw: 'Entra con la password', bentornatoNome: (n: string) => `Bentornato, ${n}`, mandaCodiceEmail: 'Mandami un codice via email', ultimo: 'Ultimo usato', notaCodice: 'Il codice arriva in pochi secondi: niente password.', dimenticata: 'Password dimenticata?', riceviCodice: 'Entra con un codice',
    errGen: 'Qualcosa non ha funzionato, riprova.', indietro: 'Indietro', passo: (a: number) => `Passo ${a} di 4`,
  },
  de: {
    h1: 'Anmelden oder registrieren', s1: 'Ohne Passwort: Wir senden dir einen Code.', email: 'E-Mail', phEmail: 'name@beispiel.ch', ricevi: 'Code senden', oppure: 'oder', con: (p: string) => `Weiter mit ${p}`,
    legale: ['Mit dem Fortfahren akzeptierst du die ', 'Nutzungsbedingungen', ' und nimmst die ', 'Datenschutzerklärung', ' zur Kenntnis.'],
    bentornato: 'Willkommen zurück', cambia: 'Ändern', password: 'Passwort', mostra: 'Anzeigen', nascondi: 'Verbergen', accedi: 'Anmelden', usaCodice: 'Stattdessen mit Code per E-Mail anmelden', pwErr: 'Passwort nicht korrekt.',
    h2: 'Prüfe dein Postfach', s2: 'Code gesendet an', entra: 'Weiter', nonArr: 'Nicht angekommen?', rimanda: 'Code erneut senden', cambiaEmail: 'E-Mail ändern', inviato: 'Neuer Code gesendet.', verifica: 'Wird geprüft…', corretto: 'Code korrekt',
    h3: 'Willkommen bei tuttoItalia', s3: 'E-Mail bestätigt. Wie heisst du?', nome: 'Vorname', cognome: 'Name', continua: 'Weiter',
    h4: 'Wann bist du geboren?', s4: 'Du musst mindestens 16 Jahre alt sein.', cond: 'Nutzungsbedingungen', nascita: 'Geburtsdatum', gg: 'TT', mm: 'MM', aa: 'JJJJ', dataNo: 'Gib ein gültiges Datum ein.', minore: 'Für die Registrierung musst du mindestens 16 Jahre alt sein.',
    h5: 'Wo wohnst du?', s5: 'So zeigen wir dir Events und News aus deiner Region.', paese: 'Land', altro: 'Andere…', cap: 'PLZ',
    h6: 'Wähle ein Passwort', s6: 'Beim nächsten Mal meldest du dich mit Passwort oder mit einem Code per E-Mail an.', minimo: 'Mindestens 8 Zeichen', crea: 'Konto erstellen',
    ciao: (n: string) => `Hallo ${n}, du bist dabei`, attivo: 'Dein Konto ist aktiv: Wettbewerbe, Kommentare, Favoriten und Inserate.', diventa: (p: string) => `${p} werden: Der erste Monat kostet CHF 1`, poi: (c: string) => `Danach CHF ${c} pro Monat. Jederzeit kündbar.`, dopo: 'Später, weiter zur Seite', dal: 'seit',
    liv: { bronzo: ['Mitglied', 'Ohne Werbung lesen und die Mitgliederkarte mit deinem Namen erhalten.'], argento: ['Familie', 'Das Mitgliederpaket für die ganze Familie, eine Karte für jede Person.'], oro: ['Gönner', 'Unterstütze die Zeitung: keine Werbung und dein Name bei den Gönnern.'] },
    oppureEmail: 'oder mit deiner E-Mail', haiPw: 'Du hast ein Passwort?', giaPw: 'Ich habe schon ein Passwort', entraPw: 'Mit Passwort anmelden', bentornatoNome: (n: string) => `Willkommen zurück, ${n}`, mandaCodiceEmail: 'Code per E-Mail senden', ultimo: 'Zuletzt verwendet', notaCodice: 'Der Code kommt in Sekunden: kein Passwort nötig.', dimenticata: 'Passwort vergessen?', riceviCodice: 'Mit Code anmelden',
    errGen: 'Etwas ist schiefgelaufen, versuch es erneut.', indietro: 'Zurück', passo: (a: number) => `Schritt ${a} von 4`,
  },
  fr: {
    h1: "Se connecter ou s'inscrire", s1: 'Sans mot de passe : nous vous envoyons un code.', email: 'E-mail', phEmail: 'nom@exemple.ch', ricevi: 'Envoyez-moi le code', oppure: 'ou', con: (p: string) => `Continuer avec ${p}`,
    legale: ['En continuant, vous acceptez les ', "conditions d'utilisation", ' et prenez connaissance de la ', 'politique de confidentialité', '.'],
    bentornato: 'Bon retour', cambia: 'Modifier', password: 'Mot de passe', mostra: 'Afficher', nascondi: 'Masquer', accedi: 'Se connecter', usaCodice: 'Se connecter plutôt avec un code par e-mail', pwErr: 'Mot de passe incorrect.',
    h2: 'Vérifiez votre boîte mail', s2: 'Code envoyé à', entra: 'Entrer', nonArr: 'Pas reçu ?', rimanda: 'Renvoyer le code', cambiaEmail: "Changer d'e-mail", inviato: 'Nouveau code envoyé.', verifica: 'Vérification…', corretto: 'Code correct',
    h3: 'Bienvenue sur tuttoItalia', s3: 'E-mail confirmé. Comment vous appelez-vous ?', nome: 'Prénom', cognome: 'Nom', continua: 'Continuer',
    h4: 'Quelle est votre date de naissance ?', s4: 'Vous devez avoir au moins 16 ans.', cond: "Conditions d'utilisation", nascita: 'Date de naissance', gg: 'JJ', mm: 'MM', aa: 'AAAA', dataNo: 'Saisissez une date valide.', minore: 'Vous devez avoir au moins 16 ans pour vous inscrire.',
    h5: 'Où habitez-vous ?', s5: 'Pour vous montrer les événements et les nouvelles de votre région.', paese: 'Pays', altro: 'Autre…', cap: 'NPA',
    h6: 'Choisissez un mot de passe', s6: 'La prochaine fois, vous pourrez vous connecter avec le mot de passe ou avec un code par e-mail.', minimo: 'Au moins 8 caractères', crea: 'Créer le compte',
    ciao: (n: string) => `Bonjour ${n}, vous y êtes`, attivo: 'Votre compte est actif : concours, commentaires, favoris et annonces.', diventa: (p: string) => `Devenir ${p.toLowerCase()} : le premier mois coûte CHF 1`, poi: (c: string) => `Ensuite CHF ${c} par mois. Résiliable à tout moment.`, dopo: 'Plus tard, aller au site', dal: 'depuis',
    liv: { bronzo: ['Membre', 'Lisez sans publicité et recevez la carte à votre nom.'], argento: ['Famille', 'Le pack Membre pour toute la famille, une carte pour chacun.'], oro: ['Soutien', 'Soutenez le journal : sans publicité et votre nom parmi les soutiens.'] },
    oppureEmail: 'ou avec votre e-mail', haiPw: 'Vous avez un mot de passe ?', giaPw: "J'ai déjà un mot de passe", entraPw: 'Se connecter avec le mot de passe', bentornatoNome: (n: string) => `Bon retour, ${n}`, mandaCodiceEmail: 'Recevoir un code par e-mail', ultimo: 'Dernier utilisé', notaCodice: 'Le code arrive en quelques secondes : sans mot de passe.', dimenticata: 'Mot de passe oublié ?', riceviCodice: 'Recevoir un code',
    errGen: "Une erreur s'est produite, réessayez.", indietro: 'Retour', passo: (a: number) => `Étape ${a} sur 4`,
  },
  en: {
    h1: 'Sign in or sign up', s1: "No password: we'll email you a code.", email: 'Email', phEmail: 'name@example.com', ricevi: 'Send me the code', oppure: 'or', con: (p: string) => `Continue with ${p}`,
    legale: ['By continuing you accept the ', 'terms of use', ' and acknowledge the ', 'privacy policy', '.'],
    bentornato: 'Welcome back', cambia: 'Change', password: 'Password', mostra: 'Show', nascondi: 'Hide', accedi: 'Sign in', usaCodice: 'Sign in with an email code instead', pwErr: 'Wrong password.',
    h2: 'Check your inbox', s2: 'Code sent to', entra: 'Continue', nonArr: "Didn't get it?", rimanda: 'Resend code', cambiaEmail: 'Change email', inviato: 'New code sent.', verifica: 'Checking…', corretto: 'Code correct',
    h3: 'Welcome to tuttoItalia', s3: "Email confirmed. What's your name?", nome: 'First name', cognome: 'Last name', continua: 'Continue',
    h4: 'When were you born?', s4: 'You must be at least 16.', cond: 'Terms of use', nascita: 'Date of birth', gg: 'DD', mm: 'MM', aa: 'YYYY', dataNo: 'Enter a valid date.', minore: 'You must be at least 16 to sign up.',
    h5: 'Where are you based?', s5: 'So we can show you events and news near you.', paese: 'Country', altro: 'Other…', cap: 'Postcode',
    h6: 'Choose a password', s6: 'Next time you can sign in with your password or with a code by email.', minimo: 'At least 8 characters', crea: 'Create account',
    ciao: (n: string) => `Hi ${n}, you're in`, attivo: 'Your account is active: competitions, comments, favourites and ads.', diventa: (p: string) => `Become a ${p.toLowerCase()}: the first month costs CHF 1`, poi: (c: string) => `Then CHF ${c} a month. Cancel anytime.`, dopo: 'Later, go to the site', dal: 'since',
    liv: { bronzo: ['Member', 'Read without ads and get a member card with your name.'], argento: ['Family', 'The Member package for the whole family, one card each.'], oro: ['Supporter', 'Support the paper: no ads and your name among the supporters.'] },
    oppureEmail: 'or with your email', haiPw: 'Have a password?', giaPw: 'I already have a password', entraPw: 'Sign in with password', bentornatoNome: (n: string) => `Welcome back, ${n}`, mandaCodiceEmail: 'Email me a code', ultimo: 'Last used', notaCodice: 'The code arrives in seconds: no password needed.', dimenticata: 'Forgot your password?', riceviCodice: 'Use a code',
    errGen: 'Something went wrong, please try again.', indietro: 'Back', passo: (a: number) => `Step ${a} of 4`,
  },
}
const PREZZO = { bronzo: '4.90', argento: '7.90', oro: '9.90' } as const
type Livello = keyof typeof PREZZO
const METALLO: Record<Livello, string> = {
  bronzo: 'linear-gradient(125deg,#5a3418 0%,#a9693a 28%,#e2a774 46%,#9a5b2e 62%,#6b3d1c 100%)',
  argento: 'linear-gradient(125deg,#7d838a 0%,#c9ced3 28%,#f4f6f8 46%,#aeb4ba 62%,#6f757c 100%)',
  oro: 'linear-gradient(125deg,#7a5a12 0%,#c99a2e 28%,#f6dc8a 46%,#b88a22 62%,#6e500e 100%)',
}
const INCHIOSTRO: Record<Livello, string> = { bronzo: '#fff3e6', argento: '#1d2228', oro: '#2a1e04' }

const CODICI = 'AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW'.split(' ')
const CIFRE: Record<string, number> = { CH: 4, LI: 4, AT: 4, DE: 5, IT: 5, FR: 5 }
const norm = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ß/g, 'ss')
const nomiPaesi = (() => {
  const out: Record<string, Record<Lang, string>> = {}
  for (const l of ['it', 'de', 'fr', 'en'] as Lang[]) {
    let dn: Intl.DisplayNames | null = null
    try { dn = new Intl.DisplayNames([l], { type: 'region' }) } catch { /* vecchio browser */ }
    for (const c of CODICI) (out[c] ||= {} as Record<Lang, string>)[l] = dn?.of(c) || c
  }
  return out
})()
function cercaPaesi(q: string, lang: Lang): string[] {
  const n = norm(q.trim()); if (!n) return []
  const r: [number, string][] = []
  for (const c of CODICI) {
    let p = 99
    for (const v of Object.values(nomiPaesi[c])) { const s = norm(v); if (s.startsWith(n)) p = 0; else if (p > 1 && s.split(/[\s-]/).some(w => w.startsWith(n))) p = 1 }
    if (norm(c) === n) p = 0
    if (p < 99) r.push([p, c])
  }
  return r.sort((a, b) => a[0] - b[0] || nomiPaesi[a[1]][lang].localeCompare(nomiPaesi[b[1]][lang])).slice(0, 6).map(x => x[1])
}
function etaStato(g: number, m: number, a: number): 'nv' | 'min' | 'ok' {
  const d = new Date(a, m - 1, g), o = new Date()
  if (!(a > 1900 && d.getFullYear() === a && d.getMonth() === m - 1 && d.getDate() === g && d < o)) return 'nv'
  return d > new Date(o.getFullYear() - 16, o.getMonth(), o.getDate()) ? 'min' : 'ok'
}
type Ricordo = { email?: string; nome?: string; metodo: string }
const CHIAVE_RICORDO = 'ti_ultimo_accesso'
function leggiRicordo(): Ricordo | null {
  try { const r = JSON.parse(localStorage.getItem(CHIAVE_RICORDO) || 'null'); return r && typeof r.metodo === 'string' ? r : null } catch { return null }
}
function scriviRicordo(r: Ricordo) { try { localStorage.setItem(CHIAVE_RICORDO, JSON.stringify(r)) } catch { /* modalita' privata */ } }
const icMail = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
const icLucchetto = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>

async function api(body: Record<string, unknown>) {
  const r = await fetch(`${ADMIN}/api/pubblico/auth`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  return { ok: r.ok, status: r.status, d: await r.json().catch(() => ({})) as Record<string, unknown> }
}

export default function FlussoCodice({ lang, origine, social, iconeSocial, linkSocial, onEntrato, onChiudi, onCodice, senzaTitolo }: {
  lang: Lang; origine: string; social: string[]; iconeSocial: { id: string; nome: string; icona: React.ReactNode }[]
  linkSocial: (id: string) => string; onEntrato: (token: string, nome: string, nuovo: boolean) => void; onChiudi: () => void
  /** dice al popup se mostrare la testata con le schede (solo sul primo passo) */
  onCodice?: (passo: string) => void
  /** il popup mostra gia' la sua testata (es. «Vota questo evento»): niente «Accedi o registrati» sul primo passo */
  senzaTitolo?: boolean
}) {
  const t = T[lang]
  const pre = lang === 'it' ? '' : '/' + lang
  const [passo, setPasso] = useState<Passo>('email')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [vedi, setVedi] = useState(false)
  const [cifre, setCifre] = useState(['', '', '', '', '', ''])
  const [stato, setStato] = useState<'' | 'carica' | 'ok' | 'no'>('')
  const [nome, setNome] = useState(''); const [cognome, setCognome] = useState('')
  const [nascita, setNascita] = useState(['', '', ''])
  const [paese, setPaese] = useState('CH'); const [altro, setAltro] = useState(''); const [cap, setCap] = useState('')
  const [biglietto, setBiglietto] = useState('')
  const [livello, setLivello] = useState<Livello>('bronzo')
  const [err, setErr] = useState(''); const [info, setInfo] = useState('')
  const [invio, setInvio] = useState(false)
  const [captcha, setCaptcha] = useState('')
  const tsRef = useRef<HTMLDivElement | null>(null); const tsId = useRef<string | null>(null)
  const refCifre = useRef<(HTMLInputElement | null)[]>([]); const refData = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => { onCodice?.(passo); setErr(''); setInfo('') }, [passo]) // eslint-disable-line react-hooks/exhaustive-deps

  // «Ultimo usato»: chi torna trova la sua email e il suo ultimo modo di entrare (7.12.2026)
  const [ricordo, setRicordo] = useState<Ricordo | null>(null)
  useEffect(() => {
    let r = leggiRicordo()
    try {
      const q = new URLSearchParams(window.location.search)
      const prova = q.get('prova-accesso')
      if (prova === 'nuovo') { localStorage.removeItem(CHIAVE_RICORDO); r = null }
      else if (prova && /^[a-z]{3,12}$/.test(prova)) { r = { email: q.get('email') || r?.email || '', nome: q.get('nome') || r?.nome || '', metodo: prova }; scriviRicordo(r) }
    } catch { /* */ }
    setRicordo(r)
    if (r?.email && EMAIL_RE.test(r.email)) { setEmail(r.email); setPasso('torna') }
  }, [])
  const ricorda = (metodo: string, n?: string) => {
    const r = { email: email.trim() || ricordo?.email || '', nome: (n || '').trim() || ricordo?.nome || '', metodo }
    scriviRicordo(r); setRicordo(r)
  }

  // Cloudflare Turnstile solo dove partono codici o password
  const conCaptcha = passo === 'email' || passo === 'login' || passo === 'torna'
  useEffect(() => {
    if (!conCaptcha) return
    let vivo = true
    function render() {
      if (!vivo || !tsRef.current || tsId.current || !window.turnstile) return
      tsId.current = window.turnstile.render(tsRef.current, { sitekey: TURNSTILE_SITE_KEY, language: lang, theme: 'light', size: 'flexible', appearance: 'interaction-only',
        callback: (tk: string) => setCaptcha(tk), 'expired-callback': () => setCaptcha(''), 'error-callback': () => setCaptcha('') })
    }
    if (window.turnstile) render()
    else {
      let s = document.getElementById('cf-turnstile-script') as HTMLScriptElement | null
      if (!s) { s = document.createElement('script'); s.id = 'cf-turnstile-script'; s.async = true; s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; document.head.appendChild(s) }
      s.addEventListener('load', render)
    }
    return () => { vivo = false; try { if (tsId.current && window.turnstile) window.turnstile.remove(tsId.current) } catch { /* */ } tsId.current = null; setCaptcha('') }
  }, [conCaptcha, passo, lang])
  const rinnovaCaptcha = () => { try { if (tsId.current && window.turnstile) { window.turnstile.reset(tsId.current); setCaptcha('') } } catch { /* */ } }

  async function mandaCodice(rimanda = false) {
    setInvio(true); setErr('')
    const r = await api({ action: 'codice-invia', email: email.trim(), lang, captcha: captcha || undefined }).catch(() => null)
    setInvio(false); rinnovaCaptcha()
    if (!r?.ok) { setErr(String(r?.d?.error || t.errGen)); return }
    setCifre(['', '', '', '', '', '']); setStato('')
    if (rimanda) setInfo(t.inviato); else setPasso('codice')
    setTimeout(() => refCifre.current[0]?.focus(), 50)
  }
  async function inviaEmail() {
    if (!EMAIL_RE.test(email.trim()) || invio) return
    // il bottone dice «Mandami il codice» e manda sempre il codice: la password ha il suo link sotto (7.12.2026)
    await mandaCodice()
  }
  async function accedi() {
    if (!pw || invio) return
    setInvio(true); setErr('')
    const r = await api({ action: 'login', email: email.trim(), password: pw, captcha: captcha || undefined }).catch(() => null)
    setInvio(false); rinnovaCaptcha()
    if (!r?.ok || !r.d.token) { setErr(r?.status === 401 ? t.pwErr : String(r?.d?.error || t.errGen)); return }
    ricorda('password', String(r.d.nome || ''))
    onEntrato(String(r.d.token), String(r.d.nome || ''), false)
  }
  async function verifica(valori = cifre) {
    const c = valori.join('')
    if (c.length !== 6 || stato === 'carica' || stato === 'ok') return
    setStato('carica'); setErr('')
    const [r] = await Promise.all([api({ action: 'codice-verifica', email: email.trim(), codice: c }).catch(() => null), new Promise(res => setTimeout(res, 1200))])
    if (!r?.ok) { setStato('no'); setErr(String(r?.d?.error || t.errGen)); return }
    setStato('ok')
    setTimeout(() => {
      if (r.d.token) { ricorda('codice', String(r.d.nome || '')); onEntrato(String(r.d.token), String(r.d.nome || ''), false) }
      else { setBiglietto(String(r.d.biglietto || '')); setPasso('nome') }
    }, 800)
  }
  function scriviCifra(i: number, v: string) {
    const d = v.replace(/\D/g, '')
    if (d.length > 1) { const n = d.slice(0, 6).split(''); while (n.length < 6) n.push(''); setCifre(n); if (d.length >= 6) verifica(n); return }
    const n = [...cifre]; n[i] = d; setCifre(n); setStato(''); setErr('')
    if (d && i < 5) refCifre.current[i + 1]?.focus()
    if (n.every(x => x)) verifica(n)
  }
  const eta = nascita[2].length === 4 ? etaStato(+nascita[0], +nascita[1], +nascita[2]) : null
  const nascitaIso = eta === 'ok' ? `${nascita[2]}-${nascita[1].padStart(2, '0')}-${nascita[0].padStart(2, '0')}` : ''
  const capOk = CIFRE[paese] ? cap.length === CIFRE[paese] : cap.trim().length >= 2
  async function creaAccount() {
    if (pw.length < 8 || invio) return
    setInvio(true); setErr('')
    const r = await api({ action: 'registra-codice', biglietto, nome: nome.trim(), cognome: cognome.trim(), nascita: nascitaIso, paese, cap: cap.trim(), password: pw, lang, origine }).catch(() => null)
    setInvio(false)
    if (!r?.ok || !r.d.token) { setErr(String(r?.d?.error || t.errGen)); return }
    ricorda('codice', `${nome.trim()} ${cognome.trim()}`)
    onEntrato(String(r.d.token), String(r.d.nome || ''), true)
    setPasso('tessera')
  }
  const suggeriti = useMemo(() => (altro && !nomiPaesi[paese] ? [] : cercaPaesi(altro, lang)), [altro, lang, paese])
  const fissi = ['CH', 'DE', 'IT']
  const altroScelto = !fissi.includes(paese)

  // stile A «Morbido» (Cirano, 09.12.2026): bordo sottile, bordo menta al clic, tre grandezze di testo
  const campo = 'w-full rounded-xl border border-[#e5e7eb] bg-white px-4 h-12 font-sans text-[16px] text-[#16181d] placeholder:text-[#8a9099] transition-shadow focus:outline-none focus:border-[#22d3a0] focus:shadow-[0_0_0_4px_rgba(34,211,160,.15)]'
  const etichetta = 'block font-sans text-[13px] font-medium text-[#374151] mb-1.5'
  const cta = 'w-full h-12 rounded-xl font-sans font-medium text-[15px] flex items-center justify-center gap-2.5 transition-colors bg-[#0a7343] text-white hover:bg-[#085f37] disabled:bg-[#dfe4df] disabled:text-[#4a524c] disabled:cursor-not-allowed'
  const titolo = 'font-cooper font-bold text-[24px] leading-tight tracking-[-.01em] text-center text-[#16181d] [text-wrap:balance]'
  const sotto = 'font-sans text-[14px] leading-[1.45] text-center text-[#4b5563] mt-1.5 mb-5'
  const errore = err ? <p className="font-sans text-[14px] text-center text-[#b42318] mt-3" role="alert">{err}</p> : null
  const spin = <span className="w-[18px] h-[18px] rounded-full border-[2.5px] border-white/35 border-t-white animate-spin" aria-hidden />
  const spunta = <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><path d="M5 10l3 3 7-7" fill="none" stroke="#fff" strokeWidth="2.6" /></svg>
  const numPasso = ({ nome: 1, data: 2, luogo: 3, password: 4 } as Record<string, number>)[passo]

  // indietro: cerchio arancione con la scritta accanto (Cirano, 30.11.2026)
  const testata = numPasso && PREC[passo] ? (
    <button type="button" onClick={() => setPasso(PREC[passo]!)} className="flex items-center gap-2 mb-3 font-sans text-[13px] font-semibold text-[#c2410c] hover:text-[#9a3412]">
      <span className="w-8 h-8 rounded-full bg-[#f97316] text-white flex items-center justify-center" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 20 20"><path d="M12.5 4.5L7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
      </span>{t.indietro}
    </button>
  ) : null

  // «Ultimo usato» a cavallo del bordo in alto a destra (come Vercel e Supabase): la scritta del bottone resta su una riga anche sul telefono
  const etichettaUltimo = <span className="absolute -top-2.5 right-3 rounded-full bg-[#0b6b3a] px-2 py-0.5 font-sans text-[10.5px] font-bold uppercase tracking-[.06em] text-white whitespace-nowrap shadow-sm">{t.ultimo}</span>
  const bottoneSocial = (p: { id: string; nome: string; icona: React.ReactNode }, ultimo: boolean) => (
    <a key={p.id} href={linkSocial(p.id)} onClick={() => ricorda(p.id)}
      className={`relative flex min-w-0 items-center gap-3 h-12 rounded-xl bg-white px-4 font-sans font-medium text-[15px] text-[#16181d] hover:bg-[#f9fafb] ${ultimo ? 'border-2 border-[#0a7343]' : 'border border-[#e5e7eb]'}`}>
      {p.icona}<span className="min-w-0 flex-1 truncate text-left whitespace-nowrap">{t.con(p.nome)}</span>{ultimo && etichettaUltimo}
    </a>
  )
  const legale = (
    <p className="font-sans text-[12px] leading-5 text-center text-[#6b7280] mt-5">
      {t.legale[0]}<a href={`${pre}/condizioni`} target="_blank" rel="noopener" className="text-[#374151] underline underline-offset-2">{t.legale[1]}</a>{t.legale[2]}<a href={`${pre}/privacy`} target="_blank" rel="noopener" className="text-[#374151] underline underline-offset-2">{t.legale[3]}</a>{t.legale[4]}
    </p>
  )

  if (passo === 'email') return (
    <div>
      {!senzaTitolo && <><h2 className={titolo}>{t.h1}</h2>
      <p className={sotto}>{t.s1}</p></>}
      {social.length > 0 && <>
        <div className="grid grid-cols-1 gap-3 pt-1">
          {iconeSocial.filter(p => social.includes(p.id)).map(p => bottoneSocial(p, ricordo?.metodo === p.id))}
        </div>
        <div className="flex items-center gap-3 my-5 font-sans text-[13px] text-[#6b7280] whitespace-nowrap"><span className="h-px flex-1 bg-[#e5e7eb]" />{t.oppure}<span className="h-px flex-1 bg-[#e5e7eb]" /></div>
      </>}
      <form onSubmit={e => { e.preventDefault(); inviaEmail() }} noValidate>
        <label className={etichetta} htmlFor="acc-email">{t.email}</label>
        <input id="acc-email" value={email} onChange={e => { setEmail(e.target.value); setErr('') }} type="email" autoComplete="email" placeholder={t.phEmail} className={campo} autoFocus />
        <div ref={tsRef} className="flex justify-center [&:not(:empty)]:mt-3" />
        {errore}
        <button type="submit" disabled={invio || !EMAIL_RE.test(email.trim())} className={`${cta} mt-2`}>{invio ? spin : null}{t.ricevi}</button>
      </form>
      {/* la password come secondo bottone, si vede subito (stile A, 09.12.2026) */}
      <button type="button" onClick={() => setPasso('login')} className="mt-5 w-full h-12 rounded-xl border border-[#e5e7eb] bg-white font-sans font-medium text-[15px] text-[#16181d] hover:bg-[#f9fafb]">{t.giaPw}</button>
      {legale}
    </div>
  )

  if (passo === 'torna') {
    // Chi torna: email ricordata e i modi di entrare, l'ultimo usato in cima con il bordo e l'etichetta
    type Metodo = { id: string; el: (ultimo: boolean) => React.ReactNode }
    const voce = 'relative flex w-full min-w-0 items-center gap-3 h-[52px] rounded-xl bg-white px-4 font-sans font-semibold text-[15px] text-[#141814] hover:bg-[#f5f7f5] disabled:opacity-50'
    const metodi: Metodo[] = [
      { id: 'codice', el: u => <button key="codice" type="button" disabled={invio} onClick={() => mandaCodice()} className={`${voce} ${u ? 'border-2 border-[#0b6b3a]' : 'border border-[#dfe4df]'}`}>{icMail}<span className="min-w-0 flex-1 truncate text-left whitespace-nowrap">{t.mandaCodiceEmail}</span>{u && etichettaUltimo}</button> },
      ...iconeSocial.filter(p => social.includes(p.id)).map(p => ({ id: p.id, el: (u: boolean) => bottoneSocial(p, u) })),
      { id: 'password', el: u => <button key="password" type="button" onClick={() => setPasso('login')} className={`${voce} ${u ? 'border-2 border-[#0b6b3a]' : 'border border-[#dfe4df]'}`}>{icLucchetto}<span className="min-w-0 flex-1 truncate text-left whitespace-nowrap">{t.entraPw}</span>{u && etichettaUltimo}</button> },
    ]
    const primo = metodi.find(m => m.id === ricordo?.metodo)
    const ordinati = primo ? [primo, ...metodi.filter(m => m !== primo)] : metodi
    const nomeBreve = (ricordo?.nome || '').trim().split(/\s+/)[0]
    return (
      <div>
        <h2 className={titolo}>{nomeBreve ? t.bentornatoNome(nomeBreve) : t.bentornato}</h2>
        <div className="text-center mt-3 mb-4"><span className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#f5f7f5] pl-3.5 pr-1.5 py-1.5 font-sans text-[14px] text-[#141814]"><span className="min-w-0 truncate">{email.trim()}</span><button type="button" onClick={() => { setEmail(''); setPasso('email') }} className="shrink-0 font-semibold text-[#0e8a4b] px-2">{t.cambia}</button></span></div>
        <div className="grid grid-cols-1 gap-3 pt-1">{ordinati.map(m => m.el(m === primo))}</div>
        <div ref={tsRef} className="flex justify-center [&:not(:empty)]:mt-3" />
        {errore}
        <p className="font-sans text-[13px] text-center text-[#4a524c] mt-4">{t.notaCodice}</p>
      </div>
    )
  }

  if (passo === 'login') return (
    <div>
      <h2 className={titolo}>{t.entraPw}</h2>
      <form onSubmit={e => { e.preventDefault(); accedi() }} noValidate className="mt-4">
        {ricordo?.email && email.trim() === ricordo.email ? (
          <div className="text-center mb-4"><span className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#f5f7f5] pl-3.5 pr-1.5 py-1.5 font-sans text-[14px] text-[#141814]"><span className="min-w-0 truncate">{email.trim()}</span><button type="button" onClick={() => { setEmail(''); setPasso('email') }} className="shrink-0 font-semibold text-[#0e8a4b] px-2">{t.cambia}</button></span></div>
        ) : (
          <div className="mb-3">
            <label className={etichetta} htmlFor="acc-email-pw">{t.email}</label>
            <input id="acc-email-pw" value={email} onChange={e => { setEmail(e.target.value); setErr('') }} type="email" autoComplete="email" placeholder={t.phEmail} className={campo} autoFocus={!email} />
          </div>
        )}
        <label className={etichetta} htmlFor="acc-pw">{t.password}</label>
        <div className="relative">
          <input id="acc-pw" value={pw} onChange={e => { setPw(e.target.value); setErr('') }} type={vedi ? 'text' : 'password'} autoComplete="current-password" className={`${campo} pr-24 ${err ? '!border-[#b42318]' : ''}`} autoFocus={!!email} />
          <button type="button" onClick={() => setVedi(v => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-2 font-sans text-[13.5px] font-semibold text-[#0e8a4b]">{vedi ? t.nascondi : t.mostra}</button>
        </div>
        <div ref={tsRef} className="flex justify-center [&:not(:empty)]:mt-3" />
        {errore}
        <button type="submit" disabled={!pw || !EMAIL_RE.test(email.trim()) || invio} className={`${cta} mt-4`}>{invio ? spin : null}{t.accedi}</button>
      </form>
      <p className="font-sans text-[14px] text-center text-[#4a524c] mt-4 whitespace-nowrap">{t.dimenticata} <button type="button" disabled={invio || !EMAIL_RE.test(email.trim())} onClick={() => mandaCodice()} className="font-semibold text-[#0e8a4b] disabled:opacity-50">{t.riceviCodice}</button></p>
    </div>
  )

  if (passo === 'codice') return (
    <div>
      <h2 className={titolo}>{t.h2}</h2>
      <p className={sotto}>{t.s2} <b className="text-[#141814] break-all">{email.trim()}</b></p>
      <div className="flex justify-center gap-2">
        {cifre.map((c, i) => (
          <input key={i} ref={el => { refCifre.current[i] = el }} value={c} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={i === 0 ? 6 : 1} aria-label={`${i + 1}`}
            disabled={stato === 'carica' || stato === 'ok'} onChange={e => scriviCifra(i, e.target.value)}
            onKeyDown={e => { if (e.key === 'Backspace' && !c && i > 0) refCifre.current[i - 1]?.focus() }}
            onPaste={e => { const d = e.clipboardData.getData('text').replace(/\D/g, ''); if (d.length >= 6) { e.preventDefault(); scriviCifra(0, d) } }}
            className={`w-[46px] h-[56px] text-center font-sans font-bold text-[22px] rounded-xl border-[1.5px] text-[#141814] transition-colors ${stato === 'ok' || stato === 'carica' ? 'border-[#0e8a4b] bg-[#e6f3ec]' : stato === 'no' ? 'border-[#b42318] bg-[#f5f7f5]' : 'border-[#dfe4df] bg-[#f5f7f5] focus:outline-none focus:border-[#0e8a4b] focus:bg-white'}`} />
        ))}
      </div>
      {errore}
      {info && !err && <p className="font-sans text-[14px] text-center text-[#0e8a4b] font-semibold mt-3">{info}</p>}
      <button type="button" onClick={() => verifica()} disabled={cifre.join('').length !== 6 || stato === 'carica' || stato === 'ok'} className={`${cta} mt-4 ${stato === 'carica' ? '!bg-[#0e8a4b] !text-white' : stato === 'ok' ? '!bg-[#0b6b3a] !text-white' : ''}`}>
        {stato === 'carica' ? <>{spin}{t.verifica}</> : stato === 'ok' ? <>{spunta}{t.corretto}</> : t.entra}
      </button>
      <p className="font-sans text-[13px] text-center text-[#4a524c] mt-4">{t.nonArr} <button type="button" disabled={invio} onClick={() => mandaCodice(true)} className="font-semibold text-[#0e8a4b]">{t.rimanda}</button> · <button type="button" onClick={() => setPasso('email')} className="font-semibold text-[#0e8a4b]">{t.cambiaEmail}</button></p>
    </div>
  )

  if (passo === 'nome') return (
    <form onSubmit={e => { e.preventDefault(); if (nome.trim().length > 1 && cognome.trim().length > 1) setPasso('data') }} noValidate>
      {testata}
      <h2 className={titolo}>{t.h3}</h2>
      <p className={sotto}>{t.s3}</p>
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
        <div><label className={etichetta} htmlFor="acc-nome">{t.nome}</label><input id="acc-nome" value={nome} onChange={e => setNome(e.target.value)} autoComplete="given-name" className={campo} autoFocus /></div>
        <div><label className={etichetta} htmlFor="acc-cognome">{t.cognome}</label><input id="acc-cognome" value={cognome} onChange={e => setCognome(e.target.value)} autoComplete="family-name" className={campo} /></div>
      </div>
      <button type="submit" disabled={!(nome.trim().length > 1 && cognome.trim().length > 1)} className={`${cta} mt-5`}>{t.continua}</button>
    </form>
  )

  if (passo === 'data') return (
    <form onSubmit={e => { e.preventDefault(); if (eta === 'ok') setPasso('luogo') }} noValidate>
      {testata}
      <h2 className={titolo}>{t.h4}</h2>
      <p className={sotto}>{t.s4} <a href={`${pre}/condizioni`} target="_blank" rel="noopener" className="font-semibold text-[#0e8a4b] whitespace-nowrap">{t.cond}</a></p>
      <span className={etichetta}>{t.nascita}</span>
      <div className="grid grid-cols-[1fr_1fr_1.5fr] gap-2.5">
        {[t.gg, t.mm, t.aa].map((ph, i) => (
          <input key={i} ref={el => { refData.current[i] = el }} value={nascita[i]} inputMode="numeric" maxLength={i === 2 ? 4 : 2} placeholder={ph} aria-label={ph} autoFocus={i === 0}
            autoComplete={['bday-day', 'bday-month', 'bday-year'][i]}
            onChange={e => { const v = e.target.value.replace(/\D/g, ''); const n = [...nascita]; n[i] = v; setNascita(n); if (v.length === (i === 2 ? 4 : 2) && i < 2) refData.current[i + 1]?.focus() }}
            className={`${campo} text-center`} />
        ))}
      </div>
      {eta && eta !== 'ok' && <p className="font-sans text-[14px] text-center text-[#b42318] mt-3" role="alert">{eta === 'min' ? t.minore : t.dataNo}</p>}
      <button type="submit" disabled={eta !== 'ok'} className={`${cta} mt-5`}>{t.continua}</button>
    </form>
  )

  if (passo === 'luogo') return (
    <form onSubmit={e => { e.preventDefault(); if (capOk) setPasso('password') }} noValidate>
      {testata}
      <h2 className={titolo}>{t.h5}</h2>
      <p className={sotto}>{t.s5}</p>
      <span className={etichetta}>{t.paese}</span>
      <div className="grid grid-cols-2 min-[460px]:grid-cols-4 gap-2 mb-4">
        {fissi.map(c => (
          <button key={c} type="button" onClick={() => { setPaese(c); setAltro(''); setCap('') }}
            className={`h-[46px] rounded-xl border-[1.5px] font-sans font-semibold text-[14px] px-1.5 truncate ${paese === c ? 'border-[#0e8a4b] bg-[#e6f3ec] text-[#0b6b3a]' : 'border-[#dfe4df] bg-[#f5f7f5] text-[#141814]'}`}>{nomiPaesi[c][lang]}</button>
        ))}
        <div className="relative min-w-0">
          <input value={altroScelto && !altro ? nomiPaesi[paese]?.[lang] || '' : altro} placeholder={t.altro} autoComplete="off" aria-label={t.paese}
            onChange={e => { setAltro(e.target.value); if (!altroScelto) return; setPaese('CH') }}
            onFocus={e => e.target.select()}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); const s = cercaPaesi(altro, lang)[0]; if (s) { setPaese(s); setAltro(''); setCap('') } } }}
            className={`w-full h-[46px] rounded-xl border-[1.5px] font-sans font-semibold text-[14px] px-3 ${altroScelto ? 'border-[#0e8a4b] bg-[#e6f3ec] text-[#0b6b3a]' : 'border-[#dfe4df] bg-[#f5f7f5] text-[#141814]'} focus:outline-none focus:border-[#0e8a4b]`} />
          {altro && suggeriti.length > 0 && (
            <div className="absolute right-0 top-[50px] z-10 w-[230px] rounded-xl border border-[#dfe4df] bg-white p-1 shadow-xl">
              {suggeriti.map(c => (
                <button key={c} type="button" onClick={() => { setPaese(c); setAltro(''); setCap('') }} className="block w-full text-left rounded-lg px-3 py-2.5 font-sans text-[14px] font-semibold text-[#141814] hover:bg-[#e6f3ec]">{nomiPaesi[c][lang]}</button>
              ))}
            </div>
          )}
        </div>
      </div>
      <label className={etichetta} htmlFor="acc-cap">{t.cap}</label>
      <input id="acc-cap" value={cap} inputMode={CIFRE[paese] ? 'numeric' : 'text'} maxLength={CIFRE[paese] || 10} placeholder={CIFRE[paese] ? '0'.repeat(CIFRE[paese]) : ''} autoComplete="postal-code"
        onChange={e => setCap(CIFRE[paese] ? e.target.value.replace(/\D/g, '') : e.target.value.toUpperCase())}
        className={`${campo} tracking-[.15em] font-semibold ${capOk ? '!border-[#0e8a4b]' : ''}`} />
      <button type="submit" disabled={!capOk} className={`${cta} mt-5`}>{t.continua}</button>
    </form>
  )

  if (passo === 'password') {
    const forza = (pw.length >= 8 ? 1 : 0) + (/[0-9]/.test(pw) && /[a-zA-Z]/.test(pw) ? 1 : 0) + (pw.length >= 12 || /[^a-zA-Z0-9]/.test(pw) ? 1 : 0)
    const colore = ['#d97706', '#d97706', '#65a30d', '#0e8a4b'][forza]
    return (
      <form onSubmit={e => { e.preventDefault(); creaAccount() }} noValidate>
        {testata}
        <h2 className={titolo}>{t.h6}</h2>
        <p className={sotto}>{t.s6}</p>
        <label className={etichetta} htmlFor="acc-npw">{t.password}</label>
        <div className="relative">
          <input id="acc-npw" value={pw} onChange={e => { setPw(e.target.value); setErr('') }} type={vedi ? 'text' : 'password'} autoComplete="new-password" placeholder={t.minimo} className={`${campo} pr-24`} autoFocus />
          <button type="button" onClick={() => setVedi(v => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-2 font-sans text-[13.5px] font-semibold text-[#0e8a4b]">{vedi ? t.nascondi : t.mostra}</button>
        </div>
        <div className="grid grid-cols-3 gap-1.5 mt-2" aria-hidden>{[0, 1, 2].map(i => <i key={i} className="h-1 rounded" style={{ background: pw && i < Math.max(1, forza) ? colore : '#dfe4df' }} />)}</div>
        {errore}
        <button type="submit" disabled={pw.length < 8 || invio} className={`${cta} mt-5`}>{invio ? spin : null}{t.crea}</button>
      </form>
    )
  }

  // tessera: offerta della membership dopo la registrazione
  const L = t.liv[livello]
  return (
    <div>
      <h2 className={titolo}>{t.ciao(nome.trim())}</h2>
      <p className={sotto}>{t.attivo}</p>
      <div className="rounded-2xl p-6 mb-3.5" style={{ background: 'radial-gradient(120% 90% at 50% 0%,#2a2f2c,#0e110f)' }}>
        <div className="relative overflow-hidden mx-auto max-w-[280px] aspect-[1.586] rounded-[14px] px-[18px] py-4 flex flex-col justify-between shadow-[0_18px_40px_rgba(0,0,0,.55)] transition-[background] duration-500"
          style={{ background: METALLO[livello], color: INCHIOSTRO[livello] }}>
          <div className="flex justify-between items-center font-sans text-[10.5px] font-bold tracking-[.2em] uppercase"><span className="normal-case tracking-normal text-[15px] italic font-semibold">tuttoItalia.ch</span><span>{L[0]}</span></div>
          <div className="w-[38px] h-7 rounded-md" style={{ background: 'linear-gradient(135deg,#e8d9a8,#a8925a)' }} />
          <div className="font-sans font-bold text-[18px] tracking-[.08em] uppercase">{`${nome.trim()} ${cognome.trim()}`}<small className="block font-medium text-[10.5px] tracking-normal normal-case opacity-80 mt-0.5">{t.dal} {new Date().getFullYear()}</small></div>
        </div>
      </div>
      <div className="flex justify-center gap-2 mb-2.5 flex-wrap">
        {(Object.keys(PREZZO) as Livello[]).map(k => (
          <button key={k} type="button" onClick={() => setLivello(k)} className={`flex items-center gap-2 h-9 px-3.5 rounded-full border-[1.5px] font-sans font-semibold text-[13.5px] ${k === livello ? 'border-[#141814] text-[#141814]' : 'border-[#dfe4df] text-[#4a524c]'}`}>
            <i className="w-3 h-3 rounded-full" style={{ background: { bronzo: '#b87333', argento: '#c0c4c8', oro: '#d4a72c' }[k] }} />{t.liv[k][0]}
          </button>
        ))}
      </div>
      <p className="font-sans text-[14px] leading-5 text-center text-[#4a524c] mb-4 min-h-[40px]">{L[1]}</p>
      <a href={`${pre}/membri`} className="w-full h-[52px] rounded-xl font-sans font-bold text-[16px] flex items-center justify-center bg-[#141814] text-white hover:bg-[#2a302b] px-3 text-center">{t.diventa(L[0])}</a>
      <p className="font-sans text-[13px] text-center text-[#4a524c] mt-2">{t.poi(PREZZO[livello])}</p>
      <button type="button" onClick={onChiudi} className="block w-full text-center mt-3 font-sans font-semibold text-[14px] text-[#4a524c]">{t.dopo}</button>
    </div>
  )
}
