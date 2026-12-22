<?php
// Serveur local : php -S 127.0.0.1:8080 dev-router.php (sert aussi les fichiers de ../public)
$p = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
foreach ([__DIR__ . '/public', dirname(__DIR__) . '/public'] as $dir) {
  $f = realpath($dir . $p);
  if ($p !== '/' && $f && str_starts_with($f, realpath($dir)) && is_file($f) && !str_ends_with($f, '.php')) {
    $types = ['js' => 'text/javascript', 'css' => 'text/css', 'svg' => 'image/svg+xml', 'png' => 'image/png', 'webmanifest' => 'application/manifest+json', 'html' => 'text/html'];
    header('Content-Type: ' . ($types[pathinfo($f, PATHINFO_EXTENSION)] ?? 'application/octet-stream'));
    readfile($f);
    return true;
  }
}
require __DIR__ . '/public/index.php';
