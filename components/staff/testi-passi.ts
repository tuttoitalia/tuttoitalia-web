import type { Lang } from '@/lib/i18n'

// Testi della candidatura a passi (components/staff/CandidaturaPassi.tsx), 17.11.2026.
// Una domanda per schermata; Indietro stretto a sinistra, Continua largo a destra.

export type TestiPassi = {
  chiudi: string; indietro: string; continua: string; inizia: string; invia: string; invio: string; fine: string
  passo: (n: number, tot: number) => string
  lavora: string; turno: (ore: number) => string; ciao: (nome: string) => string; ciaoAnonimo: string
  qRuolo: string
  qContatti: string; nome: string; cognome: string; cellulare: string; telAiuto: string; telNonValido: string; dove: string; dovePh: string; nascita: string; via: string; cap: string; avs: string; avsAiuto: string; avsKo: string
  qFoto: string; hFoto: string; fotoAggiungi: string; fotoCarico: string; fotoPrincipale: string; fotoTogli: string; fotoErr: string; rFoto: string
  qViaggio: string; mezzi: Record<'treno' | 'auto' | 'entrambi', string>; qAbbonamento: string; abbonamenti: Record<'ga' | 'meta' | 'nessuno', string>; rViaggio: string
  anrede: Record<'Frau' | 'Herr', string>
  cv: string; cvAggiungi: string; cvScegli: string; cvCambia: string; cvSub: string; cvErr: string
  qLingue: string; hLingue: string
  qCompenso: string; denaro: string; denaroSotto: string; biglietto: string; bigliettoSotto: string; qualeEvento: string
  qPagamento: string; iban: string; ibanAiuto: string; ibanOk: string; ibanTel: string; ibanKo: string; twint: string
  qTe: string; hTe: string; esperienza: string; esperienzaPh: string; portfolio: string; messaggio: string; messaggioPh: string
  controlla: string; tutto: string; rEvento: string; rRuolo: string; rNome: string; rTelefono: string; rLingue: string; rCompenso: string; modifica: string
  inviata: string; inviataTesto: string; facoltativo: string
  ciaoRitorno: (nome: string) => string; datiSalvati: string; ibanDopo: string
}

export const TESTI_PASSI: Record<Lang, TestiPassi> = {
  it: {
    chiudi: 'Chiudi', indietro: 'Indietro', continua: 'Continua', inizia: 'Inizia', invia: 'Invia candidatura', invio: 'Invio…', fine: 'Fatto',
    passo: (n, tot) => `Passo ${n} di ${tot}`,
    lavora: 'Lavora a questo evento', turno: ore => `Turno di circa ${ore} ore`,
    ciao: nome => `Ciao ${nome}, ci vogliono circa due minuti.`, ciaoAnonimo: 'Ci vogliono circa due minuti.',
    qRuolo: 'Cosa ti piacerebbe fare?',
    qContatti: 'Come ti contattiamo il giorno dell’evento?', nome: 'Nome', cognome: 'Cognome', cellulare: 'Cellulare',
    telAiuto: 'Il prefisso +41 c’è già: scrivi il resto del numero.', telNonValido: 'Controlla il numero: in Svizzera sono 9 cifre dopo il prefisso.',
    dove: 'Dove abiti', dovePh: 'es. Zurigo', nascita: 'Data di nascita', via: 'Via e numero', cap: 'NPA', avs: 'Numero AVS', avsAiuto: 'Lo trovi sulla tessera della cassa malati: 756.xxxx.xxxx.xx', avsKo: 'Numero AVS non valido: ha 13 cifre e inizia con 756',
    qFoto: 'Carica qualche foto di te', hFoto: 'Almeno una, dove ti si vede bene in viso. Ci servono per conoscerti prima dell’evento. Puoi caricarne fino a sei.', fotoAggiungi: 'Aggiungi foto', fotoCarico: 'Caricamento…', fotoPrincipale: 'Principale', fotoTogli: 'Togli la foto', fotoErr: 'Questa foto non si è caricata, riprova con un’altra.', rFoto: 'Foto',
    qViaggio: 'Come arrivi agli eventi?', mezzi: { treno: 'In treno', auto: 'In auto', entrambi: 'In treno o in auto' }, qAbbonamento: 'Abbonamento', abbonamenti: { ga: 'Abbonamento generale', meta: 'Metà prezzo', nessuno: 'Nessuno' }, rViaggio: 'Viaggio',
    anrede: { Frau: 'Signora', Herr: 'Signor' },
    cv: 'CV', cvAggiungi: 'Aggiungi il tuo CV', cvScegli: 'Scegli', cvCambia: 'Cambia', cvSub: 'PDF, Word o una foto, massimo 3 MB.', cvErr: 'Il CV deve essere PDF, Word o una foto, al massimo 3 MB.',
    qLingue: 'Che lingue parli?', hLingue: 'Tocca tutte quelle che usi senza problemi con il pubblico.',
    qCompenso: 'Come preferisci essere ricompensato?', denaro: 'Compenso in denaro', denaroSotto: 'Pagato dopo l’evento sul tuo conto. Le condizioni arrivano per email alla conferma.',
    biglietto: 'Biglietto omaggio', bigliettoSotto: 'Per un concerto a scelta, dopo alcuni turni di lavoro.', qualeEvento: 'Per quale concerto vuoi il biglietto?',
    qPagamento: 'Dove ti versiamo il compenso?', iban: 'IBAN', ibanAiuto: 'Lo trovi nell’app della tua banca, alla voce Conto. In Svizzera inizia con CH e ha 21 caratteri.',
    ibanOk: 'IBAN corretto', ibanTel: 'Questo sembra un numero di telefono: qui serve l’IBAN del tuo conto, il compenso arriva con bonifico.', ibanKo: 'Le cifre non tornano: controlla di averlo copiato per intero.',
    twint: 'TWINT',
    qTe: 'Raccontaci qualcosa di te', hTe: 'Tutto facoltativo, ma ci aiuta a scegliere.', esperienza: 'Esperienza', esperienzaPh: 'Eventi, fiere, fotografia, social…',
    portfolio: 'Portfolio o Instagram (link)', messaggio: 'Messaggio per noi', messaggioPh: 'Perché ti piacerebbe esserci?',
    controlla: 'Controlla prima di inviare', tutto: 'È tutto giusto?', rEvento: 'Evento', rRuolo: 'Ruolo', rNome: 'Nome', rTelefono: 'Cellulare', rLingue: 'Lingue', rCompenso: 'Compenso', modifica: 'Modifica',
    ciaoRitorno: nome => `Ciao ${nome}, i tuoi dati sono già salvati: scegli il ruolo, controlla e invia.`, datiSalvati: 'Abbiamo salvato i tuoi dati: la prossima volta ti basta un clic.', ibanDopo: 'L’IBAN per il compenso te lo chiediamo solo se vieni confermato.', inviata: 'Candidatura inviata', inviataTesto: 'Lo stato della candidatura lo trovi sempre su questa pagina. Se vieni confermato ti scriviamo per email con orario, ritrovo e dresscode.',
    facoltativo: 'facoltativo',
  },
  de: {
    chiudi: 'Schliessen', indietro: 'Zurück', continua: 'Weiter', inizia: 'Los geht’s', invia: 'Bewerbung senden', invio: 'Wird gesendet…', fine: 'Fertig',
    passo: (n, tot) => `Schritt ${n} von ${tot}`,
    lavora: 'Arbeite an diesem Event', turno: ore => `Schicht von etwa ${ore} Stunden`,
    ciao: nome => `Hallo ${nome}, das dauert etwa zwei Minuten.`, ciaoAnonimo: 'Das dauert etwa zwei Minuten.',
    qRuolo: 'Was möchtest du machen?',
    qContatti: 'Wie erreichen wir dich am Eventtag?', nome: 'Vorname', cognome: 'Nachname', cellulare: 'Handy',
    telAiuto: 'Die Vorwahl +41 ist schon da: Gib den Rest der Nummer ein.', telNonValido: 'Prüfe die Nummer: In der Schweiz sind es 9 Ziffern nach der Vorwahl.',
    dove: 'Wohnort', dovePh: 'z. B. Zürich', nascita: 'Geburtsdatum', via: 'Strasse und Nr.', cap: 'PLZ', avs: 'AHV-Nummer', avsAiuto: 'Steht auf deiner Krankenkassenkarte: 756.xxxx.xxxx.xx', avsKo: 'AHV-Nummer ungültig: 13 Ziffern, beginnt mit 756',
    qFoto: 'Lade ein paar Fotos von dir hoch', hFoto: 'Mindestens eins, auf dem man dein Gesicht gut sieht. So lernen wir dich vor dem Event kennen. Du kannst bis zu sechs hochladen.', fotoAggiungi: 'Foto hinzufügen', fotoCarico: 'Wird hochgeladen…', fotoPrincipale: 'Hauptfoto', fotoTogli: 'Foto entfernen', fotoErr: 'Dieses Foto wurde nicht hochgeladen, versuch es mit einem anderen.', rFoto: 'Fotos',
    qViaggio: 'Wie kommst du zu den Events?', mezzi: { treno: 'Mit dem Zug', auto: 'Mit dem Auto', entrambi: 'Mit Zug oder Auto' }, qAbbonamento: 'Abonnement', abbonamenti: { ga: 'Generalabonnement', meta: 'Halbtax', nessuno: 'Keines' }, rViaggio: 'Anreise',
    anrede: { Frau: 'Frau', Herr: 'Herr' },
    cv: 'Lebenslauf', cvAggiungi: 'Lebenslauf hinzufügen', cvScegli: 'Auswählen', cvCambia: 'Ändern', cvSub: 'PDF, Word oder ein Foto, höchstens 3 MB.', cvErr: 'Der Lebenslauf muss ein PDF, Word oder Foto sein, höchstens 3 MB.',
    qLingue: 'Welche Sprachen sprichst du?', hLingue: 'Tippe alle an, die du mit dem Publikum problemlos sprichst.',
    qCompenso: 'Wie möchtest du entschädigt werden?', denaro: 'Bezahlung', denaroSotto: 'Nach dem Event auf dein Konto. Die Bedingungen erhältst du per E-Mail mit der Bestätigung.',
    biglietto: 'Gratisticket', bigliettoSotto: 'Für ein Konzert deiner Wahl, nach einigen Schichten.', qualeEvento: 'Für welches Konzert möchtest du das Ticket?',
    qPagamento: 'Wohin dürfen wir dir die Bezahlung überweisen?', iban: 'IBAN', ibanAiuto: 'Du findest sie in der App deiner Bank unter Konto. In der Schweiz beginnt sie mit CH und hat 21 Zeichen.',
    ibanOk: 'IBAN korrekt', ibanTel: 'Das sieht nach einer Telefonnummer aus: Hier braucht es die IBAN deines Kontos, die Entschädigung kommt per Überweisung.', ibanKo: 'Die Ziffern stimmen nicht: Prüfe, ob du sie vollständig kopiert hast.',
    twint: 'TWINT',
    qTe: 'Erzähl uns etwas über dich', hTe: 'Alles freiwillig, aber es hilft uns bei der Auswahl.', esperienza: 'Erfahrung', esperienzaPh: 'Events, Messen, Fotografie, Social Media…',
    portfolio: 'Portfolio oder Instagram (Link)', messaggio: 'Nachricht an uns', messaggioPh: 'Warum möchtest du dabei sein?',
    controlla: 'Vor dem Senden prüfen', tutto: 'Stimmt alles?', rEvento: 'Event', rRuolo: 'Rolle', rNome: 'Name', rTelefono: 'Handy', rLingue: 'Sprachen', rCompenso: 'Entschädigung', modifica: 'Ändern',
    ciaoRitorno: nome => `Hallo ${nome}, deine Angaben sind schon gespeichert: Aufgabe wählen, prüfen und senden.`, datiSalvati: 'Wir haben deine Angaben gespeichert: Nächstes Mal genügt ein Klick.', ibanDopo: 'Deine IBAN für die Bezahlung fragen wir erst, wenn du bestätigt bist.', inviata: 'Bewerbung gesendet', inviataTesto: 'Den Stand deiner Bewerbung siehst du immer auf dieser Seite. Wenn du dabei bist, schreiben wir dir per E-Mail mit Zeit, Treffpunkt und Dresscode.',
    facoltativo: 'optional',
  },
  fr: {
    chiudi: 'Fermer', indietro: 'Retour', continua: 'Continuer', inizia: 'Commencer', invia: 'Envoyer la candidature', invio: 'Envoi…', fine: 'Terminé',
    passo: (n, tot) => `Étape ${n} sur ${tot}`,
    lavora: 'Travaillez à cet événement', turno: ore => `Service d’environ ${ore} heures`,
    ciao: nome => `Bonjour ${nome}, cela prend environ deux minutes.`, ciaoAnonimo: 'Cela prend environ deux minutes.',
    qRuolo: 'Qu’aimeriez-vous faire ?',
    qContatti: 'Comment vous joindre le jour de l’événement ?', nome: 'Prénom', cognome: 'Nom', cellulare: 'Portable',
    telAiuto: 'L’indicatif +41 est déjà là : tapez la suite du numéro.', telNonValido: 'Vérifiez le numéro : en Suisse il y a 9 chiffres après l’indicatif.',
    dove: 'Lieu de résidence', dovePh: 'p. ex. Lausanne', nascita: 'Date de naissance', via: 'Rue et numéro', cap: 'NPA', avs: 'Numéro AVS', avsAiuto: 'Il figure sur votre carte d’assurance-maladie : 756.xxxx.xxxx.xx', avsKo: 'Numéro AVS non valide : 13 chiffres, commence par 756',
    qFoto: 'Ajoutez quelques photos de vous', hFoto: 'Au moins une, où l’on voit bien votre visage. Elles nous aident à vous connaître avant l’événement. Jusqu’à six photos.', fotoAggiungi: 'Ajouter une photo', fotoCarico: 'Envoi…', fotoPrincipale: 'Principale', fotoTogli: 'Retirer la photo', fotoErr: 'Cette photo n’a pas pu être envoyée, essayez-en une autre.', rFoto: 'Photos',
    qViaggio: 'Comment venez-vous aux événements ?', mezzi: { treno: 'En train', auto: 'En voiture', entrambi: 'En train ou en voiture' }, qAbbonamento: 'Abonnement', abbonamenti: { ga: 'Abonnement général', meta: 'Demi-tarif', nessuno: 'Aucun' }, rViaggio: 'Trajet',
    anrede: { Frau: 'Madame', Herr: 'Monsieur' },
    cv: 'CV', cvAggiungi: 'Ajouter votre CV', cvScegli: 'Choisir', cvCambia: 'Changer', cvSub: 'PDF, Word ou une photo, 3 Mo maximum.', cvErr: 'Le CV doit être un PDF, un Word ou une photo, 3 Mo maximum.',
    qLingue: 'Quelles langues parlez-vous ?', hLingue: 'Touchez toutes celles que vous parlez sans difficulté avec le public.',
    qCompenso: 'Quelle rémunération préférez-vous ?', denaro: 'Rémunération', denaroSotto: 'Versée sur votre compte après l’événement. Les conditions arrivent par e-mail avec la confirmation.',
    biglietto: 'Billet offert', bigliettoSotto: 'Pour un concert au choix, après quelques services.', qualeEvento: 'Pour quel concert voulez-vous le billet ?',
    qPagamento: 'Où vous verser la rémunération ?', iban: 'IBAN', ibanAiuto: 'Vous le trouvez dans l’app de votre banque, sous Compte. En Suisse il commence par CH et compte 21 caractères.',
    ibanOk: 'IBAN correct', ibanTel: 'Cela ressemble à un numéro de téléphone : il faut l’IBAN de votre compte, la rémunération est versée par virement.', ibanKo: 'Les chiffres ne correspondent pas : vérifiez de l’avoir copié en entier.',
    twint: 'TWINT',
    qTe: 'Parlez-nous un peu de vous', hTe: 'Tout est facultatif, mais cela nous aide à choisir.', esperienza: 'Expérience', esperienzaPh: 'Événements, salons, photographie, réseaux sociaux…',
    portfolio: 'Portfolio ou Instagram (lien)', messaggio: 'Message pour nous', messaggioPh: 'Pourquoi aimeriez-vous être de la partie ?',
    controlla: 'Vérifiez avant d’envoyer', tutto: 'Tout est correct ?', rEvento: 'Événement', rRuolo: 'Rôle', rNome: 'Nom', rTelefono: 'Portable', rLingue: 'Langues', rCompenso: 'Rémunération', modifica: 'Modifier',
    ciaoRitorno: nome => `Bonjour ${nome}, vos données sont déjà enregistrées : choisissez le rôle, vérifiez et envoyez.`, datiSalvati: 'Nous avons enregistré vos données : la prochaine fois, un clic suffit.', ibanDopo: 'Nous vous demanderons votre IBAN pour la rémunération seulement si vous êtes retenu.', inviata: 'Candidature envoyée', inviataTesto: 'Vous trouvez toujours l’état de votre candidature sur cette page. Si vous êtes retenu, nous vous écrivons par e-mail avec horaire, point de rendez-vous et dresscode.',
    facoltativo: 'facultatif',
  },
  en: {
    chiudi: 'Close', indietro: 'Back', continua: 'Continue', inizia: 'Start', invia: 'Send application', invio: 'Sending…', fine: 'Done',
    passo: (n, tot) => `Step ${n} of ${tot}`,
    lavora: 'Work at this event', turno: ore => `Shift of about ${ore} hours`,
    ciao: nome => `Hi ${nome}, this takes about two minutes.`, ciaoAnonimo: 'This takes about two minutes.',
    qRuolo: 'What would you like to do?',
    qContatti: 'How do we reach you on the day?', nome: 'First name', cognome: 'Last name', cellulare: 'Mobile',
    telAiuto: 'The +41 prefix is already there: type the rest of the number.', telNonValido: 'Check the number: in Switzerland there are 9 digits after the prefix.',
    dove: 'Where you live', dovePh: 'e.g. Zurich', nascita: 'Date of birth', via: 'Street and number', cap: 'Postcode', avs: 'AHV number', avsAiuto: 'You find it on your health insurance card: 756.xxxx.xxxx.xx', avsKo: 'AHV number not valid: 13 digits, starting with 756',
    qFoto: 'Upload a few photos of yourself', hFoto: 'At least one where your face is clearly visible. They help us get to know you before the event. You can upload up to six.', fotoAggiungi: 'Add photo', fotoCarico: 'Uploading…', fotoPrincipale: 'Main', fotoTogli: 'Remove photo', fotoErr: 'This photo did not upload, please try another one.', rFoto: 'Photos',
    qViaggio: 'How do you get to events?', mezzi: { treno: 'By train', auto: 'By car', entrambi: 'By train or car' }, qAbbonamento: 'Travel pass', abbonamenti: { ga: 'GA travelcard', meta: 'Half Fare travelcard', nessuno: 'None' }, rViaggio: 'Travel',
    anrede: { Frau: 'Ms', Herr: 'Mr' },
    cv: 'CV', cvAggiungi: 'Add your CV', cvScegli: 'Choose', cvCambia: 'Change', cvSub: 'PDF, Word or a photo, max 3 MB.', cvErr: 'Your CV must be a PDF, Word file or photo, max 3 MB.',
    qLingue: 'Which languages do you speak?', hLingue: 'Tap every language you can use with the public.',
    qCompenso: 'How would you like to be rewarded?', denaro: 'Paid shift', denaroSotto: 'Paid to your account after the event. You get the terms by email with the confirmation.',
    biglietto: 'Free ticket', bigliettoSotto: 'For a concert of your choice, after a few shifts.', qualeEvento: 'Which concert would you like the ticket for?',
    qPagamento: 'Where should we pay you?', iban: 'IBAN', ibanAiuto: 'You find it in your banking app, under Account. In Switzerland it starts with CH and has 21 characters.',
    ibanOk: 'IBAN correct', ibanTel: 'This looks like a phone number: we need your account IBAN, payment is made by bank transfer.', ibanKo: 'The digits don’t add up: check you copied all of it.',
    twint: 'TWINT',
    qTe: 'Tell us a bit about yourself', hTe: 'All optional, but it helps us choose.', esperienza: 'Experience', esperienzaPh: 'Events, trade fairs, photography, social media…',
    portfolio: 'Portfolio or Instagram (link)', messaggio: 'Message for us', messaggioPh: 'Why would you like to be there?',
    controlla: 'Check before sending', tutto: 'Is everything right?', rEvento: 'Event', rRuolo: 'Role', rNome: 'Name', rTelefono: 'Mobile', rLingue: 'Languages', rCompenso: 'Reward', modifica: 'Edit',
    ciaoRitorno: nome => `Hi ${nome}, your details are already saved: pick the role, check and send.`, datiSalvati: 'We have saved your details: next time one click is enough.', ibanDopo: 'We only ask for your IBAN for payment if you are confirmed.', inviata: 'Application sent', inviataTesto: 'You can always see the status of your application on this page. If you are picked, we email you with time, meeting point and dress code.',
    facoltativo: 'optional',
  },
}
