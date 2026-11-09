// Testi della bacheca «Biglietti cercati e offerti» (/biglietti) in 4 lingue.
import type { Lang } from '@/lib/i18n'

export type TestiBacheca = {
  meta: { titolo: string; descrizione: string }
  occhiello: string; titolo: string; titoloRosso: string; lead: string
  vendo: string; cerco: string; vendoBtn: string; cercoBtn: string
  regole: string[]
  filtroEvento: string; tuttiEventi: string; tutti: string
  nessuno: string; nessunoEvento: string; caricamento: string; errore: string
  biglietto: string; biglietti: string; aBiglietto: string; prezzoOriginale: string; budget: string; settore: string
  scheda: string; daNome: string; scrivi: string; scriviPh: string; invia: string; inviato: string; vaiMessaggi: string
  accediPer: string; registrati: string; accedi: string
  miei: string; ritira: string; ritiraConf: string; stati: Record<string, string>; nota: string
  form: {
    titolo: string; evento: string; eventoPh: string; eventoNessuno: string; verso: string; quantita: string
    settorePh: string; valuta: string; originale: string; originaleAiuto: string; prezzo: string; prezzoCerco: string
    sopraOriginale: string; notaL: string; notaPh: string; conferma: string; invia: string; annulla: string; ok: string; chiudi: string
  }
  sicurezzaTitolo: string; sicurezza: string[]
  avvertenza: string
  comeTitolo: string; come: { t: string; d: string }[]
  box: { titolo: string; testo: string; bottone: string }
}

const it: TestiBacheca = {
  meta: {
    titolo: 'Biglietti cercati e offerti: concerti e partite',
    descrizione: 'Non puoi più andare a un concerto o a una partita? Cerchi un biglietto esaurito? Pubblica un annuncio gratis sulla bacheca di tuttoItalia.ch: mai sopra il prezzo originale.',
  },
  occhiello: 'Bacheca della community',
  titolo: 'Biglietti cercati',
  titoloRosso: 'e offerti',
  lead: 'Non puoi più andare a un concerto o a una partita? Cerchi un biglietto per un evento esaurito? Pubblica un annuncio gratis: gli altri lettori ti scrivono con i messaggi del sito.',
  vendo: 'Vendo', cerco: 'Cerco', vendoBtn: 'Vendo biglietti', cercoBtn: 'Cerco biglietti',
  regole: ['Mai sopra il prezzo originale', 'Annunci controllati dalla redazione', 'Contatto protetto: il tuo numero resta privato'],
  filtroEvento: 'Evento', tuttiEventi: 'Tutti gli eventi', tutti: 'Tutti',
  nessuno: 'Nessun annuncio per ora. Pubblica il primo!',
  nessunoEvento: 'Nessun annuncio per questo evento. Pubblica il primo: chi cerca o vende ti scriverà.',
  caricamento: 'Caricamento…', errore: 'Qualcosa non ha funzionato, riprova.',
  biglietto: 'biglietto', biglietti: 'biglietti', aBiglietto: 'a biglietto', prezzoOriginale: 'Prezzo originale', budget: 'Budget fino a', settore: 'Settore',
  scheda: 'Scheda evento', daNome: 'Annuncio di', scrivi: 'Scrivi', scriviPh: 'Scrivi un messaggio…', invia: 'Invia', inviato: 'Messaggio inviato. La risposta arriverà nei tuoi messaggi.', vaiMessaggi: 'Vai ai messaggi',
  accediPer: 'Per scrivere o pubblicare serve un account gratuito.', registrati: 'Registrati gratis', accedi: 'Accedi',
  miei: 'I tuoi annunci', ritira: 'Ritira', ritiraConf: 'Vuoi ritirare questo annuncio? Non sarà più visibile.',
  stati: { in_attesa: 'In revisione', pubblicato: 'Online', rifiutato: 'Non approvato', scaduto: 'Scaduto' },
  nota: 'Motivo',
  form: {
    titolo: 'Nuovo annuncio biglietti', evento: 'Evento', eventoPh: 'Scrivi il nome dell\'artista, della squadra o della città', eventoNessuno: 'Nessun evento trovato nel calendario. Se manca, segnalacelo da «Segnala un evento».',
    verso: 'Vendi o cerchi?', quantita: 'Quanti biglietti', settorePh: 'Settore, tribuna o posto (facoltativo)', valuta: 'Valuta',
    originale: 'Prezzo originale a biglietto', originaleAiuto: 'Quello pagato alla biglietteria ufficiale.', prezzo: 'Prezzo a cui lo cedi, a biglietto', prezzoCerco: 'Budget massimo a biglietto (facoltativo)',
    sopraOriginale: 'Il prezzo non può superare il prezzo originale.', notaL: 'Note (facoltativo)', notaPh: 'Per esempio: biglietti nominativi, cambio nome possibile, consegna a Zurigo…',
    conferma: 'Confermo che i biglietti sono miei e che li cedo al massimo al prezzo che ho pagato.',
    invia: 'Invia l\'annuncio', annulla: 'Annulla', ok: 'Grazie! L\'annuncio è in revisione: lo pubblichiamo appena la redazione lo controlla.', chiudi: 'Chiudi',
  },
  sicurezzaTitolo: 'Come comprare senza brutte sorprese',
  sicurezza: [
    'Non pagare mai in anticipo a chi non conosci. Chi manda la stessa offerta a tante persone è quasi sempre un truffatore.',
    'Se la biglietteria ha un sistema ufficiale di rivendita o di cambio nome (per esempio quello di Ticketcorner), usalo: il vecchio biglietto viene annullato e ne ricevi uno nuovo.',
    'Meglio incontrarsi di persona e pagare quando hai il biglietto in mano. Un PDF o uno screenshot si può copiare e vendere più volte.',
    'Qualcosa non ti convince? Usa «Segnala»: la redazione controlla e blocca gli account sospetti.',
  ],
  avvertenza: 'tuttoItalia.ch pubblica solo gli annunci dei lettori: non vende biglietti, non incassa pagamenti e non garantisce i biglietti. Accordi e pagamenti avvengono direttamente fra le persone. Alcuni biglietti sono nominativi oppure non si possono rivendere: controlla le condizioni dell\'organizzatore.',
  comeTitolo: 'Come funziona',
  come: [
    { t: 'Scegli l\'evento', d: 'Dal calendario di tuttoItalia.ch: concerti, partite, spettacoli.' },
    { t: 'Scrivi l\'annuncio', d: 'Vendo o cerco, quanti biglietti, settore e prezzo. Mai sopra il prezzo originale.' },
    { t: 'Ricevi i messaggi', d: 'Chi è interessato ti scrive dal sito. L\'annuncio sparisce da solo dopo l\'evento.' },
  ],
  box: { titolo: 'Non puoi più andare?', testo: 'Cedi i tuoi biglietti o trovane uno sulla bacheca dei lettori. Mai sopra il prezzo originale.', bottone: 'Bacheca biglietti' },
}

const de: TestiBacheca = {
  meta: {
    titolo: 'Tickets gesucht und angeboten: Konzerte und Spiele',
    descrizione: 'Du kannst nicht an ein Konzert oder Spiel? Du suchst ein ausverkauftes Ticket? Gib gratis ein Inserat auf der Pinnwand von tuttoItalia.ch auf: nie über dem Originalpreis.',
  },
  occhiello: 'Pinnwand der Community',
  titolo: 'Tickets gesucht',
  titoloRosso: 'und angeboten',
  lead: 'Du kannst nicht mehr an ein Konzert oder Spiel? Du suchst ein Ticket für einen ausverkauften Anlass? Gib gratis ein Inserat auf: andere Leser schreiben dir über die Nachrichten der Website.',
  vendo: 'Biete', cerco: 'Suche', vendoBtn: 'Tickets anbieten', cercoBtn: 'Tickets suchen',
  regole: ['Nie über dem Originalpreis', 'Von der Redaktion geprüfte Inserate', 'Geschützter Kontakt: deine Nummer bleibt privat'],
  filtroEvento: 'Anlass', tuttiEventi: 'Alle Anlässe', tutti: 'Alle',
  nessuno: 'Noch keine Inserate. Gib das erste auf!',
  nessunoEvento: 'Noch keine Inserate für diesen Anlass. Gib das erste auf: wer sucht oder anbietet, schreibt dir.',
  caricamento: 'Wird geladen…', errore: 'Etwas hat nicht geklappt, bitte nochmals versuchen.',
  biglietto: 'Ticket', biglietti: 'Tickets', aBiglietto: 'pro Ticket', prezzoOriginale: 'Originalpreis', budget: 'Budget bis', settore: 'Sektor',
  scheda: 'Zum Anlass', daNome: 'Inserat von', scrivi: 'Schreiben', scriviPh: 'Schreib eine Nachricht…', invia: 'Senden', inviato: 'Nachricht gesendet. Die Antwort kommt in deine Nachrichten.', vaiMessaggi: 'Zu den Nachrichten',
  accediPer: 'Zum Schreiben oder Inserieren brauchst du ein Gratiskonto.', registrati: 'Gratis registrieren', accedi: 'Anmelden',
  miei: 'Deine Inserate', ritira: 'Zurückziehen', ritiraConf: 'Inserat zurückziehen? Es ist dann nicht mehr sichtbar.',
  stati: { in_attesa: 'In Prüfung', pubblicato: 'Online', rifiutato: 'Nicht freigegeben', scaduto: 'Abgelaufen' },
  nota: 'Grund',
  form: {
    titolo: 'Neues Ticket-Inserat', evento: 'Anlass', eventoPh: 'Name von Künstler, Team oder Stadt eingeben', eventoNessuno: 'Kein Anlass im Kalender gefunden. Fehlt er, melde ihn über «Anlass melden».',
    verso: 'Bietest oder suchst du?', quantita: 'Anzahl Tickets', settorePh: 'Sektor, Tribüne oder Platz (freiwillig)', valuta: 'Währung',
    originale: 'Originalpreis pro Ticket', originaleAiuto: 'Der an der offiziellen Kasse bezahlte Preis.', prezzo: 'Dein Preis pro Ticket', prezzoCerco: 'Maximales Budget pro Ticket (freiwillig)',
    sopraOriginale: 'Der Preis darf den Originalpreis nicht übersteigen.', notaL: 'Bemerkungen (freiwillig)', notaPh: 'Zum Beispiel: personalisierte Tickets, Namensänderung möglich, Übergabe in Zürich…',
    conferma: 'Ich bestätige, dass die Tickets mir gehören und ich sie höchstens zum bezahlten Preis abgebe.',
    invia: 'Inserat senden', annulla: 'Abbrechen', ok: 'Danke! Das Inserat wird geprüft und erscheint, sobald die Redaktion es freigegeben hat.', chiudi: 'Schliessen',
  },
  sicurezzaTitolo: 'So kaufst du ohne böse Überraschungen',
  sicurezza: [
    'Zahle nie im Voraus an Unbekannte. Wer dasselbe Angebot an viele Leute schickt, ist fast immer ein Betrüger.',
    'Hat die Ticketstelle ein offizielles Weiterverkaufs- oder Namensänderungssystem (zum Beispiel von Ticketcorner), nutze es: das alte Ticket wird annulliert und du erhältst ein neues.',
    'Am besten persönlich treffen und erst zahlen, wenn du das Ticket in der Hand hast. Ein PDF oder Screenshot lässt sich kopieren und mehrfach verkaufen.',
    'Etwas kommt dir komisch vor? Nutze «Melden»: die Redaktion prüft und sperrt verdächtige Konten.',
  ],
  avvertenza: 'tuttoItalia.ch veröffentlicht nur die Inserate der Leser: wir verkaufen keine Tickets, nehmen keine Zahlungen entgegen und garantieren keine Tickets. Absprachen und Zahlungen erfolgen direkt zwischen den Personen. Manche Tickets sind personalisiert oder dürfen nicht weiterverkauft werden: prüfe die Bedingungen des Veranstalters.',
  comeTitolo: 'So funktioniert es',
  come: [
    { t: 'Anlass wählen', d: 'Aus dem Kalender von tuttoItalia.ch: Konzerte, Spiele, Shows.' },
    { t: 'Inserat schreiben', d: 'Biete oder suche, Anzahl, Sektor und Preis. Nie über dem Originalpreis.' },
    { t: 'Nachrichten erhalten', d: 'Interessierte schreiben dir über die Website. Das Inserat verschwindet nach dem Anlass von selbst.' },
  ],
  box: { titolo: 'Du kannst nicht hin?', testo: 'Gib deine Tickets weiter oder finde eines auf der Pinnwand der Leser. Nie über dem Originalpreis.', bottone: 'Ticket-Pinnwand' },
}

const fr: TestiBacheca = {
  meta: {
    titolo: 'Billets cherchés et proposés : concerts et matchs',
    descrizione: 'Vous ne pouvez plus aller à un concert ou à un match ? Vous cherchez un billet épuisé ? Publiez une annonce gratuite sur le tableau de tuttoItalia.ch : jamais au-dessus du prix d\'origine.',
  },
  occhiello: 'Tableau de la communauté',
  titolo: 'Billets cherchés',
  titoloRosso: 'et proposés',
  lead: 'Vous ne pouvez plus aller à un concert ou à un match ? Vous cherchez un billet pour un événement complet ? Publiez une annonce gratuite : les autres lecteurs vous écrivent par la messagerie du site.',
  vendo: 'Je vends', cerco: 'Je cherche', vendoBtn: 'Vendre des billets', cercoBtn: 'Chercher des billets',
  regole: ['Jamais au-dessus du prix d\'origine', 'Annonces contrôlées par la rédaction', 'Contact protégé : votre numéro reste privé'],
  filtroEvento: 'Événement', tuttiEventi: 'Tous les événements', tutti: 'Tous',
  nessuno: 'Aucune annonce pour l\'instant. Publiez la première !',
  nessunoEvento: 'Aucune annonce pour cet événement. Publiez la première : qui cherche ou vend vous écrira.',
  caricamento: 'Chargement…', errore: 'Quelque chose n\'a pas fonctionné, réessayez.',
  biglietto: 'billet', biglietti: 'billets', aBiglietto: 'par billet', prezzoOriginale: 'Prix d\'origine', budget: 'Budget jusqu\'à', settore: 'Secteur',
  scheda: 'Fiche de l\'événement', daNome: 'Annonce de', scrivi: 'Écrire', scriviPh: 'Écrivez un message…', invia: 'Envoyer', inviato: 'Message envoyé. La réponse arrivera dans vos messages.', vaiMessaggi: 'Voir les messages',
  accediPer: 'Pour écrire ou publier, il faut un compte gratuit.', registrati: 'Inscription gratuite', accedi: 'Connexion',
  miei: 'Vos annonces', ritira: 'Retirer', ritiraConf: 'Retirer cette annonce ? Elle ne sera plus visible.',
  stati: { in_attesa: 'En vérification', pubblicato: 'En ligne', rifiutato: 'Non approuvée', scaduto: 'Expirée' },
  nota: 'Motif',
  form: {
    titolo: 'Nouvelle annonce de billets', evento: 'Événement', eventoPh: 'Nom de l\'artiste, de l\'équipe ou de la ville', eventoNessuno: 'Aucun événement trouvé dans le calendrier. S\'il manque, signalez-le avec «Signaler un événement».',
    verso: 'Vous vendez ou cherchez ?', quantita: 'Nombre de billets', settorePh: 'Secteur, tribune ou place (facultatif)', valuta: 'Devise',
    originale: 'Prix d\'origine par billet', originaleAiuto: 'Celui payé à la billetterie officielle.', prezzo: 'Votre prix par billet', prezzoCerco: 'Budget maximum par billet (facultatif)',
    sopraOriginale: 'Le prix ne peut pas dépasser le prix d\'origine.', notaL: 'Remarques (facultatif)', notaPh: 'Par exemple : billets nominatifs, changement de nom possible, remise à Zurich…',
    conferma: 'Je confirme que les billets m\'appartiennent et que je les cède au maximum au prix payé.',
    invia: 'Envoyer l\'annonce', annulla: 'Annuler', ok: 'Merci ! L\'annonce est en vérification : elle sera publiée dès que la rédaction l\'aura contrôlée.', chiudi: 'Fermer',
  },
  sicurezzaTitolo: 'Acheter sans mauvaises surprises',
  sicurezza: [
    'Ne payez jamais d\'avance un inconnu. Qui envoie la même offre à beaucoup de personnes est presque toujours un escroc.',
    'Si la billetterie propose une revente officielle ou un changement de nom (par exemple celui de Ticketcorner), utilisez-le : l\'ancien billet est annulé et vous en recevez un nouveau.',
    'Mieux vaut se rencontrer en personne et payer quand vous avez le billet en main. Un PDF ou une capture d\'écran se copie et se vend plusieurs fois.',
    'Quelque chose vous semble louche ? Utilisez «Signaler» : la rédaction vérifie et bloque les comptes suspects.',
  ],
  avvertenza: 'tuttoItalia.ch publie seulement les annonces des lecteurs : nous ne vendons pas de billets, n\'encaissons aucun paiement et ne garantissons pas les billets. Accords et paiements se font directement entre les personnes. Certains billets sont nominatifs ou ne peuvent pas être revendus : vérifiez les conditions de l\'organisateur.',
  comeTitolo: 'Comment ça marche',
  come: [
    { t: 'Choisissez l\'événement', d: 'Dans le calendrier de tuttoItalia.ch : concerts, matchs, spectacles.' },
    { t: 'Rédigez l\'annonce', d: 'Vente ou recherche, nombre de billets, secteur et prix. Jamais au-dessus du prix d\'origine.' },
    { t: 'Recevez les messages', d: 'Les intéressés vous écrivent depuis le site. L\'annonce disparaît d\'elle-même après l\'événement.' },
  ],
  box: { titolo: 'Vous ne pouvez plus y aller ?', testo: 'Cédez vos billets ou trouvez-en un sur le tableau des lecteurs. Jamais au-dessus du prix d\'origine.', bottone: 'Tableau des billets' },
}

const en: TestiBacheca = {
  meta: {
    titolo: 'Tickets wanted and offered: concerts and matches',
    descrizione: 'Can\'t make it to a concert or a match? Looking for a sold out ticket? Post a free listing on the tuttoItalia.ch board: never above the original price.',
  },
  occhiello: 'Community board',
  titolo: 'Tickets wanted',
  titoloRosso: 'and offered',
  lead: 'Can\'t make it to a concert or a match anymore? Looking for a ticket to a sold out event? Post a free listing: other readers write to you through the site\'s messages.',
  vendo: 'Selling', cerco: 'Wanted', vendoBtn: 'Sell tickets', cercoBtn: 'Find tickets',
  regole: ['Never above the original price', 'Listings checked by the editorial team', 'Protected contact: your number stays private'],
  filtroEvento: 'Event', tuttiEventi: 'All events', tutti: 'All',
  nessuno: 'No listings yet. Post the first one!',
  nessunoEvento: 'No listings for this event yet. Post the first one: people buying or selling will write to you.',
  caricamento: 'Loading…', errore: 'Something went wrong, please try again.',
  biglietto: 'ticket', biglietti: 'tickets', aBiglietto: 'per ticket', prezzoOriginale: 'Original price', budget: 'Budget up to', settore: 'Section',
  scheda: 'Event page', daNome: 'Listing by', scrivi: 'Write', scriviPh: 'Write a message…', invia: 'Send', inviato: 'Message sent. The reply will arrive in your messages.', vaiMessaggi: 'Go to messages',
  accediPer: 'You need a free account to write or post.', registrati: 'Sign up free', accedi: 'Log in',
  miei: 'Your listings', ritira: 'Withdraw', ritiraConf: 'Withdraw this listing? It will no longer be visible.',
  stati: { in_attesa: 'Under review', pubblicato: 'Live', rifiutato: 'Not approved', scaduto: 'Expired' },
  nota: 'Reason',
  form: {
    titolo: 'New ticket listing', evento: 'Event', eventoPh: 'Type the artist, team or city', eventoNessuno: 'No event found in the calendar. If it is missing, tell us with «Submit an event».',
    verso: 'Selling or looking?', quantita: 'Number of tickets', settorePh: 'Section, stand or seat (optional)', valuta: 'Currency',
    originale: 'Original price per ticket', originaleAiuto: 'What you paid at the official box office.', prezzo: 'Your price per ticket', prezzoCerco: 'Maximum budget per ticket (optional)',
    sopraOriginale: 'The price cannot exceed the original price.', notaL: 'Notes (optional)', notaPh: 'For example: named tickets, name change possible, handover in Zurich…',
    conferma: 'I confirm the tickets are mine and I am passing them on at no more than the price I paid.',
    invia: 'Send listing', annulla: 'Cancel', ok: 'Thank you! Your listing is under review: we publish it as soon as the editorial team has checked it.', chiudi: 'Close',
  },
  sicurezzaTitolo: 'How to buy without nasty surprises',
  sicurezza: [
    'Never pay strangers in advance. Someone sending the same offer to many people is almost always a scammer.',
    'If the box office has an official resale or name change system (Ticketcorner\'s, for example), use it: the old ticket is cancelled and you get a new one.',
    'Better to meet in person and pay when you hold the ticket. A PDF or screenshot can be copied and sold several times.',
    'Something feels wrong? Use «Report»: the editorial team checks and blocks suspicious accounts.',
  ],
  avvertenza: 'tuttoItalia.ch only publishes readers\' listings: we do not sell tickets, take payments or guarantee tickets. Arrangements and payments happen directly between people. Some tickets are named or cannot be resold: check the organiser\'s conditions.',
  comeTitolo: 'How it works',
  come: [
    { t: 'Pick the event', d: 'From the tuttoItalia.ch calendar: concerts, matches, shows.' },
    { t: 'Write the listing', d: 'Selling or wanted, how many, section and price. Never above the original price.' },
    { t: 'Get messages', d: 'Interested readers write to you on the site. The listing disappears by itself after the event.' },
  ],
  box: { titolo: 'Can\'t make it?', testo: 'Pass on your tickets or find one on the readers\' board. Never above the original price.', bottone: 'Ticket board' },
}

export const TB: Record<Lang, TestiBacheca> = { it, de, fr, en }
