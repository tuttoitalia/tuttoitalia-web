# media.tuttoitalia.ch — hosting media su Hostpoint

Sostituisce il CDN Webflow (`cdn.prod.website-files.com`). Alla disdetta di Webflow le
immagini degli articoli si romperebbero: qui le riospitiamo sui 500 GB di Hostpoint.

## Cosa fa
- `receiver.php` — riceve upload via HTTP POST con token, salva il file e ritorna l'URL pubblico.
- `.htaccess` — cache immutable un anno per i media + niente listing directory.

Nessun FTPS da serverless (Hostpoint lo blocca): il gestionale e lo script di rehost
caricano via HTTP con token, come le gallerie di conisvizzera.

## Deploy (Cirano, una volta)
1. **Pannello Hostpoint → Domini/Sottodomini**: crea `media.tuttoitalia.ch` puntandolo a una
   cartella nuova, es. `/home/rofipade/www/media` (account `rofipade`, server sl163).
2. **FTPS** (stesse credenziali in `.ftp`): carica in quella cartella `receiver.php` e `.htaccess`.
3. **Token**: apri `receiver.php` e sostituisci `CAMBIA-QUESTO-TOKEN-…` con una stringa lunga
   casuale (min 32 caratteri), oppure toglila e usa `SetEnv MEDIA_TOKEN …` nell'.htaccess.
   Comunica lo stesso token a Claude (lo mette nei secret di Vercel/nello script di rehost).
4. **Test** (da terminale):
   ```bash
   curl -s -X POST https://media.tuttoitalia.ch/receiver.php \
     -H "Authorization: Bearer IL_TUO_TOKEN" -H "X-Media-Path: test/ping.webp" \
     --data-binary @una-immagine.webp
   ```
   Deve rispondere `{"ok":true,"url":"https://media.tuttoitalia.ch/test/ping.webp",…}`.

## Dopo il deploy
- Claude lancia `scripts/rehost-media.mjs` (dry-run prima): scarica dal CDN Webflow le ~18k
  immagini referenziate, le converte in WebP, le carica qui e riscrive gli URL nel DB.
- Il gestionale (`/api/admin/sito/upload`) verrà puntato qui per i **nuovi** upload, così tutti
  i media futuri nascono già su Hostpoint.

## Sicurezza
- Token confrontato a tempo costante; path validato (niente `..`, solo estensioni media).
- Scrittura atomica (tmp + rename). Limite 30 MB/file.
