# Dimensione della foto in cima all'articolo (hero)

Ogni articolo può avere la foto di apertura in cinque misure. La scelta è
**per-articolo** e viene letta al build.

## Le misure

| Valore       | Resa                                                        |
|--------------|-------------------------------------------------------------|
| `piena`      | a tutta pagina (full-bleed), da bordo a bordo — **default** |
| `alta`       | a tutta larghezza, alta fino a ~760px                       |
| `media`      | a tutta larghezza, alta fino a ~560px                       |
| `bassa`      | a tutta larghezza, alta fino a ~380px                       |
| `contenuta`  | dentro la colonna del contenuto (max ~1180px), come su www  |

Se un articolo non è elencato vale `piena`.

## Come si imposta oggi (subito, senza gestionale)

File: [`content/foto-layout.json`](../content/foto-layout.json). Una mappa
`slug → misura`:

```json
{
  "sound-of-wine-2026-...-salotto-milanese": "contenuta",
  "un-altro-articolo-slug": "alta"
}
```

Aggiungi/cambia la riga con lo slug dell'articolo (uno per lingua: gli slug
delle traduzioni sono diversi) e ricostruisci. Per riportarlo a tutta pagina
togli la riga.

Il valore viene caricato in `lib/content.ts` (`fotoLayout()` →
`foto_size: fl[a.slug] || 'piena'`) e applicato in
[`app/news/[slug]/page.tsx`](../app/news/[slug]/page.tsx) con classi
Tailwind **letterali** (`max-h-[760px]`, `max-h-[560px]`, …) così restano nel
CSS di build.

## Toggle nel gestionale (my.tuttoitalia.ch) — passo successivo

Obiettivo: la redazione sceglie la misura da un menù a tendina sull'articolo,
senza toccare file. Piano di collegamento (attraversa il repo `tuttoitalia-platform`
e la pipeline di export):

1. **DB**: aggiungere una colonna `foto_size text default 'piena'` alla tabella
   sorgente degli articoli web (dove il gestionale già li gestisce). La DDL la
   lancia Cirano.
2. **Gestionale**: nella scheda articolo, un `select` con le cinque misure che
   salva `foto_size`.
3. **Pipeline export**: `normalize_content.py` copia `foto_size` dentro
   `content/articoli.json` (oggi non lo esporta).
4. **Sito**: in `lib/content.ts`, leggere prima `a.foto_size` dall'articolo e
   usare `foto-layout.json` solo come override manuale/fallback:
   `foto_size: fl[a.slug] || a.foto_size || 'piena'`.

Finché 1–3 non ci sono, `foto-layout.json` resta la via ufficiale e continua a
funzionare come override anche dopo (ha la precedenza).
