import type { Lang } from '@/lib/i18n'

// Testi della candidatura spontanea (components/staff/CandidaturaSpontanea.tsx), 17.11.2026:
// il ramo «In redazione e in agenzia» di Lavora con noi, senza account.
// I valori degli ambiti viaggiano verso l'API in italiano (AMBITI); qui solo le etichette.

export const AMBITI = ['Redazione', 'Foto e video', 'Social media', 'Commerciale', 'Grafica e web', 'Altro'] as const

export type TestiSpontanea = {
  // bivio nella pagina
  bivioTit: string; eventiTit: string; eventiSotto: string; agenziaTit: string; agenziaSotto: string
  // modulo
  marchio: string; chiudi: string; indietro: string; continua: string; invia: string; invio: string; fine: string
  passo: (n: number, tot: number) => string
  qAmbito: string; ambiti: Record<(typeof AMBITI)[number], string>
  qContatti: string; nome: string; email: string; telefono: string; dove: string; dovePh: string; facoltativo: string
  qTe: string; testo: string; testoPh: string; link: string; cv: string; cvSotto: string; cvCambia: string; cvTroppo: string
  controlla: string; tutto: string; rAmbito: string; rNome: string; rEmail: string; rDove: string; rLink: string; rCv: string; cvNo: string; modifica: string
  inviata: string; inviataTesto: (email: string) => string; errore: string
}

export const TESTI_SPONTANEA: Record<Lang, TestiSpontanea> = {
  it: {
    bivioTit: 'Dove ti piacerebbe lavorare?',
    eventiTit: 'Agli eventi', eventiSotto: 'Stand, foto, video e flyer ai concerti',
    agenziaTit: 'In redazione e in agenzia', agenziaSotto: 'Impiego, collaborazione, stage',
    marchio: 'lavoro', chiudi: 'Chiudi', indietro: 'Indietro', continua: 'Continua', invia: 'Invia candidatura', invio: 'Invio…', fine: 'Fatto',
    passo: (n, tot) => `Passo ${n} di ${tot}`,
    qAmbito: 'In quale ambito?',
    ambiti: { Redazione: 'Redazione', 'Foto e video': 'Foto e video', 'Social media': 'Social media', Commerciale: 'Commerciale', 'Grafica e web': 'Grafica e web', Altro: 'Altro' },
    qContatti: 'Come ti rispondiamo?', nome: 'Nome e cognome', email: 'Email', telefono: 'Telefono', dove: 'Dove abiti', dovePh: 'es. Zurigo', facoltativo: 'facoltativo',
    qTe: 'Presentati', testo: 'Due righe su di te', testoPh: 'Cosa fai, cosa cerchi, perché tuttoItalia.',
    link: 'Portfolio o LinkedIn (link)', cv: 'Allega il CV', cvSotto: 'PDF, Word o foto, massimo 3 MB', cvCambia: 'Tocca per cambiarlo', cvTroppo: 'Il CV è troppo grande (massimo 3 MB).',
    controlla: 'Controlla prima di inviare', tutto: 'È tutto giusto?', rAmbito: 'Ambito', rNome: 'Nome', rEmail: 'Email', rDove: 'Dove', rLink: 'Link', rCv: 'CV', cvNo: 'Non allegato', modifica: 'Modifica',
    inviata: 'Candidatura inviata', inviataTesto: e => `Ti abbiamo scritto a ${e} con la ricevuta. Rispondiamo entro dieci giorni lavorativi.`,
    errore: 'Invio non riuscito, riprova fra poco.',
  },
  de: {
    bivioTit: 'Wo möchtest du arbeiten?',
    eventiTit: 'An den Events', eventiSotto: 'Stand, Fotos, Videos und Flyer an Konzerten',
    agenziaTit: 'In Redaktion und Agentur', agenziaSotto: 'Anstellung, Zusammenarbeit, Praktikum',
    marchio: 'Jobs', chiudi: 'Schliessen', indietro: 'Zurück', continua: 'Weiter', invia: 'Bewerbung senden', invio: 'Wird gesendet…', fine: 'Fertig',
    passo: (n, tot) => `Schritt ${n} von ${tot}`,
    qAmbito: 'In welchem Bereich?',
    ambiti: { Redazione: 'Redaktion', 'Foto e video': 'Foto und Video', 'Social media': 'Social Media', Commerciale: 'Verkauf', 'Grafica e web': 'Grafik und Web', Altro: 'Anderes' },
    qContatti: 'Wie antworten wir dir?', nome: 'Vor- und Nachname', email: 'E-Mail', telefono: 'Telefon', dove: 'Wohnort', dovePh: 'z. B. Zürich', facoltativo: 'optional',
    qTe: 'Stell dich vor', testo: 'Ein paar Zeilen über dich', testoPh: 'Was du machst, was du suchst, warum tuttoItalia.',
    link: 'Portfolio oder LinkedIn (Link)', cv: 'Lebenslauf anhängen', cvSotto: 'PDF, Word oder Foto, max. 3 MB', cvCambia: 'Antippen zum Ändern', cvTroppo: 'Der Lebenslauf ist zu gross (max. 3 MB).',
    controlla: 'Vor dem Senden prüfen', tutto: 'Stimmt alles?', rAmbito: 'Bereich', rNome: 'Name', rEmail: 'E-Mail', rDove: 'Wohnort', rLink: 'Link', rCv: 'Lebenslauf', cvNo: 'Nicht angehängt', modifica: 'Ändern',
    inviata: 'Bewerbung gesendet', inviataTesto: e => `Wir haben dir die Bestätigung an ${e} geschickt. Du erhältst unsere Antwort innert zehn Arbeitstagen.`,
    errore: 'Senden nicht möglich, bitte versuche es gleich noch einmal.',
  },
  fr: {
    bivioTit: 'Où aimeriez-vous travailler ?',
    eventiTit: 'Aux événements', eventiSotto: 'Stand, photos, vidéos et flyers aux concerts',
    agenziaTit: 'À la rédaction et à l’agence', agenziaSotto: 'Emploi, collaboration, stage',
    marchio: 'emploi', chiudi: 'Fermer', indietro: 'Retour', continua: 'Continuer', invia: 'Envoyer la candidature', invio: 'Envoi…', fine: 'Terminé',
    passo: (n, tot) => `Étape ${n} sur ${tot}`,
    qAmbito: 'Dans quel domaine ?',
    ambiti: { Redazione: 'Rédaction', 'Foto e video': 'Photo et vidéo', 'Social media': 'Réseaux sociaux', Commerciale: 'Commercial', 'Grafica e web': 'Graphisme et web', Altro: 'Autre' },
    qContatti: 'Comment vous répondre ?', nome: 'Prénom et nom', email: 'E-mail', telefono: 'Téléphone', dove: 'Lieu de résidence', dovePh: 'p. ex. Lausanne', facoltativo: 'facultatif',
    qTe: 'Présentez-vous', testo: 'Quelques lignes sur vous', testoPh: 'Ce que vous faites, ce que vous cherchez, pourquoi tuttoItalia.',
    link: 'Portfolio ou LinkedIn (lien)', cv: 'Joindre le CV', cvSotto: 'PDF, Word ou photo, 3 Mo max.', cvCambia: 'Touchez pour le changer', cvTroppo: 'Le CV est trop lourd (3 Mo max.).',
    controlla: 'Vérifiez avant d’envoyer', tutto: 'Tout est correct ?', rAmbito: 'Domaine', rNome: 'Nom', rEmail: 'E-mail', rDove: 'Lieu', rLink: 'Lien', rCv: 'CV', cvNo: 'Non joint', modifica: 'Modifier',
    inviata: 'Candidature envoyée', inviataTesto: e => `Nous vous avons envoyé l’accusé de réception à ${e}. Vous recevrez notre réponse dans un délai de dix jours ouvrables.`,
    errore: 'Envoi impossible, réessayez dans un instant.',
  },
  en: {
    bivioTit: 'Where would you like to work?',
    eventiTit: 'At events', eventiSotto: 'Stand, photos, videos and flyers at concerts',
    agenziaTit: 'In the newsroom and agency', agenziaSotto: 'Job, collaboration, internship',
    marchio: 'jobs', chiudi: 'Close', indietro: 'Back', continua: 'Continue', invia: 'Send application', invio: 'Sending…', fine: 'Done',
    passo: (n, tot) => `Step ${n} of ${tot}`,
    qAmbito: 'In which area?',
    ambiti: { Redazione: 'Newsroom', 'Foto e video': 'Photo and video', 'Social media': 'Social media', Commerciale: 'Sales', 'Grafica e web': 'Design and web', Altro: 'Other' },
    qContatti: 'How do we reply to you?', nome: 'First and last name', email: 'Email', telefono: 'Phone', dove: 'Where you live', dovePh: 'e.g. Zurich', facoltativo: 'optional',
    qTe: 'Introduce yourself', testo: 'A few lines about you', testoPh: 'What you do, what you are looking for, why tuttoItalia.',
    link: 'Portfolio or LinkedIn (link)', cv: 'Attach your CV', cvSotto: 'PDF, Word or photo, max 3 MB', cvCambia: 'Tap to change it', cvTroppo: 'The CV is too large (max 3 MB).',
    controlla: 'Check before sending', tutto: 'Is everything right?', rAmbito: 'Area', rNome: 'Name', rEmail: 'Email', rDove: 'Location', rLink: 'Link', rCv: 'CV', cvNo: 'Not attached', modifica: 'Edit',
    inviata: 'Application sent', inviataTesto: e => `We have emailed your receipt to ${e}. You will hear from us within ten working days.`,
    errore: 'Sending failed, please try again shortly.',
  },
}
