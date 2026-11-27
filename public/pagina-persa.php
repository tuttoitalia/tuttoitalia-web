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
  // 3) Tag tolto (27.11.2026, 164 tag in Search Console): prima l'articolo che nell'indirizzo ha tutte le
  //    parole del tag (caffeonline-suisse -> l'articolo su Caffeonline in francese), fra piu' articoli il
  //    piu' corto; poi un tag vivo fatto solo di parole del tag tolto, almeno due (serena-brancale-italien
  //    -> serena-brancale). Una parola sola basta per l'articolo solo se lunga (6 lettere o piu').
  $mw = array_keys($mie);
  if ($mw && (count($mw) >= 2 || strlen((string) $mw[0]) >= 6)) {
    $meglio = null; $lung = PHP_INT_MAX;
    foreach (elencoDi('news') as $s) {
      $sue = parole($s);
      if (count($sue) < $lung && !array_diff_key($mie, $sue)) { $meglio = $s; $lung = count($sue); }
    }
    if ($meglio !== null) vai('news', $meglio);
  }
  if (count($mw) >= 2) {
    $meglio = null; $lung = 0;
    foreach ($elenco as $s) {
      if ($s === $slug) continue;
      $sue = parole($s);
      if (count($sue) >= 2 && count($sue) > $lung && !array_diff_key($sue, $mie)) { $meglio = $s; $lung = count($sue); }
    }
    if ($meglio !== null) vai($tipo, $meglio);
  }
  fine(410);
}
fine(404);

function elencoDi(string $tipo): array {
  $dir = __DIR__ . '/' . $tipo;
  $cache = sys_get_temp_dir() . '/tuttoitalia-elenco-' . $tipo . '.json';
  if (is_file($cache) && filemtime($cache) > time() - 3600 && filemtime($cache) > filemtime($dir)) {
    $e = json_decode((string) file_get_contents($cache), true);
    if (is_array($e)) return $e;
  }
  $e = [];
  foreach (glob($dir . '/*.html') ?: [] as $f) $e[] = basename($f, '.html');
  @file_put_contents($cache, json_encode($e));
  return $e;
}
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
