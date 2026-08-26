# Campagne di affiliazione per tuttoitalia.ch

Pacchetto pronto per mettere in pagina i due programmi Tradedoubler già approvati:
**Radisson Hotels** (id 344535) e **Mondial TV Suisse** (id 357479). Account editore
Tuttoitalia: **a=3420362**.

Le campagne riempiono le posizioni banner quando non c'è un cliente pagante. Non tolgono
inventario alla vendita diretta: l'ad-server dà sempre la precedenza a chi paga.

## Cosa c'è dentro

| Cartella | Contenuto |
|---|---|
| `creativita/` | 15 banner italiani, 3 campagne per 5 formati. Disegnati da noi. |
| `creativita-ufficiali/` | Il materiale originale degli inserzionisti, scaricato da Tradedoubler: Radisson in tedesco, Mondial TV in francese. Non modificato. |
| `creativita-italiane/` | Gli stessi 12 file, con i testi tradotti in italiano e tutto il resto invariato. |
| `testi.md` | Tutti i testi in italiano, tedesco, francese e inglese, più i blocchi nativi e le righe per la newsletter. |
| `genera-creativita.mjs` | Rigenera i banner italiani dopo una modifica ai testi. |
| `traduci-creativita.mjs` | Rigenera le versioni italiane delle creatività degli inserzionisti. |
| `redazionali/` | Articoli redazionali pronti per la pubblicazione. |

### Perché i banner italiani ce li siamo fatti noi

Nessuno dei due programmi fornisce materiale in italiano. Radisson manda solo creatività
in tedesco con foto di montagna e scritte `IHR RESORT-URLAUB`, Mondial TV solo creatività
in francese con il palinsesto francese in evidenza. Su un sito letto da italofoni sono
inutilizzabili.

Quelle in `creativita/` usano la palette del sito (rosso `#c30d0d`, nero `#131313`),
sono solo tipografiche e non contengono loghi né fotografie degli inserzionisti. Così
non dipendiamo da licenze su materiale altrui e restano nostre anche se il programma
cambia le sue grafiche.

Le creatività ufficiali restano comunque utili: quelle tedesche di Radisson si possono
usare così come sono sulle pagine `/de`, quelle francesi di Mondial TV sulle pagine `/fr`.

### Le versioni italiane delle creatività degli inserzionisti

In `creativita-italiane/` ci sono tutti e 12 i file originali con i soli testi tradotti:
impaginazione, colori, fotografie, proporzioni e posizione di ogni elemento sono
rimasti dove erano. Il metodo è coprire l'area della frase originale con il colore di
fondo campionato dall'immagine, e riscrivere la stessa frase in italiano nello stesso
punto, corpo e colore. Si rigenerano con `node campagne-affiliate/traduci-creativita.mjs`.

Quattro cose da sapere prima di usarle:

**I font non sono identici.** Radisson e Mondial TV usano caratteri proprietari che non
abbiamo. Al loro posto c'è Arial, che è la sostituta più vicina come impronta ma non
combacia lettera per lettera. A dimensione di banner la differenza si nota poco, a schermo
intero si vede.

**Qualche frase è più corta dell'originale.** L'italiano è più lungo del tedesco: dove non
entrava nello spazio disponibile ho ridotto il corpo di qualche punto oppure accorciato la
frase, invece di spostare o allargare il blocco. Esempi: il titolo Radisson è diventato
"Vacanza al resort", e sul bollo sconto piccolo (780×170) c'è "Sconto" invece di
"Di sconto", perché nel cerchio non ci stava.

**Un banner ha una toppa visibile da vicino.** In `mondial-tv_IT_600x200_f.png` dietro al
testo passano le linee curve chiare dello sfondo, e coprendole se ne perde un tratto.
Guardando il banner a dimensione reale non si nota, ingrandendolo sì.

**Le schermate dell'app restano in francese.** Nei mockup di telefono e tablet di Mondial TV
si leggono "Chaînes", "Guide télévisé", "Se Déconnecter". Non le ho toccate: sono
screenshot dell'app vera, che è in francese. Riscriverle significherebbe mostrare
un'interfaccia che l'utente non troverà mai.

**Prima di pubblicarle, chiedi il via libera.** Modificare la creatività di un inserzionista
di solito richiede il suo consenso, anche quando la traduzione è fedele. Per Radisson il
contatto è paula.ripoll@tradedoubler.com, per Mondial TV si passa dall'inMail nel pannello
Tradedoubler. Nel frattempo i banner in `creativita/`, che sono roba nostra, si possono
pubblicare senza chiedere niente a nessuno.

## Come metterle online

Il sito pubblico prende i banner da `my.tuttoitalia.ch`, quindi non si tocca codice:
si creano le campagne dal pannello e compaiono da sole, sia sul sito attuale sia sul
nuovo sito statico quando andrà in produzione.

1. Vai su **my.tuttoitalia.ch → Campagne → Nuova campagna**.
2. Crea tre campagne separate, una per riga della tabella qui sotto. Cliente: Tradedoubler.
   Prezzo degli item: `0` (non stiamo vendendo niente, stiamo riempendo).
3. Per ogni campagna aggiungi un servizio **Banner Web** per ogni posizione da coprire.
4. Su ogni banner: scegli la **posizione**, carica l'**immagine** dalla tabella,
   incolla il **link al clic**, imposta le **date**, e spunta **Banner di riempimento**.
5. Metti la campagna su **confermato**. Da quel momento è online.

La spunta "Banner di riempimento" è la parte importante: senza quella il banner di
affiliazione finisce in rotazione alla pari con la campagna di un cliente che ha pagato
quella posizione, e gli dimezza le impressioni.

### Campagna 1: Radisson, resort d'inverno

Date: **da oggi al 6 settembre 2026**. Dopo quella data smette da sola, la finestra di
prenotazione si chiude.

| Posizione | File |
|---|---|
| `home_leaderboard` (1400×160) | `radisson-resort__leaderboard-1400x160.png` |
| `home_top` (1000×220) | `radisson-resort__top-1000x220.png` |
| `home_skyscraper` (230×740) | `radisson-resort__skyscraper-230x740.png` |

Link al clic:
```
https://clk.tradedoubler.com/click?a(3420362)p(344535)ttid(13)url(https://www.radissonhotels.com/de-de/hotel-deals/resort-urlaube)
```

### Campagna 2: Radisson, offerte del giorno

Date: **dal 7 settembre al 31 dicembre 2026**. Prende il posto della campagna resort.

| Posizione | File |
|---|---|
| `home_middle` (quadrato) | `radisson-offerte__quadrato-800x800.png` |
| `rubrica_square_front` (quadrato) | `radisson-offerte__quadrato-800x800.png` |
| `home_leaderboard` (1400×160) | `radisson-offerte__leaderboard-1400x160.png` |

Link al clic:
```
https://clk.tradedoubler.com/click?a(3420362)p(344535)ttid(13)url(https://www.radissonhotels.com/de-de/hotel-deals/angebote-des-tages)
```

### Campagna 3: Mondial TV

Date: **da oggi al 31 dicembre 2026**. Nessuna scadenza promozionale.

| Posizione | File |
|---|---|
| `articolo_leaderboard` (1400×160) | `mondial-tv__leaderboard-1400x160.png` |
| `articolo_bottom_news` (450×800) | `mondial-tv__verticale-450x800.png` |
| `home_manifesto` (quadrato) | `mondial-tv__quadrato-800x800.png` |
| `home_bottom` (quadrato) | `mondial-tv__quadrato-800x800.png` |
| `rubrica_square_middle` (quadrato) | `mondial-tv__quadrato-800x800.png` |

Link al clic:
```
https://clk.tradedoubler.com/click?p=357479&a=3420362
```

## Due cose da sistemare con gli inserzionisti

Non sono bloccanti, ma finché restano così i click convertono meno di quanto potrebbero.

**Le pagine di destinazione sono in tedesco.** I link di Radisson portano a
`radissonhotels.com/de-de/...`, perché è l'indirizzo che Tradedoubler fornisce con la
campagna e l'unico verificato. Un lettore italiano atterra su una pagina in tedesco.
Il contatto è **paula.ripoll@tradedoubler.com**, che ha seguito la campagna: vale la pena
chiedere gli indirizzi `it-it` corrispondenti e le creatività italiane, se esistono.
Quando arrivano basta sostituire l'indirizzo dentro `url(...)` nei link.

**Mondial TV è un sito francese.** Il servizio include RAI Italia e copre 26 paesi, ma
sito, checkout e assistenza sono in francese. Per questo il banner italiano non promette
"la TV italiana" ma parla di duecento canali internazionali, e il blocco nativo dice
apertamente che il sito è in francese. Meglio dirlo prima che riceverne le lamentele dopo.
Si può chiedere all'inserzionista via inMail dal pannello Tradedoubler se ha una versione
italiana in arrivo.

## Rigenerare i banner

Se cambi un testo in `genera-creativita.mjs`:

```bash
node campagne-affiliate/genera-creativita.mjs
```

Le misure seguono l'inventario delle posizioni vendibili in
`src/lib/banner-inventory.ts` della piattaforma. Se lì si aggiungono posizioni nuove,
va aggiunto il formato corrispondente in `FORMATI`.

## Trasparenza

Ogni banner porta l'occhiello `OFFERTA PARTNER` dentro la creatività, oltre
all'etichetta `Pubblicità` che il sito mette già sopra o sotto ogni spazio. I link
nei blocchi di testo dentro gli articoli vanno marcati `rel="sponsored nofollow"` e
accompagnati dalla dicitura in `testi.md`.
