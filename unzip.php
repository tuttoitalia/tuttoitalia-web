<?php
// Estrae site.zip nella document root e poi si autodistrugge (con lo zip).
if (($_GET['k'] ?? '') !== 'ttdeploy2026') { http_response_code(403); exit('no'); }
$dir = __DIR__;
$zip = $dir . '/site.zip';
if (!file_exists($zip)) { echo 'NO_ZIP'; exit; }
$z = new ZipArchive;
if ($z->open($zip) === TRUE) {
  $ok = $z->extractTo($dir);
  $n = $z->numFiles;
  $z->close();
  @unlink($zip);
  echo $ok ? ('OK ' . $n . ' files') : 'EXTRACT_FAIL';
  @unlink(__FILE__);
} else {
  echo 'OPEN_FAIL';
}
