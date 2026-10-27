import type { Lang } from '@/lib/i18n'

// Testi dei blocchi della scheda evento ridisegnata (ottobre 2026, linea premium di /eventi):
// testata, «In breve», menu delle sezioni, biglietti, luogo, calendario, condivisione, barra mobile.
export type TestiScheda = {
  inBreve: string
  sezioni: string
  navPanoramica: string; navBiglietti: string; navLuogo: string; navDate: string; navArticoli: string; navFoto: string; navDomande: string
  lEvento: string
  // tessere «In breve»
  data: string; porte: string; inizio: string; sala: string; citta: string; prezzo: string; categoria: string; disponibilita: string
  inVendita: string; ultimi: string; soldOut: string; libero: string; nonInVendita: string; annullato: string; rimandato: string
  // biglietti
  bigliettiTitolo: string; consiglio: string
  // luogo
  ilLuogo: string; indicazioni: string; mappaDi: (x: string) => string; apriMappaGrande: string
  // azioni
  calendario: string; googleCal: string; fileIcs: string; condividi: string; whatsapp: string; copiaLink: string; linkCopiato: string; email: string; altreApp: string
  // conto alla rovescia
  oggi: string; domani: string; traGiorni: (n: number) => string
  // barra mobile
  biglietti: string
}

const IT: TestiScheda = {
  inBreve: 'In breve', sezioni: 'Sezioni della pagina',
  navPanoramica: 'Panoramica', navBiglietti: 'Biglietti', navLuogo: 'Luogo', navDate: 'Date del tour', navArticoli: 'Articoli', navFoto: 'Foto', navDomande: 'Domande',
  lEvento: "L'evento",
  data: 'Data', porte: 'Apertura porte', inizio: 'Inizio', sala: 'Sala', citta: 'Città', prezzo: 'Biglietti da', categoria: 'Categoria', disponibilita: 'Biglietti',
  inVendita: 'In vendita', ultimi: 'Ultimi biglietti', soldOut: 'Sold out', libero: 'Ingresso libero', nonInVendita: 'Non più in vendita', annullato: 'Data annullata', rimandato: 'Data rinviata',
  bigliettiTitolo: 'Biglietti',
  consiglio: 'Acquista solo dai canali ufficiali indicati qui: i biglietti comprati da privati o su siti di rivendita non autorizzati possono non essere validi.',
  ilLuogo: 'Il luogo', indicazioni: 'Indicazioni stradali', mappaDi: x => `Mappa: ${x}`, apriMappaGrande: 'Apri in Google Maps',
  calendario: 'Aggiungi al calendario', googleCal: 'Google Calendar', fileIcs: 'Apple, Outlook (.ics)', condividi: 'Condividi', whatsapp: 'WhatsApp', copiaLink: 'Copia il link', linkCopiato: 'Link copiato', email: 'Email', altreApp: 'Altre app…',
  oggi: 'Oggi', domani: 'Domani', traGiorni: n => `Tra ${n} giorni`,
  biglietti: 'Biglietti',
}
const DE: TestiScheda = {
  inBreve: 'Auf einen Blick', sezioni: 'Abschnitte der Seite',
  navPanoramica: 'Übersicht', navBiglietti: 'Tickets', navLuogo: 'Ort', navDate: 'Tourdaten', navArticoli: 'Artikel', navFoto: 'Fotos', navDomande: 'Fragen',
  lEvento: 'Das Event',
  data: 'Datum', porte: 'Türöffnung', inizio: 'Beginn', sala: 'Halle', citta: 'Stadt', prezzo: 'Tickets ab', categoria: 'Kategorie', disponibilita: 'Tickets',
  inVendita: 'Im Verkauf', ultimi: 'Letzte Tickets', soldOut: 'Ausverkauft', libero: 'Eintritt frei', nonInVendita: 'Nicht mehr im Verkauf', annullato: 'Termin abgesagt', rimandato: 'Termin verschoben',
  bigliettiTitolo: 'Tickets',
  consiglio: 'Kaufe nur über die hier genannten offiziellen Kanäle: Tickets von Privatpersonen oder von nicht autorisierten Wiederverkaufsseiten sind möglicherweise ungültig.',
  ilLuogo: 'Der Ort', indicazioni: 'Route planen', mappaDi: x => `Karte: ${x}`, apriMappaGrande: 'In Google Maps öffnen',
  calendario: 'Zum Kalender hinzufügen', googleCal: 'Google Kalender', fileIcs: 'Apple, Outlook (.ics)', condividi: 'Teilen', whatsapp: 'WhatsApp', copiaLink: 'Link kopieren', linkCopiato: 'Link kopiert', email: 'E-Mail', altreApp: 'Weitere Apps…',
  oggi: 'Heute', domani: 'Morgen', traGiorni: n => `In ${n} Tagen`,
  biglietti: 'Tickets',
}
const FR: TestiScheda = {
  inBreve: 'En bref', sezioni: 'Sections de la page',
  navPanoramica: 'Aperçu', navBiglietti: 'Billets', navLuogo: 'Lieu', navDate: 'Dates de la tournée', navArticoli: 'Articles', navFoto: 'Photos', navDomande: 'Questions',
  lEvento: 'L’événement',
  data: 'Date', porte: 'Ouverture des portes', inizio: 'Début', sala: 'Salle', citta: 'Ville', prezzo: 'Billets dès', categoria: 'Catégorie', disponibilita: 'Billets',
  inVendita: 'En vente', ultimi: 'Derniers billets', soldOut: 'Complet', libero: 'Entrée libre', nonInVendita: 'Plus en vente', annullato: 'Date annulée', rimandato: 'Date reportée',
  bigliettiTitolo: 'Billets',
  consiglio: 'Achetez uniquement via les canaux officiels indiqués ici : les billets achetés à des particuliers ou sur des sites de revente non autorisés peuvent ne pas être valables.',
  ilLuogo: 'Le lieu', indicazioni: 'Itinéraire', mappaDi: x => `Carte : ${x}`, apriMappaGrande: 'Ouvrir dans Google Maps',
  calendario: 'Ajouter au calendrier', googleCal: 'Google Agenda', fileIcs: 'Apple, Outlook (.ics)', condividi: 'Partager', whatsapp: 'WhatsApp', copiaLink: 'Copier le lien', linkCopiato: 'Lien copié', email: 'E-mail', altreApp: 'Autres apps…',
  oggi: 'Aujourd’hui', domani: 'Demain', traGiorni: n => `Dans ${n} jours`,
  biglietti: 'Billets',
}
const EN: TestiScheda = {
  inBreve: 'At a glance', sezioni: 'Page sections',
  navPanoramica: 'Overview', navBiglietti: 'Tickets', navLuogo: 'Venue', navDate: 'Tour dates', navArticoli: 'Articles', navFoto: 'Photos', navDomande: 'Questions',
  lEvento: 'The event',
  data: 'Date', porte: 'Doors open', inizio: 'Start', sala: 'Venue', citta: 'City', prezzo: 'Tickets from', categoria: 'Category', disponibilita: 'Tickets',
  inVendita: 'On sale', ultimi: 'Last tickets', soldOut: 'Sold out', libero: 'Free admission', nonInVendita: 'No longer on sale', annullato: 'Date cancelled', rimandato: 'Date postponed',
  bigliettiTitolo: 'Tickets',
  consiglio: 'Buy only through the official channels listed here: tickets bought from private sellers or from unauthorised resale sites may not be valid.',
  ilLuogo: 'The venue', indicazioni: 'Directions', mappaDi: x => `Map: ${x}`, apriMappaGrande: 'Open in Google Maps',
  calendario: 'Add to calendar', googleCal: 'Google Calendar', fileIcs: 'Apple, Outlook (.ics)', condividi: 'Share', whatsapp: 'WhatsApp', copiaLink: 'Copy link', linkCopiato: 'Link copied', email: 'Email', altreApp: 'Other apps…',
  oggi: 'Today', domani: 'Tomorrow', traGiorni: n => `In ${n} days`,
  biglietti: 'Tickets',
}

export const TS: Record<Lang, TestiScheda> = { it: IT, de: DE, fr: FR, en: EN }
