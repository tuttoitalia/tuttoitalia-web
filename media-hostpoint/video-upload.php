<?php
/**
 * Upload VIDEO a blocchi su media.tuttoitalia.ch — da caricare nel docroot (accanto a receiver.php).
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

$op = ($_GET['op'] ?? '') === 'delete' ? 'del' : 'up';
$ticket = $_SERVER['HTTP_X_VIDEO_TICKET'] ?? '';
$p = v_verify_ticket($ticket, $op);
if (!$p) jfail(401, 'Ticket non valido o scaduto');

$rel  = $p['p'];                       // già validato da v_path_ok dentro il verify
$dest = $VIDEO_BASE_DIR . '/' . $rel;
$area = strtok($rel, '/');             // 'pub' | 'prot'

// ── CANCELLAZIONE ──────────────────────────────────────────────────────────────
if ($op === 'del') {
  if (is_file($dest)) @unlink($dest);
  echo json_encode(['ok' => true, 'deleted' => true]);
  exit;
}

// ── UPLOAD A BLOCCHI ────────────────────────────────────────────────────────────
$size  = (int)($p['s'] ?? 0);
if ($size <= 0 || $size > $VIDEO_MAX) jfail(413, 'Dimensione non ammessa');
$idx   = (int)($_SERVER['HTTP_X_CHUNK_INDEX'] ?? -1);
$tot   = (int)($_SERVER['HTTP_X_CHUNK_TOTAL'] ?? -1);
if ($idx < 0 || $tot < 1 || $idx >= $tot) jfail(400, 'Indice blocco non valido');

$tmpDir = $VIDEO_BASE_DIR . '/.tmp';
if (!is_dir($tmpDir) && !@mkdir($tmpDir, 0755, true) && !is_dir($tmpDir)) jfail(500, 'Temp non creabile');
$key  = hash('sha256', $rel);
$part = $tmpDir . '/' . $key . '.part';
$nfile = $tmpDir . '/' . $key . '.n';

// Ordinamento rigoroso: si accetta il blocco solo se è quello atteso.
$have = ($idx === 0) ? 0 : (is_file($nfile) ? (int)file_get_contents($nfile) : -1);
if ($idx === 0) { @unlink($part); @unlink($nfile); }
elseif ($idx !== $have) jfail(409, 'Blocco fuori sequenza');

$data = file_get_contents('php://input');
if ($data === false) jfail(400, 'Corpo mancante');
$chunkLen = strlen($data);

$already = ($idx === 0) ? 0 : (is_file($part) ? filesize($part) : 0);
if ($already + $chunkLen > $size || $already + $chunkLen > $VIDEO_MAX) jfail(413, 'Supera la dimensione dichiarata');

$fh = fopen($part, $idx === 0 ? 'wb' : 'ab');
if (!$fh) jfail(500, 'Apertura temp fallita');
if (flock($fh, LOCK_EX)) { fwrite($fh, $data); fflush($fh); flock($fh, LOCK_UN); }
else { fclose($fh); jfail(500, 'Lock fallito'); }
fclose($fh);
file_put_contents($nfile, (string)($idx + 1));

// Ultimo blocco → sposta in posizione definitiva.
if ($idx === $tot - 1) {
  $final = filesize($part);
  if ($final !== $size) { @unlink($part); @unlink($nfile); jfail(400, 'Byte totali diversi dal dichiarato'); }
  $dir = dirname($dest);
  if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) { @unlink($part); jfail(500, 'Cartella non creabile'); }
  if (!@rename($part, $dest)) { @unlink($part); jfail(500, 'Spostamento fallito'); }
  @chmod($dest, 0644);
  @unlink($nfile);
  echo json_encode(['ok' => true, 'done' => true, 'bytes' => $final]);
  exit;
}

echo json_encode(['ok' => true, 'received' => $idx + 1, 'of' => $tot]);
