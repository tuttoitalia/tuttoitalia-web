<?php
// Link brevi di tuttoitalia.ch: /n/<codice> = articolo, /e/<codice> = evento (regola in .htaccess).
// Rimanda con un 301 alla pagina vera; la mappa codice -> pagina la scrive scripts/link-brevi.mjs
// a ogni build in link-brevi.php. Codice sconosciuto (o articolo non ancora online): home.
$t = isset($_GET['t']) ? (string) $_GET['t'] : '';
$c = isset($_GET['c']) ? strtolower((string) $_GET['c']) : '';
$mappa = @include __DIR__ . '/link-brevi.php';
$dove = (is_array($mappa) && isset($mappa[$t][$c])) ? $mappa[$t][$c] : null;
if (!$dove) {
  header('Cache-Control: no-store');
  header('Location: https://www.tuttoitalia.ch/', true, 302);
  exit;
}
// cache breve: se l'indirizzo della pagina cambia, il link breve segue entro un giorno
header('Cache-Control: public, max-age=86400');
header('Location: https://www.tuttoitalia.ch' . $dove, true, 301);
