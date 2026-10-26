// Testi della pagina Pubblicità, raccolti per lingua.
// La pagina esiste nelle 4 lingue: /pubblicita, /de/werbung, /fr/publicite, /en/advertising
// (corpo in ./PaginaPubblicita.tsx). Valori che NON si traducono:
// - budget[].v resta in italiano in tutte le lingue: va alla redazione e la proposta
//   consigliata lo riconosce ("fino a 500", "1'500 a 5'000", "oltre"); al lettore si mostra t.
// - email_ resta in italiano: sono le etichette dell'email interna letta dalla redazione.

export type LinguaPubb = 'it' | 'de' | 'fr' | 'en'

export type Obiettivo = 'evento' | 'marca' | 'prodotto' | 'apertura' | 'giubileo' | 'personale'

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
  // Scheda del modulo dentro la testata (variante premium, app/de/pubblicita-premium)
  ctaHero: { titolo: string; sotto: string; durata: string; gratis: string; avantiVerso: string }
  form: {
    passo: (n: number, max: number) => string
    nomiPassi: string[]
    d1: string
    obiettivi: { v: Obiettivo; t: string; s: string }[]
    aiutoPersonalePrima: string; aiutoPersonaleLink: string; aiutoPersonaleDopo: string
    aiutoPersonaleSenzaLink: string
    d2: string; dove: string; zone: string[]; zonaTutta: string; zonaItalia: string
    interessi: string; rubricheScelta: string[]
    // passo 2 con cartina e raggio (variante C, Cirano 26.10.2026)
    mappa: { perRaggio: string; perZone: string; capComune: string; esempio: string; scrivi: string; nonTrovato: string; centro: string; km: string
      raggio: (luogo: string, km: number) => string; nessuna: string; aria: string; tocca: string; raggioKm: string }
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
  fonte: "Fonte: media data Tuttoitalia, agosto 2026. Italiani in Svizzera: Ambasciata d'Italia a Berna.",
  pubblico: {
    occhiello: 'Perché tuttoitalia.ch',
    titolo: 'Un pubblico che altrove non trovi.',
    intro: "In Svizzera vivono oltre 650'000 persone con passaporto italiano. Italiani e italofoni residenti in Svizzera: alto potere d'acquisto, legame forte con l'Italia, interessi precisi. Chi arriva resta: il coinvolgimento è fra il 78 e l'81 per cento, tre volte la media dei media online.",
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
  ctaHero: { titolo: 'Richiedi una proposta gratuita', sotto: '4 domande veloci, risposta entro un giorno lavorativo', durata: '1 minuto', gratis: 'Gratis e senza impegno', avantiVerso: 'Avanti:' },
  form: {
    passo: (n, max) => `Passo ${n} di ${max}`,
    nomiPassi: ['Obiettivo', 'Pubblico', 'Periodo e budget', 'Proposta e contatto'],
    d1: 'Cosa vuoi ottenere?',
    obiettivi: [
      { v: 'evento', t: 'Vendere biglietti per un evento', s: 'concerto, spettacolo, festa' },
      { v: 'marca', t: 'Far conoscere la mia azienda', s: 'marchio, negozio, ristorante, servizio' },
      { v: 'prodotto', t: "Lanciare un prodotto o un'offerta", s: 'novità, promozione' },
      { v: 'apertura', t: "Aprire un negozio o un'attività", s: 'inaugurazione, nuova sede, nuovo locale' },
      { v: 'giubileo', t: 'Giubileo aziendale', s: 'anniversario: 10, 25, 50 anni di attività' },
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
    mappa: { perRaggio: 'Per raggio', perZone: 'Per zone', capComune: 'CAP o comune', esempio: 'es. 8001 Zurigo', scrivi: 'Scrivi un CAP o un comune', nonTrovato: 'Nessun comune trovato', centro: 'Centro del raggio', km: 'km',
      raggio: (l, k) => `${l} · entro ${k} km`, nessuna: 'Nessuna zona scelta', aria: 'Cartina della Svizzera con il pubblico scelto', tocca: 'Tocca una regione sulla cartina per aggiungerla o toglierla.', raggioKm: 'Raggio in chilometri' },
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

// Valori dei budget comuni a tutte le lingue (vedi nota in cima)
const BUDGET_V = it.form.budget.map(b => b.v)

const de: TestiPubb = {
  locale: 'de-CH',
  hero: {
    occhiello: 'Werbung auf tuttoitalia.ch',
    titolo: 'Erreiche die Italiener',
    titoloEvid: 'in der Schweiz.',
    leadPrima: 'Eine italienischsprachige Community: ',
    leadForte: 'profiliert, treu und kaufkräftig',
    leadDopo: '. Artikel, Newsletter, Banner, Social Media, Events: Wir schlagen dir die passende Kombination für dein Ziel vor.',
    cta: 'Vorschlag anfordern',
    oppure: 'oder schreib an',
  },
  numeri: [
    { n: "114'000", l: 'Unique Visitors pro Monat' },
    { pre: 'über', n: '2,1 Mio.', l: 'Seitenaufrufe pro Monat' },
    { n: "82'000", l: 'profilierte Newsletter-Kontakte' },
    { pre: 'seit', n: '2003', l: 'erste italienische Online-Zeitung der Schweiz' },
  ],
  fonte: 'Quelle: Mediadaten Tuttoitalia, August 2026. Italiener in der Schweiz: Italienische Botschaft in Bern.',
  pubblico: {
    occhiello: 'Warum tuttoitalia.ch',
    titolo: 'Ein Publikum, das du sonst nirgends findest.',
    intro: 'In der Schweiz leben über 650\'000 Menschen mit italienischem Pass. Italienerinnen, Italiener und Italienischsprachige mit Wohnsitz in der Schweiz: hohe Kaufkraft, enge Bindung an Italien, klare Interessen. Wer kommt, bleibt: Das Engagement liegt zwischen 78 und 81 Prozent, dreimal so hoch wie der Durchschnitt der Online-Medien.',
    doveK: 'Wo die Leserschaft lebt',
    doveNum: '74%',
    doveTesto: 'der Leserinnen und Leser leben in der Schweiz. 14% in Deutschland, Frankreich und den Niederlanden.',
    doveAria: 'Herkunft der Leserschaft',
    paesi: [
      { l: 'Schweiz', v: 74 },
      { l: 'DE, FR, NL', v: 14 },
      { l: 'Andere Länder', v: 12 },
    ],
    targetK: 'Targeting',
    targetT: 'Nach Rubrik und Interesse',
    rubriche: ['Aktuell', 'Kino', 'Veranstaltungen', 'Gastronomie', 'Unternehmen', 'Motoren', 'Musik', 'Politik', 'Sport', 'Tourismus', 'Wellness'],
    datiK: 'First-Party-Daten',
    datiT: 'Registrierte Community',
    datiTesto: "57'200 aktive Mitglieder, echte Profile und Einwilligungen: relevante Kampagnen ohne Streuverluste. Die segmentierten Newsletter werden von 60% geöffnet.",
    multiK: 'Multichannel',
    multiT: 'Website, Newsletter, Social Media, Events',
    canali: ['Banner auf dem Portal', 'Redaktionelle Artikel in 4 Sprachen', 'Eigene Newsletter-Versände', 'Medienpartnerschaften an Events'],
  },
  richiesta: {
    occhiello: 'Buchen',
    titolo: 'Dein Vorschlag in 4 Schritten.',
    intro: 'Eine Minute für ein paar Fragen, danach zeigen wir dir sofort die Kombination, die wir empfehlen. Die genaue Offerte kommt innert eines Arbeitstages.',
    perche: [
      'Unverbindlich: Zuerst erhältst du den Vorschlag',
      'Eine Person aus der Redaktion betreut deine Kampagne',
      'Texte auf Italienisch, Deutsch, Französisch, Englisch',
    ],
    scriviPrima: 'Lieber schreiben?',
    telefono: 'Telefon',
  },
  ctaHero: { titolo: 'Gratis-Vorschlag anfordern', sotto: '4 kurze Fragen, Antwort innert eines Arbeitstages', durata: '1 Minute', gratis: 'Kostenlos und unverbindlich', avantiVerso: 'Weiter:' },
  form: {
    passo: (n, max) => `Schritt ${n} von ${max}`,
    nomiPassi: ['Ziel', 'Zielgruppe', 'Zeitraum und Budget', 'Vorschlag und Kontakt'],
    d1: 'Was möchtest du erreichen?',
    obiettivi: [
      { v: 'evento', t: 'Tickets für einen Event verkaufen', s: 'Konzert, Show, Fest' },
      { v: 'marca', t: 'Mein Unternehmen bekannt machen', s: 'Marke, Geschäft, Restaurant, Dienstleistung' },
      { v: 'prodotto', t: 'Ein Produkt oder Angebot lancieren', s: 'Neuheit, Aktion' },
      { v: 'apertura', t: 'Ein Geschäft oder Lokal eröffnen', s: 'Eröffnung, neuer Standort, neues Lokal' },
      { v: 'giubileo', t: 'Firmenjubiläum', s: 'Jubiläum: 10, 25, 50 Jahre' },
      { v: 'personale', t: 'Personal finden', s: 'Stellenangebote für Italienischsprachige' },
    ],
    aiutoPersonalePrima: 'Für ein Stellenangebot gibt es die ',
    aiutoPersonaleLink: 'Jobbörse',
    aiutoPersonaleDopo: ': Du veröffentlichst es selbst, gratis, in wenigen Minuten. Wenn du mehr Sichtbarkeit willst, kannst du trotzdem weitermachen.',
    aiutoPersonaleSenzaLink: 'Für ein Stellenangebot schlagen wir dir ein Inserat vor, das wir über Newsletter und Social Media verbreiten. Mach einfach weiter.',
    d2: 'Wen möchtest du erreichen?',
    dove: 'Wo',
    zone: ['Ganze Schweiz', 'Deutschschweiz', 'Tessin', 'Romandie', 'Italien'],
    zonaTutta: 'Ganze Schweiz',
    zonaItalia: 'Italien',
    interessi: 'Interessen',
    mappa: { perRaggio: 'Nach Umkreis', perZone: 'Nach Regionen', capComune: 'PLZ oder Gemeinde', esempio: 'z. B. 8001 Zürich', scrivi: 'Geben Sie eine PLZ oder Gemeinde ein', nonTrovato: 'Keine Gemeinde gefunden', centro: 'Mittelpunkt', km: 'km',
      raggio: (l, k) => `${l} · bis ${k} km`, nessuna: 'Keine Region gewählt', aria: 'Schweizer Karte mit dem gewählten Publikum', tocca: 'Tippen Sie auf eine Region der Karte, um sie hinzuzufügen oder zu entfernen.', raggioKm: 'Umkreis in Kilometern' },
    rubricheScelta: ['Veranstaltungen', 'Musik', 'Gastronomie', 'Motoren', 'Tourismus', 'Unternehmen', 'Wellness', 'Sport'],
    d3: 'Wann und mit welchem Budget?',
    dal: 'Ab',
    al: 'Bis (optional)',
    budgetT: 'Budget (Richtwert)',
    budget: [
      { v: BUDGET_V[0], t: 'bis 500' },
      { v: BUDGET_V[1], t: "500 bis 1'500" },
      { v: BUDGET_V[2], t: "1'500 bis 5'000" },
      { v: BUDGET_V[3], t: "über 5'000" },
    ],
    chf: 'CHF',
    nonSo: 'Weiss ich noch nicht, beratet mich',
    d4: 'Unser Vorschlag für dich',
    aChi: 'An wen schicken wir ihn?',
    nome: 'Vor- und Nachname', nomePh: 'Anna Muster',
    azienda: 'Unternehmen', aziendaPh: 'Muster Media GmbH',
    email: 'E-Mail', emailPh: 'marketing@firma.ch',
    tel: 'Telefon (optional)', telPh: '+41 ...',
    msg: 'Noch etwas hinzuzufügen? (optional)', msgPh: 'Link zum Event, fertige Unterlagen, besondere Wünsche',
    indietro: 'Zurück',
    avanti: 'Weiter',
    invia: 'Vorschlag erhalten',
    invio: 'Wird gesendet…',
    errObiettivo: 'Wähle ein Ziel, um weiterzumachen.',
    errBudget: 'Wähle ein Budget oder «Weiss ich noch nicht».',
    errNome: 'Schreib deinen Namen.',
    errEmail: 'Prüfe die E-Mail-Adresse: Wir brauchen sie, um dir den Vorschlag zu schicken.',
    errInvio: 'Senden fehlgeschlagen. Schreib uns direkt an',
    errInvioScrivi: 'pubblicita@tuttoitalia.ch',
    prop: {
      pubblico: 'Zielgruppe',
      inizio: 'Start',
      budget: 'Budget',
      daDefinire: 'Datum noch offen',
      daConsigliare: 'nach Empfehlung',
      tutteRubriche: 'alle Rubriken',
      nota: 'Die genaue Offerte kommt per E-Mail: Du kannst Positionen streichen oder hinzufügen.',
    },
    voci: {
      evento: [
        ['Artikel zum Event', 'in der Rubrik Veranstaltungen, in 4 Sprachen, mit Link zu den Tickets'],
        ['Eintrag im Eventkalender', 'im Kalender unter /de/eventi, auch auf der Karte'],
      ],
      eventoNewsletter: ['Newsletter', 'Versand an das Publikum in der Region des Events'],
      eventoPartner: ['Medienpartnerschaft', 'Banner, Social Media und Präsenz am Event'],
      prodotto: [
        ['Redaktioneller Artikel', 'in 4 Sprachen, verbreitet über Newsletter und Social Media'],
        ['Banner', 'in den gewählten Rubriken, für die Dauer der Aktion'],
      ],
      prodottoNewsletter: ['Eigener Newsletter', 'ein Versand nur für dein Angebot'],
      personale: [
        ['Inserat in der Jobbörse', 'du veröffentlichst es selbst, gratis, 30 Tage online'],
        ['Verbreitung über Newsletter und Social Media', 'um auch Personen zu erreichen, die nicht aktiv suchen'],
      ],
      personaleSenzaBacheca: [
        ['Inserat für das Stellenangebot', 'von der Redaktion auf dem Portal veröffentlicht'],
        ['Verbreitung über Newsletter und Social Media', 'um auch Personen zu erreichen, die nicht aktiv suchen'],
      ],
      marca: [
        ['Porträtartikel', 'deine Geschichte, erzählt von der Redaktion'],
        ['Banner in Rotation', 'auf dem ganzen Portal oder in den gewählten Rubriken'],
      ],
      marcaSocial: ['Social Media', 'Posts und Stories auf den Kanälen von tuttoItalia'],
    },
    fattoT: 'Anfrage erhalten',
    fattoTesto: (nome, email) => `Danke ${nome}. Wir schreiben dir innert eines Arbeitstages an ${email}.`,
    dopo: [
      { b: 'Jetzt', t: 'ist deine Anfrage bei der Redaktion angekommen.' },
      { b: 'Innert eines Arbeitstages', t: 'schicken wir dir freie Daten und die Offerte.' },
      { b: 'Nach deinem Ja', t: 'bereiten wir mit dir Texte und Grafiken vor, dann geht es online.' },
    ],
    email_: it.form.email_,
  },
}

const fr: TestiPubb = {
  locale: 'fr-CH',
  hero: {
    occhiello: 'Publicité sur tuttoitalia.ch',
    titolo: 'Parlez aux Italiens',
    titoloEvid: 'de Suisse.',
    leadPrima: 'Une communauté italophone ',
    leadForte: 'ciblée, fidèle et à fort pouvoir d’achat',
    leadDopo: '. Articles, newsletter, bannières, réseaux sociaux, événements : nous vous proposons la bonne combinaison pour votre objectif.',
    cta: 'Demander une proposition',
    oppure: 'ou écrivez à',
  },
  numeri: [
    { n: "114'000", l: 'visiteurs uniques par mois' },
    { pre: 'plus de', n: '2,1 mio', l: 'pages vues par mois' },
    { n: "82'000", l: 'contacts newsletter profilés' },
    { pre: 'depuis', n: '2003', l: 'premier journal italien en ligne de Suisse' },
  ],
  fonte: 'Source : données médias Tuttoitalia, août 2026. Italiens en Suisse : Ambassade d’Italie à Berne.',
  pubblico: {
    occhiello: 'Pourquoi tuttoitalia.ch',
    titolo: 'Un public que vous ne trouvez nulle part ailleurs.',
    intro: 'Plus de 650\'000 personnes titulaires d’un passeport italien vivent en Suisse. Italiens et italophones résidant en Suisse : fort pouvoir d’achat, lien étroit avec l’Italie, centres d’intérêt précis. Qui arrive reste : l’engagement se situe entre 78 et 81 pour cent, trois fois la moyenne des médias en ligne.',
    doveK: 'Où sont les lecteurs',
    doveNum: '74%',
    doveTesto: 'des lecteurs vivent en Suisse. 14% entre l’Allemagne, la France et les Pays-Bas.',
    doveAria: 'Provenance des lecteurs',
    paesi: [
      { l: 'Suisse', v: 74 },
      { l: 'DE, FR, NL', v: 14 },
      { l: 'Autres pays', v: 12 },
    ],
    targetK: 'Ciblage',
    targetT: 'Par rubrique et par intérêt',
    rubriche: ['Actualité', 'Cinéma', 'Événements', 'Gastronomie', 'Entreprises', 'Moteurs', 'Musique', 'Politique', 'Sport', 'Tourisme', 'Wellness'],
    datiK: 'Données first-party',
    datiT: 'Communauté inscrite',
    datiTesto: "57'200 membres actifs, profils réels et consentements : des campagnes pertinentes, sans gaspillage. Les newsletters segmentées sont ouvertes par 60% des destinataires.",
    multiK: 'Multicanal',
    multiT: 'Site, newsletter, réseaux sociaux, événements',
    canali: ['Bannières sur le portail', 'Articles rédactionnels en 4 langues', 'Newsletters dédiées', 'Partenariats médias lors des événements'],
  },
  richiesta: {
    occhiello: 'Réserver',
    titolo: 'Votre proposition en 4 étapes.',
    intro: 'Une minute de questions, puis nous vous montrons tout de suite la combinaison que nous recommandons. Le devis exact arrive dans un délai d’un jour ouvrable.',
    perche: [
      'Sans engagement : vous recevez d’abord la proposition',
      'Une personne de la rédaction suit votre campagne',
      'Textes en italien, allemand, français, anglais',
    ],
    scriviPrima: 'Vous préférez écrire ?',
    telefono: 'Téléphone',
  },
  ctaHero: { titolo: 'Demandez une proposition gratuite', sotto: '4 questions rapides, réponse sous un jour ouvrable', durata: '1 minute', gratis: 'Gratuit et sans engagement', avantiVerso: 'Suivant :' },
  form: {
    passo: (n, max) => `Étape ${n} sur ${max}`,
    nomiPassi: ['Objectif', 'Public', 'Période et budget', 'Proposition et contact'],
    d1: 'Que voulez-vous obtenir ?',
    obiettivi: [
      { v: 'evento', t: 'Vendre des billets pour un événement', s: 'concert, spectacle, fête' },
      { v: 'marca', t: 'Faire connaître mon entreprise', s: 'marque, magasin, restaurant, service' },
      { v: 'prodotto', t: 'Lancer un produit ou une offre', s: 'nouveauté, promotion' },
      { v: 'apertura', t: 'Ouvrir un commerce ou une activité', s: 'inauguration, nouveau site, nouveau local' },
      { v: 'giubileo', t: 'Anniversaire d’entreprise', s: 'jubilé : 10, 25, 50 ans d’activité' },
      { v: 'personale', t: 'Trouver du personnel', s: 'offres d’emploi pour italophones' },
    ],
    aiutoPersonalePrima: 'Pour une offre d’emploi, il y a la rubrique ',
    aiutoPersonaleLink: 'Emploi',
    aiutoPersonaleDopo: ' : vous la publiez vous-même, gratuitement, en quelques minutes. Vous pouvez tout de même continuer si vous souhaitez plus de visibilité.',
    aiutoPersonaleSenzaLink: 'Pour une offre d’emploi, nous vous proposons une annonce relayée par la newsletter et les réseaux sociaux. Continuez sans souci.',
    d2: 'Qui voulez-vous atteindre ?',
    dove: 'Où',
    zone: ['Toute la Suisse', 'Suisse alémanique', 'Tessin', 'Romandie', 'Italie'],
    zonaTutta: 'Toute la Suisse',
    zonaItalia: 'Italie',
    interessi: 'Centres d’intérêt',
    mappa: { perRaggio: 'Par rayon', perZone: 'Par régions', capComune: 'NPA ou commune', esempio: 'p. ex. 1003 Lausanne', scrivi: 'Indiquez un NPA ou une commune', nonTrovato: 'Aucune commune trouvée', centro: 'Centre du rayon', km: 'km',
      raggio: (l, k) => `${l} · jusqu’à ${k} km`, nessuna: 'Aucune région choisie', aria: 'Carte de la Suisse avec le public choisi', tocca: 'Touchez une région de la carte pour l’ajouter ou la retirer.', raggioKm: 'Rayon en kilomètres' },
    rubricheScelta: ['Événements', 'Musique', 'Gastronomie', 'Moteurs', 'Tourisme', 'Entreprises', 'Wellness', 'Sport'],
    d3: 'Quand et avec quel budget ?',
    dal: 'Du',
    al: 'Au (facultatif)',
    budgetT: 'Budget indicatif',
    budget: [
      { v: BUDGET_V[0], t: 'jusqu’à 500' },
      { v: BUDGET_V[1], t: "500 à 1'500" },
      { v: BUDGET_V[2], t: "1'500 à 5'000" },
      { v: BUDGET_V[3], t: "plus de 5'000" },
    ],
    chf: 'CHF',
    nonSo: 'Je ne sais pas encore, conseillez-moi',
    d4: 'Notre proposition pour vous',
    aChi: 'À qui l’envoyons-nous ?',
    nome: 'Prénom et nom', nomePh: 'Marie Dupont',
    azienda: 'Entreprise', aziendaPh: 'Dupont Média Sàrl',
    email: 'E-mail', emailPh: 'marketing@entreprise.ch',
    tel: 'Téléphone (facultatif)', telPh: '+41 ...',
    msg: 'Quelque chose à ajouter ? (facultatif)', msgPh: 'Lien vers l’événement, matériel prêt, demandes particulières',
    indietro: 'Retour',
    avanti: 'Suivant',
    invia: 'Recevoir la proposition',
    invio: 'Envoi…',
    errObiettivo: 'Choisissez un objectif pour continuer.',
    errBudget: 'Choisissez un budget ou « Je ne sais pas encore ».',
    errNome: 'Indiquez votre nom.',
    errEmail: 'Vérifiez l’adresse e-mail : elle sert à vous envoyer la proposition.',
    errInvio: 'L’envoi a échoué. Écrivez-nous directement à',
    errInvioScrivi: 'pubblicita@tuttoitalia.ch',
    prop: {
      pubblico: 'Public',
      inizio: 'Début',
      budget: 'Budget',
      daDefinire: 'date à définir',
      daConsigliare: 'à recommander',
      tutteRubriche: 'toutes les rubriques',
      nota: 'Le devis exact arrive par e-mail : vous pouvez retirer ou ajouter des éléments.',
    },
    voci: {
      evento: [
        ['Article sur l’événement', 'dans la rubrique Événements, en 4 langues, avec lien vers la billetterie'],
        ['Fiche dans l’agenda des événements', 'dans l’agenda de /fr/eventi, aussi sur la carte'],
      ],
      eventoNewsletter: ['Newsletter', 'envoi au public de la région de l’événement'],
      eventoPartner: ['Partenariat média', 'bannières, réseaux sociaux et présence à l’événement'],
      prodotto: [
        ['Article rédactionnel', 'en 4 langues, relayé par la newsletter et les réseaux sociaux'],
        ['Bannière', 'dans les rubriques choisies, pendant la durée de la promotion'],
      ],
      prodottoNewsletter: ['Newsletter dédiée', 'un envoi uniquement pour votre offre'],
      personale: [
        ['Annonce dans la rubrique Emploi', 'vous la publiez vous-même, gratuitement, en ligne 30 jours'],
        ['Relais par newsletter et réseaux sociaux', 'pour toucher aussi ceux qui ne cherchent pas activement'],
      ],
      personaleSenzaBacheca: [
        ['Annonce de l’offre d’emploi', 'publiée par la rédaction sur le portail'],
        ['Relais par newsletter et réseaux sociaux', 'pour toucher aussi ceux qui ne cherchent pas activement'],
      ],
      marca: [
        ['Article de présentation', 'votre histoire racontée par la rédaction'],
        ['Bannières en rotation', 'sur tout le portail ou dans les rubriques choisies'],
      ],
      marcaSocial: ['Réseaux sociaux', 'posts et stories sur les canaux de tuttoItalia'],
    },
    fattoT: 'Demande reçue',
    fattoTesto: (nome, email) => `Merci ${nome}. Nous vous écrivons à ${email} dans un délai d’un jour ouvrable.`,
    dopo: [
      { b: 'Maintenant', t: 'votre demande est arrivée à la rédaction.' },
      { b: 'Sous un jour ouvrable', t: 'nous vous envoyons les dates libres et le devis.' },
      { b: 'Après votre accord', t: 'nous préparons avec vous textes et visuels, puis tout passe en ligne.' },
    ],
    email_: it.form.email_,
  },
}

const en: TestiPubb = {
  locale: 'en-GB',
  hero: {
    occhiello: 'Advertising on tuttoitalia.ch',
    titolo: 'Speak to Italians',
    titoloEvid: 'in Switzerland.',
    leadPrima: 'An Italian-speaking community: ',
    leadForte: 'well profiled, loyal and high-spending',
    leadDopo: '. Articles, newsletters, banners, social media, events: we suggest the right mix for your goal.',
    cta: 'Request a proposal',
    oppure: 'or write to',
  },
  numeri: [
    { n: "114'000", l: 'unique visitors per month' },
    { pre: 'over', n: '2.1M', l: 'page views per month' },
    { n: "82'000", l: 'profiled newsletter contacts' },
    { pre: 'since', n: '2003', l: 'first Italian online newspaper in Switzerland' },
  ],
  fonte: 'Source: Tuttoitalia media data, August 2026. Italians in Switzerland: Embassy of Italy in Bern.',
  pubblico: {
    occhiello: 'Why tuttoitalia.ch',
    titolo: 'An audience you won’t find anywhere else.',
    intro: 'More than 650\'000 people with an Italian passport live in Switzerland. Italians and Italian speakers living in Switzerland: high purchasing power, a strong bond with Italy, clear interests. Those who arrive stay: engagement is between 78 and 81 per cent, three times the average for online media.',
    doveK: 'Where the readers are',
    doveNum: '74%',
    doveTesto: 'of readers live in Switzerland. 14% in Germany, France and the Netherlands.',
    doveAria: 'Where readers come from',
    paesi: [
      { l: 'Switzerland', v: 74 },
      { l: 'DE, FR, NL', v: 14 },
      { l: 'Other countries', v: 12 },
    ],
    targetK: 'Targeting',
    targetT: 'By section and by interest',
    rubriche: ['Actuality', 'Cinema', 'Events', 'Gastronomy', 'Business', 'Motors', 'Music', 'Politics', 'Sports', 'Tourism', 'Wellness'],
    datiK: 'First-party data',
    datiT: 'Registered community',
    datiTesto: "57'200 active members, real profiles and consents: relevant campaigns with no waste. Segmented newsletters have a 60% open rate.",
    multiK: 'Multichannel',
    multiT: 'Website, newsletter, social media, events',
    canali: ['Banners on the portal', 'Editorial articles in 4 languages', 'Dedicated newsletters', 'Media partnerships at events'],
  },
  richiesta: {
    occhiello: 'Book',
    titolo: 'Your proposal in 4 steps.',
    intro: 'One minute of questions, then we show you straight away the mix we recommend. The exact quote arrives within one working day.',
    perche: [
      'No commitment: you get the proposal first',
      'A member of the editorial team looks after your campaign',
      'Copy in Italian, German, French, English',
    ],
    scriviPrima: 'Prefer to write?',
    telefono: 'Phone',
  },
  ctaHero: { titolo: 'Get a free proposal', sotto: '4 quick questions, reply within one working day', durata: '1 minute', gratis: 'Free and no obligation', avantiVerso: 'Next:' },
  form: {
    passo: (n, max) => `Step ${n} of ${max}`,
    nomiPassi: ['Goal', 'Audience', 'Period and budget', 'Proposal and contact'],
    d1: 'What do you want to achieve?',
    obiettivi: [
      { v: 'evento', t: 'Sell tickets for an event', s: 'concert, show, party' },
      { v: 'marca', t: 'Make my business known', s: 'brand, shop, restaurant, service' },
      { v: 'prodotto', t: 'Launch a product or an offer', s: 'new product, promotion' },
      { v: 'apertura', t: 'Open a shop or business', s: 'grand opening, new location, new venue' },
      { v: 'giubileo', t: 'Company anniversary', s: 'jubilee: 10, 25, 50 years in business' },
      { v: 'personale', t: 'Find staff', s: 'job offers for Italian speakers' },
    ],
    aiutoPersonalePrima: 'For a job offer there is the ',
    aiutoPersonaleLink: 'Jobs board',
    aiutoPersonaleDopo: ': you post it yourself, free of charge, in a few minutes. You can still continue if you want more visibility.',
    aiutoPersonaleSenzaLink: 'For a job offer we suggest a listing promoted through our newsletter and social media. Feel free to continue.',
    d2: 'Who do you want to reach?',
    dove: 'Where',
    zone: ['All of Switzerland', 'German-speaking Switzerland', 'Ticino', 'French-speaking Switzerland', 'Italy'],
    zonaTutta: 'All of Switzerland',
    zonaItalia: 'Italy',
    interessi: 'Interests',
    mappa: { perRaggio: 'By radius', perZone: 'By region', capComune: 'Postcode or town', esempio: 'e.g. 8001 Zurich', scrivi: 'Enter a postcode or town', nonTrovato: 'No town found', centro: 'Radius centre', km: 'km',
      raggio: (l, k) => `${l} · within ${k} km`, nessuna: 'No region chosen', aria: 'Map of Switzerland with the chosen audience', tocca: 'Tap a region on the map to add or remove it.', raggioKm: 'Radius in kilometres' },
    rubricheScelta: ['Events', 'Music', 'Gastronomy', 'Motors', 'Tourism', 'Business', 'Wellness', 'Sports'],
    d3: 'When and with what budget?',
    dal: 'From',
    al: 'To (optional)',
    budgetT: 'Indicative budget',
    budget: [
      { v: BUDGET_V[0], t: 'up to 500' },
      { v: BUDGET_V[1], t: "500 to 1'500" },
      { v: BUDGET_V[2], t: "1'500 to 5'000" },
      { v: BUDGET_V[3], t: "over 5'000" },
    ],
    chf: 'CHF',
    nonSo: 'I don’t know yet, please advise me',
    d4: 'Our proposal for you',
    aChi: 'Who should we send it to?',
    nome: 'First and last name', nomePh: 'Jane Smith',
    azienda: 'Company', aziendaPh: 'Smith Media Ltd',
    email: 'Email', emailPh: 'marketing@company.ch',
    tel: 'Phone (optional)', telPh: '+41 ...',
    msg: 'Anything to add? (optional)', msgPh: 'Link to the event, ready-made materials, special requests',
    indietro: 'Back',
    avanti: 'Next',
    invia: 'Get the proposal',
    invio: 'Sending…',
    errObiettivo: 'Choose a goal to continue.',
    errBudget: 'Choose a budget or “I don’t know yet”.',
    errNome: 'Please enter your name.',
    errEmail: 'Check the email address: we need it to send you the proposal.',
    errInvio: 'Sending failed. Write to us directly at',
    errInvioScrivi: 'pubblicita@tuttoitalia.ch',
    prop: {
      pubblico: 'Audience',
      inizio: 'Start',
      budget: 'Budget',
      daDefinire: 'date to be set',
      daConsigliare: 'to be advised',
      tutteRubriche: 'all sections',
      nota: 'The exact quote arrives by email: you can remove or add items.',
    },
    voci: {
      evento: [
        ['Article about the event', 'in the Events section, in 4 languages, with a link to the tickets'],
        ['Listing in the events calendar', 'in the /en/eventi calendar, also on the map'],
      ],
      eventoNewsletter: ['Newsletter', 'sent to the audience in the event’s area'],
      eventoPartner: ['Media partnership', 'banners, social media and presence at the event'],
      prodotto: [
        ['Editorial article', 'in 4 languages, promoted through newsletter and social media'],
        ['Banner', 'in the chosen sections, for the length of the promotion'],
      ],
      prodottoNewsletter: ['Dedicated newsletter', 'a mailing just for your offer'],
      personale: [
        ['Listing on the Jobs board', 'you post it yourself, free of charge, online for 30 days'],
        ['Boost via newsletter and social media', 'to reach people who are not actively looking'],
      ],
      personaleSenzaBacheca: [
        ['Job offer listing', 'published by the editorial team on the portal'],
        ['Boost via newsletter and social media', 'to reach people who are not actively looking'],
      ],
      marca: [
        ['Feature article', 'your story told by the editorial team'],
        ['Rotating banners', 'across the whole portal or in the chosen sections'],
      ],
      marcaSocial: ['Social media', 'posts and stories on tuttoItalia’s channels'],
    },
    fattoT: 'Request received',
    fattoTesto: (nome, email) => `Thank you ${nome}. We will write to you at ${email} within one working day.`,
    dopo: [
      { b: 'Now', t: 'your request has reached the editorial team.' },
      { b: 'Within one working day', t: 'we send you available dates and a quote.' },
      { b: 'Once you say yes', t: 'we prepare the copy and graphics with you, then it goes live.' },
    ],
    email_: it.form.email_,
  },
}

export const TESTI_PUBB: Record<LinguaPubb, TestiPubb> = { it, de, fr, en }

// Metadati delle 4 pagine (title e description)
export const META_PUBB: Record<LinguaPubb, { title: string; description: string }> = {
  it: {
    title: 'Pubblicità',
    description: 'Fai pubblicità su tuttoItalia.ch: banner, articoli redazionali in 4 lingue, newsletter profilate, social e media partnership. Raggiungi gli italiani in Svizzera.',
  },
  de: {
    title: 'Werbung',
    description: 'Wirb auf tuttoItalia.ch: Banner, redaktionelle Artikel in 4 Sprachen, profilierte Newsletter, Social Media und Medienpartnerschaften. Erreiche die Italiener in der Schweiz.',
  },
  fr: {
    title: 'Publicité',
    description: 'Faites de la publicité sur tuttoItalia.ch : bannières, articles rédactionnels en 4 langues, newsletters ciblées, réseaux sociaux et partenariats médias. Touchez les Italiens de Suisse.',
  },
  en: {
    title: 'Advertising',
    description: 'Advertise on tuttoItalia.ch: banners, editorial articles in 4 languages, profiled newsletters, social media and media partnerships. Reach Italians in Switzerland.',
  },
}
