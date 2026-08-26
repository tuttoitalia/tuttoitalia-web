<?php
/**
 * Ricevitore media Tuttoitalia — da caricare nel docroot di media.tuttoitalia.ch (Hostpoint).
 *
 * Riceve un file via HTTP POST (token-auth), lo salva sotto questa cartella e ritorna
 * l'URL pubblico. Sostituisce il CDN Webflow: gli script/gestionale caricano qui le
 * immagini e riscrivono gli URL nel DB. Nessun FTPS da serverless (Hostpoint lo blocca):
 * si passa da HTTP con token, come per le gallerie conisvizzera.
 *
 * Uso:
 *   POST https://media.tuttoitalia.ch/receiver.php
 *   Header: Authorization: Bearer <MEDIA_TOKEN>   (oppure X-Media-Token)
 *           X-Media-Path: articoli/2026/08/<hash>.webp   (oppure campo POST 'path')
 *   Body:   file multipart 'file'  OPPURE  corpo raw (i byte dell'immagine)
 *   Risposta: {"ok":true,"url":"https://media.tuttoitalia.ch/articoli/2026/08/<hash>.webp","bytes":12345}
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// ── CONFIG ────────────────────────────────────────────────────────────────────
// Imposta il token: o via SetEnv MEDIA_TOKEN nell'.htaccess, o cambiando la stringa qui.
$TOKEN    = getenv('MEDIA_TOKEN') ?: 'CAMBIA-QUESTO-TOKEN-CON-UNA-STRINGA-LUNGA-CASUALE';
$BASE_DIR = __DIR__;                         // docroot di media.tuttoitalia.ch
$BASE_URL = 'https://media.tuttoitalia.ch';  // dominio pubblico
$MAX      = 30 * 1024 * 1024;                // 30 MB per file

function fail($code, $msg) { http_response_code($code); echo json_encode(['ok' => false, 'error' => $msg]); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail(405, 'Solo POST');

// ── AUTENTICAZIONE (confronto a tempo costante) ───────────────────────────────
$hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
$provided = (stripos($hdr, 'Bearer ') === 0) ? substr($hdr, 7) : ($_SERVER['HTTP_X_MEDIA_TOKEN'] ?? '');
if ($TOKEN === '' || strlen($provided) < 16 || !hash_equals($TOKEN, $provided)) fail(401, 'Token non valido');

// ── PATH DI DESTINAZIONE (validato: niente traversal) ─────────────────────────
$path = $_POST['path'] ?? ($_SERVER['HTTP_X_MEDIA_PATH'] ?? '');
$path = ltrim(str_replace('\\', '/', $path), '/');
if ($path === '' || strpos($path, '..') !== false || !preg_match('#^[A-Za-z0-9][A-Za-z0-9/_.\-]{0,199}$#', $path)) {
  fail(400, 'Path non valido');
}
// solo estensioni immagine/video ammesse
if (!preg_match('#\.(webp|avif|jpe?g|png|gif|svg|mp4|webm)$#i', $path)) fail(400, 'Estensione non ammessa');

// ── CONTENUTO (multipart 'file' oppure body raw) ──────────────────────────────
if (!empty($_FILES['file']['tmp_name']) && is_uploaded_file($_FILES['file']['tmp_name'])) {
  if (($_FILES['file']['size'] ?? 0) > $MAX) fail(413, 'File troppo grande');
  $data = file_get_contents($_FILES['file']['tmp_name']);
} else {
  $data = file_get_contents('php://input');
}
if ($data === false || strlen($data) === 0) fail(400, 'File mancante');
if (strlen($data) > $MAX) fail(413, 'File troppo grande');

// ── SCRITTURA ATOMICA ─────────────────────────────────────────────────────────
$dest = $BASE_DIR . '/' . $path;
$dir  = dirname($dest);
if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) fail(500, 'Creazione cartella fallita');
$tmp = $dest . '.tmp' . bin2hex(random_bytes(4));
if (file_put_contents($tmp, $data, LOCK_EX) === false || !@rename($tmp, $dest)) {
  @unlink($tmp);
  fail(500, 'Scrittura fallita');
}
@chmod($dest, 0644);

echo json_encode(['ok' => true, 'url' => $BASE_URL . '/' . $path, 'bytes' => strlen($data)]);
