#!/usr/bin/env bash
# Ricostruisce e pubblica tuttoitalia.de (edizione per gli italiani in Germania) dagli
# stessi articoli appena sincronizzati per www (content/articoli.json). Lo chiamano
# rebuild-nuovo-sito.yml e pubblica-articolo.yml DOPO il deploy di www, con
# continue-on-error: un intoppo qui non ferma mai www.tuttoitalia.ch.
# La spunta "DE tuttoitalia.de" del gestionale = web_articoli.portata 'estero' (20.10.2026).
#
# Uso: FTP_SERVER=... FTP_USER=... FTP_PASSWORD=... bash scripts/deploy-de.sh
set -eu
node scripts/build-de.mjs
Z="deploy-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
rm -f "$Z.zip"
(cd de-build && zip -r -q "../$Z.zip" .)
ls -lh "$Z.zip"
python3 scripts/ftps_put.py tuttoitalia.de "$Z.zip" unzip.php
start=0
for i in $(seq 1 20); do
  OUT=$(curl -fsS --max-time 120 "https://tuttoitalia.de/unzip.php?k=ttdeploy2026&z=$Z&start=$start")
  echo "lotto da $start -> $OUT"
  case "$OUT" in
    "OK "*) echo "tuttoitalia.de aggiornato: $OUT"; exit 0 ;;
    "NEXT "*) start=$(echo "$OUT" | awk '{print $2}') ;;
    *) echo "::warning::tuttoitalia.de non estratto: $OUT"; exit 1 ;;
  esac
done
echo "::warning::tuttoitalia.de: estrazione non terminata"; exit 1
