#!/usr/bin/env bash
# Estrae sul server Hostpoint il pacchetto deploy-<run>-<tentativo>.zip gia' caricato via FTPS.
# Usato da rebuild-nuovo-sito.yml, pubblica-articolo.yml e pubblica-eventi.yml.
#
# Con il secret HOSTPOINT_SSH_KEY (variabile SSH_KEY): mette il pacchetto nella coda di
# ~/bin/deploy-estrai.sh (copia in scripts/server/) via SSH. Il server estrae una pubblicazione
# alla volta, nell'ordine di arrivo, con 8 processi: cosi' una pubblicazione veloce non viene
# piu' riscritta da una ricostruzione completa piu' vecchia che sta ancora estraendo (19.10.2026).
# Il runner aspetta al massimo ATTESA secondi: i pacchetti piccoli finiscono dentro l'attesa,
# quelli grandi proseguono sul server e l'esito lo controlla la pubblicazione successiva (un
# errore la fa fallire una volta sola, cosi' arriva l'email di GitHub). La chiave puo' lanciare
# solo quello script (command= in authorized_keys).
# Senza il secret: il vecchio unzip.php a lotti (il runner aspetta tutta l'estrazione).
#
# Uso: SSH_KEY=... bash scripts/estrai-server.sh deploy-<run>-<tentativo> [ATTESA secondi, 75]
# Scrive via=ssh oppure via=php in GITHUB_OUTPUT.
set -u
Z=$1
ATTESA=${2:-75}

if [ -n "${SSH_KEY:-}" ]; then
  echo "via=ssh" >> "${GITHUB_OUTPUT:-/dev/null}"
  mkdir -p ~/.ssh
  echo "$SSH_KEY" > ~/.ssh/deploy && chmod 600 ~/.ssh/deploy
  echo 'sl163.web.hostpoint.ch ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIDgvMDyOU0+jB2T103XmW5jcl6myE2z4b6zF09Sxioe6' > ~/.ssh/known_hosts
  srv() { ssh -i ~/.ssh/deploy -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=30 rofipade@sl163.web.hostpoint.ch "$@"; }
  PRIMA=$(srv errori) || { echo "::error::SSH verso Hostpoint non riuscito"; exit 1; }
  OUT=$(srv avvia "$Z") || true
  [ "$OUT" = "AVVIATO" ] || { echo "::error::Estrazione non avviata: $OUT"; exit 1; }
  ESITO=""
  inizio=$(date +%s)
  while [ $(( $(date +%s) - inizio )) -lt "$ATTESA" ]; do
    sleep 4
    ESITO=$(srv stato "$Z") || ESITO=""
    case "$ESITO" in OK*|ERRORE*) break ;; esac
  done
  echo "Estrazione: ${ESITO:-nessuna risposta}"
  case "$ESITO" in
    OK*) ;;
    ERRORE*) echo "::error::Estrazione non riuscita: $ESITO"; exit 1 ;;
    *) echo "::notice::L'estrazione prosegue sul server ($ESITO): l'esito lo controlla la prossima pubblicazione" ;;
  esac
  if [ -n "$PRIMA" ]; then
    echo "::error::Una pubblicazione precedente non e' stata estratta del tutto (si ripara con la prossima ricostruzione completa): $PRIMA"
    exit 1
  fi
  exit 0
fi

echo "via=php" >> "${GITHUB_OUTPUT:-/dev/null}"
echo "Estrazione del pacchetto sul server, a lotti (unzip.php)…"
start=0
for i in $(seq 1 200); do
  OUT=$(curl -fsS --max-time 180 "https://anteprima.tuttoitalia.ch/unzip.php?k=ttdeploy2026&z=$Z&start=$start") \
    || { echo "::error::richiesta di estrazione non riuscita"; exit 1; }
  echo "lotto da $start -> $OUT"
  case "$OUT" in
    "OK "*) echo "Estrazione completata: $OUT"; exit 0 ;;
    "NEXT "*) start=$(echo "$OUT" | awk '{print $2}') ;;
    *) echo "::error::Estrazione non riuscita: $OUT"; exit 1 ;;
  esac
done
echo "::error::Estrazione non terminata entro i lotti previsti"; exit 1
