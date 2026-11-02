<?php
// Prepara in anticipo le copie WebP delle foto delle gallerie (cron su fd-hostpoint, ogni 15 minuti).
// Copia di /home/rofipade/bin/scalda-foto.php: se lo modifichi qui, ricaricalo con
//   scp scripts/server/scalda-foto.php fd-hostpoint:bin/scalda-foto.php
//
// Perche' (02.11.2026): img.php crea la copia ridotta di una foto solo alla prima richiesta.
// Per una foto grande del visore (2000 px) ci vogliono 1-2 secondi e il server le fa una dopo
// l'altra: aprendo una galleria nuova (Laura Pausini, 39 foto) le foto arrivavano dopo 10-15
// secondi. Qui si chiedono a img.php, una alla volta, tutte le misure usate da griglia, visore e
// miniature per le gallerie cambiate dall'ultimo giro: il primo visitatore le trova gia' pronte.

$SITO = '/home/rofipade/www/tuttoitalia-web';
$CACHE = $SITO . '/img-cache';
$SEGNO = '/home/rofipade/deploy-estrai/scalda-foto.ultimo';
$MISURE = [160, 320, 480, 640, 960, 1600, 2000];   // griglia, miniature, visore (lib/img.ts)
$MAX_SECONDI = 13 * 60;                             // il giro dopo riprende da dove si e' fermato

$lock = fopen('/tmp/scalda-foto.lock', 'c');
if (!flock($lock, LOCK_EX | LOCK_NB)) exit(0);

$dal = is_file($SEGNO) ? filemtime($SEGNO) : time() - 30 * 86400;
$inizio = time();
$pagine = [];
foreach ([$SITO . '/foto', $SITO . '/de/foto', $SITO . '/fr/foto', $SITO . '/en/foto'] as $dir) {
  foreach (glob($dir . '/*.html') ?: [] as $f) if (filemtime($f) > $dal) $pagine[] = $f;
}

$url = [];
foreach ($pagine as $f) {
  preg_match_all('#https://media\.tuttoitalia\.ch/[^"\'\\\\\s<>?&]+\.(?:jpe?g|png|webp)#i', file_get_contents($f), $m);
  foreach ($m[0] as $u) if (strpos($u, '/banner/') === false) $url[$u] = true;
}

$fatte = 0; $finito = true;
foreach (array_keys($url) as $u) {
  foreach ($MISURE as $w) {
    if (is_file($CACHE . '/' . sha1($u) . '-' . $w . '-q90s.webp')) continue;
    if (time() - $inizio > $MAX_SECONDI) { $finito = false; break 2; }
    $ch = curl_init('https://www.tuttoitalia.ch/img.php?u=' . rawurlencode($u) . '&w=' . $w . '&v=3');
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 60, CURLOPT_USERAGENT => 'tuttoitalia-scalda/1.0']);
    curl_exec($ch); curl_close($ch);
    $fatte++;
  }
}
// il segno avanza solo a giro completo: altrimenti si riprendono le stesse pagine
if ($finito) touch($SEGNO, $inizio);
if ($fatte) echo date('Y-m-d H:i') . " pagine " . count($pagine) . ", foto " . count($url) . ", copie create $fatte" . ($finito ? '' : ' (continua)') . "\n";
