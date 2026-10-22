// Testi del nuovo design degli annunci (apertura case vacanza, schede, pagina annuncio, cartine).
// A parte da community-testi.ts per non allargare ancora quel tipo enorme.
import type { Lang } from '@/lib/i18n'

export type TestiVetrina = {
  comunita: string; heroOcchiello: string; heroTitolo: string; heroTitoloRosso: string; heroLead: string
  scopri: string; proponi: string; controllato: string; nessunaCommissione: string
  verificato: string; ospitiN: string; camereN: string; cameraN: string; localiN: string
  doveSono: string; doveSonoSub: string; tuttaItalia: string; budget: string
  come: string; passi: { t: string; d: string }[]
  bandaOcchiello: string; bandaTitolo: string; bandaTesto: string; bandaPunti: string[]
  tutteFoto: string; fotoN: string; chiudi: string; prec: string; succ: string
  cosaOffre: string; laCasa: string; descrizione: string; doveSiTrova: string; vediCartina: string
  apriMappa: string; doveNota: string; doveRegione: string; propostaDa: string; controllatoRed: string
  altre: string; altreIn: string; scriviA: string; msgPh: string; dettagli: string
}

export const TV: Record<Lang, TestiVetrina> = {
  it: {
    comunita: 'Community', heroOcchiello: 'Dalla community di tuttoItalia', heroTitolo: 'Case vacanza in Italia, da italiani', heroTitoloRosso: 'che vivono in Svizzera',
    heroLead: 'Appartamenti al mare, case in campagna e rustici in montagna proposti dai nostri lettori. Scrivi direttamente a chi affitta e accordati su date e prezzo.',
    scopri: 'Scopri le case', proponi: 'Proponi la tua casa', controllato: 'Ogni annuncio controllato dalla redazione', nessunaCommissione: 'Nessuna commissione',
    verificato: 'Verificato', ospitiN: 'ospiti', camereN: 'camere', cameraN: 'camera', localiN: 'locali',
    doveSono: 'Dove sono le case', doveSonoSub: 'Tocca una regione per vedere solo le sue case.', tuttaItalia: 'Tutte le regioni', budget: 'Budget',
    come: 'Come funziona',
    passi: [
      { t: 'Scegli la casa', d: 'Guarda foto, prezzi e servizi. Ogni annuncio è controllato dalla redazione prima di andare online.' },
      { t: 'Scrivi al proprietario', d: 'Con l\'iscrizione gratuita mandi un messaggio dal sito, oppure usi telefono ed email se li ha resi pubblici.' },
      { t: 'Accordatevi direttamente', d: 'Date, caparra e pagamento li decidete tra voi. tuttoItalia non prende commissioni.' },
    ],
    bandaOcchiello: 'Per i proprietari', bandaTitolo: 'Hai una casa in Italia da affittare?', bandaTesto: 'Pubblicala gratis: la vedono gli italiani che vivono in Svizzera e leggono tuttoItalia.ch.',
    bandaPunti: ['Fino a 8 foto e tutti i servizi', 'Online per 60 giorni, rinnovabile', 'I contatti arrivano nella tua area membri'],
    tutteFoto: 'Tutte le foto', fotoN: 'foto', chiudi: 'Chiudi', prec: 'Foto precedente', succ: 'Foto successiva',
    cosaOffre: 'Cosa offre', laCasa: 'La casa', descrizione: 'Descrizione', doveSiTrova: 'Dove si trova', vediCartina: 'Vedi sulla cartina',
    apriMappa: 'Apri in Google Maps', doveNota: 'La cartina mostra il paese, non l\'indirizzo: quello lo dà il proprietario a chi prenota.', doveRegione: 'Regione',
    propostaDa: 'Proposta da', controllatoRed: 'annuncio controllato dalla redazione',
    altre: 'Altri annunci', altreIn: 'Altre case in', scriviA: 'Scrivi a', msgPh: 'Ciao, vorrei sapere se è libera dal … al … per … persone.', dettagli: 'Dettagli',
  },
  de: {
    comunita: 'Community', heroOcchiello: 'Aus der tuttoItalia-Community', heroTitolo: 'Ferienhäuser in Italien, von Italienern', heroTitoloRosso: 'die in der Schweiz leben',
    heroLead: 'Wohnungen am Meer, Landhäuser und Rustici in den Bergen, angeboten von unseren Leserinnen und Lesern. Schreib direkt dem Vermieter und vereinbart Daten und Preis.',
    scopri: 'Häuser entdecken', proponi: 'Dein Haus anbieten', controllato: 'Jedes Inserat von der Redaktion geprüft', nessunaCommissione: 'Keine Provision',
    verificato: 'Geprüft', ospitiN: 'Gäste', camereN: 'Schlafzimmer', cameraN: 'Schlafzimmer', localiN: 'Zimmer',
    doveSono: 'Wo die Häuser stehen', doveSonoSub: 'Tippe auf eine Region, um nur ihre Häuser zu sehen.', tuttaItalia: 'Alle Regionen', budget: 'Budget',
    come: 'So funktioniert es',
    passi: [
      { t: 'Haus auswählen', d: 'Fotos, Preise und Ausstattung ansehen. Jedes Inserat prüft die Redaktion, bevor es online geht.' },
      { t: 'Dem Vermieter schreiben', d: 'Mit der kostenlosen Registrierung schreibst du über die Website, oder du nutzt Telefon und E-Mail, wenn sie angegeben sind.' },
      { t: 'Direkt vereinbaren', d: 'Daten, Anzahlung und Bezahlung regelt ihr unter euch. tuttoItalia verlangt keine Provision.' },
    ],
    bandaOcchiello: 'Für Eigentümer', bandaTitolo: 'Hast du ein Haus in Italien zu vermieten?', bandaTesto: 'Inseriere es kostenlos: Italiener in der Schweiz, die tuttoItalia.ch lesen, sehen es.',
    bandaPunti: ['Bis zu 8 Fotos und die ganze Ausstattung', '60 Tage online, verlängerbar', 'Anfragen kommen in deinen Mitgliederbereich'],
    tutteFoto: 'Alle Fotos', fotoN: 'Fotos', chiudi: 'Schliessen', prec: 'Vorheriges Foto', succ: 'Nächstes Foto',
    cosaOffre: 'Ausstattung', laCasa: 'Das Haus', descrizione: 'Beschreibung', doveSiTrova: 'Lage', vediCartina: 'Auf der Karte ansehen',
    apriMappa: 'In Google Maps öffnen', doveNota: 'Die Karte zeigt den Ort, nicht die Adresse: diese erhältst du vom Eigentümer bei der Buchung.', doveRegione: 'Region',
    propostaDa: 'Angeboten von', controllatoRed: 'von der Redaktion geprüftes Inserat',
    altre: 'Weitere Inserate', altreIn: 'Weitere Häuser in', scriviA: 'Schreib an', msgPh: 'Hallo, ist das Haus vom … bis … für … Personen frei?', dettagli: 'Details',
  },
  fr: {
    comunita: 'Communauté', heroOcchiello: 'De la communauté tuttoItalia', heroTitolo: 'Maisons de vacances en Italie, par des Italiens', heroTitoloRosso: 'qui vivent en Suisse',
    heroLead: 'Appartements à la mer, maisons de campagne et rustici à la montagne proposés par nos lecteurs. Écrivez directement au propriétaire pour les dates et le prix.',
    scopri: 'Voir les maisons', proponi: 'Proposer votre maison', controllato: 'Chaque annonce vérifiée par la rédaction', nessunaCommissione: 'Aucune commission',
    verificato: 'Vérifiée', ospitiN: 'personnes', camereN: 'chambres', cameraN: 'chambre', localiN: 'pièces',
    doveSono: 'Où sont les maisons', doveSonoSub: 'Touchez une région pour ne voir que ses maisons.', tuttaItalia: 'Toutes les régions', budget: 'Budget',
    come: 'Comment ça marche',
    passi: [
      { t: 'Choisissez la maison', d: 'Photos, prix et équipements. Chaque annonce est vérifiée par la rédaction avant sa mise en ligne.' },
      { t: 'Écrivez au propriétaire', d: 'Avec l\'inscription gratuite vous écrivez depuis le site, ou par téléphone et e-mail s\'ils sont publics.' },
      { t: 'Arrangez-vous directement', d: 'Dates, acompte et paiement se décident entre vous. tuttoItalia ne prend aucune commission.' },
    ],
    bandaOcchiello: 'Pour les propriétaires', bandaTitolo: 'Vous avez une maison en Italie à louer ?', bandaTesto: 'Publiez-la gratuitement : les Italiens de Suisse qui lisent tuttoItalia.ch la verront.',
    bandaPunti: ['Jusqu\'à 8 photos et tous les équipements', 'En ligne 60 jours, renouvelable', 'Les contacts arrivent dans votre espace membre'],
    tutteFoto: 'Toutes les photos', fotoN: 'photos', chiudi: 'Fermer', prec: 'Photo précédente', succ: 'Photo suivante',
    cosaOffre: 'Équipements', laCasa: 'La maison', descrizione: 'Description', doveSiTrova: 'Où elle se trouve', vediCartina: 'Voir sur la carte',
    apriMappa: 'Ouvrir dans Google Maps', doveNota: 'La carte montre la localité, pas l\'adresse : le propriétaire la donne à la réservation.', doveRegione: 'Région',
    propostaDa: 'Proposée par', controllatoRed: 'annonce vérifiée par la rédaction',
    altre: 'Autres annonces', altreIn: 'Autres maisons en', scriviA: 'Écrire à', msgPh: 'Bonjour, la maison est-elle libre du … au … pour … personnes ?', dettagli: 'Détails',
  },
  en: {
    comunita: 'Community', heroOcchiello: 'From the tuttoItalia community', heroTitolo: 'Holiday homes in Italy, from Italians', heroTitoloRosso: 'living in Switzerland',
    heroLead: 'Seaside flats, country houses and mountain rustici offered by our readers. Write directly to the owner and agree on dates and price.',
    scopri: 'Browse homes', proponi: 'List your home', controllato: 'Every listing checked by our editors', nessunaCommissione: 'No commission',
    verificato: 'Checked', ospitiN: 'guests', camereN: 'bedrooms', cameraN: 'bedroom', localiN: 'rooms',
    doveSono: 'Where the homes are', doveSonoSub: 'Tap a region to see only its homes.', tuttaItalia: 'All regions', budget: 'Budget',
    come: 'How it works',
    passi: [
      { t: 'Choose a home', d: 'Look at photos, prices and amenities. Every listing is checked by our editors before it goes online.' },
      { t: 'Write to the owner', d: 'With free registration you send a message from the site, or use phone and email if the owner made them public.' },
      { t: 'Agree directly', d: 'Dates, deposit and payment are between you. tuttoItalia takes no commission.' },
    ],
    bandaOcchiello: 'For owners', bandaTitolo: 'Do you have a home in Italy to rent out?', bandaTesto: 'List it for free: Italians living in Switzerland who read tuttoItalia.ch will see it.',
    bandaPunti: ['Up to 8 photos and all amenities', 'Online for 60 days, renewable', 'Enquiries arrive in your member area'],
    tutteFoto: 'All photos', fotoN: 'photos', chiudi: 'Close', prec: 'Previous photo', succ: 'Next photo',
    cosaOffre: 'Amenities', laCasa: 'The home', descrizione: 'Description', doveSiTrova: 'Location', vediCartina: 'See on the map',
    apriMappa: 'Open in Google Maps', doveNota: 'The map shows the town, not the address: the owner gives it when you book.', doveRegione: 'Region',
    propostaDa: 'Listed by', controllatoRed: 'listing checked by our editors',
    altre: 'More listings', altreIn: 'More homes in', scriviA: 'Write to', msgPh: 'Hi, is it free from … to … for … people?', dettagli: 'Details',
  },
}
