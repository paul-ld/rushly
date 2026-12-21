<?php
// Tâche planifiée OVH (toutes les heures) : filet de sécurité si personne n'utilise l'application.
// Lance aussi la sauvegarde une fois par jour.
if (PHP_SAPI !== 'cli' && !isset($_SERVER['OVH_CRON'])) { http_response_code(404); exit; }
require dirname(__DIR__) . '/src/app.php';
require dirname(__DIR__) . '/src/backup.php';

$ran = lazy_tick(true);
echo date('c'), $ran ? " tâches faites\n" : " déjà en cours ailleurs\n";
$last = (int) (get("SELECT v FROM kv WHERE k = 'backup_at'")['v'] ?? 0);
if (now() - $last > 20 * 3600000 || in_array('--backup', $argv ?? [], true)) {
  run("REPLACE INTO kv (k, v) VALUES ('backup_at', ?)", (string) now());
  echo backup(), "\n";
}
