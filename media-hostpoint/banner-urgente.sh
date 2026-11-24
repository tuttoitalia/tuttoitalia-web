#!/bin/sh
# Ogni 2 minuti (crontab). Ricopia subito l'istantanea dei banner quando:
#  - il gestionale ha chiesto «Pubblica urgente» o un'azione sui banner (segnale ~/banner-urgente,
#    scritto da media.tuttoitalia.ch/ad/urgente.php);
#  - la firma dei banner e' cambiata (dal 24.11.2026): voce tolta, grafica spenta o eliminata, campagna
#    in pausa, date o posizioni. Cosi' ogni modifica arriva sul sito entro 3-5 minuti anche senza bottoni.
F=$HOME/banner-firma
NUOVA=$(curl -s -m 30 "https://my.tuttoitalia.ch/api/pubblico/banner?action=firma" | sed -n 's/.*"firma":"\([0-9a-f]*\)".*/\1/p')
VECCHIA=$(cat "$F" 2>/dev/null)
if [ -f "$HOME/banner-urgente" ] || { [ -n "$NUOVA" ] && [ "$NUOVA" != "$VECCHIA" ]; }; then
  rm -f "$HOME/banner-urgente"
  FRESCA="${NUOVA:-u$(date +%s)}" /bin/sh "$HOME/bin/banner-istantanea.sh" && [ -n "$NUOVA" ] && echo "$NUOVA" > "$F"
fi
