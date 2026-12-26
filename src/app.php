<?php
// Rushly (PHP) : point d'entrée commun à index.php et cron.php.
declare(strict_types=1);

require __DIR__ . '/core.php';
require __DIR__ . '/util.php';
require __DIR__ . '/push.php';
require __DIR__ . '/qr.php';
require __DIR__ . '/routes/core.php';
require __DIR__ . '/routes/service.php';
require __DIR__ . '/routes/extras.php';
require __DIR__ . '/routes/features.php';
require __DIR__ . '/routes/planning.php';
require __DIR__ . '/routes/account.php';
require __DIR__ . '/legal.php';

date_default_timezone_set(config('TIMEZONE', 'Europe/Zurich'));

/** Titre et description propres à chaque page publique, pour Google (server/pages.json, copié dans src/ en ligne) */
function page_html(string $html, string $path): string {
  foreach ([__DIR__ . '/pages.json', dirname(__DIR__, 2) . '/server/pages.json'] as $f) if (is_file($f)) break;
  $p = json_decode((string) file_get_contents($f), true)[$path === '/' ? '/' : rtrim($path, '/')] ?? null;
  if (!$p) return $html;
  $e = fn($t) => htmlspecialchars($t, ENT_QUOTES);
  $url = $e(rtrim((string) (config('APP_URL') ?: ''), '/') . $path);
  $html = preg_replace_callback('#<title>.*?</title>#s', fn() => "<title>{$e($p['title'])}</title>\n  <link rel=\"canonical\" href=\"$url\" />", $html, 1);
  return preg_replace_callback('#<meta name="description"[^>]*>#', fn() => "<meta name=\"description\" content=\"{$e($p['description'])}\" />", $html, 1);
}
function build_app(): App {
  $app = new App();
  routes_core($app); routes_service($app); routes_extras($app); routes_features($app); routes_planning($app); routes_account($app);
  return $app;
}

/** Remplace le setInterval d'une minute : lancé après une réponse, au plus une fois par minute, jamais deux à la fois */
function lazy_tick(bool $force = false): bool {
  $t = now();
  $last = (int) (get("SELECT v FROM kv WHERE k = 'tick_at'")['v'] ?? 0);
  if (!$force && $t - $last < 60000) return false;
  if ((int) get("SELECT GET_LOCK('rushly_tick', 0) l")['l'] !== 1) return false;
  try {
    $last = (int) (get("SELECT v FROM kv WHERE k = 'tick_at'")['v'] ?? 0);
    if (!$force && $t - $last < 60000) return false;
    run("REPLACE INTO kv (k, v) VALUES ('tick_at', ?)", (string) $t);
    seedFreeAccounts();
    tick($t);
    purgeContacts($t);
    purgeEstablishments($t);
    push_flush();
    return true;
  } finally {
    get("SELECT RELEASE_LOCK('rushly_tick') l");
  }
}

function client_ip(): string {
  $ip = $_SERVER['REMOTE_ADDR'] ?? '';
  if (filter_var(config('TRUST_PROXY', false), FILTER_VALIDATE_BOOLEAN) && !empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
    $l = array_map('trim', explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']));
    $ip = end($l);
  }
  return $ip;
}

function handle_request(): void {
  $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
  $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
  $res = new Res();
  $res->set(['X-Content-Type-Options' => 'nosniff', 'Referrer-Policy' => 'same-origin', 'X-Frame-Options' => 'SAMEORIGIN', 'Permissions-Policy' => 'camera=(self), geolocation=(self)']);
  try {
    if ($path === '/healthz') { get('SELECT 1 ok'); $res->json(['ok' => true]); }
    elseif (str_starts_with($path, '/api/') || $path === '/api' || str_starts_with($path, '/print/')) {
      $req = new Req();
      $req->method = $method; $req->path = $path; $req->query = $_GET; $req->ip = client_ip();
      $req->headers = [];
      foreach ($_SERVER as $k => $v) if (str_starts_with($k, 'HTTP_')) $req->headers[strtolower(str_replace('_', '-', substr($k, 5)))] = $v;
      if (isset($_SERVER['CONTENT_TYPE'])) $req->headers['content-type'] = $_SERVER['CONTENT_TYPE'];
      $req->rawBody = in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true) ? (string) file_get_contents('php://input') : '';
      if (strlen($req->rawBody) > 16 * 1024 * 1024) fail(413, 'Fichier trop lourd');
      $req->body = [];
      if ($path !== '/api/whop/webhook' && $req->rawBody !== '' && str_contains($req->headers['content-type'] ?? '', 'json')) {
        $b = json_decode($req->rawBody, true);
        if (!is_array($b) && json_last_error() !== JSON_ERROR_NONE) fail(400, 'Requête invalide');
        $req->body = is_array($b) ? $b : [];
      }
      if (authenticate($req, $res) && !build_app()->dispatch($req, $res) && str_starts_with($path, '/api'))
        $res->status(404)->json(['error' => 'Route inconnue']);
      if (!$res->sent) $res->status(404)->send('Not found');
    } elseif ($slug = legalSlug($path)) legalPage($res, $slug);
    else {
      // index.html : à la racine du site en ligne, dans app/public en développement
      foreach ([dirname(__DIR__) . '/index.html', dirname(__DIR__, 2) . '/public/index.html'] as $f) if (is_file($f)) break;
      $res->set('Cache-Control', 'no-cache')->send(page_html((string) file_get_contents($f), $path));
    }
  } catch (HttpError $e) {
    $res->status($e->status)->json(array_merge($e->data ?? [], ['error' => $e->getMessage()]));
  } catch (Throwable $e) {
    log_line('error.log', $e::class . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    $res->status(500)->json(['error' => 'Erreur du serveur, réessayez']);
  }
  http_response_code($res->status);
  foreach ($res->headers as $k => $v) header("$k: $v");
  // Pas de Content-Length : Apache compresse en gzip chez OVH, et une longueur fausse casse la page en HTTP/2
  if (!function_exists('fastcgi_finish_request')) header('Content-Length: ' . strlen($res->body));
  echo $res->body;

  // Après la réponse : notifications push et tâches de fond
  if (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
  else { ignore_user_abort(true); @ob_end_flush(); flush(); }
  try { push_flush(); lazy_tick(); } catch (Throwable $e) { log_line('error.log', 'après réponse : ' . $e->getMessage()); }
}
