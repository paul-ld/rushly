<?php
// Planning de l'équipe (server/planning.js). Un service planifié est un brouillon jusqu'à la publication de la semaine.
declare(strict_types=1);

function addDays(string $iso, int $n): string { [$y, $m, $d] = array_map('intval', explode('-', $iso)); return date('Y-m-d', mktime(12, 0, 0, $m, $d + $n, $y)); }
function realDay($v): bool { return is_string($v) && preg_match('/^\d{4}-\d\d-\d\d$/D', $v) && addDays($v, 0) === $v; }
function planHm($v): ?string { return is_string($v) && preg_match('/^([01]\d|2[0-3]):[0-5]\d$/D', $v) ? $v : null; }
function weekOf($v): string { $d = realDay($v) ? $v : localDate(); return addDays($d, -((int) date('N', strtotime("$d 12:00")) - 1)); }
/** Un service qui finit avant de commencer se termine le lendemain */
function shiftRange(array $s): array { return [at($s['date'], $s['start_hm']), at($s['end_hm'] <= $s['start_hm'] ? addDays($s['date'], 1) : $s['date'], $s['end_hm'])]; }
function shiftMs(array $s): int { [$a, $b] = shiftRange($s); return $b - $a; }
function shiftLabel(array $s): string {
  return frDate($s['date']) . ', ' . str_replace(':', 'h', $s['start_hm']) . ' à ' . str_replace(':', 'h', $s['end_hm']) . ($s['post'] ? " · {$s['post']}" : '');
}
function shiftOut(array $s): array {
  return ['id' => $s['id'], 'member_id' => $s['member_id'], 'date' => $s['date'], 'start' => $s['start_hm'], 'end' => $s['end_hm'], 'post' => $s['post'], 'note' => $s['note'],
    'published' => !!$s['published'], 'ms' => shiftMs($s)];
}
function planStaff(int $est): array {
  $l = [];
  foreach (all("SELECT m.id, m.post, m.role, m.weekly_hours, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ? AND m.active = 1 AND m.role IN ('owner','manager','employee') ORDER BY u.name, m.id", $est) as $p) $l[$p['id']] = $p;
  return $l;
}
/** Raison qui empêche de planifier ce service, ou null */
function planConflict(int $est, array $person, array $s, int $except = 0): ?string {
  [$a, $b] = shiftRange($s);
  foreach (all('SELECT * FROM shifts WHERE est_id = ? AND member_id = ? AND id != ? AND date >= ? AND date <= ? ORDER BY date, start_hm', $est, $person['id'], $except, addDays($s['date'], -1), addDays($s['date'], 1)) as $o) {
    [$c, $d] = shiftRange($o);
    if ($a < $d && $c < $b) return "{$person['name']} travaille déjà le " . shiftLabel($o);
  }
  if (get("SELECT 1 FROM leaves WHERE est_id = ? AND member_id = ? AND status = 'approved' AND half = '' AND start_date <= ? AND end_date >= ?", $est, $person['id'], $s['date'], $s['date']))
    return "{$person['name']} est en congé le " . frDate($s['date']);
  return null;
}
/** Prochain service publié d'une personne (accueil) */
function nextShift(int $est, int $member): ?array {
  foreach (all('SELECT * FROM shifts WHERE est_id = ? AND member_id = ? AND published = 1 AND date >= ? ORDER BY date, start_hm LIMIT 5', $est, $member, localDate(now() - DAY)) as $s)
    if (shiftRange($s)[1] > now()) return shiftOut($s);
  return null;
}
/** Cellule CSV. Une saisie qui commence par = + - @ est neutralisée : Excel la lirait comme une formule */
function csvCell($v): string { $t = $v === null ? '' : js_str($v); return '"' . str_replace('"', '""', preg_match('/^[=+\-@\t\r]/', $t) ? "'$t" : $t) . '"'; }
function csvHours(float $h): string { return str_replace('.', ',', number_format($h, 2, '.', '')); }
function sendCsv(Res $res, string $name, array $head, array $rows): void {
  $res->set('Content-Type', 'text/csv; charset=utf-8')->set('Content-Disposition', "attachment; filename=\"$name.csv\"")
    ->send("\u{FEFF}" . implode("\r\n", array_map(fn($r) => implode(';', $r), [$head, ...$rows])));
}
/** Période demandée (?from&to), un an au plus. Sans dates : la semaine en cours */
function period(array $q): array {
  $from = realDay($q['from'] ?? null) ? $q['from'] : weekOf(null); $to = realDay($q['to'] ?? null) ? $q['to'] : addDays($from, 6);
  if ($to < $from) fail(400, 'La date de fin est avant la date de début');
  if ($to > addDays($from, 366)) fail(400, 'Un an au plus par export');
  return [$from, $to];
}
function routes_planning(App $app): void {
  // Services publiés de la période, par personne
  $exportRows = function (Req $req): array {
    need($req, MANAGERS);
    [$from, $to] = period($req->query); $by = []; $groups = [];
    foreach (all('SELECT * FROM shifts WHERE est_id = ? AND published = 1 AND date >= ? AND date <= ? ORDER BY date, start_hm, id', $req->est['id'], $from, $to) as $s) $by[$s['member_id']][] = $s;
    foreach (planStaff($req->est['id']) as $id => $p) if (isset($by[$id])) $groups[] = [$p, $by[$id]];
    return [$from, $to, $groups];
  };
  $app->get('/api/planning/export.csv', function (Req $req, Res $res) use ($exportRows) {
    [$from, $to, $groups] = $exportRows($req); $rows = [];
    foreach ($groups as [$p, $list]) foreach ($list as $s) $rows[] = [csvCell($p['name']), csvCell($s['post']), $s['date'], $s['start_hm'], $s['end_hm'], csvHours(shiftMs($s) / HOUR), csvCell($s['note'])];
    sendCsv($res, "planning-$from-$to", ['Nom', 'Poste', 'Date', 'Début', 'Fin', 'Durée (h)', 'Note'], $rows);
  });
  $app->get('/print/planning', function (Req $req, Res $res) use ($exportRows) {
    [$from, $to, $groups] = $exportRows($req); $html = '';
    foreach ($groups as [$p, $list]) {
      $n = count($list);
      $html .= '<h2>' . h($p['name']) . " · $n service" . ($n > 1 ? 's' : '') . ' · total ' . fmtH(array_sum(array_map('shiftMs', $list))) . "</h2>\n<table><tr><th>Date</th><th>Début</th><th>Fin</th><th>Durée</th><th>Poste</th><th>Note</th></tr>\n"
        . implode('', array_map(fn($s) => '<tr><td>' . frDate($s['date']) . "</td><td>{$s['start_hm']}</td><td>{$s['end_hm']}</td><td>" . fmtH(shiftMs($s)) . '</td><td>' . h($s['post']) . '</td><td>' . h($s['note']) . '</td></tr>', $list)) . '</table>';
    }
    $res->send(printPage("Planning {$req->est['name']}", '<h1>Planning · ' . h($req->est['name']) . "</h1>\n<div class=\"muted\">Du " . frDate($from) . ' au ' . frDate($to) . "</div>\n" . ($html ?: '<p>Aucun service publié sur la période.</p>')));
  });
  $app->get('/api/leaves/export.csv', function (Req $req, Res $res) {
    need($req, MANAGERS);
    [$from, $to] = period($req->query); $n = nameMap($req->est['id']);
    $rows = all("SELECT * FROM leaves WHERE est_id = ? AND status = 'approved' AND start_date <= ? AND end_date >= ? ORDER BY start_date, id", $req->est['id'], $to, $from);
    sendCsv($res, "conges-$from-$to", ['Nom', 'Type', 'Du', 'Au', 'Jours', 'Demi-journée', 'Message'], array_map(fn($l) => [csvCell($n[$l['member_id']] ?? null), csvCell(LEAVE_TYPES[$l['type']] ?? $l['type']),
      $l['start_date'], $l['end_date'], str_replace('.', ',', js_str(leaveDays($l))), ['am' => 'Matin', 'pm' => 'Après-midi'][$l['half']] ?? '', csvCell($l['note'])], $rows));
  });

  $app->get('/api/planning', function (Req $req, Res $res) {
    $me = need($req, ['owner', 'manager', 'employee', 'hr']);
    $est = $req->est['id']; $mgr = in_array($me['role'], MANAGERS, true);
    $week = weekOf($req->query['week'] ?? null); $last = addDays($week, 6); $people = planStaff($est);
    $shifts = array_values(array_map('shiftOut', array_filter(all('SELECT * FROM shifts WHERE est_id = ? AND date >= ? AND date <= ? ORDER BY date, start_hm, id', $est, $week, $last),
      fn($s) => isset($people[$s['member_id']]) && ($mgr || $s['published']))));
    $st = settingsOf($req->est);
    $hours = [];
    foreach ($shifts as $s) $hours[$s['member_id']] = ($hours[$s['member_id']] ?? 0) + $s['ms'];
    $res->json([
      'week' => $week, 'today' => localDate(), 'days' => array_map(fn($i) => addDays($week, $i), range(0, 6)), 'can_edit' => $mgr, 'me' => $me['id'],
      'members' => array_values(array_map(fn($p) => ['id' => $p['id'], 'name' => $p['name'], 'post' => $p['post'],
        'contract_h' => $mgr || $p['id'] === $me['id'] ? ($p['weekly_hours'] ?: (numSetting($st['contract_hours']) ?: null)) : null, 'planned_ms' => $hours[$p['id']] ?? 0], $people)),
      'shifts' => $shifts,
      'leaves' => array_values(array_filter(all("SELECT member_id, start_date, end_date, half FROM leaves WHERE est_id = ? AND status = 'approved' AND start_date <= ? AND end_date >= ? ORDER BY start_date, id", $est, $last, $week),
        fn($l) => isset($people[$l['member_id']]))),
      'extras' => all("SELECT q.date, q.start, q.`end`, q.post, u.name FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id JOIN members m ON m.id = r.member_id JOIN users u ON u.id = m.user_id
        WHERE q.est_id = ? AND r.status = 'confirmed' AND q.status != 'annulée' AND q.date >= ? AND q.date <= ? ORDER BY q.date, q.start, r.id", $est, $week, $last),
      'services' => $st['services'], 'posts' => $st['posts'], 'drafts' => count(array_filter($shifts, fn($s) => !$s['published'])),
    ]);
  });

  // Champs communs à la création et à la modification
  $read = function (Req $req): array {
    $b = $req->body;
    $person = planStaff($req->est['id'])[idnum($b['member_id'] ?? null)] ?? null;
    if (!$person) fail(400, "Choisissez une personne de l'équipe");
    $start = planHm($b['start'] ?? null); $end = planHm($b['end'] ?? null);
    if (!$start || !$end) fail(400, "Indiquez l'heure de début et de fin");
    if ($start === $end) fail(400, 'Le début et la fin sont identiques');
    return [$person, $start, $end, slice(trim(s($b['post'] ?? null)), 60), slice(trim(s($b['note'] ?? null)), 200)];
  };
  $checkDay = function ($d): void {
    if (!realDay($d)) fail(400, 'Date invalide');
    if ($d < addDays(localDate(), -31) || $d > addDays(localDate(), 366)) fail(400, 'Date trop éloignée');
  };
  $insert = fn(int $est, int $member, string $date, string $a, string $b, string $post, string $note, int $by) =>
    run('INSERT INTO shifts (est_id, member_id, date, start_hm, end_hm, post, note, published, created_by, created_at) VALUES (?,?,?,?,?,?,?,0,?,?)', $est, $member, $date, $a, $b, $post, $note, $by, now());
  $find = function (Req $req): array {
    $s = get('SELECT * FROM shifts WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$s) fail(404, 'Service introuvable');
    return $s;
  };
  $tell = fn(array $me, int $to, string $title, string $body, string $date) => $to === $me['id'] ? null : notify([$to], ['title' => $title, 'body' => $body, 'url' => "/#/planning?semaine=$date"]);

  $app->post('/api/planning/shifts', function (Req $req, Res $res) use ($read, $checkDay, $insert) {
    $me = need($req, MANAGERS);
    [$person, $start, $end, $post, $note] = $read($req);
    $dates = is_array($req->body['dates'] ?? null) ? array_values(array_unique($req->body['dates'], SORT_REGULAR)) : [];
    if (!$dates || count($dates) > 14) fail(400, 'Choisissez au moins un jour');
    foreach ($dates as $d) $checkDay($d);
    sort($dates);
    foreach ($dates as $d) if ($c = planConflict($req->est['id'], $person, ['date' => $d, 'start_hm' => $start, 'end_hm' => $end])) fail(400, $c);
    foreach ($dates as $d) $insert($req->est['id'], $person['id'], $d, $start, $end, $post, $note, $me['id']);
    $res->json(['created' => count($dates)]);
  });

  $app->post('/api/planning/shifts/:id', function (Req $req, Res $res) use ($read, $checkDay, $find, $tell) {
    $me = need($req, MANAGERS); $old = $find($req);
    [$person, $start, $end, $post, $note] = $read($req);
    $date = $req->body['date'] ?? null;
    $checkDay($date);
    $s = ['date' => $date, 'start_hm' => $start, 'end_hm' => $end, 'post' => $post];
    if ($c = planConflict($req->est['id'], $person, $s, $old['id'])) fail(400, $c);
    run('UPDATE shifts SET member_id = ?, date = ?, start_hm = ?, end_hm = ?, post = ?, note = ? WHERE id = ?', $person['id'], $date, $start, $end, $post, $note, $old['id']);
    // Déjà publié : la personne est prévenue tout de suite
    if ($old['published'] && $old['member_id'] !== $person['id']) {
      if ($old['date'] >= localDate()) $tell($me, $old['member_id'], 'Service annulé', shiftLabel($old), $old['date']);
      if ($date >= localDate()) $tell($me, $person['id'], 'Nouveau service', shiftLabel($s), $date);
    } elseif ($old['published'] && $date >= localDate() && [$old['date'], $old['start_hm'], $old['end_hm'], $old['post']] !== [$date, $start, $end, $post])
      $tell($me, $person['id'], 'Service modifié', shiftLabel($s), $date);
    $res->json(['ok' => true]);
  });

  $app->post('/api/planning/shifts/:id/delete', function (Req $req, Res $res) use ($find, $tell) {
    $me = need($req, MANAGERS); $s = $find($req);
    run('DELETE FROM shifts WHERE id = ?', $s['id']);
    if ($s['published'] && $s['date'] >= localDate()) $tell($me, $s['member_id'], 'Service annulé', shiftLabel($s), $s['date']);
    $res->json(['ok' => true]);
  });

  // Recopie la semaine précédente en brouillon, sans les services impossibles (congés, doublons, jours passés)
  $app->post('/api/planning/copy', function (Req $req, Res $res) use ($insert) {
    $me = need($req, MANAGERS); $est = $req->est['id']; $week = weekOf($req->body['week'] ?? null); $people = planStaff($est);
    $rows = all('SELECT * FROM shifts WHERE est_id = ? AND date >= ? AND date <= ? ORDER BY date, start_hm, id', $est, addDays($week, -7), addDays($week, -1));
    if (!$rows) fail(400, 'La semaine précédente est vide');
    $copied = 0;
    foreach ($rows as $o) {
      $person = $people[$o['member_id']] ?? null; $s = array_merge($o, ['date' => addDays($o['date'], 7)]);
      if (!$person || $s['date'] < localDate() || planConflict($est, $person, $s)) continue;
      $insert($est, $o['member_id'], $s['date'], $o['start_hm'], $o['end_hm'], $o['post'], $o['note'], $me['id']);
      $copied++;
    }
    $res->json(['copied' => $copied, 'skipped' => count($rows) - $copied]);
  });

  $app->post('/api/planning/publish', function (Req $req, Res $res) use ($tell) {
    $me = need($req, MANAGERS); $est = $req->est['id']; $week = weekOf($req->body['week'] ?? null); $people = planStaff($est);
    $by = []; $fresh = [];
    foreach (all('SELECT * FROM shifts WHERE est_id = ? AND date >= ? AND date <= ? ORDER BY member_id, id', $est, $week, addDays($week, 6)) as $s) {
      if (!isset($people[$s['member_id']])) continue;
      $by[$s['member_id']][] = $s;
      if (!$s['published']) $fresh[] = $s;
    }
    if (!$fresh) fail(400, 'Rien à publier cette semaine');
    foreach ($fresh as $s) run('UPDATE shifts SET published = 1 WHERE id = ?', $s['id']);
    $who = array_values(array_unique(array_column($fresh, 'member_id')));
    foreach ($who as $id) {
      $n = count($by[$id]);
      $tell($me, $id, 'Votre planning est prêt', 'Semaine du ' . frDate($week) . " : $n service" . ($n > 1 ? 's' : '') . ', ' . fmtH(array_sum(array_map('shiftMs', $by[$id]))), $week);
    }
    $res->json(['published' => count($fresh), 'people' => count($who)]);
  });
}
