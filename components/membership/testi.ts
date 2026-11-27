// Testi della membership in 4 lingue: piani (/membri), tessera, regalo, invito negli articoli
// e scheda Membership dell'account. Prezzi uguali a tuttoitalia-platform/src/lib/membership.ts.
// Nessuno sconto sui biglietti: non lo possiamo garantire (Cirano, 03.11.2026).
import type { Lang } from '@/lib/i18n'

export type PianoId = 'gratis' | 'membro' | 'famiglia' | 'sostenitore'
export type Periodo = 'mese' | 'anno'

// prezzi in franchi: mese, anno
export const PREZZI: Record<Exclude<PianoId, 'gratis'>, { mese: number; anno: number }> = {
  membro: { mese: 4.9, anno: 49 },
  famiglia: { mese: 7.9, anno: 79 },
  sostenitore: { mese: 9.9, anno: 99 },
}
export const REGALO_CHF = 49

export const chf = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2))

type Piano = { nome: string; desc: string; voci: string[]; cta: string }
type Testi = {
  kicker: string; titolo: string; sub: string; mensile: string; annuale: string; risparmio: string
  alMese: string; allAnno: string; primoMese: string; poi: (p: string) => string; pariA: (p: string) => string
  perSempre: string; disdici: string; paypal: string; badge: string; attendi: string; giaMembro: string; vaiMembership: string; tuoAccount: string
  piani: Record<PianoId, Piano>
  vantaggi: [string, string][]
  // card «Tutto incluso» (idea dalla pagina abbonati di QN, 05.11.2026)
  inclusiH: string; inclusiSub: string
  inclusi: Record<'pubblicita' | 'alimentazione' | 'tessera' | 'famiglia', [string, string]>
  giorni: string[]
  risparmi: (p: string) => string
  edizioni: { kicker: string; titolo: string; testo: string; prova: string; sempre: string; account: string; luoghi: Record<'italiana' | 'francese' | 'tedesca', string> }
  aiuto: { titolo: string; testo: string }
  nota: string
  // spunta obbligatoria prima del pagamento: attivazione immediata e rinuncia al recesso UE (27.11.2026)
  recesso: string; condizioni: string; recessoErr: string
  tessera: { kicker: string; titolo: string; testo: string; nome: string; dal: string; numero: string; tipo: Record<string, string> }
  partner: { titolo: string; testo: string; cta: string; presto: string }
  regalo: { titolo: string; testo: string; cta: string; accedi: string }
  invito: { kicker: string; titolo: string; testo: string; cta: string; poi: string; gia: string; giaSub: string; accedi: string; chiudi: string }
  faq: [string, string][]
}

export const TM: Record<Lang, Testi> = {
  it: {
    recesso: "Chiedo l'attivazione immediata della membership. Se abito nell'UE, prendo atto che così perdo il diritto di recesso di 14 giorni.", condizioni: "Condizioni d'uso", recessoErr: "Per continuare conferma la casella sopra i piani.",
    kicker: 'Membership', titolo: 'Le notizie restano gratis. I vantaggi sono per i membri.',
    sub: 'Scegli il piano che fa per te. Disdici quando vuoi, con un clic dal tuo account.',
    mensile: 'Mensile', annuale: 'Annuale', risparmio: 'due mesi in regalo',
    alMese: 'al mese', allAnno: "all'anno", primoMese: 'il primo mese', poi: p => `poi CHF ${p} al mese`, pariA: p => `pari a CHF ${p} al mese`,
    perSempre: 'per sempre', disdici: 'Disdici quando vuoi', paypal: 'Paga con PayPal', badge: 'Il più scelto', attendi: 'Un momento…',
    giaMembro: 'La tua membership è attiva', vaiMembership: 'Vai alla tua membership', tuoAccount: 'Vai al tuo account',
    piani: {
      gratis: { nome: 'Gratuito', desc: 'Per leggere e partecipare', cta: 'Registrati gratis', voci: ['Tutte le notizie, gli eventi e le gallerie', 'Concorsi, commenti e newsletter', 'Annunci, incontri e mercatino'] },
      membro: { nome: 'Membro', desc: 'Il sito senza pubblicità', cta: 'Diventa Membro', voci: ['Tutto il piano gratuito', 'Nessuna pubblicità sul sito', 'Piano alimentare mediterraneo completo', 'Tessera Membro digitale'] },
      famiglia: { nome: 'Famiglia', desc: 'Fino a 4 persone', cta: 'Scegli Famiglia', voci: ['Tutto il piano Membro', 'Per te e fino a 3 familiari', 'Ognuno con il suo account e la sua tessera'] },
      sostenitore: { nome: 'Sostenitore', desc: 'Per chi vuole fare di più', cta: 'Diventa Sostenitore', voci: ['Tutto il piano Membro', 'Tessera Sostenitore', 'Un contributo diretto al lavoro della redazione'] },
    },
    vantaggi: [
      ['Tessera digitale', 'La tua tessera con nome e numero, sempre nel telefono.'],
      ['Senza pubblicità', 'Leggi senza banner su tutti i tuoi dispositivi.'],
      ['Da regalare', 'Un anno di membership da regalare con un codice.'],
      ['Senza sorprese', 'Prezzo chiaro, nessun vincolo, disdetta con un clic.'],
    ],
    inclusiH: 'Tutto incluso nella membership', inclusiSub: 'Quello che ricevi dal primo giorno, con ogni piano a pagamento.',
    inclusi: {
      pubblicita: ['Senza pubblicità', 'Leggi articoli, eventi e gallerie senza banner, su tutti i tuoi dispositivi.'],
      alimentazione: ['Piano alimentare completo', 'Il piano alimentare mediterraneo completo: ricette della tradizione e menù bilanciati.'],
      tessera: ['Tessera digitale', 'La tua tessera con nome e numero, sempre nel telefono.'],
      famiglia: ['Per tutta la famiglia', 'Con il piano Famiglia fino a 4 persone, ognuna con il suo account.'],
    },
    giorni: ['L', 'M', 'M', 'G', 'V', 'S', 'D'],
    risparmi: p => `risparmi CHF ${p}`,
    edizioni: {
      kicker: 'La tua edizione', titolo: 'Prima le notizie della tua regione',
      testo: 'Scegli la tua zona: in prima pagina vedi per prime le notizie e gli eventi vicino a te. Gratis per tutti, con o senza membership.',
      prova: 'Apri la prima pagina', sempre: 'Per tenerla sempre, indica il tuo CAP nel tuo account.', account: 'Indica il CAP',
      luoghi: { italiana: 'Ticino e valli italiane dei Grigioni', francese: 'Ginevra, Losanna, Neuchâtel, Friburgo', tedesca: 'Zurigo, Basilea, Berna, Lucerna, San Gallo' },
    },
    aiuto: { titolo: 'Hai una domanda sulla membership?', testo: 'Scrivici: ti risponde una persona di tuttoItalia.ch.' },
    nota: "Pagamento sicuro con Stripe o PayPal. L'abbonamento si rinnova da solo alla fine di ogni periodo finché non lo disdici dal tuo account. Il primo mese a CHF 1 vale per chi si abbona per la prima volta a un piano mensile. I tuoi dati servono solo per la membership: non li passiamo a terzi per pubblicità.",
    tessera: {
      kicker: 'Tessera Membro', titolo: "La tessera di chi vive l'Italia in Svizzera",
      testo: 'Con la membership ricevi la tessera digitale con il tuo nome e il tuo numero. La trovi nel tuo account e la mostri dal telefono.',
      nome: 'Il tuo nome', dal: 'Membro dal', numero: 'N.', tipo: { membro: 'Membro', famiglia: 'Famiglia', famigliare: 'Famiglia', sostenitore: 'Sostenitore', regalo: 'Membro' },
    },
    partner: { titolo: 'Sconti nei locali partner', testo: 'Stiamo raccogliendo i primi ristoranti, negozi e aziende italiane in Svizzera che faranno uno sconto ai membri. Hai un locale e vuoi aderire?', cta: 'Scrivici', presto: 'In arrivo' },
    regalo: { titolo: 'Regala un anno di membership', testo: `CHF ${REGALO_CHF} per un anno di Membro. Ricevi un codice da stampare o inoltrare: chi lo riceve lo attiva dal suo account.`, cta: 'Regala la membership', accedi: 'Per comprare il regalo serve un account gratuito.' },
    invito: {
      kicker: 'Ti piace questo articolo?', titolo: 'Questo articolo resta gratis. Con la membership ci aiuti a scriverne altri.',
      testo: 'In cambio: niente pubblicità sul sito, il piano alimentare completo e la tessera Membro.',
      cta: 'Primo mese a CHF 1', poi: 'poi CHF 4.90 al mese · disdici quando vuoi',
      gia: 'Sei già membro?', giaSub: 'Accedi e il sito si apre senza pubblicità.', accedi: 'Accedi', chiudi: 'Chiudi',
    },
    faq: [
      ['Le notizie diventano a pagamento?', 'No. Articoli, eventi e foto restano gratis per tutti. La membership aggiunge solo vantaggi.'],
      ['Come disdico?', "Dal tuo account, nella scheda Membership, con «Gestisci l'abbonamento». Resti membro fino alla fine del periodo già pagato."],
      ['Come funziona il piano Famiglia?', "Nel tuo account inserisci l'email di fino a 3 familiari. Chi ha già un account tuttoItalia.ch ha subito la membership. Chi non ce l'ha la riceve appena si registra con quell'email."],
      ['Come funziona il regalo?', "Paghi una volta CHF 49 e ricevi un codice. Chi lo riceve lo inserisce nel suo account e ha un anno di Membro. Nessun rinnovo automatico."],
      ["Come posso pagare?", "Con carta di credito o di debito oppure con gli altri metodi che ti propone la pagina di pagamento sicura di Stripe. Il numero della carta non passa da tuttoItalia.ch."],
      ["Quando pago?", "Col piano mensile, se ti abboni per la prima volta, oggi paghi CHF 1. Dal secondo mese paghi ogni mese il prezzo del piano. Col piano annuale paghi oggi l'intero anno."],
      ["Cosa succede se disdico?", "Resti membro fino alla fine del periodo già pagato. Poi il tuo account resta attivo e gratuito come prima: perdi solo i vantaggi della membership."],
    ],
  },
  de: {
    recesso: "Ich verlange die sofortige Aktivierung der Mitgliedschaft. Wohne ich in der EU, nehme ich zur Kenntnis, dass ich damit mein 14-tägiges Widerrufsrecht verliere.", condizioni: "Nutzungsbedingungen", recessoErr: "Bitte bestätige zuerst das Kästchen über den Plänen.",
    kicker: 'Mitgliedschaft', titolo: 'Die Nachrichten bleiben gratis. Die Vorteile sind für Mitglieder.',
    sub: 'Wähle den passenden Plan. Kündigen kannst du jederzeit mit einem Klick in deinem Konto.',
    mensile: 'Monatlich', annuale: 'Jährlich', risparmio: 'zwei Monate geschenkt',
    alMese: 'pro Monat', allAnno: 'pro Jahr', primoMese: 'im ersten Monat', poi: p => `danach CHF ${p} pro Monat`, pariA: p => `entspricht CHF ${p} pro Monat`,
    perSempre: 'für immer', disdici: 'Jederzeit kündbar', paypal: 'Mit PayPal bezahlen', badge: 'Am beliebtesten', attendi: 'Einen Moment…',
    giaMembro: 'Deine Mitgliedschaft ist aktiv', vaiMembership: 'Zu deiner Mitgliedschaft', tuoAccount: 'Zu deinem Konto',
    piani: {
      gratis: { nome: 'Kostenlos', desc: 'Zum Lesen und Mitmachen', cta: 'Kostenlos registrieren', voci: ['Alle Nachrichten, Events und Galerien', 'Wettbewerbe, Kommentare und Newsletter', 'Inserate, Kontakte und Marktplatz'] },
      membro: { nome: 'Mitglied', desc: 'Die Website ohne Werbung', cta: 'Mitglied werden', voci: ['Alles aus dem kostenlosen Plan', 'Keine Werbung auf der Website', 'Vollständiger mediterraner Ernährungsplan', 'Digitale Mitgliederkarte'] },
      famiglia: { nome: 'Familie', desc: 'Bis zu 4 Personen', cta: 'Familie wählen', voci: ['Alles aus dem Plan Mitglied', 'Für dich und bis zu 3 Familienmitglieder', 'Jede Person mit eigenem Konto und eigener Karte'] },
      sostenitore: { nome: 'Unterstützer', desc: 'Für alle, die mehr tun wollen', cta: 'Unterstützer werden', voci: ['Alles aus dem Plan Mitglied', 'Unterstützerkarte', 'Ein direkter Beitrag an die Arbeit der Redaktion'] },
    },
    vantaggi: [
      ['Digitale Karte', 'Deine Karte mit Name und Nummer, immer auf dem Handy.'],
      ['Ohne Werbung', 'Lies ohne Banner auf all deinen Geräten.'],
      ['Zum Verschenken', 'Ein Jahr Mitgliedschaft als Geschenk mit einem Code.'],
      ['Ohne Überraschungen', 'Klarer Preis, keine Bindung, Kündigung mit einem Klick.'],
    ],
    inclusiH: 'Alles inklusive in der Mitgliedschaft', inclusiSub: 'Was du ab dem ersten Tag mit jedem bezahlten Plan erhältst.',
    inclusi: {
      pubblicita: ['Ohne Werbung', 'Lies Artikel, Events und Galerien ohne Banner auf all deinen Geräten.'],
      alimentazione: ['Vollständiger Ernährungsplan', 'Der mediterrane Ernährungsplan komplett: traditionelle Rezepte und ausgewogene Menüs.'],
      tessera: ['Digitale Karte', 'Deine Karte mit Name und Nummer, immer auf dem Handy.'],
      famiglia: ['Für die ganze Familie', 'Mit dem Familienplan bis zu 4 Personen, jede mit eigenem Konto.'],
    },
    giorni: ['M', 'D', 'M', 'D', 'F', 'S', 'S'],
    risparmi: p => `du sparst CHF ${p}`,
    edizioni: {
      kicker: 'Deine Ausgabe', titolo: 'Zuerst die News aus deiner Region',
      testo: 'Wähle deine Region: auf der Startseite siehst du zuerst die Nachrichten und Events in deiner Nähe. Kostenlos für alle, mit oder ohne Mitgliedschaft.',
      prova: 'Startseite öffnen', sempre: 'Damit es so bleibt, gib in deinem Konto deine PLZ an.', account: 'PLZ angeben',
      luoghi: { italiana: 'Tessin und italienischsprachige Bündner Täler', francese: 'Genf, Lausanne, Neuenburg, Freiburg', tedesca: 'Zürich, Basel, Bern, Luzern, St. Gallen' },
    },
    aiuto: { titolo: 'Eine Frage zur Mitgliedschaft?', testo: 'Schreib uns: dir antwortet ein Mensch von tuttoItalia.ch.' },
    nota: 'Sichere Zahlung mit Stripe oder PayPal. Das Abo verlängert sich am Ende jeder Periode automatisch, bis du es in deinem Konto kündigst. Der erste Monat für CHF 1 gilt für alle, die zum ersten Mal einen Monatsplan abschliessen. Deine Daten dienen nur der Mitgliedschaft: wir geben sie nicht für Werbung an Dritte weiter.',
    tessera: {
      kicker: 'Mitgliederkarte', titolo: 'Die Karte für alle, die Italien in der Schweiz leben',
      testo: 'Mit der Mitgliedschaft erhältst du die digitale Karte mit deinem Namen und deiner Nummer. Du findest sie in deinem Konto und zeigst sie auf dem Handy.',
      nome: 'Dein Name', dal: 'Mitglied seit', numero: 'Nr.', tipo: { membro: 'Mitglied', famiglia: 'Familie', famigliare: 'Familie', sostenitore: 'Unterstützer', regalo: 'Mitglied' },
    },
    partner: { titolo: 'Rabatte bei Partnerlokalen', testo: 'Wir sammeln die ersten italienischen Restaurants, Geschäfte und Firmen in der Schweiz, die Mitgliedern einen Rabatt geben. Hast du ein Lokal und willst mitmachen?', cta: 'Schreib uns', presto: 'Demnächst' },
    regalo: { titolo: 'Verschenke ein Jahr Mitgliedschaft', testo: `CHF ${REGALO_CHF} für ein Jahr Mitglied. Du erhältst einen Code zum Ausdrucken oder Weiterleiten: die beschenkte Person aktiviert ihn in ihrem Konto.`, cta: 'Mitgliedschaft verschenken', accedi: 'Für das Geschenk brauchst du ein kostenloses Konto.' },
    invito: {
      kicker: 'Gefällt dir dieser Artikel?', titolo: 'Dieser Artikel bleibt gratis. Mit der Mitgliedschaft hilfst du uns, weitere zu schreiben.',
      testo: 'Dafür erhältst du: keine Werbung auf der Website, den vollständigen Ernährungsplan und die Mitgliederkarte.',
      cta: 'Erster Monat für CHF 1', poi: 'danach CHF 4.90 pro Monat · jederzeit kündbar',
      gia: 'Schon Mitglied?', giaSub: 'Melde dich an und die Website öffnet sich ohne Werbung.', accedi: 'Anmelden', chiudi: 'Schliessen',
    },
    faq: [
      ['Werden die Nachrichten kostenpflichtig?', 'Nein. Artikel, Events und Fotos bleiben für alle gratis. Die Mitgliedschaft bringt nur zusätzliche Vorteile.'],
      ['Wie kündige ich?', 'In deinem Konto im Bereich Mitgliedschaft mit «Abo verwalten». Du bleibst Mitglied bis zum Ende der bezahlten Periode.'],
      ['Wie funktioniert der Familienplan?', 'In deinem Konto gibst du die E-Mail von bis zu 3 Familienmitgliedern ein. Wer schon ein Konto bei tuttoItalia.ch hat, ist sofort Mitglied. Alle anderen werden es, sobald sie sich mit dieser E-Mail registrieren.'],
      ['Wie funktioniert das Geschenk?', 'Du zahlst einmal CHF 49 und erhältst einen Code. Die beschenkte Person gibt ihn in ihrem Konto ein und ist ein Jahr lang Mitglied. Keine automatische Verlängerung.'],
      ["Wie kann ich bezahlen?", "Mit Kredit- oder Debitkarte oder mit den anderen Methoden, die dir die sichere Zahlungsseite von Stripe anbietet. Deine Kartennummer geht nie über tuttoItalia.ch."],
      ["Wann bezahle ich?", "Beim Monatsplan zahlst du heute CHF 1, wenn du zum ersten Mal abschliesst. Ab dem zweiten Monat zahlst du jeden Monat den Preis des Plans. Beim Jahresplan zahlst du heute das ganze Jahr."],
      ["Was passiert, wenn ich kündige?", "Du bleibst Mitglied bis zum Ende der bezahlten Periode. Danach bleibt dein Konto aktiv und kostenlos wie vorher: du verlierst nur die Vorteile der Mitgliedschaft."],
    ],
  },
  fr: {
    recesso: "Je demande l'activation immédiate de l'abonnement. Si j'habite dans l'UE, je prends acte que je perds ainsi mon droit de rétractation de 14 jours.", condizioni: "Conditions d'utilisation", recessoErr: "Pour continuer, cochez la case au-dessus des offres.",
    kicker: 'Adhésion', titolo: 'Les actualités restent gratuites. Les avantages sont pour les membres.',
    sub: "Choisissez l'offre qui vous convient. Résiliez quand vous voulez, en un clic depuis votre compte.",
    mensile: 'Mensuel', annuale: 'Annuel', risparmio: 'deux mois offerts',
    alMese: 'par mois', allAnno: 'par an', primoMese: 'le premier mois', poi: p => `puis CHF ${p} par mois`, pariA: p => `soit CHF ${p} par mois`,
    perSempre: 'pour toujours', disdici: 'Résiliable à tout moment', paypal: 'Payer avec PayPal', badge: 'Le plus choisi', attendi: 'Un instant…',
    giaMembro: 'Votre adhésion est active', vaiMembership: 'Voir votre adhésion', tuoAccount: 'Accéder à votre compte',
    piani: {
      gratis: { nome: 'Gratuit', desc: 'Pour lire et participer', cta: 'Inscription gratuite', voci: ['Toutes les actualités, les événements et les galeries', 'Concours, commentaires et newsletter', 'Annonces, rencontres et petites annonces'] },
      membro: { nome: 'Membre', desc: 'Le site sans publicité', cta: 'Devenir Membre', voci: ["Toute l'offre gratuite", 'Aucune publicité sur le site', 'Plan alimentaire méditerranéen complet', 'Carte de Membre numérique'] },
      famiglia: { nome: 'Famille', desc: "Jusqu'à 4 personnes", cta: 'Choisir Famille', voci: ["Toute l'offre Membre", "Pour vous et jusqu'à 3 proches", 'Chacun avec son compte et sa carte'] },
      sostenitore: { nome: 'Soutien', desc: 'Pour ceux qui veulent faire plus', cta: 'Devenir Soutien', voci: ["Toute l'offre Membre", 'Carte de Soutien', 'Une contribution directe au travail de la rédaction'] },
    },
    vantaggi: [
      ['Carte numérique', 'Votre carte avec nom et numéro, toujours dans le téléphone.'],
      ['Sans publicité', 'Lisez sans bannières sur tous vos appareils.'],
      ['À offrir', "Une année d'adhésion à offrir avec un code."],
      ['Sans surprise', 'Prix clair, sans engagement, résiliation en un clic.'],
    ],
    inclusiH: "Tout compris dans l'adhésion", inclusiSub: 'Ce que vous recevez dès le premier jour avec chaque offre payante.',
    inclusi: {
      pubblicita: ['Sans publicité', 'Lisez articles, événements et galeries sans bannières sur tous vos appareils.'],
      alimentazione: ['Plan alimentaire complet', 'Le plan alimentaire méditerranéen complet: recettes de tradition et menus équilibrés.'],
      tessera: ['Carte numérique', 'Votre carte avec nom et numéro, toujours dans le téléphone.'],
      famiglia: ['Pour toute la famille', "Avec l'offre Famille, jusqu'à 4 personnes, chacune avec son compte."],
    },
    giorni: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
    risparmi: p => `vous économisez CHF ${p}`,
    edizioni: {
      kicker: 'Votre édition', titolo: "D'abord les actualités de votre région",
      testo: "Choisissez votre région: en page d'accueil, vous voyez d'abord les actualités et les événements près de chez vous. Gratuit pour tous, avec ou sans adhésion.",
      prova: "Ouvrir la page d'accueil", sempre: 'Pour la garder, indiquez votre NPA dans votre compte.', account: 'Indiquer le NPA',
      luoghi: { italiana: 'Tessin et vallées italophones des Grisons', francese: 'Genève, Lausanne, Neuchâtel, Fribourg', tedesca: 'Zurich, Bâle, Berne, Lucerne, Saint-Gall' },
    },
    aiuto: { titolo: "Une question sur l'adhésion?", testo: 'Écrivez-nous: une personne de tuttoItalia.ch vous répond.' },
    nota: "Paiement sécurisé avec Stripe ou PayPal. L'abonnement se renouvelle automatiquement à la fin de chaque période jusqu'à ce que vous le résiliiez depuis votre compte. Le premier mois à CHF 1 vaut pour un premier abonnement mensuel. Vos données servent uniquement à l'adhésion: nous ne les transmettons pas à des tiers pour de la publicité.",
    tessera: {
      kicker: 'Carte de Membre', titolo: "La carte de ceux qui vivent l'Italie en Suisse",
      testo: "Avec l'adhésion, vous recevez la carte numérique à votre nom avec votre numéro. Vous la trouvez dans votre compte et la montrez depuis le téléphone.",
      nome: 'Votre nom', dal: 'Membre depuis', numero: 'N°', tipo: { membro: 'Membre', famiglia: 'Famille', famigliare: 'Famille', sostenitore: 'Soutien', regalo: 'Membre' },
    },
    partner: { titolo: 'Réductions chez les partenaires', testo: 'Nous réunissons les premiers restaurants, magasins et entreprises italiennes en Suisse qui feront une réduction aux membres. Vous avez un commerce et voulez participer?', cta: 'Écrivez-nous', presto: 'Bientôt' },
    regalo: { titolo: "Offrez une année d'adhésion", testo: `CHF ${REGALO_CHF} pour une année de Membre. Vous recevez un code à imprimer ou à transférer: la personne l'active depuis son compte.`, cta: "Offrir l'adhésion", accedi: 'Pour acheter le cadeau, il faut un compte gratuit.' },
    invito: {
      kicker: 'Cet article vous plaît?', titolo: "Cet article reste gratuit. Avec l'adhésion, vous nous aidez à en écrire d'autres.",
      testo: 'En échange: aucune publicité sur le site, le plan alimentaire complet et la carte de Membre.',
      cta: 'Premier mois à CHF 1', poi: 'puis CHF 4.90 par mois · résiliable à tout moment',
      gia: 'Déjà membre?', giaSub: "Connectez-vous et le site s'ouvre sans publicité.", accedi: 'Se connecter', chiudi: 'Fermer',
    },
    faq: [
      ['Les actualités deviennent-elles payantes?', "Non. Articles, événements et photos restent gratuits pour tous. L'adhésion ajoute seulement des avantages."],
      ['Comment résilier?', "Depuis votre compte, rubrique Adhésion, avec «Gérer l'abonnement». Vous restez membre jusqu'à la fin de la période payée."],
      ["Comment fonctionne l'offre Famille?", "Dans votre compte, vous saisissez l'e-mail de 3 proches au maximum. Ceux qui ont déjà un compte tuttoItalia.ch ont tout de suite l'adhésion. Les autres la reçoivent dès qu'ils s'inscrivent avec cet e-mail."],
      ['Comment fonctionne le cadeau?', "Vous payez une fois CHF 49 et recevez un code. La personne le saisit dans son compte et reste Membre pendant un an. Aucun renouvellement automatique."],
      ["Comment payer?", "Par carte de crédit ou de débit ou avec les autres moyens proposés par la page de paiement sécurisée de Stripe. Le numéro de votre carte ne passe jamais par tuttoItalia.ch."],
      ["Quand est-ce que je paie?", "Avec l'offre mensuelle, si c'est votre premier abonnement, vous payez CHF 1 aujourd'hui. Dès le deuxième mois, vous payez chaque mois le prix de l'offre. Avec l'offre annuelle, vous payez aujourd'hui l'année entière."],
      ["Que se passe-t-il si je résilie?", "Vous restez membre jusqu'à la fin de la période payée. Ensuite votre compte reste actif et gratuit comme avant: vous perdez seulement les avantages de l'adhésion."],
    ],
  },
  en: {
    recesso: "I request immediate activation of the membership. If I live in the EU, I acknowledge that I thereby lose my 14-day right of withdrawal.", condizioni: "Terms of use", recessoErr: "To continue, tick the box above the plans.",
    kicker: 'Membership', titolo: 'The news stays free. The benefits are for members.',
    sub: 'Choose the plan that suits you. Cancel any time with one click in your account.',
    mensile: 'Monthly', annuale: 'Yearly', risparmio: 'two months free',
    alMese: 'per month', allAnno: 'per year', primoMese: 'the first month', poi: p => `then CHF ${p} per month`, pariA: p => `that is CHF ${p} per month`,
    perSempre: 'forever', disdici: 'Cancel any time', paypal: 'Pay with PayPal', badge: 'Most popular', attendi: 'One moment…',
    giaMembro: 'Your membership is active', vaiMembership: 'Go to your membership', tuoAccount: 'Go to your account',
    piani: {
      gratis: { nome: 'Free', desc: 'To read and take part', cta: 'Register for free', voci: ['All the news, events and galleries', 'Contests, comments and newsletter', 'Listings, dating and marketplace'] },
      membro: { nome: 'Member', desc: 'The site without ads', cta: 'Become a Member', voci: ['Everything in the free plan', 'No ads on the site', 'Full Mediterranean meal plan', 'Digital membership card'] },
      famiglia: { nome: 'Family', desc: 'Up to 4 people', cta: 'Choose Family', voci: ['Everything in the Member plan', 'For you and up to 3 family members', 'Each with their own account and card'] },
      sostenitore: { nome: 'Supporter', desc: 'For those who want to do more', cta: 'Become a Supporter', voci: ['Everything in the Member plan', 'Supporter card', 'A direct contribution to the work of the newsroom'] },
    },
    vantaggi: [
      ['Digital card', 'Your card with name and number, always on your phone.'],
      ['No ads', 'Read without banners on all your devices.'],
      ['To give', 'A year of membership to give with a code.'],
      ['No surprises', 'Clear price, no commitment, cancel with one click.'],
    ],
    inclusiH: 'All included in the membership', inclusiSub: 'What you get from day one with every paid plan.',
    inclusi: {
      pubblicita: ['No ads', 'Read articles, events and galleries without banners on all your devices.'],
      alimentazione: ['Full meal plan', 'The complete Mediterranean meal plan: traditional recipes and balanced menus.'],
      tessera: ['Digital card', 'Your card with name and number, always on your phone.'],
      famiglia: ['For the whole family', 'With the Family plan up to 4 people, each with their own account.'],
    },
    giorni: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    risparmi: p => `you save CHF ${p}`,
    edizioni: {
      kicker: 'Your edition', titolo: "Your region's news first",
      testo: 'Choose your region: the front page shows you the news and events near you first. Free for everyone, with or without a membership.',
      prova: 'Open the front page', sempre: 'To keep it, add your postcode in your account.', account: 'Add postcode',
      luoghi: { italiana: 'Ticino and the Italian-speaking valleys of Graubünden', francese: 'Geneva, Lausanne, Neuchâtel, Fribourg', tedesca: 'Zurich, Basel, Bern, Lucerne, St. Gallen' },
    },
    aiuto: { titolo: 'A question about the membership?', testo: 'Write to us: a person at tuttoItalia.ch will reply.' },
    nota: 'Secure payment with Stripe or PayPal. The subscription renews automatically at the end of each period until you cancel it in your account. The first month for CHF 1 applies to your first monthly subscription. Your data is used only for the membership: we do not pass it on to third parties for advertising.',
    tessera: {
      kicker: 'Membership card', titolo: 'The card for everyone living Italy in Switzerland',
      testo: 'With the membership you get the digital card with your name and number. You find it in your account and show it on your phone.',
      nome: 'Your name', dal: 'Member since', numero: 'No.', tipo: { membro: 'Member', famiglia: 'Family', famigliare: 'Family', sostenitore: 'Supporter', regalo: 'Member' },
    },
    partner: { titolo: 'Discounts at partner venues', testo: 'We are gathering the first Italian restaurants, shops and companies in Switzerland that will give members a discount. Do you run a business and want to join?', cta: 'Write to us', presto: 'Coming soon' },
    regalo: { titolo: 'Give a year of membership', testo: `CHF ${REGALO_CHF} for one year as a Member. You get a code to print or forward: the recipient activates it in their account.`, cta: 'Give the membership', accedi: 'You need a free account to buy the gift.' },
    invito: {
      kicker: 'Enjoying this article?', titolo: 'This article stays free. With the membership you help us write more.',
      testo: 'In return: no ads on the site, the full meal plan and the membership card.',
      cta: 'First month for CHF 1', poi: 'then CHF 4.90 per month · cancel any time',
      gia: 'Already a member?', giaSub: 'Sign in and the site opens without ads.', accedi: 'Sign in', chiudi: 'Close',
    },
    faq: [
      ['Will the news become paid?', 'No. Articles, events and photos stay free for everyone. The membership only adds benefits.'],
      ['How do I cancel?', 'In your account, under Membership, with «Manage subscription». You stay a member until the end of the period already paid.'],
      ['How does the Family plan work?', 'In your account you enter the email of up to 3 family members. Anyone who already has a tuttoItalia.ch account gets the membership right away. The others get it as soon as they register with that email.'],
      ['How does the gift work?', 'You pay CHF 49 once and get a code. The recipient enters it in their account and is a Member for one year. No automatic renewal.'],
      ["How can I pay?", "By credit or debit card or with the other methods offered on the secure Stripe payment page. Your card number never passes through tuttoItalia.ch."],
      ["When do I pay?", "With the monthly plan, if it is your first subscription, you pay CHF 1 today. From the second month you pay the plan price every month. With the yearly plan you pay for the whole year today."],
      ["What happens if I cancel?", "You stay a member until the end of the period already paid. After that your account stays active and free as before: you only lose the membership benefits."],
    ],
  },
}
