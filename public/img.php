<?php
// Ridimensionatore di immagini di www.tuttoitalia.ch (Hostpoint, PHP + GD).
//   /img.php?u=<url originale>&w=<larghezza>
// Scarica l'originale (solo da host ammessi), lo riduce alla larghezza richiesta e lo
// salva in WebP in /img-cache/. Le richieste successive le serve Apache direttamente dal
// file in cache (regola in .htaccess), senza passare da PHP. Cosi' sul telefono una foto
// da 1 MB diventa ~40 KB, senza costi esterni.
// Se qualcosa va storto si rimanda all'originale: la foto si vede sempre.

$AMMESSI = ['media.tuttoitalia.ch', 'szobnpyegmxginfcmlcq.supabase.co', 'cdn.prod.website-files.com', 'uploads-ssl.webflow.com', 'www.ticketcorner.ch', 'www.tuttoitalia.ch'];
$LARGHEZZE = [160, 240, 320, 480, 640, 800, 960, 1200, 1600, 2000];

$u = isset($_GET['u']) ? trim((string) $_GET['u']) : '';
$w = isset($_GET['w']) ? (int) $_GET['w'] : 0;
// v=2 (20.10.2026): qualita' WebP 85 invece di 78 (le foto nelle card si vedevano impastate).
// La versione sta nell'URL perche' le risposte sono "immutable": cambia URL, il browser riscarica.
$v = isset($_GET['v']) ? (int) $_GET['v'] : 1;
// v=3 (22.10.2026): le foto restavano morbide (es. hero delle rubriche). GD riduce con un filtro
// bilineare e il WebP dimezza il colore: i bordi rossi/bianchi delle grafiche si impastavano.
// Ora Imagick: riduzione Lanczos, leggera maschera di contrasto, qualita' 90 e "sharp YUV".
$qualita = $v >= 3 ? 90 : ($v >= 2 ? 85 : 78);
$p = parse_url($u);
$host = strtolower($p['host'] ?? '');
// Senza una foto valida (es. /img.php nudo, trovato da Google): 404 con noindex, non 400.
// Search Console segnalava il 400 come «Bloccata a causa di un altro errore 4xx» (24.10.2026).
if (!$u || !in_array($p['scheme'] ?? '', ['http', 'https'], true) || !in_array($host, $AMMESSI, true)) { header('X-Robots-Tag: noindex'); http_response_code(404); exit('url non ammesso'); }
// larghezza: la piu' vicina tra quelle ammesse (niente varianti infinite in cache)
$lw = $LARGHEZZE[count($LARGHEZZE) - 1];
foreach ($LARGHEZZE as $x) { if ($x >= $w) { $lw = $x; break; } }

$dir = __DIR__ . '/img-cache';
$nome = sha1($u) . '-' . $lw . ($v >= 3 ? '-q90s' : ($v >= 2 ? '-q85' : '')) . '.webp';
$file = $dir . '/' . $nome;
$originale = function () use ($u) { header('Location: ' . $u, true, 302); header('Cache-Control: public, max-age=3600'); exit; };

if (!is_file($file)) {
  if (!is_dir($dir)) @mkdir($dir, 0755, true);
  // Originali da Supabase conservati qui una volta sola: prima ogni larghezza (e ogni nuova
  // versione v=) riscaricava la foto intera dallo Storage. Il 20.10.2026 il passaggio a v=2
  // ha rigenerato tutte le copie e mandato l'egress Supabase oltre la quota gratuita.
  $orig = ($host === 'szobnpyegmxginfcmlcq.supabase.co') ? $dir . '/orig/' . sha1($u) : null;
  $dati = ($orig && is_file($orig)) ? @file_get_contents($orig) : false;
  if ($dati === false) {
    $ctx = stream_context_create(['http' => ['timeout' => 15, 'user_agent' => 'tuttoitalia-img/1.0'], 'ssl' => ['verify_peer' => true]]);
    $dati = @file_get_contents($u, false, $ctx, 0, 25 * 1024 * 1024);
    if ($dati === false || strlen($dati) < 100) $originale();
    if ($orig) {
      if (!is_dir($dir . '/orig')) @mkdir($dir . '/orig', 0755, true);
      $t = $orig . '.' . getmypid() . '.tmp';
      if (@file_put_contents($t, $dati) !== false) @rename($t, $orig);
    }
  }
  if ($v >= 3 && class_exists('Imagick')) {
    try {
      $im = new Imagick();
      $im->readImageBlob($dati);
      if ($im->getNumberImages() > 1) $im = $im->coalesceImages()->getImage();
      if (method_exists($im, 'autoOrient')) $im->autoOrient();
      if ($im->getImageColorspace() === Imagick::COLORSPACE_CMYK) $im->transformImageColorspace(Imagick::COLORSPACE_SRGB);
      $ow = $im->getImageWidth();
      // mai ingrandire: se l'originale e' piu' stretto si converte solo in WebP
      if ($ow > $lw) {
        $im->resizeImage($lw, 0, Imagick::FILTER_LANCZOS, 1);
        // ridotta: un filo di nitidezza per compensare la morbidezza della riduzione
        $im->unsharpMaskImage(0, 0.6, 0.6, 0.02);
      }
      $im->stripImage();
      $im->setImageFormat('webp');
      $im->setImageCompressionQuality($qualita);
      // metodo 4 invece di 6: stessa qualita' a occhio, file appena piu' grande, ma la prima copia
      // di una foto grande arriva in circa la meta' del tempo (galleria Pausini: 1,5-2 s per foto, 02.11.2026)
      $im->setOption('webp:method', '4');
      $im->setOption('webp:use-sharp-yuv', 'true');
      $tmp = $file . '.' . getmypid() . '.tmp';
      if (@file_put_contents($tmp, $im->getImagesBlob()) === false) $originale();
      @rename($tmp, $file);
      $im->clear();
    } catch (Throwable $e) { /* si ripiega su GD qui sotto */ }
  }
}
if (!is_file($file)) {
  $img = @imagecreatefromstring($dati);
  if (!$img) $originale();
  $ow = imagesx($img); $oh = imagesy($img);
  // mai ingrandire: se l'originale e' piu' stretto si converte solo in WebP
  $nw = min($lw, $ow); $nh = max(1, (int) round($oh * $nw / $ow));
  $dst = imagecreatetruecolor($nw, $nh);
  imagealphablending($dst, false); imagesavealpha($dst, true);
  imagecopyresampled($dst, $img, 0, 0, 0, 0, $nw, $nh, $ow, $oh);
  $tmp = $file . '.' . getmypid() . '.tmp';
  if (!@imagewebp($dst, $tmp, $qualita)) $originale();
  @rename($tmp, $file);
  imagedestroy($img); imagedestroy($dst);
}
header('Content-Type: image/webp');
header('Cache-Control: public, max-age=31536000, immutable');
header('Content-Length: ' . filesize($file));
readfile($file);
