'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

// Guida stagionale al turismo in Italia per la rubrica Turismo: in alto la
// cartina dell'Italia con le regioni della stagione evidenziate, sotto un
// elenco tabellare e sintetico (una riga per meta) che si apre a tendina al
// clic con dove andare, cosa vedere e mangiare e la fiera o l'evento.
type Stagione = 'primavera' | 'estate' | 'autunno' | 'inverno'
type Consiglio = {
  citta: string; regione: string; titolo: string; cosa: string; mangiare: string
  evento?: { nome: string; luogo?: string; periodo?: string; url?: string }
}

const STAGIONI: { k: Stagione; label: string; mesi: string; emoji: string }[] = [
  { k: 'primavera', label: 'Primavera', mesi: 'mar–mag', emoji: '' },
  { k: 'estate', label: 'Estate', mesi: 'giu–ago', emoji: '' },
  { k: 'autunno', label: 'Autunno', mesi: 'set–nov', emoji: '' },
  { k: 'inverno', label: 'Inverno', mesi: 'dic–feb', emoji: '' },
]

function stagioneCorrente(): Stagione {
  const m = new Date().getMonth() // 0-11
  if (m <= 1 || m === 11) return 'inverno'
  if (m <= 4) return 'primavera'
  if (m <= 7) return 'estate'
  return 'autunno'
}

// DATI: sostituiti con la curatela stagionale reale (vedi CONSIGLI).
const CONSIGLI: Record<Stagione, Consiglio[]> = {
  "primavera": [
    {
      "citta": "Verona",
      "regione": "veneto",
      "titolo": "Vinitaly e i rossi della Valpolicella",
      "cosa": "Dal 12 al 15 aprile 2026 Veronafiere ospita Vinitaly, la più grande vetrina del vino italiano. Chi non è operatore trova comunque la città in fermento con Vinitaly and the City, banchi d'assaggio e degustazioni tra piazza Bra e l'Arena. Vale una passeggiata sul lungadige e la salita a Castel San Pietro per il panorama sui tetti.",
      "mangiare": "I rossi della Valpolicella, dall'Amarone al più agile Valpolicella Classico. Tra i colli il Soave bianco. A tavola risotto all'Amarone e pastissada de caval, con gli asparagi bianchi di Cimadolmo che entrano in stagione proprio in questi mesi.",
      "evento": {
        "nome": "Vinitaly",
        "luogo": "Veronafiere, Verona",
        "periodo": "metà aprile (12-15 aprile 2026)",
        "url": "https://www.vinitaly.com"
      }
    },
    {
      "citta": "Milano",
      "regione": "lombardia",
      "titolo": "Milano capitale del design",
      "cosa": "Dal 21 al 26 aprile 2026 Milano diventa capitale del design con il Salone del Mobile a Rho e il Fuorisalone che invade Brera, Tortona e il quartiere 5Vie con installazioni spesso a ingresso libero. La fiera apre anche al pubblico nel weekend conclusivo, sabato e domenica.",
      "mangiare": "La primavera milanese è l'aperitivo lungo i Navigli e il risotto giallo allo zafferano con l'ossobuco. Nelle pasticcerie resistono le colombe pasquali, mentre nei mercati compaiono i primi asparagi e gli agretti.",
      "evento": {
        "nome": "Salone del Mobile e Fuorisalone",
        "luogo": "Fiera Milano Rho e città, Milano",
        "periodo": "fine aprile (21-26 aprile 2026)",
        "url": "https://www.salonemilano.it"
      }
    },
    {
      "citta": "Gubbio",
      "regione": "umbria",
      "titolo": "La Corsa dei Ceri di Gubbio",
      "cosa": "Il 15 maggio Gubbio corre la Festa dei Ceri: tre macchine di legno alte oltre quattro metri, con le statue di Sant'Ubaldo, San Giorgio e Sant'Antonio, portate a spalla di corsa fino alla basilica sul Monte Ingino. È un borgo medievale rimasto intatto, con la funivia a cesta per salire al monte e Perugia a poca distanza.",
      "mangiare": "Tavola umbra di primavera: crescia cotta sul panaro, strangozzi al tartufo nero, fave e pecorino, la torta di Pasqua al formaggio. Da bere un Sagrantino di Montefalco o un più fresco Grechetto.",
      "evento": {
        "nome": "Festa dei Ceri (Corsa dei Ceri)",
        "luogo": "Gubbio",
        "periodo": "15 maggio (ogni anno)"
      }
    },
    {
      "citta": "Bari",
      "regione": "puglia",
      "titolo": "Bari e la festa di San Nicola",
      "cosa": "Dal 7 al 9 maggio Bari celebra San Nicola. Il 7 il corteo storico con oltre seicento figuranti rievoca l'arrivo delle reliquie dalla Mira, l'8 all'alba la statua del santo parte per la processione a mare tra i pescherecci. In Bari Vecchia le donne fanno le orecchiette in strada, mentre la basilica romanica domina la città e Polignano a Mare è una gita di mezza giornata.",
      "mangiare": "Focaccia barese con pomodorini e olive, orecchiette con le cime di rapa, burrata di Andria e taralli. Nei banchi di primavera arrivano fave fresche, cicorie e lampascioni. Da bere un Primitivo o il bianco Verdeca.",
      "evento": {
        "nome": "Festa di San Nicola",
        "luogo": "Bari",
        "periodo": "7-9 maggio (ogni anno)"
      }
    },
    {
      "citta": "Noto",
      "regione": "sicilia",
      "titolo": "L'Infiorata barocca di Noto",
      "cosa": "Dal 15 al 19 maggio 2026 via Nicolaci si copre di un tappeto di petali per l'Infiorata di Noto, tra i palazzi barocchi patrimonio Unesco. L'allestimento è il 15, le visite dal 16 al 19 con biglietto da cinque euro. Intorno la riserva di Vendicari con i fenicotteri e il borgo di pescatori di Marzamemi per l'aperitivo al tramonto.",
      "mangiare": "Primavera del sud: maccu di fave, carciofi e le prime fragoline di Cassibile. Dolce d'obbligo il cannolo. Al mattino la granita alla mandorla con la brioche col tuppo. Da bere un Nero d'Avola o il Moscato di Noto.",
      "evento": {
        "nome": "Infiorata di Noto",
        "luogo": "Via Nicolaci, Noto",
        "periodo": "metà maggio (15-19 maggio 2026)"
      }
    },
    {
      "citta": "Cagliari",
      "regione": "sardegna",
      "titolo": "Sant'Efisio, la grande processione di Cagliari",
      "cosa": "Dal 1 al 4 maggio Cagliari onora Sant'Efisio con una delle processioni più lunghe d'Europa: costumi tradizionali da tutta l'isola, cavalieri, tracas e il cocchio del santo che parte il primo maggio verso Nora e rientra il 4. Dall'alto il quartiere Castello. Sotto, la spiaggia del Poetto già pronta per le prime giornate di sole.",
      "mangiare": "Primavera sarda: fave e finocchietto, il carciofo spinoso, l'agnello e i culurgiones ripieni. Tra i dolci le seadas al miele e i canditi di sa pompia. Da bere un Vermentino di Gallura o un Cannonau.",
      "evento": {
        "nome": "Festa di Sant'Efisio",
        "luogo": "Cagliari",
        "periodo": "1-4 maggio (ogni anno)"
      }
    }
  ],
  "estate": [
    {
      "citta": "Verona",
      "regione": "veneto",
      "titolo": "Opera sotto le stelle all'Arena di Verona",
      "cosa": "L'anfiteatro romano si trasforma nel più grande teatro lirico all'aperto del mondo, con Aida di Zeffirelli, Turandot per i suoi cent'anni, Nabucco e una nuova Traviata al calare del sole. Di giorno una gita sul lago di Garda o tra le colline della Valpolicella completa il quadro.",
      "mangiare": "Risotto all'isolana e bigoli, le pesche di Verona di fine estate, un calice di Soave o Lugana ben freschi e, per chi ama il rosso, il Valpolicella.",
      "evento": {
        "nome": "Arena di Verona Opera Festival 2026 (103ª edizione)",
        "luogo": "Arena di Verona",
        "periodo": "12 giugno – 12 settembre",
        "url": "https://www.arena.it"
      }
    },
    {
      "citta": "Perugia",
      "regione": "umbria",
      "titolo": "Umbria Jazz, quando Perugia diventa un palco",
      "cosa": "Il centro medievale si riempie di musica dal mattino a notte fonda, con oltre metà dei concerti gratuiti nelle piazze e i grandi nomi all'Arena Santa Giuliana. Poco distante, un bagno al lago Trasimeno o una salita ad Assisi.",
      "mangiare": "Torta al testo con i salumi di Norcia, strangozzi conditi con lo scorzone (il tartufo nero estivo) e un bicchiere di Sagrantino di Montefalco o di Grechetto.",
      "evento": {
        "nome": "Umbria Jazz 2026",
        "luogo": "Perugia, centro storico e Arena Santa Giuliana",
        "periodo": "3 – 12 luglio",
        "url": "https://www.umbriajazz.it"
      }
    },
    {
      "citta": "Siena",
      "regione": "toscana",
      "titolo": "Il Palio di Siena, due corse in una sola estate",
      "cosa": "Piazza del Campo diventa pista per la corsa dei fantini delle contrade: il 2 luglio per la Madonna di Provenzano e il 16 agosto per l'Assunta, tra prove, cortei storici e rullo di tamburi. Intorno, la Val d'Orcia e le torri di San Gimignano.",
      "mangiare": "Panzanella e pici all'aglione nelle sere calde, pecorino di Pienza e cantucci, da accompagnare con una Vernaccia di San Gimignano fresca o un Chianti.",
      "evento": {
        "nome": "Palio di Siena (Provenzano e Assunta)",
        "luogo": "Piazza del Campo, Siena",
        "periodo": "2 luglio e 16 agosto"
      }
    },
    {
      "citta": "Melpignano (Lecce)",
      "regione": "puglia",
      "titolo": "La Notte della Taranta, il Salento che balla",
      "cosa": "Il festival itinerante attraversa le piazze del Salento con la pizzica fino al Concertone finale di Melpignano, davanti all'ex convento degli Agostiniani. Di giorno il mare di Otranto e Gallipoli e il barocco di Lecce.",
      "mangiare": "Frisa con pomodoro e olio, orecchiette, il rustico e il pasticciotto leccese, con un rosato salentino o un Primitivo di Manduria.",
      "evento": {
        "nome": "La Notte della Taranta 2026",
        "luogo": "Piazze del Salento; Concertone a Melpignano",
        "periodo": "dal 30 luglio, Concertone il 22 agosto",
        "url": "https://www.lanottedellataranta.it"
      }
    },
    {
      "citta": "Ravello (Salerno)",
      "regione": "campania",
      "titolo": "Ravello Festival, concerti a picco sul mare",
      "cosa": "Sul Belvedere di Villa Rufolo, sospeso sulla Costiera Amalfitana, si alternano grandi orchestre e solisti internazionali tra musica sinfonica, barocco e jazz. A due passi Amalfi, Positano e i sentieri a strapiombo sul golfo.",
      "mangiare": "Scialatielli ai frutti di mare, mozzarella di bufala, la colatura di alici di Cetara e, per chiudere, la delizia al limone con lo sfusato amalfitano e un sorso di limoncello.",
      "evento": {
        "nome": "Ravello Festival 2026 (74ª edizione)",
        "luogo": "Belvedere di Villa Rufolo, Ravello",
        "periodo": "4 luglio – 5 settembre",
        "url": "https://www.fondazioneravello.com"
      }
    },
    {
      "citta": "Berchidda (Sassari)",
      "regione": "sardegna",
      "titolo": "Time in Jazz, la Gallura in note",
      "cosa": "Il festival di Paolo Fresu porta il jazz nelle piazze, nelle chiese e nei boschi tra Berchidda e i borghi del nord Sardegna, con concerti all'alba e in campagna. Il mare della Costa Smeralda e dell'arcipelago di La Maddalena è a portata di mano.",
      "mangiare": "Culurgiones, porceddu e seadas, la bottarga e un calice di Vermentino di Gallura, per finire con un bicchierino di mirto.",
      "evento": {
        "nome": "Time in Jazz 2026 (39ª edizione)",
        "luogo": "Berchidda e nord Sardegna",
        "periodo": "8 – 16 agosto",
        "url": "https://timeinjazz.it"
      }
    }
  ],
  "autunno": [
    {
      "citta": "Alba",
      "regione": "piemonte",
      "titolo": "Il tartufo bianco d'Alba e le Langhe della vendemmia",
      "cosa": "Le Langhe in autunno sono al culmine: filari ormai spogli, nebbia del mattino e il centro di Alba invaso dal profumo del tartufo. Vale una gita tra Barolo, La Morra e Grinzane Cavour, con le cantine aperte dopo la vendemmia.",
      "mangiare": "Tajarin al tartufo bianco, carne cruda battuta al coltello e bagna caoda; nel bicchiere Barolo e Barbaresco, oltre a un Nebbiolo giovane.",
      "evento": {
        "nome": "Fiera Internazionale del Tartufo Bianco d'Alba",
        "luogo": "Alba (Cuneo)",
        "periodo": "da metà ottobre a inizio dicembre, nei fine settimana",
        "url": "https://www.fieradeltartufo.org"
      }
    },
    {
      "citta": "Merano",
      "regione": "trentino-alto-adige",
      "titolo": "Merano tra vino nuovo e Törggelen",
      "cosa": "Passeggiate lungo il Passirio con i vigneti accesi dai colori d'autunno, terme e la tradizione del Törggelen nei masi, dove si sale tra i filari ad assaggiare il vino nuovo. Al Kurhaus il festival raduna le etichette migliori d'Italia.",
      "mangiare": "Castagne arrosto (keschtn), speck, canederli e Schlutzkrapfen, accompagnati dal vino nuovo e dal Sußer, il mosto ancora dolce.",
      "evento": {
        "nome": "Merano WineFestival",
        "luogo": "Merano (Bolzano)",
        "periodo": "inizio novembre (edizione 2026 dal 6 al 10)",
        "url": "https://meranowinefestival.com"
      }
    },
    {
      "citta": "Perugia",
      "regione": "umbria",
      "titolo": "Eurochocolate e l'Umbria dell'olio nuovo",
      "cosa": "Il centro storico di Perugia si riempie di stand e sculture di cioccolato durante Eurochocolate. Tutt'intorno l'Umbria dei frantoi in piena molitura: tra Trevi, Spello e il lago Trasimeno è la stagione dell'olio appena franto.",
      "mangiare": "Cioccolato di Perugia, bruschetta con olio extravergine nuovo, strangozzi al tartufo nero e torta al testo; da bere un Sagrantino di Montefalco.",
      "evento": {
        "nome": "Eurochocolate",
        "luogo": "Perugia",
        "periodo": "novembre (edizione 2026 dal 13 al 22, anticipata rispetto al tradizionale ottobre)",
        "url": "https://www.eurochocolate.com"
      }
    },
    {
      "citta": "San Vito Lo Capo",
      "regione": "sicilia",
      "titolo": "Cous Cous Fest sulla costa di Trapani",
      "cosa": "Sulla costa trapanese l'estate è ancora piena: mare tiepido, spiaggia bianca e il paese trasformato in cucina a cielo aperto per il campionato mondiale del cous cous. A due passi la riserva dello Zingaro e le saline di Trapani.",
      "mangiare": "Cous cous di pesce alla trapanese, busiate al pesto alla trapanese e sarde a beccafico; per chiudere cassata e cannoli, con un bianco siciliano o un passito.",
      "evento": {
        "nome": "Cous Cous Fest",
        "luogo": "San Vito Lo Capo (Trapani)",
        "periodo": "seconda metà di settembre (edizione 2026 dal 18 al 27)",
        "url": "https://couscousfest.it"
      }
    },
    {
      "citta": "Nuoro",
      "regione": "sardegna",
      "titolo": "Autunno in Barbagia, le cortes apertas",
      "cosa": "Ogni fine settimana un paese diverso dell'entroterra nuorese apre i cortili delle case, le cortes, con laboratori artigiani, telai, pane e formaggi. Da Mamoiada delle maschere a Oliena e Orgosolo, è la Sardegna più autentica lontano dal mare.",
      "mangiare": "Pane carasau, culurgiones, porceddu allo spiedo e pecorino sardo, con le seadas al miele per finire; nel bicchiere Cannonau e Vernaccia.",
      "evento": {
        "nome": "Autunno in Barbagia",
        "luogo": "paesi della Barbagia (provincia di Nuoro)",
        "periodo": "da settembre a dicembre, un paese diverso ogni fine settimana",
        "url": "https://www.sardegnaturismo.it/it/eventi/autunno-barbagia-2026"
      }
    },
    {
      "citta": "Montella",
      "regione": "campania",
      "titolo": "Le castagne IGP di Montella in Irpinia",
      "cosa": "L'Irpinia dei boschi di castagno sopra Avellino, tra i borghi dei Monti Picentini e le cantine del Taurasi in piena vendemmia tardiva. Montella celebra la sua castagna IGP con caldarroste, mercatini e cucina di montagna.",
      "mangiare": "Caldarroste e castagne del prete, zuppe di castagne e funghi porcini, caciocavallo dei pascoli; da bere Taurasi, Fiano di Avellino e Greco di Tufo.",
      "evento": {
        "nome": "Sagra della Castagna di Montella IGP",
        "luogo": "Montella (Avellino)",
        "periodo": "fine ottobre e inizio novembre"
      }
    }
  ],
  "inverno": [
    {
      "citta": "Aosta",
      "regione": "valle-daosta",
      "titolo": "Fiera di Sant'Orso, mille anni di artigianato ad Aosta",
      "cosa": "L'ultimo weekend di gennaio le vie del centro di Aosta si riempiono di oltre mille artigiani che espongono sculture in legno, ferro battuto, pietra ollare e i tradizionali sabot. È la scusa giusta per unire la fiera a una giornata sulle piste di Pila o a un bagno alle terme di Pré-Saint-Didier con l'Alta Valle innevata davanti.",
      "mangiare": "Fonduta di Fontina DOP, polenta concia e zuppa alla valpellinentze, con un bicchiere di Génépy per scaldarsi tra le bancarelle. Ottimi anche il lardo di Arnad e la Motzetta.",
      "evento": {
        "nome": "Fiera di Sant'Orso",
        "luogo": "Aosta",
        "periodo": "30–31 gennaio",
        "url": "https://www.regione.vda.it/artigianato/Fiera_di_Sant_Orso_2026/default_i.aspx"
      }
    },
    {
      "citta": "Bolzano",
      "regione": "trentino-alto-adige",
      "titolo": "Il Mercatino di Natale di Bolzano in piazza Walther",
      "cosa": "Il più antico mercatino di Natale d'Italia riempie piazza Walther di casette di legno dalla fine di novembre fino all'Epifania, tra decori artigianali e cori dell'Avvento. Dopo la passeggiata tra le luci vale la salita in funivia sul Renon o una gita a Merano per il mercatino lungo il Passirio.",
      "mangiare": "Canederli in brodo, strudel di mele, Zelten e pan di zenzero, il tutto con un vin brulé speziato. Da provare lo speck dell'Alto Adige IGP tagliato al coltello.",
      "evento": {
        "nome": "Mercatino di Natale di Bolzano",
        "luogo": "Bolzano",
        "periodo": "fine novembre – 6 gennaio",
        "url": "https://www.mercatinodinatalebz.it"
      }
    },
    {
      "citta": "Rimini",
      "regione": "emilia-romagna",
      "titolo": "SIGEP, a Rimini la capitale mondiale del gelato",
      "cosa": "A metà gennaio la Fiera di Rimini ospita SIGEP World, il grande salone internazionale di gelato, pasticceria, cioccolato, panificazione e caffè, con maestri gelatieri e campionati da tutto il mondo. Fuori dai padiglioni, la Rimini d'inverno regala il borgo San Giuliano e il Tempio Malatestiano senza le folle estive.",
      "mangiare": "Piadina romagnola calda con squacquerone e rucola, cappelletti in brodo e, nonostante il freddo, un cono d'autore. Sul lungomare resta aperta la cucina di pesce dell'Adriatico.",
      "evento": {
        "nome": "SIGEP World",
        "luogo": "Rimini",
        "periodo": "16–20 gennaio",
        "url": "https://www.sigep.it"
      }
    },
    {
      "citta": "Viareggio",
      "regione": "toscana",
      "titolo": "Il Carnevale di Viareggio e i suoi giganti di cartapesta",
      "cosa": "Per tutto febbraio i carri allegorici alti fino a venti metri sfilano sui Viali a mare in sei corsi mascherati, tra satira politica e strutture in movimento. Tra una sfilata e l'altra, la Versilia in stile liberty e una passeggiata sul pontile con le Apuane sullo sfondo.",
      "mangiare": "Cecina (torta di ceci) e schiacciata da mangiare in piazza, cacciucco alla viareggina e i dolci di Carnevale come cenci e frittelle di riso.",
      "evento": {
        "nome": "Carnevale di Viareggio",
        "luogo": "Viareggio",
        "periodo": "1–21 febbraio",
        "url": "https://viareggio.ilcarnevale.com"
      }
    },
    {
      "citta": "Napoli",
      "regione": "campania",
      "titolo": "San Gregorio Armeno, la via dei presepi a Napoli",
      "cosa": "Nel cuore del centro storico, la stradina degli artigiani del presepe tocca il suo massimo tra dicembre e l'Epifania: statuine della Natività accanto ai pastori-caricatura dei personaggi dell'anno. A pochi passi il Duomo, Spaccanapoli e la Cappella Sansevero con il Cristo velato.",
      "mangiare": "Struffoli, roccocò e mostaccioli delle feste, la sfogliatella calda e il caffè al banco. A tavola la pizza verace e il ragù napoletano della domenica.",
      "evento": {
        "nome": "San Gregorio Armeno, la via dei presepi",
        "luogo": "Napoli",
        "periodo": "dicembre – 6 gennaio"
      }
    },
    {
      "citta": "Catania",
      "regione": "sicilia",
      "titolo": "La Festa di Sant'Agata, il grande rito di Catania",
      "cosa": "Il 3, 4 e 5 febbraio Catania si ferma per la sua patrona: il fercolo d'argento attraversa la città tra i devoti in sacco bianco, la Messa dell'Aurora e le imponenti candelore. Intorno, la Catania barocca di piazza Duomo e l'Etna innevata a fare da quinta.",
      "mangiare": "Le minne di Sant'Agata (dolcetti di ricotta e glassa) e le olivette di pasta reale, oltre ad arancini fumanti e a una granita che a Catania si prende anche d'inverno.",
      "evento": {
        "nome": "Festa di Sant'Agata",
        "luogo": "Catania",
        "periodo": "3–5 febbraio"
      }
    }
  ]
}

export default function TurismoGuida() {
  const [stagione, setStagione] = useState<Stagione>('autunno')
  const [aperto, setAperto] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const mappaRef = useRef<HTMLDivElement>(null)
  const [svgPronta, setSvgPronta] = useState(false)

  useEffect(() => { setStagione(stagioneCorrente()) }, [])

  const consigli = CONSIGLI[stagione] || []
  const regioniStagione = useMemo(() => consigli.map(c => c.regione), [consigli])
  // Regione da accendere sulla cartina: quella sotto il mouse, se c'è,
  // altrimenti quella della voce aperta a tendina.
  const regioneEvidenziata =
    hover != null ? consigli[hover]?.regione
    : aperto != null ? consigli[aperto]?.regione
    : undefined

  // cambiando stagione si richiude tutto
  useEffect(() => { setAperto(null); setHover(null) }, [stagione])

  // carica la cartina una volta
  useEffect(() => {
    let alive = true
    fetch('/italia-regioni.svg')
      .then(r => r.text())
      .then(txt => {
        if (!alive || !mappaRef.current) return
        mappaRef.current.innerHTML = txt
        const svg = mappaRef.current.querySelector('svg')
        if (svg) { svg.removeAttribute('height'); svg.removeAttribute('width'); svg.style.width = '100%'; svg.style.height = 'auto' }
        setSvgPronta(true)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  // evidenzia le regioni della stagione + quella in evidenza (hover o aperta)
  useEffect(() => {
    const c = mappaRef.current
    if (!c || !svgPronta) return
    c.querySelectorAll<SVGPathElement>('[data-region]').forEach(el => {
      const r = el.getAttribute('data-region') || ''
      el.style.transition = 'fill .25s ease'
      el.style.cursor = regioniStagione.includes(r) ? 'pointer' : 'default'
      if (r === regioneEvidenziata) el.style.fill = 'rgb(var(--primary))'
      else if (regioniStagione.includes(r)) el.style.fill = 'rgb(var(--primary) / 0.28)'
      else el.style.fill = 'rgb(var(--line))'
    })
  }, [svgPronta, regioneEvidenziata, regioniStagione])

  // click su una regione evidenziata → apre la voce corrispondente
  useEffect(() => {
    const c = mappaRef.current
    if (!c || !svgPronta) return
    const onClick = (e: Event) => {
      const t = e.target as SVGPathElement
      const r = t?.getAttribute?.('data-region')
      if (!r) return
      const i = consigli.findIndex(x => x.regione === r)
      if (i < 0) return
      setAperto(i)
      // la riga aperta può stare sotto la piega (la cartina è in alto): portala
      // in vista, così sul telefono si vede subito il consiglio che si è aperto.
      c.ownerDocument.getElementById(`turismo-row-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    c.addEventListener('click', onClick)
    return () => c.removeEventListener('click', onClick)
  }, [svgPronta, consigli])

  if (consigli.length === 0) return null

  return (
    <div className="container-tt py-8 border-b border-line">
      <div className="bordered-title !border-t-0 !pt-0 !mb-5">
        <h2 className="bt-heading">Dove andare in Italia, stagione per stagione</h2>
      </div>

      {/* selettore stagione */}
      <div className="flex flex-wrap gap-2 mb-6">
        {STAGIONI.map(s => {
          const on = s.k === stagione
          return (
            <button key={s.k} type="button" onClick={() => { setStagione(s.k); setAperto(null); setHover(null) }}
              className={`font-cooper font-semibold text-[14px] px-4 py-2 rounded-full border transition-colors ${
                on ? 'bg-primary border-primary text-white' : 'border-line text-corpo hover:border-primary hover:text-primary'
              }`}>
              {s.label} <span className={on ? 'text-white/70' : 'text-meta'}>· {s.mesi}</span>
            </button>
          )
        })}
      </div>

      {/* cartina dell'Italia in alto, regioni della stagione evidenziate */}
      <div className="mb-7">
        <div ref={mappaRef} className="w-full max-w-[320px] sm:max-w-[380px] mx-auto"
          aria-label="Cartina dell'Italia con le regioni consigliate per la stagione" role="img" />
        <p className="text-center meta-text mt-3">Tocca una regione, o una voce qui sotto, per aprire il consiglio</p>
      </div>

      {/* elenco tabellare: una riga per meta, la descrizione si apre a tendina al clic */}
      <div className="border-t border-line">
        {consigli.map((c, i) => {
          const on = i === aperto
          return (
            <div key={i} id={`turismo-row-${i}`} className="border-b border-line scroll-mt-[calc(var(--hdr-h,64px)+12px)]">
              <h3 className="m-0 font-sans">
                <button type="button"
                  aria-expanded={on} aria-controls={`turismo-desc-${i}`}
                  onClick={() => setAperto(prev => (prev === i ? null : i))}
                  onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                  className={`group w-full text-left flex items-center gap-3 py-4 transition-colors ${on ? 'text-primary' : ''}`}>
                  <span className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
                    <span className="flex items-baseline gap-2 sm:w-[210px] sm:shrink-0 min-w-0">
                      <span className="uppercase-cat !no-underline text-primary shrink-0">{c.citta}</span>
                      <span className="meta-text capitalize truncate">{c.regione.replace(/-/g, ' ')}</span>
                    </span>
                    <span className={`font-cooper font-semibold text-[15px] sm:text-[16px] leading-6 sm:truncate transition-colors ${on ? 'text-primary' : 'text-ink group-hover:text-primary'}`}>{c.titolo}</span>
                  </span>
                  {c.evento?.nome && (
                    <span className="hidden md:block meta-text truncate max-w-[190px] text-right">{c.evento.nome}</span>
                  )}
                  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden
                    className={`shrink-0 transition-transform duration-200 ${on ? 'rotate-180 text-primary' : 'text-meta'}`}>
                    <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </h3>
              {on && (
                <div id={`turismo-desc-${i}`} className="pb-5">
                  <p className="font-sans text-[15px] leading-[24px] text-corpo">{c.cosa}</p>
                  <p className="font-sans text-[15px] leading-[24px] text-corpo mt-2">
                    <span className="font-semibold text-ink">A tavola: </span>{c.mangiare}
                  </p>
                  {c.evento && (
                    <div className="mt-3 text-[13px] text-meta">
                      <span className="font-cooper font-semibold text-ink">{c.evento.nome}</span>
                      {c.evento.luogo ? ` · ${c.evento.luogo}` : ''}{c.evento.periodo ? ` · ${c.evento.periodo}` : ''}
                      {c.evento.url ? (
                        <> · <a href={c.evento.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">sito</a></>
                      ) : null}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
