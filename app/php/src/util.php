<?php
// Rushly (PHP) : utilitaires (dates, services, fichiers chiffrés, SMS, notifications, zip) et authentification.
// Équivalent du module « util » et « auth » de server/rushly.js.
declare(strict_types=1);

const DAY = 86400000;
const MANAGERS = ['owner', 'manager'];
const STAFF = ['owner', 'manager', 'employee'];
const COOKIE = 'rush_s';

function DEFAULT_SETTINGS(): array {
  return [
    'services' => [['id' => 'midi', 'name' => 'Midi', 'start' => '11:00', 'end' => '15:00'], ['id' => 'soir', 'name' => 'Soir', 'start' => '18:00', 'end' => '23:00']],
    'posts' => ['Salle', 'Bar', 'Cuisine', 'Plonge'],
    'suppliers' => ['Primeur', 'Boucherie', 'Grossiste'],
    'auto_accept_first_yes' => true, 'block_incomplete' => false, 'favorites_delay_min' => 15,
    'break_auto_min' => 0, 'break_auto_after_h' => 6, 'forget_reminder_min' => 30, 'forget_alert_min' => 60, 'phone_punch' => true,
    // Nouveautés
    'anti_rush' => true, 'task_min_sec' => 20, 'points_enabled' => true, 'contract_hours' => 35, 'overtime_warn_h' => 8, 'overtime_alert_h' => 15,
  ];
}
/** Semaine de référence d'un plein temps en restauration : CCNT en Suisse, durée légale ailleurs. XX : autre pays */
const WEEK_HOURS = ['CH' => 42, 'FR' => 35, 'BE' => 38, 'LU' => 40, 'XX' => 40];
function settingsOf(array $est): array {
  $s = array_merge(DEFAULT_SETTINGS(), json_decode($est['settings'] ?: '{}', true) ?: []);
  if (!isset(WEEK_HOURS[s($s['work_country'] ?? '')])) {
    // Établissement créé avant le choix du pays : l'ancien réglage par défaut (35 h) suit le pays, une durée choisie reste
    $s['work_country'] = isset(WEEK_HOURS[$est['country'] ?? '']) ? $est['country'] : 'CH';
    if (num($s['contract_hours']) == 35) $s['contract_hours'] = WEEK_HOURS[$s['work_country']];
  }
  return $s;
}

/* ------------------------------------------------------------ Secrets : clé des fichiers et clés VAPID, hors du dossier web */
function secrets(): array {
  static $s;
  if ($s) return $s;
  $f = data_dir() . '/secret.json';
  $s = is_file($f) ? json_decode(file_get_contents($f), true) : [];
  $changed = false;
  if (empty($s['fileKey'])) { $s['fileKey'] = bin2hex(random_bytes(32)); $changed = true; }
  if (empty($s['vapid'])) { $s['vapid'] = vapid_generate(); $changed = true; }
  if ($changed) {
    @mkdir(data_dir(), 0700, true);
    file_put_contents($f, json_encode($s, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);
    @chmod($f, 0600);
  }
  return $s;
}
function file_key(): string { return hex2bin(config('FILE_KEY') ?: secrets()['fileKey']); }
function VAPID_PUBLIC(): string { return config('VAPID_PUBLIC_KEY') ?: secrets()['vapid']['publicKey']; }

/* ------------------------------------------------------------ Dates (fuseau de l'établissement, Europe/Zurich par défaut) */
function localDate(?int $t = null): string { return date('Y-m-d', intdiv($t ?? now(), 1000)); }
function at(string $date, string $hm): int {
  [$y, $m, $d] = array_map('intval', explode('-', $date));
  [$h, $mi] = array_map('intval', explode(':', $hm));
  return mktime($h, $mi, 0, $m, $d, $y) * 1000;
}
function hhmm(int $t): string { return date('H\hi', intdiv($t, 1000)); }
function token(int $n = 24): string { return b64url(random_bytes($n)); }
function sha(string $s): string { return hash('sha256', $s); }

function normPhone($v): string {
  $e = preg_replace('/[\s.\-()]/', '', s($v));
  if (preg_match('/^0\d{9}$/', $e)) $e = '+33' . substr($e, 1);
  if (!preg_match('/^\+\d{8,15}$/', $e)) fail(400, 'Numéro de téléphone invalide');
  return $e;
}
// Code PIN : bcrypt (la version Node utilisait scrypt, indisponible tel quel en PHP)
function hashPin($pin): string {
  if (!preg_match('/^\d{4}$/', (string) $pin)) fail(400, 'Le code PIN doit faire 4 chiffres');
  return password_hash((string) $pin, PASSWORD_BCRYPT);
}
function checkPin($pin, ?string $hash): bool {
  if (!$hash || !preg_match('/^\d{4}$/', (string) $pin)) return false;
  return password_verify((string) $pin, $hash);
}

/* ------------------------------------------------------------ Services */
function serviceWindow(array $est, string $key): array {
  [$date, $id] = explode('|', $key);
  $svc = null;
  foreach (settingsOf($est)['services'] as $sv) if (($sv['id'] ?? null) === $id) { $svc = $sv; break; }
  $svc ??= ['id' => $id, 'name' => $id, 'start' => '00:00', 'end' => '23:59'];
  $start = at($date, $svc['start']); $end = at($date, $svc['end']);
  if ($end <= $start) $end += DAY;
  return ['key' => $key, 'date' => $date, 'id' => $id, 'name' => $svc['name'], 'start' => $start, 'end' => $end];
}
function servicesOfDay(array $est, string $date): array {
  $l = array_map(fn($s) => serviceWindow($est, "$date|{$s['id']}"), settingsOf($est)['services']);
  usort($l, fn($a, $b) => $a['start'] <=> $b['start']);
  return $l;
}
function serviceList(array $est, ?int $t = null): array {
  $t ??= now();
  return array_merge(...array_map(fn($n) => servicesOfDay($est, localDate($t + $n * DAY)), [-1, 0, 1]));
}
function currentService(array $est, ?int $t = null): array {
  $t ??= now();
  $l = serviceList($est, $t);
  $i = -1;
  foreach ($l as $k => $s) if ($s['end'] + 90 * 60000 >= $t) { $i = $k; break; }
  return array_merge($l[$i] ?? [], ['prev' => $l[$i - 1] ?? null, 'next' => $l[$i + 1] ?? null]);
}
function previousServiceKey(array $est, string $key): ?string {
  $w = serviceWindow($est, $key);
  $l = serviceList($est, $w['start']);
  foreach ($l as $k => $s) if ($s['key'] === $key) return $l[$k - 1]['key'] ?? null;
  return null;
}

/* ------------------------------------------------------------ Service d'un extra
   Son écran de service (le même que celui d'un employé) s'ouvre 1 h avant le début de sa mission confirmée et se
   ferme 1 h après la fin. Il peut ensuite le rallonger, 1 h à la fois. Un extra pointé sans mission dans Rushly
   voit aussi l'écran, tant qu'il n'a pas pointé son départ. */
const SHIFT_MARGIN = 3600000;
const EXTEND_STEP = 3600000;
const EXTEND_LIMIT = 3 * 3600000;    // le bouton « Rallonger » reste proposé 3 h après la fermeture
const PUNCH_ONLY_MAX = 16 * 3600000; // un départ oublié n'ouvre pas l'écran pour toujours
function shiftOf(?array $est, ?array $m, ?int $t = null): ?array {
  if (!$est || ($m['role'] ?? null) !== 'extra') return null;
  $t ??= now(); $active = null; $ended = null;
  $in = get("SELECT in_at FROM punches WHERE member_id = ? AND status = 'open'", $m['id'])['in_at'] ?? null;
  foreach (all("SELECT q.id, q.date, q.start, q.end, q.post, r.extended_until FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id
      WHERE r.member_id = ? AND q.est_id = ? AND r.status = 'confirmed' AND q.status != 'annulée' AND q.date BETWEEN ? AND ? ORDER BY q.date, q.start",
      $m['id'], $est['id'], localDate($t - 2 * DAY), localDate($t + DAY)) as $q) {
    $start = at($q['date'], $q['start']); $end = at($q['date'], $q['end']);
    if ($end <= $start) $end += DAY;
    $until = max($end + SHIFT_MARGIN, $q['extended_until'] ?? 0);
    $s = ['request_id' => $q['id'], 'post' => $q['post'], 'start' => $start, 'end' => $end, 'until' => $until, 'extended' => !!$q['extended_until']];
    if ($t >= $start - SHIFT_MARGIN && $t < $until) $active ??= $s;
    elseif ($t >= $until && ($t < $until + EXTEND_LIMIT || ($in && $in >= $start - SHIFT_MARGIN && $in < $until))) $ended = $s;
  }
  if ($active) return ['state' => 'active'] + $active;
  if ($ended) return ['state' => 'ended'] + $ended;
  if ($in && $t - $in < PUNCH_ONLY_MAX) return ['state' => 'active', 'request_id' => null, 'post' => '', 'start' => $in, 'end' => null, 'until' => null, 'extended' => false];
  return null;
}
/** Le service affiché : pour un extra, toujours celui de sa mission, même s'il arrive en avance ou finit tard */
function serviceFor(Req $req): array {
  $s = $req->shift;
  if (($s['state'] ?? null) !== 'active' || !$s['end']) return currentService($req->est);
  $svc = currentService($req->est, min(max(now(), $s['start']), $s['end']));
  return $svc['start'] >= $s['end'] && $svc['prev'] ? currentService($req->est, $svc['prev']['end']) : $svc;
}

/* ------------------------------------------------------------ Équipe */
function managersOf(int $est): array { return pluck(all("SELECT id FROM members WHERE est_id = ? AND active = 1 AND role IN ('owner','manager')", $est), 'id'); }
function postsOf(array $m): array { return array_values(array_filter(array_map('trim', explode(',', s($m['post'] ?? ''))), fn($x) => $x !== '')); }
function staffOfPost(int $est, string $post): array {
  return pluck(array_filter(all("SELECT id, post FROM members WHERE est_id = ? AND active = 1 AND role != 'hr'", $est), fn($m) => in_array($post, postsOf($m), true)), 'id');
}
function allStaff(int $est): array { return pluck(all("SELECT id FROM members WHERE est_id = ? AND active = 1 AND role IN ('owner','manager','employee')", $est), 'id'); }
function nameMap(int $est): array {
  $o = [];
  foreach (all('SELECT m.id, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ?', $est) as $r) $o[$r['id']] = $r['name'];
  return $o;
}
function presence(int $est): array {
  $o = [];
  foreach (all("SELECT * FROM punches WHERE est_id = ? AND status = 'open'", $est) as $p) $o[$p['member_id']] = $p;
  return $o;
}

/* ------------------------------------------------------------ Fichiers chiffrés (AES-256-GCM), dans le dossier de données */
const MIME_EXT = ['image/jpeg' => '.jpg', 'image/png' => '.png', 'image/webp' => '.webp', 'application/pdf' => '.pdf'];
function files_dir(): string { $d = data_dir() . '/files'; if (!is_dir($d)) mkdir($d, 0700, true); return $d; }
function saveFile(?int $estId, ?int $ownerUser, string $kind, $dataUrl, $name = ''): int {
  if (!preg_match('/^data:([\w\/+.-]+);base64,(.+)$/s', s($dataUrl), $m) || !isset(MIME_EXT[$m[1]]))
    fail(400, 'Fichier non pris en charge (JPEG, PNG, WebP ou PDF)');
  $raw = base64_decode($m[2]);
  if (strlen($raw) > 10 * 1024 * 1024) fail(400, 'Fichier trop lourd (10 Mo max)');
  $iv = random_bytes(12); $tag = '';
  $enc = openssl_encrypt($raw, 'aes-256-gcm', file_key(), OPENSSL_RAW_DATA, $iv, $tag);
  $clean = slice(preg_replace('/[^\w.\- ]/u', '_', s($name)), 120) ?: $kind . MIME_EXT[$m[1]];
  $id = run('INSERT INTO files (est_id, owner_user, kind, name, mime, iv, tag, size, created_at) VALUES (?,?,?,?,?,?,?,?,?)',
    $estId, $ownerUser, $kind, $clean, $m[1], bin2hex($iv), bin2hex($tag), strlen($raw), now())['lastInsertRowid'];
  file_put_contents(files_dir() . "/$id.enc", $enc, LOCK_EX);
  return $id;
}
function readFile_(int $id): ?array {
  $f = get('SELECT * FROM files WHERE id = ?', $id);
  if (!$f) return null;
  $path = files_dir() . "/$id.enc";
  if (!is_file($path)) return null;
  $data = openssl_decrypt(file_get_contents($path), 'aes-256-gcm', file_key(), OPENSSL_RAW_DATA, hex2bin($f['iv']), hex2bin($f['tag']));
  if ($data === false) return null;
  return $f + ['data' => $data];
}
function deleteFile(?int $id): void {
  if (!$id) return;
  run('DELETE FROM files WHERE id = ?', $id);
  @unlink(files_dir() . "/$id.enc");
}

/* ------------------------------------------------------------ SMS (Twilio). Sans Twilio : journal privé, jamais dans la réponse. */
/** Identifiant de connexion : numéro de téléphone (code par SMS) ou adresse e-mail (code par e-mail).
    Il est gardé dans users.phone, unique dans les deux cas. */
function loginId(Req $req): string {
  if (!truthy(body($req, 'email'))) return normPhone(body($req, 'phone'));
  $e = strtolower(trim(s(body($req, 'email'))));
  if (strlen($e) > 120 || !preg_match('/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/D', $e)) fail(400, 'Adresse e-mail invalide');
  return $e;
}
function sendTo(string $id, string $subject, string $text): void { str_contains($id, '@') ? sendMail($id, $subject, $text) : sendSms($id, $text); }
/** E-mail envoyé par l'hébergement (mail() d'OVH, sans abonnement). MAIL_FROM = 'log' : écrit dans logs/mail.log, pour les essais. */
function mailFrom(): string {
  $host = parse_url((string) config('APP_URL', ''), PHP_URL_HOST) ?: 'rushly.ch';
  return (string) config('MAIL_FROM', 'noreply@' . preg_replace('/^(app|www)\./', '', $host));
}
function sendMail(string $to, string $subject, string $text): void {
  $from = mailFrom();
  if ($from === 'log' || is_dev()) { log_line('mail.log', "→ $to : " . str_replace("\n", ' ', $text)); return; }
  $utf8 = fn($t) => '=?UTF-8?B?' . base64_encode(str_replace(["\r", "\n"], ' ', $t)) . '?=';
  $headers = ['From' => "Rushly <$from>", 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64', 'Auto-Submitted' => 'auto-generated'];
  if ($c = config('CONTACT_EMAIL')) $headers['Reply-To'] = $c;
  if (!@mail($to, $utf8($subject), chunk_split(base64_encode($text)), $headers, '-f' . $from)) {
    log_line('error.log', "e-mail refusé par le serveur → $to"); fail(502, "L'envoi de l'e-mail a échoué");
  }
}
function sendSms(string $to, string $text): void {
  $sid = config('TWILIO_SID');
  if (!$sid) { log_line('sms.log', "→ $to : $text"); return; }
  $ch = curl_init("https://api.twilio.com/2010-04-01/Accounts/$sid/Messages.json");
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
    CURLOPT_USERPWD => $sid . ':' . config('TWILIO_TOKEN'), CURLOPT_POSTFIELDS => http_build_query(['To' => $to, (str_starts_with((string) config('TWILIO_FROM'), 'MG') ? 'MessagingServiceSid' : 'From') => config('TWILIO_FROM'), 'Body' => $text])]);
  $out = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  if ($code < 200 || $code >= 300) { log_line('error.log', "SMS $code $out"); fail(502, "L'envoi du SMS a échoué"); }
}

/* ------------------------------------------------------------ Notifications : en base, puis push envoyé après la réponse */
function notify(array $memberIds, array $n): void {
  $title = $n['title']; $body = $n['body'] ?? ''; $url = $n['url'] ?? '/'; $t = now();
  foreach (array_unique(array_filter($memberIds)) as $m) {
    run('INSERT INTO notifications (member_id, title, body, url, at) VALUES (?,?,?,?,?)', $m, $title, $body, $url, $t);
    foreach (all('SELECT * FROM push_subs WHERE member_id = ?', $m) as $sub)
      push_queue($sub['endpoint'], json_decode($sub['keys'], true) ?: [], json_out(['title' => $title, 'body' => $body, 'url' => $url]));
  }
}

/* ------------------------------------------------------------ Zip sans compression (comme la version Node) */
function zip(array $entries): string {
  $local = ''; $central = ''; $offset = 0;
  foreach ($entries as $e) {
    $name = $e['name']; $data = $e['data']; $crc = crc32($data); $len = strlen($data);
    $h = pack('VvvvvvVVVvv', 0x04034b50, 20, 0x0800, 0, 0, 33, $crc, $len, $len, strlen($name), 0);
    $c = pack('VvvvvvvVVVvvvvvVV', 0x02014b50, 20, 20, 0x0800, 0, 0, 33, $crc, $len, $len, strlen($name), 0, 0, 0, 0, 0, $offset);
    $local .= $h . $name . $data; $central .= $c . $name;
    $offset += 30 + strlen($name) + $len;
  }
  $n = count($entries);
  return $local . $central . pack('VvvvvVVv', 0x06054b50, 0, 0, $n, $n, strlen($central), $offset, 0);
}

/* ------------------------------------------------------------ Authentification */
function startSession(Res $res, ?int $userId = null, ?int $estId = null, string $kind = 'user'): string {
  $t = token(); $life = ($kind === 'tablet' ? 365 : 90) * DAY;
  run('INSERT INTO sessions (token, user_id, est_id, kind, expires, created_at) VALUES (?,?,?,?,?,?)', $t, $userId, $estId, $kind, now() + $life, now());
  $res->cookie(COOKIE, $t, ['maxAge' => $life]);
  return $t;
}
function endSession(Req $req, Res $res): void {
  if ($req->sid) run('DELETE FROM sessions WHERE token = ?', $req->sid);
  $res->clearCookie(COOKIE);
}
function memberOf(int $est, int $user): ?array {
  return get("SELECT m.*, u.name, u.phone FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ? AND m.user_id = ? AND m.active = 1", $est, $user);
}
/** En développement seulement (config DEV) et en local : X-Demo-As pour se mettre à la place d'un membre */
function demoSession(Req $req): array|false|null {
  $as = $req->get('X-Demo-As');
  if (!$as || !is_dev() || !in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true) || $req->get('X-Forwarded-For')) return false;
  if ($as === 'none') return null;
  if ($as === 'tablet') { $e = get('SELECT id FROM establishments ORDER BY id LIMIT 1'); return $e ? ['kind' => 'tablet', 'est_id' => $e['id'], 'user_id' => null] : null; }
  $m = get('SELECT m.user_id, m.est_id FROM members m JOIN users u ON u.id = m.user_id WHERE u.phone = ? AND m.active = 1 ORDER BY m.id LIMIT 1', $as);
  return $m ? ['kind' => 'user', 'user_id' => $m['user_id'], 'est_id' => $m['est_id']] : null;
}
/** Renvoie false si la requête est refusée (réponse déjà écrite) */
function authenticate(Req $req, Res $res): bool {
  if ($req->method !== 'GET' && $req->path !== '/api/whop/webhook' && $req->get('X-Rush') !== '1') { $res->status(403)->json(['error' => 'Requête refusée']); return false; }
  $cookie = $_COOKIE[COOKIE] ?? null;
  $s = $cookie ? get('SELECT * FROM sessions WHERE token = ? AND expires > ?', $cookie, now()) : null;
  $demo = demoSession($req);
  if ($demo !== false) $s = $demo;
  if (!$s) return true;
  $req->sid = $demo === false ? $cookie : null;
  $req->session = $s;
  if ($s['est_id']) $req->est = get('SELECT * FROM establishments WHERE id = ?', $s['est_id']);
  if ($s['user_id']) $req->user = get('SELECT * FROM users WHERE id = ?', $s['user_id']);
  if ($s['kind'] === 'user' && $req->est && $req->user) $req->member = memberOf($req->est['id'], $req->user['id']);
  if ($s['kind'] === 'tablet') {
    $req->tablet = true;
    $actor = $req->get('X-Actor');
    $a = $actor ? get("SELECT * FROM sessions WHERE token = ? AND kind = 'actor' AND est_id = ? AND expires > ?", $actor, $s['est_id'], now()) : null;
    if ($a) $req->member = get('SELECT m.*, u.name, u.phone FROM members m JOIN users u ON u.id = m.user_id WHERE m.id = ? AND m.active = 1', $a['member_id']);
  }
  $req->shift = shiftOf($req->est, $req->member);
  // Pendant la mission, « mes tâches » comprend le poste de la mission en plus de ses postes habituels
  if (($req->shift['state'] ?? null) === 'active' && $req->shift['post'])
    $req->member['post'] = implode(',', array_unique([zoneOf($req->shift['post']), ...postsOf($req->member)]));
  return true;
}
function effectivePlan(?array $est): ?string {
  if (!$est) return null;
  if ($est['sub_status'] === 'trial') return // établissements créés avant les offres payantes
    $est['trial_ends'] > now() ? 'pro' : null;
  if ($est['sub_status'] === 'free') return 'pro'; // compte gratuit (FREE_ACCOUNTS dans config.php)
  return in_array($est['sub_status'], ['active', 'trialing', 'past_due'], true) ? $est['plan'] : null;
}
/** need(req, roles, {pro, billing}) */
function need(Req $req, array $roles = [], bool $pro = false, bool $billing = false): array {
  if (!$req->member) fail(401, 'Connexion requise');
  if ($roles && !in_array($req->member['role'], $roles, true)) fail(403, "Vous n'avez pas accès à cette fonction");
  if (!$billing) {
    $p = effectivePlan($req->est);
    if (!$p) fail(402, "L'établissement n'a pas d'abonnement actif");
    if ($pro && $p !== 'pro') fail(402, "Fonction réservée à l'offre Service");
  }
  return $req->member;
}
function appUrl(Req $req): string {
  if ($u = config('APP_URL')) return rtrim($u, '/');
  $https = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
  return ($https ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost');
}
/** Offre Essentiel : 15 salariés au plus (managers, employés, RH), sans extras */
function checkSeat(int $estId, string $role, int $exceptMember = 0): void {
  $est = get('SELECT * FROM establishments WHERE id = ?', $estId);
  if (effectivePlan($est) !== 'essentiel') return;
  if ($role === 'extra') fail(402, "Les extras font partie de l'offre Service");
  if ($role === 'owner') return;
  $n = get("SELECT COUNT(*) n FROM members WHERE est_id = ? AND active = 1 AND role IN ('manager','employee','hr') AND id <> ?", $estId, $exceptMember)['n'];
  if ($n >= 15) fail(402, "L'offre Essentiel est limitée à 15 salariés");
}
function checkPassword($p): string {
  $p = s($p);
  if (mb_strlen($p) < 8 || strlen($p) > 72) fail(400, 'Le mot de passe doit faire au moins 8 caractères');
  return $p;
}
/** Comptes gratuits : 'FREE_ACCOUNTS' => ['adresse e-mail' => 'empreinte du mot de passe'] dans config.php */
function freeAccounts(): array { $a = config('FREE_ACCOUNTS', []); return is_array($a) ? array_change_key_case($a) : []; }
function isFree(string $login): bool { return array_key_exists($login, freeAccounts()); }
function seedFreeAccounts(): void {
  foreach (freeAccounts() as $mail => $hash) {
    $k = 'free:' . substr(sha($mail . $hash), 0, 40);
    if (get('SELECT v FROM kv WHERE k = ?', $k) || !run('INSERT IGNORE INTO kv (k, v) VALUES (?,?)', $k, (string) now())['changes']) continue;
    run('INSERT IGNORE INTO users (phone, name, created_at) VALUES (?,?,?)', $mail, '', now());
    run('UPDATE users SET pass_hash = ? WHERE phone = ?', $hash, $mail);
    run("UPDATE establishments SET sub_status = 'free' WHERE id IN (SELECT est_id FROM members m JOIN users u ON u.id = m.user_id WHERE u.phone = ? AND m.role = 'owner')", $mail);
    welcome($mail, '');
  }
}
/** Confirmation de création de compte. Un e-mail refusé ne bloque jamais l'inscription. */
function welcome(string $login, string $name): void {
  if (!str_contains($login, '@')) return;
  $url = rtrim((string) config('APP_URL', 'https://app.rushly.ch'), '/');
  try {
    sendMail($login, 'Votre compte Rushly est créé', 'Bonjour' . ($name !== '' ? " $name" : '') . ",\n\nVotre compte Rushly est bien créé.\n\nVotre identifiant : $login\nPour vous connecter : $url/connexion\n\n"
      . "Si vous n'avez pas demandé ce compte, ignorez cet e-mail.\n\nL'équipe Rushly");
  } catch (Throwable $e) { log_line('error.log', 'confirmation de compte : ' . $e->getMessage()); }
}
/** Limites : remplacent les compteurs en mémoire de la version Node */
function throttleIp(Req $req, int $max = 20): void { throttleKey('ip:' . $req->ip, $max); }
function throttleKey(string $k, int $max): void {
  $t = now();
  run('DELETE FROM throttle WHERE at < ?', $t - 3600000);
  if ((int) get('SELECT COUNT(*) n FROM throttle WHERE k = ? AND at > ?', $k, $t - 3600000)['n'] >= $max) fail(429, 'Trop de tentatives, réessayez plus tard');
  run('INSERT INTO throttle (k, at) VALUES (?,?)', $k, $t);
}
function verifyPinOrFail(array $m, $pin): void {
  $f = get('SELECT * FROM pin_fails WHERE member_id = ?', $m['id']) ?? ['n' => 0, 'until' => 0];
  if ($f['until'] > now()) fail(429, 'Code bloqué 5 minutes après 5 erreurs');
  if (!$m['pin_hash']) fail(400, 'Pas encore de code PIN : demandez-le à votre manager');
  if (!checkPin($pin, $m['pin_hash'])) {
    $n = $f['n'] + 1; $until = $f['until'];
    if ($n >= 5) { $n = 0; $until = now() + 5 * 60000; }
    run('REPLACE INTO pin_fails (member_id, n, until) VALUES (?,?,?)', $m['id'], $n, $until);
    fail(403, 'Code PIN incorrect');
  }
  run('DELETE FROM pin_fails WHERE member_id = ?', $m['id']);
}
