#!/bin/sh
# Ogni giorno alle 00:05 e con «Pubblica urgente» (banner-urgente.sh): copia l'istantanea dei banner attivi dal gestionale in
# ~/www/media.tuttoitalia.ch/ad/banner.json. Il file si sostituisce solo se la risposta e' valida.
D=$HOME/www/media.tuttoitalia.ch/ad
T=$D/.banner.json.tmp
curl -s -m 60 -o "$T" "https://my.tuttoitalia.ch/api/pubblico/banner?action=istantanea${FRESCA:+&fresca=$FRESCA}" || exit 0
if head -c 20 "$T" | grep -q '"v":1'; then chmod 644 "$T"; mv -f "$T" "$D/banner.json"; else rm -f "$T"; fi
