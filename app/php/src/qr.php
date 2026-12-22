<?php
// QR code en SVG (bibliothèque MIT de Kazuhiko Arase, livrée dans vendor/qrcode).
declare(strict_types=1);

function qr_svg(string $text, int $margin = 1): string {
  require_once dirname(__DIR__) . '/vendor/qrcode/qrcode.php';
  $qr = QRCode::getMinimumQRCode($text, QR_ERROR_CORRECT_LEVEL_M);
  $n = $qr->getModuleCount(); $size = $n + 2 * $margin; $d = '';
  for ($r = 0; $r < $n; $r++) {
    $c = 0;
    while ($c < $n) {
      if (!$qr->isDark($r, $c)) { $c++; continue; }
      $start = $c;
      while ($c < $n && $qr->isDark($r, $c)) $c++;
      $d .= 'M' . ($start + $margin) . ' ' . ($r + $margin) . 'h' . ($c - $start) . 'v1h-' . ($c - $start) . 'z';
    }
  }
  return "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 $size $size\" shape-rendering=\"crispEdges\"><path fill=\"#ffffff\" d=\"M0 0h{$size}v{$size}H0z\"/><path fill=\"#000000\" d=\"$d\"/></svg>\n";
}
