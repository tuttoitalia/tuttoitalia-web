<?php
/**
 * Caricamenti del gestionale (my.tuttoitalia.ch) su media.tuttoitalia.ch (21.10.2026).
 *
 * Prima le foto caricate nel gestionale finivano in Supabase Storage e ogni visualizzazione
 * consumava egress Supabase. Ora il gestionale le manda qui; se questo ricevitore non
 * risponde, il gestionale ripiega su Supabase (src/lib/media-upload.ts).
 *
 *   POST https://media.tuttoitalia.ch/upload-gestionale.php
 *   Header: Authorization: Bearer <MEDIA_UPLOAD_TOKEN>   (variabile su Vercel)
 *           X-Media-Path: <bucket>/<percorso>.<est>       (es. web-media/2026/10/123-foto.jpg)
 *   Body:   i byte del file
 *   Risposta: {"ok":true,"url":"https://media.tuttoitalia.ch/supabase/<bucket>/<percorso>"}
 *
 * I file vanno sotto supabase/<bucket>/, la stessa struttura delle foto copiate da Supabase:
 * un indirizzo resta valido qualunque sia la strada da cui e' arrivato il file.
 * Sul server c'e' solo l'impronta sha256 della chiave (upload-secret.php, non raggiungibile
 * dal web per la regola in .htaccess).
 */

umask(022); // cartelle 755 e file 644: con l'umask del server Apache rispondeva 403
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function fail($code, $msg) { http_response_code($code); echo json_encode(['ok' => false, 'error' => $msg]); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail(405, 'Solo POST');

$impronta = @include __DIR__ . '/upload-secret.php';
if (!is_string($impronta) || strlen($impronta) !== 64) fail(500, 'Ricevitore non configurato');
$hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
$dato = (stripos($hdr, 'Bearer ') === 0) ? substr($hdr, 7) : ($_SERVER['HTTP_X_MEDIA_TOKEN'] ?? '');
if (strlen($dato) < 32 || !hash_equals($impronta, hash('sha256', $dato))) fail(401, 'Token non valido');

$BUCKET_OK = ['web-media', 'campaign-assets', 'banner', 'locandine', 'eventi', 'eventi-archivio', 'articoli', 'concorsi', 'collaboratori'];
$path = ltrim(str_replace('\\', '/', (string) ($_SERVER['HTTP_X_MEDIA_PATH'] ?? '')), '/');
if ($path === '' || strpos($path, '..') !== false || !preg_match('#^[A-Za-z0-9][A-Za-z0-9/_.\-]{0,299}$#', $path)) fail(400, 'Percorso non valido');
$bucket = explode('/', $path, 2)[0];
if (!in_array($bucket, $BUCKET_OK, true) || substr_count($path, '/') < 1) fail(400, 'Cartella non ammessa');
// solo immagini e video: mai script eseguibili sul server
if (!preg_match('#\.(webp|avif|jpe?g|png|gif|mp4|webm)$#i', $path)) fail(400, 'Estensione non ammessa');

$MAX = 50 * 1024 * 1024;
$data = file_get_contents('php://input', false, null, 0, $MAX + 1);
if ($data === false || strlen($data) === 0) fail(400, 'File mancante');
if (strlen($data) > $MAX) fail(413, 'File troppo grande');

$dest = __DIR__ . '/supabase/' . $path;
$dir = dirname($dest);
if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) fail(500, 'Creazione cartella fallita');
$tmp = $dest . '.tmp' . bin2hex(random_bytes(4));
if (file_put_contents($tmp, $data, LOCK_EX) === false || !@rename($tmp, $dest)) {
  @unlink($tmp);
  fail(500, 'Scrittura fallita');
}
@chmod($dest, 0644);

$url = 'https://media.tuttoitalia.ch/supabase/' . implode('/', array_map('rawurlencode', explode('/', $path)));
echo json_encode(['ok' => true, 'url' => $url, 'bytes' => strlen($data)]);
