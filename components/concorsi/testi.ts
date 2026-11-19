// Etichette e messaggi del modulo di partecipazione ai concorsi, in quattro lingue.
// Le pagine dei concorsi esistono in quattro lingue (components/concorsi/lingua.ts): la pagina passa lang al modulo.
// Stile: niente virgola a ridosso di e/und/et/and, niente trattini lunghi.
import type { LangConc } from './formato'
import { INTERVALLO_ISCRIZIONI_MINUTI, QUIZ_ATTESA_MINUTI } from './tipi'

/** Ore di pausa fra due iscrizioni, scritte nei messaggi: vengono dalla stessa costante del gestionale. */
const ORE = Math.round(INTERVALLO_ISCRIZIONI_MINUTI / 60)
const MIN = QUIZ_ATTESA_MINUTI

export type TestiForm = {
  // stato del concorso
  caricamento: string
  erroreRete: string
  riprova: string
  inesistente: string
  nonAncora: string
  nonAncoraDal: (d: string) => string
  chiuso: string
  estratto: string
  giaPartecipato: string
  giaPartecipatoEstrazione: (d: string) => string
  // accesso
  accediTitolo: string
  accediTesto: string
  accedi: string
  registrati: string
  sessioneScaduta: string
  nessunJs: string
  // modulo
  titolo: string
  datiTitolo: string
  /** riquadro con i dati gia' salvati (si compila una volta sola, come su Base44) */
  datiSalvati: string
  datiModifica: string
  quizTitolo: string
  quizIntro: string
  sondaggioTitolo: string
  sondaggioIntro: string
  nessunaRisposta: string
  nome: string
  cognome: string
  email: string
  emailNota: string
  dataNascita: string
  telefono: string
  indirizzo: string
  cap: string
  luogo: string
  nazione: string
  facoltativo: string
  terminiPrima: string
  terminiLink: string
  terminiDopo: string
  terminiNonDisponibili: string
  marketing: string
  chiudi: string
  invia: string
  invio: string
  // errori dei singoli campi (controllo nel browser)
  eObbl: string
  eDataNonValida: string
  eFuturo: string
  eEta: (n: number) => string
  eTelefono: string
  eCap: string
  eNazione: string
  eRisposta: string
  eTermini: string
  eLungo: (n: number) => string
  eCaratteri: string
  eNonValido: string
  eCivico: string
  riepilogo: (n: number) => string
  // errori che arrivano dal server (un messaggio per ogni codice del contratto)
  sNonAutenticato: string
  sNonAperto: string
  sChiuso: string
  sDatiNonValidi: string
  sEta: (n: number) => string
  sPaese: string
  sTermini: string
  sRisposte: string
  sTroppeRichieste: string
  sErroreServer: string
  sRete: string
  sRispostaIncerta: string
  // conferma
  okTitolo: string
  okTesto: string
  okEstrazione: (d: string) => string
  okEmail: (e: string) => string
  okVincita: string
  okTorna: string
  okAccount: string
  // campi in piu' del profilo completo
  sesso: string
  sessoScegli: string
  sessoF: string
  sessoM: string
  sessoAltro: string
  numeroCivico: string
  /** telefono con prefisso automatico (TelefonoPaese.tsx) */
  prefisso: string
  telEstero: string
  telAiutoCH: string
  eTelefonoCH: string
  /** suggerimenti dell'indirizzo mentre si scrive */
  indSuggerimenti: string
  indCerco: string
  eSesso: string
  // sondaggio con domande obbligatorie
  sondaggioTitoloMisto: string
  sondaggioIntroMisto: string
  scegliRisposta: string
  eRispostaObbl: string
  eAlmenoUna: string
  // pausa fra due iscrizioni: `q` e' gia' l'orario scritto ("oggi alle 18:45")
  pausaTitolo: string
  pausaTesto: (q: string) => string
  timer: [string, string, string]
  // quiz a passi
  qzTitolo: string
  qzIntro: (n: number) => string
  qzProgresso: (i: number, n: number) => string
  qzIstruzione: string
  qzConferma: string
  qzControllo: string
  qzCorretta: string
  qzSbagliata: string
  qzGiusta: (r: string) => string
  qzProssima: string
  qzVediRisultato: string
  qzPunteggio: (p: number, n: number) => string
  qzPerfetto: string
  qzPerfettoTesto: string
  qzOttimo: string
  qzRiprovaTitolo: string
  qzNonBasta: string
  qzFermo: string
  qzRiprovaDopo: (q: string) => string
  qzBloccatoTitolo: string
  qzBloccatoTesto: (q: string) => string
  qzContinua: string
  qzSuperato: string
  qzErroreVerifica: string
  qzErroreEsito: string
  qzErroreRete: string
  qzNonDisponibile: string
  qzNonSuperatoServer: string
  qzRifai: string
  qzMarcaGiusta: string
  qzMarcaTua: string
  // errori del server in piu'
  sAttendi: string
}

export const TESTI_FORM: Record<LangConc, TestiForm> = {
  it: {
    caricamento: 'Controllo lo stato del concorso…',
    erroreRete: 'Non riusciamo a collegarci in questo momento. Controlla la connessione e riprova.',
    riprova: 'Riprova',
    inesistente: 'Questo concorso non è più disponibile.',
    nonAncora: 'Le iscrizioni non sono ancora aperte.',
    nonAncoraDal: d => `Potrai partecipare a partire da ${d}.`,
    chiuso: 'Le iscrizioni a questo concorso sono chiuse.',
    estratto: 'Questo concorso si è concluso: i vincitori sono già stati estratti.',
    giaPartecipato: 'Hai già partecipato a questo concorso.',
    giaPartecipatoEstrazione: d => `L'estrazione è in programma ${d}. Se vinci ti avvisiamo via email.`,
    accediTitolo: 'Per partecipare accedi al tuo account',
    accediTesto: "La partecipazione è riservata ai membri registrati. L'account è gratuito e si crea in un minuto. Dopo l'accesso resti su questa pagina e compili subito il modulo.",
    accedi: 'Accedi',
    registrati: 'Registrati',
    sessioneScaduta: 'La tua sessione è scaduta: accedi di nuovo per partecipare.',
    nessunJs: 'Per partecipare serve JavaScript attivo nel browser.',
    titolo: 'Partecipa al concorso',
    datiTitolo: 'I tuoi dati',
    datiSalvati: 'Usiamo i dati della tua ultima partecipazione. Ti restano solo le domande del concorso.',
    datiModifica: 'Modifica i dati',
    quizTitolo: 'Le domande del concorso',
    quizIntro: 'Scegli una risposta per ogni domanda.',
    sondaggioTitolo: 'Sondaggio facoltativo',
    sondaggioIntro: 'Rispondere è facoltativo. Ci aiuta a conoscere meglio chi ci legge.',
    nessunaRisposta: 'Preferisco non rispondere',
    nome: 'Nome',
    cognome: 'Cognome',
    email: 'Email',
    emailNota: "È l'indirizzo del tuo account: non si modifica qui.",
    dataNascita: 'Data di nascita',
    telefono: 'Telefono',
    indirizzo: 'Indirizzo',
    cap: 'CAP',
    luogo: 'Località',
    nazione: 'Nazione',
    facoltativo: 'facoltativo',
    terminiPrima: 'Ho letto e accetto i ',
    terminiLink: 'termini e condizioni di partecipazione',
    terminiDopo: '',
    terminiNonDisponibili: 'Il testo dei termini e condizioni non è al momento disponibile: per ora non è possibile partecipare. Riprova più tardi.',
    marketing: 'Desidero ricevere informazioni su altri concorsi, eventi e offerte di tuttoItalia.ch (facoltativo)',
    chiudi: 'Chiudi',
    invia: 'Partecipa al concorso',
    invio: 'Invio in corso…',
    eObbl: 'Campo obbligatorio',
    eDataNonValida: 'Inserisci una data valida.',
    eFuturo: 'La data di nascita non può essere nel futuro.',
    eEta: n => `Per partecipare devi avere almeno ${n} anni.`,
    eTelefono: 'Inserisci un numero di telefono valido.',
    eCap: 'Inserisci un CAP valido.',
    eNazione: 'Scegli una nazione tra quelle ammesse.',
    eRisposta: 'Scegli una risposta.',
    eTermini: 'Per partecipare devi accettare i termini e condizioni.',
    eLungo: n => `Massimo ${n} caratteri.`,
    eCaratteri: 'Contiene caratteri non ammessi.',
    eNonValido: 'Non è valido.',
    eCivico: 'Inserisci un numero civico valido (per esempio 12, 12a o 3/B).',
    riepilogo: n => (n === 1 ? "C'è 1 campo da correggere." : `Ci sono ${n} campi da correggere.`),
    sNonAutenticato: 'La tua sessione è scaduta: accedi di nuovo per partecipare. I dati che hai inserito restano qui.',
    sNonAperto: 'Le iscrizioni non sono ancora aperte.',
    sChiuso: 'Le iscrizioni sono appena chiuse: non è più possibile partecipare.',
    sDatiNonValidi: 'Alcuni dati non sono validi. Controlla i campi evidenziati.',
    sEta: n => `Per partecipare devi avere almeno ${n} anni.`,
    sPaese: 'Questo concorso non è aperto a chi risiede nella nazione indicata.',
    sTermini: 'Per partecipare devi accettare i termini e condizioni.',
    sRisposte: 'Rispondi a tutte le domande del concorso.',
    sTroppeRichieste: 'Troppi tentativi ravvicinati. Attendi qualche minuto e riprova.',
    sErroreServer: 'Si è verificato un problema da parte nostra. Riprova tra poco.',
    sRete: 'Invio non riuscito: controlla la connessione e riprova. I dati che hai inserito sono ancora qui.',
    sRispostaIncerta: 'Non abbiamo ricevuto una conferma chiara. Prima di riprovare ricarica la pagina: potresti essere già iscritto.',
    okTitolo: 'Sei iscritto al concorso',
    okTesto: 'Abbiamo registrato la tua partecipazione.',
    okEstrazione: d => `L'estrazione è in programma ${d}.`,
    okEmail: e => `Riceverai a breve un'email di conferma a ${e}. Se non la trovi controlla anche la cartella dello spam.`,
    okVincita: 'Se vinci ti avvisiamo via email.',
    okTorna: 'Torna ai concorsi',
    okAccount: 'Le tue partecipazioni',
    sesso: 'Sesso',
    sessoScegli: 'Scegli',
    sessoF: 'Donna',
    sessoM: 'Uomo',
    sessoAltro: 'Altro',
    numeroCivico: 'Numero civico',
    prefisso: 'Prefisso',
    telEstero: 'Ho un numero di un altro paese',
    telAiutoCH: 'Il numero di cellulare o fisso senza lo 0 iniziale: per esempio 79 123 45 67.',
    eTelefonoCH: 'Inserisci un numero svizzero di 9 cifre dopo lo 0, per esempio (0)79 123 45 67.',
    indSuggerimenti: 'Indirizzi suggeriti',
    indCerco: 'Cerco l\'indirizzo…',
    eSesso: "Scegli un'opzione.",
    sondaggioTitoloMisto: 'Sondaggio',
    sondaggioIntroMisto: 'Le domande con * sono obbligatorie. Le altre sono facoltative.',
    scegliRisposta: 'Scegli una risposta',
    eRispostaObbl: 'Rispondi a questa domanda.',
    eAlmenoUna: 'Scegli almeno una risposta.',
    pausaTitolo: 'Hai partecipato da poco',
    pausaTesto: q => `Tra una partecipazione e la successiva passano ${ORE} ore, per tutti i concorsi. Potrai partecipare di nuovo ${q} (ora di Zurigo).`,
    timer: ['ore', 'minuti', 'secondi'],
    qzTitolo: 'Rispondi al quiz',
    qzIntro: n => `Per partecipare devi rispondere correttamente ${n === 1 ? 'alla domanda' : `a tutte le ${n} domande`}. Dopo ogni risposta vedi subito se è giusta. Se sbagli una risposta il quiz si ferma e potrai riprovare dopo ${MIN} minuti.`,
    qzProgresso: (i, n) => `Domanda ${i} di ${n}`,
    qzIstruzione: 'Scegli una risposta',
    qzConferma: 'Conferma',
    qzControllo: 'Controllo…',
    qzCorretta: 'Corretto!',
    qzSbagliata: 'Non è corretto',
    qzGiusta: r => `La risposta giusta è: ${r}`,
    qzProssima: 'Prossima domanda',
    qzVediRisultato: 'Vedi il risultato',
    qzPunteggio: (p, n) => `Risposte corrette: ${p} su ${n}`,
    qzPerfetto: 'Perfetto!',
    qzPerfettoTesto: "Hai risposto bene a tutte le domande. Ora completa l'iscrizione.",
    qzOttimo: 'Ottimo risultato, ma non basta',
    qzRiprovaTitolo: 'Questa volta non ci siamo',
    qzNonBasta: 'Per partecipare servono tutte le risposte giuste.',
    qzFermo: 'Il quiz si ferma qui: per partecipare servono tutte le risposte giuste.',
    qzRiprovaDopo: q => `Potrai riprovare ${q} (ora di Zurigo).`,
    qzBloccatoTitolo: 'Il quiz è fermo per un momento',
    qzBloccatoTesto: q => `Dopo un tentativo non superato si può riprovare dopo ${MIN} minuti. Potrai riprovare ${q} (ora di Zurigo).`,
    qzContinua: "Continua con l'iscrizione",
    qzSuperato: 'Quiz superato: ora completa i tuoi dati per iscriverti.',
    qzErroreVerifica: 'Non siamo riusciti a controllare la risposta. Riprova.',
    qzErroreEsito: 'Non siamo riusciti a calcolare il risultato. Riprova.',
    qzErroreRete: 'Non riusciamo a collegarci. Controlla la connessione e riprova: le tue risposte sono ancora qui.',
    qzNonDisponibile: 'Il quiz di questo concorso non è al momento disponibile su questa pagina. Ricarica la pagina fra poco.',
    qzNonSuperatoServer: 'Il quiz non risulta superato oppure è scaduto. Rifallo per iscriverti.',
    qzRifai: 'Rifai il quiz',
    qzMarcaGiusta: 'Risposta giusta',
    qzMarcaTua: 'La tua risposta',
    sAttendi: 'Hai partecipato da poco a un altro concorso: devi aspettare prima di partecipare di nuovo.',
  },
  de: {
    caricamento: 'Status des Wettbewerbs wird geprüft…',
    erroreRete: 'Verbindung derzeit nicht möglich. Bitte prüfe deine Verbindung und versuche es erneut.',
    riprova: 'Erneut versuchen',
    inesistente: 'Dieser Wettbewerb ist nicht mehr verfügbar.',
    nonAncora: 'Die Anmeldung ist noch nicht geöffnet.',
    nonAncoraDal: d => `Du kannst ab ${d} teilnehmen.`,
    chiuso: 'Die Anmeldung für diesen Wettbewerb ist geschlossen.',
    estratto: 'Dieser Wettbewerb ist beendet: die Gewinner wurden bereits gezogen.',
    giaPartecipato: 'Du hast an diesem Wettbewerb bereits teilgenommen.',
    giaPartecipatoEstrazione: d => `Die Ziehung findet statt: ${d}. Wenn du gewinnst, benachrichtigen wir dich per E-Mail.`,
    accediTitolo: 'Melde dich an, um teilzunehmen',
    accediTesto: 'Die Teilnahme ist registrierten Mitgliedern vorbehalten. Das Konto ist kostenlos und in einer Minute erstellt. Nach der Anmeldung bleibst du auf dieser Seite und kannst gleich das Formular ausfüllen.',
    accedi: 'Anmelden',
    registrati: 'Registrieren',
    sessioneScaduta: 'Deine Sitzung ist abgelaufen: melde dich erneut an, um teilzunehmen.',
    nessunJs: 'Für die Teilnahme muss JavaScript im Browser aktiviert sein.',
    titolo: 'Am Wettbewerb teilnehmen',
    datiTitolo: 'Deine Angaben',
    datiSalvati: 'Wir verwenden die Angaben deiner letzten Teilnahme. Du beantwortest nur noch die Fragen des Wettbewerbs.',
    datiModifica: 'Angaben ändern',
    quizTitolo: 'Die Wettbewerbsfragen',
    quizIntro: 'Wähle für jede Frage eine Antwort.',
    sondaggioTitolo: 'Freiwillige Umfrage',
    sondaggioIntro: 'Die Antworten sind freiwillig. Sie helfen uns, unsere Leserschaft besser kennenzulernen.',
    nessunaRisposta: 'Keine Antwort',
    nome: 'Vorname',
    cognome: 'Nachname',
    email: 'E-Mail',
    emailNota: 'Das ist die Adresse deines Kontos und lässt sich hier nicht ändern.',
    dataNascita: 'Geburtsdatum',
    telefono: 'Telefon',
    indirizzo: 'Adresse',
    cap: 'PLZ',
    luogo: 'Ort',
    nazione: 'Land',
    facoltativo: 'freiwillig',
    terminiPrima: 'Ich habe die ',
    terminiLink: 'Teilnahmebedingungen',
    terminiDopo: ' gelesen und akzeptiere sie.',
    terminiNonDisponibili: 'Der Text der Teilnahmebedingungen ist derzeit nicht verfügbar: eine Teilnahme ist im Moment nicht möglich. Bitte versuche es später erneut.',
    marketing: 'Ich möchte Informationen zu weiteren Wettbewerben, Veranstaltungen und Angeboten von tuttoItalia.ch erhalten (freiwillig)',
    chiudi: 'Schliessen',
    invia: 'Am Wettbewerb teilnehmen',
    invio: 'Wird gesendet…',
    eObbl: 'Pflichtfeld',
    eDataNonValida: 'Gib ein gültiges Datum ein.',
    eFuturo: 'Das Geburtsdatum darf nicht in der Zukunft liegen.',
    eEta: n => `Zur Teilnahme musst du mindestens ${n} Jahre alt sein.`,
    eTelefono: 'Gib eine gültige Telefonnummer ein.',
    eCap: 'Gib eine gültige Postleitzahl ein.',
    eNazione: 'Wähle eines der zugelassenen Länder.',
    eRisposta: 'Wähle eine Antwort.',
    eTermini: 'Zur Teilnahme musst du die Teilnahmebedingungen akzeptieren.',
    eLungo: n => `Höchstens ${n} Zeichen.`,
    eCaratteri: 'Enthält nicht zulässige Zeichen.',
    eNonValido: 'Ist nicht gültig.',
    eCivico: 'Gib eine gültige Hausnummer ein (zum Beispiel 12, 12a oder 3/B).',
    riepilogo: n => (n === 1 ? 'Ein Feld muss korrigiert werden.' : `${n} Felder müssen korrigiert werden.`),
    sNonAutenticato: 'Deine Sitzung ist abgelaufen: melde dich erneut an. Deine Eingaben bleiben erhalten.',
    sNonAperto: 'Die Anmeldung ist noch nicht geöffnet.',
    sChiuso: 'Die Anmeldung wurde soeben geschlossen: eine Teilnahme ist nicht mehr möglich.',
    sDatiNonValidi: 'Einige Angaben sind ungültig. Prüfe die markierten Felder.',
    sEta: n => `Zur Teilnahme musst du mindestens ${n} Jahre alt sein.`,
    sPaese: 'Dieser Wettbewerb steht Personen im angegebenen Land nicht offen.',
    sTermini: 'Zur Teilnahme musst du die Teilnahmebedingungen akzeptieren.',
    sRisposte: 'Beantworte alle Wettbewerbsfragen.',
    sTroppeRichieste: 'Zu viele Versuche in kurzer Zeit. Warte einige Minuten und versuche es erneut.',
    sErroreServer: 'Bei uns ist ein Problem aufgetreten. Versuche es gleich noch einmal.',
    sRete: 'Senden fehlgeschlagen: prüfe deine Verbindung und versuche es erneut. Deine Eingaben sind noch da.',
    sRispostaIncerta: 'Wir haben keine klare Bestätigung erhalten. Lade die Seite neu, bevor du es erneut versuchst: möglicherweise bist du bereits angemeldet.',
    okTitolo: 'Du bist angemeldet',
    okTesto: 'Wir haben deine Teilnahme registriert.',
    okEstrazione: d => `Die Ziehung findet statt: ${d}.`,
    okEmail: e => `Du erhältst in Kürze eine Bestätigung per E-Mail an ${e}. Falls du sie nicht findest, schau auch im Spam-Ordner nach.`,
    okVincita: 'Wenn du gewinnst, benachrichtigen wir dich per E-Mail.',
    okTorna: 'Zurück zu den Wettbewerben',
    okAccount: 'Deine Teilnahmen',
    sesso: 'Geschlecht',
    sessoScegli: 'Auswählen',
    sessoF: 'Frau',
    sessoM: 'Mann',
    sessoAltro: 'Andere',
    numeroCivico: 'Hausnummer',
    prefisso: 'Vorwahl',
    telEstero: 'Ich habe eine Nummer aus einem anderen Land',
    telAiutoCH: 'Handy- oder Festnetznummer ohne die erste 0: zum Beispiel 79 123 45 67.',
    eTelefonoCH: 'Gib eine Schweizer Nummer mit 9 Ziffern nach der 0 ein, zum Beispiel (0)79 123 45 67.',
    indSuggerimenti: 'Vorgeschlagene Adressen',
    indCerco: 'Adresse wird gesucht…',
    eSesso: 'Wähle eine Option.',
    sondaggioTitoloMisto: 'Umfrage',
    sondaggioIntroMisto: 'Fragen mit * sind Pflichtfragen. Die anderen sind freiwillig.',
    scegliRisposta: 'Antwort wählen',
    eRispostaObbl: 'Beantworte diese Frage.',
    eAlmenoUna: 'Wähle mindestens eine Antwort.',
    pausaTitolo: 'Du hast gerade teilgenommen',
    pausaTesto: q => `Zwischen zwei Teilnahmen liegen ${ORE} Stunden, für alle Wettbewerbe. Du kannst wieder teilnehmen: ${q} (Zürcher Zeit).`,
    timer: ['Stunden', 'Minuten', 'Sekunden'],
    qzTitolo: 'Beantworte das Quiz',
    qzIntro: n => `Zur Teilnahme musst du ${n === 1 ? 'die Frage' : `alle ${n} Fragen`} richtig beantworten. Nach jeder Antwort siehst du sofort, ob sie stimmt. Bei einer falschen Antwort endet das Quiz und du kannst es nach ${MIN} Minuten erneut versuchen.`,
    qzProgresso: (i, n) => `Frage ${i} von ${n}`,
    qzIstruzione: 'Wähle eine Antwort',
    qzConferma: 'Bestätigen',
    qzControllo: 'Wird geprüft…',
    qzCorretta: 'Richtig!',
    qzSbagliata: 'Leider falsch',
    qzGiusta: r => `Die richtige Antwort lautet: ${r}`,
    qzProssima: 'Nächste Frage',
    qzVediRisultato: 'Ergebnis ansehen',
    qzPunteggio: (p, n) => `Richtige Antworten: ${p} von ${n}`,
    qzPerfetto: 'Perfekt!',
    qzPerfettoTesto: 'Du hast alle Fragen richtig beantwortet. Schliesse jetzt die Anmeldung ab.',
    qzOttimo: 'Sehr gut, aber es reicht nicht',
    qzRiprovaTitolo: 'Diesmal hat es nicht gereicht',
    qzNonBasta: 'Zur Teilnahme müssen alle Antworten richtig sein.',
    qzFermo: 'Das Quiz endet hier: zur Teilnahme müssen alle Antworten richtig sein.',
    qzRiprovaDopo: q => `Du kannst es erneut versuchen: ${q} (Zürcher Zeit).`,
    qzBloccatoTitolo: 'Das Quiz ist vorerst gesperrt',
    qzBloccatoTesto: q => `Nach einem nicht bestandenen Versuch kannst du es nach ${MIN} Minuten erneut versuchen: ${q} (Zürcher Zeit).`,
    qzContinua: 'Weiter zur Anmeldung',
    qzSuperato: 'Quiz bestanden: gib jetzt deine Angaben ein, um dich anzumelden.',
    qzErroreVerifica: 'Die Antwort konnte nicht geprüft werden. Versuche es erneut.',
    qzErroreEsito: 'Das Ergebnis konnte nicht berechnet werden. Versuche es erneut.',
    qzErroreRete: 'Verbindung nicht möglich. Prüfe deine Verbindung und versuche es erneut: deine Antworten sind noch da.',
    qzNonDisponibile: 'Das Quiz dieses Wettbewerbs ist auf dieser Seite im Moment nicht verfügbar. Lade die Seite gleich neu.',
    qzNonSuperatoServer: 'Das Quiz gilt nicht als bestanden oder ist abgelaufen. Wiederhole es, um dich anzumelden.',
    qzRifai: 'Quiz wiederholen',
    qzMarcaGiusta: 'Richtige Antwort',
    qzMarcaTua: 'Deine Antwort',
    sAttendi: 'Du hast kürzlich an einem anderen Wettbewerb teilgenommen: bitte warte, bevor du erneut teilnimmst.',
  },
  fr: {
    caricamento: "Vérification de l'état du concours…",
    erroreRete: 'Connexion impossible pour le moment. Vérifiez votre connexion et réessayez.',
    riprova: 'Réessayer',
    inesistente: "Ce concours n'est plus disponible.",
    nonAncora: 'Les inscriptions ne sont pas encore ouvertes.',
    nonAncoraDal: d => `Vous pourrez participer à partir du ${d}.`,
    chiuso: 'Les inscriptions à ce concours sont closes.',
    estratto: 'Ce concours est terminé: les gagnants ont déjà été tirés au sort.',
    giaPartecipato: 'Vous avez déjà participé à ce concours.',
    giaPartecipatoEstrazione: d => `Le tirage au sort aura lieu le ${d}. Si vous gagnez nous vous avertirons par e-mail.`,
    accediTitolo: 'Connectez-vous pour participer',
    accediTesto: 'La participation est réservée aux membres inscrits. Le compte est gratuit et se crée en une minute. Après la connexion vous restez sur cette page et remplissez le formulaire.',
    accedi: 'Se connecter',
    registrati: "S'inscrire",
    sessioneScaduta: 'Votre session a expiré: reconnectez-vous pour participer.',
    nessunJs: 'JavaScript doit être activé dans le navigateur pour participer.',
    titolo: 'Participer au concours',
    datiTitolo: 'Vos données',
    datiSalvati: 'Nous utilisons les données de votre dernière participation. Il ne vous reste que les questions du concours.',
    datiModifica: 'Modifier les données',
    quizTitolo: 'Les questions du concours',
    quizIntro: 'Choisissez une réponse pour chaque question.',
    sondaggioTitolo: 'Sondage facultatif',
    sondaggioIntro: 'Répondre est facultatif. Cela nous aide à mieux connaître nos lecteurs.',
    nessunaRisposta: 'Je préfère ne pas répondre',
    nome: 'Prénom',
    cognome: 'Nom',
    email: 'E-mail',
    emailNota: "C'est l'adresse de votre compte: elle ne se modifie pas ici.",
    dataNascita: 'Date de naissance',
    telefono: 'Téléphone',
    indirizzo: 'Adresse',
    cap: 'NPA',
    luogo: 'Localité',
    nazione: 'Pays',
    facoltativo: 'facultatif',
    terminiPrima: "J'ai lu et j'accepte les ",
    terminiLink: 'conditions de participation',
    terminiDopo: '',
    terminiNonDisponibili: "Le texte des conditions de participation n'est pas disponible pour le moment: il n'est donc pas possible de participer. Réessayez plus tard.",
    marketing: "Je souhaite recevoir des informations sur d'autres concours, événements et offres de tuttoItalia.ch (facultatif)",
    chiudi: 'Fermer',
    invia: 'Participer au concours',
    invio: 'Envoi en cours…',
    eObbl: 'Champ obligatoire',
    eDataNonValida: 'Saisissez une date valide.',
    eFuturo: 'La date de naissance ne peut pas être dans le futur.',
    eEta: n => `Pour participer vous devez avoir au moins ${n} ans.`,
    eTelefono: 'Saisissez un numéro de téléphone valide.',
    eCap: 'Saisissez un code postal valide.',
    eNazione: 'Choisissez un des pays admis.',
    eRisposta: 'Choisissez une réponse.',
    eTermini: 'Pour participer vous devez accepter les conditions de participation.',
    eLungo: n => `${n} caractères au maximum.`,
    eCaratteri: 'Contient des caractères non admis.',
    eNonValido: "N'est pas valide.",
    eCivico: 'Saisissez un numéro valide (par exemple 12, 12a ou 3/B).',
    riepilogo: n => (n === 1 ? 'Un champ est à corriger.' : `${n} champs sont à corriger.`),
    sNonAutenticato: 'Votre session a expiré: reconnectez-vous. Les données saisies sont conservées.',
    sNonAperto: 'Les inscriptions ne sont pas encore ouvertes.',
    sChiuso: "Les inscriptions viennent de se clore: il n'est plus possible de participer.",
    sDatiNonValidi: 'Certaines données ne sont pas valides. Vérifiez les champs signalés.',
    sEta: n => `Pour participer vous devez avoir au moins ${n} ans.`,
    sPaese: "Ce concours n'est pas ouvert aux personnes résidant dans le pays indiqué.",
    sTermini: 'Pour participer vous devez accepter les conditions de participation.',
    sRisposte: 'Répondez à toutes les questions du concours.',
    sTroppeRichieste: 'Trop de tentatives rapprochées. Patientez quelques minutes et réessayez.',
    sErroreServer: 'Un problème est survenu de notre côté. Réessayez dans un instant.',
    sRete: 'Envoi échoué: vérifiez votre connexion et réessayez. Vos données sont toujours là.',
    sRispostaIncerta: "Nous n'avons pas reçu de confirmation claire. Rechargez la page avant de réessayer: vous êtes peut-être déjà inscrit.",
    okTitolo: 'Vous êtes inscrit',
    okTesto: 'Nous avons enregistré votre participation.',
    okEstrazione: d => `Le tirage au sort aura lieu le ${d}.`,
    okEmail: e => `Vous recevrez sous peu un e-mail de confirmation à ${e}. Si vous ne le trouvez pas, regardez aussi dans le dossier des spams.`,
    okVincita: 'Si vous gagnez nous vous avertirons par e-mail.',
    okTorna: 'Retour aux concours',
    okAccount: 'Vos participations',
    sesso: 'Sexe',
    sessoScegli: 'Choisir',
    sessoF: 'Femme',
    sessoM: 'Homme',
    sessoAltro: 'Autre',
    numeroCivico: 'Numéro',
    prefisso: 'Indicatif',
    telEstero: 'J\'ai un numéro d\'un autre pays',
    telAiutoCH: 'Numéro mobile ou fixe sans le 0 initial : par exemple 79 123 45 67.',
    eTelefonoCH: 'Saisissez un numéro suisse de 9 chiffres après le 0, par exemple (0)79 123 45 67.',
    indSuggerimenti: 'Adresses suggérées',
    indCerco: 'Recherche de l\'adresse…',
    eSesso: 'Choisissez une option.',
    sondaggioTitoloMisto: 'Sondage',
    sondaggioIntroMisto: 'Les questions avec * sont obligatoires. Les autres sont facultatives.',
    scegliRisposta: 'Choisir une réponse',
    eRispostaObbl: 'Répondez à cette question.',
    eAlmenoUna: 'Choisissez au moins une réponse.',
    pausaTitolo: 'Vous venez de participer',
    pausaTesto: q => `Entre deux participations il faut attendre ${ORE} heures, pour tous les concours. Vous pourrez participer à nouveau ${q} (heure de Zurich).`,
    timer: ['heures', 'minutes', 'secondes'],
    qzTitolo: 'Répondez au quiz',
    qzIntro: n => `Pour participer vous devez répondre correctement ${n === 1 ? 'à la question' : `aux ${n} questions`}. Après chaque réponse vous voyez tout de suite si elle est juste. En cas de mauvaise réponse le quiz s'arrête et vous pourrez réessayer après ${MIN} minutes.`,
    qzProgresso: (i, n) => `Question ${i} sur ${n}`,
    qzIstruzione: 'Choisissez une réponse',
    qzConferma: 'Confirmer',
    qzControllo: 'Vérification…',
    qzCorretta: 'Correct!',
    qzSbagliata: "Ce n'est pas correct",
    qzGiusta: r => `La bonne réponse est: ${r}`,
    qzProssima: 'Question suivante',
    qzVediRisultato: 'Voir le résultat',
    qzPunteggio: (p, n) => `Réponses justes: ${p} sur ${n}`,
    qzPerfetto: 'Parfait!',
    qzPerfettoTesto: "Vous avez bien répondu à toutes les questions. Terminez maintenant l'inscription.",
    qzOttimo: "Très bien, mais ça ne suffit pas",
    qzRiprovaTitolo: "Cette fois ça n'a pas marché",
    qzNonBasta: 'Pour participer toutes les réponses doivent être justes.',
    qzFermo: "Le quiz s'arrête ici: pour participer toutes les réponses doivent être justes.",
    qzRiprovaDopo: q => `Vous pourrez réessayer ${q} (heure de Zurich).`,
    qzBloccatoTitolo: 'Le quiz est suspendu pour un moment',
    qzBloccatoTesto: q => `Après un essai non réussi on peut réessayer au bout de ${MIN} minutes. Vous pourrez réessayer ${q} (heure de Zurich).`,
    qzContinua: "Continuer l'inscription",
    qzSuperato: 'Quiz réussi: complétez maintenant vos données pour vous inscrire.',
    qzErroreVerifica: "Nous n'avons pas pu vérifier la réponse. Réessayez.",
    qzErroreEsito: "Nous n'avons pas pu calculer le résultat. Réessayez.",
    qzErroreRete: 'Connexion impossible. Vérifiez votre connexion et réessayez: vos réponses sont toujours là.',
    qzNonDisponibile: "Le quiz de ce concours n'est pas disponible sur cette page pour le moment. Rechargez la page dans un instant.",
    qzNonSuperatoServer: "Le quiz n'est pas réussi ou a expiré. Refaites-le pour vous inscrire.",
    qzRifai: 'Refaire le quiz',
    qzMarcaGiusta: 'Bonne réponse',
    qzMarcaTua: 'Votre réponse',
    sAttendi: "Vous avez participé récemment à un autre concours: patientez avant de participer à nouveau.",
  },
  en: {
    caricamento: 'Checking the status of the contest…',
    erroreRete: "We can't connect right now. Check your connection and try again.",
    riprova: 'Try again',
    inesistente: 'This contest is no longer available.',
    nonAncora: 'Entries are not open yet.',
    nonAncoraDal: d => `You will be able to enter from ${d}.`,
    chiuso: 'Entries for this contest are closed.',
    estratto: 'This contest has ended: the winners have already been drawn.',
    giaPartecipato: 'You have already entered this contest.',
    giaPartecipatoEstrazione: d => `The draw takes place on ${d}. If you win we will let you know by email.`,
    accediTitolo: 'Sign in to enter',
    accediTesto: 'Entry is open to registered members only. The account is free and takes a minute to create. After signing in you stay on this page and can fill in the form straight away.',
    accedi: 'Sign in',
    registrati: 'Register',
    sessioneScaduta: 'Your session has expired: sign in again to enter.',
    nessunJs: 'JavaScript must be enabled in your browser to enter.',
    titolo: 'Enter the contest',
    datiTitolo: 'Your details',
    datiSalvati: 'We use the details from your last entry. You only need to answer the contest questions.',
    datiModifica: 'Edit details',
    quizTitolo: 'Contest questions',
    quizIntro: 'Choose one answer for each question.',
    sondaggioTitolo: 'Optional survey',
    sondaggioIntro: 'Answering is optional. It helps us get to know our readers better.',
    nessunaRisposta: 'I prefer not to answer',
    nome: 'First name',
    cognome: 'Last name',
    email: 'Email',
    emailNota: 'This is your account address: it cannot be changed here.',
    dataNascita: 'Date of birth',
    telefono: 'Phone',
    indirizzo: 'Address',
    cap: 'Postcode',
    luogo: 'Town',
    nazione: 'Country',
    facoltativo: 'optional',
    terminiPrima: 'I have read and accept the ',
    terminiLink: 'terms and conditions',
    terminiDopo: '',
    terminiNonDisponibili: 'The terms and conditions text is not available at the moment, so entering is not possible right now. Please try again later.',
    marketing: 'I would like to receive information about other contests, events and offers from tuttoItalia.ch (optional)',
    chiudi: 'Close',
    invia: 'Enter the contest',
    invio: 'Sending…',
    eObbl: 'Required field',
    eDataNonValida: 'Enter a valid date.',
    eFuturo: 'The date of birth cannot be in the future.',
    eEta: n => `You must be at least ${n} years old to enter.`,
    eTelefono: 'Enter a valid phone number.',
    eCap: 'Enter a valid postal code.',
    eNazione: 'Choose one of the eligible countries.',
    eRisposta: 'Choose an answer.',
    eTermini: 'You must accept the terms and conditions to enter.',
    eLungo: n => `${n} characters at most.`,
    eCaratteri: 'Contains characters that are not allowed.',
    eNonValido: 'Is not valid.',
    eCivico: 'Enter a valid house number (for example 12, 12a or 3/B).',
    riepilogo: n => (n === 1 ? 'One field needs correcting.' : `${n} fields need correcting.`),
    sNonAutenticato: 'Your session has expired: sign in again. What you typed is kept.',
    sNonAperto: 'Entries are not open yet.',
    sChiuso: 'Entries have just closed: it is no longer possible to enter.',
    sDatiNonValidi: 'Some details are not valid. Check the highlighted fields.',
    sEta: n => `You must be at least ${n} years old to enter.`,
    sPaese: 'This contest is not open to residents of the country you entered.',
    sTermini: 'You must accept the terms and conditions to enter.',
    sRisposte: 'Answer all the contest questions.',
    sTroppeRichieste: 'Too many attempts in a short time. Wait a few minutes and try again.',
    sErroreServer: 'Something went wrong on our side. Please try again shortly.',
    sRete: 'Sending failed: check your connection and try again. Your details are still here.',
    sRispostaIncerta: 'We did not get a clear confirmation. Reload the page before trying again: you may already be entered.',
    okTitolo: 'You are entered',
    okTesto: 'We have recorded your entry.',
    okEstrazione: d => `The draw takes place on ${d}.`,
    okEmail: e => `You will shortly receive a confirmation email at ${e}. If you cannot find it, check your spam folder too.`,
    okVincita: 'If you win we will let you know by email.',
    okTorna: 'Back to the contests',
    okAccount: 'Your entries',
    sesso: 'Gender',
    sessoScegli: 'Choose',
    sessoF: 'Woman',
    sessoM: 'Man',
    sessoAltro: 'Other',
    numeroCivico: 'House number',
    prefisso: 'Country code',
    telEstero: 'I have a number from another country',
    telAiutoCH: 'Mobile or landline number without the leading 0: for example 79 123 45 67.',
    eTelefonoCH: 'Enter a Swiss number with 9 digits after the 0, for example (0)79 123 45 67.',
    indSuggerimenti: 'Suggested addresses',
    indCerco: 'Looking up the address…',
    eSesso: 'Choose an option.',
    sondaggioTitoloMisto: 'Survey',
    sondaggioIntroMisto: 'Questions marked * are required. The others are optional.',
    scegliRisposta: 'Choose an answer',
    eRispostaObbl: 'Answer this question.',
    eAlmenoUna: 'Choose at least one answer.',
    pausaTitolo: 'You entered a moment ago',
    pausaTesto: q => `There are ${ORE} hours between one entry and the next, across all contests. You will be able to enter again ${q} (Zurich time).`,
    timer: ['hours', 'minutes', 'seconds'],
    qzTitolo: 'Take the quiz',
    qzIntro: n => `To enter you must answer ${n === 1 ? 'the question' : `all ${n} questions`} correctly. After each answer you see straight away whether it is right. If you get one wrong the quiz stops and you can try again after ${MIN} minutes.`,
    qzProgresso: (i, n) => `Question ${i} of ${n}`,
    qzIstruzione: 'Choose an answer',
    qzConferma: 'Confirm',
    qzControllo: 'Checking…',
    qzCorretta: 'Correct!',
    qzSbagliata: 'Not correct',
    qzGiusta: r => `The right answer is: ${r}`,
    qzProssima: 'Next question',
    qzVediRisultato: 'See the result',
    qzPunteggio: (p, n) => `Correct answers: ${p} out of ${n}`,
    qzPerfetto: 'Perfect!',
    qzPerfettoTesto: 'You answered every question correctly. Now complete your entry.',
    qzOttimo: 'Great score, but it is not enough',
    qzRiprovaTitolo: 'Not this time',
    qzNonBasta: 'To enter, every answer must be right.',
    qzFermo: 'The quiz ends here: to enter, every answer must be right.',
    qzRiprovaDopo: q => `You will be able to try again ${q} (Zurich time).`,
    qzBloccatoTitolo: 'The quiz is paused for a while',
    qzBloccatoTesto: q => `After an unsuccessful attempt you can try again after ${MIN} minutes. You will be able to try again ${q} (Zurich time).`,
    qzContinua: 'Continue with your entry',
    qzSuperato: 'Quiz passed: now complete your details to enter.',
    qzErroreVerifica: 'We could not check the answer. Please try again.',
    qzErroreEsito: 'We could not work out the result. Please try again.',
    qzErroreRete: 'We cannot connect. Check your connection and try again: your answers are still here.',
    qzNonDisponibile: 'The quiz for this contest is not available on this page right now. Reload the page in a moment.',
    qzNonSuperatoServer: 'The quiz is not recorded as passed or has expired. Take it again to enter.',
    qzRifai: 'Take the quiz again',
    qzMarcaGiusta: 'Right answer',
    qzMarcaTua: 'Your answer',
    sAttendi: 'You entered another contest a moment ago: please wait before entering again.',
  },
}
