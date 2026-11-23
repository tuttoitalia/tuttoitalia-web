<?php
// «Pubblica urgente» della Mappa banner (23.11.2026): il gestionale chiama qui con la chiave di
// upload-gestionale.php (X-Media-Token, impronta in ../upload-secret.php) e si lascia un segnale
// ~/banner-urgente. ~/bin/banner-urgente.sh lo guarda ogni 2 minuti e ricopia l'istantanea dei banner.
// Di norma banner.json si aggiorna una volta al giorno (00:05).
header('Content-Type: application/json');
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); exit('{"ok":false}'); }
$impronta = @include dirname(__DIR__) . '/upload-secret.php';
$dato = $_SERVER['HTTP_X_MEDIA_TOKEN'] ?? '';
if (!is_string($impronta) || strlen($dato) < 32 || !hash_equals($impronta, hash('sha256', $dato))) { http_response_code(401); exit('{"ok":false}'); }
@touch(dirname(__DIR__, 3) . '/banner-urgente');
echo '{"ok":true}';
