<?php
// Connexion Google et liste des adresses e-mail recueillies. Propre à la version PHP (production).
declare(strict_types=1);

/** Garde chaque adresse saisie, même si l'inscription n'est pas terminée (effacée après 12 mois si elle n'est jamais confirmée) */
function keepContact(string $id, string $source, bool $verified = false): void {
  if (!str_contains($id, '@')) return;
  $src = in_array($source, ['inscription', 'invitation', 'google'], true) ? $source : 'connexion';
  run('INSERT INTO contacts (email, source, first_at, last_at, verified_at) VALUES (?,?,?,?,?)
    ON DUPLICATE KEY UPDATE last_at = VALUES(last_at), verified_at = COALESCE(verified_at, VALUES(verified_at))', $id, $src, now(), now(), $verified ? now() : null);
}
function purgeContacts(int $t): void { run('DELETE FROM contacts WHERE verified_at IS NULL AND last_at < ?', $t - 365 * DAY); }
function isAdmin(?array $user): bool { return $user && in_array(strtolower($user['phone']), array_map('strtolower', (array) config('ADMIN_EMAILS', [])), true); }

/** Ouvre la session de l'utilisateur, dans son premier établissement */
function openAccount(Req $req, Res $res, array $u, ?int $est = null): array {
  $est ??= get('SELECT est_id FROM members WHERE user_id = ? AND active = 1 ORDER BY id LIMIT 1', $u['id'])['est_id'] ?? null;
  endSession($req, $res);
  startSession($res, $u['id'], $est);
  return ['ok' => true, 'needsSetup' => !$est, 'needsName' => !get('SELECT name FROM users WHERE id = ?', $u['id'])['name']];
}

const GOOGLE_COOKIE = 'rushly_google';
function googleRedirect(): string { return rtrim((string) config('APP_URL', 'https://app.rushly.ch'), '/') . '/api/auth/google/callback'; }
/** Échange le code contre l'identité. Le jeton vient directement de Google en HTTPS : ses champs suffisent, sans revérifier sa signature */
function googleIdentity(string $code, string $nonce): array {
  $ch = curl_init((string) config('GOOGLE_TOKEN_URL', 'https://oauth2.googleapis.com/token'));
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15, CURLOPT_POSTFIELDS => http_build_query([
    'code' => $code, 'client_id' => config('GOOGLE_CLIENT_ID'), 'client_secret' => config('GOOGLE_CLIENT_SECRET'), 'redirect_uri' => googleRedirect(), 'grant_type' => 'authorization_code'])]);
  $out = curl_exec($ch); $status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  $token = $status === 200 ? (json_decode((string) $out, true)['id_token'] ?? '') : '';
  $c = json_decode((string) base64_decode(strtr(explode('.', $token)[1] ?? '', '-_', '+/')), true) ?: [];
  $ok = in_array($c['iss'] ?? '', ['https://accounts.google.com', 'accounts.google.com'], true) && ($c['aud'] ?? '') === config('GOOGLE_CLIENT_ID')
    && ($c['exp'] ?? 0) > time() - 60 && hash_equals($nonce, (string) ($c['nonce'] ?? '')) && !empty($c['sub']) && !empty($c['email']) && filter_var($c['email_verified'] ?? false, FILTER_VALIDATE_BOOLEAN);
  if (!$ok) {
    // Sans le jeton ni l'adresse : seulement de quoi comprendre un mauvais réglage (invalid_client, redirect_uri_mismatch…)
    log_line('error.log', "Google $status " . ($status === 200 ? 'identité refusée' : slice((string) (json_decode((string) $out, true)['error'] ?? ''), 60)));
    fail(400, 'google');
  }
  return $c;
}

function routes_account(App $app): void {
  $app->get('/api/auth/google', function (Req $req, Res $res) {
    if (!config('GOOGLE_CLIENT_ID')) fail(404, "La connexion Google n'est pas activée");
    $next = (string) (is_string($req->query['next'] ?? null) ? $req->query['next'] : '/');
    if (!preg_match('#^/(?!/)[\w/?=&-]{0,200}$#D', $next)) $next = '/';
    $state = token(); $nonce = token();
    $res->cookie(GOOGLE_COOKIE, json_out([$state, $nonce, $next]), ['maxAge' => 10 * 60000]);
    $res->status(302)->set('Cache-Control', 'no-store')->set('Location', 'https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query(['client_id' => config('GOOGLE_CLIENT_ID'), 'redirect_uri' => googleRedirect(),
      'response_type' => 'code', 'scope' => 'openid email profile', 'state' => $state, 'nonce' => $nonce, 'prompt' => 'select_account']))->send('');
  });

  $app->get('/api/auth/google/callback', function (Req $req, Res $res) {
    $saved = json_decode((string) ($_COOKIE[GOOGLE_COOKIE] ?? ''), true);
    $res->clearCookie(GOOGLE_COOKIE);
    $to = fn(string $p) => $res->status(302)->set('Cache-Control', 'no-store')->set('Location', '/#' . $p)->send('');
    if (($req->query['error'] ?? '') === 'access_denied') return $to(is_array($saved) ? $saved[2] : '/connexion'); // « Annuler » chez Google
    try {
      throttleIp($req);
      if (!config('GOOGLE_CLIENT_ID') || !is_array($saved) || !is_string($req->query['state'] ?? null) || !hash_equals($saved[0], $req->query['state']) || !is_string($req->query['code'] ?? null)) fail(400, 'google');
      $g = googleIdentity($req->query['code'], $saved[1]);
    } catch (HttpError) { return $to('/connexion?google=erreur'); }
    $mail = strtolower($g['email']);
    keepContact($mail, 'google', true);
    $u = get('SELECT * FROM users WHERE google_sub = ?', $g['sub']);
    if (!$u && ($u = get('SELECT * FROM users WHERE phone = ?', $mail))) {
      // Google ne fait autorité que sur Gmail et les domaines Workspace : pour une autre adresse déjà inscrite, le code par e-mail reste nécessaire
      if (!str_ends_with($mail, '@gmail.com') && empty($g['hd'])) return $to('/connexion?google=code');
      run('UPDATE users SET google_sub = ? WHERE id = ?', $g['sub'], $u['id']);
    }
    $name = slice(trim((string) ($g['name'] ?? '')), 60);
    if (!$u) {
      run('INSERT INTO users (phone, name, created_at, google_sub) VALUES (?,?,?,?)', $mail, $name, now(), $g['sub']);
      $u = get('SELECT * FROM users WHERE phone = ?', $mail);
      welcome($mail, $name);
    } elseif (!$u['name'] && $name !== '') run('UPDATE users SET name = ? WHERE id = ?', $name, $u['id']);
    openAccount($req, $res, $u);
    $to($saved[2]);
  });

  // Adresses recueillies : réservé aux ADMIN_EMAILS de config.php
  $rows = fn() => all("SELECT c.*, u.name, (SELECT e.name FROM members m JOIN establishments e ON e.id = m.est_id WHERE m.user_id = u.id AND m.active = 1 ORDER BY m.id LIMIT 1) est_name
    FROM contacts c LEFT JOIN users u ON u.phone = c.email ORDER BY c.first_at DESC, c.email");
  $app->get('/api/contacts', function (Req $req, Res $res) use ($rows) {
    if (!isAdmin($req->user)) fail(403, 'Accès refusé');
    $res->json($rows());
  });
  $app->get('/api/contacts/export.csv', function (Req $req, Res $res) use ($rows) {
    if (!isAdmin($req->user)) fail(403, 'Accès refusé');
    sendCsv($res, 'contacts-rushly', ['E-mail', 'Nom', 'Établissement', 'Origine', 'Première visite', 'Adresse confirmée'],
      array_map(fn($c) => [csvCell($c['email']), csvCell($c['name']), csvCell($c['est_name']), csvCell($c['source']), date('d.m.Y', intdiv((int) $c['first_at'], 1000)), $c['verified_at'] ? 'oui' : 'non'], $rows()));
  });
  $app->post('/api/contacts/delete', function (Req $req, Res $res) {
    if (!isAdmin($req->user)) fail(403, 'Accès refusé');
    run('DELETE FROM contacts WHERE email = ?', strtolower(s(body($req, 'email'))));
    $res->json(['ok' => true]);
  });
}
