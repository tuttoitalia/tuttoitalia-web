# Pubblicità sul sito: banner interni + reti esterne

Il sito ha un unico "spazio pubblicitario" riusabile: il componente **`BannerSlot`**
(`components/BannerSlot.tsx`). Per ogni slot chiede all'ad-server del gestionale
(`https://my.tuttoitalia.ch/api/pubblico/banner?action=getBanners&position=<slot>`)
e mostra ciò che riceve. Se non c'è nulla, mostra un creativo **segnaposto**
(`lib/banner-placeholder.ts`) e infine l'house-banner "La tua pubblicità qui".

## Cosa può restituire l'ad-server (array di oggetti)

1. **Banner interno** — caricato dal cliente col suo login riservato nel gestionale:
   ```json
   { "id": "abc", "tipo": "immagine", "imageUrl": "https://…/creativo.webp",
     "clickUrl": "https://sito-inserzionista", "cliente": "Nome" }
   ```
   Impression e click sono contati dai nostri beacon (`?action=impression|click&id=`).

2. **Rete esterna** (Google Ads/AdSense, TradeDoubler, Google Ad Manager, affiliati):
   ```json
   { "id": "xyz", "tipo": "codice",
     "codice": "<ins class=\"adsbygoogle\" style=\"display:block\" data-ad-client=\"ca-pub-XXX\" data-ad-slot=\"1234567890\" data-ad-format=\"auto\" data-full-width-responsive=\"true\"></ins>" }
   ```
   Lo snippet HTML/JS viene reso ed **eseguito** da `components/AdCode.tsx`
   (gli `<script>` interni vengono ricreati, e per AdSense parte in automatico il push).
   L'impression/click li conta la rete stessa. Qui va lo snippet di TradeDoubler,
   il tag GAM (`googletag`), un iframe affiliato, ecc.

## Google AdSense — attivazione

1. Ottieni l'ID publisher (`ca-pub-XXXXXXXXXXXXXXXX`).
2. Impostalo come variabile d'ambiente al build: `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXX`.
   Solo così `app/layout.tsx` carica il loader globale `adsbygoogle.js`. Senza ID
   non viene caricato nulla (nessuna dipendenza esterna).
3. Per i singoli blocchi: servi come `tipo:"codice"` il relativo `<ins class="adsbygoogle" …>`
   dal gestionale sullo slot desiderato. In alternativa, con AdSense "Auto ads",
   basta il loader globale.

## Slot del sito → posizione nella timeline (my.tuttoitalia.ch)

I banner sul sito arrivano dalla **timeline campagne** del gestionale: ogni slot
mappa una `position` dell'ad-server (`components/BannerSlot.tsx` → `POSIZIONE_GESTIONALE`,
`components/BackgroundBanner.tsx` → `POSIZIONE`). Se una posizione non ha campagne
attive per quella data, lo spazio mostra un creativo segnaposto.

| slot sito | position timeline |
|---|---|
| top-leaderboard | home_leaderboard |
| home-sidebar | home_skyscraper |
| home-mid-1 | home_middle |
| home-mid-2 | home_manifesto |
| home-bottom | home_bottom |
| home-bg-1 | home_background |
| home-bg-2 | home_background_2 |
| rubrica-top / rubrica-mid | rubrica_square_front / rubrica_square_middle |
| articolo-banner | articolo_leaderboard |
| articolo-sidebar | articolo_bottom_news |
| articolo-bg | articolo_background |
| articolo-top / articolo-inline-N / chiedi-bottom | (fallback al nome slot: da mappare lato ad-server se servono in timeline) |

**Da fare lato gestionale:** aggiungere all'ad-server/timeline le posizioni
`home_background`, `home_background_2`, `articolo_background` (formato wallpaper,
immagine larga 16:9) e, se si vogliono in timeline, `articolo-top` / `articolo-inline` /
`chiedi-bottom`.

## Da fare lato gestionale (repo tuttoitalia-platform)

L'ad-server deve poter salvare/servire banner con `tipo:"codice"` (un campo testo
per lo snippet della rete) oltre a quelli immagine. Il sito è già pronto a renderli.
