<?php
// Estrae site.zip nella document root A LOTTI: ogni richiesta estrae `batch` file,
// così non si supera il limite di tempo della PHP di Hostpoint (l'estrazione in una
// sola richiesta di ~4000 file dava 503). Si chiama con ?k=...&start=0 e si ripete
// con lo `start` restituito finché non risponde "OK". Alla fine cancella lo zip.
if (($_GET['k'] ?? '') !== 'ttdeploy2026') { http_response_code(403); exit('no'); }
@set_time_limit(0);
@ignore_user_abort(true);

$dir = __DIR__;
// Ogni pubblicazione carica il SUO pacchetto (deploy-<run>-<tentativo>.zip, parametro z):
// con un solo site.zip, una "Pubblica articolo" partita durante una rebuild lo sostituiva e
// lo cancellava, e l'estrazione della rebuild falliva a meta' (EXTRACT_FAIL, 14.10.2026).
$nomeZip = (string)($_GET['z'] ?? 'site');
if (!preg_match('/^(site|deploy-[0-9]+-[0-9]+)$/', $nomeZip)) { http_response_code(400); exit('bad z'); }
$zip = $dir . '/' . $nomeZip . '.zip';
if (!file_exists($zip)) { echo 'NO_ZIP'; exit; }

$start = max(0, (int)($_GET['start'] ?? 0));
$batch = 1000;   // file per richiesta: alto quanto basta per finire in poche decine di lotti, ma lontano dal 503

$z = new ZipArchive;
if ($z->open($zip) !== TRUE) { echo 'OPEN_FAIL'; exit; }
$total = $z->numFiles;
$end = min($start + $batch, $total);

// ORDINE per non rompere mai il sito durante il deploy: PRIMA le risorse (js/css/
// immagini/font: nomi con hash, si aggiungono accanto alle vecchie senza toglierle),
// POI le pagine (.html, .txt RSC, .htaccess). Così ogni pagina online, vecchia o
// nuova, trova sempre i file che le servono. L'ordine è deterministico tra i lotti.
$pagina = function ($n) { return (bool)preg_match('/(\.html|\.txt|\.htaccess)$/i', $n); };
$risorse = []; $pagine = [];
for ($i = 0; $i < $total; $i++) {
  $n = $z->getNameIndex($i);
  if ($n === false) continue;
  if ($pagina($n)) $pagine[] = $n; else $risorse[] = $n;
}
$ordinati = array_merge($risorse, $pagine);
$total = count($ordinati);
$end = min($start + $batch, $total);
$names = array_slice($ordinati, $start, $end - $start);
$ok = empty($names) ? true : $z->extractTo($dir, $names);
$z->close();
if (!$ok) { echo 'EXTRACT_FAIL'; exit; }

if ($end >= $total) {
  // Deploy incrementale (scripts/solo-cambiati.mjs): l'elenco dei file online si aggiorna
  // SOLO ora che l'estrazione e' completa, mai a meta' di un deploy interrotto.
  if (file_exists($dir . '/_deploy-manifest.next.json')) @rename($dir . '/_deploy-manifest.next.json', $dir . '/deploy-manifest.json');
  // Solo tuttoitalia.de (build-de.mjs scrive _news-attive.json): gli articoli tolti
  // dall'edizione si spostano fuori dal sito, in ../tuttoitalia-de-orfani/, mai cancellati.
  // L'.htaccess li manda poi in 301 allo stesso articolo su www.
  $attive = @json_decode((string)@file_get_contents($dir . '/_news-attive.json'), true);
  if (is_array($attive) && count($attive) > 20 && is_dir($dir . '/news')) {
    $tieni = array_flip($attive);
    $orfani = dirname($dir) . '/tuttoitalia-de-orfani';
    foreach (scandir($dir . '/news') as $s) {
      if ($s === '.' || $s === '..' || isset($tieni[$s]) || !is_dir($dir . '/news/' . $s)) continue;
      @mkdir($orfani, 0755, true);
      @rename($dir . '/news/' . $s, $orfani . '/' . $s . '-' . date('Ymd'));
    }
  }
  @unlink($zip);
  // unzip.php NON si cancella piu': un'altra pubblicazione in corso potrebbe ancora usarlo.
  // Resta protetto dalla chiave; ogni deploy lo ricarica identico.
  echo 'OK ' . $total . ' files';
} else {
  echo 'NEXT ' . $end . ' ' . $total;
}
