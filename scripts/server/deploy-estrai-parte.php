<?php
// Estrae dal pacchetto zip i file elencati (uno per riga) nella cartella del sito.
// Solo da riga di comando: lo lancia deploy-estrai.sh, 8 copie in parallelo. ZipArchive trova
// ogni voce per nome, mentre unzip con migliaia di nomi li confrontava tutti con tutte le voci
// del pacchetto (100.000 pagine: 594 s invece di circa 200, 19.10.2026).
// Scrittura ATOMICA (03.11.2026): ogni file si scrive accanto con un nome temporaneo e poi si
// rinomina sopra quello vecchio. Con extractTo il file veniva svuotato e riscritto sul posto:
// chi apriva la home in quei secondi riceveva un HTML a metà (solo testata e foto della prima
// notizia, il resto bianco, visto su iPhone alle 09:50 a fine estrazione). rename() sullo
// stesso disco sostituisce il file in un colpo solo: il lettore vede o il vecchio o il nuovo.
// Copia di /home/rofipade/bin/deploy-estrai-parte.php
if (PHP_SAPI !== 'cli' || $argc !== 4) { fwrite(STDERR, "uso: php deploy-estrai-parte.php <zip> <elenco> <cartella>\n"); exit(2); }
[, $zip, $elenco, $dir] = $argv;
$nomi = array_values(array_filter(array_map('rtrim', file($elenco)), 'strlen'));
$z = new ZipArchive;
if ($z->open($zip) !== true) { fwrite(STDERR, "pacchetto illeggibile\n"); exit(1); }
$dir = rtrim($dir, '/');
$suffisso = '.estrai-' . getmypid();
foreach ($nomi as $nome) {
  // le cartelle le crea gia' deploy-estrai.sh (mkdir -p prima dell'estrazione)
  if (substr($nome, -1) === '/') { @mkdir("$dir/$nome", 0755, true); continue; }
  if (strpos($nome, '..') !== false) { fwrite(STDERR, "nome non valido: $nome\n"); exit(1); }
  $dest = "$dir/$nome";
  $tmp = $dest . $suffisso;
  $in = $z->getStream($nome);
  if (!$in) { fwrite(STDERR, "voce mancante: $nome\n"); exit(1); }
  if (!is_dir(dirname($dest))) @mkdir(dirname($dest), 0755, true);
  $out = fopen($tmp, 'wb');
  if (!$out) { fclose($in); fwrite(STDERR, "scrittura non riuscita: $nome\n"); exit(1); }
  $ok = stream_copy_to_stream($in, $out) !== false;
  fclose($in);
  $ok = fclose($out) && $ok;
  if (!$ok || !rename($tmp, $dest)) { @unlink($tmp); fwrite(STDERR, "estrazione non riuscita: $nome\n"); exit(1); }
  chmod($dest, 0644);
}
$z->close();
