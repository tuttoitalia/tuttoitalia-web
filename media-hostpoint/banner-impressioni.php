<?php
// Ogni ora (crontab): somma le impressioni raccolte da media.tuttoitalia.ch/ad/impressioni.php nelle ore
// gia' chiuse e le manda al gestionale (POST my.tuttoitalia.ch/api/pubblico/banner, chiave x-cron-key in
// ~/bin/.cron-key). Se l'invio riesce il file dell'ora si cancella, altrimenti si ritenta all'ora dopo.
$dir = getenv('HOME') . '/banner-impr';
$chiave = trim((string)@file_get_contents(getenv('HOME') . '/bin/.cron-key'));
if (!$chiave || !is_dir($dir)) exit(0);
$ora = 'impr-' . gmdate('YmdH') . '.log';
foreach (glob($dir . '/impr-*.log') as $f) {
  if (basename($f) >= $ora) continue; // ora in corso: la prossima volta
  $somme = [];
  foreach (file($f, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $r) {
    $p = explode(' ', $r);
    if (count($p) === 2) { $k = $p[1] . '|' . $p[0]; $somme[$k] = ($somme[$k] ?? 0) + 1; }
  }
  $righe = [];
  foreach ($somme as $k => $n) { [$id, $min] = explode('|', $k); $righe[] = [$id, $min, $n]; }
  $ok = true;
  foreach (array_chunk($righe, 3000) as $pezzo) {
    $ch = curl_init('https://my.tuttoitalia.ch/api/pubblico/banner');
    curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode(['righe' => $pezzo]), CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 120,
      CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'x-cron-key: ' . $chiave]]);
    $res = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    echo gmdate('c') . ' ' . basename($f) . " $code $res\n";
    if ($code !== 200) { $ok = false; break; }
  }
  if ($ok) unlink($f); else break;
}
