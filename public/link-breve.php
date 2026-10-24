<?php
// Link brevi di tuttoitalia.ch: /n/<codice> = articolo, /e/<codice> = evento (regola in .htaccess).
// Rimanda con un 301 alla pagina vera; la mappa codice -> pagina la scrive scripts/link-brevi.mjs
// a ogni build in link-brevi.php. Codice sconosciuto (o articolo non ancora online): home.
$t = isset($_GET['t']) ? (string) $_GET['t'] : '';
$c = isset($_GET['c']) ? strtolower((string) $_GET['c']) : '';
$mappa = @include __DIR__ . '/link-brevi.php';
// prima i nomi (tuttoitalia.ch/e/mr-rain, validi con /e/ e con /n/): portano alla pagina piu' nuova con quel
// nome, che puo' cambiare, quindi 302 con cache breve. Poi i codici automatici, fissi: 301.
if (is_array($mappa) && ($t === 'e' || $t === 'n') && isset($mappa['a'][$c])) {
  header('Cache-Control: public, max-age=600');
  header('Location: https://www.tuttoitalia.ch' . $mappa['a'][$c], true, 302);
  exit;
}
$dove = (is_array($mappa) && isset($mappa[$t][$c])) ? $mappa[$t][$c] : null;
if (!$dove) {
  header('Cache-Control: no-store');
  header('Location: https://www.tuttoitalia.ch/', true, 302);
  exit;
}
// cache breve: se l'indirizzo della pagina cambia, il link breve segue entro un giorno
header('Cache-Control: public, max-age=86400');
header('Location: https://www.tuttoitalia.ch' . $dove, true, 301);
