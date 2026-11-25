<?php
// Foto da archivio (25.11.2026): riceve una foto dal PC (ssh fd-hostpoint php bin/archivio-aggiungi.php <base64 json>,
// byte su stdin), la mette in media.tuttoitalia.ch/archivio/AAAA/ con un nome non indovinabile, crea la miniatura
// e aggiorna ~/archivio-foto/indice.json. Argomento: {percorso, sha, data}. Stessa foto = niente doppione.
umask(022);
$a = json_decode(base64_decode($argv[1] ?? ''), true);
if (!is_array($a) || !preg_match('/^[0-9a-f]{40}$/', $a['sha'] ?? '') || empty($a['percorso'])) { fwrite(STDERR, "argomento\n"); exit(2); }
$base = getenv('HOME') . '/archivio-foto';
if (!is_dir($base)) mkdir($base, 0700, true);
$tmp = "$base/in-" . getmypid();
file_put_contents($tmp, fopen('php://stdin', 'rb'));
register_shutdown_function(function () use ($tmp) { @unlink($tmp); });
if (sha1_file($tmp) !== $a['sha']) { fwrite(STDERR, "file incompleto\n"); exit(3); }

$lock = fopen("$base/lock", 'c');
flock($lock, LOCK_EX);
$file = "$base/indice.json";
$ind = [];
if (is_file($file)) {
  $ind = json_decode(file_get_contents($file), true);
  if (!is_array($ind)) { fwrite(STDERR, "indice illeggibile\n"); exit(4); }
}
$nome = basename($a['percorso']);
$cart = dirname($a['percorso']);
if ($cart === '.') $cart = '';
$voce = null;
foreach ($ind as $k => $v) if ($v['sha'] === $a['sha']) { $voce = $v; unset($ind[$k]); }
if (!$voce) {
  try {
    $im = new Imagick();
    $im->readImage($tmp);
    $im->setIteratorIndex(0);
    $im = $im->getImage();
    $f = strtolower($im->getImageFormat());
    $im->autoOrient();
    $w = $im->getImageWidth();
    $h = $im->getImageHeight();
    $est = ['jpeg' => 'jpg', 'png' => 'png', 'webp' => 'webp', 'gif' => 'gif'][$f] ?? '';
    $ascii = (string) @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', pathinfo($nome, PATHINFO_FILENAME));
    $slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($ascii)), '-');
    $rel = date('Y') . '/' . bin2hex(random_bytes(6)) . '-' . (substr($slug, 0, 80) ?: 'foto');
    $dir = getenv('HOME') . '/www/media.tuttoitalia.ch/archivio';
    if (!is_dir("$dir/" . date('Y'))) mkdir("$dir/" . date('Y'), 0755, true);
    // originale com'e' se il browser lo sa mostrare e pesa meno di 14 MB (limite dell'editor), se no JPEG da 3000 px
    if ($est !== '' && filesize($tmp) < 14 * 1048576) copy($tmp, "$dir/$rel.$est");
    else {
      $est = 'jpg';
      $g = clone $im;
      $g->setImageBackgroundColor('white');
      $g = $g->mergeImageLayers(Imagick::LAYERMETHOD_FLATTEN);
      if (max($w, $h) > 3000) $g->thumbnailImage(3000, 3000, true);
      $w = $g->getImageWidth();
      $h = $g->getImageHeight();
      $g->setImageFormat('jpeg');
      $g->setImageCompressionQuality(90);
      $g->writeImage("$dir/$rel.jpg");
    }
    if (max($im->getImageWidth(), $im->getImageHeight()) > 560) $im->thumbnailImage(560, 560, true);
    $im->setImageFormat('webp');
    $im->setImageCompressionQuality(78);
    $im->writeImage("$dir/$rel-m.webp");
    $u = 'https://media.tuttoitalia.ch/archivio/';
    $voce = ['sha' => $a['sha'], 'url' => "$u$rel.$est", 'mini' => "$u$rel-m.webp", 'w' => $w, 'h' => $h, 'byte' => filesize("$dir/$rel.$est"), 'data' => $a['data'] ?? date('c')];
  } catch (Throwable $e) { fwrite(STDERR, 'immagine non leggibile: ' . $e->getMessage() . "\n"); exit(5); }
}
$voce['nome'] = $nome;
$voce['cartella'] = $cart;
// stesso nome e contenuto nuovo: nell'indice resta la versione nuova (il file vecchio non si cancella)
$ind = array_values(array_filter($ind, fn($v) => !($v['nome'] === $nome && $v['cartella'] === $cart)));
$ind[] = $voce;
usort($ind, fn($x, $y) => strcmp($y['data'], $x['data']));
$json = json_encode($ind, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
if ($json === false || file_put_contents("$file.tmp", $json) === false || !rename("$file.tmp", $file)) { fwrite(STDERR, "indice non scritto\n"); exit(6); }
echo "ok\n";
