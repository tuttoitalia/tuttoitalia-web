'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, type Lang } from '@/lib/i18n'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { caricaFoto } from '@/lib/community'

// «Segnala un evento e vinci 2 biglietti»: il membro del sito segnala un evento che non abbiamo ancora.
// Regole come su Base44 (concorsi.tuttoitalia.ch/segnalaevento): serve l'account, la data non puo'
// essere passata, il primo che segnala un evento non ancora noto vince 2 biglietti, il sistema avvisa
// chi arriva dopo. Dati: my.tuttoitalia.ch/api/pubblico/segnalazioni. Gestione: /admin/eventi/segnalazioni.
const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

export const ORARI = ['14:00', '15:00', '16:00', '17:00', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00']
const NON_LO_SO = 'Non lo so / Altro'
const PAESI: { v: string; t: Record<Lang, string> }[] = [
  { v: 'Svizzera', t: { it: 'Svizzera', de: 'Schweiz', fr: 'Suisse', en: 'Switzerland' } },
  { v: 'Italia', t: { it: 'Italia', de: 'Italien', fr: 'Italie', en: 'Italy' } },
  { v: 'Germania', t: { it: 'Germania', de: 'Deutschland', fr: 'Allemagne', en: 'Germany' } },
  { v: 'Austria', t: { it: 'Austria', de: 'Österreich', fr: 'Autriche', en: 'Austria' } },
  { v: 'Francia', t: { it: 'Francia', de: 'Frankreich', fr: 'France', en: 'France' } },
  { v: 'Liechtenstein', t: { it: 'Liechtenstein', de: 'Liechtenstein', fr: 'Liechtenstein', en: 'Liechtenstein' } },
  { v: 'Altro', t: { it: 'Altro paese', de: 'Anderes Land', fr: 'Autre pays', en: 'Other country' } },
]
const CITTA_CH = ['Zurigo', 'Basilea', 'Berna', 'Ginevra', 'Losanna', 'Lugano', 'Locarno', 'Bellinzona', 'Lucerna', 'San Gallo', 'Winterthur', 'Baden', 'Aarau', 'Olten', 'Soletta', 'Bienne', 'Friburgo', 'Neuchâtel', 'Sion', 'Montreux', 'Thun', 'Zugo', 'Coira', 'Sciaffusa', 'Rapperswil', 'Wettingen', 'Frauenfeld', 'Kreuzlingen', 'Arbon', 'Mendrisio', 'Chiasso']

const T: Record<Lang, Record<string, string>> = {
  it: {
    titolo: 'Segnala un evento che manca e se sei il primo vinci 2 biglietti',
    intro: 'Conosci un evento italiano che non è ancora nel nostro calendario? Segnalacelo qui sotto.',
    premio: 'Vinci i 2 biglietti omaggio solo se sei il primo utente a segnalarcelo e se tuttoItalia non conosceva ancora l\'evento.',
    come: 'Come funziona', step1: 'Segnala un evento che non conosciamo ancora.', step2: 'Se sei il primo a segnalarlo, vinci 2 biglietti omaggio.', step3: 'Segui lo stato delle tue segnalazioni qui sotto o nel tuo account.',
    regole: 'Regole di partecipazione',
    regola1: 'L\'evento non deve essere già conosciuto da tuttoItalia né presente nel calendario eventi.',
    regola2: 'Se l\'evento viene segnalato da più utenti, i 2 biglietti vanno al più veloce: il sistema riconosce le segnalazioni dello stesso evento e lo mostra con un avviso.',
    serveAccount: 'Per segnalare un evento serve un account tuttoItalia (è gratis).', registrati: 'Registrati gratis', accedi: 'Accedi',
    notaAccount: 'Con l\'account puoi anche partecipare ai concorsi e salvare gli articoli che ti interessano.',
    nome: 'Nome evento', data: 'Data evento', orario: 'Orario evento', scegliOrario: 'Seleziona orario', nonLoSo: 'Non lo so / Altro',
    paese: 'Paese', citta: 'Città', cittaPh: 'Inizia a digitare (es. Zur...)', venue: 'Venue (palazzetto, club, teatro...)', venuePh: 'Hallenstadion',
    fonte: 'Fonte', fontePh: 'Dove hai visto questo evento? (Facebook, sito dell\'artista, link ai biglietti...)',
    foto: 'Foto (screenshot, locandine)', fotoDesc: 'Facoltative, fino a 6.', aggiungiFoto: 'Aggiungi foto', caricamento: 'Caricamento...', rimuovi: 'Rimuovi',
    invia: 'Invia segnalazione', invio: 'Invio in corso...',
    errNome: 'Il nome dell\'evento è obbligatorio.', errData: 'La data dell\'evento è obbligatoria.', errPassata: 'La data dell\'evento non può essere nel passato. Verifica di aver inserito l\'anno corretto.', errCitta: 'La città è obbligatoria.', errGen: 'Qualcosa non ha funzionato, riprova.',
    okTitolo: 'Segnalazione inviata!', okPrimo: 'Grazie, sei stato il primo! La verifichiamo al più presto: se l\'evento non ci era già noto, i 2 biglietti omaggio sono tuoi.',
    okDoppione: 'Attenzione: altri utenti hanno segnalato un evento simile, quindi faremo una verifica accurata confrontando le segnalazioni.',
    okCalendario: 'Attenzione: un evento simile risulta già nel nostro calendario in quella data. Lo verifichiamo comunque, ma il premio vale solo per gli eventi che non conoscevamo.',
    ok48: 'Controlla lo stato della segnalazione qui sotto o nel tuo account nelle prossime 48 ore.', altra: 'Segnala un altro evento',
    mie: 'Le tue segnalazioni', nessuna: 'Non hai ancora segnalato nessun evento.',
    stAttesa: 'In verifica', stPremiata: 'Hai vinto 2 biglietti omaggio! Ti scriviamo all\'email del tuo account per la consegna.', stRifiutata: 'Non premiata', motivo: 'Motivo',
    segnalataIl: 'segnalata il',
  },
  de: {
    titolo: 'Melde einen fehlenden Event und gewinne als Erster 2 Tickets',
    intro: 'Kennst du ein italienisches Event, das noch nicht in unserem Kalender steht? Melde es uns hier.',
    premio: 'Die 2 Freikarten gewinnst du nur, wenn du es uns als Erster meldest und tuttoItalia den Event noch nicht kannte.',
    come: 'So funktioniert\'s', step1: 'Melde ein Event, das wir noch nicht kennen.', step2: 'Wenn du es als Erster meldest, gewinnst du 2 Freikarten.', step3: 'Verfolge den Status deiner Meldungen hier unten oder in deinem Konto.',
    regole: 'Teilnahmeregeln',
    regola1: 'Das Event darf tuttoItalia nicht bekannt sein und nicht im Veranstaltungskalender stehen.',
    regola2: 'Wird das Event von mehreren Nutzern gemeldet, gehen die 2 Tickets an den Schnellsten: Das System erkennt Meldungen zum selben Event und zeigt einen Hinweis.',
    serveAccount: 'Um ein Event zu melden, brauchst du ein tuttoItalia-Konto (kostenlos).', registrati: 'Kostenlos registrieren', accedi: 'Anmelden',
    notaAccount: 'Mit dem Konto kannst du auch an Gewinnspielen teilnehmen und Artikel speichern.',
    nome: 'Eventname', data: 'Eventdatum', orario: 'Uhrzeit', scegliOrario: 'Uhrzeit wählen', nonLoSo: 'Weiss ich nicht / Andere',
    paese: 'Land', citta: 'Stadt', cittaPh: 'Tippe den Anfang ein (z.B. Zür...)', venue: 'Venue (Halle, Club, Theater...)', venuePh: 'Hallenstadion',
    fonte: 'Quelle', fontePh: 'Wo hast du dieses Event gesehen? (Facebook, Website des Künstlers, Ticketlink...)',
    foto: 'Fotos (Screenshots, Plakate)', fotoDesc: 'Freiwillig, bis zu 6.', aggiungiFoto: 'Foto hinzufügen', caricamento: 'Wird hochgeladen...', rimuovi: 'Entfernen',
    invia: 'Meldung senden', invio: 'Wird gesendet...',
    errNome: 'Der Eventname ist erforderlich.', errData: 'Das Eventdatum ist erforderlich.', errPassata: 'Das Eventdatum darf nicht in der Vergangenheit liegen. Bitte überprüfe das Jahr.', errCitta: 'Die Stadt ist erforderlich.', errGen: 'Etwas ist schiefgelaufen, versuch es erneut.',
    okTitolo: 'Meldung gesendet!', okPrimo: 'Danke, du warst der Erste! Wir prüfen sie so schnell wie möglich: War uns das Event noch nicht bekannt, gehören die 2 Freikarten dir.',
    okDoppione: 'Achtung: Andere Nutzer haben ein ähnliches Event gemeldet. Wir prüfen die Meldungen deshalb genau.',
    okCalendario: 'Achtung: Ein ähnliches Event steht an diesem Datum bereits in unserem Kalender. Wir prüfen es trotzdem, der Preis gilt aber nur für Events, die wir noch nicht kannten.',
    ok48: 'Prüfe den Status deiner Meldung hier unten oder in deinem Konto in den nächsten 48 Stunden.', altra: 'Ein weiteres Event melden',
    mie: 'Deine Meldungen', nessuna: 'Du hast noch kein Event gemeldet.',
    stAttesa: 'In Prüfung', stPremiata: 'Du hast 2 Freikarten gewonnen! Wir schreiben dir an die E-Mail deines Kontos.', stRifiutata: 'Nicht prämiert', motivo: 'Grund',
    segnalataIl: 'gemeldet am',
  },
  fr: {
    titolo: 'Signalez un événement manquant: le premier gagne 2 billets',
    intro: 'Vous connaissez un événement italien qui n\'est pas encore dans notre calendrier? Signalez-le ci-dessous.',
    premio: 'Vous gagnez les 2 billets gratuits seulement si vous êtes le premier à nous le signaler et si tuttoItalia ne connaissait pas encore l\'événement.',
    come: 'Comment ça marche', step1: 'Signalez un événement que nous ne connaissons pas encore.', step2: 'Si vous êtes le premier à le signaler, vous gagnez 2 billets gratuits.', step3: 'Suivez le statut de vos signalements ci-dessous ou dans votre compte.',
    regole: 'Règles de participation',
    regola1: 'L\'événement ne doit pas être déjà connu de tuttoItalia ni figurer dans le calendrier.',
    regola2: 'Si plusieurs utilisateurs signalent le même événement, les 2 billets vont au plus rapide: le système reconnaît les signalements du même événement et l\'indique par un avis.',
    serveAccount: 'Pour signaler un événement, il faut un compte tuttoItalia (gratuit).', registrati: 'S\'inscrire gratuitement', accedi: 'Se connecter',
    notaAccount: 'Avec le compte vous pouvez aussi participer aux concours ou enregistrer des articles.',
    nome: 'Nom de l\'événement', data: 'Date de l\'événement', orario: 'Heure', scegliOrario: 'Choisir l\'heure', nonLoSo: 'Je ne sais pas / Autre',
    paese: 'Pays', citta: 'Ville', cittaPh: 'Commencez à taper (ex. Gen...)', venue: 'Lieu (salle, club, théâtre...)', venuePh: 'Hallenstadion',
    fonte: 'Source', fontePh: 'Où avez-vous vu cet événement? (Facebook, site de l\'artiste, lien billetterie...)',
    foto: 'Photos (captures, affiches)', fotoDesc: 'Facultatives, jusqu\'à 6.', aggiungiFoto: 'Ajouter une photo', caricamento: 'Chargement...', rimuovi: 'Retirer',
    invia: 'Envoyer le signalement', invio: 'Envoi en cours...',
    errNome: 'Le nom de l\'événement est obligatoire.', errData: 'La date de l\'événement est obligatoire.', errPassata: 'La date de l\'événement ne peut pas être dans le passé. Vérifiez l\'année saisie.', errCitta: 'La ville est obligatoire.', errGen: 'Une erreur s\'est produite, réessayez.',
    okTitolo: 'Signalement envoyé!', okPrimo: 'Merci, vous êtes le premier! Nous le vérifions au plus vite: si l\'événement ne nous était pas connu, les 2 billets gratuits sont à vous.',
    okDoppione: 'Attention: d\'autres utilisateurs ont signalé un événement similaire. Nous allons donc comparer attentivement les signalements.',
    okCalendario: 'Attention: un événement similaire figure déjà dans notre calendrier à cette date. Nous le vérifions quand même, mais le prix ne vaut que pour les événements que nous ne connaissions pas.',
    ok48: 'Vérifiez le statut de votre signalement ci-dessous ou dans votre compte dans les 48 prochaines heures.', altra: 'Signaler un autre événement',
    mie: 'Vos signalements', nessuna: 'Vous n\'avez encore signalé aucun événement.',
    stAttesa: 'En vérification', stPremiata: 'Vous avez gagné 2 billets gratuits! Nous vous écrivons à l\'e-mail de votre compte.', stRifiutata: 'Non primé', motivo: 'Motif',
    segnalataIl: 'signalé le',
  },
  en: {
    titolo: 'Report a missing event: be the first and win 2 tickets',
    intro: 'Do you know an Italian event that is not yet in our calendar? Report it to us below.',
    premio: 'You win the 2 complimentary tickets only if you are the first user to report it and tuttoItalia did not already know about the event.',
    come: 'How it works', step1: 'Report an event we don\'t know about yet.', step2: 'If you are the first to report it, you win 2 complimentary tickets.', step3: 'Follow the status of your reports below or in your account.',
    regole: 'Participation rules',
    regola1: 'The event must not already be known to tuttoItalia or listed in the events calendar.',
    regola2: 'If several users report the same event, the 2 tickets go to the fastest: the system recognises reports of the same event and shows a notice.',
    serveAccount: 'To report an event you need a tuttoItalia account (it\'s free).', registrati: 'Sign up for free', accedi: 'Log in',
    notaAccount: 'With an account you can also enter contests or save articles.',
    nome: 'Event name', data: 'Event date', orario: 'Event time', scegliOrario: 'Select time', nonLoSo: 'I don\'t know / Other',
    paese: 'Country', citta: 'City', cittaPh: 'Start typing (e.g. Zur...)', venue: 'Venue (arena, club, theatre...)', venuePh: 'Hallenstadion',
    fonte: 'Source', fontePh: 'Where did you see this event? (Facebook, artist website, ticket link...)',
    foto: 'Photos (screenshots, posters)', fotoDesc: 'Optional, up to 6.', aggiungiFoto: 'Add photo', caricamento: 'Uploading...', rimuovi: 'Remove',
    invia: 'Send report', invio: 'Sending...',
    errNome: 'Event name is required.', errData: 'Event date is required.', errPassata: 'The event date cannot be in the past. Please check the year.', errCitta: 'City is required.', errGen: 'Something went wrong, please try again.',
    okTitolo: 'Report sent!', okPrimo: 'Thank you, you were the first! We will check it as soon as possible: if the event was not already known to us, the 2 complimentary tickets are yours.',
    okDoppione: 'Please note: other users have reported a similar event, so we will compare the reports carefully.',
    okCalendario: 'Please note: a similar event is already in our calendar on that date. We will check it anyway, but the prize only applies to events we did not know about.',
    ok48: 'Check the status of your report below or in your account within the next 48 hours.', altra: 'Report another event',
    mie: 'Your reports', nessuna: 'You haven\'t reported any events yet.',
    stAttesa: 'Being checked', stPremiata: 'You won 2 complimentary tickets! We will write to your account email.', stRifiutata: 'Not awarded', motivo: 'Reason',
    segnalataIl: 'reported on',
  },
}

type Segnalazione = { id: string; nome_evento: string; data_evento: string | null; orario: string | null; citta: string | null; venue: string | null; stato: string; note_admin: string | null; premiata: boolean; created_at: string }
type Esito = 'primo' | 'doppione' | 'in_calendario'

const oggi = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(new Date())
const dataLocale = (d: string | null | undefined, lang: Lang) => d ? new Date(d.length <= 10 ? d + 'T12:00:00' : d).toLocaleDateString(lang === 'en' ? 'en-GB' : `${lang}-CH`, { day: '2-digit', month: 'short', year: 'numeric' }) : ''
const accedi = (modo: 'login' | 'registra') => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: modo }))
const campo = 'w-full rounded-xl border border-line bg-card px-3 py-2.5 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
const etichetta = 'block font-sans text-[14px] font-semibold text-ink mb-1'
const bottone = 'rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-5 py-2.5 disabled:opacity-50'
const vuoto = { nome_evento: '', data_evento: '', orario: '', paese: 'Svizzera', citta: '', venue: '', fonte: '' }

async function chiama(metodo: 'GET' | 'POST', body?: unknown) {
  const m = leggiMembro()
  if (!m) { accedi('login'); throw new Error('no-auth') }
  const r = await fetch(`${ADMIN}/api/pubblico/segnalazioni`, {
    method: metodo, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${m.token}` },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (r.status === 401) { salvaMembro(null); throw new Error('no-auth') }
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'errore')
  return j
}

export default function SegnalaEvento() {
  const lang = (langFromPath(usePathname() || '/') as Lang) || 'it'
  const t = T[lang] || T.it
  const [membro, setMembro] = useState<Membro>(null)
  const [pronto, setPronto] = useState(false)
  const [f, setF] = useState(vuoto)
  const [foto, setFoto] = useState<string[]>([])
  const [caricando, setCaricando] = useState(false)
  const [invio, setInvio] = useState(false)
  const [errori, setErrori] = useState<Record<string, string>>({})
  const [errore, setErrore] = useState('')
  const [esito, setEsito] = useState<Esito | null>(null)
  const [giro, setGiro] = useState(0) // ricarica l'elenco dopo un invio

  useEffect(() => {
    const agg = () => { setMembro(leggiMembro()); setPronto(true) }
    agg()
    window.addEventListener('membro', agg)
    return () => window.removeEventListener('membro', agg)
  }, [])

  const set = (k: keyof typeof vuoto, v: string) => { setF(p => ({ ...p, [k]: v })); setErrori(e => ({ ...e, [k]: '' })) }

  async function aggiungiFoto(files: FileList | null) {
    if (!files?.length) return
    setCaricando(true); setErrore('')
    try {
      for (const file of Array.from(files).slice(0, 6 - foto.length)) {
        const url = await caricaFoto(file, 'segnalazioni')
        setFoto(p => [...p, url].slice(0, 6))
      }
    } catch (e) { setErrore(e instanceof Error && e.message !== 'foto' ? e.message : t.errGen) } finally { setCaricando(false) }
  }

  async function invia(e: FormEvent) {
    e.preventDefault()
    const err: Record<string, string> = {}
    if (!f.nome_evento.trim()) err.nome_evento = t.errNome
    if (!f.data_evento) err.data_evento = t.errData
    else if (f.data_evento < oggi()) err.data_evento = t.errPassata
    if (!f.citta.trim()) err.citta = t.errCitta
    setErrori(err)
    if (Object.values(err).some(Boolean)) return
    setInvio(true); setErrore('')
    try {
      const r = await chiama('POST', { ...f, orario: f.orario || null, foto_urls: foto })
      setEsito(r.esito as Esito)
      setGiro(g => g + 1)
    } catch (e) {
      if (!(e instanceof Error && e.message === 'no-auth')) setErrore(e instanceof Error ? e.message : t.errGen)
    } finally { setInvio(false) }
  }

  function nuova() { setF(vuoto); setFoto([]); setErrori({}); setEsito(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <div className="container-tt py-10 max-w-[900px]">
      <h1 className="font-cooper font-bold text-ink text-[28px] sm:text-[38px] leading-tight">{t.titolo}</h1>
      <p className="font-sans text-[17px] leading-[27px] text-corpo mt-3">{t.intro}</p>
      {/* condizione del premio ben chiara in alto (Cirano, 29.10.2026) */}
      <p className="font-sans text-[16px] leading-[25px] font-semibold text-[#0a7343] dark:text-[#4fd18f] bg-[#e7f3ec] dark:bg-[#0a7343]/20 border border-[#bfe0cc] dark:border-[#0a7343] rounded-[12px] px-4 py-3 mt-4">{t.premio}</p>

      <div className="grid sm:grid-cols-2 gap-4 mt-6">
        <div className="rounded-2xl border border-line bg-card p-5">
          <h2 className="font-cooper font-bold text-ink text-[18px] mb-2">{t.come}</h2>
          <ol className="list-decimal pl-5 space-y-1 font-sans text-[15px] text-corpo">
            <li>{t.step1}</li><li>{t.step2}</li><li>{t.step3}</li>
          </ol>
        </div>
        <div className="rounded-2xl border border-line bg-card p-5">
          <h2 className="font-cooper font-bold text-ink text-[18px] mb-2">{t.regole}</h2>
          <ul className="list-disc pl-5 space-y-1 font-sans text-[15px] text-corpo">
            <li>{t.regola1}</li><li>{t.regola2}</li>
          </ul>
        </div>
      </div>

      {pronto && !membro && (
        <div className="mt-8 rounded-2xl bg-line/40 p-6">
          <p className="text-ink font-semibold">{t.serveAccount}</p>
          <p className="text-corpo text-[15px] mt-1">{t.notaAccount}</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <button type="button" className={bottone} onClick={() => accedi('registra')}>{t.registrati}</button>
            <button type="button" className="rounded-full border border-ink text-ink font-cooper font-semibold text-[15px] px-5 py-2.5" onClick={() => accedi('login')}>{t.accedi}</button>
          </div>
        </div>
      )}

      {membro && esito && (
        <div className={`mt-8 rounded-2xl border p-6 ${esito === 'primo' ? 'border-green-600/40 bg-green-50 dark:bg-green-950/30' : 'border-amber-500/50 bg-amber-50 dark:bg-amber-950/30'}`} role="status">
          <h2 className="font-cooper font-bold text-ink text-[22px]">{t.okTitolo}</h2>
          <p className="font-sans text-[16px] text-ink mt-2">{esito === 'primo' ? t.okPrimo : esito === 'doppione' ? t.okDoppione : t.okCalendario}</p>
          <p className="font-sans text-[15px] text-ink font-semibold mt-2">{t.ok48}</p>
          <button type="button" className={`${bottone} mt-4`} onClick={nuova}>{t.altra}</button>
        </div>
      )}

      {membro && !esito && (
        <form onSubmit={invia} noValidate className="mt-8 rounded-2xl border border-line bg-card p-5 sm:p-7 grid sm:grid-cols-2 gap-x-5 gap-y-4">
          <div className="sm:col-span-2">
            <label className={etichetta} htmlFor="se-nome">{t.nome} *</label>
            <input id="se-nome" className={campo} value={f.nome_evento} onChange={e => set('nome_evento', e.target.value)} maxLength={200} />
            {errori.nome_evento && <p className="text-red-600 text-[14px] mt-1">{errori.nome_evento}</p>}
          </div>
          <div>
            <label className={etichetta} htmlFor="se-data">{t.data} *</label>
            <input id="se-data" type="date" className={campo} min={oggi()} max="2099-12-31" value={f.data_evento} onChange={e => set('data_evento', e.target.value)} />
            {errori.data_evento && <p className="text-red-600 text-[14px] mt-1">{errori.data_evento}</p>}
          </div>
          <div>
            <label className={etichetta} htmlFor="se-ora">{t.orario}</label>
            <select id="se-ora" className={campo} value={f.orario} onChange={e => set('orario', e.target.value)}>
              <option value="">{t.scegliOrario}</option>
              <option value={NON_LO_SO}>{t.nonLoSo}</option>
              {ORARI.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label className={etichetta} htmlFor="se-paese">{t.paese} *</label>
            <select id="se-paese" className={campo} value={f.paese} onChange={e => set('paese', e.target.value)}>
              {PAESI.map(p => <option key={p.v} value={p.v}>{p.t[lang]}</option>)}
            </select>
          </div>
          <div>
            <label className={etichetta} htmlFor="se-citta">{t.citta} *</label>
            <input id="se-citta" className={campo} list={f.paese === 'Svizzera' ? 'se-citta-ch' : undefined} placeholder={t.cittaPh} value={f.citta} onChange={e => set('citta', e.target.value)} maxLength={120} />
            <datalist id="se-citta-ch">{CITTA_CH.map(c => <option key={c} value={c} />)}</datalist>
            {errori.citta && <p className="text-red-600 text-[14px] mt-1">{errori.citta}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className={etichetta} htmlFor="se-venue">{t.venue}</label>
            <input id="se-venue" className={campo} placeholder={t.venuePh} value={f.venue} onChange={e => set('venue', e.target.value)} maxLength={160} />
          </div>
          <div className="sm:col-span-2">
            <label className={etichetta} htmlFor="se-fonte">{t.fonte}</label>
            <textarea id="se-fonte" rows={3} className={campo} placeholder={t.fontePh} value={f.fonte} onChange={e => set('fonte', e.target.value)} maxLength={500} />
          </div>
          <div className="sm:col-span-2">
            <span className={etichetta}>{t.foto}</span>
            <p className="text-corpo text-[14px] mb-2">{t.fotoDesc}</p>
            <div className="flex flex-wrap gap-3">
              {foto.map(u => (
                <div key={u} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt="" className="w-24 h-24 object-cover rounded-xl border border-line" />
                  <button type="button" onClick={() => setFoto(p => p.filter(x => x !== u))} className="absolute -top-2 -right-2 rounded-full bg-ink text-white text-[12px] px-2 py-0.5">{t.rimuovi}</button>
                </div>
              ))}
              {foto.length < 6 && (
                <label className={`w-24 h-24 rounded-xl border-2 border-dashed border-line flex items-center justify-center text-center text-[13px] text-ink cursor-pointer px-1 ${caricando ? 'opacity-60' : 'hover:border-primary'}`}>
                  {caricando ? t.caricamento : t.aggiungiFoto}
                  <input type="file" accept="image/*" multiple className="sr-only" disabled={caricando} onChange={e => { aggiungiFoto(e.target.files); e.target.value = '' }} />
                </label>
              )}
            </div>
          </div>
          {errore && <p className="sm:col-span-2 text-red-600 text-[15px]">{errore}</p>}
          <div className="sm:col-span-2">
            <button type="submit" className={bottone} disabled={invio || caricando}>{invio ? t.invio : t.invia}</button>
          </div>
        </form>
      )}

      {membro && <MieSegnalazioni lang={lang} giro={giro} titolo />}
    </div>
  )
}

/** Elenco delle segnalazioni del membro con lo stato. Usato qui e nell'area account. */
export function MieSegnalazioni({ lang, giro = 0, titolo = false }: { lang: Lang; giro?: number; titolo?: boolean }) {
  const t = T[lang] || T.it
  const [lista, setLista] = useState<Segnalazione[] | null>(null)
  const [errore, setErrore] = useState('')
  const carica = useCallback(async () => {
    try { const r = await chiama('GET'); setLista(r.segnalazioni ?? []) } catch (e) { if (!(e instanceof Error && e.message === 'no-auth')) setErrore(t.errGen) }
  }, [t.errGen])
  useEffect(() => { carica() }, [carica, giro])

  return (
    <section className={titolo ? 'mt-10' : ''}>
      {titolo && <h2 className="font-cooper font-bold text-ink text-[22px] mb-3">{t.mie}</h2>}
      {errore && <p className="text-red-600">{errore}</p>}
      {lista && lista.length === 0 && <p className="text-corpo">{t.nessuna}</p>}
      {lista && lista.length > 0 && (
        <div className="divide-y divide-line border-y border-line">
          {lista.map(s => (
            <div key={s.id} className="py-3">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-semibold text-ink">{s.nome_evento}</span>
                <span className="text-corpo text-[14px]">{[dataLocale(s.data_evento, lang), s.citta, s.venue].filter(Boolean).join(' · ')}</span>
              </div>
              <div className="text-[14px] mt-1">
                <span className={s.premiata ? 'text-green-700 dark:text-green-400 font-semibold' : s.stato === 'Rifiutata' ? 'text-ink' : 'text-amber-700 dark:text-amber-400 font-semibold'}>
                  {s.premiata ? t.stPremiata : s.stato === 'Rifiutata' ? t.stRifiutata : t.stAttesa}
                </span>
                {s.stato === 'Rifiutata' && s.note_admin && <span className="text-corpo"> · {t.motivo}: {s.note_admin}</span>}
                <span className="text-corpo"> · {t.segnalataIl} {dataLocale(s.created_at, lang)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
