#!/bin/sh
# Ogni 2 minuti (crontab): se il gestionale ha chiesto «Pubblica urgente» (segnale ~/banner-urgente,
# scritto da media.tuttoitalia.ch/ad/urgente.php) ricopia subito l'istantanea dei banner.
# Non chiama il gestionale se il segnale non c'e'.
[ -f "$HOME/banner-urgente" ] || exit 0
rm -f "$HOME/banner-urgente"
/bin/sh "$HOME/bin/banner-istantanea.sh"
