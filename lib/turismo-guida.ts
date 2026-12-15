import type { Lang } from './i18n'

// Guida stagionale «Dove andare in Italia» della rubrica Turismo, nelle quattro lingue.
// Ogni testo e' [it, de, fr, en]. Le mete di ogni stagione sono in ordine di data.
// Le date scritte per giorno sono fisse ogni anno oppure gia' annunciate dagli organizzatori per il 2027
// (verificate il 15.12.2026); le altre edizioni hanno solo il periodo, da precisare quando escono.
type T = [string, string, string, string]
export type Stagione = 'primavera' | 'estate' | 'autunno' | 'inverno'
type MetaDati = {
  citta: string | T; regione: string
  /** longitudine, latitudine e lato dell'etichetta sulla cartina */
  dove: [number, number, 'l' | 'r']
  quando: T
  /** ultimo giorno (mese-giorno): la pagina si apre sulla prima meta non ancora passata */
  fine: string
  titolo: T; cosa: T; tavola: T; sito?: string
}
export type Meta = { citta: string; regione: string; regioneNome: string; x: number; y: number; lato: 'l' | 'r'; quando: string; fine: string; titolo: string; cosa: string; tavola: string; sito?: string }

const REGIONI: Record<string, string | T> = {
  'valle-daosta': ["Valle d'Aosta", 'Aostatal', "Vallée d'Aoste", 'Aosta Valley'],
  'trentino-alto-adige': ['Trentino-Alto Adige', 'Trentino-Südtirol', 'Trentin-Haut-Adige', 'Trentino-Alto Adige'],
  'friuli-venezia-giulia': ['Friuli-Venezia Giulia', 'Friaul-Julisch Venetien', 'Frioul-Vénétie Julienne', 'Friuli-Venezia Giulia'],
  'emilia-romagna': ['Emilia-Romagna', 'Emilia-Romagna', 'Émilie-Romagne', 'Emilia-Romagna'],
  piemonte: ['Piemonte', 'Piemont', 'Piémont', 'Piedmont'],
  lombardia: ['Lombardia', 'Lombardei', 'Lombardie', 'Lombardy'],
  veneto: ['Veneto', 'Venetien', 'Vénétie', 'Veneto'],
  liguria: ['Liguria', 'Ligurien', 'Ligurie', 'Liguria'],
  toscana: ['Toscana', 'Toskana', 'Toscane', 'Tuscany'],
  umbria: ['Umbria', 'Umbrien', 'Ombrie', 'Umbria'],
  campania: ['Campania', 'Kampanien', 'Campanie', 'Campania'],
  puglia: ['Puglia', 'Apulien', 'Pouilles', 'Puglia'],
  sicilia: ['Sicilia', 'Sizilien', 'Sicile', 'Sicily'],
  sardegna: ['Sardegna', 'Sardinien', 'Sardaigne', 'Sardinia'],
}

const GUIDA: Record<Stagione, MetaDati[]> = {
  primavera: [
    {
      citta: ['Verona', 'Verona', 'Vérone', 'Verona'], regione: 'veneto', dove: [10.99, 45.44, 'r'], fine: '04-14',
      quando: ['11–14 aprile', '11.–14. April', '11–14 avril', '11–14 April'],
      titolo: ['Vinitaly e i rossi della Valpolicella', 'Vinitaly und die Rotweine des Valpolicella', 'Vinitaly et les rouges de la Valpolicella', 'Vinitaly and the reds of Valpolicella'],
      cosa: [
        "Veronafiere ospita Vinitaly, la più grande vetrina del vino italiano. Chi non è operatore trova comunque la città in fermento con Vinitaly and the City, banchi d'assaggio e degustazioni in centro. Vale una passeggiata sul lungadige e la salita a Castel San Pietro per il panorama sui tetti.",
        'In den Messehallen findet Vinitaly statt, das grösste Schaufenster des italienischen Weins. Auch ohne Fachausweis lohnt sich die Reise: Vinitaly and the City bringt Degustationen in die Altstadt. Dazu ein Spaziergang an der Etsch und der Aufstieg zum Castel San Pietro mit Blick über die Dächer.',
        "Veronafiere accueille Vinitaly, la plus grande vitrine du vin italien. Les amateurs profitent aussi de Vinitaly and the City, avec ses dégustations dans le centre historique. À ne pas manquer : une promenade le long de l'Adige et la montée au Castel San Pietro pour la vue sur les toits.",
        'Veronafiere hosts Vinitaly, the biggest showcase of Italian wine. Visitors outside the trade can enjoy Vinitaly and the City, with tastings around the old town. Walk along the Adige and climb to Castel San Pietro for the view over the rooftops.'],
      tavola: [
        "Risotto all'Amarone e pastissada de caval, con gli asparagi bianchi di stagione. Nel bicchiere Valpolicella Classico, Amarone o un Soave.",
        'Amarone-Risotto und Pastissada de caval, dazu weisse Spargeln der Saison. Im Glas Valpolicella Classico, Amarone oder ein Soave.',
        "Risotto à l'Amarone et pastissada de caval, avec les asperges blanches de saison. Dans le verre, Valpolicella Classico, Amarone ou Soave.",
        'Amarone risotto and pastissada de caval, with white asparagus in season. In the glass, Valpolicella Classico, Amarone or a Soave.'],
      sito: 'https://www.vinitaly.com',
    },
    {
      citta: ['Milano', 'Mailand', 'Milan', 'Milan'], regione: 'lombardia', dove: [9.19, 45.46, 'l'], fine: '04-18',
      quando: ['13–18 aprile', '13.–18. April', '13–18 avril', '13–18 April'],
      titolo: ['Milano capitale del design', 'Mailand, Hauptstadt des Designs', 'Milan, capitale du design', 'Milan, capital of design'],
      cosa: [
        'Il Salone del Mobile riempie i padiglioni di Rho mentre il Fuorisalone invade Brera, Tortona e le 5Vie, con installazioni spesso a ingresso libero. Per una settimana cortili e palazzi di solito chiusi si possono visitare.',
        'Der Salone del Mobile füllt die Messehallen in Rho, während der Fuorisalone Brera, Tortona und die 5Vie erobert, oft mit frei zugänglichen Installationen. Eine Woche lang öffnen Höfe und Palazzi, die sonst geschlossen sind.',
        "Le Salone del Mobile remplit les pavillons de Rho tandis que le Fuorisalone envahit Brera, Tortona et les 5Vie, avec des installations souvent en accès libre. Pendant une semaine, des cours et des palais d'ordinaire fermés se visitent.",
        'The Salone del Mobile fills the halls in Rho while the Fuorisalone takes over Brera, Tortona and 5Vie, often with free installations. For one week, courtyards and palaces that are usually closed open their doors.'],
      tavola: [
        "Risotto giallo allo zafferano con l'ossobuco e aperitivo lungo i Navigli.",
        'Safranrisotto mit Ossobuco und ein Aperitivo an den Navigli.',
        "Risotto au safran avec l'ossobuco et apéritif le long des Navigli.",
        'Saffron risotto with ossobuco and an aperitivo along the Navigli.'],
      sito: 'https://www.salonemilano.it',
    },
    {
      citta: 'Cagliari', regione: 'sardegna', dove: [9.11, 39.22, 'r'], fine: '05-04',
      quando: ['1–4 maggio', '1.–4. Mai', '1er–4 mai', '1–4 May'],
      titolo: ["Sant'Efisio, la grande processione di Cagliari", "Sant'Efisio, die grosse Prozession von Cagliari", "Sant'Efisio, la grande procession de Cagliari", "Sant'Efisio, the great procession of Cagliari"],
      cosa: [
        "Una delle processioni più lunghe d'Europa: costumi tradizionali da tutta l'isola, cavalieri e il cocchio del santo, che parte il primo maggio verso Nora e rientra il 4. In alto il quartiere Castello, in basso la spiaggia del Poetto già pronta per le prime giornate di sole.",
        'Eine der längsten Prozessionen Europas: Trachten aus ganz Sardinien, Reiter und die Kutsche des Heiligen, die am 1. Mai nach Nora aufbricht und am 4. Mai zurückkehrt. Oben das Viertel Castello, unten der Strand Poetto, bereit für die ersten Sonnentage.',
        "L'une des plus longues processions d'Europe : costumes traditionnels de toute l'île, cavaliers et carrosse du saint, qui part le 1er mai vers Nora et revient le 4. En haut, le quartier de Castello. En bas, la plage du Poetto, prête pour les premiers jours de soleil.",
        "One of Europe's longest processions: traditional costumes from all over the island, horsemen and the saint's carriage, which leaves for Nora on 1 May and returns on the 4th. Above is the Castello district, below is Poetto beach, ready for the first sunny days."],
      tavola: [
        'Culurgiones, carciofo spinoso e agnello, poi seadas al miele. Da bere Vermentino o Cannonau.',
        'Culurgiones, sardische Artischocken und Lamm, danach Seadas mit Honig. Dazu Vermentino oder Cannonau.',
        'Culurgiones, artichaut épineux et agneau, puis seadas au miel. À boire : Vermentino ou Cannonau.',
        'Culurgiones, spiny artichokes and lamb, then seadas with honey. Drink Vermentino or Cannonau.'],
    },
    {
      citta: 'Bari', regione: 'puglia', dove: [16.87, 41.12, 'l'], fine: '05-09',
      quando: ['7–9 maggio', '7.–9. Mai', '7–9 mai', '7–9 May'],
      titolo: ['Bari e la festa di San Nicola', 'Bari feiert San Nicola', 'Bari et la fête de San Nicola', 'Bari and the feast of San Nicola'],
      cosa: [
        "Il 7 il corteo storico rievoca l'arrivo delle reliquie da Mira, l'8 la statua del santo parte per la processione a mare tra i pescherecci. In Bari Vecchia le donne fanno le orecchiette in strada. Polignano a Mare è una gita di mezza giornata.",
        'Am 7. Mai erinnert der historische Umzug an die Ankunft der Reliquien aus Myra, am 8. fährt die Statue des Heiligen zwischen den Fischerbooten aufs Meer. In der Altstadt formen Frauen Orecchiette auf der Strasse. Polignano a Mare ist ein Ausflug für einen halben Tag.',
        "Le 7, le cortège historique évoque l'arrivée des reliques de Myre. Le 8, la statue du saint part en procession sur la mer, entre les bateaux de pêche. Dans la vieille ville, les femmes préparent les orecchiette dans la rue. Polignano a Mare est à une demi-journée d'excursion.",
        "On the 7th a historical pageant recalls the arrival of the relics from Myra, on the 8th the saint's statue sails out among the fishing boats. In the old town women make orecchiette in the street. Polignano a Mare is an easy half-day trip."],
      tavola: [
        'Focaccia barese, orecchiette con le cime di rapa, burrata e taralli. Da bere un Primitivo o il bianco Verdeca.',
        'Focaccia barese, Orecchiette mit Cime di rapa, Burrata und Taralli. Dazu ein Primitivo oder der weisse Verdeca.',
        'Focaccia barese, orecchiette aux cime di rapa, burrata et taralli. À boire : un Primitivo ou un Verdeca blanc.',
        'Focaccia barese, orecchiette with turnip tops, burrata and taralli. Drink Primitivo or white Verdeca.'],
    },
    {
      citta: 'Gubbio', regione: 'umbria', dove: [12.58, 43.35, 'l'], fine: '05-15',
      quando: ['15 maggio', '15. Mai', '15 mai', '15 May'],
      titolo: ['La Corsa dei Ceri di Gubbio', 'Die Corsa dei Ceri in Gubbio', 'La Course des Ceri à Gubbio', 'The Corsa dei Ceri in Gubbio'],
      cosa: [
        "Tre macchine di legno alte oltre quattro metri, con le statue di Sant'Ubaldo, San Giorgio e Sant'Antonio, vengono portate a spalla di corsa fino alla basilica sul Monte Ingino. Il borgo medievale è rimasto intatto e una funivia a cesta sale al monte.",
        "Drei über vier Meter hohe Holzgerüste mit den Statuen von Sant'Ubaldo, San Giorgio und Sant'Antonio werden auf den Schultern im Laufschritt zur Basilika auf dem Monte Ingino getragen. Die mittelalterliche Stadt ist intakt geblieben und eine Korbseilbahn führt auf den Berg.",
        "Trois structures en bois de plus de quatre mètres, surmontées des statues de Sant'Ubaldo, San Giorgio et Sant'Antonio, sont portées en courant jusqu'à la basilique du Monte Ingino. Le bourg médiéval est resté intact et un téléphérique à nacelles monte au sommet.",
        "Three wooden structures over four metres tall, topped with statues of Sant'Ubaldo, San Giorgio and Sant'Antonio, are carried at a run up to the basilica on Monte Ingino. The medieval town is intact and an open cable car climbs the mountain."],
      tavola: [
        'Crescia cotta sul panaro, strangozzi al tartufo nero, fave e pecorino. Nel bicchiere Sagrantino o Grechetto.',
        'Crescia vom Stein, Strangozzi mit schwarzem Trüffel, Saubohnen und Pecorino. Im Glas Sagrantino oder Grechetto.',
        'Crescia cuite sur la pierre, strangozzi à la truffe noire, fèves et pecorino. Dans le verre, Sagrantino ou Grechetto.',
        'Crescia flatbread, strangozzi with black truffle, broad beans and pecorino. In the glass, Sagrantino or Grechetto.'],
    },
    {
      citta: 'Noto', regione: 'sicilia', dove: [15.07, 36.89, 'l'], fine: '05-20',
      quando: ['metà maggio', 'Mitte Mai', 'mi-mai', 'mid-May'],
      titolo: ["L'Infiorata barocca di Noto", 'Die barocke Infiorata von Noto', "L'Infiorata baroque de Noto", 'The baroque Infiorata of Noto'],
      cosa: [
        "Via Nicolaci si copre di un tappeto di petali tra i palazzi barocchi patrimonio Unesco. Intorno ci sono la riserva di Vendicari con i fenicotteri e il borgo di pescatori di Marzamemi per l'aperitivo al tramonto.",
        'Die Via Nicolaci verwandelt sich in einen Teppich aus Blütenblättern, zwischen Barockpalästen des Unesco-Welterbes. In der Nähe liegen das Naturreservat Vendicari mit seinen Flamingos und das Fischerdorf Marzamemi für den Aperitivo bei Sonnenuntergang.',
        "La Via Nicolaci se couvre d'un tapis de pétales entre les palais baroques classés à l'Unesco. Tout près, la réserve de Vendicari avec ses flamants et le village de pêcheurs de Marzamemi pour l'apéritif au coucher du soleil.",
        'Via Nicolaci is covered by a carpet of petals between Unesco-listed baroque palaces. Nearby are the Vendicari reserve with its flamingos and the fishing village of Marzamemi for a sunset aperitivo.'],
      tavola: [
        "Maccu di fave, carciofi e cannoli. Al mattino granita alla mandorla con la brioche. Da bere Nero d'Avola o Moscato di Noto.",
        "Maccu aus Saubohnen, Artischocken und Cannoli. Am Morgen Mandelgranita mit Brioche. Dazu Nero d'Avola oder Moscato di Noto.",
        "Maccu de fèves, artichauts et cannoli. Le matin, granita à l'amande avec brioche. À boire : Nero d'Avola ou Moscato di Noto.",
        "Broad bean maccu, artichokes and cannoli. In the morning, almond granita with brioche. Drink Nero d'Avola or Moscato di Noto."],
    },
  ],
  estate: [
    {
      citta: ['Perugia', 'Perugia', 'Pérouse', 'Perugia'], regione: 'umbria', dove: [12.39, 43.11, 'r'], fine: '07-20',
      quando: ['luglio', 'Juli', 'juillet', 'July'],
      titolo: ['Umbria Jazz, quando Perugia diventa un palco', 'Umbria Jazz: ganz Perugia wird zur Bühne', 'Umbria Jazz, quand Pérouse devient une scène', 'Umbria Jazz, when Perugia becomes a stage'],
      cosa: [
        "Il centro medievale si riempie di musica dal mattino a notte fonda, con molti concerti gratuiti nelle piazze e i grandi nomi all'Arena Santa Giuliana. Poco distante, un bagno al lago Trasimeno o una salita ad Assisi.",
        'Die mittelalterliche Altstadt klingt vom Morgen bis tief in die Nacht, mit vielen Gratiskonzerten auf den Plätzen und den grossen Namen in der Arena Santa Giuliana. Ganz in der Nähe locken der Trasimenische See und Assisi.',
        "Le centre médiéval vibre du matin jusque tard dans la nuit, avec de nombreux concerts gratuits sur les places et les grands noms à l'Arena Santa Giuliana. Tout près, une baignade au lac Trasimène ou une visite d'Assise.",
        'The medieval centre fills with music from morning until late at night, with many free concerts in the squares and the big names at the Arena Santa Giuliana. Close by are Lake Trasimeno for a swim and Assisi.'],
      tavola: [
        'Torta al testo con i salumi di Norcia e strangozzi allo scorzone, il tartufo nero estivo. Da bere Sagrantino o Grechetto.',
        'Torta al testo mit Wurstwaren aus Norcia und Strangozzi mit Scorzone, dem schwarzen Sommertrüffel. Dazu Sagrantino oder Grechetto.',
        "Torta al testo avec la charcuterie de Norcia et strangozzi au scorzone, la truffe noire d'été. À boire : Sagrantino ou Grechetto.",
        'Torta al testo with cured meats from Norcia and strangozzi with scorzone, the black summer truffle. Drink Sagrantino or Grechetto.'],
      sito: 'https://www.umbriajazz.it',
    },
    {
      citta: ['Siena', 'Siena', 'Sienne', 'Siena'], regione: 'toscana', dove: [11.33, 43.32, 'l'], fine: '08-16',
      quando: ['2 luglio e 16 agosto', '2. Juli und 16. August', '2 juillet et 16 août', '2 July and 16 August'],
      titolo: ['Il Palio di Siena, due corse in una sola estate', 'Der Palio von Siena, zwei Rennen in einem Sommer', 'Le Palio de Sienne, deux courses en un seul été', 'The Palio di Siena, two races in one summer'],
      cosa: [
        "Piazza del Campo diventa pista per la corsa delle contrade: il 2 luglio per la Madonna di Provenzano e il 16 agosto per l'Assunta, tra prove, cortei storici e rullo di tamburi. Intorno, la Val d'Orcia e le torri di San Gimignano.",
        "Die Piazza del Campo wird zur Rennbahn der Contrade: am 2. Juli zu Ehren der Madonna di Provenzano und am 16. August zu Mariä Himmelfahrt, mit Probeläufen, historischen Umzügen und Trommelwirbel. Rundherum warten das Val d'Orcia und die Türme von San Gimignano.",
        "La Piazza del Campo devient la piste des contrade : le 2 juillet pour la Madone de Provenzano et le 16 août pour l'Assomption, entre essais, cortèges historiques et roulements de tambour. Aux alentours, le Val d'Orcia et les tours de San Gimignano.",
        "Piazza del Campo becomes the racetrack of the contrade: on 2 July for the Madonna di Provenzano and on 16 August for the Assumption, with trial runs, historical parades and drums. Around it lie the Val d'Orcia and the towers of San Gimignano."],
      tavola: [
        "Panzanella e pici all'aglione, pecorino di Pienza e cantucci. Nel bicchiere Vernaccia fresca o Chianti.",
        "Panzanella und Pici all'aglione, Pecorino aus Pienza und Cantucci. Im Glas kühle Vernaccia oder Chianti.",
        "Panzanella et pici all'aglione, pecorino de Pienza et cantucci. Dans le verre, Vernaccia fraîche ou Chianti.",
        "Panzanella and pici all'aglione, pecorino from Pienza and cantucci. In the glass, chilled Vernaccia or Chianti."],
    },
    {
      citta: 'Berchidda', regione: 'sardegna', dove: [9.17, 40.78, 'l'], fine: '08-17',
      quando: ['metà agosto', 'Mitte August', 'mi-août', 'mid-August'],
      titolo: ['Time in Jazz, la Gallura in note', 'Time in Jazz, die Gallura klingt', 'Time in Jazz, la Gallura en musique', 'Time in Jazz, Gallura in music'],
      cosa: [
        "Il festival di Paolo Fresu porta il jazz nelle piazze, nelle chiese e nei boschi tra Berchidda e i borghi del nord Sardegna, con concerti all'alba e in campagna. Il mare della Costa Smeralda e dell'arcipelago di La Maddalena è a portata di mano.",
        'Das Festival von Paolo Fresu bringt Jazz auf Plätze, in Kirchen und in Wälder zwischen Berchidda und den Dörfern Nordsardiniens, mit Konzerten im Morgengrauen und auf dem Land. Die Costa Smeralda und der Archipel La Maddalena sind ganz nah.',
        "Le festival de Paolo Fresu fait entrer le jazz dans les places, les églises et les bois entre Berchidda et les villages du nord de la Sardaigne, avec des concerts à l'aube et en pleine campagne. La Costa Smeralda et l'archipel de La Maddalena sont tout proches.",
        "Paolo Fresu's festival takes jazz into squares, churches and woods between Berchidda and the villages of northern Sardinia, with concerts at dawn and in the countryside. The Costa Smeralda and the La Maddalena archipelago are within easy reach."],
      tavola: [
        'Culurgiones, porceddu e seadas con un calice di Vermentino di Gallura. Per finire, un mirto.',
        'Culurgiones, Porceddu und Seadas mit einem Glas Vermentino di Gallura. Zum Schluss ein Mirto.',
        'Culurgiones, porceddu et seadas avec un verre de Vermentino di Gallura. Pour finir, un mirto.',
        'Culurgiones, porceddu and seadas with a glass of Vermentino di Gallura. To finish, a mirto.'],
      sito: 'https://timeinjazz.it',
    },
    {
      citta: 'Melpignano', regione: 'puglia', dove: [18.29, 40.16, 'l'], fine: '08-30',
      quando: ['agosto', 'August', 'août', 'August'],
      titolo: ['La Notte della Taranta, il Salento che balla', 'La Notte della Taranta, der Salento tanzt', 'La Notte della Taranta, le Salento qui danse', 'La Notte della Taranta, Salento dances'],
      cosa: [
        "Il festival attraversa le piazze del Salento con la pizzica fino al Concertone finale di Melpignano, davanti all'ex convento degli Agostiniani. Di giorno il mare di Otranto e Gallipoli e il barocco di Lecce.",
        'Das Festival zieht mit der Pizzica durch die Plätze des Salento bis zum grossen Schlusskonzert in Melpignano, vor dem ehemaligen Augustinerkloster. Tagsüber das Meer von Otranto und Gallipoli und der Barock von Lecce.',
        "Le festival traverse les places du Salento au rythme de la pizzica jusqu'au grand concert final de Melpignano, devant l'ancien couvent des Augustins. La journée, la mer d'Otrante et de Gallipoli et le baroque de Lecce.",
        'The festival crosses the squares of Salento to the rhythm of the pizzica, up to the great final concert in Melpignano, in front of the former Augustinian convent. By day, the sea at Otranto and Gallipoli and the baroque of Lecce.'],
      tavola: [
        'Frisa con pomodoro e olio, orecchiette, rustico e pasticciotto leccese, con un rosato salentino.',
        'Frisa mit Tomaten und Öl, Orecchiette, Rustico und Pasticciotto aus Lecce, dazu ein Rosato aus dem Salento.',
        "Frisa à la tomate et à l'huile, orecchiette, rustico et pasticciotto de Lecce, avec un rosé du Salento.",
        'Frisa with tomato and oil, orecchiette, rustico and pasticciotto from Lecce, with a Salento rosé.'],
      sito: 'https://www.lanottedellataranta.it',
    },
    {
      citta: 'Ravello', regione: 'campania', dove: [14.61, 40.65, 'l'], fine: '08-31',
      quando: ['luglio e agosto', 'Juli und August', 'juillet et août', 'July and August'],
      titolo: ['Ravello Festival, concerti a picco sul mare', 'Ravello Festival, Konzerte hoch über dem Meer', 'Ravello Festival, des concerts à pic sur la mer', 'Ravello Festival, concerts high above the sea'],
      cosa: [
        'Sul Belvedere di Villa Rufolo, sospeso sulla Costiera Amalfitana, si alternano grandi orchestre e solisti internazionali tra musica sinfonica, barocco e jazz. A due passi Amalfi, Positano e i sentieri a strapiombo sul golfo.',
        'Auf dem Belvedere der Villa Rufolo, hoch über der Amalfiküste, spielen grosse Orchester und internationale Solisten: Sinfonik, Barock und Jazz. In der Nähe liegen Amalfi, Positano und die Wege hoch über dem Golf.',
        "Sur le Belvédère de la Villa Rufolo, suspendu au-dessus de la côte amalfitaine, se succèdent grands orchestres et solistes internationaux, entre musique symphonique, baroque et jazz. À deux pas, Amalfi, Positano et les sentiers en surplomb du golfe.",
        'On the Belvedere of Villa Rufolo, above the Amalfi Coast, great orchestras and international soloists take turns with symphonic music, baroque and jazz. Amalfi, Positano and the cliff paths over the gulf are close by.'],
      tavola: [
        'Scialatielli ai frutti di mare, mozzarella di bufala e colatura di alici di Cetara. Poi la delizia al limone.',
        'Scialatielli mit Meeresfrüchten, Büffelmozzarella und Colatura di alici aus Cetara. Danach die Delizia al limone.',
        "Scialatielli aux fruits de mer, mozzarella de bufflonne et colatura d'anchois de Cetara. Puis la delizia al limone.",
        'Scialatielli with seafood, buffalo mozzarella and anchovy colatura from Cetara. Then the delizia al limone.'],
      sito: 'https://www.fondazioneravello.com',
    },
    {
      citta: ['Verona', 'Verona', 'Vérone', 'Verona'], regione: 'veneto', dove: [10.99, 45.44, 'r'], fine: '09-11',
      quando: ["dall'11 giugno all'11 settembre", '11. Juni bis 11. September', 'du 11 juin au 11 septembre', '11 June to 11 September'],
      titolo: ["Opera sotto le stelle all'Arena di Verona", 'Oper unter den Sternen in der Arena di Verona', "L'opéra sous les étoiles aux Arènes de Vérone", 'Opera under the stars at the Arena di Verona'],
      cosa: [
        "L'anfiteatro romano diventa un grande teatro lirico all'aperto, con Aida, La Traviata, Carmen e Nabucco al calare del sole e il ritorno del balletto con Romeo e Giulietta. Di giorno una gita sul lago di Garda o tra le colline della Valpolicella.",
        'Das römische Amphitheater wird zum grossen Opernhaus unter freiem Himmel, mit Aida, La Traviata, Carmen und Nabucco bei Sonnenuntergang und der Rückkehr des Balletts mit Romeo und Julia. Tagsüber lockt ein Ausflug an den Gardasee oder in die Hügel des Valpolicella.',
        "L'amphithéâtre romain devient un grand opéra à ciel ouvert, avec Aida, La Traviata, Carmen et Nabucco à la tombée du jour et le retour du ballet avec Roméo et Juliette. La journée, une excursion au lac de Garde ou dans les collines de la Valpolicella.",
        'The Roman amphitheatre becomes a great open-air opera house, with Aida, La Traviata, Carmen and Nabucco at sunset and the return of ballet with Romeo and Juliet. By day, take a trip to Lake Garda or the Valpolicella hills.'],
      tavola: [
        "Risotto all'isolana, bigoli e pesche di Verona, con un calice di Soave o Lugana ben fresco.",
        "Risotto all'isolana, Bigoli und Pfirsiche aus Verona, dazu ein kühles Glas Soave oder Lugana.",
        "Risotto all'isolana, bigoli et pêches de Vérone, avec un verre de Soave ou de Lugana bien frais.",
        "Risotto all'isolana, bigoli and Verona peaches, with a chilled glass of Soave or Lugana."],
      sito: 'https://www.arena.it',
    },
  ],
  autunno: [
    {
      citta: 'San Vito Lo Capo', regione: 'sicilia', dove: [12.73, 38.17, 'r'], fine: '09-27',
      quando: ['seconda metà di settembre', 'zweite Septemberhälfte', 'seconde moitié de septembre', 'second half of September'],
      titolo: ['Cous Cous Fest sulla costa di Trapani', 'Cous Cous Fest an der Küste von Trapani', 'Cous Cous Fest sur la côte de Trapani', 'Cous Cous Fest on the Trapani coast'],
      cosa: [
        "Sulla costa trapanese l'estate è ancora piena: mare tiepido, spiaggia bianca e il paese trasformato in cucina a cielo aperto per il campionato mondiale del cous cous. A due passi la riserva dello Zingaro e le saline di Trapani.",
        'An der Küste von Trapani ist noch Hochsommer: warmes Meer, weisser Strand und ein ganzes Dorf als Küche unter freiem Himmel für die Couscous-Weltmeisterschaft. Ganz nah sind das Naturreservat Zingaro und die Salinen von Trapani.',
        "Sur la côte de Trapani, c'est encore l'été : mer tiède, plage blanche et village transformé en cuisine à ciel ouvert pour le championnat du monde de couscous. À deux pas, la réserve du Zingaro et les salines de Trapani.",
        'On the Trapani coast it is still summer: warm sea, a white beach and a village turned into an open-air kitchen for the couscous world championship. The Zingaro reserve and the Trapani salt pans are close by.'],
      tavola: [
        'Cous cous di pesce, busiate al pesto trapanese e sarde a beccafico. Per chiudere cassata e cannoli.',
        'Fisch-Couscous, Busiate mit Pesto trapanese und Sarde a beccafico. Zum Schluss Cassata und Cannoli.',
        'Couscous de poisson, busiate au pesto trapanese et sarde a beccafico. Pour finir, cassata et cannoli.',
        'Fish couscous, busiate with Trapani pesto and sarde a beccafico. To finish, cassata and cannoli.'],
      sito: 'https://couscousfest.it',
    },
    {
      citta: 'Montella', regione: 'campania', dove: [15.02, 40.84, 'l'], fine: '11-08',
      quando: ['tra ottobre e novembre', 'zwischen Oktober und November', 'entre octobre et novembre', 'between October and November'],
      titolo: ['Le castagne IGP di Montella in Irpinia', 'Die Kastanien von Montella in der Irpinia', "Les châtaignes IGP de Montella en Irpinie", 'The chestnuts of Montella in Irpinia'],
      cosa: [
        "L'Irpinia dei boschi di castagno sopra Avellino, tra i borghi dei Monti Picentini e le cantine del Taurasi. Montella celebra la sua castagna IGP con caldarroste, mercatini e cucina di montagna.",
        'Kastanienwälder oberhalb von Avellino, zwischen den Dörfern der Monti Picentini und den Weinkellern des Taurasi. Montella feiert seine IGP-Kastanie mit Marroni vom Feuer, Märkten und Bergküche.',
        "L'Irpinie des forêts de châtaigniers au-dessus d'Avellino, entre les villages des Monts Picentins et les caves du Taurasi. Montella célèbre sa châtaigne IGP avec marrons chauds, marchés et cuisine de montagne.",
        'Chestnut woods above Avellino, between the villages of the Picentini mountains and the Taurasi cellars. Montella celebrates its PGI chestnut with roasted chestnuts, markets and mountain cooking.'],
      tavola: [
        'Caldarroste, zuppa di castagne e funghi porcini, caciocavallo. Da bere Taurasi, Fiano o Greco di Tufo.',
        'Geröstete Marroni, Kastaniensuppe mit Steinpilzen, Caciocavallo. Dazu Taurasi, Fiano oder Greco di Tufo.',
        'Marrons chauds, soupe de châtaignes aux cèpes, caciocavallo. À boire : Taurasi, Fiano ou Greco di Tufo.',
        'Roasted chestnuts, chestnut and porcini soup, caciocavallo. Drink Taurasi, Fiano or Greco di Tufo.'],
    },
    {
      citta: ['Merano', 'Meran', 'Merano', 'Merano'], regione: 'trentino-alto-adige', dove: [11.16, 46.67, 'r'], fine: '11-12',
      quando: ['inizio novembre', 'Anfang November', 'début novembre', 'early November'],
      titolo: ['Merano tra vino nuovo e Törggelen', 'Meran zwischen neuem Wein und Törggelen', 'Merano entre vin nouveau et Törggelen', 'Merano, new wine and Törggelen'],
      cosa: [
        "Passeggiate lungo il Passirio con i vigneti accesi dai colori d'autunno, terme e la tradizione del Törggelen nei masi, dove si assaggia il vino nuovo. Al Kurhaus il Merano WineFestival raduna grandi etichette italiane.",
        'Spaziergänge an der Passer, Weinberge in Herbstfarben, die Therme und das Törggelen auf den Höfen, wo man den neuen Wein probiert. Im Kurhaus versammelt das Merano WineFestival grosse italienische Etiketten.',
        "Promenades le long du Passirio entre les vignes aux couleurs d'automne, thermes et tradition du Törggelen dans les fermes, où l'on goûte le vin nouveau. Au Kurhaus, le Merano WineFestival réunit de grandes étiquettes italiennes.",
        'Walks along the Passirio among vineyards in autumn colours, thermal baths and the Törggelen tradition on the farms, where you taste the new wine. At the Kurhaus the Merano WineFestival gathers great Italian labels.'],
      tavola: [
        'Castagne arrosto, speck, canederli e Schlutzkrapfen, con il vino nuovo e il Susser, il mosto ancora dolce.',
        'Gebratene Keschtn, Speck, Knödel und Schlutzkrapfen, dazu neuer Wein und Susser, der noch süsse Most.',
        'Châtaignes grillées, speck, canederli et Schlutzkrapfen, avec le vin nouveau et le Susser, le moût encore doux.',
        'Roasted chestnuts, speck, dumplings and Schlutzkrapfen, with new wine and Susser, the still sweet must.'],
      sito: 'https://meranowinefestival.com',
    },
    {
      citta: ['Perugia', 'Perugia', 'Pérouse', 'Perugia'], regione: 'umbria', dove: [12.39, 43.11, 'r'], fine: '11-22',
      quando: ['novembre', 'November', 'novembre', 'November'],
      titolo: ["Eurochocolate e l'Umbria dell'olio nuovo", 'Eurochocolate und das neue Olivenöl Umbriens', "Eurochocolate et l'huile nouvelle d'Ombrie", "Eurochocolate and Umbria's new olive oil"],
      cosa: [
        "Perugia si riempie di stand e sculture di cioccolato. Tutt'intorno l'Umbria dei frantoi in piena molitura: tra Trevi, Spello e il lago Trasimeno è la stagione dell'olio appena franto.",
        'Perugia füllt sich mit Ständen und Skulpturen aus Schokolade. Rundherum arbeiten die Ölmühlen auf Hochtouren: Zwischen Trevi, Spello und dem Trasimenischen See ist die Saison des frisch gepressten Öls.',
        "Pérouse se remplit de stands et de sculptures en chocolat. Tout autour, les moulins à huile tournent à plein régime : entre Trevi, Spello et le lac Trasimène, c'est la saison de l'huile nouvelle.",
        'Perugia fills with chocolate stands and sculptures. All around, the olive mills are at full speed: between Trevi, Spello and Lake Trasimeno it is the season of freshly pressed oil.'],
      tavola: [
        "Cioccolato di Perugia, bruschetta con l'olio nuovo e strangozzi al tartufo nero. Da bere un Sagrantino.",
        'Schokolade aus Perugia, Bruschetta mit neuem Öl und Strangozzi mit schwarzem Trüffel. Dazu ein Sagrantino.',
        "Chocolat de Pérouse, bruschetta à l'huile nouvelle et strangozzi à la truffe noire. À boire : un Sagrantino.",
        'Perugia chocolate, bruschetta with new oil and strangozzi with black truffle. Drink a Sagrantino.'],
      sito: 'https://www.eurochocolate.com',
    },
    {
      citta: 'Alba', regione: 'piemonte', dove: [8.03, 44.7, 'r'], fine: '12-06',
      quando: ['da ottobre a dicembre', 'Oktober bis Dezember', "d'octobre à décembre", 'October to December'],
      titolo: ["Il tartufo bianco d'Alba e le Langhe", 'Der weisse Trüffel von Alba und die Langhe', "La truffe blanche d'Alba et les Langhe", 'The white truffle of Alba and the Langhe'],
      cosa: [
        "Filari dorati, nebbia del mattino e il centro di Alba invaso dal profumo del tartufo durante la Fiera internazionale, nei fine settimana. Vale una gita tra Barolo, La Morra e Grinzane Cavour, con le cantine aperte dopo la vendemmia.",
        'Goldene Rebzeilen, Morgennebel und der Duft des Trüffels im Zentrum von Alba, an den Wochenenden der internationalen Messe. Es lohnt sich ein Ausflug nach Barolo, La Morra und Grinzane Cavour, wo die Weinkeller nach der Lese offen stehen.',
        "Vignes dorées, brume du matin et parfum de truffe dans le centre d'Alba, les week-ends de la Foire internationale. À faire aussi : une excursion entre Barolo, La Morra et Grinzane Cavour, avec les caves ouvertes après les vendanges.",
        'Golden vineyards, morning mist and the scent of truffle in the centre of Alba on the weekends of the International Fair. Take a trip between Barolo, La Morra and Grinzane Cavour, with the cellars open after the harvest.'],
      tavola: [
        'Tajarin al tartufo bianco, carne cruda battuta al coltello e bagna caoda. Nel bicchiere Barolo, Barbaresco o Nebbiolo.',
        'Tajarin mit weissem Trüffel, von Hand geschnittenes Tatar und Bagna caoda. Im Glas Barolo, Barbaresco oder Nebbiolo.',
        'Tajarin à la truffe blanche, viande crue coupée au couteau et bagna caoda. Dans le verre, Barolo, Barbaresco ou Nebbiolo.',
        'Tajarin with white truffle, hand-cut raw beef and bagna caoda. In the glass, Barolo, Barbaresco or Nebbiolo.'],
      sito: 'https://www.fieradeltartufo.org',
    },
    {
      citta: 'Nuoro', regione: 'sardegna', dove: [9.33, 40.32, 'r'], fine: '12-15',
      quando: ['da settembre a dicembre', 'September bis Dezember', 'de septembre à décembre', 'September to December'],
      titolo: ['Autunno in Barbagia, le cortes apertas', 'Herbst in der Barbagia, offene Höfe', 'Automne en Barbagia, les cours ouvertes', 'Autumn in Barbagia, the open courtyards'],
      cosa: [
        "Ogni fine settimana un paese diverso dell'entroterra nuorese apre i cortili delle case, le cortes, con laboratori artigiani, telai, pane e formaggi. Da Mamoiada delle maschere a Oliena e Orgosolo, è la Sardegna lontana dal mare.",
        'Jedes Wochenende öffnet ein anderes Dorf im Hinterland von Nuoro seine Innenhöfe, die Cortes, mit Handwerk, Webstühlen, Brot und Käse. Von Mamoiada mit seinen Masken bis Oliena und Orgosolo: das Sardinien fern vom Meer.',
        "Chaque week-end, un autre village de l'arrière-pays de Nuoro ouvre les cours de ses maisons, les cortes, avec artisans, métiers à tisser, pain et fromages. De Mamoiada et ses masques à Oliena et Orgosolo, c'est la Sardaigne loin de la mer.",
        'Every weekend a different village inland from Nuoro opens its courtyards, the cortes, with craft workshops, looms, bread and cheese. From Mamoiada and its masks to Oliena and Orgosolo, this is Sardinia away from the sea.'],
      tavola: [
        'Pane carasau, culurgiones, porceddu allo spiedo e pecorino, poi seadas al miele. Nel bicchiere Cannonau.',
        'Pane carasau, Culurgiones, Porceddu vom Spiess und Pecorino, danach Seadas mit Honig. Im Glas Cannonau.',
        'Pane carasau, culurgiones, porceddu à la broche et pecorino, puis seadas au miel. Dans le verre, Cannonau.',
        'Pane carasau, culurgiones, spit-roasted porceddu and pecorino, then seadas with honey. In the glass, Cannonau.'],
      sito: 'https://www.cuoredellasardegna.it',
    },
  ],
  inverno: [
    {
      citta: ['Bolzano', 'Bozen', 'Bolzano', 'Bolzano'], regione: 'trentino-alto-adige', dove: [11.35, 46.5, 'r'], fine: '01-06',
      quando: ['fino al 6 gennaio', 'bis 6. Januar', "jusqu'au 6 janvier", 'until 6 January'],
      titolo: ['Il Mercatino di Natale in piazza Walther', 'Der Christkindlmarkt auf dem Waltherplatz', 'Le marché de Noël de la place Walther', 'The Christmas market in Piazza Walther'],
      cosa: [
        "Casette di legno, decori artigianali e cori dell'Avvento riempiono piazza Walther fino all'Epifania. Dopo la passeggiata tra le luci vale la salita in funivia sul Renon o una gita a Merano per il mercatino lungo il Passirio.",
        'Holzhäuschen, Kunsthandwerk und Adventschöre füllen den Waltherplatz bis zum Dreikönigstag. Nach dem Bummel zwischen den Lichtern lohnt sich die Seilbahn auf den Ritten oder ein Ausflug nach Meran zum Markt an der Passer.',
        "Chalets en bois, décorations artisanales et chœurs de l'Avent remplissent la place Walther jusqu'à l'Épiphanie. Après la balade entre les lumières, montez en téléphérique au Renon ou allez à Merano pour le marché le long du Passirio.",
        'Wooden huts, handmade decorations and Advent choirs fill Piazza Walther until Epiphany. After strolling among the lights, take the cable car up to Renon or visit Merano for the market along the Passirio.'],
      tavola: [
        "Canederli in brodo, speck dell'Alto Adige, strudel di mele e Zelten, con un vin brulé speziato.",
        'Knödelsuppe, Südtiroler Speck, Apfelstrudel und Zelten, dazu ein würziger Glühwein.',
        'Canederli en bouillon, speck du Haut-Adige, strudel aux pommes et Zelten, avec un vin chaud épicé.',
        'Dumplings in broth, South Tyrolean speck, apple strudel and Zelten, with spiced mulled wine.'],
      sito: 'https://www.mercatinodinatalebz.it',
    },
    {
      citta: ['Napoli', 'Neapel', 'Naples', 'Naples'], regione: 'campania', dove: [14.25, 40.85, 'l'], fine: '01-06',
      quando: ['fino al 6 gennaio', 'bis 6. Januar', "jusqu'au 6 janvier", 'until 6 January'],
      titolo: ['San Gregorio Armeno, la via dei presepi', 'San Gregorio Armeno, die Strasse der Krippen', 'San Gregorio Armeno, la rue des crèches', 'San Gregorio Armeno, the street of nativity scenes'],
      cosa: [
        "Nel cuore del centro storico, la stradina degli artigiani del presepe dà il meglio tra dicembre e l'Epifania: statuine della Natività accanto alle caricature dei personaggi dell'anno. A pochi passi il Duomo, Spaccanapoli e la Cappella Sansevero con il Cristo velato.",
        'Mitten in der Altstadt erlebt die Gasse der Krippenbauer zwischen Dezember und dem Dreikönigstag ihre schönste Zeit: Krippenfiguren stehen neben Karikaturen der Persönlichkeiten des Jahres. Ganz nah sind der Dom, Spaccanapoli und die Cappella Sansevero mit dem verhüllten Christus.',
        "Au cœur du centre historique, la ruelle des artisans de la crèche vit son plus beau moment entre décembre et l'Épiphanie : santons de la Nativité et caricatures des personnalités de l'année. À quelques pas, le Duomo, Spaccanapoli et la chapelle Sansevero avec le Christ voilé.",
        'In the heart of the old town, the lane of the nativity craftsmen is at its best between December and Epiphany: crib figures stand next to caricatures of the people of the year. The Duomo, Spaccanapoli and the Sansevero Chapel with the Veiled Christ are steps away.'],
      tavola: [
        'Struffoli, roccocò e mostaccioli, sfogliatella calda e caffè al banco. A tavola la pizza e il ragù della domenica.',
        'Struffoli, Roccocò und Mostaccioli, warme Sfogliatella und Kaffee an der Bar. Zum Essen Pizza und Sonntagsragù.',
        'Struffoli, roccocò et mostaccioli, sfogliatella chaude et café au comptoir. À table, la pizza et le ragù du dimanche.',
        'Struffoli, roccocò and mostaccioli, warm sfogliatella and coffee at the bar. At the table, pizza and Sunday ragù.'],
    },
    {
      citta: 'Rimini', regione: 'emilia-romagna', dove: [12.57, 44.06, 'r'], fine: '01-27',
      quando: ['23–27 gennaio', '23.–27. Januar', '23–27 janvier', '23–27 January'],
      titolo: ['SIGEP, a Rimini la capitale mondiale del gelato', 'SIGEP: Rimini, Welthauptstadt der Gelati', 'SIGEP, Rimini capitale mondiale du gelato', 'SIGEP, Rimini is the world capital of gelato'],
      cosa: [
        "La Fiera di Rimini ospita SIGEP World, il grande salone internazionale di gelato, pasticceria, cioccolato, panificazione e caffè. Fuori dai padiglioni, la Rimini d'inverno regala il borgo San Giuliano e il Tempio Malatestiano senza le folle estive.",
        'In der Messe Rimini findet SIGEP World statt, der grosse internationale Salon für Gelato, Patisserie, Schokolade, Backwaren und Kaffee. Ausserhalb der Hallen zeigt sich Rimini im Winter ruhig: Borgo San Giuliano und der Tempio Malatestiano ohne Sommertrubel.',
        "Le parc des expositions de Rimini accueille SIGEP World, le grand salon international du gelato, de la pâtisserie, du chocolat, de la boulangerie et du café. Hors des pavillons, Rimini en hiver offre le Borgo San Giuliano et le Tempio Malatestiano sans la foule de l'été.",
        'Rimini hosts SIGEP World, the great international fair of gelato, pastry, chocolate, baking and coffee. Outside the halls, winter Rimini offers Borgo San Giuliano and the Tempio Malatestiano without the summer crowds.'],
      tavola: [
        "Piadina calda con squacquerone e rucola, cappelletti in brodo e, nonostante il freddo, un cono d'autore.",
        'Warme Piadina mit Squacquerone und Rucola, Cappelletti in Brühe und trotz der Kälte ein gutes Gelato.',
        "Piadina chaude au squacquerone et à la roquette, cappelletti en bouillon et, malgré le froid, un gelato d'auteur.",
        'Warm piadina with squacquerone and rocket, cappelletti in broth and, despite the cold, a fine gelato.'],
      sito: 'https://www.sigep.it',
    },
    {
      citta: ['Aosta', 'Aosta', 'Aoste', 'Aosta'], regione: 'valle-daosta', dove: [7.32, 45.74, 'r'], fine: '01-31',
      quando: ['30–31 gennaio', '30.–31. Januar', '30–31 janvier', '30–31 January'],
      titolo: ["Fiera di Sant'Orso, mille anni di artigianato", "Fiera di Sant'Orso, tausend Jahre Handwerk", "Foire de Saint-Ours, mille ans d'artisanat", "Fiera di Sant'Orso, a thousand years of craft"],
      cosa: [
        "Le vie del centro di Aosta si riempiono di artigiani che espongono sculture in legno, ferro battuto, pietra ollare e i tradizionali sabot. È l'occasione per unire la fiera a una giornata sulle piste di Pila o a un bagno alle terme di Pré-Saint-Didier.",
        'Die Gassen von Aosta füllen sich mit Handwerkern, die Holzskulpturen, Schmiedeeisen, Speckstein und die traditionellen Sabots zeigen. Dazu passt ein Skitag in Pila oder ein Bad in den Thermen von Pré-Saint-Didier.',
        "Les rues du centre d'Aoste se remplissent d'artisans qui exposent sculptures en bois, fer forgé, pierre ollaire et sabots traditionnels. L'occasion d'ajouter une journée sur les pistes de Pila ou un bain aux thermes de Pré-Saint-Didier.",
        'The streets of Aosta fill with craftspeople showing wood carvings, wrought iron, soapstone and traditional clogs. Combine the fair with a day on the slopes at Pila or a soak in the baths at Pré-Saint-Didier.'],
      tavola: [
        "Fonduta di Fontina, polenta concia e zuppa alla valpellinentze. Tra le bancarelle un bicchiere di Génépy.",
        'Fontina-Fondue, Polenta concia und Suppe alla valpellinentze. Zwischen den Ständen ein Glas Génépy.',
        'Fondue à la Fontina, polenta concia et soupe à la valpellinentze. Entre les stands, un verre de Génépy.',
        'Fontina fondue, polenta concia and valpellinentze soup. Between the stalls, a glass of Génépy.'],
      sito: 'https://www.fieradisantorso.it',
    },
    {
      citta: ['Catania', 'Catania', 'Catane', 'Catania'], regione: 'sicilia', dove: [15.09, 37.5, 'l'], fine: '02-05',
      quando: ['3–5 febbraio', '3.–5. Februar', '3–5 février', '3–5 February'],
      titolo: ["La Festa di Sant'Agata, il grande rito di Catania", "Die Festa di Sant'Agata, Catanias grosses Ritual", "La fête de Sant'Agata, le grand rite de Catane", "The feast of Sant'Agata, Catania's great ritual"],
      cosa: [
        "Catania si ferma per la sua patrona: il fercolo d'argento attraversa la città tra i devoti in sacco bianco, la Messa dell'Aurora e le imponenti candelore. Intorno, la Catania barocca di piazza Duomo e l'Etna innevata a fare da quinta.",
        'Catania steht für seine Schutzpatronin still: Der silberne Schrein zieht durch die Stadt, begleitet von Gläubigen in weissen Gewändern, der Messe im Morgengrauen und den mächtigen Candelore. Dahinter die barocke Piazza Duomo und der verschneite Ätna.',
        "Catane s'arrête pour sa patronne : le char d'argent traverse la ville entre les fidèles en tunique blanche, la Messe de l'Aurore et les imposantes candelore. En toile de fond, la Catane baroque de la Piazza Duomo et l'Etna enneigé.",
        'Catania stops for its patron saint: the silver carriage crosses the city among devotees in white tunics, the Dawn Mass and the towering candelore. The backdrop is baroque Piazza Duomo and snow-capped Etna.'],
      tavola: [
        "Le minne di Sant'Agata, dolcetti di ricotta e glassa, le olivette di pasta reale e gli arancini fumanti.",
        "Minne di Sant'Agata, kleine Süssigkeiten mit Ricotta und Glasur, Olivette aus Marzipan und heisse Arancini.",
        "Les minne di Sant'Agata, petits gâteaux à la ricotta et au glaçage, les olivette en pâte d'amande et des arancini fumants.",
        "Minne di Sant'Agata, small iced ricotta cakes, marzipan olivette and steaming arancini."],
    },
    {
      citta: 'Viareggio', regione: 'toscana', dove: [10.25, 43.87, 'l'], fine: '02-20',
      quando: ['dal 30 gennaio al 20 febbraio', '30. Januar bis 20. Februar', 'du 30 janvier au 20 février', '30 January to 20 February'],
      titolo: ['Il Carnevale di Viareggio e i suoi giganti di cartapesta', 'Der Karneval von Viareggio und seine Riesen aus Pappmaché', 'Le Carnaval de Viareggio et ses géants de papier mâché', 'The Viareggio Carnival and its papier-mâché giants'],
      cosa: [
        "I carri allegorici alti fino a venti metri sfilano sui Viali a mare in sei corsi mascherati, tra satira politica e strutture in movimento. Tra una sfilata e l'altra, la Versilia in stile liberty e una passeggiata sul molo con le Apuane sullo sfondo.",
        'Bis zu zwanzig Meter hohe Wagen ziehen in sechs Umzügen über die Uferpromenade, mit politischer Satire und beweglichen Figuren. Dazwischen lohnen sich die Jugendstilbauten der Versilia und ein Spaziergang auf der Mole mit den Apuanischen Alpen im Hintergrund.',
        "Des chars allégoriques hauts de vingt mètres défilent sur le front de mer en six corsi, entre satire politique et structures animées. Entre deux défilés, la Versilia Art nouveau et une promenade sur le môle avec les Alpes apuanes en toile de fond.",
        'Floats up to twenty metres tall parade along the seafront in six corsi, with political satire and moving figures. Between parades, enjoy the Art Nouveau buildings of Versilia and a walk on the pier with the Apuan Alps behind.'],
      tavola: [
        'Cecina e schiacciata da mangiare in piazza, cacciucco alla viareggina, cenci e frittelle di riso.',
        'Cecina und Schiacciata auf die Hand, Cacciucco alla viareggina, Cenci und Reisküchlein.',
        'Cecina et schiacciata à manger sur la place, cacciucco alla viareggina, cenci et beignets de riz.',
        'Cecina and schiacciata to eat in the square, cacciucco alla viareggina, cenci and rice fritters.'],
      sito: 'https://viareggio.ilcarnevale.com',
    },
  ],
}

const IDX: Record<Lang, number> = { it: 0, de: 1, fr: 2, en: 3 }
const tr = (v: string | T, lang: Lang) => (typeof v === 'string' ? v : v[IDX[lang]])
export const regioneNome = (r: string, lang: Lang) => tr(REGIONI[r] || r, lang)

// Da longitudine e latitudine alla posizione sulla cartina (riquadro 140 30 730 860 di italia-regioni.svg)
export const RIQUADRO = [140, 30, 730, 860] as const
const merc = (l: number) => Math.log(Math.tan(Math.PI / 4 + (l * Math.PI) / 360))
const percento = (n: number) => Math.round(n * 100) / 100

export function guidaTurismo(lang: Lang): Record<Stagione, Meta[]> {
  return Object.fromEntries(Object.entries(GUIDA).map(([k, mete]) => [k, mete.map((m): Meta => ({
    citta: tr(m.citta, lang), regione: m.regione, regioneNome: regioneNome(m.regione, lang),
    x: percento(((161 + (m.dove[0] - 6.8) * 58.7 - RIQUADRO[0]) / RIQUADRO[2]) * 100),
    y: percento(((46 + (908 * (merc(47.092) - merc(m.dove[1]))) / (merc(47.092) - merc(35.493)) - RIQUADRO[1]) / RIQUADRO[3]) * 100),
    lato: m.dove[2], quando: tr(m.quando, lang), fine: m.fine,
    titolo: tr(m.titolo, lang), cosa: tr(m.cosa, lang), tavola: tr(m.tavola, lang), sito: m.sito,
  }))])) as Record<Stagione, Meta[]>
}

export const TESTI_TURISMO: Record<Lang, {
  primoPiano: string; luoghi: string; dove: string; altre: string; stagioni: Record<Stagione, string>
  tavola: string; sito: string; prima: string; dopo: string; cartina: string; scegli: string
}> = {
  it: { primoPiano: 'In primo piano', luoghi: 'Luoghi da scoprire', dove: 'Dove andare in Italia', altre: 'Altre notizie', stagioni: { primavera: 'Primavera', estate: 'Estate', autunno: 'Autunno', inverno: 'Inverno' }, tavola: 'A tavola', sito: 'Vai al sito', prima: 'Precedente', dopo: 'Successiva', cartina: "Cartina dell'Italia", scegli: 'Stagione' },
  de: { primoPiano: 'Im Fokus', luoghi: 'Orte zum Entdecken', dove: 'Wohin in Italien', altre: 'Weitere Nachrichten', stagioni: { primavera: 'Frühling', estate: 'Sommer', autunno: 'Herbst', inverno: 'Winter' }, tavola: 'Auf dem Teller', sito: 'Zur Website', prima: 'Zurück', dopo: 'Weiter', cartina: 'Karte von Italien', scegli: 'Jahreszeit' },
  fr: { primoPiano: 'À la une', luoghi: 'Lieux à découvrir', dove: 'Où aller en Italie', altre: 'Autres nouvelles', stagioni: { primavera: 'Printemps', estate: 'Été', autunno: 'Automne', inverno: 'Hiver' }, tavola: 'À table', sito: 'Voir le site', prima: 'Précédente', dopo: 'Suivante', cartina: "Carte de l'Italie", scegli: 'Saison' },
  en: { primoPiano: 'Top stories', luoghi: 'Places to discover', dove: 'Where to go in Italy', altre: 'More news', stagioni: { primavera: 'Spring', estate: 'Summer', autunno: 'Autumn', inverno: 'Winter' }, tavola: 'At the table', sito: 'Visit website', prima: 'Previous', dopo: 'Next', cartina: 'Map of Italy', scegli: 'Season' },
}

// «Luoghi da scoprire»: articoli dell'archivio che valgono tutto l'anno (slug italiano; nelle altre lingue la loro traduzione)
export const LUOGHI: { slug: string; nome: string | T; regione: string }[] = [
  { slug: 'le-affascinanti-cinque-terre-e-i-suoi-borghi-liguri-tutti-da-scoprire', nome: 'Cinque Terre', regione: 'liguria' },
  { slug: 'le-sette-meraviglie-della-val-di-fiemme-in-trentino-alto-adige', nome: 'Val di Fiemme', regione: 'trentino-alto-adige' },
  { slug: 'rodi-garganico-un-borgo-marino-in-puglia', nome: 'Rodi Garganico', regione: 'puglia' },
  { slug: 'padova-i-capolavori-di-giotto-e-gli-affreschi-della-cappella-degli-scrovegni-patrimonio-mondiale-unesco', nome: ['Padova', 'Padua', 'Padoue', 'Padua'], regione: 'veneto' },
  { slug: 'carnia-un-concentrato-di-natura-e-le-10-cose-da-non-perdere', nome: 'Carnia', regione: 'friuli-venezia-giulia' },
]
export const nomeLuogo = (l: (typeof LUOGHI)[number], lang: Lang) => tr(l.nome, lang)
