<?php
// Routes : hygiène (HACCP), pointage, heures, extras et missions, documents, messages, pages à imprimer.
declare(strict_types=1);

const DOC_TYPES = ['identite' => "Pièce d'identité", 'sejour' => 'Titre de séjour', 'secu' => 'Numéro de sécurité sociale', 'rib' => 'RIB',
  'domicile' => 'Justificatif de domicile', 'contrat' => 'Contrats signés'];
function docRetentionMonths(): int { $n = (int) config('DOC_RETENTION_MONTHS', 24); return $n ?: 24; }

/** +x en JavaScript (NaN si la clé est absente) */
function jsplus(array $a, string $k): float|int {
  if (!array_key_exists($k, $a)) return NAN;
  $v = $a[$k];
  if (is_array($v)) return NAN;
  return num($v);
}
function finite($v): bool { return (is_int($v) || is_float($v)) && is_finite((float) $v); }
function fmtTemp($t): string { return str_replace('.', ',', js_str(floor($t * 10 + 0.5) / 10)) . ' °C'; }
function fmtDur($ms): string { $e = max(0, js_round($ms / 60000)); return intdiv($e, 60) . 'h' . pad2($e % 60); }
/** « 21/12/2026 14:05 » */
function frDateTime(int $t): string { return date('d/m/Y H:i', intdiv($t, 1000)); }
function distance($la1, $lo1, $la2, $lo2): float {
  $r = M_PI / 180;
  $o = sin(($la2 - $la1) * $r / 2) ** 2 + cos($la1 * $r) * cos($la2 * $r) * sin(($lo2 - $lo1) * $r / 2) ** 2;
  return 2 * 6371000 * asin(sqrt($o));
}
function needPro(Req $req): void { if (effectivePlan($req->est) !== 'pro') fail(402, "Fonction réservée à l'offre Pro"); }

function docStatus(int $userId): array {
  $na = get('SELECT sejour_na FROM doc_flags WHERE user_id = ?', $userId)['sejour_na'] ?? 1;
  $types = array_merge(['identite', 'secu', 'rib', 'domicile', 'contrat'], $na ? [] : ['sejour']);
  $today = localDate(); $soon = localDate(now() + 30 * DAY);
  $docs = all('SELECT * FROM documents WHERE user_id = ? ORDER BY uploaded_at DESC', $userId);
  $has = fn($t) => (bool) array_filter($docs, fn($u) => $u['type'] === $t && (!$u['expires'] || $u['expires'] >= $today));
  $missing = array_values(array_filter($types, fn($t) => !$has($t)));
  return ['complete' => !$missing, 'count' => count($types) - count($missing), 'total' => count($types),
    'missing' => array_map(fn($t) => DOC_TYPES[$t], $missing),
    'expiring' => array_values(array_filter($docs, fn($p) => $p['expires'] && $p['expires'] >= $today && $p['expires'] <= $soon)),
    'sejour_na' => !!$na, 'docs' => $docs];
}
/** Demandes d'extras visibles par un extra (les favoris voient aussi celles réservées aux favoris) */
function visibleRequests(int $est, array $m): array {
  return array_values(array_filter(all("SELECT * FROM dispo_requests WHERE est_id = ? AND status != 'annulée' AND date >= ? ORDER BY date, start", $est, localDate()),
    fn($n) => $n['mode'] === 'all' || $m['favorite']));
}
function confirmResponse(array $q, array $r, array $est): void {
  run("UPDATE dispo_responses SET status = 'confirmed' WHERE id = ?", $r['id']);
  if (get("SELECT COUNT(*) n FROM dispo_responses WHERE request_id = ? AND status = 'confirmed'", $q['id'])['n'] >= $q['count'])
    run("UPDATE dispo_requests SET status = 'pourvue' WHERE id = ?", $q['id']);
  notify([$r['member_id']], ['title' => 'Mission confirmée · ' . frDate($q['date']),
    'body' => "{$q['start']} – {$q['end']} · {$q['post']} · {$est['name']}" . ($est['address'] ? " · {$est['address']}" : '') . ($q['note'] ? " · {$q['note']}" : ''), 'url' => '/#/missions']);
}
/** Une place se libère : on passe au premier de la liste d'attente */
function refill(array $q, array $est): void {
  if (get("SELECT COUNT(*) n FROM dispo_responses WHERE request_id = ? AND status IN ('confirmed','pending')", $q['id'])['n'] >= $q['count']) return;
  run("UPDATE dispo_requests SET status = 'ouverte' WHERE id = ?", $q['id']);
  $w = get("SELECT * FROM dispo_responses WHERE request_id = ? AND status = 'waitlist' ORDER BY at LIMIT 1", $q['id']);
  if (!$w) return;
  if (truthy(settingsOf($est)['auto_accept_first_yes'])) confirmResponse($q, $w, $est);
  else {
    run("UPDATE dispo_responses SET status = 'pending' WHERE id = ?", $w['id']);
    notify(managersOf($est['id']), ['title' => 'Extra à confirmer', 'body' => js_str(nameMap($est['id'])[$w['member_id']] ?? null) . ' · ' . frDate($q['date']) . " {$q['start']}", 'url' => "/#/extras/demande/{$q['id']}"]);
  }
}
function punchOut(array $t, array $names, array $posts): array {
  return array_merge($t, ['name' => $names[$t['member_id']] ?? null, 'post' => $posts[$t['member_id']] ?? null,
    'duration' => $t['out_at'] ? $t['out_at'] - $t['in_at'] - $t['break_min'] * 60000 : null]);
}
function namesAndPosts(int $est): array {
  $posts = [];
  foreach (all('SELECT id, post, role FROM members WHERE est_id = ?', $est) as $f) $posts[$f['id']] = $f['role'] === 'extra' ? trim("Extra {$f['post']}") : $f['post'];
  return [nameMap($est), $posts];
}
/** Début du jour (heure locale) d'une date AAAA-MM-JJ, ou null si la date est invalide */
function dayStartOf($iso, string $hm = '00:00'): ?int {
  if (!is_string($iso) || !preg_match('/^(\d{4})-(\d\d)-(\d\d)$/', $iso, $m) || !checkdate((int) $m[2], (int) $m[3], (int) $m[1])) return null;
  [$h, $mi, $s] = array_map('intval', explode(':', "$hm:0"));
  return mktime($h, $mi, $s, (int) $m[2], (int) $m[3], (int) $m[1]) * 1000;
}
function validatedRows(Req $req): array {
  need($req, MANAGERS, pro: true);
  $fq = $req->query['from'] ?? null; $tq = $req->query['to'] ?? null;
  $from = dayStartOf(truthy($fq) ? $fq : localDate(now() - 6 * DAY));
  $to = dayStartOf(truthy($tq) ? $tq : localDate(), '23:59:59');
  [$names, $posts] = namesAndPosts($req->est['id']);
  $rows = ($from === null || $to === null) ? [] : array_map(fn($b) => array_merge(punchOut($b, $names, $posts), [
    'corrections' => array_map(fn($g) => array_merge($g, ['by' => $names[$g['by_id']] ?? null]), all('SELECT * FROM punch_corrections WHERE punch_id = ?', $b['id'])),
  ]), all("SELECT * FROM punches WHERE est_id = ? AND status = 'validated' AND in_at BETWEEN ? AND ? ORDER BY member_id, in_at", $req->est['id'], $from, $to));
  return ['rows' => $rows, 'from' => $from, 'to' => $to];
}
function printPage(string $title, string $body): string {
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>' . h($title) . '</title>
<style>body{font:13px/1.4 system-ui,sans-serif;margin:32px;color:#1a1a1a}h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:28px 0 8px}
table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:6px 8px;text-align:left}th{background:#f4f2ee}.bad{color:#b91c1c;font-weight:600}
.muted{color:#666}.bar{display:flex;gap:8px;margin:16px 0}button{font:inherit;padding:8px 14px;border-radius:8px;border:1px solid #1a1a1a;background:#1a1a1a;color:#fff;cursor:pointer}
@media print{.bar{display:none}body{margin:12mm}}</style></head><body>
<div class="bar"><button onclick="print()">Enregistrer en PDF / imprimer</button></div>' . $body . '</body></html>';
}

function routes_extras(App $app): void {
  /* ---------------------------------------------------------------- Hygiène */
  $app->get('/api/hygiene', function (Req $req, Res $res) {
    needShift($req, need($req, [], pro: true)); $est = $req->est; $svc = serviceFor($req); $n = nameMap($est['id']);
    $eq = array_map(function ($b) use ($svc, $n) {
      $g = get('SELECT * FROM readings WHERE equipment_id = ? AND service_key = ? ORDER BY at DESC LIMIT 1', $b['id'], $svc['key']);
      $last = get('SELECT value FROM readings WHERE equipment_id = ? ORDER BY at DESC LIMIT 1', $b['id']);
      return array_merge($b, ['reading' => $g ? array_merge($g, ['name' => $n[$g['member_id']] ?? null]) : null, 'last' => $last['value'] ?? null]);
    }, all('SELECT * FROM equipment WHERE est_id = ? AND active = 1 ORDER BY id', $est['id']));
    $res->json([
      'service' => $svc, 'equipment' => $eq, 'done' => count(array_filter($eq, fn($b) => $b['reading'])),
      'receptions' => array_map(fn($b) => array_merge($b, ['name' => $n[$b['member_id']] ?? null]),
        all('SELECT * FROM receptions WHERE est_id = ? AND at >= ? ORDER BY at DESC', $est['id'], dayStartOf(localDate()))),
      'suppliers' => settingsOf($est)['suppliers'],
      'cleaning' => all("SELECT c.*, COUNT(t.id) total, COALESCE(SUM(t.done_at IS NOT NULL), 0) done FROM checklists c LEFT JOIN tasks t ON t.checklist_id = c.id
        WHERE c.est_id = ? AND c.service_key = ? AND c.kind = 'nettoyage' GROUP BY c.id", $est['id'], $svc['key']),
    ]);
  });
  $app->post('/api/equipment', function (Req $req, Res $res) {
    need($req, MANAGERS, pro: true); $b = $req->body;
    $min = jsplus($b, 'min'); $max = jsplus($b, 'max');
    if (!trim(s($b['name'] ?? null)) || !is_finite((float) $min) || !is_finite((float) $max) || $min >= $max) fail(400, 'Nom et limites (min < max) obligatoires');
    run('INSERT INTO equipment (est_id, name, min, max) VALUES (?,?,?,?)', $req->est['id'], slice(trim((string) $b['name']), 60), $min, $max);
    $res->json(['ok' => true]);
  });
  $app->delete('/api/equipment/:id', function (Req $req, Res $res) {
    need($req, MANAGERS, pro: true);
    run('UPDATE equipment SET active = 0 WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    $res->json(['ok' => true]);
  });
  $app->post('/api/readings', function (Req $req, Res $res) {
    $me = need($req, [], pro: true);
    $f = get('SELECT * FROM equipment WHERE id = ? AND est_id = ? AND active = 1', idnum(body($req, 'equipment_id')), $req->est['id']);
    $v = jsplus($req->body, 'value');
    if (!$f || !is_finite((float) $v) || $v < -60 || $v > 60) fail(400, 'Relevé invalide');
    $svc = serviceFor($req); $out = $v < $f['min'] || $v > $f['max']; $inc = null;
    if ($out) {
      $inc = run("INSERT INTO incidents (est_id, service_key, category, title, description, urgent, created_by, created_at) VALUES (?,?,?,?,'',1,?,?)",
        $req->est['id'], $svc['key'], 'Technique', "{$f['name']} à " . fmtTemp($v), $me['id'], now())['lastInsertRowid'];
      run('INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)', $inc, $me['id'], now(),
        'Relevé hors limites (' . fmtTemp($f['min']) . ' à ' . fmtTemp($f['max']) . ") par {$me['name']}");
      notify(managersOf($req->est['id']), ['title' => 'Température hors limites',
        'body' => "{$f['name']} à " . fmtTemp($v) . ' (limites ' . fmtTemp($f['min']) . ' à ' . fmtTemp($f['max']) . ')', 'url' => "/#/incidents/$inc"]);
    }
    run('INSERT INTO readings (est_id, equipment_id, service_key, value, out_of_range, incident_id, member_id, at) VALUES (?,?,?,?,?,?,?,?)',
      $req->est['id'], $f['id'], $svc['key'], $v, $out ? 1 : 0, $inc, $me['id'], now());
    $res->json(['ok' => true, 'out' => $out, 'incident' => $inc]);
  });
  $app->post('/api/receptions', function (Req $req, Res $res) {
    $me = need($req, [], pro: true); $f = $req->body;
    $sup = slice(trim(s($f['supplier'] ?? null)), 60);
    $tv = $f['temp'] ?? null;
    $temp = (!array_key_exists('temp', $f) || $tv === null || is_bool($tv) || is_array($tv)) ? NAN : num(preg_replace('/,/', '.', (string) $tv, 1));
    if (!$sup || !is_finite((float) $temp) || !is_bool($f['conform'] ?? null)) fail(400, 'Fournisseur, température et conformité obligatoires');
    $set = settingsOf($req->est);
    if (!in_array($sup, $set['suppliers'], true))
      run('UPDATE establishments SET settings = ? WHERE id = ?', json_out(array_merge($set, ['suppliers' => [...$set['suppliers'], $sup]])), $req->est['id']);
    $photo = truthy($f['photo'] ?? null) ? saveFile($req->est['id'], null, 'photo', $f['photo'], 'bon-livraison.jpg') : null;
    run('INSERT INTO receptions (est_id, supplier, temp, lot, conform, photo_file, member_id, at) VALUES (?,?,?,?,?,?,?,?)',
      $req->est['id'], $sup, $temp, slice(s($f['lot'] ?? null), 60), $f['conform'] ? 1 : 0, $photo, $me['id'], now());
    $res->json(['ok' => true]);
  });

  /* ---------------------------------------------------------------- Pointage */
  $app->get('/api/punch/me', function (Req $req, Res $res) {
    $me = need($req);
    $res->json(['open' => get("SELECT * FROM punches WHERE member_id = ? AND status = 'open'", $me['id']), 'phone_punch' => settingsOf($req->est)['phone_punch'],
      'pro' => effectivePlan($req->est) === 'pro']);
  });
  $app->post('/api/punch', function (Req $req, Res $res) {
    needPro($req);
    $u = $req->body; $est = $req->est; $set = settingsOf($est);
    if ($req->tablet) {
      $m = get('SELECT m.*, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.id = ? AND m.est_id = ? AND m.active = 1', idnum($u['member_id'] ?? null), $est['id']);
      if (!$m) fail(404, 'Membre introuvable');
      verifyPinOrFail($m, $u['pin'] ?? null);
      $src = 'tablette';
    } else {
      $m = need($req, ['owner', 'manager', 'employee', 'extra'], pro: true);
      if (!truthy($set['phone_punch'])) fail(403, "Le pointage se fait sur la tablette de l'établissement");
      if ($est['geo_required'] && ($est['lat'] !== null || $est['wifi_ip'])) {
        $wifi = !!$est['wifi_ip'] && $req->ip === $est['wifi_ip'];
        $hasPos = finite($u['lat'] ?? null) && finite($u['lng'] ?? null);
        $near = $est['lat'] !== null && $hasPos && distance($est['lat'], $est['lng'], $u['lat'], $u['lng']) <= $est['radius_m'];
        if (!$wifi && !$near) fail(403, ($hasPos || $est['lat'] === null) ? 'Vous devez être sur place pour pointer' : 'Activez la localisation ou connectez-vous au Wi-Fi pour pointer');
      }
      $src = 'téléphone';
    }
    $t = now();
    $open = get("SELECT * FROM punches WHERE member_id = ? AND status = 'open'", $m['id']);
    $action = $u['action'] ?? null;
    $photo = fn() => truthy($u['photo'] ?? null) ? saveFile($est['id'], null, 'photo', $u['photo'], "pointage-{$m['id']}.jpg") : null;
    if ($action === 'in') {
      if ($open) fail(400, "{$m['name']} est déjà pointé(e) depuis " . hhmm($open['in_at']));
      run('INSERT INTO punches (est_id, member_id, in_at, photo_in, source) VALUES (?,?,?,?,?)', $est['id'], $m['id'], $t, $photo(), $src);
      $res->json(['ok' => true, 'message' => "Arrivée de {$m['name']} à " . hhmm($t)]);
      return;
    }
    if (!$open) fail(400, "{$m['name']} n'a pas pointé son arrivée");
    if ($action === 'break') {
      if ($open['break_start']) {
        run('UPDATE punches SET break_min = break_min + ?, break_start = NULL WHERE id = ?', js_round(($t - $open['break_start']) / 60000), $open['id']);
        $res->json(['ok' => true, 'message' => "Fin de pause pour {$m['name']}"]);
      } else {
        run('UPDATE punches SET break_start = ? WHERE id = ?', $t, $open['id']);
        $res->json(['ok' => true, 'message' => "Pause de {$m['name']} à " . hhmm($t)]);
      }
      return;
    }
    if ($action !== 'out') fail(400, 'Action inconnue');
    $brk = $open['break_min'] + ($open['break_start'] ? js_round(($t - $open['break_start']) / 60000) : 0);
    if (!$brk && truthy($set['break_auto_min']) && $t - $open['in_at'] >= $set['break_auto_after_h'] * 3600000) $brk = $set['break_auto_min'];
    run("UPDATE punches SET out_at = ?, break_min = ?, break_start = NULL, photo_out = ?, status = 'pending' WHERE id = ?", $t, $brk, $photo(), $open['id']);
    notify(managersOf($est['id']), ['title' => 'Dépointage à valider',
      'body' => "{$m['name']} · " . ($m['post'] ?: $m['role']) . ' · ' . hhmm($open['in_at']) . ' – ' . hhmm($t) . ' · ' . fmtDur($t - $open['in_at'] - $brk * 60000), 'url' => '/#/depointages']);
    $res->json(['ok' => true, 'message' => "Départ de {$m['name']} à " . hhmm($t) . ' · en attente de validation']);
  });

  $app->get('/api/punches/pending', function (Req $req, Res $res) {
    need($req, MANAGERS, pro: true);
    [$names, $posts] = namesAndPosts($req->est['id']);
    $res->json(array_map(fn($t) => punchOut($t, $names, $posts), all("SELECT * FROM punches WHERE est_id = ? AND status = 'pending' ORDER BY out_at", $req->est['id'])));
  });
  $validate = fn(Req $req, array $p) => run("UPDATE punches SET status = 'validated', validated_by = ?, validated_at = ? WHERE id = ?", $req->member['id'], now(), $p['id']);
  $find = function (Req $req): array {
    $p = get("SELECT * FROM punches WHERE id = ? AND est_id = ? AND status IN ('pending','validated')", idnum($req->params['id']), $req->est['id']);
    if (!$p) fail(404, 'Pointage introuvable');
    return $p;
  };
  $app->post('/api/punches/:id/validate', function (Req $req, Res $res) use ($validate, $find) {
    need($req, MANAGERS, pro: true); $validate($req, $find($req)); $res->json(['ok' => true]);
  });
  $app->post('/api/punches/validate-all', function (Req $req, Res $res) use ($validate) {
    need($req, MANAGERS, pro: true);
    foreach (all("SELECT * FROM punches WHERE est_id = ? AND status = 'pending'", $req->est['id']) as $p) $validate($req, $p);
    $res->json(['ok' => true]);
  });
  $app->post('/api/punches/:id/correct', function (Req $req, Res $res) use ($validate, $find) {
    $me = need($req, MANAGERS, pro: true); $f = $find($req);
    $reason = slice(trim(s(body($req, 'reason'))), 120);
    if (!$reason) fail(400, 'Motif obligatoire');
    $in = num_or_null(body($req, 'in_at')) ?? $f['in_at'];
    $out = num_or_null(body($req, 'out_at')) ?? $f['out_at'];
    $bm = num(body($req, 'break_min') ?? $f['break_min']);
    $brk = is_nan((float) $bm) ? null : max(0, js_round($bm));
    if ($out <= $in || $out - $in > DAY) fail(400, 'Horaires incohérents');
    run('INSERT INTO punch_corrections (punch_id, by_id, at, reason, `before`, `after`) VALUES (?,?,?,?,?,?)', $f['id'], $me['id'], now(), $reason,
      json_out(['in_at' => $f['in_at'], 'out_at' => $f['out_at'], 'break_min' => $f['break_min']]), json_out(['in_at' => $in, 'out_at' => $out, 'break_min' => $brk]));
    run('UPDATE punches SET in_at = ?, out_at = ?, break_min = ? WHERE id = ?', $in, $out, $brk, $f['id']);
    $validate($req, $f);
    $res->json(['ok' => true]);
  });
  $app->get('/api/punches', fn(Req $req, Res $res) => $res->json(validatedRows($req)['rows']));
  $app->get('/api/punches/export.csv', function (Req $req, Res $res) {
    $rows = validatedRows($req)['rows'];
    $q = fn($v) => '"' . str_replace('"', '""', $v === null ? '' : js_str($v)) . '"';
    $lines = [implode(';', ['Nom', 'Poste', 'Date', 'Arrivée', 'Départ', 'Pause (min)', 'Durée (h)', 'Corrections'])];
    foreach ($rows as $h)
      $lines[] = implode(';', [$q($h['name']), $q($h['post']), localDate($h['in_at']), hhmm($h['in_at']), hhmm($h['out_at']), $h['break_min'],
        str_replace('.', ',', number_format($h['duration'] / 3600000, 2, '.', '')),
        $q(implode(' | ', array_map(fn($b) => "{$b['reason']} par " . js_str($b['by']) . ' le ' . localDate($b['at']), $h['corrections'])))]);
    $clean = fn($k) => preg_replace('/[^\d-]/', '', s($req->query[$k] ?? null));
    $res->set('Content-Type', 'text/csv; charset=utf-8')->set('Content-Disposition', "attachment; filename=\"heures-{$clean('from')}-{$clean('to')}.csv\"")
      ->send("\u{FEFF}" . implode("\r\n", $lines));
  });

  /* ---------------------------------------------------------------- Extras */
  $app->get('/api/extras', function (Req $req, Res $res) {
    need($req, [...MANAGERS, 'hr'], pro: true); $est = $req->est['id'];
    $pool = array_map(function ($h) {
      $b = docStatus($h['user_id']);
      return array_merge($h, [
        'docs' => ['complete' => $b['complete'], 'count' => $b['count'], 'total' => $b['total'], 'missing' => $b['missing'],
          'expiring' => array_map(fn($g) => ['type' => DOC_TYPES[$g['type']] ?? null, 'expires' => $g['expires']], $b['expiring'])],
        'missions' => get("SELECT COUNT(*) n FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id WHERE r.member_id = ? AND r.status = 'confirmed' AND q.status != 'annulée'", $h['id'])['n'],
      ]);
    }, all("SELECT m.id, m.user_id, m.post, m.favorite, u.name, u.phone FROM members m JOIN users u ON u.id = m.user_id
      WHERE m.est_id = ? AND m.role = 'extra' AND m.active = 1 ORDER BY m.favorite DESC, u.name", $est));
    $n = nameMap($est);
    $reqs = array_map(function ($h) use ($n) {
      $b = all('SELECT * FROM dispo_responses WHERE request_id = ? ORDER BY at', $h['id']);
      $st = fn($s) => array_values(array_filter($b, fn($g) => $g['status'] === $s));
      return array_merge($h, ['confirmed' => array_map(fn($g) => ['name' => $n[$g['member_id']] ?? null, 'at' => $g['at']], $st('confirmed')),
        'waitlist' => count($st('waitlist')), 'pending' => count($st('pending'))]);
    }, all("SELECT * FROM dispo_requests WHERE est_id = ? AND date >= ? AND status != 'annulée' ORDER BY date, start", $est, localDate()));
    $res->json(['pool' => $pool, 'requests' => $reqs, 'favorites' => count(array_filter($pool, fn($h) => $h['favorite']))]);
  });
  $app->get('/api/extras/:id', function (Req $req, Res $res) {
    $me = need($req, [...MANAGERS, 'hr'], pro: true);
    $f = get("SELECT m.*, u.name, u.phone FROM members m JOIN users u ON u.id = m.user_id WHERE m.id = ? AND m.est_id = ? AND m.role = 'extra'", idnum($req->params['id']), $req->est['id']);
    if (!$f) fail(404, 'Extra introuvable');
    $st = docStatus($f['user_id']); $files = in_array($me['role'], ['owner', 'hr'], true);
    $missions = array_map(fn($g) => array_merge($g, ['punches' => all('SELECT in_at, out_at, break_min, status FROM punches WHERE member_id = ? AND in_at BETWEEN ? AND ?',
      $f['id'], dayStartOf($g['date']), dayStartOf($g['date']) + DAY)]),
      all("SELECT q.* FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id WHERE r.member_id = ? AND r.status = 'confirmed' ORDER BY q.date DESC", $f['id']));
    $res->json(['id' => $f['id'], 'name' => $f['name'], 'phone' => $f['phone'], 'post' => $f['post'], 'favorite' => !!$f['favorite'], 'can_files' => $files,
      'docs' => array_merge($st, ['docs' => $files ? array_map(fn($g) => ['id' => $g['id'], 'type' => $g['type'], 'label' => DOC_TYPES[$g['type']] ?? null, 'expires' => $g['expires'],
        'uploaded_at' => $g['uploaded_at'], 'file_id' => $g['file_id']], $st['docs']) : []]),
      'missions' => $missions]);
  });
  $app->get('/api/extras/:id/zip', function (Req $req, Res $res) {
    need($req, ['owner', 'hr'], pro: true);
    $u = get("SELECT m.*, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.id = ? AND m.est_id = ? AND m.role = 'extra'", idnum($req->params['id']), $req->est['id']);
    if (!$u) fail(404, 'Extra introuvable');
    $files = [];
    foreach (all('SELECT * FROM documents WHERE user_id = ?', $u['user_id']) as $i => $d) {
      $b = readFile_((int) $d['file_id']);
      if (!$b) fail(500, 'Fichier illisible');
      $files[] = ['name' => ($i + 1) . "-{$d['type']}-{$b['name']}", 'data' => $b['data']];
    }
    if (!$files) fail(404, 'Aucun document');
    $res->set('Content-Type', 'application/zip')->set('Content-Disposition', 'attachment; filename="dossier-' . preg_replace('/[^\w-]/u', '_', $u['name']) . '.zip"')->send(zip($files));
  });
  $app->post('/api/extras/:id/remind', function (Req $req, Res $res) {
    need($req, MANAGERS, pro: true);
    $u = get("SELECT * FROM members WHERE id = ? AND est_id = ? AND role = 'extra'", idnum($req->params['id']), $req->est['id']);
    if (!$u) fail(404, 'Extra introuvable');
    $st = docStatus($u['user_id']);
    notify([$u['id']], ['title' => 'Dossier à compléter', 'body' => "{$req->est['name']} : " . (implode(', ', $st['missing']) ?: 'documents à mettre à jour'), 'url' => '/#/documents']);
    $res->json(['ok' => true]);
  });

  $app->post('/api/dispo', function (Req $req, Res $res) {
    $me = need($req, MANAGERS, pro: true); $f = $req->body; $set = settingsOf($req->est);
    $str = fn($k) => is_string($f[$k] ?? null) ? $f[$k] : s($f[$k] ?? null);
    if (!preg_match('/^\d{4}-\d\d-\d\d$/', $str('date')) || !preg_match('/^\d\d:\d\d$/', $str('start')) || !preg_match('/^\d\d:\d\d$/', $str('end')) || !truthy($f['post'] ?? null))
      fail(400, 'Date, horaires et poste obligatoires');
    if ($f['date'] < localDate()) fail(400, 'La date est passée');
    $c = num($f['count'] ?? null);
    $count = min(max((is_nan((float) $c) || !$c) ? 1 : (int) $c, 1), 20);
    $mode = ($f['mode'] ?? null) === 'favorites' ? 'favorites' : 'all';
    $id = run('INSERT INTO dispo_requests (est_id, date, start, `end`, post, count, note, mode, created_by, created_at, broadcast_all_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      $req->est['id'], $f['date'], $f['start'], $f['end'], s($f['post']), $count, slice(s($f['note'] ?? null), 200), $mode, $me['id'], now(),
      $mode === 'favorites' ? now() + $set['favorites_delay_min'] * 60000 : null)['lastInsertRowid'];
    $to = pluck(all("SELECT id FROM members WHERE est_id = ? AND role = 'extra' AND active = 1 " . ($mode === 'favorites' ? 'AND favorite = 1' : ''), $req->est['id']), 'id');
    notify($to, ['title' => "{$req->est['name']} cherche $count extra" . ($count > 1 ? 's' : ''), 'body' => frDate($f['date']) . " · {$f['start']} – {$f['end']} · " . s($f['post']), 'url' => '/#/demandes']);
    $res->json(['id' => $id, 'sent' => count($to)]);
  });
  $app->get('/api/dispo/:id', function (Req $req, Res $res) {
    need($req, MANAGERS, pro: true);
    $u = get('SELECT * FROM dispo_requests WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$u) fail(404, 'Demande introuvable');
    $n = nameMap($req->est['id']);
    $res->json(array_merge($u, ['responses' => array_map(fn($t) => array_merge($t, ['name' => $n[$t['member_id']] ?? null]),
      all('SELECT * FROM dispo_responses WHERE request_id = ? ORDER BY at', $u['id']))]));
  });
  $app->post('/api/dispo/:id/confirm', function (Req $req, Res $res) {
    need($req, MANAGERS, pro: true);
    $u = get('SELECT * FROM dispo_requests WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    $f = $u ? get("SELECT * FROM dispo_responses WHERE id = ? AND request_id = ? AND status IN ('pending','waitlist')", idnum(body($req, 'response_id')), $u['id']) : null;
    if (!$f) fail(404, 'Réponse introuvable');
    if (get("SELECT COUNT(*) n FROM dispo_responses WHERE request_id = ? AND status = 'confirmed'", $u['id'])['n'] >= $u['count']) fail(400, 'Poste déjà pourvu');
    confirmResponse($u, $f, $req->est);
    $res->json(['ok' => true]);
  });
  $app->post('/api/dispo/:id/cancel', function (Req $req, Res $res) {
    need($req, MANAGERS, pro: true);
    $u = get('SELECT * FROM dispo_requests WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$u) fail(404, 'Demande introuvable');
    run("UPDATE dispo_requests SET status = 'annulée' WHERE id = ?", $u['id']);
    notify(pluck(all("SELECT member_id FROM dispo_responses WHERE request_id = ? AND status IN ('confirmed','pending','waitlist')", $u['id']), 'member_id'),
      ['title' => 'Mission annulée', 'body' => "{$req->est['name']} · " . frDate($u['date']) . " {$u['start']} – {$u['end']}", 'url' => '/#/missions']);
    $res->json(['ok' => true]);
  });
  $app->get('/api/extra/home', function (Req $req, Res $res) {
    $me = need($req, ['extra'], pro: true);
    $reqs = array_map(fn($b) => array_merge($b, ['my' => get('SELECT * FROM dispo_responses WHERE request_id = ? AND member_id = ?', $b['id'], $me['id'])['status'] ?? null]),
      visibleRequests($req->est['id'], $me));
    $st = docStatus($me['user_id']); unset($st['docs']);
    $res->json([
      'est' => ['name' => $req->est['name'], 'address' => $req->est['address']],
      'requests' => array_values(array_filter($reqs, fn($b) => ($b['status'] === 'ouverte' && !$b['my']) || in_array($b['my'], ['pending', 'waitlist'], true) || ($b['status'] === 'pourvue' && !$b['my']))),
      'docs' => $st,
      'block_incomplete' => settingsOf($req->est)['block_incomplete'],
      'on_shift' => ($req->shift['state'] ?? null) === 'active',
      'punched' => !!get("SELECT 1 FROM punches WHERE member_id = ? AND status = 'open'", $me['id']),
    ]);
  });
  // « Je n'ai pas fini mon service » : rouvre (ou garde ouvert) l'écran de service 1 h de plus
  $app->post('/api/extra/extend', function (Req $req, Res $res) {
    $me = need($req, ['extra'], pro: true); $s = $req->shift; $t = now();
    if (!($s['request_id'] ?? null)) fail(400, 'Aucun service à rallonger');
    if ($t < $s['end']) fail(400, "Votre service n'est pas encore terminé");
    if ($s['until'] - $t > EXTEND_STEP) fail(400, "Votre écran est déjà ouvert jusqu'à " . hhmm($s['until']));
    $until = max($t, $s['until']) + EXTEND_STEP;
    run('UPDATE dispo_responses SET extended_until = ? WHERE request_id = ? AND member_id = ?', $until, $s['request_id'], $me['id']);
    notify(managersOf($req->est['id']), ['title' => 'Un extra prolonge son service',
      'body' => "{$me['name']} · fin prévue " . hhmm($s['end']) . " · écran ouvert jusqu'à " . hhmm($until), 'url' => "/#/extras/demande/{$s['request_id']}"]);
    $res->json(['ok' => true, 'until' => $until]);
  });
  $app->post('/api/dispo/:id/answer', function (Req $req, Res $res) {
    $me = need($req, ['extra'], pro: true);
    $id = idnum($req->params['id']); $f = null;
    foreach (visibleRequests($req->est['id'], $me) as $q) if ($q['id'] === $id) { $f = $q; break; }
    if (!$f) fail(404, 'Demande introuvable');
    if (get('SELECT 1 FROM dispo_responses WHERE request_id = ? AND member_id = ?', $f['id'], $me['id'])) fail(400, 'Vous avez déjà répondu');
    if (body($req, 'answer') !== 'yes') {
      run("INSERT INTO dispo_responses (request_id, member_id, answer, status, at) VALUES (?,?,'no','declined',?)", $f['id'], $me['id'], now());
      $res->json(['status' => 'declined']);
      return;
    }
    $set = settingsOf($req->est);
    if (truthy($set['block_incomplete']) && !docStatus($me['user_id'])['complete']) fail(400, 'Complétez votre dossier avant de répondre oui');
    $st = get("SELECT COUNT(*) n FROM dispo_responses WHERE request_id = ? AND status IN ('confirmed','pending')", $f['id'])['n'] >= $f['count'] ? 'waitlist'
      : (truthy($set['auto_accept_first_yes']) ? 'confirmed' : 'pending');
    $rid = run("INSERT INTO dispo_responses (request_id, member_id, answer, status, at) VALUES (?,?,'yes',?,?)", $f['id'], $me['id'], $st === 'confirmed' ? 'waitlist' : $st, now())['lastInsertRowid'];
    if ($st === 'confirmed') confirmResponse($f, get('SELECT * FROM dispo_responses WHERE id = ?', $rid), $req->est);
    notify(managersOf($req->est['id']), ['title' => $st === 'pending' ? 'Extra à confirmer' : ($st === 'confirmed' ? 'Un extra a dit oui' : "Extra en liste d'attente"),
      'body' => "{$me['name']} · " . frDate($f['date']) . " {$f['start']} – {$f['end']} · {$f['post']}", 'url' => "/#/extras/demande/{$f['id']}"]);
    $res->json(['status' => $st]);
  });
  $app->post('/api/dispo/:id/withdraw', function (Req $req, Res $res) {
    $me = need($req, ['extra'], pro: true);
    $f = get("SELECT * FROM dispo_responses WHERE request_id = ? AND member_id = ? AND status IN ('confirmed','pending','waitlist')", idnum($req->params['id']), $me['id']);
    if (!$f) fail(404, 'Aucune réponse à annuler');
    $q = get('SELECT * FROM dispo_requests WHERE id = ?', $f['request_id']);
    run("UPDATE dispo_responses SET status = 'cancelled' WHERE id = ?", $f['id']);
    if ($f['status'] !== 'waitlist') {
      notify(managersOf($req->est['id']), ['title' => "Désistement d'un extra", 'body' => "{$me['name']} · " . frDate($q['date']) . " {$q['start']} – {$q['end']}", 'url' => "/#/extras/demande/{$q['id']}"]);
      refill($q, $req->est);
    }
    $res->json(['ok' => true]);
  });
  $app->get('/api/extra/missions', function (Req $req, Res $res) {
    $me = need($req, ['extra'], pro: true);
    $res->json(array_map(fn($f) => array_merge($f, ['punches' => all('SELECT in_at, out_at, break_min, status FROM punches WHERE member_id = ? AND in_at BETWEEN ? AND ?',
      $me['id'], dayStartOf($f['date']), dayStartOf($f['date']) + DAY)]),
      all("SELECT q.*, r.status my FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id
      WHERE r.member_id = ? AND r.status = 'confirmed' AND q.status != 'annulée' ORDER BY q.date DESC, q.start", $me['id'])));
  });

  /* ---------------------------------------------------------------- Mes documents (dossier de l'extra) */
  $uid = function (Req $req): int { if (!$req->user || $req->tablet) fail(401, 'Connexion requise'); return $req->user['id']; };
  $app->get('/api/me/documents', function (Req $req, Res $res) use ($uid) {
    $st = docStatus($uid($req));
    $res->json(array_merge($st, ['docs' => array_map(fn($f) => ['id' => $f['id'], 'type' => $f['type'], 'expires' => $f['expires'], 'uploaded_at' => $f['uploaded_at'], 'file_id' => $f['file_id']], $st['docs']),
      'types' => DOC_TYPES, 'retention_months' => docRetentionMonths()]));
  });
  $app->post('/api/me/documents', function (Req $req, Res $res) use ($uid) {
    $u = $uid($req); $type = body($req, 'type');
    if (!is_string($type) || !isset(DOC_TYPES[$type])) fail(400, 'Type de document inconnu');
    $exp = body($req, 'expires');
    $exp = (is_string($exp) && preg_match('/^\d{4}-\d\d-\d\d$/', $exp)) ? $exp : null;
    if (in_array($type, ['identite', 'sejour'], true) && !$exp) fail(400, "Date d'expiration obligatoire pour ce document");
    $file = saveFile(null, $u, 'doc', body($req, 'dataUrl'), truthy(body($req, 'name')) ? body($req, 'name') : $type);
    if ($type !== 'contrat')
      foreach (all('SELECT * FROM documents WHERE user_id = ? AND type = ?', $u, $type) as $d) { deleteFile($d['file_id']); run('DELETE FROM documents WHERE id = ?', $d['id']); }
    run('INSERT INTO documents (user_id, type, file_id, expires, uploaded_at) VALUES (?,?,?,?,?)', $u, $type, $file, $exp, now());
    $res->json(['ok' => true]);
  });
  $app->delete('/api/me/documents/:id', function (Req $req, Res $res) use ($uid) {
    $u = $uid($req);
    $d = get('SELECT * FROM documents WHERE id = ? AND user_id = ?', idnum($req->params['id']), $u);
    if (!$d) fail(404, 'Document introuvable');
    deleteFile($d['file_id']); run('DELETE FROM documents WHERE id = ?', $d['id']);
    $res->json(['ok' => true]);
  });
  $app->delete('/api/me/documents', function (Req $req, Res $res) use ($uid) {
    $u = $uid($req);
    foreach (all('SELECT * FROM documents WHERE user_id = ?', $u) as $d) { deleteFile($d['file_id']); run('DELETE FROM documents WHERE id = ?', $d['id']); }
    $res->json(['ok' => true]);
  });
  $app->post('/api/me/documents/sejour', function (Req $req, Res $res) use ($uid) {
    run('INSERT INTO doc_flags (user_id, sejour_na) VALUES (?,?) ON DUPLICATE KEY UPDATE sejour_na = VALUES(sejour_na)', $uid($req), truthy(body($req, 'na')) ? 1 : 0);
    $res->json(['ok' => true]);
  });

  /* ---------------------------------------------------------------- Messages avec les extras */
  $thread = function (Req $req): array {
    $m = need($req, [...MANAGERS, 'extra'], pro: true);
    $t = $req->params['thread'];
    if ($t === 'pool') return ['m' => $m, 'thread' => $t, 'extra' => null];
    $f = get("SELECT * FROM members WHERE id = ? AND est_id = ? AND role = 'extra'", idnum($t), $req->est['id']);
    if (!$f || ($m['role'] === 'extra' && $m['id'] !== $f['id'])) fail(403, 'Conversation inaccessible');
    return ['m' => $m, 'thread' => (string) $f['id'], 'extra' => $f];
  };
  $app->get('/api/messages', function (Req $req, Res $res) {
    need($req, MANAGERS, pro: true); $n = nameMap($req->est['id']);
    $last = fn($t) => get('SELECT * FROM messages WHERE est_id = ? AND thread = ? ORDER BY at DESC LIMIT 1', $req->est['id'], $t);
    $res->json([['thread' => 'pool', 'name' => 'Fil du vivier (annonces)', 'last' => $last('pool')],
      ...array_map(fn($t) => ['thread' => (string) $t['id'], 'name' => $n[$t['id']] ?? null, 'last' => $last((string) $t['id'])],
        all("SELECT id FROM members WHERE est_id = ? AND role = 'extra' AND active = 1", $req->est['id']))]);
  });
  $app->get('/api/messages/:thread', function (Req $req, Res $res) use ($thread) {
    $t = $thread($req)['thread']; $n = nameMap($req->est['id']);
    $res->json(array_map(fn($m) => array_merge($m, ['name' => $n[$m['from_id']] ?? null]),
      array_reverse(all('SELECT * FROM messages WHERE est_id = ? AND thread = ? ORDER BY at DESC LIMIT 100', $req->est['id'], $t))));
  });
  $app->post('/api/messages/:thread', function (Req $req, Res $res) use ($thread) {
    ['m' => $m, 'thread' => $t, 'extra' => $x] = $thread($req);
    if ($t === 'pool' && !in_array($m['role'], MANAGERS, true)) fail(403, 'Le fil du vivier est réservé aux annonces du manager');
    $text = slice(trim(s(body($req, 'text'))), 500);
    if (!$text) fail(400, 'Message vide');
    run('INSERT INTO messages (est_id, thread, from_id, text, at) VALUES (?,?,?,?,?)', $req->est['id'], $t, $m['id'], $text, now());
    $to = $t === 'pool' ? pluck(all("SELECT id FROM members WHERE est_id = ? AND role = 'extra' AND active = 1", $req->est['id']), 'id')
      : ($m['role'] === 'extra' ? managersOf($req->est['id']) : [$x['id']]);
    notify($to, ['title' => $t === 'pool' ? "Annonce · {$req->est['name']}" : "Message de {$m['name']}", 'body' => slice($text, 120), 'url' => "/#/messages/$t"]);
    $res->json(['ok' => true]);
  });

  /* ---------------------------------------------------------------- Pages à imprimer (PDF) */
  $app->get('/print/haccp', function (Req $req, Res $res) {
    need($req, [...MANAGERS, 'hr'], pro: true); $est = $req->est; $n = nameMap($est['id']);
    $ok = fn($v) => is_string($v) && preg_match('/^\d{4}-\d\d-\d\d$/', $v);
    $from = $ok($req->query['from'] ?? null) ? $req->query['from'] : localDate(now() - 29 * DAY);
    $to = $ok($req->query['to'] ?? null) ? $req->query['to'] : localDate();
    $a = dayStartOf($from) ?? 0; $b = dayStartOf($to, '23:59:59') ?? 0;
    $rd = all('SELECT r.*, e.name eq, e.min, e.max FROM readings r JOIN equipment e ON e.id = r.equipment_id WHERE r.est_id = ? AND r.at BETWEEN ? AND ? ORDER BY r.at', $est['id'], $a, $b);
    $rc = all('SELECT * FROM receptions WHERE est_id = ? AND at BETWEEN ? AND ? ORDER BY at', $est['id'], $a, $b);
    $cl = all("SELECT c.title, c.service_key, COUNT(t.id) total, COALESCE(SUM(t.done_at IS NOT NULL),0) done, MAX(t.done_at) last, GROUP_CONCAT(DISTINCT t.done_by) who
      FROM checklists c JOIN tasks t ON t.checklist_id = c.id WHERE c.est_id = ? AND c.kind = 'nettoyage' AND c.service_key BETWEEN ? AND ? GROUP BY c.id ORDER BY c.service_key", $est['id'], $from, "$to|~");
    $nm = fn($id) => h($n[$id] ?? null);
    $html = "<h1>Registre d'hygiène (HACCP) · " . h($est['name']) . "</h1>\n<div class=\"muted\">" . h($est['address']) . ' · du ' . h($from) . ' au ' . h($to) . ' · édité le ' . frDateTime(now()) . "</div>\n"
      . '<h2>Relevés de températures (' . count($rd) . ")</h2><table><tr><th>Date</th><th>Équipement</th><th>Limites</th><th>Relevé</th><th>Par</th></tr>\n"
      . implode('', array_map(fn($x) => '<tr><td>' . frDateTime($x['at']) . '</td><td>' . h($x['eq']) . '</td><td>' . fmtTemp($x['min']) . ' à ' . fmtTemp($x['max']) . '</td><td class="'
        . ($x['out_of_range'] ? 'bad' : '') . '">' . fmtTemp($x['value']) . ($x['out_of_range'] ? ' · hors limites' : '') . '</td><td>' . $nm($x['member_id']) . '</td></tr>', $rd)) . "</table>\n"
      . '<h2>Réceptions de marchandises (' . count($rc) . ")</h2><table><tr><th>Date</th><th>Fournisseur</th><th>Température</th><th>N° de lot</th><th>Conformité</th><th>Par</th></tr>\n"
      . implode('', array_map(fn($x) => '<tr><td>' . frDateTime($x['at']) . '</td><td>' . h($x['supplier']) . '</td><td>' . fmtTemp($x['temp']) . '</td><td>' . h($x['lot']) . '</td><td class="'
        . ($x['conform'] ? '' : 'bad') . '">' . ($x['conform'] ? 'Conforme' : 'Refusée') . '</td><td>' . $nm($x['member_id']) . '</td></tr>', $rc)) . "</table>\n"
      . '<h2>Plan de nettoyage (' . count($cl) . ")</h2><table><tr><th>Service</th><th>Checklist</th><th>Réalisé</th><th>Par</th></tr>\n"
      . implode('', array_map(fn($x) => '<tr><td>' . h(preg_replace('/\|/', ' · ', $x['service_key'], 1)) . '</td><td>' . h($x['title']) . '</td><td class="' . ($x['done'] < $x['total'] ? 'bad' : '') . '">'
        . "{$x['done']} / {$x['total']}" . ($x['last'] ? ' · ' . frDateTime($x['last']) : '') . '</td><td>'
        . h(implode(', ', array_map(fn($id) => js_str($n[$id] ?? null, ''), array_filter(explode(',', s($x['who'] ?? null)), fn($v) => $v !== '')))) . '</td></tr>', $cl)) . '</table>';
    $res->send(printPage("HACCP {$est['name']}", $html));
  });
  $app->get('/print/hours', function (Req $req, Res $res) {
    ['rows' => $rows, 'from' => $from, 'to' => $to] = validatedRows($req);
    $by = [];
    foreach ($rows as $b) $by[js_str($b['name'])][] = $b;
    $parts = [];
    foreach ($by as $name => $g)
      $parts[] = '<h2>' . h($name) . ' · ' . h($g[0]['post']) . ' · total ' . fmtDur(array_sum(array_column($g, 'duration'))) . "</h2>\n"
        . "<table><tr><th>Date</th><th>Arrivée</th><th>Départ</th><th>Pause</th><th>Durée</th><th>Corrections</th></tr>\n"
        . implode('', array_map(fn($x) => '<tr><td>' . localDate($x['in_at']) . '</td><td>' . hhmm($x['in_at']) . '</td><td>' . hhmm($x['out_at']) . "</td><td>{$x['break_min']} min</td><td>"
          . fmtDur($x['duration']) . '</td><td>' . h(implode(', ', array_map(fn($y) => "{$y['reason']} (" . js_str($y['by']) . ')', $x['corrections']))) . '</td></tr>', $g)) . '</table>';
    $res->send(printPage("Heures {$req->est['name']}", '<h1>Heures validées · ' . h($req->est['name']) . "</h1>\n<div class=\"muted\">Du " . ($from === null ? 'NaN-NaN-NaN' : localDate($from))
      . ' au ' . ($to === null ? 'NaN-NaN-NaN' : localDate($to)) . " · à transmettre pour la paie</div>\n" . (implode('', $parts) ?: '<p>Aucune heure validée sur la période.</p>')));
  });
}

/* ---------------------------------------------------------------- Tâches de fond (ancien setInterval d'une minute) */
function tick(?int $t = null): void {
  $t ??= now();
  featuresTick($t);
  foreach (all("SELECT * FROM dispo_requests WHERE mode = 'favorites' AND status = 'ouverte' AND broadcast_all_at <= ?", $t) as $e) {
    run("UPDATE dispo_requests SET mode = 'all' WHERE id = ?", $e['id']);
    $est = get('SELECT * FROM establishments WHERE id = ?', $e['est_id']);
    notify(pluck(all("SELECT id FROM members WHERE est_id = ? AND role = 'extra' AND active = 1 AND favorite = 0", $e['est_id']), 'id'),
      ['title' => "{$est['name']} cherche {$e['count']} extra" . ($e['count'] > 1 ? 's' : ''), 'body' => frDate($e['date']) . " · {$e['start']} – {$e['end']} · {$e['post']}", 'url' => '/#/demandes']);
  }
  foreach (all("SELECT p.*, u.name FROM punches p JOIN members m ON m.id = p.member_id JOIN users u ON u.id = m.user_id WHERE p.status = 'open' AND p.alerted = 0") as $e) {
    $est = get('SELECT * FROM establishments WHERE id = ?', $e['est_id']);
    $set = settingsOf($est); $svc = null;
    foreach (serviceList($est, $e['in_at']) as $r) if ($r['end'] >= $e['in_at']) { $svc = $r; break; }
    if (!$svc) continue;
    if (!$e['reminded'] && $t > $svc['end'] + $set['forget_reminder_min'] * 60000) {
      run('UPDATE punches SET reminded = 1 WHERE id = ?', $e['id']);
      notify([$e['member_id']], ['title' => 'Pensez à pointer votre départ', 'body' => 'Arrivée pointée à ' . hhmm($e['in_at']), 'url' => '/']);
    }
    if ($t > $svc['end'] + $set['forget_alert_min'] * 60000) {
      run('UPDATE punches SET alerted = 1 WHERE id = ?', $e['id']);
      notify(managersOf($e['est_id']), ['title' => 'Oubli de dépointage', 'body' => "{$e['name']} est toujours pointé(e) depuis " . hhmm($e['in_at']), 'url' => '/#/equipe']);
    }
  }
  foreach (all('SELECT * FROM documents WHERE expires IS NOT NULL AND expiry_alerted = 0 AND expires <= ?', localDate($t + 30 * DAY)) as $e) {
    run('UPDATE documents SET expiry_alerted = 1 WHERE id = ?', $e['id']);
    $u = get('SELECT name FROM users WHERE id = ?', $e['user_id']);
    foreach (all("SELECT * FROM members WHERE user_id = ? AND role = 'extra' AND active = 1", $e['user_id']) as $m) {
      notify([$m['id']], ['title' => 'Document bientôt expiré', 'body' => DOC_TYPES[$e['type']] . " : expire le {$e['expires']}", 'url' => '/#/documents']);
      notify(pluck(all("SELECT id FROM members WHERE est_id = ? AND role IN ('owner','hr') AND active = 1", $m['est_id']), 'id'),
        ['title' => "Document d'extra bientôt expiré", 'body' => DOC_TYPES[$e['type']] . ' de ' . js_str($u['name'] ?? null) . " : {$e['expires']}", 'url' => "/#/extras/{$m['id']}"]);
    }
  }
  run('DELETE FROM sessions WHERE expires < ?', $t);
  run('DELETE FROM throttle WHERE at < ?', $t - 3600000);
  // Purge des vieux documents : une fois par heure au plus (Node : à chaque heure pile)
  $last = (int) (get("SELECT v FROM kv WHERE k = 'purge_at'")['v'] ?? 0);
  if ($t - $last >= 3600000) { run("REPLACE INTO kv (k, v) VALUES ('purge_at', ?)", (string) $t); purgeOldDocuments($t); }
}
function purgeOldDocuments(?int $t = null): void {
  $t ??= now();
  $limit = $t - docRetentionMonths() * 30 * DAY;
  foreach (all('SELECT user_id FROM documents GROUP BY user_id HAVING MAX(uploaded_at) < ?', $limit) as $n)
    if (!get("SELECT 1 FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id JOIN members m ON m.id = r.member_id
      WHERE m.user_id = ? AND r.status = 'confirmed' AND q.date >= ? LIMIT 1", $n['user_id'], localDate($limit)))
      foreach (all('SELECT * FROM documents WHERE user_id = ?', $n['user_id']) as $d) { deleteFile($d['file_id']); run('DELETE FROM documents WHERE id = ?', $d['id']); }
}
