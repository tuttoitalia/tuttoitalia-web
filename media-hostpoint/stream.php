<?php
/**
 * Streaming firmato per i video PROTETTI (video/prot/…) su media.tuttoitalia.ch.
 *
 * I file protetti stanno in una cartella che Apache NON serve direttamente (vedi
 * video/prot/.htaccess: "deny all"): l'unico modo di vederli è QUESTO script, che
 * accetta solo un ticket firmato dal gestionale (op 'stream', path, scadenza breve).
 * Il gestionale rilascia il ticket solo DOPO aver verificato la password. Supporta
 * le Range request (seek nel player) e HEAD (verifica esistenza dopo l'upload).
 *
 *   GET/HEAD  https://media.tuttoitalia.ch/stream.php?t=<ticket>
 */

require __DIR__ . '/video-config.php';

header('X-Content-Type-Options: nosniff');
header('Cache-Control: private, no-store');

function sfail($code) { http_response_code($code); header('Content-Type: text/plain'); echo $code === 401 ? 'Non autorizzato' : 'Non trovato'; exit; }

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET' && $method !== 'HEAD') sfail(405);

$p = v_verify_ticket($_GET['t'] ?? '', 'stream');
if (!$p) sfail(401);

$rel = $p['p'];
$area = strpos($rel, 'audio/') === 0 ? 'audio' : 'prot';   // audio = registrazioni da trascrivere
if (strpos($rel, $area . '/') !== 0) sfail(401);     // lo streamer serve SOLO le aree protette
$path = $VIDEO_BASE_DIR . '/' . $rel;

// Difesa extra contro traversal: il realpath deve stare dentro la cartella dell'area.
$real = realpath($path);
$protReal = realpath($VIDEO_BASE_DIR . '/' . $area);
if ($real === false || $protReal === false || strpos($real, $protReal . DIRECTORY_SEPARATOR) !== 0 || !is_file($real)) sfail(404);

$ext  = strtolower(pathinfo($real, PATHINFO_EXTENSION));
$size = filesize($real);
header('Content-Type: ' . v_ctype($ext));
header('Accept-Ranges: bytes');

// ── Range ────────────────────────────────────────────────────────────────────
$start = 0; $end = $size - 1; $status = 200;
$range = $_SERVER['HTTP_RANGE'] ?? '';
if ($range && preg_match('/bytes=(\d*)-(\d*)/', $range, $m)) {
  if ($m[1] === '' && $m[2] !== '') {                 // ultimi N byte
    $start = max(0, $size - (int)$m[2]);
  } else {
    $start = (int)$m[1];
    if ($m[2] !== '') $end = min((int)$m[2], $size - 1);
  }
  if ($start > $end || $start >= $size) { http_response_code(416); header("Content-Range: bytes */$size"); exit; }
  $status = 206;
  header("Content-Range: bytes $start-$end/$size");
}
$length = $end - $start + 1;
http_response_code($status);
header('Content-Length: ' . $length);

if ($method === 'HEAD') exit;

// ── Invio (a blocchi, senza caricare tutto in memoria) ──────────────────────────
$fh = fopen($real, 'rb');
if (!$fh) sfail(404);
fseek($fh, $start);
$remaining = $length;
$buf = 8192;
while ($remaining > 0 && !feof($fh)) {
  $read = fread($fh, min($buf, $remaining));
  if ($read === false) break;
  echo $read;
  $remaining -= strlen($read);
  if (connection_aborted()) break;
  @ob_flush(); @flush();
}
fclose($fh);
