# tuttoitalia-web: istruzioni per le sessioni

## Pubblicazione online (www.tuttoitalia.ch)

- Il sito si pubblica con la GitHub Action `rebuild-nuovo-sito.yml` (workflow_dispatch su master; token da `git credential fill`). Push su master da solo NON pubblica.
- Ogni ricostruzione costruisce l'ultimo master nel momento in cui parte. GitHub ne esegue una alla volta (mai interrotta) e tiene in coda solo l'ultima richiesta: quelle in attesa piu' vecchie risultano "cancelled", ma il loro codice e' compreso in quella che resta. Non e' una perdita di modifiche: all'utente si scrive "e' compresa nella ricostruzione in coda", mai "e' stata annullata".
- Una sola ricostruzione per serie di modifiche: dal 30.11.2026 il repository e' pubblico e le Actions sono gratis, ma ogni ricostruzione carica Hostpoint e Supabase. Se ce n'e' gia' una in coda, non avviarne un'altra.
- Prima di dire all'utente che una modifica e' fatta: verificarla sul sito live (curl o browser), non solo su GitHub. Se l'ultima ricostruzione riuscita e' su un commit piu' vecchio di origin/master, la modifica non e' ancora online.

## Link: mai next/link

- Importare sempre `Link from '@/components/Link'`, MAI da `next/link`. Il Link di serie fa il prefetch di ogni link visibile: sulla home ~290 richieste in pochi secondi e Hostpoint rispondeva 429 Too Many Requests ai visitatori (27.10.2026). Controllo: `grep -rn "next/link" app components lib` deve trovare solo components/Link.tsx.

## Varie

- Nella stessa cartella lavorano piu' sessioni: committare solo i propri file (`git commit -- <file>`), mai `git add -A`.

## Costi: niente attivita' a pagamento (regola di Cirano, 30.11.2026)

Cirano paga solo l'abbonamento Claude Max (100 $ al mese). Ogni funzione o automatismo nuovo deve restare a costo zero.

- **API di Claude:** si usa solo il credito API mensile compreso nel piano Max (100 $). In Console c'e' un limite di spesa di 80 $ al mese e la ricarica automatica e' spenta: al limite l'API si ferma, non addebita. Prima di aggiungere chiamate all'API stima quanto costano al mese e dillo a Cirano. Usa Haiku 5.5 dove basta. Mai chiamate in cicli frequenti senza un tetto.
- **GitHub Actions:** i 2000 minuti gratuiti al mese valgono per tutti i repository privati insieme. Nei repository privati solo esecuzioni rare. Gli automatismi frequenti vanno nei repository pubblici (tuttoitalia-web, tuttoitalia-app), nel cron del gestionale o sulla VM Oracle gratuita.
- **Servizi esterni:** nessun servizio, piano o componente aggiuntivo a pagamento senza chiedere prima a Cirano.
- **Nel browser quando si puo':** elaborazioni come la conversione delle foto (/convertitore) girano nel browser, senza server ne' database.
- **Segreti:** mai chiavi, token o password scritti nei file del repository (tuttoitalia-web e tuttoitalia-app sono pubblici: la cronologia resta). Solo variabili d'ambiente Vercel di tipo Secret o secret di GitHub.
