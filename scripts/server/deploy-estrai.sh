#!/usr/local/bin/bash
# Estrazione del pacchetto di deploy di www.tuttoitalia.ch SUL SERVER Hostpoint (account rofipade).
# Copia di /home/rofipade/bin/deploy-estrai.sh: se lo modifichi qui, ricaricalo con gli a capo LF.
# Su Windows git puo' lasciare questo file con CRLF e con CRLF bash sul server non parte piu'
# (30.11.2026): si carica la versione del commit con un nome provvisorio, poi un rename, cosi'
# un'estrazione che parte in quel momento non legge mai un file scritto a meta':
#   git show HEAD:scripts/server/deploy-estrai.sh | ssh fd-hostpoint 'cat > bin/deploy-estrai.sh.nuovo && chmod 755 bin/deploy-estrai.sh.nuovo && mv -f bin/deploy-estrai.sh.nuovo bin/deploy-estrai.sh'
#
# Perche': unzip.php estraeva a lotti di 1000 file e il runner GitHub restava ad aspettare
# (circa 17 minuti per un deploy completo da 100.000 file, minuti di Actions pagati). Il limite
# e' la scrittura su NFS di ogni file (circa 160 file al secondo con un solo processo, circa 480
# con 8 in parallelo). Qui l'estrazione gira in background con 8 processi PHP da riga di comando
# (deploy-estrai-parte.php, accanto a questo script): il runner la avvia, aspetta al massimo un
# minuto e se ne va; il risultato lo legge la pubblicazione successiva (scripts/estrai-server.sh).
# Tutte le pubblicazioni (ricostruzione, articolo veloce, eventi) passano da questa coda.
#
# Lo lancia SOLO la chiave SSH della GitHub Action, con command= in ~/.ssh/authorized_keys:
# il comando richiesto arriva in SSH_ORIGINAL_COMMAND e accetta solo queste forme:
#   avvia deploy-<run>-<tentativo>   mette in coda il pacchetto e avvia l'estrazione, risponde AVVIATO
#   stato deploy-<run>-<tentativo>   IN_CODA | IN_CORSO | OK <n> file ... | ERRORE <motivo>
#   errori                           errori di estrazione non ancora segnalati (poi li segna come segnalati)
#
# Stesse garanzie di unzip.php: PRIMA le risorse (js, css, immagini, font, json), POI le pagine
# (.html, .txt, .htaccess); deploy-manifest.json si aggiorna solo a estrazione riuscita (un deploy
# fallito si ripara da solo al giro dopo: si ricaricano tutti i file cambiati). Il manifest nuovo
# si legge dal pacchetto, mai dal file condiviso _deploy-manifest.next.json: due pubblicazioni
# vicine se lo sovrascrivevano (19.10.2026). Per i file non contenuti nel pacchetto resta
# l'impronta del manifest online, cioe' quella del file davvero presente sul server. Le pubblicazioni si
# estraggono una alla volta, nell'ordine in cui sono arrivate. Dopo le pagine si tolgono le pagine
# d'archivio elencate in deploy-<run>-<tentativo>-elimina.txt (scripts/solo-cambiati.mjs) e le
# cartelle che restano vuote.
set -u
export PATH=/usr/local/bin:/usr/bin:/bin:/usr/sbin

SITO=/home/rofipade/www/tuttoitalia-web
BASE=/home/rofipade/deploy-estrai
CODA=$BASE/coda
STATO=$BASE/stato
PARALLELI=8          # il limite dell'account e' 100 processi: oltre 8 non si guadagna nulla
mkdir -p "$CODA" "$STATO"

ora() { date '+%Y-%m-%d %H:%M:%S'; }
nome_ok() { [[ "$1" =~ ^deploy-[0-9]+-[0-9]+$ ]]; }

# Estrae in parallelo i nomi elencati in $1 (un file di testo) dal pacchetto $2.
estrai_elenco() {
  local elenco=$1 zip=$2 tmp n righe pid fallito=0
  righe=$(wc -l < "$elenco" | tr -d ' ')
  [ "$righe" -eq 0 ] && return 0
  tmp=$(mktemp -d "$BASE/parti.XXXXXX")
  n=$(( righe / PARALLELI + 1 ))
  split -l "$n" "$elenco" "$tmp/p."
  local pids=()
  for p in "$tmp"/p.*; do
    # Priorita' bassa: durante l'estrazione le pagine servite da PHP (tag e articoli mancanti, pagina-persa.php)
    # rispondevano 503 e Search Console le contava fra gli errori del server (30.11.2026). Con nice le richieste
    # dei lettori e di Googlebot passano avanti; l'estrazione dura poco di piu'.
    nice -n 10 php "$(dirname "$0")/deploy-estrai-parte.php" "$zip" "$p" "$SITO" &
    pids+=($!)
  done
  for pid in "${pids[@]}"; do wait "$pid" || fallito=1; done
  rm -rf "$tmp"
  return $fallito
}

estrai() {
  local nome=$1 zip="$SITO/$1.zip" st="$STATO/$1" t0 nomi file dir ris pag tolti=0 vuote=0
  t0=$(date +%s)
  echo "IN_CORSO" > "$st.stato"
  [ -f "$zip" ] || { echo "ERRORE NO_ZIP" > "$st.stato"; return; }
  nomi="$st.nomi"
  unzip -Z1 "$zip" > "$nomi" 2>>"$st.log" || { echo "ERRORE pacchetto illeggibile" > "$st.stato"; return; }
  grep -v '/$' "$nomi" | grep -vx '_deploy-manifest\.next\.json' > "$nomi.file"
  # Le cartelle prima di tutto: due unzip in parallelo che creano la stessa cartella possono
  # scartare un file ("checkdir error"). mkdir -p non sbaglia mai se la cartella c'e' gia'.
  grep '/' "$nomi.file" | sed 's|/[^/]*$||' | sort -u > "$nomi.dir"
  ( cd "$SITO" && xargs -P "$PARALLELI" -n 300 mkdir -p < "$nomi.dir" ) 2>>"$st.log"
  grep -Eiv '(\.html|\.txt|\.htaccess)$' "$nomi.file" > "$nomi.ris"
  grep -Ei '(\.html|\.txt|\.htaccess)$' "$nomi.file" > "$nomi.pag"
  ris=$(wc -l < "$nomi.ris" | tr -d ' '); pag=$(wc -l < "$nomi.pag" | tr -d ' ')
  echo "$(ora) $nome: $ris risorse, $pag pagine" >> "$st.log"
  estrai_elenco "$nomi.ris" "$zip" 2>>"$st.log" || { echo "ERRORE estrazione delle risorse" > "$st.stato"; return; }
  echo "$(ora) risorse estratte" >> "$st.log"
  estrai_elenco "$nomi.pag" "$zip" 2>>"$st.log" || { echo "ERRORE estrazione delle pagine" > "$st.stato"; return; }
  echo "$(ora) pagine estratte" >> "$st.log"
  if unzip -p "$zip" _deploy-manifest.next.json > "$st.man" 2>/dev/null && [ -s "$st.man" ]; then
    [ -s "$SITO/deploy-manifest.json" ] || echo '{"file":{}}' > "$SITO/deploy-manifest.json"
    if jq -c --slurpfile c "$SITO/deploy-manifest.json" --rawfile l "$nomi.file" '
        ($l | split("\n") | map(select(length > 0) | {key: ., value: true}) | from_entries) as $in
        | ($c[0].file // {}) as $cf
        | .file |= with_entries(if $in[.key] then . elif $cf[.key] != null then .value = $cf[.key] else empty end)
      ' "$st.man" > "$SITO/deploy-manifest.json.nuovo" 2>>"$st.log"; then
      mv -f "$SITO/deploy-manifest.json.nuovo" "$SITO/deploy-manifest.json"
    else
      rm -f "$SITO/deploy-manifest.json.nuovo"
      echo "$(ora) manifest non aggiornato (jq)" >> "$st.log"
    fi
  fi
  # Pagine d'archivio che la build non ha piu': solo percorsi relativi, mai fuori dal sito.
  if [ -f "$SITO/$nome-elimina.txt" ]; then
    : > "$st.cartelle"
    while IFS= read -r p || [ -n "$p" ]; do
      p=${p%$'\r'}
      [ -z "$p" ] && continue
      case "$p" in /*|*..*) continue ;; esac
      [ -f "$SITO/$p" ] && rm -f "$SITO/$p" && tolti=$((tolti + 1))
      case "$p" in */*) printf '%s\n' "${p%/*}" >> "$st.cartelle" ;; esac
    done < "$SITO/$nome-elimina.txt"
    rm -f "$SITO/$nome-elimina.txt"
    # Cartelle rimaste vuote (30.11.2026). rm -f toglie i file ma lascia la cartella della pagina
    # (eventi/<slug>/ con i suoi __next.*.txt, lo stesso per concorsi e rubriche): Apache, senza
    # indice, risponde 403 e Search Console la segnala come accesso vietato (13 cartelle il 30.11,
    # per esempio la scheda di Bocelli con -2 nelle quattro lingue). ftps_elimina.py le toglie con
    # RMD, ma gira solo quando l'estrazione non passa da SSH. rmdir toglie solo cartelle vuote: si
    # risale di cartella in cartella finche' sono vuote (anche le sottocartelle __next.* annidate) e
    # ci si ferma alla prima che ha ancora dei file. I percorsi sono relativi a $SITO: non si esce
    # mai dal sito. Si provano anche le cartelle dei file gia' assenti, cosi' il secondo tentativo
    # di pagine-da-togliere.mjs ripulisce anche quelle. Il conto va nello stato del deploy.
    vuote=$(cd "$SITO" && sort -u "$st.cartelle" | while IFS= read -r d; do
      while [ -n "$d" ] && rmdir -- "$d" 2>/dev/null; do
        printf '%s\n' "$d"
        case "$d" in */*) d=${d%/*} ;; *) d= ;; esac
      done
    done | wc -l | tr -d ' ')
    rm -f "$st.cartelle"
  fi
  rm -f "$zip" "$nomi" "$nomi.file" "$nomi.dir" "$nomi.ris" "$nomi.pag" "$st.man"
  echo "OK $((ris + pag)) file in $(( $(date +%s) - t0 )) s, $tolti pagine d'archivio tolte, ${vuote:-0} cartelle vuote tolte" > "$st.stato"
  echo "$(ora) $(cat "$st.stato")" >> "$st.log"
  svuota_cloudflare "$st.log"
}

# www.tuttoitalia.ch passa da Cloudflare (dal 28.10.2026, contro il 429 di Hostpoint): le pagine
# restano in cache fino a 4 ore, quindi dopo OGNI pubblicazione riuscita si svuota la cache.
# Token con il solo permesso Cache Purge sulla zona tuttoitalia.ch in ~/.cloudflare-purge (chmod 600).
svuota_cloudflare() {
  local log=$1 tok risp
  [ -s "$HOME/.cloudflare-purge" ] || { echo "$(ora) cache Cloudflare: token assente, salto" >> "$log"; return 0; }
  tok=$(tr -d ' \r\n' < "$HOME/.cloudflare-purge")
  for tentativo in 1 2 3; do
    risp=$(curl -s -m 30 -X POST "https://api.cloudflare.com/client/v4/zones/3ac9f5e7d4e363458a4ca2df005abbaf/purge_cache" \
      -H "Authorization: Bearer $tok" -H "Content-Type: application/json" -d '{"purge_everything":true}')
    case "$risp" in *'"success":true'*) echo "$(ora) cache Cloudflare svuotata" >> "$log"; return 0 ;; esac
    sleep 5
  done
  echo "$(ora) cache Cloudflare NON svuotata: $risp" >> "$log"
}

# Svuota la coda in ordine di arrivo. Gira sotto lockf: una sola estrazione alla volta; chi
# trova il lucchetto occupato aspetta, e quando entra trova la coda gia' svuotata (o ne prende il resto).
drena() {
  local voce nome
  while :; do
    voce=$(ls "$CODA" 2>/dev/null | sort | head -1)
    [ -z "$voce" ] && break
    nome=${voce#*_}
    nome_ok "$nome" && estrai "$nome"
    rm -f "$CODA/$voce"
  done
  # pulizia: stati vecchi e pacchetti orfani di pubblicazioni annullate
  find "$STATO" -type f -mtime +14 -delete 2>/dev/null
  find "$SITO" -maxdepth 1 -name 'deploy-*.zip' -mtime +2 -delete 2>/dev/null
}

if [ "${1:-}" = "--drena" ]; then
  lockf -k "$BASE/lucchetto" "$0" --drena-dentro
  exit 0
fi
if [ "${1:-}" = "--drena-dentro" ]; then drena; exit 0; fi

set -f
set -- ${SSH_ORIGINAL_COMMAND:-}
cmd=${1:-}; nome=${2:-}
set +f
case "$cmd" in
  avvia)
    nome_ok "$nome" || { echo "ERRORE nome non valido"; exit 2; }
    [ -f "$SITO/$nome.zip" ] || { echo "ERRORE NO_ZIP"; exit 1; }
    echo "IN_CODA" > "$STATO/$nome.stato"
    touch "$CODA/$(date +%s)_$nome"
    daemon -f "$0" --drena
    echo "AVVIATO"
    ;;
  stato)
    nome_ok "$nome" || { echo "ERRORE nome non valido"; exit 2; }
    cat "$STATO/$nome.stato" 2>/dev/null || echo "SCONOSCIUTO"
    ;;
  errori)
    # un'estrazione ferma da piu' di un'ora (processo interrotto sul server) conta come errore
    for f in $(find "$STATO" -name '*.stato' -mmin +60 2>/dev/null); do
      grep -Eq '^(IN_CORSO|IN_CODA)' "$f" && echo "ERRORE estrazione ferma da piu' di un'ora" > "$f"
    done
    for f in "$STATO"/*.stato; do
      [ -f "$f" ] || continue
      if grep -q '^ERRORE' "$f" && [ ! -f "$f.segnalato" ]; then
        echo "$(basename "$f" .stato): $(cat "$f")"; touch "$f.segnalato"
      fi
    done
    ;;
  *) echo "comando non permesso"; exit 2 ;;
esac
