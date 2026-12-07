<?php
/**
 * Upload VIDEO a blocchi su media.tuttoitalia.ch, da caricare nel docroot (accanto a receiver.php).
 *
 * Il browser (pagina admin del gestionale) carica il file in CHUNK sequenziali, perché Vercel
 * non può fare da tramite ai byte (limite ~4.5 MB sul body delle funzioni). Ogni richiesta porta:
 *   - Header  X-Video-Ticket: <ticket firmato dal gestionale>   (op 'up', path, size, scadenza)
 *   - Header  X-Chunk-Index / X-Chunk-Total
 *   - Body    i byte grezzi del blocco (application/octet-stream)
 * Il primo blocco (index 0) azzera l'eventuale temporaneo; l'ultimo rinomina in modo atomico
 * il file nella posizione definitiva (video/pub/<id>.<ext> oppure video/prot/<id>.<ext>).
 *
 * ?op=delete + ticket 'del' cancella un file (usato dalla DELETE del gestionale).
 */

require __DIR__ . '/video-config.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
v_cors('POST, OPTIONS');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

function jfail($code, $msg) { http_response_code($code); echo json_encode(['ok' => false, 'error' => $msg]); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') jfail(405, 'Solo POST');

// status usa il ticket di upload ('up'); gli altri hanno il proprio op.
$opParam = $_GET['op'] ?? '';
$verifyOp = $opParam === 'delete' ? 'del' : ($opParam === 'complete' ? 'complete' : ($opParam === 'poster' ? 'poster' : ($opParam === 'comprimi' ? 'comprimi' : 'up')));
$ticket = $_SERVER['HTTP_X_VIDEO_TICKET'] ?? '';
$p = v_verify_ticket($ticket, $verifyOp);
if (!$p) jfail(401, 'Ticket non valido o scaduto');

$rel  = $p['p'];                       // già validato da v_path_ok dentro il verify
$dest = $VIDEO_BASE_DIR . '/' . $rel;
$area = strtok($rel, '/');             // 'pub' | 'prot'
$part = $VIDEO_BASE_DIR . '/.tmp/' . hash('sha256', $rel) . '.part';
$doneFile = $part . '.done';           // registro degli offset già ricevuti (per riprendere)

// ── CANCELLAZIONE ──────────────────────────────────────────────────────────────
if ($opParam === 'delete') {
  if (is_file($dest)) @unlink($dest);
  if (is_file($part)) @unlink($part); // pulisci anche il temp di un upload incompleto
  if (is_file($doneFile)) @unlink($doneFile);
  echo json_encode(['ok' => true, 'deleted' => true]);
  exit;
}

// ── STATO (per riprendere): elenco degli offset già ricevuti ────────────────────
if ($opParam === 'status') {
  clearstatcache();
  $offs = [];
  if (is_file($doneFile)) {
    foreach (file($doneFile, FILE_IGNORE_NEW_LINES) as $l) { if ($l !== '') $offs[(int)$l] = true; }
  }
  echo json_encode(['ok' => true, 'offsets' => array_map('intval', array_keys($offs))]);
  exit;
}

// ── COMPLETAMENTO (upload in parallelo) ─────────────────────────────────────────
// Il client carica i blocchi in parallelo, ognuno al proprio offset; qui, a blocchi
// finiti, si verifica la dimensione totale e si sposta il file in posizione.
if ($opParam === 'complete') {
  clearstatcache();
  $size  = (int)($p['s'] ?? 0);
  $final = is_file($part) ? filesize($part) : -1;
  if ($size <= 0 || $final !== $size) jfail(400, 'Upload incompleto (' . $final . '/' . $size . ' byte)');
  $dir = dirname($dest);
  if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) jfail(500, 'Cartella non creabile');
  if (!@rename($part, $dest)) jfail(500, 'Spostamento fallito');
  @chmod($dest, 0644);
  if (is_file($doneFile)) @unlink($doneFile);
  // Foto HEIC dell'iPhone (07.12.2026): arrivano originali, senza la lenta conversione sul telefono,
  // e diventano JPEG qui. Il gestionale usa lo stesso indirizzo con .jpg.
  if ($area === 'foto' && preg_match('#\.(heic|heif)$#i', $dest)) {
    $jpg = preg_replace('#\.(heic|heif)$#i', '.jpg', $dest);
    @shell_exec('magick ' . escapeshellarg($dest) . ' -auto-orient -quality 92 ' . escapeshellarg($jpg) . ' 2>&1');
    if (!is_file($jpg) || filesize($jpg) < 100) jfail(500, 'Conversione HEIC fallita');
    @chmod($jpg, 0644);
    @unlink($dest);
  }
  echo json_encode(['ok' => true, 'done' => true, 'bytes' => $final]);
  exit;
}

// ── ANTEPRIMA (fotogramma) via ffmpeg ───────────────────────────────────────────
// Estrae un frame dal video (a ~1s) e lo salva come JPEG in video/poster/<id>.jpg,
// mantenendo le proporzioni (un reel 9:16 resta verticale). Funziona con qualsiasi
// formato, .mov compresi. Serve per l'anteprima nella lista del gestionale.
if ($opParam === 'poster') {
  if (!is_file($dest)) jfail(404, 'Video non trovato');
  $base = pathinfo($rel, PATHINFO_FILENAME);
  $posterDir = $VIDEO_BASE_DIR . '/poster';
  if (!is_dir($posterDir) && !@mkdir($posterDir, 0755, true) && !is_dir($posterDir)) jfail(500, 'Cartella poster non creabile');
  // Fotogramma scelto a mano per l'articolo (Cirano, 02.11.2026): t = secondo del video (nel ticket
  // firmato), file a parte poster/<id>-f<decimi>.jpg largo fino a 1280 px, il poster di serie resta.
  if (isset($p['t'])) {
    $t = max(0, min(36000, (float)$p['t']));
    $nome = $base . '-f' . (int)round($t * 10) . '.jpg';
    $outF = $posterDir . '/' . $nome;
    $cmd = 'ffmpeg -y -ss ' . sprintf('%.2f', $t) . ' -i ' . escapeshellarg($dest)
      . ' -frames:v 1 -vf ' . escapeshellarg("scale='min(1280,iw)':-2") . ' -q:v 2 ' . escapeshellarg($outF) . ' 2>&1';
    @shell_exec($cmd);
    clearstatcache();
    if (!is_file($outF) || filesize($outF) < 100) jfail(500, 'Estrazione fotogramma fallita');
    @chmod($outF, 0644);
    echo json_encode(['ok' => true, 'url' => $VIDEO_BASE_URL . '/poster/' . $nome]);
    exit;
  }
  // Fotogrammi proposti: n immagini piccole distribuite su tutta la durata, poster/<id>-s<i>.jpg
  if (isset($p['n'])) {
    $n = max(2, min(12, (int)$p['n']));
    $durata = (float)trim((string)@shell_exec('ffprobe -v error -show_entries format=duration -of csv=p=0 ' . escapeshellarg($dest) . ' 2>/dev/null'));
    if ($durata <= 0) jfail(500, 'Durata del video non leggibile');
    $out = [];
    for ($i = 0; $i < $n; $i++) {
      $t = round($durata * ($i + 0.5) / $n, 1);
      $nome = $base . '-s' . $i . '.jpg';
      $outS = $posterDir . '/' . $nome;
      $cmd = 'ffmpeg -y -ss ' . sprintf('%.2f', $t) . ' -i ' . escapeshellarg($dest)
        . ' -frames:v 1 -vf ' . escapeshellarg("scale='min(400,iw)':-2") . ' -q:v 4 ' . escapeshellarg($outS) . ' 2>&1';
      @shell_exec($cmd);
      clearstatcache();
      if (is_file($outS) && filesize($outS) > 100) { @chmod($outS, 0644); $out[] = ['t' => $t, 'url' => $VIDEO_BASE_URL . '/poster/' . $nome . '?v=' . filemtime($outS)]; }
    }
    echo json_encode(['ok' => true, 'durata' => $durata, 'fotogrammi' => $out]);
    exit;
  }
  $out = $posterDir . '/' . $base . '.jpg';
  $vf = "scale='min(640,iw)':-2";
  $mk = function ($seek) use ($dest, $out, $vf) {
    $cmd = 'ffmpeg -y ' . ($seek ? '-ss ' . $seek . ' ' : '') . '-i ' . escapeshellarg($dest)
      . ' -frames:v 1 -vf ' . escapeshellarg($vf) . ' -q:v 3 ' . escapeshellarg($out) . ' 2>&1';
    @shell_exec($cmd);
    clearstatcache();
    return is_file($out) && filesize($out) > 100;
  };
  if (!$mk(1) && !$mk(0)) jfail(500, 'Estrazione fotogramma fallita');
  @chmod($out, 0644);
  echo json_encode(['ok' => true, 'url' => $VIDEO_BASE_URL . '/poster/' . $base . '.jpg']);
  exit;
}

// ── OTTIMIZZAZIONE (video delle campagne, 20.10.2026) ───────────────────────────
// Ricodifica il video in H.264 con qualita' costante (CRF 19, preset slower, tune animation):
// sui banner animati il peso scende dell'85-93% con una somiglianza all'originale del 99,5%
// (SSIM misurato sui video Caffeonline). Audio tolto solo se il video non ce l'ha; se c'e'
// resta in AAC 128k. movflags faststart: parte subito anche prima di finire di scaricare.
// Se il risultato non e' piu' leggero si tiene l'originale. Uscita sempre .mp4.
if ($opParam === 'comprimi') {
  if (!is_file($dest)) jfail(404, 'Video non trovato');
  @set_time_limit(600);
  $prima = filesize($dest);
  $base = pathinfo($rel, PATHINFO_FILENAME);
  $dir = dirname($dest);
  $tmp = $VIDEO_BASE_DIR . '/.tmp/' . $base . '-ott.mp4';
  $haAudio = trim((string)@shell_exec('ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 ' . escapeshellarg($dest) . ' 2>/dev/null')) !== '';
  $cmd = 'nice -n 10 ffmpeg -y -v error -i ' . escapeshellarg($dest)
    . ' -map 0:v:0' . ($haAudio ? ' -map 0:a:0 -c:a aac -b:a 128k' : ' -an')
    . ' -c:v libx264 -preset slower -crf 19 -tune animation -profile:v high -pix_fmt yuv420p'
    . " -vf 'scale=trunc(iw/2)*2:trunc(ih/2)*2' -movflags +faststart "
    . escapeshellarg($tmp) . ' 2>&1';
  $log = (string)@shell_exec($cmd);
  clearstatcache();
  if (!is_file($tmp) || filesize($tmp) < 1000) { @unlink($tmp); jfail(500, 'Ottimizzazione fallita: ' . substr(trim($log), 0, 300)); }
  $dopo = filesize($tmp);
  $finale = $dir . '/' . $base . '.mp4';
  if ($dopo < $prima) {
    if (!@rename($tmp, $finale)) { @unlink($tmp); jfail(500, 'Spostamento fallito'); }
    if ($finale !== $dest && is_file($dest)) @unlink($dest);   // .mov / .webm di partenza
  } else {
    @unlink($tmp);
    if ($finale !== $dest) { @rename($dest, $finale); }        // estensione normalizzata
    $dopo = $prima;
  }
  @chmod($finale, 0644);
  // anteprima (fotogramma a 1 s) per la lista del gestionale
  $posterDir = $VIDEO_BASE_DIR . '/poster';
  if (!is_dir($posterDir)) @mkdir($posterDir, 0755, true);
  $poster = $posterDir . '/' . $base . '.jpg';
  @shell_exec('ffmpeg -y -v error -ss 1 -i ' . escapeshellarg($finale) . " -frames:v 1 -vf 'scale=min(640\\,iw):-2' -q:v 3 " . escapeshellarg($poster) . ' 2>&1');
  clearstatcache();
  $info = trim((string)@shell_exec('ffprobe -v error -select_streams v:0 -show_entries stream=width,height:format=duration -of csv=p=0:s=x ' . escapeshellarg($finale) . ' 2>/dev/null'));
  echo json_encode([
    'ok' => true, 'prima' => $prima, 'dopo' => $dopo,
    'url' => $VIDEO_BASE_URL . '/' . $area . '/' . $base . '.mp4',
    'poster' => is_file($poster) ? $VIDEO_BASE_URL . '/poster/' . $base . '.jpg' : null,
    'info' => $info,
  ]);
  exit;
}

// ── UPLOAD A BLOCCHI (per OFFSET: idempotente e ripetibile) ──────────────────────
// Ogni blocco porta il proprio offset di byte e si scrive esattamente lì (fseek+fwrite):
// così un blocco ritentato dopo un buco di rete riscrive gli stessi byte senza corrompere
// il file (niente doppia append). L'ultimo blocco (X-Chunk-Last: 1) sposta il file a posto.
$size = (int)($p['s'] ?? 0);
if ($size <= 0 || $size > $VIDEO_MAX) jfail(413, 'Dimensione non ammessa');
$offset = isset($_SERVER['HTTP_X_CHUNK_OFFSET']) ? (int)$_SERVER['HTTP_X_CHUNK_OFFSET'] : -1;
$last   = ($_SERVER['HTTP_X_CHUNK_LAST'] ?? '') === '1';
if ($offset < 0) jfail(400, 'Offset non valido');

$data = file_get_contents('php://input');
if ($data === false || strlen($data) === 0) jfail(400, 'Corpo mancante');
$len = strlen($data);
if ($offset + $len > $size || $offset + $len > $VIDEO_MAX) jfail(413, 'Supera la dimensione dichiarata');

$tmpDir = $VIDEO_BASE_DIR . '/.tmp';
if (!is_dir($tmpDir) && !@mkdir($tmpDir, 0755, true) && !is_dir($tmpDir)) jfail(500, 'Temp non creabile');

// Scrittura per offset: ogni blocco va esattamente al suo posto (fseek+fwrite). Niente
// controllo di sequenza né truncate: così i blocchi possono arrivare in PARALLELO e in
// qualsiasi ordine (ogni upload ha un .part unico per uuid, quindi nessun residuo).
$fh = fopen($part, 'c+b');
if (!$fh) jfail(500, 'Apertura temp fallita');
if (!flock($fh, LOCK_EX)) { fclose($fh); jfail(500, 'Lock fallito'); }
fseek($fh, $offset);
fwrite($fh, $data);
fflush($fh);
flock($fh, LOCK_UN);
fclose($fh);

// Registra l'offset ricevuto (per poter riprendere dopo un'uscita dalla pagina).
$dh = fopen($doneFile, 'ab');
if ($dh) { if (flock($dh, LOCK_EX)) { fwrite($dh, $offset . "\n"); flock($dh, LOCK_UN); } fclose($dh); }

// Compatibilità col vecchio client sequenziale: se manda X-Chunk-Last, sposta ora.
if ($last) {
  clearstatcache();
  $final = is_file($part) ? filesize($part) : 0;
  if ($final !== $size) { @unlink($part); jfail(400, 'Byte totali diversi dal dichiarato'); }
  $dir = dirname($dest);
  if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) { @unlink($part); jfail(500, 'Cartella non creabile'); }
  if (!@rename($part, $dest)) { @unlink($part); jfail(500, 'Spostamento fallito'); }
  @chmod($dest, 0644);
  if (is_file($doneFile)) @unlink($doneFile);
  // Foto HEIC dell'iPhone (07.12.2026): arrivano originali, senza la lenta conversione sul telefono,
  // e diventano JPEG qui. Il gestionale usa lo stesso indirizzo con .jpg.
  if ($area === 'foto' && preg_match('#\.(heic|heif)$#i', $dest)) {
    $jpg = preg_replace('#\.(heic|heif)$#i', '.jpg', $dest);
    @shell_exec('magick ' . escapeshellarg($dest) . ' -auto-orient -quality 92 ' . escapeshellarg($jpg) . ' 2>&1');
    if (!is_file($jpg) || filesize($jpg) < 100) jfail(500, 'Conversione HEIC fallita');
    @chmod($jpg, 0644);
    @unlink($dest);
  }
  echo json_encode(['ok' => true, 'done' => true, 'bytes' => $final]);
  exit;
}

echo json_encode(['ok' => true, 'received' => $offset + $len, 'of' => $size]);
