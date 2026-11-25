<?php
// Indice delle Foto da archivio per il gestionale (25.11.2026), con la chiave di upload-gestionale.php.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$impronta = @include dirname(__DIR__) . '/upload-secret.php';
$dato = $_SERVER['HTTP_X_MEDIA_TOKEN'] ?? '';
if (!is_string($impronta) || strlen($dato) < 32 || !hash_equals($impronta, hash('sha256', $dato))) { http_response_code(401); exit('{"ok":false}'); }
$f = dirname(__DIR__, 3) . '/archivio-foto/indice.json';
if (is_file($f)) readfile($f); else echo '[]';
