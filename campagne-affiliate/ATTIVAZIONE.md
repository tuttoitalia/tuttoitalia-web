# Attivazione campagne Tradedoubler

Stato verificato nel pannello Tradedoubler il **2 settembre 2026**, incrociato con la
*Publisher start up guide* (15 pagine, `G:\Meine Ablage\Tradedoubler\tradedoubler-publisher-start-up-guide.pdf`).

Account editore: **Tuttoitalia, sito 3420362**.

---

## Dove siamo davvero

### Programmi accettati: 6

| Programma | ID | Commissione | Cookie | Cancellazioni |
|---|---|---|---|---|
| Radisson Hotels | 344535 | 100 CHF fissi / 4% | 30 gg | 34% |
| Mondial TV Suisse | 357479 | 20% | 45 gg | 0% |
| **Hostpoint** | 90917 | **20-25 CHF a vendita** | **90 gg** | 35% |
| NordVPN CH | 317492 | 40% | | 0% |
| Barceló Hotels & Resorts CH | 282886 | 6% | | 0% |
| Saily CH | 375206 | 10% | | 0% |

### Rifiutati: 2

**B&B Hotels CH** e **Direct Ferries CH** hanno detto no. Vanno tolti dal piano: le
creatività e i testi che li riguardano non servono più. Se interessano davvero, l'unica
via è scrivere all'inserzionista tramite il pannello e chiedere il motivo del rifiuto.

### Ancora senza risposta: 8

Grandi Navi Veloci, Getyourguide, eDreams, Swiss Airlines, Lufthansa, Disneyland Paris,
Lebara, Yallo, Sport Thieme. Non compaiono né tra gli accettati né tra i rifiutati.

### Impostazioni di pagamento: a posto

Tipo azienda, residenza fiscale CH, numero registrazione 112327968, metodo Bank Transfer
by Tradedoubler, IBAN e SWIFT compilati. È il passaggio di pagina 12 della guida, quello
senza cui Tradedoubler accumula ma non paga, ed è già fatto.

**Una cosa da controllare:** l'intestatario del conto è indicato come *Cirano Tondi*,
mentre l'organizzazione registrata è *Tuttoitalia GmbH*. Se il conto è intestato alla
società, la banca può rifiutare il bonifico per discordanza fra beneficiario e
intestatario. Vale la pena allinearlo prima del primo pagamento, non dopo.

### Siti: uno verificato, uno no

- **Tuttoitalia** (3420362): verificato, spunta verde.
- **Coni Svizzera** (3476593): non ancora verificato, pallino rosso.

Finché conisvizzera.ch non passa la verifica non può candidarsi a nessun programma. E
quando passerà avrà un identificativo suo: i link di Tuttoitalia (`a=3420362`) non
tracciano per quel sito, servono link con `a=3476593`.

---

## Gli step, in ordine

### 1. Entro il 6 settembre: la campagna Radisson resort

Mancano **quattro giorni** alla chiusura della finestra di prenotazione. Dopo, il codice
`RESORTW4` smette di funzionare e l'articolo va ritirato o riscritto.

- Pubblicare la bozza *"La settimana bianca conviene prenotarla adesso, non a dicembre"*
  da my.tuttoitalia.ch/admin/sito.
- Caricare le tre creatività italiane Radisson sulle posizioni `home_leaderboard`,
  `home_top`, `home_skyscraper`, con la spunta **Banner di riempimento**.
- Data fine campagna: 6 settembre 2026. Si spegne da sola.

Se non si fa entro venerdì, saltare direttamente al punto 2 e usare la campagna
"offerte del giorno", che dura fino al 31 dicembre.

### 2. Hostpoint: è il programma che vale di più

20-25 CHF a vendita con **cookie di 90 giorni** è la resa migliore del lotto, e il
pubblico ce l'abbiamo già: chi legge le pagine su come aprire un'attività in Svizzera,
i bandi, le imprese. In più tuttoitalia.ch è ospitato su Hostpoint, quindi se ne può
parlare per esperienza diretta invece che per sentito dire.

Materiale disponibile nel pannello: 282 banner, 12 link testuali, 1 HTML personalizzato,
deeplinking autorizzato. Attenzione alla **keyword policy: Restricted**, cioè non si può
fare pubblicità a pagamento sulle parole chiave del marchio.

Da fare:
- Un pezzo su hosting e dominio per chi apre un'attività in Svizzera, con Hostpoint come
  esempio concreto e la nota che è il nostro fornitore.
- Creatività italiana nei cinque formati dell'inventario.
- Link tracciato: `https://clk.tradedoubler.com/click?p=90917&a=3420362`

Questo programma va agganciato anche al progetto **Siti PMI Svizzera**: chi compra un sito
in abbonamento ha bisogno di hosting, ed è la stessa audience.

### 3. Le quattro creatività che mancano

Hostpoint, NordVPN, Barceló e Saily sono accettati ma non hanno banner italiani. Vanno
generati con `node campagne-affiliate/genera-creativita.mjs` dopo aver aggiunto i testi.
Per NordVPN (40%) e Saily (eSIM per chi viaggia) il taglio è "prima di partire per
l'Italia"; Barceló entra nei pezzi su viaggi e hotel accanto a Radisson.

### 4. Coni Svizzera come secondo sito

Sbloccare la verifica di conisvizzera.ch apre un inventario separato: Sport Thieme, per
dire, ha molto più senso lì che su Tuttoitalia. Una volta verificato, le candidature
vanno rifatte per quel sito e i link riscritti con `a=3476593`.

### 5. Quando arrivano i primi click

- **Statistiche** (pagine 10-11 della guida): filtro per sito, programma, creatività e
  periodo. Da guardare una volta a settimana, non ogni giorno.
- **Reclami** (pagina 14): se una transazione non viene tracciata e abbiamo la prova nei
  nostri log, si apre un claim da Dati finanziari → Reclami → Crea reclamo. Con tassi di
  cancellazione del 34-35% su Radisson e Hostpoint, capiterà.

---

## Cosa non serve, contrariamente a quanto sembra

La guida dedica quattro pagine alle dashboard personalizzate. Sono utili quando si
gestiscono decine di programmi con volumi veri. Con sei programmi e zero transazioni
sono tempo perso: la dashboard predefinita basta e avanza finché non ci sono numeri da
guardare.
