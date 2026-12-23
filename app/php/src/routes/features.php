<?php
// Nouveautés : rythme des checklists, points et classement, heures supplémentaires, congés (server/features.js).
declare(strict_types=1);

const HOUR = 3600000;
const LEVELS = [[0, 'Commis'], [25, 'Commis confirmé'], [75, 'Demi-chef de partie'], [150, 'Chef de partie'], [300, 'Second'],
  [500, 'Sous-chef'], [800, 'Chef'], [1200, 'Chef étoilé'], [1800, 'Grand chef'], [2500, 'Légende du service']];
const LEAVE_TYPES = ['conges' => 'Congés payés', 'recup' => 'Récupération', 'sans_solde' => 'Sans solde', 'autre' => 'Autre absence'];
const LEAVE_STATUS = ['pending' => 'en attente', 'approved' => 'acceptée', 'refused' => 'refusée', 'cancelled' => 'annulée'];

function fmtSec(int $s): string { return $s < 60 ? "$s s" : ($s % 60 ? intdiv($s, 60) . ' min ' . ($s % 60) . ' s' : ($s / 60) . ' min'); }
function fmtH($ms): string { $m = js_round(abs($ms) / 60000); return ($ms < 0 ? '-' : '') . intdiv($m, 60) . 'h' . pad2($m % 60); }
function numSetting($v): float|int { $n = num($v); return is_nan((float) $n) ? 0 : $n; }

/* ---------------------------------------------------------------- 1. Rythme des checklists */
function paceRef(int $est, int $member, array $task): ?int {
  $last = get('SELECT MAX(done_at) at FROM tasks WHERE est_id = ? AND service_key = ? AND done_by = ?', $est, $task['service_key'], $member)['at'] ?? null;
  $open = $task['checklist_id'] ? (get('SELECT at FROM checklist_opens WHERE checklist_id = ? AND member_id = ?', $task['checklist_id'], $member)['at'] ?? null) : null;
  return max($last ?: 0, $open ?: 0) ?: null;
}
function markChecklistOpen(int $checklist, array $m): void {
  run('INSERT IGNORE INTO checklist_opens (checklist_id, member_id, at) VALUES (?,?,?)', $checklist, $m['id'], now());
}
function paceInfo(array $est, array $m, array $c): array {
  $s = settingsOf($est);
  $on = truthy($s['anti_rush']) && !in_array($m['role'], MANAGERS, true);
  return ['on' => $on, 'default_sec' => numSetting($s['task_min_sec']) ?: 0, 'ref' => $on ? paceRef($est['id'], $m['id'], array_merge($c, ['checklist_id' => $c['id']])) : null];
}
function paceCheck(Req $req, array $m, array $task): void {
  $s = settingsOf($req->est);
  if (!truthy($s['anti_rush']) || in_array($m['role'], MANAGERS, true)) return;
  $min = (int) max(numSetting($task['min_sec']), numSetting($s['task_min_sec']));
  if (!$min) return;
  $ref = paceRef($req->est['id'], $m['id'], $task);
  if (!$ref) {
    if ($task['checklist_id']) {
      markChecklistOpen($task['checklist_id'], $m);
      fail(429, "Pas si vite ! Prenez le temps de faire « {$task['title']} » (" . fmtSec($min) . ' minimum).', ['wait' => $min]);
    }
    return;
  }
  $wait = (int) ceil(($ref + $min * 1000 - now()) / 1000);
  if ($wait > 0) fail(429, "Pas si vite ! « {$task['title']} » prend au moins " . fmtSec($min) . '. Encore ' . fmtSec($wait) . '.', ['wait' => $wait, 'ready_at' => $ref + $min * 1000]);
}

/* ---------------------------------------------------------------- 2. Points et classement */
function levelOf(int $p): array {
  $i = 0;
  while ($i + 1 < count(LEVELS) && $p >= LEVELS[$i + 1][0]) $i++;
  return ['n' => $i + 1, 'name' => LEVELS[$i][1], 'from' => LEVELS[$i][0], 'next' => LEVELS[$i + 1][0] ?? null, 'next_name' => LEVELS[$i + 1][1] ?? null];
}
function monthOf(?int $t = null): string { return substr(localDate($t), 0, 7); }
function monthRange(string $month): array {
  [$y, $m] = array_map('intval', explode('-', $month));
  return [mktime(0, 0, 0, $m, 1, $y) * 1000, mktime(0, 0, 0, $m + 1, 1, $y) * 1000];
}
function monthLabel(string $month): string { [$y, $m] = array_map('intval', explode('-', $month)); $t = mktime(0, 0, 0, $m, 15, $y); return FR_MONTHS_LONG[(int) date('n', $t) - 1] . ' ' . date('Y', $t); }
function prevMonth(string $month): string { [$y, $m] = array_map('intval', explode('-', $month)); return monthOf(mktime(0, 0, 0, $m - 1, 15, $y) * 1000); }
function monthPoints(int $est, int $member, ?string $month = null): int {
  [$a, $b] = monthRange($month ?? monthOf());
  return get('SELECT COUNT(*) n FROM tasks WHERE est_id = ? AND done_by = ? AND done_at >= ? AND done_at < ?', $est, $member, $a, $b)['n'];
}
function ranking(int $est, string $month): array {
  [$a, $b] = monthRange($month);
  $life = [];
  foreach (all('SELECT done_by id, COUNT(*) n FROM tasks WHERE est_id = ? AND done_by IS NOT NULL GROUP BY done_by', $est) as $r) $life[$r['id']] = $r['n'];
  $rows = array_values(array_filter(all("SELECT m.id, u.name, m.post, m.role, COUNT(t.id) points FROM members m JOIN users u ON u.id = m.user_id
     LEFT JOIN tasks t ON t.done_by = m.id AND t.est_id = m.est_id AND t.done_at >= ? AND t.done_at < ?
     WHERE m.est_id = ? AND m.active = 1 AND m.role IN ('employee','extra') GROUP BY m.id ORDER BY points DESC, u.name", $a, $b, $est),
    fn($r) => $r['role'] === 'employee' || $r['points'] > 0));
  $rank = 0; $prev = null; $out = [];
  foreach ($rows as $i => $r) {
    if ($r['points'] !== $prev) { $rank = $i + 1; $prev = $r['points']; }
    $l = $life[$r['id']] ?? 0;
    $out[] = ['id' => $r['id'], 'name' => $r['name'] ?: 'Sans nom', 'post' => $r['post'], 'role' => $r['role'], 'points' => $r['points'], 'rank' => $rank, 'lifetime' => $l, 'level' => levelOf($l)];
  }
  return $out;
}
function awardMonths(?int $t = null): void {
  $t ??= now();
  $month = prevMonth(monthOf($t)); [, $end] = monthRange($month);
  foreach (all('SELECT * FROM establishments WHERE created_at < ?', $end) as $est) {
    if (!truthy(settingsOf($est)['points_enabled']) || get('SELECT 1 FROM awards WHERE est_id = ? AND month = ?', $est['id'], $month)) continue;
    $top = array_values(array_filter(ranking($est['id'], $month), fn($r) => $r['points'] > 0));
    $win = $top[0] ?? null;
    // Le verrou évite deux annonces si deux requêtes lancent la tâche en même temps
    if (run('INSERT IGNORE INTO awards (est_id, month, member_id, points, at) VALUES (?,?,?,?,?)', $est['id'], $month, $win['id'] ?? null, $win['points'] ?? 0, $t)['changes'] === 0 || !$win) continue;
    $ex = array_values(array_filter($top, fn($r) => $r['points'] === $win['points']));
    notify(array_merge(allStaff($est['id']), array_column($ex, 'id')), [
      'title' => '🏆 Classement de ' . monthLabel($month),
      'body' => count($ex) > 1 ? 'Égalité : ' . implode(' et ', array_column($ex, 'name')) . " avec {$win['points']} points" : "{$win['name']} gagne avec {$win['points']} points. Bravo !",
      'url' => '/#/classement',
    ]);
  }
}
function featuresTick(?int $t = null): void { awardMonths($t); }

/* ---------------------------------------------------------------- 3. Heures supplémentaires */
function weekStart(int $t): int { $s = intdiv($t, 1000); $d = (int) date('N', $s) - 1; return mktime(0, 0, 0, (int) date('n', $s), (int) date('j', $s) - $d, (int) date('Y', $s)) * 1000; }
function punchMs(array $p): int { return max(0, ($p['out_at'] ?: $p['in_at']) - $p['in_at'] - ($p['break_min'] ?: 0) * 60000); }
function leaveDays(array $l): float|int {
  $n = 0;
  for ($t = dayStartOf($l['start_date']); $t <= dayStartOf($l['end_date']); $t += DAY) if (date('w', intdiv($t, 1000)) !== '0') $n++;
  return max(0, $n - ($l['half'] ? 0.5 : 0));
}
function overtime(array $est, int $from, ?int $to = null): array {
  $to ??= now(); $s = settingsOf($est);
  $members = all("SELECT m.id, m.role, m.post, m.weekly_hours, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ? AND m.active = 1 AND m.role IN ('owner','manager','employee')", $est['id']);
  $punches = all("SELECT member_id, in_at, out_at, break_min FROM punches WHERE est_id = ? AND status IN ('validated','pending') AND out_at IS NOT NULL AND in_at >= ? AND in_at < ?", $est['id'], $from, $to);
  $recups = all("SELECT * FROM leaves WHERE est_id = ? AND type = 'recup' AND status = 'approved' AND end_date >= ? AND start_date <= ?", $est['id'], localDate($from), localDate($to - 1));
  $warn = numSetting($s['overtime_warn_h']) * HOUR; $alert = numSetting($s['overtime_alert_h']) * HOUR;
  $out = [];
  foreach ($members as $m) {
    $contract = $m['weekly_hours'] ?? numSetting($s['contract_hours']);
    $weeks = []; $worked = 0;
    foreach ($punches as $p) if ($p['member_id'] === $m['id']) { $ms = punchMs($p); $worked += $ms; $w = weekStart($p['in_at']); $weeks[$w] = ($weeks[$w] ?? 0) + $ms; }
    $extra = 0;
    foreach ($weeks as $ws => $ms) {
      $days = min(7, js_round(($ws + 7 * DAY - max($ws, $from)) / DAY));
      $extra += max(0, $ms - ($contract * HOUR * $days) / 7);
    }
    $recup = 0;
    foreach ($recups as $l) if ($l['member_id'] === $m['id']) $recup += (leaveDays($l) * $contract * HOUR) / 5;
    $bal = $extra - $recup;
    if ($worked <= 0 && js_round($recup) <= 0) continue;
    $out[] = ['member_id' => $m['id'], 'name' => $m['name'], 'post' => $m['post'], 'role' => $m['role'], 'contract_h' => $contract, 'worked_ms' => $worked,
      'overtime_ms' => js_round($extra), 'recup_ms' => js_round($recup), 'balance_ms' => js_round($bal), 'label' => fmtH($bal),
      'level' => $bal >= $alert ? 'red' : ($bal >= $warn ? 'amber' : 'green')];
  }
  usort($out, fn($a, $b) => $b['balance_ms'] <=> $a['balance_ms']);
  return $out;
}
function monthStart(?int $t = null): int { return monthRange(monthOf($t))[0]; }

/* ---------------------------------------------------------------- 4. Congés */
function isoDay($v): ?string { return (is_string($v) || is_int($v)) && preg_match('/^\d{4}-\d\d-\d\d$/', (string) $v) ? (string) $v : null; }
function leavePeriod(array $l): string { return $l['start_date'] === $l['end_date'] ? 'le ' . frDate($l['start_date']) : 'du ' . frDate($l['start_date']) . ' au ' . frDate($l['end_date']); }
function leaveOut(array $l, array $n): array {
  return array_merge($l, ['name' => ($n[$l['member_id']] ?? '') ?: '', 'decided_name' => ($n[$l['decided_by']] ?? '') ?: '', 'type_label' => LEAVE_TYPES[$l['type']] ?? $l['type'], 'days' => leaveDays($l)]);
}

/* ---------------------------------------------------------------- Accueil */
function homeExtras(Req $req, array $m): array {
  $est = $req->est; $s = settingsOf($est); $out = [];
  if (truthy($s['points_enabled']) && $m['role'] !== 'hr') {
    foreach (ranking($est['id'], monthOf()) as $r) if ($r['id'] === $m['id']) {
      $out['points'] = ['points' => $r['points'], 'rank' => $r['rank'], 'of' => count(ranking($est['id'], monthOf())), 'level' => $r['level'], 'lifetime' => $r['lifetime']];
      break;
    }
  }
  if (in_array($m['role'], MANAGERS, true)) {
    $out['leaves_pending'] = get("SELECT COUNT(*) n FROM leaves WHERE est_id = ? AND status = 'pending'", $est['id'])['n'];
    $out['overtime'] = array_values(array_map(fn($r) => ['name' => $r['name'], 'label' => $r['label'], 'level' => $r['level']],
      array_filter(overtime($est, monthStart()), fn($r) => $r['level'] !== 'green')));
  }
  $today = localDate();
  $out['away_today'] = array_map(fn($l) => ['name' => $l['name'], 'type' => LEAVE_TYPES[$l['type']] ?? null],
    all("SELECT l.*, u.name FROM leaves l JOIN members m ON m.id = l.member_id JOIN users u ON u.id = m.user_id WHERE l.est_id = ? AND l.status = 'approved' AND l.start_date <= ? AND l.end_date >= ?", $est['id'], $today, $today));
  $out['next_shift'] = nextShift($est['id'], $m['id']);
  return $out;
}

/* ---------------------------------------------------------------- Routes */
function routes_features(App $app): void {
  $app->get('/api/points', function (Req $req, Res $res) {
    $me = need($req, ['owner', 'manager', 'employee', 'extra']);
    $q = $req->query['month'] ?? null;
    $month = (is_string($q) && preg_match('/^\d{4}-\d\d$/', $q)) ? $q : monthOf();
    $list = ranking($req->est['id'], $month);
    $mine = null; foreach ($list as $r) if ($r['id'] === $me['id']) { $mine = $r; break; }
    $life = get('SELECT COUNT(*) n FROM tasks WHERE est_id = ? AND done_by = ?', $req->est['id'], $me['id'])['n'];
    $n = nameMap($req->est['id']);
    $res->json([
      'enabled' => truthy(settingsOf($req->est)['points_enabled']),
      'month' => $month, 'label' => monthLabel($month), 'current' => $month === monthOf(), 'prev' => prevMonth($month),
      'next' => $month < monthOf() ? monthOf(monthRange($month)[1] + DAY) : null,
      'ranking' => $list,
      'me' => ['points' => $mine['points'] ?? monthPoints($req->est['id'], $me['id'], $month), 'rank' => $mine['rank'] ?? null, 'of' => count($list), 'lifetime' => $life, 'level' => levelOf($life), 'ranked' => !!$mine],
      'winners' => array_map(fn($w) => ['month' => $w['month'], 'label' => monthLabel($w['month']), 'name' => ($n[$w['member_id']] ?? '') ?: '', 'points' => $w['points'], 'me' => $w['member_id'] === $me['id']],
        all('SELECT * FROM awards WHERE est_id = ? AND member_id IS NOT NULL ORDER BY month DESC LIMIT 6', $req->est['id'])),
      'levels' => array_map(fn($l, $i) => ['n' => $i + 1, 'from' => $l[0], 'name' => $l[1]], LEVELS, array_keys(LEVELS)),
    ]);
  });

  $app->get('/api/overtime', function (Req $req, Res $res) {
    need($req, MANAGERS);
    $f = isoDay($req->query['from'] ?? null); $t = isoDay($req->query['to'] ?? null);
    $from = $f ? dayStartOf($f) : monthStart();
    $to = $t ? dayStartOf($t) + DAY : now();
    $s = settingsOf($req->est);
    $res->json(['from' => $from, 'to' => $to, 'rows' => overtime($req->est, $from, $to), 'warn_h' => $s['overtime_warn_h'], 'alert_h' => $s['overtime_alert_h']]);
  });

  $app->get('/api/punches/days', function (Req $req, Res $res) {
    $me = need($req);
    $q = $req->query['month'] ?? null;
    $month = (is_string($q) && preg_match('/^\d{4}-\d\d$/', $q)) ? $q : monthOf();
    [$a, $b] = monthRange($month);
    $mine = ($req->query['scope'] ?? null) !== 'team' || !in_array($me['role'], MANAGERS, true);
    $rows = $mine
      ? all('SELECT in_at, out_at, break_min FROM punches WHERE est_id = ? AND out_at IS NOT NULL AND in_at >= ? AND in_at < ? AND member_id = ?', $req->est['id'], $a, $b, $me['id'])
      : all("SELECT in_at, out_at, break_min FROM punches WHERE est_id = ? AND out_at IS NOT NULL AND in_at >= ? AND in_at < ? AND status = 'validated'", $req->est['id'], $a, $b);
    $days = [];
    foreach ($rows as $p) { $d = localDate($p['in_at']); $days[$d] = ($days[$d] ?? 0) + punchMs($p); }
    $res->json(['month' => $month, 'days' => obj($days)]);
  });

  $app->get('/api/punches/mine', function (Req $req, Res $res) {
    $me = need($req);
    $f = isoDay($req->query['from'] ?? null); $t = isoDay($req->query['to'] ?? null);
    $from = $f ? dayStartOf($f) : weekStart(now());
    $to = $t ? dayStartOf($t) + DAY : now() + DAY;
    $rows = array_map(fn($p) => array_merge($p, ['duration' => punchMs($p)]),
      all('SELECT id, in_at, out_at, break_min, status FROM punches WHERE est_id = ? AND member_id = ? AND in_at >= ? AND in_at < ? ORDER BY in_at DESC', $req->est['id'], $me['id'], $from, $to));
    $ot = null;
    if (in_array($me['role'], MANAGERS, true) || $me['role'] === 'employee')
      foreach (overtime($req->est, monthStart()) as $r) if ($r['member_id'] === $me['id']) { $ot = $r; break; }
    $res->json(['from' => $from, 'to' => $to, 'rows' => $rows, 'total' => array_sum(array_map(fn($p) => $p['out_at'] ? $p['duration'] : 0, $rows)), 'overtime_month' => $ot]);
  });

  $app->get('/api/leaves', function (Req $req, Res $res) {
    $me = need($req, ['owner', 'manager', 'employee']);
    $n = nameMap($req->est['id']);
    $team = ($req->query['scope'] ?? null) === 'team' && in_array($me['role'], MANAGERS, true);
    $rows = $team
      ? all("SELECT * FROM leaves WHERE est_id = ? AND (status = 'pending' OR end_date >= ?) ORDER BY start_date, id", $req->est['id'], localDate(now() - 90 * DAY))
      : all('SELECT * FROM leaves WHERE est_id = ? AND member_id = ? ORDER BY start_date DESC, id DESC LIMIT 50', $req->est['id'], $me['id']);
    $taken = 0;
    foreach (all("SELECT * FROM leaves WHERE est_id = ? AND member_id = ? AND status = 'approved' AND type = 'conges' AND start_date LIKE ? AND start_date <= ?",
      $req->est['id'], $me['id'], date('Y') . '-%', localDate()) as $l) $taken += leaveDays($l);
    $res->json(['items' => array_map(fn($l) => leaveOut($l, $n), $rows), 'types' => LEAVE_TYPES, 'taken_year' => $taken, 'team' => $team]);
  });

  $app->post('/api/leaves', function (Req $req, Res $res) {
    $me = need($req, ['owner', 'manager', 'employee']); $b = $req->body;
    $start = isoDay($b['start'] ?? null);
    $end = isoDay(truthy($b['end'] ?? null) ? $b['end'] : ($b['start'] ?? null));
    if (!$start || !$end) fail(400, 'Choisissez les dates sur le calendrier');
    if ($end < $start) fail(400, 'La date de fin est avant la date de début');
    if ($start < localDate(now() - 30 * DAY)) fail(400, 'Date trop ancienne');
    if (dayStartOf($end) - dayStartOf($start) > 62 * DAY) fail(400, 'Deux mois au plus par demande');
    $type = (is_string($b['type'] ?? null) && isset(LEAVE_TYPES[$b['type']])) ? $b['type'] : 'conges';
    $half = $start === $end && in_array($b['half'] ?? null, ['am', 'pm'], true) ? $b['half'] : '';
    if (get("SELECT 1 FROM leaves WHERE est_id = ? AND member_id = ? AND status IN ('pending','approved') AND start_date <= ? AND end_date >= ?", $req->est['id'], $me['id'], $end, $start))
      fail(400, 'Vous avez déjà une demande sur ces dates');
    $l = ['start_date' => $start, 'end_date' => $end, 'half' => $half];
    $id = run('INSERT INTO leaves (est_id, member_id, type, start_date, end_date, half, note, created_at) VALUES (?,?,?,?,?,?,?,?)',
      $req->est['id'], $me['id'], $type, $start, $end, $half, slice(trim(s($b['note'] ?? null)), 300), now())['lastInsertRowid'];
    notify(array_values(array_filter(managersOf($req->est['id']), fn($x) => $x !== $me['id'])), ['title' => 'Demande de congés',
      'body' => ($me['name'] ?: 'Un membre') . ' : ' . mb_strtolower(LEAVE_TYPES[$type]) . ' ' . leavePeriod($l) . ' (' . js_str(leaveDays($l)) . ' j)', 'url' => '/#/conges']);
    $res->json(['id' => $id]);
  });

  $app->post('/api/leaves/:id/decide', function (Req $req, Res $res) {
    $me = need($req, MANAGERS);
    $l = get('SELECT * FROM leaves WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$l) fail(404, 'Demande introuvable');
    if ($l['status'] !== 'pending') fail(400, 'Cette demande a déjà une réponse');
    if ($l['member_id'] === $me['id'] && $me['role'] !== 'owner') fail(403, 'Un autre manager doit répondre à votre demande');
    $ok = truthy(body($req, 'approve'));
    $note = slice(trim(s(body($req, 'note'))), 300);
    run('UPDATE leaves SET status = ?, decided_by = ?, decided_at = ?, decision_note = ? WHERE id = ?', $ok ? 'approved' : 'refused', $me['id'], now(), $note, $l['id']);
    notify([$l['member_id']], ['title' => $ok ? 'Congés acceptés ✅' : 'Congés refusés', 'body' => (LEAVE_TYPES[$l['type']] ?? 'undefined') . ' ' . leavePeriod($l) . ($note ? " · $note" : ''), 'url' => '/#/conges']);
    $res->json(['ok' => true]);
  });

  $app->post('/api/leaves/:id/cancel', function (Req $req, Res $res) {
    $me = need($req, ['owner', 'manager', 'employee']);
    $l = get('SELECT * FROM leaves WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$l) fail(404, 'Demande introuvable');
    $mgr = in_array($me['role'], MANAGERS, true);
    if ($l['member_id'] !== $me['id'] && !$mgr) fail(403, "Ce n'est pas votre demande");
    if (!in_array($l['status'], ['pending', 'approved'], true)) fail(400, 'Demande déjà ' . (LEAVE_STATUS[$l['status']] ?? 'undefined'));
    if ($l['status'] === 'approved' && $l['start_date'] <= localDate() && !$mgr) fail(400, 'Ces congés ont commencé : voyez avec votre manager');
    run("UPDATE leaves SET status = 'cancelled', decided_by = ?, decided_at = ? WHERE id = ?", $me['id'], now(), $l['id']);
    $n = nameMap($req->est['id']);
    if ($l['member_id'] === $me['id'] && $l['status'] === 'approved')
      notify(array_values(array_filter(managersOf($req->est['id']), fn($x) => $x !== $me['id'])), ['title' => 'Congés annulés', 'body' => js_str($n[$l['member_id']] ?? null) . ' : ' . leavePeriod($l), 'url' => '/#/conges']);
    if ($l['member_id'] !== $me['id'])
      notify([$l['member_id']], ['title' => 'Congés annulés', 'body' => (LEAVE_TYPES[$l['type']] ?? 'undefined') . ' ' . leavePeriod($l) . ' · par ' . js_str($n[$me['id']] ?? null), 'url' => '/#/conges']);
    $res->json(['ok' => true]);
  });
}
