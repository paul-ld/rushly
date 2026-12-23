<?php
// Routes du service : accueil, tâches, checklists, modèles, infos du jour, incidents, passation, historique.
declare(strict_types=1);

const INCIDENT_CATS = ['Client', 'Cuisine', 'Bar', 'Technique', 'Sécurité'];
const HANDOVER_SECTIONS = ['Clients', 'Stock', 'Technique', 'Réservations', 'Divers'];
const INFO_KINDS = ['plat', 'epuise', 'allergie', 'vip', 'consigne'];

function zoneOf($z) { return $z === 'Terrasse' ? 'Salle' : $z; }
function isMine(array $t, array $m): bool { return $t['assignee_id'] === $m['id'] || (!$t['assignee_id'] && in_array($t['post'], postsOf($m), true)); }
/** Un extra voit l'écran des employés de 1 h avant à 1 h après sa mission (voir shiftOf) */
function canSeeTasks(Req $req, array $m): bool { return $m['role'] !== 'extra' || ($req->shift['state'] ?? null) === 'active'; }
function needShift(Req $req, array $m): void { if (!canSeeTasks($req, $m)) fail(403, "Cet écran s'ouvre 1 h avant votre service"); }

function templateMatches(array $t, array $svc): bool {
  $d = ((int) date('w', intdiv($svc['start'], 1000)) + 6) % 7;
  return $t['active'] && ($t['days'][$d] ?? '') === '1' && ($t['services'] === 'all' || in_array($svc['id'], explode(',', $t['services']), true));
}
function createChecklist(array $est, array $svc, array $tpl): void {
  $time = function ($hm) use ($svc) {
    if (!$hm) return null;
    $l = at($svc['date'], $hm);
    if ($l < $svc['start'] - 6 * 3600000) $l += DAY;
    return $l;
  };
  $before = $time($tpl['before_time']);
  $id = run('INSERT INTO checklists (est_id, service_key, template_id, title, zone, kind, before_at, after_at) VALUES (?,?,?,?,?,?,?,?)',
    $est['id'], $svc['key'], $tpl['id'], $tpl['title'], $tpl['zone'], $tpl['kind'], $before, $time($tpl['after_time']))['lastInsertRowid'];
  foreach (json_decode($tpl['items'], true) ?: [] as $pos => $it) {
    $ms = num($it['min_sec'] ?? 0);
    run('INSERT INTO tasks (est_id, service_key, checklist_id, position, title, post, due_at, photo_required, min_sec, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
      $est['id'], $svc['key'], $id, $pos, $it['label'], zoneOf($tpl['zone']), $before, truthy($it['photo'] ?? false) ? 1 : 0,
      max(0, min(3600, is_nan((float) $ms) ? 0 : $ms)), now());
  }
}
/** Crée les checklists du service à partir des modèles, une seule fois */
function ensureGenerated(array $est, string $key): void {
  if (get('SELECT 1 FROM `generated` WHERE est_id = ? AND service_key = ?', $est['id'], $key)) return;
  $svc = serviceWindow($est, $key);
  tx(function () use ($est, $key, $svc) {
    if (run('INSERT IGNORE INTO `generated` (est_id, service_key) VALUES (?,?)', $est['id'], $key)['changes'] === 0) return; // déjà fait par une autre requête
    foreach (all('SELECT * FROM templates WHERE est_id = ? AND active = 1', $est['id']) as $t) if (templateMatches($t, $svc)) createChecklist($est, $svc, $t);
  });
}
function checklistsOf(array $est, string $key, ?callable $filter = null): array {
  $rows = all('SELECT c.*, COUNT(t.id) total, COALESCE(SUM(t.done_at IS NOT NULL), 0) done, MAX(t.done_at) last_done
    FROM checklists c LEFT JOIN tasks t ON t.checklist_id = c.id WHERE c.est_id = ? AND c.service_key = ? GROUP BY c.id ORDER BY COALESCE(c.before_at, c.after_at, 0), c.id', $est['id'], $key);
  return $filter ? array_values(array_filter($rows, $filter)) : $rows;
}
/** Points automatiques de la passation : incidents ouverts, tâches et checklists non faites */
function handoverAuto(array $est, string $key): array {
  $n = nameMap($est['id']);
  $out = array_map(fn($s) => ['type' => 'incident', 'id' => $s['id'], 'title' => $s['title'], 'sub' => "Incident ouvert · {$s['category']}", 'urgent' => !!$s['urgent'],
    'last' => get('SELECT text FROM incident_events WHERE incident_id = ? ORDER BY at DESC LIMIT 1', $s['id'])['text'] ?? ''],
    all("SELECT * FROM incidents WHERE est_id = ? AND status = 'ouvert' ORDER BY urgent DESC, created_at", $est['id']));
  foreach (all('SELECT * FROM tasks WHERE est_id = ? AND service_key = ? AND checklist_id IS NULL AND done_at IS NULL', $est['id'], $key) as $t)
    $out[] = ['type' => 'task', 'id' => $t['id'], 'title' => $t['title'], 'sub' => 'Tâche non faite · ' . ($t['assignee_id'] ? ($n[$t['assignee_id']] ?? 'undefined') : $t['post'])];
  foreach (checklistsOf($est, $key, fn($c) => $c['done'] < $c['total']) as $c) {
    $r = $c['total'] - $c['done']; $pl = $r > 1 ? 's' : '';
    $out[] = ['type' => 'checklist', 'id' => $c['id'], 'title' => $c['title'], 'sub' => "Checklist · $r point$pl non fait$pl · {$c['zone']}"];
  }
  return $out;
}
function latestHandover(array $est, array $m): ?array {
  $cur = currentService($est);
  $h = get('SELECT * FROM handovers WHERE est_id = ? AND published_at IS NOT NULL AND service_key != ? ORDER BY published_at DESC LIMIT 1', $est['id'], $cur['key']);
  if (!$h) return null;
  $n = nameMap($est['id']); $w = serviceWindow($est, $h['service_key']);
  $auto = array_map(fn($p) => $p['type'] === 'incident' ? array_merge($p, ['resolved' => (get('SELECT status FROM incidents WHERE id = ?', $p['id'])['status'] ?? null) === 'résolu']) : $p,
    json_decode($h['auto'], true) ?: []);
  $reads = array_map(fn($r) => ['name' => $n[$r['member_id']] ?? null, 'at' => $r['at'], 'member_id' => $r['member_id']],
    all('SELECT member_id, at FROM handover_reads WHERE handover_id = ? ORDER BY at', $h['id']));
  $sections = json_decode($h['sections'], true) ?: [];
  return ['id' => $h['id'], 'service_name' => $w['name'], 'date' => $w['date'], 'author' => $n[$h['author_id']] ?? null, 'published_at' => $h['published_at'],
    'sections' => obj($sections), 'auto' => $auto, 'reads' => $reads, 'read' => in_array($m['id'], array_column($reads, 'member_id'), true),
    'points' => count($auto) + count(array_filter($sections, fn($p) => is_string($p) && trim($p) !== ''))];
}
function infosToday(array $est): array {
  $staff = count(allStaff($est['id']));
  return array_map(fn($i) => array_merge($i, ['reads' => get('SELECT COUNT(*) n FROM info_reads WHERE info_id = ?', $i['id'])['n'], 'staff' => $staff]),
    all('SELECT * FROM infos WHERE est_id = ? AND date = ? ORDER BY created_at DESC', $est['id'], localDate()));
}

function routes_service(App $app): void {
  $app->get('/api/home', function (Req $req, Res $res) {
    $m = need($req); $est = $req->est; $svc = serviceFor($req);
    needShift($req, $m);
    ensureGenerated($est, $svc['key']);
    $t = now(); $mgr = in_array($m['role'], MANAGERS, true); $n = nameMap($est['id']);
    $late = array_slice(array_values(array_filter(all('SELECT * FROM tasks WHERE est_id = ? AND service_key = ? AND done_at IS NULL AND due_at < ? ORDER BY due_at', $est['id'], $svc['key'], $t),
      fn($h) => !$h['checklist_id'] && ($mgr || isMine($h, $m)))), 0, 5);
    $late = array_map(fn($h) => array_merge($h, ['who' => $h['assignee_id'] ? ($n[$h['assignee_id']] ?? null) : "Poste {$h['post']}"]), $late);
    $inc = all("SELECT * FROM incidents WHERE est_id = ? AND status = 'ouvert' ORDER BY urgent DESC, created_at DESC", $est['id']);
    $res->json(array_merge([
      'service' => $svc,
      'present' => get("SELECT COUNT(*) n FROM punches WHERE est_id = ? AND status = 'open'", $est['id'])['n'],
      'staff' => get("SELECT COUNT(*) n FROM members WHERE est_id = ? AND active = 1 AND role IN ('manager','employee')", $est['id'])['n'],
      'incidents' => array_slice($inc, 0, 3),
      'incidents_total' => count($inc),
      'late' => $late,
      'checklists' => checklistsOf($est, $svc['key'], fn($h) => $mgr || in_array(zoneOf($h['zone']), postsOf($m), true)),
      'handover' => latestHandover($est, $m),
      'infos' => infosToday($est),
      'pending_punches' => $mgr ? get("SELECT COUNT(*) n FROM punches WHERE est_id = ? AND status = 'pending'", $est['id'])['n'] : 0,
    ], homeExtras($req, $m), [
      'hygiene' => effectivePlan($est) === 'pro' ? [
        'total' => get('SELECT COUNT(*) n FROM equipment WHERE est_id = ? AND active = 1', $est['id'])['n'],
        'done' => get('SELECT COUNT(DISTINCT r.equipment_id) n FROM readings r JOIN equipment e ON e.id = r.equipment_id WHERE r.est_id = ? AND r.service_key = ? AND e.active = 1', $est['id'], $svc['key'])['n'],
      ] : null,
    ]));
  });

  $app->get('/api/tasks', function (Req $req, Res $res) {
    $m = need($req); $est = $req->est; $svc = serviceFor($req);
    ensureGenerated($est, $svc['key']);
    if (!canSeeTasks($req, $m)) { $res->json(['service' => $svc, 'hidden' => true, 'late' => [], 'checklists' => [], 'todo' => [], 'done' => []]); return; }
    $scope = truthy($req->query['scope'] ?? null) ? $req->query['scope'] : 'mine';
    $n = nameMap($est['id']); $t = now();
    $tasks = array_map(fn($b) => array_merge($b, ['who' => $b['assignee_id'] ? ($n[$b['assignee_id']] ?? null) : $b['post'], 'done_name' => $n[$b['done_by']] ?? null]),
      array_values(array_filter(all('SELECT * FROM tasks WHERE est_id = ? AND service_key = ? AND checklist_id IS NULL ORDER BY due_at', $est['id'], $svc['key']),
        fn($b) => $scope !== 'mine' || isMine($b, $m))));
    $cl = checklistsOf($est, $svc['key'], fn($b) => $scope !== 'mine' || in_array(zoneOf($b['zone']), postsOf($m), true));
    $late = fn($b) => $b['due_at'] && $b['due_at'] < $t;
    $res->json([
      'service' => $svc,
      'late' => array_values(array_filter($tasks, fn($b) => !$b['done_at'] && $late($b))),
      'checklists' => $scope === 'done' ? array_values(array_filter($cl, fn($b) => $b['total'] && $b['done'] === $b['total'])) : $cl,
      'todo' => array_values(array_filter($tasks, fn($b) => !$b['done_at'] && !$late($b))),
      'done' => array_values(array_filter($tasks, fn($b) => !!$b['done_at'])),
    ]);
  });

  $app->get('/api/checklists/:id', function (Req $req, Res $res) {
    $me = need($req);
    needShift($req, $me);
    $c = get('SELECT * FROM checklists WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$c) fail(404, 'Checklist introuvable');
    markChecklistOpen($c['id'], $me);
    $n = nameMap($req->est['id']);
    $res->json(array_merge($c, [
      'pace' => paceInfo($req->est, $me, $c),
      'now' => now(),
      'items' => array_map(fn($x) => array_merge($x, ['done_name' => $n[$x['done_by']] ?? null]),
        all('SELECT * FROM tasks WHERE checklist_id = ? ORDER BY (done_at IS NOT NULL), position', $c['id'])),
    ]));
  });

  $app->post('/api/tasks', function (Req $req, Res $res) {
    $me = need($req, MANAGERS); $o = $req->body; $est = $req->est; $svc = currentService($est);
    $title = slice(trim(s($o['title'] ?? null)), 140);
    if (!$title) fail(400, 'Titre obligatoire');
    $who = truthy($o['assignee_id'] ?? null) ? get('SELECT id FROM members WHERE id = ? AND est_id = ?', idnum($o['assignee_id']), $est['id']) : null;
    $post = $who ? '' : s($o['post'] ?? null);
    if (!$who && !$post) fail(400, 'Choisissez un poste ou une personne');
    ensureGenerated($est, $svc['key']);
    $id = run('INSERT INTO tasks (est_id, service_key, title, post, assignee_id, due_at, priority, photo_required, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
      $est['id'], $svc['key'], $title, $post, $who['id'] ?? null, num_or_null($o['due_at'] ?? null), ($o['priority'] ?? null) === 'haute' ? 'haute' : 'normale',
      truthy($o['photo_required'] ?? null) ? 1 : 0, $me['id'], now())['lastInsertRowid'];
    $to = $who ? [$who['id']] : staffOfPost($est['id'], $post);
    notify(array_values(array_filter($to, fn($b) => $b !== $me['id'])), ['title' => 'Nouvelle tâche', 'body' => $title, 'url' => '/#/taches']);
    $res->json(['id' => $id]);
  });

  $app->post('/api/tasks/:id/toggle', function (Req $req, Res $res) {
    $me = need($req);
    if (!canSeeTasks($req, $me)) fail(403, "Les tâches s'ouvrent 1 h avant votre service");
    $t = get('SELECT * FROM tasks WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$t) fail(404, 'Tâche introuvable');
    if ($t['done_at']) {
      if ($t['done_by'] !== $me['id'] && !in_array($me['role'], MANAGERS, true)) fail(403, 'Seule la personne qui a coché peut décocher');
      run('UPDATE tasks SET done_at = NULL, done_by = NULL, photo_file = NULL WHERE id = ?', $t['id']);
    } else {
      if ($t['photo_required'] && !truthy(body($req, 'photo'))) fail(400, 'Photo de preuve demandée');
      paceCheck($req, $me, $t);
      $photo = truthy(body($req, 'photo')) ? saveFile($req->est['id'], null, 'photo', body($req, 'photo'), "tache-{$t['id']}.jpg") : null;
      run('UPDATE tasks SET done_at = ?, done_by = ?, photo_file = ? WHERE id = ?', now(), $me['id'], $photo, $t['id']);
    }
    $res->json(['ok' => true, 'done' => !$t['done_at'], 'points' => truthy(settingsOf($req->est)['points_enabled']) ? monthPoints($req->est['id'], $me['id']) : null]);
  });

  $app->get('/api/templates', function (Req $req, Res $res) {
    need($req, MANAGERS);
    $res->json(array_map(fn($r) => array_merge($r, ['items' => json_decode($r['items'], true)]),
      all('SELECT * FROM templates WHERE est_id = ? AND active = 1 ORDER BY kind, zone, title', $req->est['id'])));
  });
  $save = function (Req $req, ?int $id = null): int {
    need($req, MANAGERS); $r = $req->body;
    $title = slice(trim(s($r['title'] ?? null)), 80);
    $items = array_values(array_filter(array_map(function ($t) {
      $ms = num($t['min_sec'] ?? 0);
      return ['label' => slice(trim(s($t['label'] ?? null)), 140), 'photo' => truthy($t['photo'] ?? null),
        'min_sec' => max(0, min(3600, js_round(is_nan((float) $ms) ? 0 : $ms)))];
    }, is_array($r['items'] ?? null) ? $r['items'] : []), fn($t) => $t['label'] !== ''));
    if (!$title || !$items) fail(400, 'Titre et au moins un point obligatoires');
    if (!preg_match('/^[01]{7}$/', s($r['days'] ?? null))) fail(400, 'Jours invalides');
    $hm = fn($v) => (truthy($v) && is_string($v) && preg_match('/^\d\d:\d\d$/', $v)) ? $v : null;
    $p = [$title, s(truthy($r['zone'] ?? null) ? $r['zone'] : 'Salle'), ($r['kind'] ?? null) === 'nettoyage' ? 'nettoyage' : 'service', $r['days'],
      s(truthy($r['services'] ?? null) ? $r['services'] : 'all'), $hm($r['before_time'] ?? null), $hm($r['after_time'] ?? null), json_out($items)];
    if ($id) {
      if (!get('SELECT 1 FROM templates WHERE id = ? AND est_id = ?', $id, $req->est['id'])) fail(404, 'Modèle introuvable');
      run('UPDATE templates SET title = ?, zone = ?, kind = ?, days = ?, services = ?, before_time = ?, after_time = ?, items = ? WHERE id = ?', ...[...$p, $id]);
    } else $id = run('INSERT INTO templates (title, zone, kind, days, services, before_time, after_time, items, est_id, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)', ...[...$p, $req->est['id'], now()])['lastInsertRowid'];
    $svc = currentService($req->est); $tpl = get('SELECT * FROM templates WHERE id = ?', $id);
    if (get('SELECT 1 FROM `generated` WHERE est_id = ? AND service_key = ?', $req->est['id'], $svc['key']) && templateMatches($tpl, $svc)
      && !get('SELECT 1 FROM checklists WHERE template_id = ? AND service_key = ?', $id, $svc['key']))
      createChecklist($req->est, $svc, $tpl);
    return $id;
  };
  $app->post('/api/templates', fn(Req $req, Res $res) => $res->json(['id' => $save($req)]));
  $app->put('/api/templates/:id', fn(Req $req, Res $res) => $res->json(['id' => $save($req, idnum($req->params['id']))]));
  $app->delete('/api/templates/:id', function (Req $req, Res $res) {
    need($req, MANAGERS);
    run('UPDATE templates SET active = 0 WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    $res->json(['ok' => true]);
  });

  $app->get('/api/infos', function (Req $req, Res $res) { need($req); $res->json(infosToday($req->est)); });
  $app->post('/api/infos', function (Req $req, Res $res) {
    $me = need($req, MANAGERS);
    $text = slice(trim(s(body($req, 'text'))), 200);
    if (!$text || !in_array(body($req, 'kind'), INFO_KINDS, true)) fail(400, 'Type et message obligatoires');
    run('INSERT INTO infos (est_id, date, kind, text, created_by, created_at) VALUES (?,?,?,?,?,?)', $req->est['id'], localDate(), body($req, 'kind'), $text, $me['id'], now());
    $res->json(['ok' => true]);
  });
  $app->delete('/api/infos/:id', function (Req $req, Res $res) {
    need($req, MANAGERS);
    run('DELETE FROM infos WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    $res->json(['ok' => true]);
  });
  $app->post('/api/infos/read', function (Req $req, Res $res) {
    $me = need($req);
    $ids = body($req, 'ids');
    foreach (array_slice(is_array($ids) ? $ids : [], 0, 50) as $id)
      run('INSERT IGNORE INTO info_reads (info_id, member_id) SELECT id, ? FROM infos WHERE id = ? AND est_id = ?', $me['id'], idnum($id), $req->est['id']);
    $res->json(['ok' => true]);
  });

  $app->get('/api/incidents', function (Req $req, Res $res) {
    needShift($req, need($req)); $n = nameMap($req->est['id']);
    $o = fn($c) => array_merge($c, ['by' => $n[$c['created_by']] ?? null, 'resolved_name' => $n[$c['resolved_by']] ?? null]);
    $res->json([
      'open' => array_map($o, all("SELECT * FROM incidents WHERE est_id = ? AND status = 'ouvert' ORDER BY urgent DESC, created_at DESC", $req->est['id'])),
      'resolved' => array_map($o, all("SELECT * FROM incidents WHERE est_id = ? AND status = 'résolu' AND resolved_at > ? ORDER BY resolved_at DESC", $req->est['id'], now() - 12 * 3600000)),
    ]);
  });
  $app->get('/api/incidents/:id', function (Req $req, Res $res) {
    $me = need($req);
    $o = get('SELECT * FROM incidents WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$o) fail(404, 'Incident introuvable');
    $n = nameMap($req->est['id']);
    if (in_array($me['role'], MANAGERS, true) && $o['status'] === 'ouvert' && $o['created_by'] !== $me['id']
      && !get("SELECT 1 FROM incident_events WHERE incident_id = ? AND text LIKE 'Vu par%'", $o['id']))
      run('INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)', $o['id'], $me['id'], now(), "Vu par {$me['name']} (manager)");
    $res->json(array_merge($o, ['by' => $n[$o['created_by']] ?? null, 'resolved_name' => $n[$o['resolved_by']] ?? null,
      'events' => array_map(fn($l) => array_merge($l, ['name' => $n[$l['member_id']] ?? null]), all('SELECT * FROM incident_events WHERE incident_id = ? ORDER BY at', $o['id']))]));
  });
  $app->post('/api/incidents', function (Req $req, Res $res) {
    $me = need($req); $o = $req->body;
    if (!in_array($o['category'] ?? null, INCIDENT_CATS, true)) fail(400, 'Catégorie obligatoire');
    $title = slice(trim(s($o['title'] ?? null)), 120);
    if (!$title) fail(400, 'Titre obligatoire');
    $svc = serviceFor($req); $urgent = truthy($o['urgent'] ?? null);
    $photo = truthy($o['photo'] ?? null) ? saveFile($req->est['id'], null, 'photo', $o['photo'], 'incident.jpg') : null;
    $id = run('INSERT INTO incidents (est_id, service_key, category, title, description, photo_file, urgent, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?)',
      $req->est['id'], $svc['key'], $o['category'], $title, slice(s($o['description'] ?? null), 1000), $photo, $urgent ? 1 : 0, $me['id'], now())['lastInsertRowid'];
    run('INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)', $id, $me['id'], now(), "Signalé par {$me['name']}" . ($urgent ? ' · urgent' : ''));
    if ($urgent) notify(array_values(array_filter(managersOf($req->est['id']), fn($f) => $f !== $me['id'])),
      ['title' => "Incident urgent · {$o['category']}", 'body' => "$title ({$me['name']})", 'url' => "/#/incidents/$id"]);
    $res->json(['id' => $id]);
  });
  $app->post('/api/incidents/:id/note', function (Req $req, Res $res) {
    $me = need($req);
    $o = get('SELECT * FROM incidents WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    $text = slice(trim(s(body($req, 'text'))), 300);
    if (!$o || !$text) fail(400, 'Note vide');
    run('INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)', $o['id'], $me['id'], now(), "Note : $text");
    $res->json(['ok' => true]);
  });
  $app->post('/api/incidents/:id/resolve', function (Req $req, Res $res) {
    $me = need($req, [...STAFF, 'extra']); needShift($req, $me);
    $o = get('SELECT * FROM incidents WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$o) fail(404, 'Incident introuvable');
    $text = slice(trim(s(body($req, 'resolution'))), 300);
    if (!$text) fail(400, 'Note de résolution obligatoire');
    run("UPDATE incidents SET status = 'résolu', resolution = ?, resolved_by = ?, resolved_at = ? WHERE id = ?", $text, $me['id'], now(), $o['id']);
    run('INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)', $o['id'], $me['id'], now(), "Résolu : $text");
    $res->json(['ok' => true]);
  });

  $app->get('/api/handover/draft', function (Req $req, Res $res) {
    need($req, MANAGERS); $est = $req->est; $svc = currentService($est);
    ensureGenerated($est, $svc['key']);
    $h = get('SELECT * FROM handovers WHERE est_id = ? AND service_key = ?', $est['id'], $svc['key']);
    $res->json(['service' => $svc, 'next_name' => $svc['next']['name'] ?? '', 'sections' => obj($h ? (json_decode($h['sections'], true) ?: []) : []),
      'auto' => handoverAuto($est, $svc['key']), 'published_at' => $h['published_at'] ?? null, 'author' => $h ? (nameMap($est['id'])[$h['author_id']] ?? null) : null]);
  });
  $saveHandover = function (Req $req, bool $publish): void {
    $me = need($req, MANAGERS); $est = $req->est; $svc = currentService($est);
    $in = body($req, 'sections'); $in = is_array($in) ? $in : [];
    $sections = [];
    foreach (HANDOVER_SECTIONS as $k) $sections[$k] = slice(s($in[$k] ?? null), 1000);
    run('INSERT INTO handovers (est_id, service_key, author_id, sections, auto, created_at) VALUES (?,?,?,?,?,?)
      ON DUPLICATE KEY UPDATE sections = VALUES(sections), author_id = VALUES(author_id), auto = VALUES(auto)',
      $est['id'], $svc['key'], $me['id'], json_out($sections), json_out(handoverAuto($est, $svc['key'])), now());
    if ($publish) {
      $h = get('SELECT * FROM handovers WHERE est_id = ? AND service_key = ?', $est['id'], $svc['key']);
      run('UPDATE handovers SET published_at = ? WHERE id = ?', now(), $h['id']);
      run('DELETE FROM handover_reads WHERE handover_id = ?', $h['id']);
      notify(array_values(array_filter(allStaff($est['id']), fn($f) => $f !== $me['id'])),
        ['title' => 'Passation du service ' . mb_strtolower($svc['name']) . ' publiée', 'body' => "Par {$me['name']}", 'url' => '/#/passation']);
    }
  };
  $app->put('/api/handover/draft', function (Req $req, Res $res) use ($saveHandover) { $saveHandover($req, false); $res->json(['ok' => true]); });
  $app->post('/api/handover/publish', function (Req $req, Res $res) use ($saveHandover) { $saveHandover($req, true); $res->json(['ok' => true]); });
  $app->get('/api/handover/latest', function (Req $req, Res $res) { $me = need($req); needShift($req, $me); $res->json(latestHandover($req->est, $me)); });
  $app->post('/api/handover/:id/read', function (Req $req, Res $res) {
    $me = need($req);
    $h = get('SELECT id FROM handovers WHERE id = ? AND est_id = ?', idnum($req->params['id']), $req->est['id']);
    if (!$h) fail(404, 'Passation introuvable');
    run('INSERT IGNORE INTO handover_reads (handover_id, member_id, at) VALUES (?,?,?)', $h['id'], $me['id'], now());
    $res->json(['ok' => true]);
  });

  $app->get('/api/history', function (Req $req, Res $res) {
    need($req, MANAGERS); $est = $req->est; $n = nameMap($est['id']);
    $d = num($req->query['days'] ?? null);
    $days = min((is_nan((float) $d) || !$d) ? 7 : $d, 90);
    $since = now() - $days * DAY;
    $type = truthy($req->query['type'] ?? null) ? $req->query['type'] : 'all';
    $want = fn($h) => $type === 'all' || $type === $h;
    $svcName = fn($k) => mb_strtolower(serviceWindow($est, $k)['name']);
    $out = [];
    if ($want('incidents'))
      foreach (all('SELECT * FROM incidents WHERE est_id = ? AND created_at > ?', $est['id'], $since) as $h)
        $out[] = ['type' => 'incident', 'at' => $h['created_at'], 'ok' => $h['status'] === 'résolu', 'title' => $h['title'],
          'sub' => $h['status'] === 'résolu' ? 'Incident résolu par ' . (($n[$h['resolved_by']] ?? '') ?: '?') . " · « {$h['resolution']} »"
            : "Incident ouvert · {$h['category']}" . ($h['urgent'] ? ' · urgent' : '')];
    if ($want('handovers'))
      foreach (all('SELECT * FROM handovers WHERE est_id = ? AND published_at > ?', $est['id'], $since) as $h)
        $out[] = ['type' => 'handover', 'at' => $h['published_at'], 'title' => 'Passation du ' . $svcName($h['service_key']),
          'sub' => js_str($n[$h['author_id']] ?? null) . ' · lue par ' . get('SELECT COUNT(*) n FROM handover_reads WHERE handover_id = ?', $h['id'])['n']];
    if ($want('tasks'))
      foreach (all('SELECT c.service_key, COUNT(*) n, SUM(x.done = x.total) complete, MAX(x.last) last FROM checklists c
        JOIN (SELECT checklist_id, COUNT(*) total, SUM(done_at IS NOT NULL) done, MAX(COALESCE(done_at, created_at)) last FROM tasks GROUP BY checklist_id) x ON x.checklist_id = c.id
        WHERE c.est_id = ? AND x.last > ? GROUP BY c.service_key', $est['id'], $since) as $h) {
        $b = get('SELECT COUNT(*) n FROM tasks WHERE est_id = ? AND service_key = ? AND due_at < COALESCE(done_at, ?)', $est['id'], $h['service_key'], now())['n'];
        $out[] = ['type' => 'tasks', 'at' => $h['last'], 'title' => 'Checklists ' . $svcName($h['service_key']), 'ok' => $h['complete'] === $h['n'],
          'sub' => "{$h['complete']} sur {$h['n']} terminées" . ($b ? " · $b tâche" . ($b > 1 ? 's' : '') . ' en retard' : '')];
      }
    if ($want('readings')) {
      foreach (all('SELECT service_key, COUNT(*) n, SUM(out_of_range) bad, MAX(at) last FROM readings WHERE est_id = ? AND at > ? GROUP BY service_key', $est['id'], $since) as $h)
        $out[] = ['type' => 'readings', 'at' => $h['last'], 'ok' => !$h['bad'], 'title' => 'Relevés températures',
          'sub' => "{$h['n']} relevé" . ($h['n'] > 1 ? 's' : '') . ' · ' . ($h['bad'] ? "{$h['bad']} hors limites" : 'tout dans les limites')];
      foreach (all('SELECT r.*, e.name FROM readings r JOIN equipment e ON e.id = r.equipment_id WHERE r.est_id = ? AND r.at > ? AND r.out_of_range = 1', $est['id'], $since) as $h)
        $out[] = ['type' => 'readings', 'at' => $h['at'], 'ok' => false, 'title' => "{$h['name']} à " . str_replace('.', ',', js_str($h['value'])) . ' °C', 'sub' => 'Relevé hors limites · incident créé'];
      foreach (all('SELECT * FROM receptions WHERE est_id = ? AND at > ?', $est['id'], $since) as $h)
        $out[] = ['type' => 'reception', 'at' => $h['at'], 'ok' => !!$h['conform'], 'title' => "Réception {$h['supplier']}",
          'sub' => ($h['conform'] ? 'Conforme' : 'Refusée') . ' · ' . str_replace('.', ',', js_str($h['temp'])) . ' °C · ' . (($n[$h['member_id']] ?? '') ?: '')];
    }
    usort($out, fn($a, $b) => $b['at'] <=> $a['at']);
    $res->json($out);
  });
}
