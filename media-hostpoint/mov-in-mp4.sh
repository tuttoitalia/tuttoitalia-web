#!/bin/sh
# Copia MP4 H.264 dei video .mov pubblici (Cirano, 03.11.2026).
# I .mov dell'iPhone sono spesso HEVC: Chrome e Firefox su Windows non li riproducono e il play
# non parte. Il sito (tuttoitalia-web app/news/[slug]/page.tsx, movConMp4) offre per prima la
# copia video/pub/<id>.mp4 e, se manca, il .mov originale. Questo script crea le copie mancanti.
#
# Sul server: ~/bin/mov-in-mp4.sh, dal crontab di rofipade ogni 10 minuti:
#   */10 * * * * /bin/sh $HOME/bin/mov-in-mp4.sh >> $HOME/mov-in-mp4.log 2>&1
# Un file alla volta (lockf), solo .mov fermi da almeno 5 minuti (caricamento finito),
# scrive in .tmp e rinomina alla fine: il sito non vede mai una copia a meta'.
# Se una conversione fallisce resta un .mp4.err e non si riprova a ogni giro.

DIR="$HOME/www/media.tuttoitalia.ch/video/pub"
LOCK="$HOME/.mov-in-mp4.lock"

if [ "$1" != "--dentro" ]; then
  exec /usr/bin/lockf -t 0 "$LOCK" /bin/sh "$0" --dentro
fi

cd "$DIR" || exit 0
for mov in *.mov; do
  [ -f "$mov" ] || continue
  base="${mov%.mov}"
  [ -f "$base.mp4" ] && continue
  [ -f "$base.mp4.err" ] && continue
  # caricamento ancora in corso? si aspetta che il file resti fermo 5 minuti
  eta=$(( $(date +%s) - $(stat -f %m "$mov") ))
  [ "$eta" -lt 300 ] && continue
  echo "$(date '+%Y-%m-%d %H:%M:%S') converto $mov"
  if nice -n 15 /usr/local/bin/ffmpeg -nostdin -v error -y -i "$mov" \
      -vf "scale='if(gt(iw,ih),min(1920,iw),-2)':'if(gt(iw,ih),-2,min(1920,ih))'" \
      -c:v libx264 -preset veryfast -crf 23 -profile:v high -pix_fmt yuv420p -threads 2 \
      -c:a aac -b:a 128k -movflags +faststart -f mp4 "$base.mp4.tmp"; then
    mv "$base.mp4.tmp" "$base.mp4"
    chmod 644 "$base.mp4"
    echo "$(date '+%Y-%m-%d %H:%M:%S') fatto $base.mp4 ($(stat -f %z "$base.mp4") byte)"
  else
    rm -f "$base.mp4.tmp"
    date '+%Y-%m-%d %H:%M:%S' > "$base.mp4.err"
    echo "$(date '+%Y-%m-%d %H:%M:%S') ERRORE su $mov"
  fi
done
