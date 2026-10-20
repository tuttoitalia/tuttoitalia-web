// Testi della pagina Pubblicità, raccolti per lingua.
// Oggi la pagina esiste solo in italiano (/pubblicita). Per aprire /de /fr /en basta
// aggiungere qui la chiave della lingua con gli stessi campi e creare la rotta.

export type LinguaPubb = 'it' | 'de' | 'fr' | 'en'

export type Obiettivo = 'evento' | 'marca' | 'prodotto' | 'personale'

export type TestiPubb = {
  locale: string
  hero: { occhiello: string; titolo: string; titoloEvid: string; leadPrima: string; leadForte: string; leadDopo: string; cta: string; oppure: string }
  numeri: { pre?: string; n: string; l: string }[]
  fonte: string
  pubblico: {
    occhiello: string; titolo: string; intro: string
    doveK: string; doveNum: string; doveTesto: string; doveAria: string; paesi: { l: string; v: number }[]
    targetK: string; targetT: string; rubriche: string[]
    datiK: string; datiT: string; datiTesto: string
    multiK: string; multiT: string; canali: string[]
  }
  richiesta: {
    occhiello: string; titolo: string; intro: string; perche: string[]
    scriviPrima: string; telefono: string
  }
  form: {
    passo: (n: number, max: number) => string
    nomiPassi: string[]
    d1: string
    obiettivi: { v: Obiettivo; t: string; s: string }[]
    aiutoPersonalePrima: string; aiutoPersonaleLink: string; aiutoPersonaleDopo: string
    aiutoPersonaleSenzaLink: string
    d2: string; dove: string; zone: string[]; zonaTutta: string; zonaItalia: string
    interessi: string; rubricheScelta: string[]
    d3: string; dal: string; al: string; budgetT: string
    budget: { v: string; t: string }[]; chf: string; nonSo: string
    d4: string; aChi: string
    nome: string; nomePh: string; azienda: string; aziendaPh: string; email: string; emailPh: string
    tel: string; telPh: string; msg: string; msgPh: string
    indietro: string; avanti: string; invia: string; invio: string
    errObiettivo: string; errBudget: string; errNome: string; errEmail: string
    errInvio: string; errInvioScrivi: string
    prop: { pubblico: string; inizio: string; budget: string; daDefinire: string; daConsigliare: string; tutteRubriche: string; nota: string }
    voci: {
      evento: [string, string][]; eventoNewsletter: [string, string]; eventoPartner: [string, string]
      prodotto: [string, string][]; prodottoNewsletter: [string, string]
      personale: [string, string][]; personaleSenzaBacheca: [string, string][]
      marca: [string, string][]; marcaSocial: [string, string]
    }
    fattoT: string
    fattoTesto: (nome: string, email: string) => string
    dopo: { b: string; t: string }[]
    // Etichette dei campi nell'email interna (restano in italiano: la legge la redazione)
    email_: {
      nome: string; azienda: string; email: string; formato: string; dal: string; budget: string; messaggio: string
      obiettivo: string; zone: string; rubriche: string; telefono: string; al: string; proposta: string; noteCliente: string
    }
  }
}

const it: TestiPubb = {
  locale: 'it-CH',
  hero: {
    occhiello: 'Pubblicità su tuttoitalia.ch',
    titolo: 'Parla agli italiani',
    titoloEvid: 'in Svizzera.',
    leadPrima: 'Una community italofona ',
    leadForte: 'profilata, fedele e altospendente',
    leadDopo: '. Articoli, newsletter, banner, social, eventi: ti proponiamo la combinazione giusta per il tuo obiettivo.',
    cta: 'Richiedi una proposta',
    oppure: 'oppure scrivi a',
  },
  numeri: [
    { n: "114'000", l: 'visitatori unici al mese' },
    { pre: 'oltre', n: '2,1 mio', l: 'pagine viste al mese' },
    { n: "82'000", l: 'contatti newsletter profilati' },
    { pre: 'dal', n: '2003', l: 'primo giornale italiano online in Svizzera' },
  ],
  fonte: 'Fonte: media data Tuttoitalia, agosto 2026.',
  pubblico: {
    occhiello: 'Perché tuttoitalia.ch',
    titolo: 'Un pubblico che altrove non trovi.',
    intro: "Italiani e italofoni residenti in Svizzera: alto potere d'acquisto, legame forte con l'Italia, interessi precisi. Chi arriva resta: il coinvolgimento è fra il 78 e l'81 per cento, tre volte la media dei media online.",
    doveK: 'Dove sono i lettori',
    doveNum: '74%',
    doveTesto: 'dei lettori vive in Svizzera. Il 14% fra Germania, Francia e Paesi Bassi.',
    doveAria: 'Provenienza dei lettori',
    paesi: [
      { l: 'Svizzera', v: 74 },
      { l: 'DE, FR, NL', v: 14 },
      { l: 'Altri paesi', v: 12 },
    ],
    targetK: 'Targeting',
    targetT: 'Per rubrica e per interesse',
    rubriche: ['Attualità', 'Cinema', 'Eventi', 'Gastronomia', 'Imprese', 'Motori', 'Musica', 'Politica', 'Sport', 'Turismo', 'Wellness & Salute'],
    datiK: 'First-party data',
    datiT: 'Community registrata',
    datiTesto: "57'200 membri attivi, profili reali e consensi: campagne rilevanti, niente sprechi. Le newsletter segmentate vengono aperte dal 60%.",
    multiK: 'Multicanale',
    multiT: 'Sito, newsletter, social, eventi',
    canali: ['Banner sul portale', 'Articoli redazionali in 4 lingue', 'Newsletter dedicate', 'Media partnership agli eventi'],
  },
  richiesta: {
    occhiello: 'Prenota',
    titolo: 'La tua proposta in 4 passi.',
    intro: 'Un minuto di domande, poi ti mostriamo subito la combinazione che ti consigliamo. Il preventivo esatto arriva entro un giorno lavorativo.',
    perche: [
      'Nessun impegno: prima ricevi la proposta',
      'Una persona della redazione segue la tua campagna',
      'Testi in italiano, tedesco, francese, inglese',
    ],
    scriviPrima: 'Preferisci scrivere?',
    telefono: 'Telefono',
  },
  form: {
    passo: (n, max) => `Passo ${n} di ${max}`,
    nomiPassi: ['Obiettivo', 'Pubblico', 'Periodo e budget', 'Proposta e contatto'],
    d1: 'Cosa vuoi ottenere?',
    obiettivi: [
      { v: 'evento', t: 'Riempire un evento', s: 'concerto, spettacolo, festa: vendere biglietti' },
      { v: 'marca', t: 'Far conoscere la mia azienda', s: 'marchio, negozio, ristorante, servizio' },
      { v: 'prodotto', t: "Lanciare un prodotto o un'offerta", s: 'novità, promozione, apertura' },
      { v: 'personale', t: 'Trovare personale', s: 'offerte di lavoro per italofoni' },
    ],
    aiutoPersonalePrima: "Per un'offerta di lavoro c'è la ",
    aiutoPersonaleLink: 'Bacheca Lavoro',
    aiutoPersonaleDopo: ': la pubblichi da solo, gratis, in pochi minuti. Puoi comunque continuare se vuoi più visibilità.',
    aiutoPersonaleSenzaLink: "Per un'offerta di lavoro ti proponiamo l'annuncio con il rilancio su newsletter e social. Continua pure.",
    d2: 'Chi vuoi raggiungere?',
    dove: 'Dove',
    zone: ['Tutta la Svizzera', 'Svizzera tedesca', 'Ticino', 'Romandia', 'Italia'],
    zonaTutta: 'Tutta la Svizzera',
    zonaItalia: 'Italia',
    interessi: 'Interessi',
    rubricheScelta: ['Eventi', 'Musica', 'Gastronomia', 'Motori', 'Turismo', 'Imprese', 'Wellness & Salute', 'Sport'],
    d3: 'Quando e con quale budget?',
    dal: 'Dal',
    al: 'Al (facoltativo)',
    budgetT: 'Budget indicativo',
    budget: [
      { v: 'fino a 500 CHF', t: 'fino a 500' },
      { v: "500 a 1'500 CHF", t: "500 a 1'500" },
      { v: "1'500 a 5'000 CHF", t: "1'500 a 5'000" },
      { v: "oltre 5'000 CHF", t: "oltre 5'000" },
    ],
    chf: 'CHF',
    nonSo: 'Non lo so ancora, consigliatemi voi',
    d4: 'La nostra proposta per te',
    aChi: 'A chi la mandiamo?',
    nome: 'Nome e cognome', nomePh: 'Mario Rossi',
    azienda: 'Azienda', aziendaPh: 'Rossi Media GmbH',
    email: 'Email', emailPh: 'commerciale@azienda.ch',
    tel: 'Telefono (facoltativo)', telPh: '+41 ...',
    msg: 'Qualcosa da aggiungere? (facoltativo)', msgPh: "Link all'evento, materiali pronti, richieste particolari",
    indietro: 'Indietro',
    avanti: 'Avanti',
    invia: 'Ricevi la proposta',
    invio: 'Invio…',
    errObiettivo: 'Scegli un obiettivo per continuare.',
    errBudget: 'Scegli un budget oppure «Non lo so ancora».',
    errNome: 'Scrivi il tuo nome.',
    errEmail: "Controlla l'indirizzo email: serve per mandarti la proposta.",
    errInvio: 'Invio non riuscito. Scrivici direttamente a',
    errInvioScrivi: 'pubblicita@tuttoitalia.ch',
    prop: {
      pubblico: 'Pubblico',
      inizio: 'Inizio',
      budget: 'Budget',
      daDefinire: 'data da definire',
      daConsigliare: 'da consigliare',
      tutteRubriche: 'tutte le rubriche',
      nota: 'Il preventivo esatto arriva via email: puoi togliere o aggiungere voci.',
    },
    voci: {
      evento: [
        ["Articolo sull'evento", 'nella rubrica Eventi, in 4 lingue, con link ai biglietti'],
        ['Scheda nel calendario eventi', 'nel calendario di /eventi, anche sulla cartina'],
      ],
      eventoNewsletter: ['Newsletter', "invio al pubblico della zona dell'evento"],
      eventoPartner: ['Media partnership', "banner, social e presenza all'evento"],
      prodotto: [
        ['Articolo redazionale', 'in 4 lingue, rilanciato su newsletter e social'],
        ['Banner', 'nelle rubriche scelte, per il periodo della promozione'],
      ],
      prodottoNewsletter: ['Newsletter dedicata', 'un invio solo per la tua offerta'],
      personale: [
        ['Annuncio nella Bacheca Lavoro', 'lo pubblichi tu, gratis, resta online 30 giorni'],
        ['Rilancio su newsletter e social', 'per arrivare a chi non cerca attivamente'],
      ],
      personaleSenzaBacheca: [
        ["Annuncio dell'offerta di lavoro", 'pubblicato dalla redazione sul portale'],
        ['Rilancio su newsletter e social', 'per arrivare a chi non cerca attivamente'],
      ],
      marca: [
        ['Articolo di presentazione', 'la tua storia raccontata dalla redazione'],
        ['Banner a rotazione', 'su tutto il portale o nelle rubriche scelte'],
      ],
      marcaSocial: ['Social', 'post e storie sui canali di tuttoItalia'],
    },
    fattoT: 'Richiesta ricevuta',
    fattoTesto: (nome, email) => `Grazie ${nome}. Ti scriviamo a ${email} entro un giorno lavorativo.`,
    // Nessuna copia automatica al richiedente: l'API /api/pubblico/form scrive solo alla redazione.
    dopo: [
      { b: 'Adesso', t: 'la tua richiesta è arrivata alla redazione.' },
      { b: 'Entro un giorno lavorativo', t: 'ti mandiamo date libere e preventivo.' },
      { b: 'Dopo il tuo sì', t: 'prepariamo testi e grafiche con te, poi si va online.' },
    ],
    email_: {
      nome: 'Nome', azienda: 'Azienda', email: 'Email', formato: 'Formato', dal: 'Dal',
      budget: 'Budget indicativo (CHF)', messaggio: 'Messaggio',
      obiettivo: 'Obiettivo', zone: 'Zone', rubriche: 'Rubriche', telefono: 'Telefono', al: 'Al',
      proposta: 'Proposta consigliata', noteCliente: 'Note del cliente',
    },
  },
}

export const TESTI_PUBB: Partial<Record<LinguaPubb, TestiPubb>> & { it: TestiPubb } = { it }
