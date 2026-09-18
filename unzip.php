<?php
// Estrae site.zip nella document root A LOTTI: ogni richiesta estrae `batch` file,
// così non si supera il limite di tempo della PHP di Hostpoint (l'estrazione in una
// sola richiesta di ~4000 file dava 503). Si chiama con ?k=...&start=0 e si ripete
// con lo `start` restituito finché non risponde "OK". Alla fine si autodistrugge
// insieme allo zip.
if (($_GET['k'] ?? '') !== 'ttdeploy2026') { http_response_code(403); exit('no'); }
@set_time_limit(0);
@ignore_user_abort(true);

$dir = __DIR__;
$zip = $dir . '/site.zip';
if (!file_exists($zip)) { echo 'NO_ZIP'; exit; }

$start = max(0, (int)($_GET['start'] ?? 0));
$batch = 1000;   // file per richiesta: alto quanto basta per finire in poche decine di lotti, ma lontano dal 503

$z = new ZipArchive;
if ($z->open($zip) !== TRUE) { echo 'OPEN_FAIL'; exit; }
$total = $z->numFiles;
$end = min($start + $batch, $total);

$names = [];
for ($i = $start; $i < $end; $i++) {
  $n = $z->getNameIndex($i);
  if ($n !== false) $names[] = $n;
}
$ok = empty($names) ? true : $z->extractTo($dir, $names);
$z->close();
if (!$ok) { echo 'EXTRACT_FAIL'; exit; }

if ($end >= $total) {
  @unlink($zip);
  @unlink(__FILE__);
  echo 'OK ' . $total . ' files';
} else {
  echo 'NEXT ' . $end . ' ' . $total;
}
