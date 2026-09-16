<?php
/**
 * Config + helper condivisi per l'hosting VIDEO su media.tuttoitalia.ch.
 * Incluso da video-upload.php e stream.php. NON è raggiungibile da solo (non produce output).
 *
 * Modello di fiducia: il gestionale (my.tuttoitalia.ch, su Vercel) FIRMA dei "ticket"
 * a tempo con HMAC-SHA256 e la chiave condivisa qui sotto; questi PHP li VERIFICANO.
 * Il browser non vede mai la chiave: riceve solo un ticket monouso, con scadenza,
 * legato a UN path preciso. Stessa chiave = stesso valore su Vercel (VIDEO_SIGN_SECRET).
 */

// La chiave DEVE combaciare con l'env VIDEO_SIGN_SECRET del gestionale su Vercel.
// NON è committata: vive in video-secret.php (caricato via FTPS, mai nel repo) oppure
// nell'env del server. Se manca, si FALLISCE CHIUSO (nessun ticket è valido) — mai un
// fallback hardcoded, che finirebbe nel controllo di versione e diventerebbe la master key.
@include __DIR__ . '/video-secret.php';   // definisce, se presente, la costante VIDEO_SIGN_SECRET
$VIDEO_SIGN_SECRET = getenv('VIDEO_SIGN_SECRET') ?: (defined('VIDEO_SIGN_SECRET') ? VIDEO_SIGN_SECRET : '');

$VIDEO_BASE_DIR = __DIR__ . '/video';               // radice dei file video
$VIDEO_BASE_URL = 'https://media.tuttoitalia.ch/video';
$VIDEO_MAX      = 2 * 1024 * 1024 * 1024;            // 2 GB per file
$VIDEO_ORIGINS  = ['https://my.tuttoitalia.ch', 'https://tuttoitalia-platform.vercel.app', 'http://localhost:3000', 'http://localhost:3007'];

// Estensioni video ammesse (l'area 'prot' non è mai servita direttamente da Apache).
function v_ext_ok($ext) { return in_array(strtolower($ext), ['mp4', 'webm', 'mov', 'm4v'], true); }
function v_ctype($ext) {
  switch (strtolower($ext)) {
    case 'webm': return 'video/webm';
    case 'mov':  return 'video/quicktime';
    case 'm4v':  return 'video/x-m4v';
    default:     return 'video/mp4';
  }
}

// Path relativo valido: SOLO  (pub|prot)/<nome>.<ext ammessa>. Il nome NON può contenere
// altri punti (niente doppie estensioni tipo evil.php.mp4) né '..' né sottocartelle: solo
// [A-Za-z0-9_-] (i nostri file sono uuid). L'estensione finale è nell'allowlist video.
function v_path_ok($rel) {
  if (!is_string($rel) || $rel === '' || strpos($rel, '..') !== false) return false;
  return (bool) preg_match('#^(pub|prot)/[A-Za-z0-9][A-Za-z0-9_-]{0,127}\.(mp4|webm|mov|m4v)$#', $rel);
}

function b64url_decode($s) {
  $s = strtr($s, '-_', '+/');
  $pad = strlen($s) % 4; if ($pad) $s .= str_repeat('=', 4 - $pad);
  return base64_decode($s, true);
}

/**
 * Verifica un ticket "payloadB64.sigB64" (HMAC-SHA256, base64url). Ritorna il payload
 * decodificato (array) se valido e non scaduto, altrimenti null. `op` atteso ('up'|'del')
 * per evitare che un ticket di upload valga come cancellazione e viceversa.
 */
function v_verify_ticket($ticket, $expectedOp) {
  global $VIDEO_SIGN_SECRET;
  if ($VIDEO_SIGN_SECRET === '' || strlen($VIDEO_SIGN_SECRET) < 16) return null; // fail closed: nessuna chiave, nessun ticket valido
  if (!is_string($ticket) || strpos($ticket, '.') === false) return null;
  list($body, $sig) = explode('.', $ticket, 2);
  $atteso = rtrim(strtr(base64_encode(hash_hmac('sha256', $body, $VIDEO_SIGN_SECRET, true)), '+/', '-_'), '=');
  if (!hash_equals($atteso, $sig)) return null;
  $json = b64url_decode($body);
  if ($json === false) return null;
  $p = json_decode($json, true);
  if (!is_array($p)) return null;
  if (($p['op'] ?? '') !== $expectedOp) return null;
  if (!isset($p['e']) || (int)$p['e'] < time()) return null;   // scaduto
  if (!isset($p['p']) || !v_path_ok($p['p'])) return null;
  return $p;
}

function v_cors($methods) {
  global $VIDEO_ORIGINS;
  $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
  $allow = in_array($origin, $VIDEO_ORIGINS, true) ? $origin : $VIDEO_ORIGINS[0];
  header('Access-Control-Allow-Origin: ' . $allow);
  header('Vary: Origin');
  header('Access-Control-Allow-Methods: ' . $methods);
  header('Access-Control-Allow-Headers: Content-Type, X-Video-Ticket, X-Chunk-Index, X-Chunk-Total');
  header('Access-Control-Max-Age: 600');
}
