<?php
// Sauvegarde sans mysqldump ni SSH : export SQL compressé + archive des fichiers chiffrés,
// rangés dans rushly-data/sauvegardes, 30 jours gardés. Lancée chaque jour par cron.php.
declare(strict_types=1);

function backup(int $keepDays = 30): string {
  $dir = data_dir() . '/sauvegardes';
  if (!is_dir($dir)) mkdir($dir, 0700, true);
  $stamp = date('Y-m-d_His');
  $pdo = db();
  $gz = gzopen("$dir/base-$stamp.sql.gz", 'wb6');
  gzwrite($gz, "-- Rushly : sauvegarde du " . date('c') . "\nSET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS=0;\n");
  foreach ($pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN) as $t) {
    $create = $pdo->query("SHOW CREATE TABLE `$t`")->fetch(PDO::FETCH_NUM)[1];
    gzwrite($gz, "\nDROP TABLE IF EXISTS `$t`;\n$create;\n");
    $st = $pdo->query("SELECT * FROM `$t`", PDO::FETCH_NUM);
    $batch = [];
    while ($row = $st->fetch()) {
      $batch[] = '(' . implode(',', array_map(fn($v) => $v === null ? 'NULL' : (is_int($v) || is_float($v) ? (string) $v : $pdo->quote((string) $v)), $row)) . ')';
      if (count($batch) >= 200) { gzwrite($gz, "INSERT INTO `$t` VALUES\n" . implode(",\n", $batch) . ";\n"); $batch = []; }
    }
    if ($batch) gzwrite($gz, "INSERT INTO `$t` VALUES\n" . implode(",\n", $batch) . ";\n");
  }
  gzwrite($gz, "SET FOREIGN_KEY_CHECKS=1;\n");
  gzclose($gz);
  // Fichiers (déjà chiffrés) : archive tar.gz
  $files = 0;
  if (class_exists('PharData') && is_dir(data_dir() . '/files')) {
    $tar = "$dir/fichiers-$stamp.tar";
    $p = new PharData($tar);
    $files = count($p->buildFromDirectory(data_dir() . '/files'));
    if ($files) { $p->compress(Phar::GZ); unset($p); @unlink($tar); } else { unset($p); @unlink($tar); }
  }
  // Rotation
  foreach (glob("$dir/*") as $f) if (filemtime($f) < time() - $keepDays * 86400) @unlink($f);
  return "Sauvegarde $stamp : base + $files fichier(s) dans $dir";
}
