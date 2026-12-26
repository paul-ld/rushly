<?php
// Page de vérification de l'hébergement : https://app.rushly.ch/verif.php
// N'affiche aucun secret. Vous pouvez la supprimer une fois tout au vert.
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
$root = is_file(__DIR__ . '/src/core.php') ? __DIR__ : dirname(__DIR__);
$rows = [];
$add = function (string $label, bool $ok, string $detail = '') use (&$rows) { $rows[] = [$label, $ok, $detail]; };
$bytes = function (string $v): int { $n = (int) $v; $u = strtolower(substr(trim($v), -1)); return $u === 'g' ? $n << 30 : ($u === 'm' ? $n << 20 : ($u === 'k' ? $n << 10 : $n)); };

$add('PHP 8.2 ou plus', version_compare(PHP_VERSION, '8.2', '>='), 'version ' . PHP_VERSION);
foreach (['pdo_mysql', 'openssl', 'curl', 'mbstring', 'zlib', 'phar', 'json'] as $e) $add("Extension $e", extension_loaded($e));
$add('Courbe P-256 pour les notifications', in_array('prime256v1', openssl_get_curve_names() ?: [], true));
$add('post_max_size ≥ 16 Mo (photos et documents)', $bytes(ini_get('post_max_size')) >= 16 << 20, ini_get('post_max_size'));
$add('memory_limit ≥ 128 Mo', ini_get('memory_limit') === '-1' || $bytes(ini_get('memory_limit')) >= 128 << 20, ini_get('memory_limit'));
$add('Réponse envoyée avant les tâches de fond (PHP-FPM)', function_exists('fastcgi_finish_request'), function_exists('fastcgi_finish_request') ? 'oui' : 'non : les notifications ralentiront un peu les réponses');
$add('HTTPS actif', ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

require $root . '/src/core.php';
@date_default_timezone_set(config('TIMEZONE', 'Europe/Zurich'));
$dir = data_dir();
$add('Dossier de données trouvé', is_dir($dir), 'rushly-data, à côté du dossier du site');
$add('Dossier de données hors du dossier web', !str_starts_with((realpath($dir) ?: $dir) . '/', realpath(__DIR__) . '/'));
$add('Fichier de configuration config.php', is_file("$dir/config.php"));
$add('Dossier de données accessible en écriture', is_writable($dir));
try {
  require $root . '/src/util.php'; require $root . '/src/push.php';
  $v = db()->query('SELECT VERSION()')->fetchColumn();
  $add('Connexion à la base MySQL', true, (string) $v);
  $add('Tables créées', (int) db()->query("SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()")->fetchColumn() >= 30);
  $add('Clés de chiffrement (secret.json)', strlen(file_key()) === 32 && is_file("$dir/secret.json"), 'à sauvegarder à part');
  $last = (int) (db()->query("SELECT v FROM kv WHERE k = 'tick_at'")->fetchColumn() ?: 0);
  $add('Tâches de fond', $last > 0, $last ? 'dernière : ' . date('d/m/Y H:i', intdiv($last, 1000)) : 'pas encore lancées');
  $b = (int) (db()->query("SELECT v FROM kv WHERE k = 'backup_at'")->fetchColumn() ?: 0);
  $add('Sauvegarde quotidienne (tâche planifiée)', $b > time() * 1000 - 2 * 86400000, $b ? 'dernière : ' . date('d/m/Y H:i', intdiv($b, 1000)) : 'jamais : vérifiez la tâche planifiée');
} catch (Throwable $e) {
  $add('Connexion à la base MySQL', false, 'vérifiez DB_HOST, DB_NAME, DB_USER et DB_PASS dans config.php');
}
$add('Codes de connexion', true, config('TWILIO_SID') ? 'par SMS (Twilio)' : 'par e-mail, envoyés depuis ' . mailFrom());
$add('Connexion Google', true, config('GOOGLE_CLIENT_ID') && config('GOOGLE_CLIENT_SECRET') ? 'configurée' : 'non configurée (facultatif)');
require_once $root . '/src/legal.php';
$add('Pages légales et case « J\'accepte »', true, legalReady() ? 'publiées, version du ' . config('LEGAL')['DATE'] : 'conditions non publiées : remplissez LEGAL dans config.php');
$plans = count(array_filter((array) config('WHOP_PLANS', [])));
$add('Paiement (Whop)', true, config('WHOP_API_KEY') ? "configuré, $plans tarifs sur 8, webhook " . (config('WHOP_WEBHOOK_SECRET') ? 'configuré' : 'manquant') : 'non configuré');
$allOk = !array_filter($rows, fn($r) => !$r[1]);
?><!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Rushly · vérification</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:720px;margin:32px auto;padding:0 16px;color:#1a1a1a}td{padding:6px 8px;border-bottom:1px solid #eee;vertical-align:top}.ok{color:#15803d}.ko{color:#b91c1c;font-weight:600}.d{color:#666;font-size:13px}</style></head><body>
<h1>Rushly : vérification de l'hébergement</h1>
<p class="<?= $allOk ? 'ok' : 'ko' ?>"><?= $allOk ? 'Tout est prêt ✅' : 'Quelque chose est à corriger (en rouge) ❌' ?></p>
<table><?php foreach ($rows as [$l, $ok, $d]): ?><tr><td class="<?= $ok ? 'ok' : 'ko' ?>"><?= $ok ? '✓' : '✗' ?></td><td><?= htmlspecialchars($l) ?><br><span class="d"><?= htmlspecialchars($d) ?></span></td></tr><?php endforeach ?></table>
</body></html>
