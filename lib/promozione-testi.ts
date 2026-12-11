// Testi della promozione a pagamento degli annunci (I miei annunci e liste), in 4 lingue.
// Prezzi e giorni arrivano dall'API (my.tuttoitalia.ch/api/pubblico/community/promozione).
import type { Lang } from '@/lib/i18n'

export type CodiceOfferta = 'evidenza_30' | 'evidenza_90' | 'social' | 'redazionale' | 'newsletter'

type TestiPromo = {
  etichetta: string; metti: string; evidenzaFino: string; titolo: string; chiudi: string; scegli: string; attendi: string
  attivata: string; errore: string; membership: string; vaiAnnunci: string; giorni: string; unaTantum: string; consigliata: string; casaVacanza: string; lettori: string; invio: string
  offerte: Record<CodiceOfferta, { nome: string; voci: string[] }>
}

export const TP: Record<Lang, TestiPromo> = {
  it: {
    membership: 'La membership non riguarda gli annunci. Per dare più visibilità a un annuncio usa «Metti in evidenza» nei tuoi annunci.', vaiAnnunci: 'Vai ai miei annunci',
    etichetta: 'In evidenza', metti: 'Metti in evidenza', evidenzaFino: 'In evidenza fino al', titolo: 'Dai più visibilità al tuo annuncio',
    chiudi: 'Chiudi', scegli: 'Scegli e paga', attendi: 'Un momento…', attivata: 'Grazie! Il pagamento è arrivato e la promozione è attiva.',
    errore: 'Non è stato possibile aprire il pagamento. Riprova tra poco.', giorni: 'giorni', unaTantum: 'una tantum', consigliata: 'La più scelta',
    casaVacanza: 'Case vacanza', lettori: 'lettori', invio: 'per invio',
    offerte: {
      evidenza_30: { nome: 'In evidenza 30 giorni', voci: ['In cima alla lista con l\'etichetta «In evidenza»', 'Attivo subito dopo il pagamento'] },
      evidenza_90: { nome: 'In evidenza 90 giorni', voci: ['In cima alla lista con l\'etichetta «In evidenza»', 'Tre mesi al prezzo di poco più di due'] },
      social: { nome: 'Social e newsletter', voci: ['Post su Facebook e Instagram di tuttoItalia con foto e link', 'Segnalazione nella newsletter a 2\'500 lettori', '90 giorni in evidenza compresi'] },
      redazionale: { nome: 'Articolo in 4 lingue', voci: ['Articolo della redazione in italiano, tedesco, francese e inglese', 'Rilancio su Facebook e Instagram', '90 giorni in evidenza compresi'] },
      newsletter: { nome: 'Annuncio in newsletter', voci: ['Il tuo annuncio con foto e link nella newsletter di tuttoItalia', 'Scegli tu quanti lettori raggiungere'] },
    },
  },
  de: {
    membership: 'Die Mitgliedschaft betrifft keine Inserate. Um ein Inserat sichtbarer zu machen, nutze «Hervorheben» bei deinen Inseraten.', vaiAnnunci: 'Zu meinen Inseraten',
    etichetta: 'Hervorgehoben', metti: 'Hervorheben', evidenzaFino: 'Hervorgehoben bis', titolo: 'Mehr Sichtbarkeit für dein Inserat',
    chiudi: 'Schliessen', scegli: 'Wählen und bezahlen', attendi: 'Einen Moment…', attivata: 'Danke! Die Zahlung ist eingegangen und die Aktion ist aktiv.',
    errore: 'Die Zahlung konnte nicht geöffnet werden. Bitte versuche es gleich noch einmal.', giorni: 'Tage', unaTantum: 'einmalig', consigliata: 'Am beliebtesten',
    casaVacanza: 'Ferienhäuser', lettori: 'Leser', invio: 'pro Versand',
    offerte: {
      evidenza_30: { nome: '30 Tage hervorgehoben', voci: ['Zuoberst in der Liste mit dem Label «Hervorgehoben»', 'Sofort nach der Zahlung aktiv'] },
      evidenza_90: { nome: '90 Tage hervorgehoben', voci: ['Zuoberst in der Liste mit dem Label «Hervorgehoben»', 'Drei Monate zum Preis von gut zwei'] },
      social: { nome: 'Social Media und Newsletter', voci: ['Post auf Facebook und Instagram von tuttoItalia mit Fotos und Link', 'Hinweis im Newsletter an 2\'500 Leser', 'Inklusive 90 Tage hervorgehoben'] },
      redazionale: { nome: 'Artikel in 4 Sprachen', voci: ['Redaktioneller Artikel auf Italienisch, Deutsch, Französisch und Englisch', 'Verbreitung auf Facebook und Instagram', 'Inklusive 90 Tage hervorgehoben'] },
      newsletter: { nome: 'Inserat im Newsletter', voci: ['Dein Inserat mit Foto und Link im Newsletter von tuttoItalia', 'Du wählst, wie viele Leser du erreichst'] },
    },
  },
  fr: {
    membership: "L'adhésion ne concerne pas les annonces. Pour donner plus de visibilité à une annonce, utilise « Mettre en vedette » dans tes annonces.", vaiAnnunci: 'Voir mes annonces',
    etichetta: 'En vedette', metti: 'Mettre en vedette', evidenzaFino: 'En vedette jusqu\'au', titolo: 'Donne plus de visibilité à ton annonce',
    chiudi: 'Fermer', scegli: 'Choisir et payer', attendi: 'Un instant…', attivata: 'Merci ! Le paiement est arrivé et la promotion est active.',
    errore: 'Impossible d\'ouvrir le paiement. Réessaie dans un instant.', giorni: 'jours', unaTantum: 'paiement unique', consigliata: 'La plus choisie',
    casaVacanza: 'Locations de vacances', lettori: 'lecteurs', invio: 'par envoi',
    offerte: {
      evidenza_30: { nome: 'En vedette 30 jours', voci: ['En tête de liste avec l\'étiquette « En vedette »', 'Active dès le paiement'] },
      evidenza_90: { nome: 'En vedette 90 jours', voci: ['En tête de liste avec l\'étiquette « En vedette »', 'Trois mois pour le prix d\'un peu plus de deux'] },
      social: { nome: 'Réseaux sociaux et newsletter', voci: ['Publication sur Facebook et Instagram de tuttoItalia avec photos et lien', 'Mention dans la newsletter à 2\'500 lecteurs', '90 jours en vedette compris'] },
      redazionale: { nome: 'Article en 4 langues', voci: ['Article de la rédaction en italien, allemand, français et anglais', 'Relais sur Facebook et Instagram', '90 jours en vedette compris'] },
      newsletter: { nome: 'Annonce dans la newsletter', voci: ['Ton annonce avec photo et lien dans la newsletter de tuttoItalia', 'Tu choisis combien de lecteurs atteindre'] },
    },
  },
  en: {
    membership: 'The membership does not cover listings. To give a listing more visibility, use «Feature this listing» in your listings.', vaiAnnunci: 'Go to my listings',
    etichetta: 'Featured', metti: 'Feature this listing', evidenzaFino: 'Featured until', titolo: 'Give your listing more visibility',
    chiudi: 'Close', scegli: 'Choose and pay', attendi: 'One moment…', attivata: 'Thank you! The payment has arrived and the promotion is active.',
    errore: 'The payment page could not be opened. Please try again shortly.', giorni: 'days', unaTantum: 'one-off', consigliata: 'Most chosen',
    casaVacanza: 'Holiday homes', lettori: 'readers', invio: 'per send',
    offerte: {
      evidenza_30: { nome: 'Featured for 30 days', voci: ['At the top of the list with the «Featured» label', 'Active right after payment'] },
      evidenza_90: { nome: 'Featured for 90 days', voci: ['At the top of the list with the «Featured» label', 'Three months for the price of just over two'] },
      social: { nome: 'Social media and newsletter', voci: ['Post on tuttoItalia\'s Facebook and Instagram with photos and link', 'Mention in the newsletter to 2,500 readers', '90 days featured included'] },
      redazionale: { nome: 'Article in 4 languages', voci: ['Editorial article in Italian, German, French and English', 'Shared on Facebook and Instagram', '90 days featured included'] },
      newsletter: { nome: 'Listing in the newsletter', voci: ['Your listing with photo and link in the tuttoItalia newsletter', 'You choose how many readers to reach'] },
    },
  },
}
