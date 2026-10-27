# tuttoitalia-web: istruzioni per le sessioni

## Pubblicazione online (www.tuttoitalia.ch)

- Il sito si pubblica con la GitHub Action `rebuild-nuovo-sito.yml` (workflow_dispatch su master; token da `git credential fill`). Push su master da solo NON pubblica.
- Ogni ricostruzione costruisce l'ultimo master nel momento in cui parte. GitHub ne esegue una alla volta (mai interrotta) e tiene in coda solo l'ultima richiesta: quelle in attesa piu' vecchie risultano "cancelled", ma il loro codice e' compreso in quella che resta. Non e' una perdita di modifiche: all'utente si scrive "e' compresa nella ricostruzione in coda", mai "e' stata annullata".
- Una sola ricostruzione per serie di modifiche: le Actions costano (budget 10 $/mese dal 10.10.2026). Se ce n'e' gia' una in coda, non avviarne un'altra.
- Prima di dire all'utente che una modifica e' fatta: verificarla sul sito live (curl o browser), non solo su GitHub. Se l'ultima ricostruzione riuscita e' su un commit piu' vecchio di origin/master, la modifica non e' ancora online.

## Link: mai next/link

- Importare sempre `Link from '@/components/Link'`, MAI da `next/link`. Il Link di serie fa il prefetch di ogni link visibile: sulla home ~290 richieste in pochi secondi e Hostpoint rispondeva 429 Too Many Requests ai visitatori (27.10.2026). Controllo: `grep -rn "next/link" app components lib` deve trovare solo components/Link.tsx.

## Varie

- Nella stessa cartella lavorano piu' sessioni: committare solo i propri file (`git commit -- <file>`), mai `git add -A`.
