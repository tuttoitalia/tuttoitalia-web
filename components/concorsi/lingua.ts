// Concorsi in quattro lingue: indirizzi e testi delle pagine (elenco, scheda, card, badge, vincitori).
// Il modulo di partecipazione ha i suoi testi in testi.ts. Dal 19.10.2026 i concorsi stanno su
//   it /concorsi   de /wettbewerbe   fr /concours   en /contests
// con lo stesso slug in tutte le lingue (come gli eventi). Il sottodominio concorsi.tuttoitalia.ch non c'e' piu'.
// Stile: niente virgola a ridosso di e/und/et/and, niente trattini lunghi.
import type { LangConc } from './formato'

export const LINGUE_CONC: LangConc[] = ['it', 'de', 'fr', 'en']

/** Primo segmento dell'indirizzo dei concorsi in ogni lingua. */
export const BASE_CONC: Record<LangConc, string> = { it: 'concorsi', de: 'wettbewerbe', fr: 'concours', en: 'contests' }

export const SITO = 'https://www.tuttoitalia.ch'

/** /concorsi, /wettbewerbe... (elenco) oppure /concorsi/<slug> (scheda). */
export const percorsoConc = (lang: LangConc, slug?: string) => `/${BASE_CONC[lang]}${slug ? `/${slug}` : ''}`

/** La lingua di un percorso dei concorsi (/wettbewerbe/x -> de), null se non e' una pagina dei concorsi. */
export function linguaDaPercorsoConc(p: string): LangConc | null {
  const primo = p.replace(/^\/+/, '').split('/')[0]
  return LINGUE_CONC.find(l => BASE_CONC[l] === primo) ?? null
}

/** hreflang per i metadati: le quattro versioni della stessa pagina, italiano come x-default. */
export function alternateConc(slug?: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const l of LINGUE_CONC) out[l === 'it' ? 'it-CH' : l === 'en' ? 'en' : `${l}-CH`] = `${SITO}${percorsoConc(l, slug)}`
  out['x-default'] = `${SITO}${percorsoConc('it', slug)}`
  return out
}

export const LOCALE_OG: Record<LangConc, string> = { it: 'it_CH', de: 'de_CH', fr: 'fr_CH', en: 'en_GB' }

/** Prefisso delle pagine eventi nella lingua (le schede evento collegate ai concorsi). */
export const PREFISSO_EVENTI: Record<LangConc, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }

export type TestiPagina = {
  concorsi: string
  titoloElenco: string
  descrElenco: string
  intro: string
  passi: { titolo: string; testo: string }[]
  attuali: string
  nessunoAttivo: string
  calendario: string
  terminati: string
  svolti: (n: number) => string
  vincitoriN: (n: number) => string
  percorso: string
  // badge
  aperte: string
  inArrivo: string
  concluso: string
  chiuse: string
  partecipaConcorso: string
  comePartecipare: string
  partecipa: string
  scopri: string
  // scheda
  evento: string
  luogo: string
  dataEvento: string
  aperturaIscr: string
  chiusuraIscr: string
  estrazione: string
  descrizioneConc: string
  cosaVincere: string
  premi: string
  vincitoriDi: (n: number) => string
  foto: string
  regolePartecipa: string
  quizPassi: string
  quizModulo: string
  unaVolta: (ore: number) => string
  etaMinima: (n: number) => string
  paesi: (l: string) => string
  terminiCondizioni: string
  altriAttuali: string
  tutti: string
  // card
  iscrizioniDal: (d: string) => string
  estrazioneDi: (d: string) => string
  vincitori: string
  altriVincitori: (n: number) => string
  estrazioneFatta: string
  estrazioneInProgramma: (d: string) => string
  chiuseAttesa: string
  vedi: string
  vediConc: (t: string) => string
  ordinePremio: (n: number) => string
  // vincitori
  privacy: string
  vincitoriDopo: string
  iVincitori: string
  estrattoSenzaLista: string
  // descrizioni per i motori
  seoConcluso: (t: string, dove: string) => string
  seoChiuso: (t: string, estr: string) => string
  seoAperto: (t: string, premio: string, estr: string) => string
  /** Termini e condizioni sono scritti solo in italiano: nota per chi legge in un'altra lingua. */
  terminiSoloIt: string
  leggiTermini: string
  // pagina elenco, versione invogliante (ottobre 2026)
  kicker: string
  heroTitolo: string
  heroSub: string
  inCorsoN: (n: number) => string
  vaiAiConcorsi: string
  chiudeTra: string
  giorni: (n: number) => string
  ore: (n: number) => string
  minuti: (n: number) => string
  chiuso: string
  invitoTitolo: string
  invitoPunti: string[]
  creaAccount: string
  haiAccount: string
  accedi: string
  ciao: (nome: string) => string
  prontoTesto: string
  comeFunziona: string
  /** blocco «Istruzioni: come partecipare» a frecce (proposta C, Cirano 02.11.2026) */
  istruzioni: string
  passo: string
  gratisBreve: string
  passiBrevi: { titolo: string; testo: string }[]
  ultimiVincitori: string
  ultimiVincitoriSub: string
}

const IT: TestiPagina = {
  concorsi: 'Concorsi',
  titoloElenco: 'Concorsi: vinci biglietti per concerti ed eventi',
  descrElenco: 'Partecipa gratis ai concorsi di tuttoItalia.ch e vinci biglietti per concerti, spettacoli ed eventi italiani in Svizzera. Concorsi attuali, estrazioni e vincitori.',
  intro: "Vinci biglietti per concerti, spettacoli ed eventi italiani in Svizzera. Partecipare è gratuito: ti serve solo l'account di tuttoItalia.ch.",
  passi: [
    { titolo: 'Accedi o registrati', testo: "L'account di tuttoItalia.ch è gratuito e si crea in un minuto." },
    { titolo: 'Compila il modulo', testo: 'Scegli il concorso, inserisci i tuoi dati e rispondi alle domande, se ci sono.' },
    { titolo: "Aspetta l'estrazione", testo: "I vincitori ricevono un'email. I loro nomi, abbreviati, compaiono in questa pagina." },
  ],
  attuali: 'Concorsi attuali',
  nessunoAttivo: 'Al momento non ci sono concorsi in corso. Ne pubblichiamo di nuovi ogni volta che abbiamo biglietti da regalare: torna a trovarci presto.',
  calendario: 'Guarda il calendario degli eventi',
  terminati: 'Concorsi terminati',
  svolti: n => (n === 1 ? 'concorso svolto' : 'concorsi svolti'),
  vincitoriN: n => (n === 1 ? 'vincitore' : 'vincitori'),
  percorso: 'Percorso',
  aperte: 'Iscrizioni aperte', inArrivo: 'In arrivo', concluso: 'Concorso concluso', chiuse: 'Iscrizioni chiuse',
  partecipaConcorso: 'Partecipa al concorso', comePartecipare: 'Come partecipare', partecipa: 'Partecipa', scopri: 'Scopri il concorso',
  evento: 'Evento', luogo: 'Luogo', dataEvento: "Data dell'evento", aperturaIscr: 'Apertura iscrizioni', chiusuraIscr: 'Chiusura iscrizioni', estrazione: 'Estrazione',
  descrizioneConc: 'Descrizione del concorso', cosaVincere: 'Cosa puoi vincere', premi: 'I premi', vincitoriDi: n => `${n} vincitori`, foto: 'Le foto',
  regolePartecipa: 'Accedi con il tuo account e compila il modulo entro la chiusura delle iscrizioni.',
  quizPassi: " Prima del modulo c'è un quiz con una domanda per volta: dopo ogni risposta vedi subito se è giusta e per partecipare servono tutte le risposte giuste.",
  quizModulo: ' Nel modulo trovi anche le domande del concorso.',
  unaVolta: ore => ` Si partecipa una sola volta a ogni concorso. Tra una partecipazione e la successiva passano ${ore} ore.`,
  etaMinima: n => ` Per partecipare servono almeno ${n} anni.`,
  paesi: l => ` Il concorso è aperto a chi risiede in: ${l}.`,
  terminiCondizioni: 'Termini e condizioni',
  altriAttuali: 'Altri concorsi attuali', tutti: 'Tutti i concorsi',
  iscrizioniDal: d => `Iscrizioni dal ${d}`, estrazioneDi: d => `Estrazione: ${d}`,
  vincitori: 'Vincitori', altriVincitori: n => `e altri ${n}`, estrazioneFatta: 'Estrazione effettuata.',
  estrazioneInProgramma: d => `L'estrazione è in programma ${d}.`,
  chiuseAttesa: 'Iscrizioni chiuse: i vincitori saranno pubblicati qui appena disponibili.',
  vedi: 'Vedi il concorso', vediConc: t => `Vedi il concorso: ${t}`, ordinePremio: n => `${n}° premio`,
  privacy: "Per tutelare la privacy pubblichiamo solo il nome e l'iniziale del cognome.",
  vincitoriDopo: "Le iscrizioni sono chiuse. I vincitori saranno pubblicati qui dopo l'estrazione.",
  iVincitori: 'I vincitori',
  estrattoSenzaLista: "L'estrazione è stata effettuata. L'elenco dei vincitori non è ancora disponibile in questa pagina.",
  seoConcluso: (t, dove) => `Concorso concluso: ${t}${dove ? ` (${dove})` : ''}. Scopri premi e vincitori su tuttoItalia.ch.`,
  seoChiuso: (t, estr) => `${t}: iscrizioni chiuse.${estr ? ` Estrazione il ${estr}.` : ''} Scopri gli altri concorsi di tuttoItalia.ch.`,
  seoAperto: (t, premio, estr) => `${t}: partecipa gratis al concorso di tuttoItalia.ch${premio ? ` e vinci ${premio.toLowerCase()}` : ''}.${estr ? ` Estrazione il ${estr}.` : ''}`,
  kicker: 'Concorsi tuttoItalia',
  heroTitolo: 'Vinci biglietti per i concerti e gli eventi italiani in Svizzera',
  heroSub: "Partecipare è gratis. Ogni mese mettiamo in palio biglietti per concerti, spettacoli, partite e film italiani: ti serve solo l'account di tuttoItalia.ch.",
  inCorsoN: n => (n === 1 ? 'concorso in corso' : 'concorsi in corso'),
  vaiAiConcorsi: 'Scopri i concorsi in corso',
  chiudeTra: 'Chiude tra',
  giorni: n => (n === 1 ? '1 giorno' : `${n} giorni`),
  ore: n => (n === 1 ? '1 ora' : `${n} ore`),
  minuti: n => (n === 1 ? '1 minuto' : `${n} minuti`),
  chiuso: 'Iscrizioni chiuse',
  invitoTitolo: "Crea l'account gratis e partecipa",
  invitoPunti: ['Gratis, senza abbonamento', 'Un minuto per registrarti', 'Partecipi a tutti i concorsi con un clic'],
  creaAccount: "Crea l'account gratis",
  haiAccount: 'Hai già un account?',
  accedi: 'Accedi',
  ciao: nome => (nome ? `Ciao ${nome}, sei pronto a vincere` : 'Sei pronto a vincere'),
  prontoTesto: 'Il tuo account è attivo: scegli un concorso e partecipa.',
  comeFunziona: 'Come funziona',
  istruzioni: 'Istruzioni',
  passo: 'Passo',
  gratisBreve: 'Gratis, senza abbonamento',
  passiBrevi: [
    { titolo: "Crea l'account", testo: 'Un minuto, gratis.' },
    { titolo: 'Compila il modulo', testo: 'Dati e risposte, se ci sono.' },
    { titolo: "Aspetta l'estrazione", testo: "Ai vincitori arriva un'email." },
  ],
  ultimiVincitori: 'Gli ultimi vincitori',
  ultimiVincitoriSub: 'Persone vere, biglietti veri: ecco chi ha vinto negli ultimi concorsi.',
  terminiSoloIt: '',
  leggiTermini: '',
}

const DE: TestiPagina = {
  concorsi: 'Wettbewerbe',
  titoloElenco: 'Wettbewerbe: Tickets für Konzerte und Events gewinnen',
  descrElenco: 'Mach gratis bei den Wettbewerben von tuttoItalia.ch mit und gewinne Tickets für italienische Konzerte, Shows und Events in der Schweiz. Aktuelle Wettbewerbe, Verlosungen und Gewinner.',
  intro: 'Gewinne Tickets für italienische Konzerte, Shows und Events in der Schweiz. Die Teilnahme ist gratis: Du brauchst nur ein Konto bei tuttoItalia.ch.',
  passi: [
    { titolo: 'Anmelden oder registrieren', testo: 'Das Konto bei tuttoItalia.ch ist gratis und in einer Minute erstellt.' },
    { titolo: 'Formular ausfüllen', testo: 'Wähle den Wettbewerb, gib deine Daten ein und beantworte die Fragen, falls es welche gibt.' },
    { titolo: 'Auf die Verlosung warten', testo: 'Die Gewinner erhalten eine E-Mail. Ihre Namen erscheinen abgekürzt auf dieser Seite.' },
  ],
  attuali: 'Aktuelle Wettbewerbe',
  nessunoAttivo: 'Zurzeit laufen keine Wettbewerbe. Wir veröffentlichen neue, sobald wir Tickets zu verschenken haben: Schau bald wieder vorbei.',
  calendario: 'Zum Eventkalender',
  terminati: 'Abgeschlossene Wettbewerbe',
  svolti: n => (n === 1 ? 'durchgeführter Wettbewerb' : 'durchgeführte Wettbewerbe'),
  vincitoriN: n => (n === 1 ? 'Gewinner' : 'Gewinner'),
  percorso: 'Navigationspfad',
  aperte: 'Teilnahme offen', inArrivo: 'Demnächst', concluso: 'Wettbewerb beendet', chiuse: 'Teilnahme geschlossen',
  partecipaConcorso: 'Am Wettbewerb teilnehmen', comePartecipare: 'So nimmst du teil', partecipa: 'Teilnehmen', scopri: 'Zum Wettbewerb',
  evento: 'Event', luogo: 'Ort', dataEvento: 'Datum des Events', aperturaIscr: 'Teilnahme ab', chiusuraIscr: 'Teilnahmeschluss', estrazione: 'Verlosung',
  descrizioneConc: 'Beschreibung des Wettbewerbs', cosaVincere: 'Das kannst du gewinnen', premi: 'Die Preise', vincitoriDi: n => `${n} Gewinner`, foto: 'Die Fotos',
  regolePartecipa: 'Melde dich mit deinem Konto an und fülle das Formular vor dem Teilnahmeschluss aus.',
  quizPassi: ' Vor dem Formular gibt es ein Quiz mit einer Frage nach der anderen: Nach jeder Antwort siehst du sofort, ob sie richtig ist. Für die Teilnahme müssen alle Antworten richtig sein.',
  quizModulo: ' Im Formular findest du auch die Fragen des Wettbewerbs.',
  unaVolta: ore => ` Pro Wettbewerb kannst du einmal teilnehmen. Zwischen zwei Teilnahmen liegen ${ore} Stunden.`,
  etaMinima: n => ` Teilnahme ab ${n} Jahren.`,
  paesi: l => ` Teilnahmeberechtigt ist, wer hier wohnt: ${l}.`,
  terminiCondizioni: 'Teilnahmebedingungen',
  altriAttuali: 'Weitere aktuelle Wettbewerbe', tutti: 'Alle Wettbewerbe',
  iscrizioniDal: d => `Teilnahme ab ${d}`, estrazioneDi: d => `Verlosung: ${d}`,
  vincitori: 'Gewinner', altriVincitori: n => `und ${n} weitere`, estrazioneFatta: 'Die Verlosung hat stattgefunden.',
  estrazioneInProgramma: d => `Die Verlosung ist geplant am ${d}.`,
  chiuseAttesa: 'Teilnahme geschlossen: Die Gewinner werden hier veröffentlicht, sobald sie feststehen.',
  vedi: 'Zum Wettbewerb', vediConc: t => `Zum Wettbewerb: ${t}`, ordinePremio: n => `${n}. Preis`,
  privacy: 'Zum Schutz der Privatsphäre veröffentlichen wir nur den Vornamen und den ersten Buchstaben des Nachnamens.',
  vincitoriDopo: 'Die Teilnahme ist geschlossen. Die Gewinner werden nach der Verlosung hier veröffentlicht.',
  iVincitori: 'Die Gewinner',
  estrattoSenzaLista: 'Die Verlosung hat stattgefunden. Die Liste der Gewinner ist auf dieser Seite noch nicht verfügbar.',
  seoConcluso: (t, dove) => `Wettbewerb beendet: ${t}${dove ? ` (${dove})` : ''}. Preise und Gewinner auf tuttoItalia.ch.`,
  seoChiuso: (t, estr) => `${t}: Teilnahme geschlossen.${estr ? ` Verlosung am ${estr}.` : ''} Entdecke die anderen Wettbewerbe von tuttoItalia.ch.`,
  seoAperto: (t, premio, estr) => `${t}: Mach gratis beim Wettbewerb von tuttoItalia.ch mit${premio ? `. Zu gewinnen: ${premio}` : ''}.${estr ? ` Verlosung am ${estr}.` : ''}`,
  kicker: 'Wettbewerbe tuttoItalia',
  heroTitolo: 'Gewinne Tickets für italienische Konzerte und Events in der Schweiz',
  heroSub: 'Die Teilnahme ist gratis. Jeden Monat verlosen wir Tickets für italienische Konzerte, Shows, Spiele und Filme: Du brauchst nur ein Konto bei tuttoItalia.ch.',
  inCorsoN: n => (n === 1 ? 'laufender Wettbewerb' : 'laufende Wettbewerbe'),
  vaiAiConcorsi: 'Zu den laufenden Wettbewerben',
  chiudeTra: 'Endet in',
  giorni: n => (n === 1 ? '1 Tag' : `${n} Tagen`),
  ore: n => (n === 1 ? '1 Stunde' : `${n} Stunden`),
  minuti: n => (n === 1 ? '1 Minute' : `${n} Minuten`),
  chiuso: 'Teilnahme geschlossen',
  invitoTitolo: 'Konto gratis erstellen und mitmachen',
  invitoPunti: ['Gratis, ohne Abo', 'In einer Minute registriert', 'Mit einem Klick bei allen Wettbewerben dabei'],
  creaAccount: 'Gratis-Konto erstellen',
  haiAccount: 'Schon ein Konto?',
  accedi: 'Anmelden',
  ciao: nome => (nome ? `Hallo ${nome}, bereit zum Gewinnen` : 'Bereit zum Gewinnen'),
  prontoTesto: 'Dein Konto ist aktiv: Wähle einen Wettbewerb und mach mit.',
  comeFunziona: "So funktioniert's",
  istruzioni: 'Anleitung',
  passo: 'Schritt',
  gratisBreve: 'Gratis, ohne Abo',
  passiBrevi: [
    { titolo: 'Konto erstellen', testo: 'Eine Minute, gratis.' },
    { titolo: 'Formular ausfüllen', testo: 'Daten und Antworten, falls nötig.' },
    { titolo: 'Verlosung abwarten', testo: 'Die Gewinner erhalten eine E-Mail.' },
  ],
  ultimiVincitori: 'Die letzten Gewinner',
  ultimiVincitoriSub: 'Echte Menschen, echte Tickets: Das sind die Gewinner der letzten Wettbewerbe.',
  terminiSoloIt: 'Die Teilnahmebedingungen sind auf Italienisch verfasst.',
  leggiTermini: 'Auf Italienisch lesen',
}

const FR: TestiPagina = {
  concorsi: 'Concours',
  titoloElenco: 'Concours : gagne des billets pour des concerts et des événements',
  descrElenco: 'Participe gratuitement aux concours de tuttoItalia.ch et gagne des billets pour des concerts, des spectacles et des événements italiens en Suisse. Concours en cours, tirages au sort et gagnants.',
  intro: 'Gagne des billets pour des concerts, des spectacles et des événements italiens en Suisse. La participation est gratuite : il te faut seulement un compte tuttoItalia.ch.',
  passi: [
    { titolo: 'Connecte-toi ou inscris-toi', testo: 'Le compte tuttoItalia.ch est gratuit et se crée en une minute.' },
    { titolo: 'Remplis le formulaire', testo: 'Choisis le concours, indique tes données et réponds aux questions, s’il y en a.' },
    { titolo: 'Attends le tirage au sort', testo: 'Les gagnants reçoivent un e-mail. Leurs noms, abrégés, apparaissent sur cette page.' },
  ],
  attuali: 'Concours en cours',
  nessunoAttivo: 'Aucun concours n’est en cours pour le moment. Nous en publions de nouveaux dès que nous avons des billets à offrir : reviens bientôt.',
  calendario: 'Voir le calendrier des événements',
  terminati: 'Concours terminés',
  svolti: n => (n === 1 ? 'concours organisé' : 'concours organisés'),
  vincitoriN: n => (n === 1 ? 'gagnant' : 'gagnants'),
  percorso: 'Fil d’Ariane',
  aperte: 'Inscriptions ouvertes', inArrivo: 'Bientôt', concluso: 'Concours terminé', chiuse: 'Inscriptions closes',
  partecipaConcorso: 'Participer au concours', comePartecipare: 'Comment participer', partecipa: 'Participer', scopri: 'Découvrir le concours',
  evento: 'Événement', luogo: 'Lieu', dataEvento: 'Date de l’événement', aperturaIscr: 'Ouverture des inscriptions', chiusuraIscr: 'Clôture des inscriptions', estrazione: 'Tirage au sort',
  descrizioneConc: 'Description du concours', cosaVincere: 'Ce que tu peux gagner', premi: 'Les prix', vincitoriDi: n => `${n} gagnants`, foto: 'Les photos',
  regolePartecipa: 'Connecte-toi avec ton compte et remplis le formulaire avant la clôture des inscriptions.',
  quizPassi: ' Avant le formulaire, il y a un quiz avec une question à la fois : après chaque réponse, tu vois tout de suite si elle est juste. Pour participer, toutes les réponses doivent être justes.',
  quizModulo: ' Dans le formulaire, tu trouveras aussi les questions du concours.',
  unaVolta: ore => ` On participe une seule fois à chaque concours. Entre deux participations, il faut attendre ${ore} heures.`,
  etaMinima: n => ` Pour participer, il faut avoir au moins ${n} ans.`,
  paesi: l => ` Le concours est ouvert aux résidents de : ${l}.`,
  terminiCondizioni: 'Conditions de participation',
  altriAttuali: 'Autres concours en cours', tutti: 'Tous les concours',
  iscrizioniDal: d => `Inscriptions dès le ${d}`, estrazioneDi: d => `Tirage au sort : ${d}`,
  vincitori: 'Gagnants', altriVincitori: n => `et ${n} autres`, estrazioneFatta: 'Le tirage au sort a eu lieu.',
  estrazioneInProgramma: d => `Le tirage au sort est prévu le ${d}.`,
  chiuseAttesa: 'Inscriptions closes : les gagnants seront publiés ici dès que possible.',
  vedi: 'Voir le concours', vediConc: t => `Voir le concours : ${t}`, ordinePremio: n => (n === 1 ? '1er prix' : `${n}e prix`),
  privacy: 'Pour protéger la vie privée, nous publions seulement le prénom et l’initiale du nom.',
  vincitoriDopo: 'Les inscriptions sont closes. Les gagnants seront publiés ici après le tirage au sort.',
  iVincitori: 'Les gagnants',
  estrattoSenzaLista: 'Le tirage au sort a eu lieu. La liste des gagnants n’est pas encore disponible sur cette page.',
  seoConcluso: (t, dove) => `Concours terminé : ${t}${dove ? ` (${dove})` : ''}. Découvre les prix et les gagnants sur tuttoItalia.ch.`,
  seoChiuso: (t, estr) => `${t} : inscriptions closes.${estr ? ` Tirage au sort le ${estr}.` : ''} Découvre les autres concours de tuttoItalia.ch.`,
  seoAperto: (t, premio, estr) => `${t} : participe gratuitement au concours de tuttoItalia.ch${premio ? `. À gagner : ${premio}` : ''}.${estr ? ` Tirage au sort le ${estr}.` : ''}`,
  kicker: 'Concours tuttoItalia',
  heroTitolo: 'Gagne des billets pour les concerts et événements italiens en Suisse',
  heroSub: 'La participation est gratuite. Chaque mois, nous mettons en jeu des billets pour des concerts, spectacles, matchs et films italiens : il te faut seulement un compte tuttoItalia.ch.',
  inCorsoN: n => (n === 1 ? 'concours en cours' : 'concours en cours'),
  vaiAiConcorsi: 'Voir les concours en cours',
  chiudeTra: 'Se termine dans',
  giorni: n => (n === 1 ? '1 jour' : `${n} jours`),
  ore: n => (n === 1 ? '1 heure' : `${n} heures`),
  minuti: n => (n === 1 ? '1 minute' : `${n} minutes`),
  chiuso: 'Inscriptions closes',
  invitoTitolo: 'Crée ton compte gratuit et participe',
  invitoPunti: ['Gratuit, sans abonnement', 'Une minute pour t’inscrire', 'Tu participes à tous les concours en un clic'],
  creaAccount: 'Créer un compte gratuit',
  haiAccount: 'Tu as déjà un compte ?',
  accedi: 'Se connecter',
  ciao: nome => (nome ? `Salut ${nome}, prêt à gagner` : 'Prêt à gagner'),
  prontoTesto: 'Ton compte est actif : choisis un concours et participe.',
  comeFunziona: 'Comment ça marche',
  istruzioni: 'Mode d’emploi',
  passo: 'Étape',
  gratisBreve: 'Gratuit, sans abonnement',
  passiBrevi: [
    { titolo: 'Crée ton compte', testo: 'Une minute, gratuit.' },
    { titolo: 'Remplis le formulaire', testo: 'Tes données et les réponses, s’il y en a.' },
    { titolo: 'Attends le tirage', testo: 'Les gagnants reçoivent un e-mail.' },
  ],
  ultimiVincitori: 'Les derniers gagnants',
  ultimiVincitoriSub: 'De vraies personnes, de vrais billets : voici les gagnants des derniers concours.',
  terminiSoloIt: 'Les conditions de participation sont rédigées en italien.',
  leggiTermini: 'Les lire en italien',
}

const EN: TestiPagina = {
  concorsi: 'Contests',
  titoloElenco: 'Contests: win tickets for concerts and events',
  descrElenco: 'Enter the tuttoItalia.ch contests for free and win tickets for Italian concerts, shows and events in Switzerland. Current contests, prize draws and winners.',
  intro: 'Win tickets for Italian concerts, shows and events in Switzerland. Entry is free: all you need is a tuttoItalia.ch account.',
  passi: [
    { titolo: 'Sign in or register', testo: 'A tuttoItalia.ch account is free and takes a minute to create.' },
    { titolo: 'Fill in the form', testo: 'Choose the contest, enter your details and answer the questions, if there are any.' },
    { titolo: 'Wait for the draw', testo: 'Winners receive an email. Their names, shortened, appear on this page.' },
  ],
  attuali: 'Current contests',
  nessunoAttivo: 'There are no contests running at the moment. We publish new ones whenever we have tickets to give away: check back soon.',
  calendario: 'See the events calendar',
  terminati: 'Past contests',
  svolti: n => (n === 1 ? 'contest held' : 'contests held'),
  vincitoriN: n => (n === 1 ? 'winner' : 'winners'),
  percorso: 'Breadcrumb',
  aperte: 'Open for entries', inArrivo: 'Coming soon', concluso: 'Contest closed', chiuse: 'Entries closed',
  partecipaConcorso: 'Enter the contest', comePartecipare: 'How to enter', partecipa: 'Enter', scopri: 'See the contest',
  evento: 'Event', luogo: 'Venue', dataEvento: 'Event date', aperturaIscr: 'Entries open', chiusuraIscr: 'Entries close', estrazione: 'Draw',
  descrizioneConc: 'About the contest', cosaVincere: 'What you can win', premi: 'The prizes', vincitoriDi: n => `${n} winners`, foto: 'Photos',
  regolePartecipa: 'Sign in with your account and fill in the form before entries close.',
  quizPassi: ' Before the form there is a quiz with one question at a time: after each answer you see straight away whether it is right. To enter, all answers must be right.',
  quizModulo: ' The form also includes the contest questions.',
  unaVolta: ore => ` You can enter each contest once. There must be ${ore} hours between two entries.`,
  etaMinima: n => ` You must be at least ${n} to enter.`,
  paesi: l => ` The contest is open to residents of: ${l}.`,
  terminiCondizioni: 'Terms and conditions',
  altriAttuali: 'Other current contests', tutti: 'All contests',
  iscrizioniDal: d => `Entries open ${d}`, estrazioneDi: d => `Draw: ${d}`,
  vincitori: 'Winners', altriVincitori: n => `and ${n} more`, estrazioneFatta: 'The draw has taken place.',
  estrazioneInProgramma: d => `The draw is scheduled for ${d}.`,
  chiuseAttesa: 'Entries closed: the winners will be published here as soon as they are known.',
  vedi: 'See the contest', vediConc: t => `See the contest: ${t}`,
  ordinePremio: n => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'} prize`,
  privacy: 'To protect their privacy we only publish the first name and the initial of the surname.',
  vincitoriDopo: 'Entries are closed. The winners will be published here after the draw.',
  iVincitori: 'The winners',
  estrattoSenzaLista: 'The draw has taken place. The list of winners is not yet available on this page.',
  seoConcluso: (t, dove) => `Contest closed: ${t}${dove ? ` (${dove})` : ''}. See the prizes and winners on tuttoItalia.ch.`,
  seoChiuso: (t, estr) => `${t}: entries closed.${estr ? ` Draw on ${estr}.` : ''} Discover the other tuttoItalia.ch contests.`,
  seoAperto: (t, premio, estr) => `${t}: enter the tuttoItalia.ch contest for free${premio ? `. Prize: ${premio}` : ''}.${estr ? ` Draw on ${estr}.` : ''}`,
  kicker: 'tuttoItalia contests',
  heroTitolo: 'Win tickets for Italian concerts and events in Switzerland',
  heroSub: 'Entry is free. Every month we give away tickets for Italian concerts, shows, matches and films: all you need is a tuttoItalia.ch account.',
  inCorsoN: n => (n === 1 ? 'contest running' : 'contests running'),
  vaiAiConcorsi: 'See the current contests',
  chiudeTra: 'Closes in',
  giorni: n => (n === 1 ? '1 day' : `${n} days`),
  ore: n => (n === 1 ? '1 hour' : `${n} hours`),
  minuti: n => (n === 1 ? '1 minute' : `${n} minutes`),
  chiuso: 'Entries closed',
  invitoTitolo: 'Create your free account and enter',
  invitoPunti: ['Free, no subscription', 'One minute to sign up', 'Enter every contest with one click'],
  creaAccount: 'Create a free account',
  haiAccount: 'Already have an account?',
  accedi: 'Sign in',
  ciao: nome => (nome ? `Hi ${nome}, ready to win` : 'Ready to win'),
  prontoTesto: 'Your account is active: pick a contest and enter.',
  comeFunziona: 'How it works',
  istruzioni: 'Instructions',
  passo: 'Step',
  gratisBreve: 'Free, no subscription',
  passiBrevi: [
    { titolo: 'Create your account', testo: 'One minute, free.' },
    { titolo: 'Fill in the form', testo: 'Your details and answers, if any.' },
    { titolo: 'Wait for the draw', testo: 'Winners receive an email.' },
  ],
  ultimiVincitori: 'The latest winners',
  ultimiVincitoriSub: 'Real people, real tickets: these are the winners of the latest contests.',
  terminiSoloIt: 'The terms and conditions are written in Italian.',
  leggiTermini: 'Read them in Italian',
}

export const TP: Record<LangConc, TestiPagina> = { it: IT, de: DE, fr: FR, en: EN }
