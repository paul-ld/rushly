<?php
// Rushly (PHP) : configuration, base de données, requête/réponse, erreurs.
declare(strict_types=1);

final class HttpError extends Exception {
  public function __construct(public int $status, string $message, public ?array $data = null) { parent::__construct($message); }
}
function fail(int $status, string $msg, ?array $data = null): never { throw new HttpError($status, $msg, $data); }

/* ------------------------------------------------------------ Configuration
   Le fichier config.php est rangé hors du dossier web, dans le dossier de données. */
function data_dir(): string {
  static $d;
  return $d ??= rtrim(getenv('RUSHLY_DATA') ?: dirname(__DIR__, 2) . '/rushly-data', '/');
}
function config(?string $k = null, $default = null) {
  static $c;
  if ($c === null) {
    $f = data_dir() . '/config.php';
    $c = is_file($f) ? (require $f) : [];
    foreach (['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASS', 'APP_URL', 'TWILIO_SID', 'TWILIO_TOKEN', 'TWILIO_FROM', 'MAIL_FROM', 'WHOP_API_KEY',
      'WHOP_WEBHOOK_SECRET', 'WHOP_COMPANY_ID', 'WHOP_API', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_TOKEN_URL', 'CONTACT_EMAIL', 'VAPID_SUBJECT', 'TIMEZONE', 'DEV', 'DOC_RETENTION_MONTHS'] as $e)
      if (getenv("RUSHLY_$e") !== false) $c[$e] = getenv("RUSHLY_$e");
  }
  if ($k === null) return $c;
  $v = $c[$k] ?? null;
  return ($v === null || $v === '') ? $default : $v;
}
function is_dev(): bool { return filter_var(config('DEV', false), FILTER_VALIDATE_BOOLEAN); }
function now(): int { return (int) floor(microtime(true) * 1000); }
function log_line(string $file, string $line): void {
  @mkdir(data_dir() . '/logs', 0700, true);
  @file_put_contents(data_dir() . "/logs/$file", date('Y-m-d H:i:s') . " $line\n", FILE_APPEND | LOCK_EX);
}

/* ------------------------------------------------------------ Base de données */
function db(): PDO {
  static $pdo;
  if (!$pdo) {
    $pdo = new PDO(
      sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', config('DB_HOST', 'localhost'), config('DB_NAME', 'rushly')),
      config('DB_USER', 'rushly'), config('DB_PASS', ''),
      [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
       PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_STRINGIFY_FETCHES => false],
    );
    $pdo->exec("SET time_zone = '+00:00', sql_mode = 'STRICT_ALL_TABLES,NO_ENGINE_SUBSTITUTION', NAMES utf8mb4 COLLATE utf8mb4_bin");
    migrate($pdo);
  }
  return $pdo;
}
function migrate(PDO $pdo): void {
  $version = 8;
  try {
    $v = (int) $pdo->query("SELECT v FROM kv WHERE k = 'schema'")->fetchColumn();
    if ($v >= $version) return;
  } catch (PDOException) {}
  foreach (array_filter(array_map('trim', explode(";\n", preg_replace('/^--.*$/m', '', file_get_contents(__DIR__ . '/schema.sql'))))) as $sql)
    $pdo->exec($sql . ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin');
  // Colonnes ajoutées depuis : une base déjà en ligne n'est pas recréée, on la complète
  foreach (['dispo_responses' => ['extended_until' => 'BIGINT'], 'users' => ['pass_hash' => 'VARCHAR(255)', 'google_sub' => 'VARCHAR(64) UNIQUE'],
    'establishments' => ['wanted_period' => "VARCHAR(8) DEFAULT 'month'", 'country' => "VARCHAR(2) DEFAULT 'CH'", 'whop_membership' => 'VARCHAR(64)', 'whop_url' => 'VARCHAR(500)',
      'terms_at' => 'BIGINT', 'terms_version' => 'VARCHAR(80)', 'terms_by' => 'INT', 'ended_at' => 'BIGINT', 'purge_warned_at' => 'BIGINT']] as $table => $cols)
    foreach ($cols as $col => $type)
      if (!$pdo->query("SHOW COLUMNS FROM `$table` LIKE '$col'")->fetch())
        try { $pdo->exec("ALTER TABLE `$table` ADD COLUMN `$col` $type"); }
        catch (PDOException $e) { if (($e->errorInfo[1] ?? 0) !== 1060) throw $e; } // 1060 : déjà ajoutée par une requête simultanée
  // users.phone et sms_codes.phone contiennent aussi des adresses e-mail
  $pdo->exec('ALTER TABLE users MODIFY phone VARCHAR(128) NOT NULL');
  $pdo->exec('ALTER TABLE sms_codes MODIFY phone VARCHAR(128) NOT NULL');
  // Abonnements résiliés avant l'enregistrement de la date de fin : le délai de conservation part de maintenant
  $pdo->exec("UPDATE establishments SET ended_at = " . now() . " WHERE sub_status = 'canceled' AND ended_at IS NULL");
  // Comptes créés avant la liste des contacts
  $pdo->exec("INSERT IGNORE INTO contacts (email, source, first_at, last_at, verified_at) SELECT phone, 'inscription', created_at, created_at, created_at FROM users WHERE phone LIKE '%@%'");
  $pdo->prepare("REPLACE INTO kv (k, v) VALUES ('schema', ?)")->execute([$version]);
}
function q(string $sql, array $p): PDOStatement {
  static $cache = [];
  $st = $cache[$sql] ??= db()->prepare($sql);
  $st->execute(array_map(fn($v) => is_bool($v) ? (int) $v : $v, $p));
  return $st;
}
/** MySQL renvoie SUM() en DECIMAL (texte pour PDO) : on le convertit en nombre, comme SQLite */
function fix_decimals(PDOStatement $st, array $rows): array {
  $dec = [];
  for ($i = 0, $n = $st->columnCount(); $i < $n; $i++) {
    $m = $st->getColumnMeta($i);
    if (in_array($m['native_type'] ?? '', ['NEWDECIMAL', 'DECIMAL'], true)) $dec[] = $m['name'];
  }
  if ($dec) foreach ($rows as &$r) foreach ($dec as $k) if (isset($r[$k])) $r[$k] = $r[$k] + 0;
  return $rows;
}
function all(string $sql, ...$p): array { $st = q($sql, $p); return fix_decimals($st, $st->fetchAll()); }
function get(string $sql, ...$p): ?array { $st = q($sql, $p); $r = $st->fetch(); $r = $r === false ? null : fix_decimals($st, [$r])[0]; $st->closeCursor(); return $r; }
/** Comme node:sqlite : changes et lastInsertRowid */
function run(string $sql, ...$p): array {
  $st = q($sql, $p);
  return ['changes' => $st->rowCount(), 'lastInsertRowid' => (int) db()->lastInsertId()];
}
function tx(callable $fn) {
  $pdo = db();
  if ($pdo->inTransaction()) return $fn();
  $pdo->beginTransaction();
  try { $r = $fn(); $pdo->commit(); return $r; }
  catch (Throwable $e) { $pdo->rollBack(); throw $e; }
}

/* ------------------------------------------------------------ Requête et réponse (dans l'esprit d'Express) */
final class Req {
  public string $method; public string $path; public array $query; public array $body; public array $params = [];
  public array $headers; public string $ip; public string $rawBody = '';
  public ?array $est = null; public ?array $user = null; public ?array $member = null; public ?array $session = null;
  public ?string $sid = null; public bool $tablet = false; public ?array $shift = null;
  public function get(string $h): ?string { return $this->headers[strtolower($h)] ?? null; }
}
final class Res {
  public int $status = 200; public array $headers = ['Content-Type' => 'application/json']; public string $body = '{}'; public bool $sent = false;
  public function status(int $s): self { $this->status = $s; return $this; }
  public function set($k, $v = null): self { if (is_array($k)) $this->headers = array_merge($this->headers, $k); else $this->headers[$k] = $v; return $this; }
  public function json($d): self { $this->body = json_out($d); $this->sent = true; return $this; }
  public function send(string $s): self {
    if (($this->headers['Content-Type'] ?? '') === 'application/json') $this->headers['Content-Type'] = 'text/html; charset=utf-8';
    $this->body = $s; $this->sent = true; return $this;
  }
  public function cookie(string $name, string $value, array $o): self {
    setcookie($name, $value, ['expires' => time() + intdiv($o['maxAge'], 1000), 'path' => '/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => !is_dev()]);
    return $this;
  }
  public function clearCookie(string $name): self { setcookie($name, '', ['expires' => 1, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => !is_dev()]); return $this; }
}
/** JSON comme JavaScript : tableaux associatifs → objets, listes → tableaux, slashes et accents tels quels */
function json_out($d): string { return json_encode(jsnorm($d), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE); }
/** Les nombres entiers stockés en DOUBLE sortent comme en JavaScript (4 et non 4.0) */
function jsnorm($d) {
  if (is_float($d)) return (is_finite($d) && floor($d) == $d && abs($d) < 9.0e15) ? (int) $d : (is_finite($d) ? $d : null);
  if (is_array($d)) { foreach ($d as $k => $v) $d[$k] = jsnorm($v); return $d; }
  return $d;
}
function obj(array $a): object|array { return $a ? $a : new stdClass(); }

/* ------------------------------------------------------------ Petits équivalents JavaScript */
/** Vrai/faux au sens de JavaScript (un tableau vide est vrai) */
function truthy($v): bool {
  if ($v === null || $v === false || $v === '') return false;
  if (is_int($v)) return $v !== 0;
  if (is_float($v)) return $v != 0.0 && !is_nan($v);
  return true;
}
/** Number(x) */
function num($v): float|int {
  if ($v === null || $v === false || $v === '') return 0;
  if ($v === true) return 1;
  if (is_int($v) || is_float($v)) return $v;
  if (is_string($v)) { $t = trim($v); if ($t === '') return 0; if (is_numeric($t)) return $t + 0; }
  return NAN;
}
/** Number(x) || null */
function num_or_null($v): float|int|null { $n = num($v); return (is_nan((float) $n) || !$n) ? null : $n; }
/** String(x || "") */
function s($v): string {
  if (!truthy($v)) return '';
  if (is_bool($v)) return 'true';
  if (is_array($v)) return implode(',', array_map('s', $v));
  return (string) $v;
}
function slice(string $s, int $n): string { return mb_substr($s, 0, $n); }
function pad2($n): string { return str_pad((string) $n, 2, '0', STR_PAD_LEFT); }
function body(Req $r, string $k, $default = null) { return array_key_exists($k, $r->body) ? $r->body[$k] : $default; }
function b64url(string $raw): string { return rtrim(strtr(base64_encode($raw), '+/', '-_'), '='); }
function b64url_dec(string $s): string { return base64_decode(strtr($s, '-_', '+/') . str_repeat('=', (4 - strlen($s) % 4) % 4)); }
function pluck(array $rows, string $k): array { return array_map(fn($r) => $r[$k], $rows); }
function js_round($x): int { return (int) floor($x + 0.5); }

/* ------------------------------------------------------------ Routeur */
final class App {
  public array $routes = [];
  private function add(string $m, string $path, callable $fn): void {
    $keys = [];
    $re = '#^' . preg_replace_callback('/:(\w+)/', function ($x) use (&$keys) { $keys[] = $x[1]; return '([^/]+)'; }, $path) . '$#';
    $this->routes[] = [$m, $re, $keys, $fn];
  }
  public function get(string $p, callable $f): void { $this->add('GET', $p, $f); }
  public function post(string $p, callable $f): void { $this->add('POST', $p, $f); }
  public function put(string $p, callable $f): void { $this->add('PUT', $p, $f); }
  public function patch(string $p, callable $f): void { $this->add('PATCH', $p, $f); }
  public function delete(string $p, callable $f): void { $this->add('DELETE', $p, $f); }
  public function dispatch(Req $req, Res $res): bool {
    foreach ($this->routes as [$m, $re, $keys, $fn])
      if ($m === $req->method && preg_match($re, $req->path, $mm)) {
        foreach ($keys as $i => $k) $req->params[$k] = rawurldecode($mm[$i + 1]);
        $fn($req, $res);
        return true;
      }
    return false;
  }
}
/** String(x) de JavaScript (undefined pour une valeur absente) */
function js_str($v, string $missing = 'undefined'): string {
  if ($v === null) return $missing;
  if (is_bool($v)) return $v ? 'true' : 'false';
  if (is_float($v)) return (is_finite($v) && floor($v) == $v && abs($v) < 1e21) ? (string) (int) $v : json_encode($v);
  return (string) $v;
}
/** Échappe pour le HTML (pages à imprimer) */
function h($v): string { return strtr($v === null ? '' : js_str($v), ['&' => '&amp;', '<' => '&lt;', '>' => '&gt;', '"' => '&quot;', "'" => '&#39;']); }
const FR_DAYS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const FR_MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const FR_MONTHS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
/** « lun. 21 déc. » comme toLocaleDateString('fr-FR', {weekday:'short', day:'numeric', month:'short'}) */
function frDate(string $iso): string {
  $t = strtotime("$iso 12:00");
  return FR_DAYS[(int) date('w', $t)] . ' ' . (int) date('j', $t) . ' ' . FR_MONTHS[(int) date('n', $t) - 1];
}
