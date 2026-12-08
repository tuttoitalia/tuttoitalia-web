<?php
// Casella delle foto dal telefono (Cirano, 07.12.2026).
// Il Comando Rapido «Carica su Tuttoitalia» dell'iPhone manda qui ogni foto o video scelto nell'app Foto
// (Condividi), senza browser e senza limiti di numero. Il gestionale poi elenca la casella e importa
// le foto nell'articolo. La chiave t e' derivata dalla chiave di firma dei video (stessa su Vercel).
//   POST ?t=CHIAVE              corpo = il file (foto HEIC/JPEG/PNG o video MOV/MP4)
//   GET  ?t=CHIAVE&op=elenco    elenco dei file in casella
//   POST ?t=CHIAVE&op=togli     corpo JSON {"nomi":[...]}: toglie i file importati

require __DIR__ . '/video-config.php';
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Cache-Control: no-store');

function esci($code, $dati) { http_response_code($code); echo json_encode($dati); exit; }
// Copia ridotta (circa 200 KB) preparata all'arrivo, in una sottocartella nascosta all'elenco
function ridotta($dir, $nome) { return $dir . '/.ridotte/' . preg_replace('#\.[a-z0-9]+$#', '', $nome) . '.jpg'; }

if ($VIDEO_SIGN_SECRET === '' || strlen($VIDEO_SIGN_SECRET) < 16) esci(500, ['error' => 'Chiave non configurata']);
$chiave = substr(hash_hmac('sha256', 'casella-telefono', $VIDEO_SIGN_SECRET), 0, 32);
if (!hash_equals($chiave, (string)($_GET['t'] ?? ''))) esci(401, ['error' => 'Chiave non valida']);

$dir = $VIDEO_BASE_DIR . '/casella';
$url = $VIDEO_BASE_URL . '/casella';
if (!is_dir($dir)) @mkdir($dir, 0755, true);
$op = $_GET['op'] ?? '';

if ($op === 'elenco') {
  $out = [];
  foreach (glob($dir . '/*.{jpg,png,mov,mp4}', GLOB_BRACE) ?: [] as $f) {
    $out[] = ['nome' => basename($f), 'url' => $url . '/' . basename($f), 'quando' => filemtime($f), 'byte' => filesize($f)];
  }
  usort($out, fn($a, $b) => strcmp($a['nome'], $b['nome']));
  esci(200, ['ok' => true, 'file' => $out]);
}

if ($op === 'togli') {
  $b = json_decode(file_get_contents('php://input'), true);
  $n = 0;
  foreach ((array)($b['nomi'] ?? []) as $nome) {
    if (preg_match('#^[0-9a-z-]+\.(jpg|png|mov|mp4)$#', (string)$nome) && is_file("$dir/$nome")) { @unlink("$dir/$nome"); @unlink(ridotta($dir, $nome)); $n++; }
  }
  esci(200, ['ok' => true, 'tolti' => $n]);
}

// Importazione in blocco (08.12.2026): corpo JSON {"nomi":[...],"ridotte":true}. Ogni file esce dalla casella
// e va tra i file degli articoli; con ridotte=true per le foto si prende la copia gia' ridotta all'arrivo.
if ($op === 'importa') {
  $b = json_decode(file_get_contents('php://input'), true);
  $fotoDir = $VIDEO_BASE_DIR . '/foto';
  if (!is_dir($fotoDir)) @mkdir($fotoDir, 0755, true);
  $urls = [];
  foreach ((array)($b['nomi'] ?? []) as $nome) {
    $nome = (string)$nome;
    if (!preg_match('#^[0-9a-z-]+\.(jpg|png|mov|mp4)$#', $nome) || !is_file("$dir/$nome")) continue;
    $r = ridotta($dir, $nome);
    if (!empty($b['ridotte']) && is_file($r)) {
      $dest = preg_replace('#\.[a-z0-9]+$#', '', $nome) . '-200kb.jpg';
      if (@rename($r, "$fotoDir/$dest")) { @unlink("$dir/$nome"); $urls[$nome] = $VIDEO_BASE_URL . '/foto/' . $dest; continue; }
    }
    @unlink($r);
    if (@rename("$dir/$nome", "$fotoDir/$nome")) $urls[$nome] = $VIDEO_BASE_URL . '/foto/' . $nome;
  }
  esci(200, ['ok' => true, 'url' => $urls]);
}

// I video importati escono dalla casella e restano su media come file dell'articolo
if ($op === 'sposta') {
  $nome = (string)($_GET['nome'] ?? '');
  if (!preg_match('#^[0-9a-z-]+\.(jpg|png|mov|mp4)$#', $nome) || !is_file("$dir/$nome")) esci(404, ['error' => 'File non trovato']);
  $fotoDir = $VIDEO_BASE_DIR . '/foto';
  if (!is_dir($fotoDir)) @mkdir($fotoDir, 0755, true);
  if (!@rename("$dir/$nome", "$fotoDir/$nome")) esci(500, ['error' => 'Spostamento fallito']);
  esci(200, ['ok' => true, 'url' => $VIDEO_BASE_URL . '/foto/' . $nome]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') esci(405, ['error' => 'Solo POST']);

// Il file puo' arrivare come corpo intero o come campo di un modulo
$tmp = null;
if (!empty($_FILES)) { $primo = reset($_FILES); if (!empty($primo['tmp_name']) && is_uploaded_file($primo['tmp_name'])) $tmp = $primo['tmp_name']; }
if (!$tmp) {
  $tmp = tempnam(sys_get_temp_dir(), 'cas');
  $in = fopen('php://input', 'rb'); $out = fopen($tmp, 'wb');
  stream_copy_to_stream($in, $out); fclose($in); fclose($out);
}
$size = filesize($tmp);
if ($size < 100) esci(400, ['error' => 'File vuoto']);

// Tipo dai primi byte, non dal nome
$testa = file_get_contents($tmp, false, null, 0, 32);
$ext = null;
if (substr($testa, 0, 3) === "\xFF\xD8\xFF") $ext = 'jpg';
elseif (substr($testa, 0, 8) === "\x89PNG\r\n\x1a\n") $ext = 'png';
elseif (substr($testa, 4, 4) === 'ftyp') {
  $marca = substr($testa, 8, 4);
  if (in_array($marca, ['heic', 'heix', 'hevc', 'mif1', 'msf1', 'heim', 'heis'], true)) $ext = 'heic';
  elseif ($marca === 'qt  ') $ext = 'mov';
  else $ext = 'mp4';
}
if (!$ext) esci(415, ['error' => 'Formato non riconosciuto']);

$nome = date('Ymd-His') . '-' . bin2hex(random_bytes(6));
if ($ext === 'heic') {
  $dest = "$dir/$nome.jpg";
  @shell_exec('magick ' . escapeshellarg($tmp) . ' -auto-orient -quality 92 ' . escapeshellarg($dest) . ' 2>&1');
  @unlink($tmp);
  if (!is_file($dest) || filesize($dest) < 100) esci(500, ['error' => 'Conversione HEIC fallita']);
} else {
  $dest = "$dir/$nome.$ext";
  if (!@rename($tmp, $dest) && !@copy($tmp, $dest)) esci(500, ['error' => 'Salvataggio fallito']);
  @unlink($tmp);
}
@chmod($dest, 0644);
if ($ext !== 'mov' && $ext !== 'mp4') {
  if (!is_dir("$dir/.ridotte")) @mkdir("$dir/.ridotte", 0755, true);
  $r = ridotta($dir, basename($dest));
  @shell_exec('magick ' . escapeshellarg($dest) . ' -auto-orient -resize 2400x2400\> -strip -define jpeg:extent=200kb ' . escapeshellarg($r) . ' 2>&1');
  if (is_file($r)) @chmod($r, 0644);
}
esci(200, ['ok' => true, 'nome' => basename($dest)]);
