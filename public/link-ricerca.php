<?php
// Link brevi delle ricerche nel calendario eventi (28.10.2026): tuttoitalia.ch/r/<nome> (regola in .htaccess).
// I dati li tiene il gestionale (Regia del sito > Link brevi; tuttoitalia-platform lib/link-ricerca.ts) e
// arrivano da GET my.tuttoitalia.ch/api/pubblico/link-ricerca?nome=, con una copia sul server per 5 minuti.
// - WhatsApp, Facebook, Telegram e gli altri che preparano l'anteprima: pagina con titolo, descrizione e
//   foto scelti nel gestionale (og:*), poi rimando alla ricerca.
// - Le persone: 302 diretto alla ricerca su www.tuttoitalia.ch.
// Nome sconosciuto: pagina Eventi.
$nome = isset($_GET['c']) ? strtolower((string) $_GET['c']) : '';
$casa = 'https://www.tuttoitalia.ch/eventi';
if (!preg_match('/^[a-z0-9-]{1,60}$/', $nome)) { header('Location: ' . $casa, true, 302); exit; }

$cartella = sys_get_temp_dir() . '/tt-link-ricerca';
if (!is_dir($cartella)) @mkdir($cartella, 0700, true);
$copia = $cartella . '/' . $nome . '.json';
$dati = null;
if (is_file($copia) && time() - filemtime($copia) < 300) $dati = json_decode((string) @file_get_contents($copia), true);
if (!is_array($dati)) {
  $ctx = stream_context_create(['http' => ['timeout' => 4, 'ignore_errors' => true, 'header' => "User-Agent: tuttoitalia-link-ricerca\r\n"]]);
  $risposta = @file_get_contents('https://my.tuttoitalia.ch/api/pubblico/link-ricerca?nome=' . rawurlencode($nome), false, $ctx);
  $nuovi = $risposta ? json_decode($risposta, true) : null;
  if (is_array($nuovi) && isset($nuovi['url'])) { $dati = $nuovi; @file_put_contents($copia, json_encode($dati)); }
  elseif (is_array($nuovi) && isset($nuovi['error']) && is_file($copia)) { @unlink($copia); $dati = null; }
  elseif (is_file($copia)) $dati = json_decode((string) @file_get_contents($copia), true); // gestionale non raggiungibile: l'ultima copia
}
if (!is_array($dati) || !isset($dati['url']) || !preg_match('#^/[^/]#', (string) $dati['url'])) {
  header('Cache-Control: no-store');
  header('Location: ' . $casa, true, 302);
  exit;
}
$dove = 'https://www.tuttoitalia.ch' . $dati['url'];
$ua = isset($_SERVER['HTTP_USER_AGENT']) ? (string) $_SERVER['HTTP_USER_AGENT'] : '';
$anteprima = preg_match('/WhatsApp|facebookexternalhit|Facebot|Twitterbot|TelegramBot|Slackbot|LinkedInBot|Discordbot|SkypeUriPreview|Applebot|Googlebot|bingbot|Pinterest|vkShare|redditbot|Iframely|Embedly|Signal|Viber|Line\/|preview/i', $ua);
if (!$anteprima) {
  header('Cache-Control: private, max-age=300');
  header('Location: ' . $dove, true, 302);
  exit;
}
$h = function ($s) { return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8'); };
$titolo = isset($dati['titolo']) ? $dati['titolo'] : 'tuttoitalia.ch';
$desc = isset($dati['descrizione']) ? $dati['descrizione'] : '';
$foto = isset($dati['foto']) && preg_match('#^https://#', (string) $dati['foto']) ? $dati['foto'] : '';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: public, max-age=300');
header('X-Robots-Tag: noindex');
?><!doctype html>
<html lang="it"><head><meta charset="utf-8">
<title><?= $h($titolo) ?></title>
<meta name="robots" content="noindex">
<meta name="description" content="<?= $h($desc) ?>">
<link rel="canonical" href="<?= $h($dove) ?>">
<meta property="og:type" content="website">
<meta property="og:site_name" content="tuttoitalia.ch">
<meta property="og:title" content="<?= $h($titolo) ?>">
<meta property="og:description" content="<?= $h($desc) ?>">
<meta property="og:url" content="https://tuttoitalia.ch/r/<?= $h($nome) ?>">
<?php if ($foto): ?><meta property="og:image" content="<?= $h($foto) ?>">
<meta property="og:image:secure_url" content="<?= $h($foto) ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="<?= $h($foto) ?>">
<?php endif; ?><meta name="twitter:title" content="<?= $h($titolo) ?>">
<meta name="twitter:description" content="<?= $h($desc) ?>">
<meta http-equiv="refresh" content="0;url=<?= $h($dove) ?>">
</head><body><p><a href="<?= $h($dove) ?>"><?= $h($titolo) ?></a></p></body></html>
