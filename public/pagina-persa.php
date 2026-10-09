<?php
// Vecchi indirizzi /news/<slug> e /tags/<slug> che non esistono piu' (quasi sempre
// slug del vecchio Webflow). Ci arriva solo cio' che .htaccess non ha trovato come file.
//   - stesso slug con le dieresi scritte diverse (rueckkehr -> ruckkehr): 301
//   - tag: il tag esistente con (quasi) le stesse parole (the-kolors-komplex-zurich ->
//     the-kolors-at-komplex-zurich): 301. Almeno 3/4 delle parole in comune, se no
//     si finirebbe su un argomento diverso (italiano-in-svizzera -> vino-italiano-svizzera)
//   - niente di abbastanza simile: tag 410 (Google lo toglie), articolo 404
// L'elenco delle pagine si legge dalla cartella e si tiene in cache per un'ora.

$tipo = $_GET['t'] ?? '';
$slug = strtolower(trim((string) ($_GET['s'] ?? ''), '/'));
if (!in_array($tipo, ['news', 'tags'], true) || !preg_match('/^[a-z0-9-]{1,200}$/', $slug)) fine(404);

$dir = __DIR__ . '/' . $tipo;
$cache = sys_get_temp_dir() . '/tuttoitalia-elenco-' . $tipo . '.json';
$elenco = null;
if (is_file($cache) && filemtime($cache) > time() - 3600 && filemtime($cache) > filemtime($dir)) {
  $elenco = json_decode((string) file_get_contents($cache), true);
}
if (!is_array($elenco)) {
  $elenco = [];
  foreach (glob($dir . '/*.html') ?: [] as $f) $elenco[] = basename($f, '.html');
  @file_put_contents($cache, json_encode($elenco));
}
$esiste = array_flip($elenco);

// 1) Dieresi: Webflow scriveva ue/oe/ae, il sito nuovo u/o/a (e viceversa)
foreach ([strtr($slug, ['ue' => 'u', 'oe' => 'o', 'ae' => 'a']), $slug] as $prova) {
  if ($prova !== $slug && isset($esiste[$prova])) vai($tipo, $prova);
}
$chiave = chiave($slug);
foreach ($elenco as $s) if ($s !== $slug && chiave($s) === $chiave) vai($tipo, $s);

// 2) Solo per i tag: il piu' simile per parole. Fra i candidati vince prima una pagina
//    che Google puo' indicizzare (i tag con pochi articoli sono noindex), poi la piu' simile.
if ($tipo === 'tags') {
  $mie = parole($slug);
  $candidati = [];
  if ($mie) foreach ($elenco as $s) {
    $sue = parole($s);
    if (!$sue) continue;
    $comuni = count(array_intersect_key($mie, $sue));
    if ($comuni < min(2, count($mie))) continue;
    $p = $comuni / count($mie + $sue);
    if ($p >= 0.75) $candidati[] = [$s, $p, count($sue) - $comuni];
  }
  usort($candidati, fn($a, $b) => [$b[1], $a[2], strlen($a[0])] <=> [$a[1], $b[2], strlen($b[0])]);
  foreach (array_slice($candidati, 0, 8) as [$s]) if (indicizzabile($dir . '/' . $s . '.html')) vai($tipo, $s);
  if ($candidati) vai($tipo, $candidati[0][0]);
  fine(410);
}
fine(404);

function chiave(string $s): string {
  return str_replace('-', '', strtr($s, ['ue' => 'u', 'oe' => 'o', 'ae' => 'a']));
}
function parole(string $s): array {
  static $vuote = ['a', 'al', 'alla', 'at', 'au', 'aux', 'im', 'in', 'di', 'de', 'del', 'della', 'du', 'des', 'd', 'l',
    'le', 'la', 'les', 'il', 'i', 'e', 'et', 'and', 'und', 'of', 'von', 'the', 'der', 'die', 'das', 'en', 'con', 'with', 'mit'];
  $out = [];
  foreach (explode('-', strtr($s, ['ue' => 'u', 'oe' => 'o', 'ae' => 'a'])) as $w) {
    if ($w === '' || in_array($w, $vuote, true) || preg_match('/^[0-9a-f]{5}$/', $w) && preg_match('/[0-9]/', $w)) continue;
    // singolare/plurale e maschile/femminile insieme: italiano/italiani, concerto/concerti
    $out[strlen($w) > 4 ? preg_replace('/[aeio]$/', '', $w) : $w] = true;
  }
  return $out;
}
function indicizzabile(string $file): bool {
  $h = @file_get_contents($file, false, null, 0, 20000);
  return $h !== false && !preg_match('/<meta name="robots" content="noindex/', $h);
}
function vai(string $tipo, string $slug): void {
  header('Location: https://www.tuttoitalia.ch/' . $tipo . '/' . $slug, true, 301);
  exit;
}
function fine(int $codice): void {
  http_response_code($codice);
  header('Content-Type: text/html; charset=utf-8');
  readfile(__DIR__ . '/404.html');
  exit;
}
