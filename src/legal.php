<?php
// Pages légales, acceptation des conditions et effacement des établissements résiliés. Propre à la version PHP (production).
// Les textes sont dans server/legal (copiés dans src/legal en ligne) ; l'identité de l'éditeur vient de config.php, jamais de GitHub.
declare(strict_types=1);

const LEGAL_PAGES = ['mentions-legales' => 'Mentions légales', 'conditions' => 'Conditions générales', 'confidentialite' => 'Politique de confidentialité', 'sous-traitance' => 'Accord de sous-traitance des données'];

function legalReady(): bool {
  $l = (array) config('LEGAL', []);
  foreach (['PERSON', 'ADDRESS', 'PHONE'] as $k) if (trim((string) ($l[$k] ?? '')) === '') return false;
  return (bool) preg_match('/^\d{4}-\d\d-\d\d$/D', (string) ($l['DATE'] ?? ''));
}
function legalSlug(string $path): ?string {
  $s = preg_replace('/\.html$/', '', trim($path, '/')); // /confidentialite.html : ancienne adresse
  return isset(LEGAL_PAGES[$s]) ? $s : null;
}
function longDate(int $sec): string {
  return ltrim(date('d', $sec), '0') . ' ' . ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][(int) date('n', $sec) - 1] . date(' Y', $sec);
}
function legalText(string $slug): string {
  foreach ([__DIR__ . "/legal/$slug.html", dirname(__DIR__, 2) . "/server/legal/$slug.html"] as $f) if (is_file($f)) break;
  $l = (array) config('LEGAL', []) + ['COMPANY' => 'Rushly', 'NUMBER' => '', 'VAT' => '', 'REGISTERED' => false];
  $ready = legalReady();
  $v = ['EDITEUR' => $ready ? "{$l['COMPANY']}, représentée par {$l['PERSON']}, {$l['ADDRESS']}" : 'Rushly', 'PERSON' => $l['PERSON'] ?? '', 'PHONE' => $l['PHONE'] ?? '',
    'NUMBER' => $l['NUMBER'], 'VAT' => $l['VAT'], 'DATE' => longDate(strtotime($ready ? $l['DATE'] : '2026-12-27')), 'MONTHS' => estRetentionMonths() ?: 12];
  $html = preg_replace_callback('/\{\{FORMATION:(.*?)\}\}/s', fn($m) => empty($l['REGISTERED']) ? $m[1] : '', (string) file_get_contents($f));
  return preg_replace_callback('/\{\{(\w+)\}\}/', fn($m) => h((string) $v[$m[1]]), $html);
}
function legalPage(Res $res, string $slug): void {
  $title = LEGAL_PAGES[$slug];
  $open = $slug === 'confidentialite' || legalReady();
  $nav = implode('', array_map(fn($s, $t) => $s === $slug ? "<b>$t</b>" : "<a href=\"/$s\">$t</a>", array_keys(LEGAL_PAGES), LEGAL_PAGES));
  $body = $open ? legalText($slug) : '<p>Cette page sera publiée prochainement. Une question ? Écrivez à <a href="mailto:contact@rushly.ch">contact@rushly.ch</a>.</p>';
  // noindex : ces pages contiennent une adresse, inutile de la faire ressortir dans les moteurs de recherche
  $res->status($open ? 200 : 404)->set('Content-Type', 'text/html; charset=utf-8')->set('Cache-Control', 'no-cache')->send(<<<HTML
<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>$title · Rushly</title><link rel="icon" href="/icon.svg" type="image/svg+xml">
<style>
:root { color-scheme: light; } * { box-sizing: border-box; } body { margin: 0; background: #f3f1ec; color: #1a1a1a; font: 17px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; overflow-wrap: break-word; }
main { max-width: 760px; margin: 0 auto; padding: 32px 20px 72px; } h1 { font-size: 34px; line-height: 1.15; margin: 28px 0 16px; } h2 { font-size: 21px; line-height: 1.3; margin: 34px 0 6px; } p, ul { margin: 0 0 12px; } ul { padding-left: 22px; } li { margin-bottom: 4px; } a { color: #a83609; }
.logo { display: inline-flex; align-items: center; gap: 10px; font-weight: 800; font-size: 20px; color: inherit; text-decoration: none; } .logo img { border-radius: 8px; }
nav { display: flex; flex-wrap: wrap; gap: 0 20px; margin-top: 40px; padding-top: 14px; border-top: 1px solid #cfcac0; font-size: 15px; } nav a, nav b { display: inline-block; padding: 9px 0; }
table { width: 100%; border-collapse: collapse; margin: 8px 0 16px; font-size: 15px; line-height: 1.45; } th, td { text-align: left; vertical-align: top; padding: 9px 12px 9px 0; border-bottom: 1px solid #cfcac0; }
@media (max-width: 640px) { thead { display: none; } tr { display: block; padding: 10px 0; border-bottom: 1px solid #cfcac0; } td { display: block; border: 0; padding: 3px 0; } td::before { content: attr(data-l); display: block; font-size: 13px; color: #6b655b; } }
@media print { nav { display: none; } body { background: #fff; } }
</style></head>
<body><main><a class="logo" href="/"><img src="/icon.svg" alt="" width="34" height="34">Rushly</a>
<h1>$title</h1>
$body
<nav aria-label="Pages légales">$nav</nav>
</main></body></html>
HTML);
}

/** Preuve de l'acceptation : qui, quand, et le texte exact, gardé une fois par version dans rushly-data/conditions */
function acceptTerms(int $est, int $user): void {
  $text = legalText('conditions') . "\n<hr>\n" . legalText('sous-traitance');
  $version = config('LEGAL')['DATE'] . '-' . substr(sha($text), 0, 16);
  $dir = data_dir() . '/conditions';
  if (!is_dir($dir)) @mkdir($dir, 0700, true);
  if (!is_file("$dir/$version.html") && @file_put_contents("$dir/$version.html", "<!doctype html><meta charset=\"utf-8\">\n$text", LOCK_EX) === false) log_line('error.log', "conditions $version : texte non archivé");
  run('UPDATE establishments SET terms_at = ?, terms_version = ?, terms_by = ? WHERE id = ?', now(), $version, $user, $est);
}

/* ------------------------------------------------------------ Fin d'abonnement : e-mail d'avertissement, puis effacement définitif */
function estRetentionMonths(): int { return max(0, (int) config('EST_RETENTION_MONTHS', 12)); }
/** Date d'effacement : 2 jours avant l'échéance promise, jamais moins de 30 jours après l'avertissement */
function deletionDate(array $est): ?int {
  if ($est['sub_status'] !== 'canceled' || !$est['ended_at'] || !($m = estRetentionMonths())) return null;
  $due = strtotime("+$m months", intdiv((int) $est['ended_at'], 1000)) * 1000 - 2 * DAY;
  return $est['purge_warned_at'] ? max($due, (int) $est['purge_warned_at'] + 30 * DAY) : $due;
}
function purgeEstablishments(int $t): void {
  if (!estRetentionMonths()) return;
  $last = (int) (get("SELECT v FROM kv WHERE k = 'est_purge_at'")['v'] ?? 0);
  if ($t - $last < 3600000) return;
  run("REPLACE INTO kv (k, v) VALUES ('est_purge_at', ?)", (string) $t);
  foreach (all("SELECT * FROM establishments WHERE sub_status = 'canceled' AND ended_at IS NOT NULL") as $e) {
    try {
      if ($e['purge_warned_at']) { if ($t >= deletionDate($e)) deleteEstablishment($e['id'], $t); }
      elseif ($t >= deletionDate($e) - 33 * DAY) warnDeletion($e, $t);
    } catch (Throwable $x) { log_line('error.log', "effacement de l'établissement {$e['id']} : " . $x->getMessage()); }
  }
}
function warnDeletion(array $e, int $t): void {
  $owners = all("SELECT m.id, u.phone FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ? AND m.role = 'owner' AND m.active = 1", $e['id']);
  $when = longDate(intdiv((int) deletionDate(['purge_warned_at' => $t] + $e), 1000));
  $url = rtrim((string) config('APP_URL', 'https://app.rushly.ch'), '/');
  $sent = 0;
  foreach ($owners as $o)
    try {
      sendTo($o['phone'], "Rushly : les données de {$e['name']} seront effacées le $when", "Bonjour,\n\nL'abonnement Rushly de « {$e['name']} » est terminé. Ses données (équipe, planning, heures, congés, hygiène, photos, documents) seront effacées définitivement à partir du $when. "
        . "Les comptes qui ne font partie d'aucun autre établissement seront effacés aussi.\n\nPour tout garder, reprenez un abonnement avant cette date : $url/#/abonnement\nPour recevoir une copie des données, écrivez à " . config('CONTACT_EMAIL', 'contact@rushly.ch') . ".\n\nL'équipe Rushly");
      $sent++;
    } catch (Throwable $x) { log_line('error.log', "avertissement avant effacement, établissement {$e['id']} : " . $x->getMessage()); }
  // Personne n'a pu être prévenu : on réessaie à la prochaine heure, rien n'est effacé
  if (!$sent) { if (!$owners) log_line('error.log', "établissement {$e['id']} résilié sans gérant : effacement à faire à la main"); return; }
  run('UPDATE establishments SET purge_warned_at = ? WHERE id = ?', $t, $e['id']);
  notify(pluck($owners, 'id'), ['title' => "Données effacées le $when", 'body' => "L'abonnement de {$e['name']} est terminé", 'url' => '/#/abonnement']);
}
function deleteEstablishment(int $id, int $t): bool {
  $files = tx(function () use ($id, $t) {
    // Relu et verrouillé : un paiement arrivé entre-temps annule l'effacement
    $e = get('SELECT * FROM establishments WHERE id = ? FOR UPDATE', $id);
    if (!$e || !$e['purge_warned_at'] || !($d = deletionDate($e)) || $t < $d) return null;
    $users = all('SELECT DISTINCT u.id, u.phone FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ?', $id);
    $files = pluck(all('SELECT id FROM files WHERE est_id = ?', $id), 'id');
    foreach (['info_reads' => ['info_id', 'infos'], 'incident_events' => ['incident_id', 'incidents'], 'handover_reads' => ['handover_id', 'handovers'], 'punch_corrections' => ['punch_id', 'punches'],
      'dispo_responses' => ['request_id', 'dispo_requests'], 'checklist_opens' => ['checklist_id', 'checklists'], 'notifications' => ['member_id', 'members'], 'push_subs' => ['member_id', 'members'], 'pin_fails' => ['member_id', 'members']] as $table => [$col, $parent])
      run("DELETE FROM `$table` WHERE `$col` IN (SELECT id FROM `$parent` WHERE est_id = ?)", $id);
    foreach (EST_TABLES as $table) run("DELETE FROM `$table` WHERE est_id = ?", $id);
    run('DELETE FROM establishments WHERE id = ?', $id);
    // Personnes sans autre établissement. Les comptes offerts et administrateurs (config.php) restent.
    foreach ($users as $u) {
      if (get('SELECT 1 FROM members WHERE user_id = ? LIMIT 1', $u['id']) || isFree($u['phone']) || isAdmin($u)) continue;
      array_push($files, ...pluck(all('SELECT id FROM files WHERE owner_user = ?', $u['id']), 'id'));
      foreach (['documents' => 'user_id', 'doc_flags' => 'user_id', 'files' => 'owner_user', 'sessions' => 'user_id', 'users' => 'id'] as $table => $col) run("DELETE FROM `$table` WHERE `$col` = ?", $u['id']);
      run('DELETE FROM contacts WHERE email = ?', $u['phone']);
      run('DELETE FROM sms_codes WHERE phone = ?', $u['phone']);
    }
    return $files;
  });
  if ($files === null) return false;
  foreach ($files as $f) @unlink(files_dir() . "/$f.enc");
  log_line('effacements.log', "établissement $id effacé, " . count($files) . ' fichier(s)');
  return true;
}
/** Toutes les tables qui portent est_id (php.test.mjs vérifie qu'aucune ne manque) ; members en dernier */
const EST_TABLES = ['invites', 'sessions', 'templates', 'generated', 'checklists', 'tasks', 'infos', 'incidents', 'handovers', 'equipment', 'readings', 'receptions',
  'punches', 'dispo_requests', 'messages', 'files', 'leaves', 'shifts', 'awards', 'members'];
