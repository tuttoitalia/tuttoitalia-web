<?php
// Impressioni dei banner di tuttoitalia.ch (23.11.2026): il sito manda qui gli id dei banner visti
// (lib/banner-impressioni.ts, ?ids=a,b,c) invece che all'ad-server su Vercel. Si aggiunge una riga
// "minuto id" per banner in un file per ora fuori dal sito (~/banner-impr/); ogni ora
// ~/bin/banner-impressioni.php le somma e le manda al gestionale (POST /api/pubblico/banner).
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Cache-Control: no-store');
$ids = array_slice(array_filter(explode(',', (string)($_GET['ids'] ?? '')), function ($s) {
  return preg_match('/^[0-9a-f-]{36}$/i', $s);
}), 0, 30);
if ($ids) {
  $dir = dirname(__DIR__, 3) . '/banner-impr';
  if (!is_dir($dir)) @mkdir($dir, 0700, true);
  $min = gmdate('Y-m-d\TH:i:00\Z');
  $righe = '';
  foreach ($ids as $id) $righe .= $min . ' ' . strtolower($id) . "\n";
  @file_put_contents($dir . '/impr-' . gmdate('YmdH') . '.log', $righe, FILE_APPEND | LOCK_EX);
}
echo '{"ok":true}';
