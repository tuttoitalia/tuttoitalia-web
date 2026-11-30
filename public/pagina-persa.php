<?php
// Vecchi indirizzi /news/<slug> e /tags/<slug> che non esistono piu' (quasi sempre
// slug del vecchio Webflow). Ci arriva solo cio' che .htaccess non ha trovato come file.
//   - stesso slug con le dieresi scritte diverse (rueckkehr -> ruckkehr): 301
//   - tag: il tag esistente con (quasi) le stesse parole (the-kolors-komplex-zurich ->
//     the-kolors-at-komplex-zurich): 301. Almeno 3/4 delle parole in comune, se no
//     si finirebbe su un argomento diverso (italiano-in-svizzera -> vino-italiano-svizzera)
//   - niente di abbastanza simile: tag 410 (Google lo toglie), articolo 404
// L'elenco delle pagine si legge dalla cartella e si tiene in cache per un'ora.

// Se lo script si interrompe per un errore fatale (memoria, tempo, file letto a meta'), Google deve
// ricevere comunque il 410 o il 404 della pagina mancante e non un 500: Search Console aveva
// /tags/maeci-en-italie e /tags/italea-en-italie fra gli errori del server (5 e 27.11.2026).
register_shutdown_function(function () {
  $e = error_get_last();
  if ($e && in_array($e['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true) && !headers_sent()) {
    http_response_code(in_array($_GET['t'] ?? '', ['tags', 'eventi'], true) ? 410 : 404);
    header('Content-Type: text/html; charset=utf-8');
    @readfile(__DIR__ . '/404.html');
  }
});

$tipo = $_GET['t'] ?? '';
$slug = strtolower(trim((string) ($_GET['s'] ?? ''), '/'));
if (!in_array($tipo, ['news', 'tags', 'eventi'], true) || !preg_match('/^[a-z0-9-]{1,200}$/', $slug)) fine(404);
if ($tipo === 'eventi') cercaEvento($slug, (string) ($_GET['l'] ?? ''));

// 0) Tag di Webflow tolti che erano legati a un articolo ancora online (30.11.2026: 39 dei 106 tag Webflow in 410 di
//    Search Console, per esempio alberghi-diffusi -> l'articolo su Borgoterra): la mappa content/tag-rimandati.json,
//    copiata qui da scripts/genera-redirect.mjs, li manda al loro articolo, gia' scelto nella lingua del tag. Viene
//    prima della ricerca per parole perche' e' l'articolo a cui il tag era legato davvero. Un tag che ha la sua pagina
//    non arriva qui (.htaccess serve il file), quindi la mappa vale solo per indirizzi gia' morti.
if ($tipo === 'tags') {
  $mappa = json_decode((string) @file_get_contents(__DIR__ . '/tag-rimandati.json'), true);
  $art = is_array($mappa) ? ($mappa[$slug] ?? null) : null;
  if (is_string($art) && preg_match('/^[a-z0-9-]{1,200}$/', $art) && is_file(__DIR__ . '/news/' . $art . '.html')) vai('news', $art);
}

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

// 1-bis) Link troncato a meta' (30.11.2026, /news/jazz-paolo-fresu-omar-sosa-in): la pagina il cui indirizzo
//     comincia cosi'. Fra piu' traduzioni dello stesso articolo vince la piu' corta. Anche il trattino finale
//     rimasto da un taglio (/tags/marco-mengoni-zurich-) porta alla pagina senza.
$senzaTrattino = rtrim($slug, '-');
if ($senzaTrattino !== $slug && isset($esiste[$senzaTrattino])) vai($tipo, $senzaTrattino);
if ($tipo === 'news' && strlen($senzaTrattino) >= 15) {
  $pref = array_values(array_filter($elenco, fn($s) => str_starts_with($s, $senzaTrattino . '-')));
  if ($pref) { usort($pref, fn($a, $b) => strlen($a) <=> strlen($b)); vai($tipo, $pref[0]); }
}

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

// Schede evento che non esistono con quell'indirizzo (30.11.2026, 404 di Search Console). Quasi sempre la
// stessa scheda e' online con un indirizzo un po' diverso: citta' in un'altra lingua (zurigo/zurich,
// norimberga/nurnberg, briga/brig, vienna/wien), sala o cantone in piu' (dietlikon-zh, arena-di-mendrisio)
// oppure link troncato a meta' dell'anno (-17-dicembre-202). Si cerca la scheda con la stessa data e le stesse
// parole; poi, per gli eventi spostati, quella con le stesse identiche parole e la data piu' vicina; se no 410.
// Gli indirizzi con la data numerica (-2026-10-22) restano fuori: l'.htaccess li gira sul formato con il mese
// in lettere, quindi rimandarci creerebbe un giro senza fine.
function cercaEvento(string $slug, string $lang): void {
  $lang = in_array($lang, ['de', 'fr', 'en'], true) ? $lang : '';
  $q = evento($slug);
  if (!$q['parole']) fine(410);
  $vivi = [];
  foreach (elencoDi('eventi') as $v) {
    if (preg_match('/-\d{4}-\d{2}-\d{2}(-\d+)?$/', $v)) continue;
    $e = evento($v);
    if ($e['data'] !== null) $vivi[$v] = $e;
  }
  $cand = [];
  foreach ($vivi as $v => $e) {
    if ($q['data'] !== null) {
      if ($e['data'] !== $q['data']) continue;
    } elseif ($q['parz'] !== null) {
      [$g, $m, $anno] = $q['parz'];
      if (substr($e['data'], 5) !== sprintf('%02d-%02d', $m, $g) || !str_starts_with(substr($e['data'], 0, 4), $anno)) continue;
    } else {
      continue;
    }
    $comuni = count(array_intersect_key($q['parole'], $e['parole']));
    if ($comuni > 0) $cand[] = [$v, $comuni / count($q['parole'] + $e['parole']), $comuni];
  }
  usort($cand, fn($a, $b) => [$b[1], $b[2], strlen($a[0])] <=> [$a[1], $a[2], strlen($b[0])]);
  if ($cand) {
    [$v, $p, $comuni] = $cand[0];
    // basta meta' delle parole in comune, oppure almeno due parole (l'artista) se nessun'altra scheda di quel
    // giorno ne ha due: pippo-pollina-liestal -> pippo-pollina-ore-20-00-16-settembre-2011
    $conDue = count(array_filter($cand, fn($c) => $c[2] >= 2));
    if ($p >= 0.5 || ($comuni >= 2 && $conDue === 1)) vaiEvento($lang, $v);
  }
  // Evento spostato: solo con la data intera e verso una data vicina, al massimo due mesi prima o 400 giorni dopo
  // (le date rinviate di Eros Ramazzotti si sono spostate di undici mesi). Senza limite i concerti tolti del 2015-2017
  // finivano su un concerto diverso dello stesso artista nella stessa citta' (Massimo Ranieri Zurigo 2015 sul 2009,
  // Ligabue Lugano 2017 sul 2011, Giovanni Allevi Zurigo 2017 sul 2024) e senza data su una data qualsiasi; Google
  // tratta un 301 verso una pagina diversa come un 404 (30.11.2026). Stessa regola in scripts/genera-redirect.mjs.
  if (count($q['parole']) >= 2 && $q['data'] !== null) {
    $meglio = null; $dist = PHP_INT_MAX;
    $t0 = strtotime($q['data']);
    foreach ($vivi as $v => $e) {
      if ($e['parole'] != $q['parole']) continue;
      $t = strtotime($e['data']);
      if ($t < $t0 - 62 * 86400 || $t > $t0 + 400 * 86400) continue;
      $d = abs($t - $t0);
      if ($d < $dist) { $dist = $d; $meglio = $v; }
    }
    if ($meglio !== null) vaiEvento($lang, $meglio);
  }
  fine(410);
}
function evento(string $s): array {
  static $mesi = ['gennaio' => 1, 'febbraio' => 2, 'marzo' => 3, 'aprile' => 4, 'maggio' => 5, 'giugno' => 6,
    'luglio' => 7, 'agosto' => 8, 'settembre' => 9, 'ottobre' => 10, 'novembre' => 11, 'dicembre' => 12];
  $rm = implode('|', array_keys($mesi));
  $s = preg_replace('/(-\d{4})-\d{1,2}$/', '$1', $s) ?? $s; // suffisso dei doppioni: ...-2027-2
  $data = null; $parz = null; $base = $s;
  if (preg_match('/^(.+?)-(\d{1,2})-(' . $rm . ')-(\d{4})$/', $s, $m)) {
    $data = sprintf('%04d-%02d-%02d', $m[4], $mesi[$m[3]], $m[2]); $base = $m[1];
  } elseif (preg_match('/^(.+?)-(\d{4})-(\d{2})-(\d{2})$/', $s, $m)) {
    $data = $m[2] . '-' . $m[3] . '-' . $m[4]; $base = $m[1];
  } elseif (preg_match('/^(.+?)-(\d{1,2})-(' . $rm . ')-?(\d{0,3})$/', $s, $m)) {
    $parz = [(int) $m[2], $mesi[$m[3]], $m[4]]; $base = $m[1];
  }
  return ['data' => $data, 'parz' => $parz, 'parole' => paroleEvento($base)];
}
function paroleEvento(string $base): array {
  static $multi = ['monaco-di-baviera' => 'munchen', 'san-gallo' => 'stgallen', 'st-gallen' => 'stgallen',
    'sankt-gallen' => 'stgallen', 'citta-del-messico' => 'mexico', 'new-york' => 'newyork', 'buenos-aires' => 'buenosaires'];
  static $citta = ['zurigo' => 'zurich', 'losanna' => 'lausanne', 'stoccarda' => 'stuttgart', 'vienna' => 'wien',
    'brema' => 'bremen', 'norimberga' => 'nurnberg', 'salisburgo' => 'salzburg', 'berlino' => 'berlin', 'briga' => 'brig',
    'ginevra' => 'geneve', 'genf' => 'geneve', 'geneva' => 'geneve', 'basilea' => 'basel', 'bale' => 'basel', 'berna' => 'bern',
    'berne' => 'bern', 'lucerna' => 'luzern', 'lucerne' => 'luzern', 'coira' => 'chur', 'sciaffusa' => 'schaffhausen',
    'zugo' => 'zug', 'bienna' => 'biel', 'bienne' => 'biel', 'colonia' => 'koln', 'francoforte' => 'frankfurt',
    'amburgo' => 'hamburg', 'lipsia' => 'leipzig', 'dresda' => 'dresden', 'friburgo' => 'fribourg', 'freiburg' => 'fribourg',
    'neuenburg' => 'neuchatel', 'soletta' => 'solothurn', 'winterthour' => 'winterthur', 'parigi' => 'paris',
    'londra' => 'london', 'praga' => 'praha', 'varsavia' => 'warszawa', 'cracovia' => 'krakow', 'belgrado' => 'beograd',
    'bucarest' => 'bucuresti', 'zagabria' => 'zagreb', 'lisbona' => 'lisboa', 'barcellona' => 'barcelona',
    'siviglia' => 'sevilla', 'anversa' => 'antwerpen', 'lussemburgo' => 'luxembourg', 'strasburgo' => 'strasbourg',
    'lione' => 'lyon', 'marsiglia' => 'marseille', 'nizza' => 'nice'];
  static $vuote = ['a', 'al', 'alla', 'allo', 'agli', 'alle', 'di', 'da', 'del', 'della', 'dei', 'delle', 'e', 'ed', 'il',
    'la', 'le', 'lo', 'i', 'gli', 'in', 'con', 'su', 'per', 'the', 'and', 'und', 'et', 'de', 'presenta', 'presentano', 'ore',
    'live', 'concerto', 'concert', 'konzert', 'ag', 'ai', 'ar', 'be', 'bl', 'bs', 'ge', 'gl', 'gr', 'ju', 'lu', 'ne', 'nw',
    'ow', 'sg', 'sh', 'so', 'sz', 'tg', 'ti', 'ur', 'vd', 'vs', 'zg', 'zh'];
  foreach ($multi as $k => $v) $base = preg_replace('/(^|-)' . preg_quote($k, '/') . '(?=-|$)/', '${1}' . $v, $base) ?? $base;
  $out = [];
  foreach (explode('-', $base) as $w) {
    $w = strtr($w, ['ue' => 'u', 'oe' => 'o', 'ae' => 'a']);
    if ($w === '' || in_array($w, $vuote, true) || preg_match('/^\d{1,2}$/', $w)) continue;
    $out[$citta[$w] ?? $w] = true;
  }
  return $out;
}
function vaiEvento(string $lang, string $slug): void {
  // nella lingua chiesta se quella scheda tradotta esiste, altrimenti la scheda italiana
  vai($lang !== '' && is_file(__DIR__ . '/' . $lang . '/eventi/' . $slug . '.html') ? $lang . '/eventi' : 'eventi', $slug);
}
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
