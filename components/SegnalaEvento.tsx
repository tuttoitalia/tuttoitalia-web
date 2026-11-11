'use client'

import '@/lib/primo-del-mese'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, type Lang } from '@/lib/i18n'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { caricaFoto } from '@/lib/community'
import RecensioneGoogle from '@/components/RecensioneGoogle'
import { eventoPathL, nomeCitta, elencoNomiCitta } from '@/lib/eventi-i18n'
import { nomiSimili, type EventoControllo } from '@/lib/segnalazioni-simili'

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
    dopo: 'Cosa succede dopo l\'invio', tua: 'La tua segnalazione',
    tp1: 'Inviata', tp1d: 'subito, con data e ora', tp2: 'In verifica', tp2d: 'entro 48 ore', tp3: 'Esito', tp3d: 'premiata o non premiata', tp4: 'Biglietti', tp4d: 'via email all\'indirizzo del tuo account',
    fermaCal: 'fermata: evento già in calendario', fermaDop: 'fermata: segnalato prima da un altro utente',
    esPrimoT: 'Segnalazione ricevuta: sei il primo', esPrimo: 'Nessun altro utente l\'ha segnalato prima di te. Entro 48 ore controlliamo che l\'evento non fosse già noto a tuttoItalia: se è così i 2 biglietti sono tuoi.',
    esCalT: 'Questo evento è già nel calendario', esCal: 'L\'evento era già pubblicato su tuttoItalia, quindi questa segnalazione non partecipa al premio. Grazie lo stesso: hai un altro evento che manca?',
    esDopT: 'Un altro utente l\'ha segnalato prima di te', esDop: 'Il premio va al primo che segnala l\'evento. La tua segnalazione resta registrata nel caso la prima non sia valida.',
    piVerifica: 'In verifica', piCal: 'Non premiabile · già in calendario', piDop: 'Secondo arrivato', piPremiata: 'Premiata: 2 biglietti', piRifiutata: 'Non premiata',
    inviataIl: 'Inviata il', ore: 'ore',
    pre: 'Questo evento è già nel nostro calendario:', preDopo: 'Puoi inviarlo lo stesso ma non partecipa al premio.', vedi: 'Vedi la scheda',
    segnalataIl: 'inviata il',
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
    dopo: 'Was nach dem Senden passiert', tua: 'Deine Meldung',
    tp1: 'Gesendet', tp1d: 'sofort, mit Datum und Uhrzeit', tp2: 'In Prüfung', tp2d: 'innerhalb von 48 Stunden', tp3: 'Ergebnis', tp3d: 'prämiert oder nicht prämiert', tp4: 'Tickets', tp4d: 'per E-Mail an die Adresse deines Kontos',
    fermaCal: 'gestoppt: Event schon im Kalender', fermaDop: 'gestoppt: zuerst von einem anderen Nutzer gemeldet',
    esPrimoT: 'Meldung erhalten: Du bist der Erste', esPrimo: 'Kein anderer Nutzer hat es vor dir gemeldet. Innerhalb von 48 Stunden prüfen wir, ob tuttoItalia das Event schon kannte. Wenn nicht, gehören die 2 Tickets dir.',
    esCalT: 'Dieses Event steht schon im Kalender', esCal: 'Das Event war auf tuttoItalia bereits veröffentlicht, deshalb nimmt diese Meldung nicht am Gewinnspiel teil. Trotzdem danke: Kennst du ein anderes fehlendes Event?',
    esDopT: 'Ein anderer Nutzer hat es vor dir gemeldet', esDop: 'Der Preis geht an die erste Meldung. Deine Meldung bleibt gespeichert, falls die erste nicht gültig ist.',
    piVerifica: 'In Prüfung', piCal: 'Nicht prämierbar · schon im Kalender', piDop: 'Zweite Meldung', piPremiata: 'Prämiert: 2 Tickets', piRifiutata: 'Nicht prämiert',
    inviataIl: 'Gesendet am', ore: 'um',
    pre: 'Dieses Event steht schon in unserem Kalender:', preDopo: 'Du kannst es trotzdem senden, es nimmt aber nicht am Gewinnspiel teil.', vedi: 'Zum Event',
    segnalataIl: 'gesendet am',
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
    dopo: 'Ce qui se passe après l\'envoi', tua: 'Votre signalement',
    tp1: 'Envoyé', tp1d: 'tout de suite, avec date et heure', tp2: 'En vérification', tp2d: 'sous 48 heures', tp3: 'Résultat', tp3d: 'primé ou non primé', tp4: 'Billets', tp4d: 'par e-mail à l\'adresse de votre compte',
    fermaCal: 'arrêté: événement déjà au calendrier', fermaDop: 'arrêté: signalé d\'abord par un autre utilisateur',
    esPrimoT: 'Signalement reçu: vous êtes le premier', esPrimo: 'Aucun autre utilisateur ne l\'a signalé avant vous. Sous 48 heures nous vérifions que tuttoItalia ne connaissait pas déjà l\'événement. Si c\'est le cas, les 2 billets sont à vous.',
    esCalT: 'Cet événement est déjà au calendrier', esCal: 'L\'événement était déjà publié sur tuttoItalia, ce signalement ne participe donc pas au concours. Merci quand même: vous connaissez un autre événement manquant?',
    esDopT: 'Un autre utilisateur l\'a signalé avant vous', esDop: 'Le prix va au premier signalement. Le vôtre reste enregistré au cas où le premier ne serait pas valable.',
    piVerifica: 'En vérification', piCal: 'Non primable · déjà au calendrier', piDop: 'Deuxième arrivé', piPremiata: 'Primé: 2 billets', piRifiutata: 'Non primé',
    inviataIl: 'Envoyé le', ore: 'à',
    pre: 'Cet événement est déjà dans notre calendrier:', preDopo: 'Vous pouvez l\'envoyer quand même mais il ne participe pas au concours.', vedi: 'Voir la fiche',
    segnalataIl: 'envoyé le',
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
    dopo: 'What happens after you send it', tua: 'Your report',
    tp1: 'Sent', tp1d: 'right away, with date and time', tp2: 'Being checked', tp2d: 'within 48 hours', tp3: 'Result', tp3d: 'awarded or not awarded', tp4: 'Tickets', tp4d: 'by email to your account address',
    fermaCal: 'stopped: event already in the calendar', fermaDop: 'stopped: reported first by another user',
    esPrimoT: 'Report received: you are the first', esPrimo: 'No other user reported it before you. Within 48 hours we check that tuttoItalia did not already know about the event. If so, the 2 tickets are yours.',
    esCalT: 'This event is already in the calendar', esCal: 'The event was already published on tuttoItalia, so this report does not take part in the prize draw. Thank you anyway: do you know another missing event?',
    esDopT: 'Another user reported it before you', esDop: 'The prize goes to the first report. Yours stays on record in case the first one is not valid.',
    piVerifica: 'Being checked', piCal: 'Not eligible · already in the calendar', piDop: 'Second report', piPremiata: 'Awarded: 2 tickets', piRifiutata: 'Not awarded',
    inviataIl: 'Sent on', ore: 'at',
    pre: 'This event is already in our calendar:', preDopo: 'You can still send it but it does not take part in the prize draw.', vedi: 'See the event',
    segnalataIl: 'sent on',
  },
}

type Esito = 'primo' | 'doppione' | 'in_calendario'
// esito: calcolato dal gestionale per le segnalazioni ancora aperte (null se gia' decise o API vecchia)
type Segnalazione = { id: string; nome_evento: string; data_evento: string | null; orario: string | null; citta: string | null; venue: string | null; stato: string; note_admin: string | null; premiata: boolean; created_at: string; esito?: Esito | null }

const oggi = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich' }).format(new Date())
const dataLocale = (d: string | null | undefined, lang: Lang) => d ? new Date(d.length <= 10 ? d + 'T12:00:00' : d).toLocaleDateString(lang === 'en' ? 'en-GB' : `${lang}-CH`, { day: '2-digit', month: 'short', year: 'numeric' }) : ''
const accedi = (modo: 'login' | 'registra') => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: { modo, motivo: { tipo: 'servizio', s: 'segnala' } } }))
const campo = 'w-full rounded-xl border border-line bg-card px-3 py-2.5 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
const etichetta = 'block font-sans text-[14px] font-semibold text-ink mb-1'
const bottone = 'rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-5 py-2.5 disabled:opacity-50'
// «29.10.2026, ore 16:12» (ora di Zurigo)
const dataOra = (d: string | Date, lang: Lang, ore: string) => {
  const x = typeof d === 'string' ? new Date(d) : d
  const g = x.toLocaleDateString('de-CH', { timeZone: 'Europe/Zurich', day: '2-digit', month: '2-digit', year: 'numeric' })
  const h = x.toLocaleTimeString('de-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' })
  return `${g}, ${ore} ${lang === 'fr' ? h.replace(':', 'h') : h}`
}
const pill = 'inline-flex items-center h-[24px] px-2.5 rounded-full text-[12px] font-bold whitespace-nowrap'
const PILL = {
  verde: `${pill} bg-[#e7f3ec] text-[#0a7343] dark:bg-[#0a7343]/25 dark:text-[#4fd18f]`,
  ambra: `${pill} bg-[#fdf3e1] text-[#9a5b00] dark:bg-amber-900/30 dark:text-amber-300`,
  grigio: `${pill} bg-line/60 text-meta`,
  blu: `${pill} bg-[#e8eef8] text-[#1f4f99] dark:bg-blue-900/30 dark:text-blue-300`,
}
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

export default function SegnalaEvento({ eventi = [] }: { eventi?: EventoControllo[] }) {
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
  const [inviataAlle, setInviataAlle] = useState<Date | null>(null)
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
      setInviataAlle(new Date())
      setGiro(g => g + 1)
    } catch (e) {
      if (!(e instanceof Error && e.message === 'no-auth')) setErrore(e instanceof Error ? e.message : t.errGen)
    } finally { setInvio(false) }
  }

  function nuova() { setF(vuoto); setFoto([]); setErrori({}); setEsito(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  // Avviso PRIMA dell'invio: stesso giorno e nome simile a un evento del calendario (come fa il gestionale dopo)
  const giaInCalendario = f.nome_evento.trim().length >= 3 && f.data_evento
    ? eventi.find(e => e.d === f.data_evento && nomiSimili(e.t, f.nome_evento)) : undefined

  // tappe del percorso: nulla acceso col modulo, poi verde (fatto), «ora» (in corso) o ambra (fermata)
  const tappe: { t: string; d: string; c: '' | 'ok' | 'ora' | 'ko' }[] = [
    { t: t.tp1, d: inviataAlle ? dataOra(inviataAlle, lang, t.ore) : t.tp1d, c: esito ? 'ok' : '' },
    { t: t.tp2, d: esito === 'in_calendario' ? t.fermaCal : esito === 'doppione' ? t.fermaDop : t.tp2d, c: !esito ? '' : esito === 'primo' ? 'ora' : 'ko' },
    { t: t.tp3, d: t.tp3d, c: '' },
    { t: t.tp4, d: t.tp4d, c: '' },
  ]
  const es = esito === 'primo' ? { tit: t.esPrimoT, txt: t.esPrimo, pill: PILL.blu, lab: t.piVerifica, ico: '✓', col: 'bg-[#0a7343]' }
    : esito === 'in_calendario' ? { tit: t.esCalT, txt: t.esCal, pill: PILL.ambra, lab: t.piCal, ico: '!', col: 'bg-[#9a5b00]' }
    : { tit: t.esDopT, txt: t.esDop, pill: PILL.grigio, lab: t.piDop, ico: '2', col: 'bg-meta' }

  return (
    // Design B «percorso a tappe» (Cirano, 29.10.2026): a destra il percorso della segnalazione sempre in vista,
    // a sinistra la regola del premio, poi il modulo o l'esito, poi l'elenco con lo stato di ogni segnalazione.
    <div className="container-tt py-8 sm:py-10">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-x-8 gap-y-6 items-start">
        <div className="min-w-0">
          <h1 className="font-sans font-black text-ink text-[28px] sm:text-[38px] leading-[1.05] tracking-[-.03em] [text-wrap:balance]">{t.titolo}</h1>
          <p className="font-sans text-[16px] sm:text-[17px] leading-[1.5] text-corpo mt-2.5">{t.intro}</p>
          {/* condizione del premio ben chiara in alto (Cirano, 29.10.2026) */}
          <p className="font-sans text-[15.5px] leading-[1.45] font-bold text-ink bg-card border-l-4 border-[#0a7343] rounded-r-[12px] px-4 py-3 mt-4">{t.premio}</p>

          <div className="mt-6">
            {pronto && !membro && (
              <div className="rounded-2xl border border-line bg-card p-6">
                <p className="text-ink font-semibold">{t.serveAccount}</p>
                <p className="text-corpo text-[15px] mt-1">{t.notaAccount}</p>
                <div className="flex flex-wrap gap-3 mt-4">
                  <button type="button" className={bottone} onClick={() => accedi('registra')}>{t.registrati}</button>
                  <button type="button" className="rounded-full border border-ink text-ink font-cooper font-semibold text-[15px] px-5 py-2.5" onClick={() => accedi('login')}>{t.accedi}</button>
                </div>
              </div>
            )}

            {membro && esito && (
              <div className="rounded-2xl border border-line bg-card p-5 sm:p-6 grid gap-2.5" role="status">
                <div className="flex items-center gap-3">
                  <span aria-hidden className={`grid place-items-center w-[30px] h-[30px] rounded-full text-white font-extrabold text-[15px] ${es.col}`}>{es.ico}</span>
                  <span className={es.pill}>{es.lab}</span>
                </div>
                <h2 className="font-sans font-black text-ink text-[21px] sm:text-[23px] tracking-[-.02em] leading-tight">{es.tit}</h2>
                <p className="font-sans text-[15.5px] leading-[1.5] text-corpo">{es.txt}</p>
                {inviataAlle && <p className="font-sans text-[13.5px] text-meta">{t.inviataIl} {dataOra(inviataAlle, lang, t.ore)}</p>}
                {/* recensione su Google dopo la prima segnalazione di un evento (Cirano, 11.11.2026) */}
                {esito === 'primo' && <RecensioneGoogle lang={lang} className="mt-1" />}
                <div className="mt-1.5"><button type="button" className="rounded-full border-[1.5px] border-ink text-ink font-sans font-bold text-[14.5px] px-5 h-[42px]" onClick={nuova}>{t.altra}</button></div>
              </div>
            )}
            {membro && !esito && (
              <form onSubmit={invia} noValidate className="rounded-2xl border border-line bg-card p-5 sm:p-7 grid sm:grid-cols-2 gap-x-5 gap-y-4">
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
                  {/* nomi nella lingua della pagina e, dopo, negli altri modi: si può scrivere Zurigo, Zürich o Zurich (03.11.2026) */}
                  <datalist id="se-citta-ch">{[...new Set([...CITTA_CH.map(c => nomeCitta(c, lang)), ...CITTA_CH.flatMap(elencoNomiCitta)])].map(c => <option key={c} value={c} />)}</datalist>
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
                {giaInCalendario && (
                  <div role="status" className="sm:col-span-2 flex gap-3 items-start rounded-[12px] border border-[#f0d39c] bg-[#fdf3e1] dark:bg-amber-900/25 dark:border-amber-700 px-3.5 py-3 font-sans text-[14.5px] leading-[1.45] text-[#7a4700] dark:text-amber-200">
                    <span aria-hidden className="grid place-items-center shrink-0 w-[26px] h-[26px] rounded-full bg-[#f0d39c] text-[#6e4100] font-extrabold text-[14px]">!</span>
                    <span><b>{t.pre}</b> {[giaInCalendario.t, dataLocale(giaInCalendario.d, lang), giaInCalendario.c, giaInCalendario.v].filter(Boolean).join(', ')}. {t.preDopo}{' '}
                      <a href={eventoPathL(giaInCalendario.s, lang)} className="font-bold underline underline-offset-2">{t.vedi}</a></span>
                  </div>
                )}
                {errore && <p className="sm:col-span-2 text-red-600 text-[15px]">{errore}</p>}
                <div className="sm:col-span-2">
                  <button type="submit" className={bottone} disabled={invio || caricando}>{invio ? t.invio : t.invia}</button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* percorso della segnalazione: su computer resta in vista a destra, sul telefono dopo il modulo */}
        <aside className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-[calc(var(--hdr-h,72px)+16px)] rounded-2xl border border-line bg-card p-5">
          <h2 className="font-sans text-[12px] font-extrabold tracking-[.12em] uppercase text-meta mb-3.5">{esito ? t.tua : t.dopo}</h2>
          <ol className="grid">
            {tappe.map((x, i) => (
              <li key={x.t} className={`relative grid grid-cols-[28px_1fr] gap-3 ${i < tappe.length - 1 ? 'pb-[18px]' : ''}`}>
                {i < tappe.length - 1 && <span aria-hidden className={`absolute left-[13px] top-[28px] bottom-0 w-[2px] ${x.c === 'ok' ? 'bg-[#0a7343]' : 'bg-line'}`} />}
                <span aria-hidden className={`grid place-items-center w-[28px] h-[28px] rounded-full border-2 text-[12px] font-extrabold ${
                  x.c === 'ok' ? 'bg-[#0a7343] border-[#0a7343] text-white'
                  : x.c === 'ora' ? 'bg-card border-[#0a7343] text-[#0a7343] shadow-[0_0_0_4px_#e7f3ec]'
                  : x.c === 'ko' ? 'bg-[#9a5b00] border-[#9a5b00] text-white'
                  : 'bg-card border-line text-meta'}`}>{x.c === 'ok' ? '✓' : x.c === 'ko' ? '!' : i + 1}</span>
                <div className="font-sans"><b className="block text-[14.5px] text-ink">{x.t}</b><span className="block text-[13px] leading-[1.4] text-meta mt-0.5">{x.d}</span></div>
              </li>
            ))}
          </ol>
          <h3 className="font-sans text-[12px] font-extrabold tracking-[.12em] uppercase text-meta mt-5 pt-4 border-t border-line mb-2">{t.regole}</h3>
          <ul className="grid gap-1.5 font-sans text-[13.5px] leading-[1.45] text-corpo list-disc pl-4">
            <li>{t.regola1}</li><li>{t.regola2}</li>
          </ul>
        </aside>

        <div className="min-w-0">
          {membro && <MieSegnalazioni lang={lang} giro={giro} titolo />}
        </div>
      </div>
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
    <section className={titolo ? 'lg:mt-2' : ''}>
      {titolo && <h2 className="font-sans font-black text-ink text-[21px] tracking-[-.02em] mb-3">{t.mie}</h2>}
      {errore && <p className="text-red-600">{errore}</p>}
      {lista && lista.length === 0 && <p className="text-corpo">{t.nessuna}</p>}
      {lista && lista.length > 0 && (
        <div className="grid gap-2">
          {lista.map(x => {
            const [cls, lab] = x.premiata ? [PILL.verde, t.piPremiata]
              : x.stato === 'Rifiutata' ? [PILL.grigio, t.piRifiutata]
              : x.esito === 'in_calendario' ? [PILL.ambra, t.piCal]
              : x.esito === 'doppione' ? [PILL.grigio, t.piDop]
              : [PILL.blu, t.piVerifica]
            return (
              <div key={x.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-[12px] border border-line bg-card px-4 py-3">
                <div className="min-w-0 font-sans">
                  <div className="font-extrabold text-[15px] text-ink">{x.nome_evento}</div>
                  <div className="text-[13px] text-meta mt-0.5">{[dataLocale(x.data_evento, lang), x.citta, x.venue].filter(Boolean).join(' · ')} · {t.segnalataIl} {dataOra(x.created_at, lang, t.ore)}</div>
                  {x.premiata && <div className="text-[13px] text-[#0a7343] dark:text-[#4fd18f] mt-0.5">{t.stPremiata}</div>}
                  {x.stato === 'Rifiutata' && x.note_admin && <div className="text-[13px] text-corpo mt-0.5">{t.motivo}: {x.note_admin}</div>}
                </div>
                <span className={cls}>{lab}</span>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
