<?php
// Estrae dal pacchetto zip i file elencati (uno per riga) nella cartella del sito.
// Solo da riga di comando: lo lancia deploy-estrai.sh, 8 copie in parallelo. ZipArchive trova
// ogni voce per nome, mentre unzip con migliaia di nomi li confrontava tutti con tutte le voci
// del pacchetto (100.000 pagine: 594 s invece di circa 200, 19.10.2026).
// Copia di /home/rofipade/bin/deploy-estrai-parte.php
if (PHP_SAPI !== 'cli' || $argc !== 4) { fwrite(STDERR, "uso: php deploy-estrai-parte.php <zip> <elenco> <cartella>\n"); exit(2); }
[, $zip, $elenco, $dir] = $argv;
$nomi = array_values(array_filter(array_map('rtrim', file($elenco)), 'strlen'));
$z = new ZipArchive;
if ($z->open($zip) !== true) { fwrite(STDERR, "pacchetto illeggibile\n"); exit(1); }
foreach (array_chunk($nomi, 500) as $parte) {
  if (!$z->extractTo($dir, $parte)) { fwrite(STDERR, "estrazione non riuscita\n"); exit(1); }
}
$z->close();
