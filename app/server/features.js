// Rushly : rythme des checklists, points et classement, heures supplémentaires, congés.
import {
  db, all, get, run, need, MANAGERS, hooks, DEFAULT_SETTINGS, notify, managersOf, allStaff, localDate, settingsOf, HttpError, fail,
} from "./rushly.js";
import { installPlanning, routesPlanning, nextShift, cell, sendCsv, period } from "./planning.js";

const DAY = 864e5;
const HOUR = 36e5;

export const FEATURE_SETTINGS = {
  anti_rush: true, // délai minimum entre deux tâches cochées
  task_min_sec: 20, // délai par défaut, en secondes
  points_enabled: true,
  contract_hours: 35, // contrat par défaut, heures par semaine
  overtime_warn_h: 8, // orange à partir de… (heures sup du mois non récupérées)
  overtime_alert_h: 15, // rouge à partir de…
};

// À appeler une fois au démarrage, après l'import de rushly.js
export function installFeatures() {
  for (const [k, v] of Object.entries(FEATURE_SETTINGS)) if (!(k in DEFAULT_SETTINGS)) DEFAULT_SETTINGS[k] = v;
  Object.assign(hooks, { paceCheck, paceInfo, markChecklistOpen, monthPoints, homeExtras, featuresTick });
  db.exec(`
CREATE TABLE IF NOT EXISTS checklist_opens (checklist_id INTEGER, member_id INTEGER, at INTEGER, PRIMARY KEY(checklist_id, member_id));
CREATE TABLE IF NOT EXISTS leaves (
  id INTEGER PRIMARY KEY, est_id INTEGER, member_id INTEGER, type TEXT, start_date TEXT, end_date TEXT, half TEXT DEFAULT '',
  note TEXT DEFAULT '', status TEXT DEFAULT 'pending', decided_by INTEGER, decided_at INTEGER, decision_note TEXT DEFAULT '', created_at INTEGER
);
CREATE INDEX IF NOT EXISTS leaves_est ON leaves(est_id, end_date);
CREATE TABLE IF NOT EXISTS awards (est_id INTEGER, month TEXT, member_id INTEGER, points INTEGER, at INTEGER, PRIMARY KEY(est_id, month));
CREATE INDEX IF NOT EXISTS tasks_done ON tasks(est_id, done_by, done_at);
`);
  installPlanning();
  for (const sql of ["ALTER TABLE tasks ADD COLUMN min_sec INTEGER DEFAULT 0", "ALTER TABLE members ADD COLUMN weekly_hours REAL"])
    try {
      db.exec(sql);
    } catch {}
}

const S = (est) => ({ ...FEATURE_SETTINGS, ...settingsOf(est) });
const failWith = (status, message, data) => {
  const e = new HttpError(status, message);
  e.data = data;
  throw e;
};
export const fmtSec = (s) => (s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`);
const fmtH = (ms) => {
  const m = Math.round(Math.abs(ms) / 6e4);
  return `${ms < 0 ? "-" : ""}${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
};
const names = (estId) =>
  Object.fromEntries(all("SELECT m.id, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ?", estId).map((r) => [r.id, r.name]));

/* ---------------------------------------------------------------- 1. Rythme des checklists
   Chaque tâche a une durée minimale (réglée dans le modèle, sinon le délai par défaut).
   Le compteur part de la dernière tâche cochée par la même personne pendant le service,
   ou de l'ouverture de la checklist. Les managers ne sont pas concernés. */

function paceRef(estId, memberId, task) {
  const last = get("SELECT MAX(done_at) at FROM tasks WHERE est_id = ? AND service_key = ? AND done_by = ?", estId, task.service_key, memberId)?.at;
  const open = task.checklist_id ? get("SELECT at FROM checklist_opens WHERE checklist_id = ? AND member_id = ?", task.checklist_id, memberId)?.at : null;
  return Math.max(last || 0, open || 0) || null;
}

export function markChecklistOpen(checklistId, member) {
  run("INSERT OR IGNORE INTO checklist_opens (checklist_id, member_id, at) VALUES (?,?,?)", checklistId, member.id, Date.now());
}

// Infos envoyées avec une checklist : l'application affiche le compte à rebours de chaque point.
export function paceInfo(est, member, checklist) {
  const s = S(est);
  const on = !!s.anti_rush && !MANAGERS.includes(member.role);
  return { on, default_sec: Number(s.task_min_sec) || 0, ref: on ? paceRef(est.id, member.id, { ...checklist, checklist_id: checklist.id }) : null };
}

export function paceCheck(req, member, task) {
  const s = S(req.est);
  if (!s.anti_rush || MANAGERS.includes(member.role)) return;
  const min = Math.max(Number(task.min_sec) || 0, Number(s.task_min_sec) || 0);
  if (!min) return;
  const ref = paceRef(req.est.id, member.id, task);
  if (!ref) {
    if (task.checklist_id) markChecklistOpen(task.checklist_id, member);
    return task.checklist_id ? failWith(429, `Pas si vite ! Prenez le temps de faire « ${task.title} » (${fmtSec(min)} minimum).`, { wait: min }) : undefined;
  }
  const wait = Math.ceil((ref + min * 1000 - Date.now()) / 1000);
  if (wait > 0)
    failWith(429, `Pas si vite ! « ${task.title} » prend au moins ${fmtSec(min)}. Encore ${fmtSec(wait)}.`, { wait, ready_at: ref + min * 1000 });
}

/* ---------------------------------------------------------------- 2. Points et classement
   1 tâche faite = 1 point. Classement du mois, niveaux sur le total. */

export const LEVELS = [
  [0, "Commis"], [25, "Commis confirmé"], [75, "Demi-chef de partie"], [150, "Chef de partie"], [300, "Second"],
  [500, "Sous-chef"], [800, "Chef"], [1200, "Chef étoilé"], [1800, "Grand chef"], [2500, "Légende du service"],
];
export function levelOf(points) {
  let i = 0;
  while (i + 1 < LEVELS.length && points >= LEVELS[i + 1][0]) i++;
  return { n: i + 1, name: LEVELS[i][1], from: LEVELS[i][0], next: LEVELS[i + 1]?.[0] ?? null, next_name: LEVELS[i + 1]?.[1] ?? null };
}
const monthOf = (t = Date.now()) => localDate(t).slice(0, 7);
const monthRange = (month) => {
  const [y, m] = month.split("-").map(Number);
  return [new Date(y, m - 1, 1).getTime(), new Date(y, m, 1).getTime()];
};
const monthLabel = (month) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 15).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
};
const prevMonth = (month) => {
  const [y, m] = month.split("-").map(Number);
  return monthOf(new Date(y, m - 2, 15).getTime());
};

export function monthPoints(estId, memberId, month = monthOf()) {
  const [a, b] = monthRange(month);
  return get("SELECT COUNT(*) n FROM tasks WHERE est_id = ? AND done_by = ? AND done_at >= ? AND done_at < ?", estId, memberId, a, b).n;
}

export function ranking(estId, month) {
  const [a, b] = monthRange(month);
  const life = Object.fromEntries(
    all("SELECT done_by id, COUNT(*) n FROM tasks WHERE est_id = ? AND done_by IS NOT NULL GROUP BY done_by", estId).map((r) => [r.id, r.n]),
  );
  const rows = all(
    `SELECT m.id, u.name, m.post, m.role, COUNT(t.id) points FROM members m JOIN users u ON u.id = m.user_id
     LEFT JOIN tasks t ON t.done_by = m.id AND t.est_id = m.est_id AND t.done_at >= ? AND t.done_at < ?
     WHERE m.est_id = ? AND m.active = 1 AND m.role IN ('employee','extra') GROUP BY m.id ORDER BY points DESC, u.name`,
    a, b, estId,
  ).filter((r) => r.role === "employee" || r.points > 0);
  let rank = 0, prev = null;
  return rows.map((r, i) => {
    if (r.points !== prev) (rank = i + 1), (prev = r.points);
    return { id: r.id, name: r.name || "Sans nom", post: r.post, role: r.role, points: r.points, rank, lifetime: life[r.id] || 0, level: levelOf(life[r.id] || 0) };
  });
}

function awardMonths(now = Date.now()) {
  const month = prevMonth(monthOf(now));
  const [, end] = monthRange(month);
  for (const est of all("SELECT * FROM establishments WHERE created_at < ?", end)) {
    if (!S(est).points_enabled || get("SELECT 1 FROM awards WHERE est_id = ? AND month = ?", est.id, month)) continue;
    const top = ranking(est.id, month).filter((r) => r.points > 0);
    const win = top[0];
    run("INSERT OR IGNORE INTO awards (est_id, month, member_id, points, at) VALUES (?,?,?,?,?)", est.id, month, win?.id ?? null, win?.points ?? 0, now);
    if (!win) continue;
    const ex = top.filter((r) => r.points === win.points);
    notify(allStaff(est.id).concat(ex.map((r) => r.id)), {
      title: `🏆 Classement de ${monthLabel(month)}`,
      body: ex.length > 1 ? `Égalité : ${ex.map((r) => r.name).join(" et ")} avec ${win.points} points` : `${win.name} gagne avec ${win.points} points. Bravo !`,
      url: "/#/classement",
    });
  }
}

/* ---------------------------------------------------------------- 3. Heures supplémentaires
   Par semaine (lundi → dimanche) : heures au-delà du contrat. On retire les récupérations
   acceptées. Orange puis rouge selon les seuils des réglages. */

const weekStart = (t) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
};
const dayStart = (iso) => new Date(iso + "T00:00").getTime();
const punchMs = (p) => Math.max(0, (p.out_at || p.in_at) - p.in_at - (p.break_min || 0) * 6e4);
// Jours ouvrables (lundi → samedi) d'une absence
export function leaveDays(l) {
  let n = 0;
  for (let t = dayStart(l.start_date); t <= dayStart(l.end_date); t += DAY) if (new Date(t).getDay() !== 0) n++;
  return Math.max(0, n - (l.half ? 0.5 : 0));
}

export function overtime(est, from, to = Date.now()) {
  const s = S(est);
  const members = all(
    "SELECT m.id, m.role, m.post, m.weekly_hours, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ? AND m.active = 1 AND m.role IN ('owner','manager','employee')",
    est.id,
  );
  const punches = all(
    "SELECT member_id, in_at, out_at, break_min FROM punches WHERE est_id = ? AND status IN ('validated','pending') AND out_at IS NOT NULL AND in_at >= ? AND in_at < ?",
    est.id, from, to,
  );
  const recups = all(
    "SELECT * FROM leaves WHERE est_id = ? AND type = 'recup' AND status = 'approved' AND end_date >= ? AND start_date <= ?",
    est.id, localDate(from), localDate(to - 1),
  );
  const warn = Number(s.overtime_warn_h) * HOUR, alert = Number(s.overtime_alert_h) * HOUR;
  return members
    .map((m) => {
      const contract = m.weekly_hours ?? Number(s.contract_hours);
      const weeks = new Map();
      let worked = 0;
      for (const p of punches) if (p.member_id === m.id) {
        const ms = punchMs(p);
        worked += ms;
        weeks.set(weekStart(p.in_at), (weeks.get(weekStart(p.in_at)) || 0) + ms);
      }
      let extra = 0;
      for (const [ws, ms] of weeks) {
        // Semaine coupée par le début de la période : contrat au prorata des jours
        const days = Math.min(7, Math.round((ws + 7 * DAY - Math.max(ws, from)) / DAY));
        extra += Math.max(0, ms - (contract * HOUR * days) / 7);
      }
      const recup = recups.filter((l) => l.member_id === m.id).reduce((a, l) => a + (leaveDays(l) * contract * HOUR) / 5, 0);
      const balance = extra - recup;
      return {
        member_id: m.id, name: m.name, post: m.post, role: m.role, contract_h: contract, worked_ms: worked, overtime_ms: Math.round(extra),
        recup_ms: Math.round(recup), balance_ms: Math.round(balance), label: fmtH(balance),
        level: balance >= alert ? "red" : balance >= warn ? "amber" : "green",
      };
    })
    .filter((r) => r.worked_ms > 0 || r.recup_ms > 0)
    .sort((a, b) => b.balance_ms - a.balance_ms);
}
const monthStart = (t = Date.now()) => monthRange(monthOf(t))[0];

/* ---------------------------------------------------------------- 4. Congés */

export const LEAVE_TYPES = { conges: "Congés payés", recup: "Récupération", sans_solde: "Sans solde", autre: "Autre absence" };
const LEAVE_STATUS = { pending: "en attente", approved: "acceptée", refused: "refusée", cancelled: "annulée" };
const isoDay = (v) => (/^\d{4}-\d\d-\d\d$/.test(String(v)) ? String(v) : null);
const frDate = (iso) => new Date(iso + "T12:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
export const leavePeriod = (l) => (l.start_date === l.end_date ? `le ${frDate(l.start_date)}` : `du ${frDate(l.start_date)} au ${frDate(l.end_date)}`);
const leaveOut = (l, n) => ({
  ...l, name: n[l.member_id] || "", decided_name: n[l.decided_by] || "", type_label: LEAVE_TYPES[l.type] || l.type, days: leaveDays(l),
});

/* ---------------------------------------------------------------- Accueil */

export function homeExtras(req, member) {
  const est = req.est, s = S(est), out = {};
  if (s.points_enabled && member.role !== "hr") {
    const list = ranking(est.id, monthOf());
    const me = list.find((r) => r.id === member.id);
    if (me) out.points = { points: me.points, rank: me.rank, of: list.length, level: me.level, lifetime: me.lifetime };
  }
  if (MANAGERS.includes(member.role)) {
    out.leaves_pending = get("SELECT COUNT(*) n FROM leaves WHERE est_id = ? AND status = 'pending'", est.id).n;
    const ot = overtime(est, monthStart());
    out.overtime = ot.filter((r) => r.level !== "green").map((r) => ({ name: r.name, label: r.label, level: r.level }));
  }
  const today = localDate();
  out.away_today = all(
    "SELECT l.*, u.name FROM leaves l JOIN members m ON m.id = l.member_id JOIN users u ON u.id = m.user_id WHERE l.est_id = ? AND l.status = 'approved' AND l.start_date <= ? AND l.end_date >= ?",
    est.id, today, today,
  ).map((l) => ({ name: l.name, type: LEAVE_TYPES[l.type] }));
  out.next_shift = nextShift(est.id, member.id);
  return out;
}

/* ---------------------------------------------------------------- Routes */

export function routesFeatures(app) {
  routesPlanning(app);
  // Classement
  app.get("/api/points", (req, res) => {
    const me = need(req, ["owner", "manager", "employee", "extra"]);
    const month = /^\d{4}-\d\d$/.test(req.query.month || "") ? req.query.month : monthOf();
    const list = ranking(req.est.id, month);
    const mine = list.find((r) => r.id === me.id);
    const lifetime = get("SELECT COUNT(*) n FROM tasks WHERE est_id = ? AND done_by = ?", req.est.id, me.id).n;
    const n = names(req.est.id);
    res.json({
      enabled: !!S(req.est).points_enabled,
      month, label: monthLabel(month), current: month === monthOf(), prev: prevMonth(month),
      next: month < monthOf() ? monthOf(monthRange(month)[1] + DAY) : null,
      ranking: list,
      me: { points: mine?.points ?? monthPoints(req.est.id, me.id, month), rank: mine?.rank ?? null, of: list.length, lifetime, level: levelOf(lifetime), ranked: !!mine },
      winners: all("SELECT * FROM awards WHERE est_id = ? AND member_id IS NOT NULL ORDER BY month DESC LIMIT 6", req.est.id).map((w) => ({
        month: w.month, label: monthLabel(w.month), name: n[w.member_id] || "", points: w.points, me: w.member_id === me.id,
      })),
      levels: LEVELS.map(([from, name], i) => ({ n: i + 1, from, name })),
    });
  });

  // Heures supplémentaires (managers)
  app.get("/api/overtime", (req, res) => {
    need(req, MANAGERS);
    const from = isoDay(req.query.from) ? dayStart(req.query.from) : monthStart();
    const to = isoDay(req.query.to) ? dayStart(req.query.to) + DAY : Date.now();
    res.json({ from, to, rows: overtime(req.est, from, to), warn_h: S(req.est).overtime_warn_h, alert_h: S(req.est).overtime_alert_h });
  });

  // Jours avec des heures, pour marquer le calendrier
  app.get("/api/punches/days", (req, res) => {
    const me = need(req, []);
    const month = /^\d{4}-\d\d$/.test(req.query.month || "") ? req.query.month : monthOf();
    const [a, b] = monthRange(month);
    const mine = req.query.scope !== "team" || !MANAGERS.includes(me.role);
    const rows = all(
      `SELECT in_at, out_at, break_min FROM punches WHERE est_id = ? AND out_at IS NOT NULL AND in_at >= ? AND in_at < ? AND ${mine ? "member_id = ?" : "status = 'validated' AND ?"}`,
      req.est.id, a, b, mine ? me.id : 1,
    );
    const days = {};
    for (const p of rows) days[localDate(p.in_at)] = (days[localDate(p.in_at)] || 0) + punchMs(p);
    res.json({ month, days });
  });

  // Mes heures (chaque personne)
  app.get("/api/punches/mine", (req, res) => {
    const me = need(req, []);
    const from = isoDay(req.query.from) ? dayStart(req.query.from) : weekStart(Date.now());
    const to = isoDay(req.query.to) ? dayStart(req.query.to) + DAY : Date.now() + DAY;
    const rows = all(
      "SELECT id, in_at, out_at, break_min, status FROM punches WHERE est_id = ? AND member_id = ? AND in_at >= ? AND in_at < ? ORDER BY in_at DESC",
      req.est.id, me.id, from, to,
    ).map((p) => ({ ...p, duration: punchMs(p) }));
    const ot = MANAGERS.includes(me.role) || me.role === "employee" ? overtime(req.est, monthStart()).find((r) => r.member_id === me.id) : null;
    res.json({ from, to, rows, total: rows.filter((p) => p.out_at).reduce((a, p) => a + p.duration, 0), overtime_month: ot || null });
  });

  // Congés
  app.get("/api/leaves", (req, res) => {
    const me = need(req, ["owner", "manager", "employee"]);
    const n = names(req.est.id);
    const team = req.query.scope === "team" && MANAGERS.includes(me.role);
    const since = localDate(Date.now() - 90 * DAY);
    const rows = team
      ? all("SELECT * FROM leaves WHERE est_id = ? AND (status = 'pending' OR end_date >= ?) ORDER BY start_date, id", req.est.id, since)
      : all("SELECT * FROM leaves WHERE est_id = ? AND member_id = ? ORDER BY start_date DESC, id DESC LIMIT 50", req.est.id, me.id);
    const taken = all(
      "SELECT * FROM leaves WHERE est_id = ? AND member_id = ? AND status = 'approved' AND type = 'conges' AND start_date LIKE ? AND start_date <= ?",
      req.est.id, me.id, `${new Date().getFullYear()}-%`, localDate(),
    ).reduce((a, l) => a + leaveDays(l), 0);
    res.json({ items: rows.map((l) => leaveOut(l, n)), types: LEAVE_TYPES, taken_year: taken, team });
  });

  app.get("/api/leaves/export.csv", (req, res) => {
    need(req, MANAGERS);
    const [from, to] = period(req.query), n = names(req.est.id);
    const rows = all("SELECT * FROM leaves WHERE est_id = ? AND status = 'approved' AND start_date <= ? AND end_date >= ? ORDER BY start_date, id", req.est.id, to, from);
    sendCsv(res, `conges-${from}-${to}`, ["Nom", "Type", "Du", "Au", "Jours", "Demi-journée", "Message"], rows.map((l) => [
      cell(n[l.member_id]), cell(LEAVE_TYPES[l.type] || l.type), l.start_date, l.end_date, String(leaveDays(l)).replace(".", ","), { am: "Matin", pm: "Après-midi" }[l.half] || "", cell(l.note)]));
  });

  app.post("/api/leaves", (req, res) => {
    const me = need(req, ["owner", "manager", "employee"]);
    const b = req.body;
    const start = isoDay(b.start), end = isoDay(b.end || b.start);
    if (!start || !end) fail(400, "Choisissez les dates sur le calendrier");
    if (end < start) fail(400, "La date de fin est avant la date de début");
    if (start < localDate(Date.now() - 30 * DAY)) fail(400, "Date trop ancienne");
    if (dayStart(end) - dayStart(start) > 62 * DAY) fail(400, "Deux mois au plus par demande");
    const type = LEAVE_TYPES[b.type] ? b.type : "conges";
    const half = start === end && ["am", "pm"].includes(b.half) ? b.half : "";
    if (get("SELECT 1 FROM leaves WHERE est_id = ? AND member_id = ? AND status IN ('pending','approved') AND start_date <= ? AND end_date >= ?", req.est.id, me.id, end, start))
      fail(400, "Vous avez déjà une demande sur ces dates");
    const l = { start_date: start, end_date: end, half };
    const id = Number(
      run(
        "INSERT INTO leaves (est_id, member_id, type, start_date, end_date, half, note, created_at) VALUES (?,?,?,?,?,?,?,?)",
        req.est.id, me.id, type, start, end, half, String(b.note || "").trim().slice(0, 300), Date.now(),
      ).lastInsertRowid,
    );
    notify(managersOf(req.est.id).filter((x) => x !== me.id), {
      title: "Demande de congés",
      body: `${me.name || "Un membre"} : ${LEAVE_TYPES[type].toLowerCase()} ${leavePeriod(l)} (${leaveDays(l)} j)`,
      url: "/#/conges",
    });
    res.json({ id });
  });

  app.post("/api/leaves/:id/decide", (req, res) => {
    const me = need(req, MANAGERS);
    const l = get("SELECT * FROM leaves WHERE id = ? AND est_id = ?", Number(req.params.id), req.est.id);
    if (!l) fail(404, "Demande introuvable");
    if (l.status !== "pending") fail(400, "Cette demande a déjà une réponse");
    if (l.member_id === me.id && me.role !== "owner") fail(403, "Un autre manager doit répondre à votre demande");
    const ok = !!req.body.approve;
    const note = String(req.body.note || "").trim().slice(0, 300);
    run("UPDATE leaves SET status = ?, decided_by = ?, decided_at = ?, decision_note = ? WHERE id = ?", ok ? "approved" : "refused", me.id, Date.now(), note, l.id);
    notify([l.member_id], {
      title: ok ? "Congés acceptés ✅" : "Congés refusés",
      body: `${LEAVE_TYPES[l.type]} ${leavePeriod(l)}${note ? ` · ${note}` : ""}`,
      url: "/#/conges",
    });
    res.json({ ok: true });
  });

  app.post("/api/leaves/:id/cancel", (req, res) => {
    const me = need(req, ["owner", "manager", "employee"]);
    const l = get("SELECT * FROM leaves WHERE id = ? AND est_id = ?", Number(req.params.id), req.est.id);
    if (!l) fail(404, "Demande introuvable");
    const mgr = MANAGERS.includes(me.role);
    if (l.member_id !== me.id && !mgr) fail(403, "Ce n'est pas votre demande");
    if (!["pending", "approved"].includes(l.status)) fail(400, `Demande déjà ${LEAVE_STATUS[l.status]}`);
    if (l.status === "approved" && l.start_date <= localDate() && !mgr) fail(400, "Ces congés ont commencé : voyez avec votre manager");
    run("UPDATE leaves SET status = 'cancelled', decided_by = ?, decided_at = ? WHERE id = ?", me.id, Date.now(), l.id);
    const n = names(req.est.id);
    if (l.member_id === me.id && l.status === "approved")
      notify(managersOf(req.est.id).filter((x) => x !== me.id), { title: "Congés annulés", body: `${n[l.member_id]} : ${leavePeriod(l)}`, url: "/#/conges" });
    if (l.member_id !== me.id) notify([l.member_id], { title: "Congés annulés", body: `${LEAVE_TYPES[l.type]} ${leavePeriod(l)} · par ${n[me.id]}`, url: "/#/conges" });
    res.json({ ok: true });
  });
}

export function featuresTick(now = Date.now()) {
  awardMonths(now);
}
