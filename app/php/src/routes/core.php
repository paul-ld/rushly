<?php
// Routes : compte, connexion, équipe, tablette, réglages, notifications, fichiers, abonnement (module « core » de rushly.js).
declare(strict_types=1);

/** Number(x) pour un identifiant : -1 si ce n'est pas un nombre entier (ne trouve rien) */
function joinWith(array $inv, int $userId): void {
  $m = get('SELECT id FROM members WHERE est_id = ? AND user_id = ?', $inv['est_id'], $userId);
  if ($m) run('UPDATE members SET active = 1 WHERE id = ?', $m['id']);
  else run('INSERT INTO members (est_id, user_id, role, post, created_at) VALUES (?,?,?,?,?)', $inv['est_id'], $userId, $inv['role'], $inv['post'] ?: '', now());
}
function idnum($v): int { $n = num($v); return (is_float($n) && (is_nan($n) || floor($n) != $n)) ? -1 : (int) $n; }

function starterKit(int $est): void {
  $t = now();
  $tpl = function (string $title, string $zone, string $kind, array $items, array $o = []) use ($est, $t) {
    run('INSERT INTO templates (est_id, title, zone, kind, days, services, before_time, after_time, items, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
      $est, $title, $zone, $kind, '1111111', $o['services'] ?? 'all', $o['before'] ?? null, $o['after'] ?? null,
      json_out(array_map(fn($l) => ['label' => $l, 'photo' => false], $items)), $t);
  };
  $mep = ['Nappes et sets', 'Couverts salle', 'Verres essuyés', "Carafes d'eau remplies", 'Menus propres et complets'];
  $tpl('Ouverture', 'Salle', 'service', ['Allumer lumières et musique', 'Vérifier la caisse', 'Ouvrir la terrasse'], ['services' => 'midi', 'before' => '11:30']);
  $tpl('Mise en place salle', 'Salle', 'service', $mep, ['services' => 'midi', 'before' => '11:45']);
  $tpl('Mise en place salle', 'Salle', 'service', $mep, ['services' => 'soir', 'before' => '18:45']);
  $tpl('Fermeture salle', 'Salle', 'service', ['Chaises sur les tables', 'Terrasse rangée', 'Lumières éteintes'], ['services' => 'soir', 'after' => '22:30']);
  $tpl('Nettoyage cuisine', 'Cuisine', 'nettoyage', ['Plans de travail désinfectés', 'Sols lavés', 'Hotte dégraissée', 'Poubelles vidées'], ['services' => 'soir', 'after' => '22:00']);
  run('INSERT INTO equipment (est_id, name, min, max) VALUES (?,?,?,?)', $est, 'Chambre froide positive', 0, 4);
  run('INSERT INTO equipment (est_id, name, min, max) VALUES (?,?,?,?)', $est, 'Congélateur', -25, -18);
}

function routes_core(App $app): void {
  $app->get('/api/me', function (Req $req, Res $res) {
    $s = $req->est; $o = $req->member;
    $memberships = $req->user ? all('SELECT m.est_id, m.role, e.name FROM members m JOIN establishments e ON e.id = m.est_id WHERE m.user_id = ? AND m.active = 1 ORDER BY m.id', $req->user['id']) : [];
    $res->json([
      'user' => $req->user ? ['id' => $req->user['id'], 'name' => $req->user['name'], 'phone' => $req->user['phone']] : null,
      'tablet' => $req->tablet,
      'member' => $o ? ['id' => $o['id'], 'role' => $o['role'], 'post' => $o['post'], 'name' => $o['name'], 'has_pin' => !!$o['pin_hash']] : null,
      'est' => $s ? ['id' => $s['id'], 'name' => $s['name'], 'address' => $s['address'], 'plan' => effectivePlan($s), 'wanted_plan' => $s['plan'], 'wanted_period' => $s['wanted_period'], 'sub_status' => $s['sub_status'],
        'trial_ends' => $s['trial_ends'], 'settings' => settingsOf($s), 'geo_required' => $s['geo_required'], 'has_geo' => $s['lat'] !== null] : null,
      'service' => $s ? serviceFor($req) : null,
      'shift' => $req->shift,
      'login' => config('TWILIO_SID') ? 'sms' : 'email',
      'memberships' => $memberships,
      'unread' => $o ? get('SELECT COUNT(*) n FROM notifications WHERE member_id = ? AND `read` = 0', $o['id'])['n'] : 0,
      'vapid' => VAPID_PUBLIC(),
      'stripe' => !!config('STRIPE_SECRET_KEY'),
      'contact' => config('CONTACT_EMAIL'),
    ]);
  });

  $app->post('/api/auth/send', function (Req $req, Res $res) {
    throttleIp($req);
    $phone = loginId($req);
    $r = get('SELECT * FROM sms_codes WHERE phone = ?', $phone);
    if ($r && now() - $r['sent_at'] < 30000) fail(429, 'Attendez 30 secondes avant de redemander un code');
    $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    run('REPLACE INTO sms_codes (phone, code_hash, expires, attempts, sent_at) VALUES (?,?,?,0,?)', $phone, sha($phone . $code), now() + 10 * 60000, now());
    sendTo($phone, "$code est votre code Rushly", "Rushly : votre code de connexion est $code");
    $res->json(['ok' => true]); // le code n'est jamais renvoyé : sans Twilio il est dans logs/sms.log
  });

  $app->post('/api/auth/verify', function (Req $req, Res $res) {
    $phone = loginId($req);
    $r = get('SELECT * FROM sms_codes WHERE phone = ?', $phone);
    if (!$r || $r['expires'] < now() || $r['attempts'] >= 5) fail(400, 'Code expiré, demandez-en un nouveau');
    if (!hash_equals($r['code_hash'], sha($phone . s(body($req, 'code'))))) {
      run('UPDATE sms_codes SET attempts = attempts + 1 WHERE phone = ?', $phone);
      fail(400, 'Code incorrect');
    }
    run('DELETE FROM sms_codes WHERE phone = ?', $phone);
    $u = get('SELECT * FROM users WHERE phone = ?', $phone);
    if ($u) {
      if (truthy(body($req, 'name')) && !$u['name']) run('UPDATE users SET name = ? WHERE id = ?', slice(trim(s(body($req, 'name'))), 60), $u['id']);
    } else {
      run('INSERT INTO users (phone, name, created_at) VALUES (?,?,?)', $phone, slice(trim(s(body($req, 'name'))), 60), now());
      $u = get('SELECT * FROM users WHERE phone = ?', $phone);
    }
    $est = null;
    $inv = truthy(body($req, 'invite')) ? get('SELECT * FROM invites WHERE token = ?', s(body($req, 'invite'))) : null;
    if ($inv) {
      joinWith($inv, $u['id']);
      $est = $inv['est_id'];
    } else $est = get('SELECT est_id FROM members WHERE user_id = ? AND active = 1 ORDER BY id LIMIT 1', $u['id'])['est_id'] ?? null;
    endSession($req, $res);
    startSession($res, $u['id'], $est);
    $res->json(['ok' => true, 'needsSetup' => !$est, 'needsName' => !get('SELECT name FROM users WHERE id = ?', $u['id'])['name']]);
  });

  // Déjà connecté : rejoindre une équipe avec son lien, sans nouveau code
  $app->post('/api/join', function (Req $req, Res $res) {
    if (!$req->user || $req->tablet) fail(401, 'Connexion requise');
    $inv = get('SELECT * FROM invites WHERE token = ?', s(body($req, 'invite')));
    if (!$inv) fail(404, 'Invitation introuvable ou expirée');
    $name = trim(s(body($req, 'name')));
    if ($name !== '' && !$req->user['name']) run('UPDATE users SET name = ? WHERE id = ?', slice($name, 60), $req->user['id']);
    joinWith($inv, $req->user['id']);
    run('UPDATE sessions SET est_id = ? WHERE token = ?', $inv['est_id'], $req->sid);
    $res->json(['ok' => true]);
  });

  $app->post('/api/auth/logout', function (Req $req, Res $res) { endSession($req, $res); $res->json(['ok' => true]); });

  $app->post('/api/setup', function (Req $req, Res $res) {
    if (!$req->user) fail(401, 'Connexion requise');
    $estName = trim(s(body($req, 'estName')));
    $name = trim(s(truthy(body($req, 'name')) ? body($req, 'name') : $req->user['name']));
    if (!$estName || !$name) fail(400, "Nom et nom de l'établissement obligatoires");
    $id = tx(function () use ($req, $estName, $name) {
      run('UPDATE users SET name = ? WHERE id = ?', slice($name, 60), $req->user['id']);
      $id = run('INSERT INTO establishments (name, address, settings, plan, sub_status, trial_ends, created_at, wanted_period) VALUES (?,?,?,?,?,?,?,?)',
        slice($estName, 80), slice(s(body($req, 'address')), 200), json_out(DEFAULT_SETTINGS()),
        body($req, 'plan') === 'essentiel' ? 'essentiel' : 'pro', // l'offre choisie ; l'essai donne toujours accès au Pro
        'trial', now() + 30 * DAY, now(), body($req, 'period') === 'year' ? 'year' : 'month')['lastInsertRowid'];
      run('INSERT INTO members (est_id, user_id, role, post, created_at) VALUES (?,?,?,?,?)', $id, $req->user['id'], 'owner', '', now());
      starterKit($id);
      return $id;
    });
    run('UPDATE sessions SET est_id = ? WHERE token = ?', $id, $req->sid);
    $res->json(['ok' => true]);
  });

  $app->post('/api/profile', function (Req $req, Res $res) {
    if (!$req->user) fail(401, 'Connexion requise');
    $n = trim(s(body($req, 'name')));
    if (!$n) fail(400, 'Nom obligatoire');
    run('UPDATE users SET name = ? WHERE id = ?', slice($n, 60), $req->user['id']);
    $res->json(['ok' => true]);
  });

  $app->post('/api/me/pin', function (Req $req, Res $res) {
    $m = need($req, [], billing: true);
    if ($req->tablet) fail(403, 'Impossible depuis la tablette');
    run('UPDATE members SET pin_hash = ? WHERE id = ?', hashPin(body($req, 'pin')), $m['id']);
    $res->json(['ok' => true]);
  });

  $app->post('/api/switch', function (Req $req, Res $res) {
    if (!$req->user) fail(401, 'Connexion requise');
    $m = get('SELECT * FROM members WHERE user_id = ? AND est_id = ? AND active = 1', $req->user['id'], idnum(body($req, 'est_id')));
    if (!$m) fail(404, 'Établissement introuvable');
    run('UPDATE sessions SET est_id = ? WHERE token = ?', $m['est_id'], $req->sid);
    $res->json(['ok' => true]);
  });

  $app->get('/api/invite/:token', function (Req $req, Res $res) {
    $i = get('SELECT i.*, e.name est_name, u.name by_name FROM invites i JOIN establishments e ON e.id = i.est_id
      LEFT JOIN members m ON m.id = i.invited_by LEFT JOIN users u ON u.id = m.user_id WHERE i.token = ?', $req->params['token']);
    if (!$i) fail(404, 'Invitation introuvable ou expirée');
    $res->json(['est_name' => $i['est_name'], 'role' => $i['role'], 'post' => $i['post'], 'by' => $i['by_name']]);
  });

  $app->post('/api/team/invite', function (Req $req, Res $res) {
    $me = need($req, MANAGERS);
    $role = truthy(body($req, 'role')) ? body($req, 'role') : 'employee';
    if (!in_array($role, ['owner', 'manager', 'employee', 'extra', 'hr'], true)) fail(400, 'Rôle inconnu');
    if (in_array($role, ['owner', 'manager', 'hr'], true) && $me['role'] !== 'owner') fail(403, 'Seul le gérant peut inviter ce rôle');
    $t = token(12);
    run('INSERT INTO invites (token, est_id, role, post, invited_by, created_at) VALUES (?,?,?,?,?,?)', $t, $req->est['id'], $role, s(body($req, 'post')), $me['id'], now());
    $link = appUrl($req) . "/#/rejoindre/$t";
    if (truthy(body($req, 'phone')) || truthy(body($req, 'email'))) sendTo(loginId($req), "Rejoignez {$req->est['name']} sur Rushly", "{$me['name']} vous invite sur Rushly ({$req->est['name']}) : $link");
    $res->json(['link' => $link, 'qr' => qr_svg($link)]);
  });

  $app->get('/api/team', function (Req $req, Res $res) {
    need($req, [...MANAGERS, 'hr']);
    $p = presence($req->est['id']);
    $rows = all('SELECT m.id, m.role, m.post, m.favorite, m.active, m.weekly_hours, (m.pin_hash IS NOT NULL) has_pin, u.name, u.phone
      FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ? ORDER BY m.active DESC, u.name', $req->est['id']);
    $res->json(array_map(fn($o) => $o + ['status' => isset($p[$o['id']]) ? ($p[$o['id']]['break_start'] ? 'pause' : 'present') : 'off'], $rows));
  });

  $app->patch('/api/team/:id', function (Req $req, Res $res) {
    $me = need($req, MANAGERS);
    $r = get('SELECT * FROM members WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$r) fail(404, 'Membre introuvable');
    $o = $req->body;
    if (array_key_exists('role', $o) && $o['role'] !== $r['role']) {
      if ($me['role'] !== 'owner') fail(403, 'Seul le gérant change les rôles');
      if (!in_array($o['role'], ['owner', 'manager', 'employee', 'extra', 'hr'], true)) fail(400, 'Rôle inconnu');
      if ($r['role'] === 'owner' && get("SELECT COUNT(*) n FROM members WHERE est_id = ? AND role = 'owner' AND active = 1", $req->est['id'])['n'] < 2)
        fail(400, 'Il faut garder au moins un gérant');
      run('UPDATE members SET role = ? WHERE id = ?', $o['role'], $r['id']);
    }
    if (array_key_exists('post', $o)) run('UPDATE members SET post = ? WHERE id = ?', $o['post'] === null ? 'null' : (string) (is_bool($o['post']) ? ($o['post'] ? 'true' : 'false') : $o['post']), $r['id']);
    if (truthy($o['pin'] ?? null)) run('UPDATE members SET pin_hash = ? WHERE id = ?', hashPin($o['pin']), $r['id']);
    if (array_key_exists('active', $o)) {
      if ($r['role'] === 'owner' && !truthy($o['active'])) fail(400, "Impossible de retirer un gérant");
      run('UPDATE members SET active = ? WHERE id = ?', truthy($o['active']) ? 1 : 0, $r['id']);
    }
    if (array_key_exists('favorite', $o)) run('UPDATE members SET favorite = ? WHERE id = ?', truthy($o['favorite']) ? 1 : 0, $r['id']);
    if (array_key_exists('weekly_hours', $o)) {
      $w = $o['weekly_hours'];
      $n = num($w);
      run('UPDATE members SET weekly_hours = ? WHERE id = ?', $w === null || $w === '' ? null : max(0, min(60, is_nan((float) $n) ? 0 : $n)), $r['id']);
    }
    if (truthy($o['name'] ?? null)) run('UPDATE users SET name = ? WHERE id = ?', slice(s($o['name']), 60), $r['user_id']);
    $res->json(['ok' => true]);
  });

  $app->post('/api/tablet/enable', function (Req $req, Res $res) {
    need($req, MANAGERS);
    $est = $req->est['id'];
    endSession($req, $res);
    startSession($res, null, $est, 'tablet');
    $res->json(['ok' => true]);
  });

  $app->post('/api/tablet/exit', function (Req $req, Res $res) {
    if (!$req->tablet) fail(400, 'Pas en mode tablette');
    $m = get('SELECT * FROM members WHERE id = ? AND est_id = ? AND active = 1', idnum(body($req, 'member_id')), $req->est['id']);
    if (!$m || !in_array($m['role'], MANAGERS, true)) fail(403, 'Seul un manager peut quitter le mode tablette');
    verifyPinOrFail($m, body($req, 'pin'));
    endSession($req, $res);
    $res->json(['ok' => true]);
  });

  $app->get('/api/tablet/board', function (Req $req, Res $res) {
    if (!$req->tablet) fail(403, 'Réservé à la tablette');
    $p = presence($req->est['id']);
    $rows = all("SELECT m.id, m.role, m.post, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ? AND m.active = 1 AND m.role != 'hr' ORDER BY u.name", $req->est['id']);
    $res->json(array_map(function ($o) use ($p) {
      $c = $p[$o['id']] ?? null;
      return $o + ['status' => $c ? ($c['break_start'] ? 'pause' : 'present') : 'off', 'since' => $c['in_at'] ?? null];
    }, $rows));
  });

  $app->post('/api/tablet/actor', function (Req $req, Res $res) {
    if (!$req->tablet) fail(403, 'Réservé à la tablette');
    $m = get('SELECT * FROM members WHERE id = ? AND est_id = ? AND active = 1', idnum(body($req, 'member_id')), $req->est['id']);
    if (!$m) fail(404, 'Membre introuvable');
    verifyPinOrFail($m, body($req, 'pin'));
    $t = token();
    run("INSERT INTO sessions (token, est_id, kind, member_id, expires, created_at) VALUES (?,?,'actor',?,?,?)", $t, $req->est['id'], $m['id'], now() + 5 * 60000, now());
    $res->json(['actor' => $t]);
  });

  $app->get('/api/settings', function (Req $req, Res $res) {
    need($req, MANAGERS, billing: true);
    $s = $req->est;
    $res->json(['name' => $s['name'], 'address' => $s['address'], 'lat' => $s['lat'], 'lng' => $s['lng'], 'radius_m' => $s['radius_m'],
      'geo_required' => !!$s['geo_required'], 'settings' => settingsOf($s), 'wifi' => !!$s['wifi_ip'], 'on_wifi' => !!$s['wifi_ip'] && $s['wifi_ip'] === $req->ip]);
  });

  $app->post('/api/settings/wifi', function (Req $req, Res $res) {
    need($req, MANAGERS, billing: true);
    run('UPDATE establishments SET wifi_ip = ? WHERE id = ?', truthy(body($req, 'clear')) ? null : $req->ip, $req->est['id']);
    $res->json(['ok' => true]);
  });

  $app->put('/api/settings', function (Req $req, Res $res) {
    need($req, MANAGERS, billing: true);
    $b = $req->body;
    $set = array_merge(settingsOf($req->est), is_array($b['settings'] ?? null) ? $b['settings'] : []);
    if (!is_array($set['services']) || !array_is_list($set['services']) || !$set['services']) fail(400, 'Au moins un service est nécessaire');
    foreach ($set['services'] as $o)
      if (!truthy($o['id'] ?? null) || !preg_match('/^\d\d:\d\d$/', s($o['start'] ?? '')) || !preg_match('/^\d\d:\d\d$/', s($o['end'] ?? '')))
        fail(400, 'Horaires de service invalides');
    $radius = num($b['radius_m'] ?? null);
    run('UPDATE establishments SET name = ?, address = ?, lat = ?, lng = ?, radius_m = ?, geo_required = ?, settings = ? WHERE id = ?',
      slice(s(truthy($b['name'] ?? null) ? $b['name'] : $req->est['name']), 80), slice((string) ($b['address'] ?? $req->est['address']), 200),
      $b['lat'] ?? null, $b['lng'] ?? null, (is_nan((float) $radius) || !$radius) ? 150 : (int) $radius, truthy($b['geo_required'] ?? null) ? 1 : 0,
      json_out($set), $req->est['id']);
    $res->json(['ok' => true]);
  });

  $app->get('/api/notifications', function (Req $req, Res $res) {
    $m = need($req, [], billing: true);
    $res->json(all('SELECT * FROM notifications WHERE member_id = ? ORDER BY at DESC LIMIT 60', $m['id']));
  });
  $app->post('/api/notifications/read', function (Req $req, Res $res) {
    $m = need($req, [], billing: true);
    run('UPDATE notifications SET `read` = 1 WHERE member_id = ?', $m['id']);
    $res->json(['ok' => true]);
  });
  $app->post('/api/push/subscribe', function (Req $req, Res $res) {
    $m = need($req, [], billing: true);
    if ($req->tablet) fail(400, 'Pas de notifications sur la tablette partagée');
    $sub = body($req, 'subscription');
    if (!is_array($sub) || !str_starts_with(s($sub['endpoint'] ?? ''), 'https://') || !truthy($sub['keys'] ?? null)) fail(400, 'Abonnement invalide');
    run('REPLACE INTO push_subs (endpoint, member_id, `keys`) VALUES (?,?,?)', $sub['endpoint'], $m['id'], json_out($sub['keys']));
    $res->json(['ok' => true]);
  });

  $app->get('/api/files/:id', function (Req $req, Res $res) {
    $f = readFile_(idnum($req->params['id']));
    if (!$f) fail(404, 'Fichier introuvable');
    $r = $req->member;
    $ok = $f['kind'] === 'doc'
      ? (($req->user && !$req->tablet && $req->user['id'] === $f['owner_user'])
        || ($r && in_array($r['role'], ['owner', 'hr'], true) && !!get('SELECT 1 FROM members WHERE user_id = ? AND est_id = ?', $f['owner_user'], $r['est_id'])))
      : (!!$req->est && $f['est_id'] === $req->est['id'] && ($r || $req->tablet));
    if (!$ok) fail(403, 'Accès refusé');
    $res->set('Content-Type', $f['mime'])->set('Cache-Control', 'private, max-age=3600')
      ->set('Content-Disposition', (truthy($req->query['dl'] ?? null) ? 'attachment' : 'inline') . "; filename=\"{$f['name']}\"")->send($f['data']);
  });

  // Abonnement (Stripe)
  $stripe = function (string $path, array $params): array {
    $ch = curl_init("https://api.stripe.com/v1/$path");
    curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20,
      CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . config('STRIPE_SECRET_KEY')], CURLOPT_POSTFIELDS => http_build_query($params)]);
    $out = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $r = json_decode((string) $out, true) ?: [];
    if ($code < 200 || $code >= 300) { log_line('error.log', "Stripe $code $out"); fail(502, 'Stripe a refusé la demande'); }
    return $r;
  };
  $app->post('/api/billing/checkout', function (Req $req, Res $res) use ($stripe) {
    need($req, ['owner'], billing: true);
    if (!config('STRIPE_SECRET_KEY')) fail(503, 'Paiement pas encore configuré (clé Stripe manquante)');
    $plan = body($req, 'plan') === 'essentiel' ? 'essentiel' : 'pro';
    $year = body($req, 'period') === 'year';
    $price = config('STRIPE_PRICE_' . strtoupper($plan) . ($year ? '_YEAR' : ''));
    if (!$price) fail(503, $year ? 'Tarif annuel pas encore configuré dans Stripe' : 'Tarif pas encore configuré dans Stripe');
    $c = $req->est; $url = appUrl($req);
    $p = ['mode' => 'subscription', 'line_items[0][price]' => $price, 'line_items[0][quantity]' => '1', 'success_url' => "$url/#/abonnement?ok=1",
      'cancel_url' => "$url/#/abonnement", 'client_reference_id' => (string) $c['id'], 'metadata[est_id]' => (string) $c['id'], 'metadata[plan]' => $plan,
      'subscription_data[metadata][est_id]' => (string) $c['id'], 'subscription_data[metadata][plan]' => $plan];
    if ($c['sub_status'] === 'trial' && $c['trial_ends'] - now() > 2 * DAY) $p['subscription_data[trial_end]'] = (string) intdiv($c['trial_ends'], 1000);
    if ($c['stripe_customer']) $p['customer'] = $c['stripe_customer'];
    $res->json(['url' => $stripe('checkout/sessions', $p)['url'] ?? null]);
  });
  $app->post('/api/billing/portal', function (Req $req, Res $res) use ($stripe) {
    need($req, ['owner'], billing: true);
    if (!$req->est['stripe_customer']) fail(400, 'Aucun abonnement Stripe');
    $res->json(['url' => $stripe('billing_portal/sessions', ['customer' => $req->est['stripe_customer'], 'return_url' => appUrl($req) . '/#/abonnement'])['url'] ?? null]);
  });
  $app->post('/api/stripe/webhook', function (Req $req, Res $res) {
    $secret = config('STRIPE_WEBHOOK_SECRET');
    $sig = [];
    foreach (explode(',', $req->get('Stripe-Signature') ?? '') as $part) { $kv = explode('=', $part, 2); $sig[$kv[0]] = $kv[1] ?? null; }
    $body = $req->rawBody;
    $calc = $secret ? hash_hmac('sha256', ($sig['t'] ?? '') . '.' . $body, $secret) : null;
    if (!$calc || empty($sig['v1']) || !hash_equals($calc, (string) $sig['v1']) || abs(now() / 1000 - (float) ($sig['t'] ?? 0)) > 300) {
      $res->status(400)->send('bad signature');
      return;
    }
    $e = json_decode($body, true); $o = $e['data']['object'] ?? [];
    if ($e['type'] === 'checkout.session.completed')
      run("UPDATE establishments SET stripe_customer = ?, stripe_sub = ?, plan = ?, sub_status = 'active' WHERE id = ?",
        $o['customer'] ?? null, $o['subscription'] ?? null, ($o['metadata']['plan'] ?? null) ?: 'pro', idnum($o['client_reference_id'] ?? null));
    elseif (str_starts_with($e['type'], 'customer.subscription.')) {
      $st = $e['type'] === 'customer.subscription.deleted' ? 'canceled' : $o['status'];
      $estId = idnum($o['metadata']['est_id'] ?? null);
      run('UPDATE establishments SET sub_status = ?, plan = COALESCE(?, plan), stripe_sub = ? WHERE id = ? OR stripe_sub = ?',
        $st, ($o['metadata']['plan'] ?? null) ?: null, $o['id'], $estId > 0 ? $estId : -1, $o['id']);
    }
    $res->json(['received' => true]);
  });
}
