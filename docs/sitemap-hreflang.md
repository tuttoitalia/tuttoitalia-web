# sitemap-hreflang.xml — le traduzioni di www dichiarate lato server

`public/sitemap-hreflang.xml` finisce, con il deploy del sottosito eventi, su
**https://eventi.tuttoitalia.ch/sitemap-hreflang.xml**. Non riguarda gli eventi:
elenca le **2.100 pagine di www.tuttoitalia.ch** con le annotazioni `hreflang`
delle quattro lingue.

## Perché sta qui e non su www

Sul sito principale (ancora Webflow) i tag `hreflang` li scrive uno script nel
Footer: esistono solo nel DOM renderizzato. Google il JavaScript lo esegue, ma
in differita e senza garanzie, e in Search Console ~519 articoli tradotti
risultavano "Scansionata, non indicizzata" — il sospetto è che le versioni
de/fr/en non venissero lette come traduzioni di una pagina italiana ma come
pagine autonome in concorrenza fra loro.

Dichiarare gli `hreflang` nella sitemap risolve il problema alla radice: è HTML
che il crawler non deve renderizzare. Solo che la sitemap con le annotazioni
pesa ~1,9 MB e il campo "Custom sitemap.xml" di Webflow è una textarea: la
paste è impraticabile. Quindi:

| file | dove va | contenuto |
|---|---|---|
| `sitemap-senza-tag.xml` (~395 KB) | Webflow → Site Settings → SEO → Custom sitemap | stessi URL, **senza** hreflang |
| `sitemap-hreflang.xml` (~1,9 MB) | qui, deploy su eventi.tuttoitalia.ch | stessi URL **con** hreflang |

Elencare URL di `www` da un altro host è legittimo: la proprietà Search Console
è di dominio (`sc-domain:tuttoitalia.ch`) e copre tutti i sottodomini, quindi la
cross-submission è autorizzata. Va però **inviata a mano una volta** in Search
Console → Sitemap, come `https://eventi.tuttoitalia.ch/sitemap-hreflang.xml`.

## Come si rigenera

Il file non si aggiorna da solo (per costruirlo serve il token Webflow, che in
CI non c'è). Dopo una tornata di pubblicazioni:

```
cd "D:\Upload articoli"
python sitemap_build.py
copy sitemap-hreflang.xml "D:\Claude Code\tuttoitalia-web\public\sitemap-hreflang.xml"
```

poi commit + push: il deploy notturno lo porta online. I gruppi di lingua li
ricava dai campi di riferimento delle collection (Italian/German/French/English
Version), quindi non c'è niente da compilare a mano; lo script stampa quanti
articoli sono rimasti senza lingua o con doppioni.

Quando www esce da Webflow questo file sparisce: la sitemap del nuovo sito avrà
gli hreflang dentro, dove devono stare.
