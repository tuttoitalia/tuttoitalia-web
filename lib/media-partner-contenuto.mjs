// Contenuto dell'area riservata Media Partner per i promoter (www.tuttoitalia.ch/media-partner,
// versione «Standard» della simulazione scelta da Cirano il 22.10.2026). Testi in 4 lingue e
// miniature dei posti in cui il sito mette in risalto gli eventi Official Media Partner.
// File JS puro: lo usano la pagina (components/media-partner/DiventaMediaPartner.tsx) e lo script
// del PDF (scripts/media-partner-pdf.mjs), cosi' pagina e PDF dicono sempre le stesse cose.

/** @typedef {'it'|'de'|'fr'|'en'} Lingua */
/** @typedef {{ src: string, t: string }} Poster */

export const EMAIL_PROPOSTA = 'cirano@tuttoitalia.ch'

const NUMERI = {
  it: [['95.000', 'visitatori al mese sul sito'], ['650.000+', 'italiani con passaporto in Svizzera'], ['28.800', 'contatti nella newsletter'], ['4', 'lingue: italiano, tedesco, francese, inglese']],
  de: [['95.000', 'Besucher pro Monat auf der Website'], ['650.000+', 'Italiener mit Pass in der Schweiz'], ['28.800', 'Kontakte im Newsletter'], ['4', 'Sprachen: Italienisch, Deutsch, Französisch, Englisch']],
  fr: [['95 000', 'visiteurs par mois sur le site'], ['650 000+', 'Italiens avec passeport en Suisse'], ['28 800', 'contacts dans la newsletter'], ['4', 'langues : italien, allemand, français, anglais']],
  en: [['95,000', 'website visitors a month'], ['650,000+', 'Italian passport holders in Switzerland'], ['28,800', 'newsletter contacts'], ['4', 'languages: Italian, German, French, English']],
}

export const TESTI = {
  it: {
    titoloPagina: 'TuttoItalia Media Partner del tuo evento',
    // accesso
    gPill: 'Area riservata ai promoter', gH1: 'Il tuo evento davanti alla comunità italiana in Svizzera',
    gP: 'Qui trovi cosa vuol dire avere TuttoItalia come Official Media Partner del tuo evento: tutti i posti del sito dove il tuo evento passa davanti agli altri, sul computer e sul telefono.',
    gPassi: ['Chiedi l\'accesso con i dati della tua agenzia.', 'La redazione controlla la richiesta.', 'Ricevi un link personale con il tuo codice.'],
    gH2: 'Richiedi l\'accesso', gSub: 'Solo per promoter, agenzie, organizzatori di concerti e spettacoli.',
    fNome: 'Nome e cognome', fAgenzia: 'Agenzia o promoter', fEmail: 'Email di lavoro', fTel: 'Telefono', fRuolo: 'Ruolo', fSito: 'Sito web', fEvento: 'Evento o artista che vuoi promuovere (facoltativo)',
    ruoli: ['Promoter / organizzatore', 'Agenzia di comunicazione', 'Ufficio stampa', 'Locale o teatro', 'Management artista'],
    fConsenso: 'Accetto che TuttoItalia usi questi dati per valutare la richiesta e contattarmi.', fInvia: 'Invia la richiesta', fInvio: 'Invio…',
    ok: 'Richiesta ricevuta. Quando la redazione l\'approva ricevi un\'email con il tuo link personale.',
    okGia: 'Abbiamo già la tua richiesta: ti scriviamo appena è approvata.',
    errCampi: 'Scrivi nome e agenzia.', errEmail: 'Controlla l\'indirizzo email.', errConsenso: 'Serve il consenso per inviare la richiesta.', errRete: 'Invio non riuscito. Riprova tra poco.',
    hoCodice: 'Hai già il tuo codice?', entra: 'Entra', codErr: 'Codice non valido o non ancora approvato.', verifica: 'Controllo il codice…',
    // area
    benv: (n, a) => `Benvenuto, <b>${n}</b> · ${a}`, esci: 'Esci',
    pill: 'Per promoter ed eventi', h1: 'Il tuo evento, <em>in prima fila</em> su TuttoItalia',
    intro: 'Quando TuttoItalia è Media Partner del tuo evento, questo ha un posto riservato in tutto il sito: locandina in evidenza, colori oro, bottone biglietti dedicato, articoli e newsletter. Per chi lo cerca e per chi ancora non sa che esiste.',
    proposta: 'Chiedi una proposta', pdf: 'Scarica il PDF',
    mappaH: 'La mappa della visibilità', mappaP: 'Ogni posto in cui il tuo evento si distingue dagli altri. Guarda come appare sul computer e sul telefono.',
    computer: 'Computer', telefono: 'Telefono',
    comeH: 'Come funziona', comeP: 'Dall\'accordo alle foto della serata: ci pensa la redazione.',
    passi: [['Accordo', 'Scegliamo insieme pacchetto, città e lingue.'], ['Pubblicazione', 'Evento in calendario e scheda in oro in 4 lingue, articolo di presentazione.'], ['Prevendita', 'In evidenza, newsletter, social e concorso biglietti seguono le date di vendita.'], ['La serata', 'Bottone biglietti fino all\'ultimo giorno, foto della serata per la galleria.'], ['Dopo', 'Galleria fotografica, resoconto e archivio con la cornice dorata.']],
    ctaH: 'Hai un evento in arrivo?', ctaP: 'Mandaci artista, città e data: ti rispondiamo con una proposta su misura.',
    oggetto: 'Proposta Media Partner',
    mpLabel: 'OFFICIAL MEDIA PARTNER', soloMP: 'Solo Media Partner', tutti: 'Tutti', agenda: 'Agenda', evento: 'L\'EVENTO', inProg: 'IN PROGRAMMA', mese: 'GEN', mpData: 'Media Partner · 9 gen',
    pdfSotto: 'Documento riservato per promoter e agenzie · www.tuttoitalia.ch',
    touch: [
      ['«In evidenza» nel calendario eventi', 'tuttoitalia.ch/eventi', 'In cima al calendario, sopra tutti gli altri eventi: la tua locandina a tutta altezza, in rotazione con gli altri eventi di cui siamo Media Partner. Sul telefono una grande e quattro piccole, sempre visibili prima dell\'elenco.'],
      ['La riga dell\'evento in oro', 'Calendario, elenco per mese', 'Fondo giallo, etichetta «Official Media Partner», locandina più grande (+25% sul computer, +10% sul telefono) e bottone Biglietti dorato. Gli altri eventi restano in bianco.'],
      ['Filtro «Solo Media Partner»', 'Calendario, filtri', 'Un filtro dorato che mostra solo gli eventi Media Partner. Il loro numero appare in testata accanto agli appuntamenti e alle città.'],
      ['Scheda evento in oro', 'tuttoitalia.ch/eventi/il-tuo-evento', 'Testata con i colori oro, locandina ufficiale con il marchio Official Media Partner, testo in un riquadro crema e bottone Biglietti dorato che porta alla tua biglietteria.'],
      ['Rubrica Eventi: agenda e carosello', 'tuttoitalia.ch/rubrica/eventi', 'L\'agenda della rubrica mostra i prossimi cinque eventi Media Partner. Dopo le prime notizie scorre il carosello delle locandine.'],
      ['Articoli con il box dell\'evento', 'Ogni articolo sull\'evento', 'Il box con data, luogo e biglietti porta la targhetta gialla Official Media Partner. Nelle rubriche la notizia ha una riga in evidenza con cornice gialla.'],
      ['Mappa degli eventi', 'Calendario, vista mappa', 'Il tuo evento ha il segnaposto oro e l\'etichetta «Media Partner» con la data.'],
      ['Ricerca del sito', 'tuttoitalia.ch/ricerca', 'Chi cerca l\'artista trova prima di tutto l\'evento in programma, in una card con la data in grande e i bottoni Biglietti e Dettagli.'],
      ['Muro dei Media Partner', 'eventi.tuttoitalia.ch/mediapartner', 'La pagina che raccoglie tutte le locandine degli eventi di cui siamo media partner, che si girano una dopo l\'altra.'],
      ['Archivio: la visibilità resta', 'Archivio eventi', 'Anche dopo la serata il tuo evento resta nell\'archivio con la cornice dorata, insieme alla galleria fotografica.'],
    ],
  },
  de: {
    titoloPagina: 'TuttoItalia als Media Partner Ihres Events',
    gPill: 'Geschützter Bereich für Veranstalter', gH1: 'Ihr Event vor der italienischen Community in der Schweiz',
    gP: 'Hier sehen Sie, was es heisst, TuttoItalia als Official Media Partner Ihres Events zu haben: alle Stellen der Website, an denen Ihr Event vor allen anderen steht, auf dem Computer und auf dem Handy.',
    gPassi: ['Beantragen Sie den Zugang mit den Daten Ihrer Agentur.', 'Die Redaktion prüft die Anfrage.', 'Sie erhalten einen persönlichen Link mit Ihrem Code.'],
    gH2: 'Zugang beantragen', gSub: 'Nur für Veranstalter, Agenturen und Organisatoren von Konzerten und Shows.',
    fNome: 'Vor- und Nachname', fAgenzia: 'Agentur oder Veranstalter', fEmail: 'Geschäftliche E-Mail', fTel: 'Telefon', fRuolo: 'Funktion', fSito: 'Website', fEvento: 'Event oder Künstler, den Sie bewerben möchten (optional)',
    ruoli: ['Veranstalter', 'Kommunikationsagentur', 'Pressestelle', 'Lokal oder Theater', 'Künstlermanagement'],
    fConsenso: 'Ich bin einverstanden, dass TuttoItalia diese Daten zur Prüfung der Anfrage und zur Kontaktaufnahme verwendet.', fInvia: 'Anfrage senden', fInvio: 'Wird gesendet…',
    ok: 'Anfrage erhalten. Sobald die Redaktion sie freigibt, erhalten Sie eine E-Mail mit Ihrem persönlichen Link.',
    okGia: 'Ihre Anfrage liegt uns bereits vor: Wir melden uns, sobald sie freigegeben ist.',
    errCampi: 'Bitte Name und Agentur angeben.', errEmail: 'Bitte die E-Mail-Adresse prüfen.', errConsenso: 'Für die Anfrage braucht es Ihr Einverständnis.', errRete: 'Senden nicht möglich. Bitte gleich nochmals versuchen.',
    hoCodice: 'Haben Sie bereits einen Code?', entra: 'Eintreten', codErr: 'Code ungültig oder noch nicht freigegeben.', verifica: 'Code wird geprüft…',
    benv: (n, a) => `Willkommen, <b>${n}</b> · ${a}`, esci: 'Abmelden',
    pill: 'Für Veranstalter und Events', h1: 'Ihr Event <em>in der ersten Reihe</em> auf TuttoItalia',
    intro: 'Ist TuttoItalia Media Partner Ihres Events, hat Ihr Event auf der ganzen Website einen reservierten Platz: Plakat im Fokus, goldene Farben, eigener Ticket-Button, Artikel und Newsletter. Für alle, die es suchen. Und für alle, die noch nicht wissen, dass es stattfindet.',
    proposta: 'Angebot anfragen', pdf: 'PDF herunterladen',
    mappaH: 'Die Karte der Sichtbarkeit', mappaP: 'Jede Stelle, an der sich Ihr Event von den anderen abhebt. Sehen Sie, wie es auf dem Computer und auf dem Handy aussieht.',
    computer: 'Computer', telefono: 'Handy',
    comeH: 'So funktioniert es', comeP: 'Von der Vereinbarung bis zu den Fotos des Abends: Die Redaktion kümmert sich darum.',
    passi: [['Vereinbarung', 'Gemeinsam wählen wir Paket, Städte und Sprachen.'], ['Veröffentlichung', 'Event im Kalender und goldene Eventseite in 4 Sprachen, Vorstellungsartikel.'], ['Vorverkauf', 'Fokus, Newsletter, Social Media und Ticketverlosung folgen den Verkaufsdaten.'], ['Der Abend', 'Ticket-Button bis zum letzten Tag, Fotos des Abends für die Galerie.'], ['Danach', 'Fotogalerie, Bericht und Archiv mit goldenem Rahmen.']],
    ctaH: 'Steht ein Event an?', ctaP: 'Senden Sie uns Künstler, Stadt und Datum: Wir antworten mit einem passenden Angebot.',
    oggetto: 'Angebot Media Partner',
    mpLabel: 'OFFICIAL MEDIA PARTNER', soloMP: 'Nur Media Partner', tutti: 'Alle', agenda: 'Agenda', evento: 'DAS EVENT', inProg: 'DEMNÄCHST', mese: 'JAN', mpData: 'Media Partner · 9. Jan.',
    pdfSotto: 'Vertrauliches Dokument für Veranstalter und Agenturen · www.tuttoitalia.ch',
    touch: [
      ['«Im Fokus» im Eventkalender', 'tuttoitalia.ch/de/eventi', 'Ganz oben im Kalender, über allen anderen Events: Ihr Plakat in voller Höhe, im Wechsel mit den anderen Events, deren Media Partner wir sind. Auf dem Handy ein grosses und vier kleine, immer vor der Liste sichtbar.'],
      ['Die goldene Eventzeile', 'Kalender, Liste nach Monat', 'Gelber Hintergrund, Etikett «Official Media Partner», grösseres Plakat (+25% auf dem Computer, +10% auf dem Handy) und goldener Ticket-Button. Die anderen Events bleiben weiss.'],
      ['Filter «Nur Media Partner»', 'Kalender, Filter', 'Ein goldener Filter, der nur die Media-Partner-Events zeigt. Ihre Anzahl steht im Kopf neben Terminen und Städten.'],
      ['Goldene Eventseite', 'tuttoitalia.ch/de/eventi/ihr-event', 'Kopf in Gold, offizielles Plakat mit dem Zeichen Official Media Partner, Text in einem cremefarbenen Rahmen und goldener Ticket-Button zu Ihrem Ticketverkauf.'],
      ['Rubrik Events: Agenda und Karussell', 'tuttoitalia.ch/de/rubrica/...', 'Die Agenda der Rubrik zeigt die nächsten fünf Media-Partner-Events. Nach den ersten Artikeln läuft das Plakat-Karussell.'],
      ['Artikel mit der Event-Box', 'Jeder Artikel zum Event', 'Die Box mit Datum, Ort und Tickets trägt das gelbe Schild Official Media Partner. In den Rubriken steht der Artikel in einer hervorgehobenen Zeile mit gelbem Rahmen.'],
      ['Eventkarte', 'Kalender, Kartenansicht', 'Ihr Event hat die goldene Markierung und das Etikett «Media Partner» mit Datum.'],
      ['Suche auf der Website', 'tuttoitalia.ch/de/ricerca', 'Wer den Künstler sucht, findet zuerst das kommende Event, in einer Karte mit grossem Datum und den Buttons Tickets und Details.'],
      ['Wand der Media Partner', 'eventi.tuttoitalia.ch/mediapartner', 'Die Seite mit allen Plakaten der Events, deren Media Partner wir sind, die sich nacheinander drehen.'],
      ['Archiv: Die Sichtbarkeit bleibt', 'Eventarchiv', 'Auch nach dem Abend bleibt Ihr Event mit goldenem Rahmen im Archiv, zusammen mit der Fotogalerie.'],
    ],
  },
  fr: {
    titoloPagina: 'TuttoItalia Media Partner de votre événement',
    gPill: 'Espace réservé aux promoteurs', gH1: 'Votre événement devant la communauté italienne de Suisse',
    gP: 'Découvrez ce que signifie avoir TuttoItalia comme Official Media Partner de votre événement : tous les emplacements du site où votre événement passe devant les autres, sur ordinateur et sur mobile.',
    gPassi: ['Demandez l\'accès avec les données de votre agence.', 'La rédaction vérifie la demande.', 'Vous recevez un lien personnel avec votre code.'],
    gH2: 'Demander l\'accès', gSub: 'Réservé aux promoteurs, agences et organisateurs de concerts et spectacles.',
    fNome: 'Prénom et nom', fAgenzia: 'Agence ou promoteur', fEmail: 'E-mail professionnel', fTel: 'Téléphone', fRuolo: 'Fonction', fSito: 'Site web', fEvento: 'Événement ou artiste à promouvoir (facultatif)',
    ruoli: ['Promoteur / organisateur', 'Agence de communication', 'Service de presse', 'Salle ou théâtre', 'Management d\'artiste'],
    fConsenso: 'J\'accepte que TuttoItalia utilise ces données pour évaluer la demande et me contacter.', fInvia: 'Envoyer la demande', fInvio: 'Envoi…',
    ok: 'Demande reçue. Dès que la rédaction l\'approuve, vous recevez un e-mail avec votre lien personnel.',
    okGia: 'Nous avons déjà votre demande : nous vous écrivons dès qu\'elle est approuvée.',
    errCampi: 'Indiquez votre nom et votre agence.', errEmail: 'Vérifiez l\'adresse e-mail.', errConsenso: 'Votre accord est nécessaire pour envoyer la demande.', errRete: 'Envoi impossible. Réessayez dans un instant.',
    hoCodice: 'Vous avez déjà votre code ?', entra: 'Entrer', codErr: 'Code non valide ou pas encore approuvé.', verifica: 'Vérification du code…',
    benv: (n, a) => `Bienvenue, <b>${n}</b> · ${a}`, esci: 'Se déconnecter',
    pill: 'Pour promoteurs et événements', h1: 'Votre événement <em>au premier rang</em> sur TuttoItalia',
    intro: 'Quand TuttoItalia est Media Partner de votre événement, celui-ci a une place réservée sur tout le site : affiche à la une, couleurs or, bouton billets dédié, articles et newsletter. Pour ceux qui le cherchent et pour ceux qui ne savent pas encore qu\'il existe.',
    proposta: 'Demander une proposition', pdf: 'Télécharger le PDF',
    mappaH: 'La carte de la visibilité', mappaP: 'Chaque emplacement où votre événement se distingue des autres. Voyez comment il apparaît sur ordinateur et sur mobile.',
    computer: 'Ordinateur', telefono: 'Mobile',
    comeH: 'Comment ça marche', comeP: 'De l\'accord aux photos de la soirée : la rédaction s\'en occupe.',
    passi: [['Accord', 'Nous choisissons ensemble formule, villes et langues.'], ['Publication', 'Événement dans l\'agenda et fiche or en 4 langues, article de présentation.'], ['Prévente', 'À la une, newsletter, réseaux sociaux et concours de billets suivent les dates de vente.'], ['La soirée', 'Bouton billets jusqu\'au dernier jour, photos de la soirée pour la galerie.'], ['Après', 'Galerie photos, compte rendu et archive avec le cadre doré.']],
    ctaH: 'Un événement en préparation ?', ctaP: 'Envoyez-nous artiste, ville et date : nous vous répondons avec une proposition sur mesure.',
    oggetto: 'Proposition Media Partner',
    mpLabel: 'OFFICIAL MEDIA PARTNER', soloMP: 'Seulement Media Partner', tutti: 'Tous', agenda: 'Agenda', evento: 'L\'ÉVÉNEMENT', inProg: 'À VENIR', mese: 'JANV', mpData: 'Media Partner · 9 janv.',
    pdfSotto: 'Document réservé aux promoteurs et agences · www.tuttoitalia.ch',
    touch: [
      ['«À la une» dans l\'agenda', 'tuttoitalia.ch/fr/eventi', 'En haut de l\'agenda, au-dessus de tous les autres événements : votre affiche en grand, en rotation avec les autres événements dont nous sommes media partner. Sur mobile une grande et quatre petites, toujours visibles avant la liste.'],
      ['La ligne de l\'événement en or', 'Agenda, liste par mois', 'Fond jaune, étiquette «Official Media Partner», affiche plus grande (+25% sur ordinateur, +10% sur mobile) et bouton Billets doré. Les autres événements restent en blanc.'],
      ['Filtre «Seulement Media Partner»', 'Agenda, filtres', 'Un filtre doré qui n\'affiche que les événements Media Partner. Leur nombre figure en tête à côté des rendez-vous et des villes.'],
      ['Fiche événement en or', 'tuttoitalia.ch/fr/eventi/votre-evenement', 'En-tête aux couleurs or, affiche officielle avec la marque Official Media Partner, texte dans un cadre crème et bouton Billets doré vers votre billetterie.'],
      ['Rubrique Événements : agenda et carrousel', 'tuttoitalia.ch/fr/rubrica/...', 'L\'agenda de la rubrique montre les cinq prochains événements Media Partner. Après les premières actualités défile le carrousel des affiches.'],
      ['Articles avec l\'encadré de l\'événement', 'Chaque article sur l\'événement', 'L\'encadré avec date, lieu et billets porte la plaquette jaune Official Media Partner. Dans les rubriques, l\'article a une ligne mise en avant avec un cadre jaune.'],
      ['Carte des événements', 'Agenda, vue carte', 'Votre événement a le repère doré et l\'étiquette «Media Partner» avec la date.'],
      ['Recherche du site', 'tuttoitalia.ch/fr/ricerca', 'Qui cherche l\'artiste trouve d\'abord l\'événement à venir, dans une carte avec la date en grand et les boutons Billets et Détails.'],
      ['Mur des Media Partner', 'eventi.tuttoitalia.ch/mediapartner', 'La page qui réunit toutes les affiches des événements dont nous sommes media partner, qui tournent l\'une après l\'autre.'],
      ['Archive : la visibilité reste', 'Archive des événements', 'Même après la soirée, votre événement reste dans l\'archive avec le cadre doré, avec la galerie photos.'],
    ],
  },
  en: {
    titoloPagina: 'TuttoItalia as Media Partner of your event',
    gPill: 'Restricted area for promoters', gH1: 'Your event in front of the Italian community in Switzerland',
    gP: 'Here you see what it means to have TuttoItalia as Official Media Partner of your event: every place on the site where your event comes before the others, on desktop and on mobile.',
    gPassi: ['Request access with your agency details.', 'The newsroom checks the request.', 'You receive a personal link with your code.'],
    gH2: 'Request access', gSub: 'Only for promoters, agencies and organisers of concerts and shows.',
    fNome: 'Full name', fAgenzia: 'Agency or promoter', fEmail: 'Work email', fTel: 'Phone', fRuolo: 'Role', fSito: 'Website', fEvento: 'Event or artist you want to promote (optional)',
    ruoli: ['Promoter / organiser', 'Communication agency', 'Press office', 'Venue or theatre', 'Artist management'],
    fConsenso: 'I agree that TuttoItalia may use this data to assess the request and contact me.', fInvia: 'Send request', fInvio: 'Sending…',
    ok: 'Request received. Once the newsroom approves it you will get an email with your personal link.',
    okGia: 'We already have your request: we will write as soon as it is approved.',
    errCampi: 'Please enter your name and agency.', errEmail: 'Please check the email address.', errConsenso: 'Your consent is needed to send the request.', errRete: 'Sending failed. Please try again shortly.',
    hoCodice: 'Already have your code?', entra: 'Enter', codErr: 'Invalid code or not approved yet.', verifica: 'Checking the code…',
    benv: (n, a) => `Welcome, <b>${n}</b> · ${a}`, esci: 'Sign out',
    pill: 'For promoters and events', h1: 'Your event <em>front row</em> on TuttoItalia',
    intro: 'When TuttoItalia is Media Partner of your event, it gets a reserved place across the whole site: featured poster, gold colours, a dedicated tickets button, articles and newsletter. For people looking for it and for those who do not know about it yet.',
    proposta: 'Ask for a proposal', pdf: 'Download the PDF',
    mappaH: 'The visibility map', mappaP: 'Every place where your event stands out from the others. See how it looks on desktop and on mobile.',
    computer: 'Desktop', telefono: 'Mobile',
    comeH: 'How it works', comeP: 'From the agreement to the photos of the night: the newsroom takes care of it.',
    passi: [['Agreement', 'Together we choose package, cities and languages.'], ['Publication', 'Event in the calendar and gold event page in 4 languages, presentation article.'], ['Presale', 'Featured slot, newsletter, social media and ticket giveaway follow the sales dates.'], ['The night', 'Tickets button until the last day, photos of the night for the gallery.'], ['Afterwards', 'Photo gallery, review and archive with the gold frame.']],
    ctaH: 'Have an event coming up?', ctaP: 'Send us artist, city and date: we will reply with a tailored proposal.',
    oggetto: 'Media Partner proposal',
    mpLabel: 'OFFICIAL MEDIA PARTNER', soloMP: 'Media Partners only', tutti: 'All', agenda: 'Agenda', evento: 'THE EVENT', inProg: 'COMING UP', mese: 'JAN', mpData: 'Media Partner · 9 Jan',
    pdfSotto: 'Confidential document for promoters and agencies · www.tuttoitalia.ch',
    touch: [
      ['«Featured» in the events calendar', 'tuttoitalia.ch/en/eventi', 'At the top of the calendar, above every other event: your poster at full height, rotating with the other events we are media partner of. On mobile one large and four small, always visible before the list.'],
      ['The gold event row', 'Calendar, monthly list', 'Yellow background, «Official Media Partner» label, larger poster (+25% on desktop, +10% on mobile) and gold Tickets button. The other events stay white.'],
      ['«Media Partners only» filter', 'Calendar, filters', 'A gold filter that shows only Media Partner events. Their number appears in the header next to events and cities.'],
      ['Gold event page', 'tuttoitalia.ch/en/eventi/your-event', 'Gold header, official poster with the Official Media Partner mark, text in a cream frame and a gold Tickets button leading to your box office.'],
      ['Events section: agenda and carousel', 'tuttoitalia.ch/en/rubrica/...', 'The section agenda shows the next five Media Partner events. After the first stories the poster carousel scrolls by.'],
      ['Articles with the event box', 'Every article about the event', 'The box with date, venue and tickets carries the yellow Official Media Partner plate. In the sections the story gets a highlighted row with a yellow frame.'],
      ['Events map', 'Calendar, map view', 'Your event gets the gold pin and the «Media Partner» label with the date.'],
      ['Site search', 'tuttoitalia.ch/en/ricerca', 'Anyone searching for the artist first finds the upcoming event, in a card with a large date and the Tickets and Details buttons.'],
      ['Media Partner wall', 'eventi.tuttoitalia.ch/mediapartner', 'The page that gathers all posters of the events we are media partner of, flipping one after the other.'],
      ['Archive: the visibility stays', 'Events archive', 'Even after the night your event stays in the archive with the gold frame, together with the photo gallery.'],
    ],
  },
}

export const numeri = lang => NUMERI[lang] || NUMERI.it
const ID = ['evid', 'riga', 'filtro', 'scheda', 'rubrica', 'articolo', 'mappa', 'ricerca', 'muro', 'archivio']

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

/**
 * Miniatura di un posto del sito. dev: 'd' computer, 'm' telefono.
 * @param {string} id @param {'d'|'m'} dev @param {Poster[]} pp @param {Lingua} lang @param {number} nMP
 */
export function miniatura(id, dev, pp, lang, nMP = 15) {
  const t = TESTI[lang] || TESTI.it
  const m = dev === 'm'
  const P = i => pp.length ? pp[i % pp.length] : { src: '', t: '' }
  const img = i => P(i).src ? `<img src="${esc(P(i).src)}" alt="" loading="lazy">` : ''
  const L = (w = '') => `<div class="h ${w}"></div>`
  const riga = (i, oro) => `<div class="riga ${oro ? 'oro' : ''}"><div class="g">${oro ? '08' : '12'}<br><span>${t.mese}</span></div><div class="p">${img(i)}</div><div class="t">${oro ? `<div class="lbl">★ ${t.mpLabel}</div>` : ''}${L('s')}${L('xs')}<div class="bt ${oro ? '' : 'n'}"></div></div></div>`
  const Po = (i, x = '') => `<div class="poster ${x}">${img(i)}</div>`
  let h = ''
  switch (id) {
    case 'evid': h = m ? `${L('s')}<div class="grid evid-m">${[0, 1, 2, 3, 4].map(i => Po(i)).join('')}</div>${riga(5)}`
      : `${L('xs')}<div class="grid evid-d"><div class="poster">${img(0)}<span class="tag">★ MEDIA PARTNER</span></div>${[1, 2, 3, 4].map(i => Po(i)).join('')}</div>`; break
    case 'riga': h = `${L('xs')}${riga(5)}${riga(1, true)}${riga(4)}`; break
    case 'filtro': h = `<div class="pills"><span>${t.tutti}</span><span class="oro">★ ${esc(t.soloMP)} ${nMP}</span><span>${{ it: 'Zurigo', de: 'Zürich', fr: 'Zurich', en: 'Zurich' }[lang] || 'Zurigo'}</span></div><div class="cifre"><b>70</b><b>28</b><b class="oro">${nMP}</b></div>${riga(1, true)}${riga(3, true)}`; break
    case 'scheda': h = `<div class="striscia"></div><div class="grid ${m ? 'uno' : 'due'}"><div class="grid">${Po(1)}<div class="targa">★ ${t.mpLabel}</div></div><div class="grid top">${L()}${L('s')}<div class="bt lungo"></div><div class="crema">${L()}${L()}${L('s')}</div></div></div>`; break
    case 'rubrica': h = `${L('s')}<div class="box"><b>${t.agenda}</b>${[0, 1, 2].map(() => `<div class="ag"><span>★</span>${L('s')}</div>`).join('')}</div><div class="caros ${m ? 'tre' : ''}">${[0, 1, 2, 3, 4].slice(0, m ? 3 : 5).map(i => Po(i)).join('')}</div>`; break
    case 'articolo': h = `<div class="grid ${m ? '' : 'art'}"><div class="grid">${L()}${L()}${L('s')}${L()}${L('s')}</div><div class="box"><b class="ev">${t.evento}</b>${L('s')}${L('xs')}<div class="bt pieno"></div><div class="targa">★ MEDIA PARTNER</div></div></div><div class="riga oro solo"><div class="p">${img(4)}</div><div class="t"><div class="lbl">★ ${t.mpLabel}</div>${L()}</div></div>`; break
    case 'mappa': h = `<div class="mappa"><i class="pin" style="left:20%;top:55%"></i><i class="pin" style="left:68%;top:35%"></i><i class="pin oro" style="left:46%;top:38%"></i><div class="fum" style="left:${m ? 28 : 50}%;top:12%">★ ${esc(t.mpData)}</div><i class="pin" style="left:78%;top:70%"></i></div>`; break
    case 'ricerca': h = `<div class="campo">${esc((P(1).t || 'Brignano').toLowerCase())}</div><div class="fut"><div class="d">9<br><span>${t.mese}</span></div><div class="grid"><span class="ip">${t.inProg}</span>${L('s')}<div class="bt ar"></div></div></div>${L()}${L('s')}`; break
    case 'muro': h = `<div class="grid muro">${[0, 1, 2, 3, 4, 5].map(i => Po(i)).join('')}</div>`; break
    case 'archivio': h = `<div class="grid arch">${Po(6)}${Po(5, 'oro')}${Po(3)}${m ? '' : Po(4) + Po(2, 'oro') + Po(0)}</div>`; break
  }
  const corpo = `<div class="mk">${h}</div>`
  return m ? `<div class="tel"><div class="notch"></div>${corpo}</div>` : `<div class="schermo"><div class="barra"><i></i><i></i><i></i></div>${corpo}</div>`
}

/** Le dieci schede della mappa, ognuna con le due miniature (computer e telefono). */
export function schede(lang, pp, nMP) {
  const t = TESTI[lang] || TESTI.it
  return t.touch.map(([tit, dove, p], i) => `<article class="s-card"><span class="n">${String(i + 1).padStart(2, '0')}</span><div class="mini-d">${miniatura(ID[i], 'd', pp, lang, nMP)}</div><div class="mini-m">${miniatura(ID[i], 'm', pp, lang, nMP)}</div><h3>${esc(tit)}</h3><p>${esc(p)}</p><span class="dove">${esc(dove)}</span></article>`).join('')
}

/** CSS delle miniature e delle schede (prefisso .dmp). Lo usano pagina e PDF. */
export const CSS = `
.dmp .schermo{background:#fff;border-radius:12px;overflow:hidden;border:1px solid #ddd}
.dmp .schermo .barra{height:16px;background:#f1f1f1;border-bottom:1px solid #e5e5e5;display:flex;align-items:center;gap:4px;padding:0 6px}
.dmp .schermo .barra i{width:6px;height:6px;border-radius:50%;background:#d0d0d0}
.dmp .tel{width:100%;max-width:190px;margin:0 auto;border-radius:24px;border:6px solid #1a1a1a;overflow:hidden;background:#fff}
.dmp .tel .notch{height:12px;background:#1a1a1a;width:40%;margin:0 auto;border-radius:0 0 8px 8px}
.dmp .mk{padding:8px;font-size:9px;line-height:1.2;color:#333;display:grid;gap:6px;background:#f4f2ed;font-family:Roboto,Arial,sans-serif}
.dmp .mk .h{height:8px;border-radius:3px;background:#d8d4ca}.dmp .mk .h.s{width:60%}.dmp .mk .h.xs{width:35%}
.dmp .mk .poster{border-radius:6px;overflow:hidden;position:relative;background:#222}
.dmp .mk .poster img,.dmp .mk .p img{width:100%;height:100%;object-fit:cover;display:block}
.dmp .mk .tag{position:absolute;left:5px;bottom:5px;background:linear-gradient(135deg,#f7d774,#d9a520);color:#3d2a00;font-weight:800;font-size:6.5px;letter-spacing:.08em;padding:2px 5px;border-radius:99px}
.dmp .mk .riga{display:grid;grid-template-columns:22px 34px 1fr;gap:5px;align-items:center;background:#fff;border:1px solid #e3e0d8;border-radius:6px;padding:4px}
.dmp .mk .riga.oro{background:#fff6dc;border-color:#e2c46b;grid-template-columns:22px 44px 1fr}
.dmp .mk .riga.solo{grid-template-columns:44px 1fr}
.dmp .mk .riga .g{font-weight:800;font-size:11px;text-align:center;color:#131313;line-height:1}.dmp .mk .riga .g span{font-size:6px}
.dmp .mk .riga .p{aspect-ratio:4/5;border-radius:3px;overflow:hidden;background:#ccc}
.dmp .mk .riga .t{display:grid;gap:3px}
.dmp .mk .lbl{color:#8a6400;font-weight:800;font-size:6.5px;letter-spacing:.08em}
.dmp .mk .bt{height:9px;width:38px;border-radius:99px;background:linear-gradient(135deg,#e9b93c,#c98f0e)}
.dmp .mk .bt.n{background:#fff;border:1px solid #131313}.dmp .mk .bt.lungo{width:60px;height:12px}.dmp .mk .bt.pieno{width:100%}.dmp .mk .bt.ar{background:#d9480f}
.dmp .mk .grid{display:grid;gap:5px}.dmp .mk .grid.top{align-content:start}
.dmp .mk .evid-d{grid-template-columns:1.3fr 1fr 1fr;grid-template-rows:1fr 1fr;height:120px}.dmp .mk .evid-d .poster:first-child{grid-row:span 2}
.dmp .mk .evid-m{grid-template-columns:repeat(4,1fr)}.dmp .mk .evid-m .poster:first-child{grid-column:1/-1;aspect-ratio:1/1.05}.dmp .mk .evid-m .poster{aspect-ratio:4/5}
.dmp .mk .box{background:#fff;border:1px solid #e3e0d8;border-radius:6px;padding:5px;display:grid;gap:4px}
.dmp .mk .box .ev{font-size:7px;color:#c8102e}.dmp .mk .ag{display:flex;gap:4px;align-items:center;color:#8a6400}.dmp .mk .ag .h{flex:1}
.dmp .mk .targa{background:linear-gradient(135deg,#f2c84b,#d9a520);border-radius:99px;min-height:10px;font-size:6px;font-weight:800;color:#3d2a00;display:grid;place-items:center;letter-spacing:.06em;text-align:center;padding:1px 4px}
.dmp .mk .crema{background:#fff8e6;border:1.5px solid #e2c46b;border-radius:6px;padding:5px;display:grid;gap:3px}
.dmp .mk .striscia{height:8px;background:linear-gradient(90deg,#f2c84b,#c98f0e);border-radius:3px}
.dmp .mk .due{grid-template-columns:1fr 1fr}.dmp .mk .uno{grid-template-columns:1fr}.dmp .mk .art{grid-template-columns:1fr 46px;gap:6px}
.dmp .mk .caros{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}.dmp .mk .caros.tre{grid-template-columns:repeat(3,1fr)}.dmp .mk .caros .poster{aspect-ratio:4/5}
.dmp .mk .pills{display:flex;gap:4px;flex-wrap:wrap}.dmp .mk .pills span{background:#fff;border:1px solid #ddd;border-radius:99px;padding:2px 6px}.dmp .mk .pills .oro{background:#fff8e1;border-color:#e2c46b;color:#7a5600;font-weight:700}
.dmp .mk .cifre{display:flex;gap:10px}.dmp .mk .cifre b{font-size:14px}.dmp .mk .cifre .oro{color:#8a6400}
.dmp .mk .mappa{height:110px;border-radius:6px;background:linear-gradient(160deg,#e9efe6,#dfe7dc);position:relative;overflow:hidden}
.dmp .mk .mappa .pin{position:absolute;width:12px;height:12px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#c8102e}
.dmp .mk .mappa .pin.oro{background:#d9a520;width:16px;height:16px;box-shadow:0 0 0 4px rgba(217,165,32,.25)}
.dmp .mk .mappa .fum{position:absolute;background:#fff;border-radius:5px;padding:3px 5px;font-size:6.5px;font-weight:800;color:#8a6400;box-shadow:0 2px 6px rgba(0,0,0,.15);white-space:nowrap}
.dmp .mk .campo{background:#fff;border:1.5px solid #ddd;border-radius:99px;padding:3px 8px;color:#999}
.dmp .mk .fut{border:1.5px solid #d9480f;border-radius:6px;background:#fff;display:grid;grid-template-columns:24px 1fr;gap:5px;padding:4px}
.dmp .mk .fut .d{background:#d9480f;color:#fff;border-radius:4px;font-weight:800;text-align:center;font-size:10px;padding:2px 0;line-height:1.05}.dmp .mk .fut .d span{font-size:6px}
.dmp .mk .fut .ip{color:#d9480f;font-weight:800;font-size:6.5px}
.dmp .mk .muro,.dmp .mk .arch{grid-template-columns:repeat(3,1fr)}.dmp .mk .muro .poster,.dmp .mk .arch .poster{aspect-ratio:4/5}
.dmp .mk .arch .poster.oro{outline:2px solid #d9a520;outline-offset:1px}
.dmp .s-griglia{display:grid;gap:14px}
@media(min-width:700px){.dmp .s-griglia{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1050px){.dmp .s-griglia{grid-template-columns:repeat(3,minmax(0,1fr))}}
.dmp .s-card{background:#fff;border:1px solid #e3e0d8;border-radius:18px;padding:12px;display:grid;gap:10px;align-content:start;min-width:0}
.dmp .s-card .n{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;color:#8a6400;font-size:14px;letter-spacing:.1em}
.dmp .s-card h3{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;font-size:23px;line-height:1.05;color:#131313;margin:0}
.dmp .s-card p{margin:0;font-size:14px;line-height:1.45;color:#2b2b2b}
.dmp .s-card .dove{font-size:12.5px;color:#62666d;word-break:break-word}
.dmp.su-tel .mini-d,.dmp:not(.su-tel) .mini-m{display:none}
`
