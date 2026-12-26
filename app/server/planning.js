// Rushly : planning de l'équipe. Un service planifié est un brouillon jusqu'à la publication de la semaine.
// Version PHP identique : php/src/routes/planning.php
import { db, all, get, run, need, MANAGERS, notify, localDate, settingsOf, fail, at, printPage, esc } from "./rushly.js";

const DAY = 864e5;
export const SCHEMA_PLANNING = `
CREATE TABLE IF NOT EXISTS shifts (
  id INTEGER PRIMARY KEY, est_id INTEGER, member_id INTEGER, date TEXT, start_hm TEXT, end_hm TEXT, post TEXT DEFAULT '',
  note TEXT DEFAULT '', published INTEGER DEFAULT 0, created_by INTEGER, created_at INTEGER
);
CREATE INDEX IF NOT EXISTS shifts_est ON shifts(est_id, date);
CREATE INDEX IF NOT EXISTS shifts_member ON shifts(member_id, date);
`;
export const installPlanning = () => db.exec(SCHEMA_PLANNING);

const realDay = (v) => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && addDays(v, 0) === v;
const hm = (v) => (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null);
export function addDays(iso, n) {
  const d = new Date(iso + "T12:00");
  if (isNaN(d)) return null;
  d.setDate(d.getDate() + n);
  return localDate(d.getTime());
}
const mondayOf = (iso) => addDays(iso, -((new Date(iso + "T12:00").getDay() + 6) % 7));
const weekOf = (v) => mondayOf(realDay(v) ? v : localDate());
const frDay = (iso) => new Date(iso + "T12:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
const frHour = (s) => s.replace(":", "h");
// Un service qui finit avant de commencer se termine le lendemain
export function shiftRange(s) {
  const a = at(s.date, s.start_hm);
  return [a, at(s.end_hm <= s.start_hm ? addDays(s.date, 1) : s.date, s.end_hm)];
}
const shiftMs = (s) => { const [a, b] = shiftRange(s); return b - a; };
const fmtH = (ms) => { const m = Math.round(ms / 6e4); return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`; };
const label = (s) => `${frDay(s.date)}, ${frHour(s.start_hm)} à ${frHour(s.end_hm)}${s.post ? ` · ${s.post}` : ""}`;
const out = (s) => ({ id: s.id, member_id: s.member_id, date: s.date, start: s.start_hm, end: s.end_hm, post: s.post, note: s.note, published: !!s.published, ms: shiftMs(s) });
const staff = (estId) => all(
  "SELECT m.id, m.post, m.role, m.weekly_hours, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ? AND m.active = 1 AND m.role IN ('owner','manager','employee') ORDER BY u.name, m.id", estId);

/** Raison qui empêche de planifier ce service, ou null */
function conflict(estId, person, s, exceptId = 0) {
  const [a, b] = shiftRange(s);
  for (const o of all("SELECT * FROM shifts WHERE est_id = ? AND member_id = ? AND id != ? AND date >= ? AND date <= ? ORDER BY date, start_hm", estId, person.id, exceptId, addDays(s.date, -1), addDays(s.date, 1))) {
    const [c, d] = shiftRange(o);
    if (a < d && c < b) return `${person.name} travaille déjà le ${label(o)}`;
  }
  if (get("SELECT 1 FROM leaves WHERE est_id = ? AND member_id = ? AND status = 'approved' AND half = '' AND start_date <= ? AND end_date >= ?", estId, person.id, s.date, s.date))
    return `${person.name} est en congé le ${frDay(s.date)}`;
  return null;
}

/** Prochain service publié d'une personne (accueil) */
export function nextShift(estId, memberId, now = Date.now()) {
  for (const s of all("SELECT * FROM shifts WHERE est_id = ? AND member_id = ? AND published = 1 AND date >= ? ORDER BY date, start_hm LIMIT 5", estId, memberId, localDate(now - DAY)))
    if (shiftRange(s)[1] > now) return out(s);
  return null;
}

/** Cellule CSV. Une saisie qui commence par = + - @ est neutralisée : Excel la lirait comme une formule */
export const cell = (v) => { const t = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"`; };
export const sendCsv = (res, name, head, rows) => res.set("Content-Type", "text/csv; charset=utf-8").set("Content-Disposition", `attachment; filename="${name}.csv"`)
  .send("\uFEFF" + [head.join(";"), ...rows.map((r) => r.join(";"))].join("\r\n"));
/** Période demandée (?from&to), un an au plus. Sans dates : la semaine en cours */
export function period(q) {
  const from = realDay(q.from) ? q.from : weekOf(), to = realDay(q.to) ? q.to : addDays(from, 6);
  if (to < from) fail(400, "La date de fin est avant la date de début");
  if (to > addDays(from, 366)) fail(400, "Un an au plus par export");
  return [from, to];
}

export function routesPlanning(app) {
  // Services publiés de la période, par personne
  const exportRows = (req) => {
    need(req, MANAGERS);
    const [from, to] = period(req.query), people = staff(req.est.id);
    const rows = all("SELECT * FROM shifts WHERE est_id = ? AND published = 1 AND date >= ? AND date <= ? ORDER BY date, start_hm, id", req.est.id, from, to);
    return { from, to, groups: people.map((p) => ({ p, rows: rows.filter((s) => s.member_id === p.id) })).filter((g) => g.rows.length) };
  };
  app.get("/api/planning/export.csv", (req, res) => {
    const { from, to, groups } = exportRows(req);
    sendCsv(res, `planning-${from}-${to}`, ["Nom", "Poste", "Date", "Début", "Fin", "Durée (h)", "Note"],
      groups.flatMap(({ p, rows }) => rows.map((s) => [cell(p.name), cell(s.post), s.date, s.start_hm, s.end_hm, (shiftMs(s) / 36e5).toFixed(2).replace(".", ","), cell(s.note)])));
  });
  app.get("/print/planning", (req, res) => {
    const { from, to, groups } = exportRows(req);
    res.send(printPage(`Planning ${req.est.name}`, `<h1>Planning · ${esc(req.est.name)}</h1>\n<div class="muted">Du ${frDay(from)} au ${frDay(to)}</div>\n${groups.map(({ p, rows }) =>
      `<h2>${esc(p.name)} · ${rows.length} service${rows.length > 1 ? "s" : ""} · total ${fmtH(rows.reduce((a, s) => a + shiftMs(s), 0))}</h2>\n<table><tr><th>Date</th><th>Début</th><th>Fin</th><th>Durée</th><th>Poste</th><th>Note</th></tr>\n${
        rows.map((s) => `<tr><td>${frDay(s.date)}</td><td>${s.start_hm}</td><td>${s.end_hm}</td><td>${fmtH(shiftMs(s))}</td><td>${esc(s.post)}</td><td>${esc(s.note)}</td></tr>`).join("")}</table>`).join("") || "<p>Aucun service publié sur la période.</p>"}`));
  });

  app.get("/api/planning", (req, res) => {
    const me = need(req, ["owner", "manager", "employee", "hr"]);
    const est = req.est.id, mgr = MANAGERS.includes(me.role);
    const week = weekOf(req.query.week), last = addDays(week, 6), people = staff(est), ids = people.map((p) => p.id);
    const shifts = all("SELECT * FROM shifts WHERE est_id = ? AND date >= ? AND date <= ? ORDER BY date, start_hm, id", est, week, last)
      .filter((s) => ids.includes(s.member_id) && (mgr || s.published)).map(out);
    const st = settingsOf(req.est);
    res.json({
      week, today: localDate(), days: [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(week, i)), can_edit: mgr, me: me.id,
      members: people.map((p) => ({
        id: p.id, name: p.name, post: p.post, contract_h: mgr || p.id === me.id ? p.weekly_hours || Number(st.contract_hours) || null : null,
        planned_ms: shifts.filter((s) => s.member_id === p.id).reduce((a, s) => a + s.ms, 0),
      })),
      shifts,
      leaves: all("SELECT member_id, start_date, end_date, half FROM leaves WHERE est_id = ? AND status = 'approved' AND start_date <= ? AND end_date >= ? ORDER BY start_date, id", est, last, week)
        .filter((l) => ids.includes(l.member_id)),
      extras: all(
        `SELECT q.date, q.start, q."end", q.post, u.name FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id JOIN members m ON m.id = r.member_id JOIN users u ON u.id = m.user_id
         WHERE q.est_id = ? AND r.status = 'confirmed' AND q.status != 'annulée' AND q.date >= ? AND q.date <= ? ORDER BY q.date, q.start, r.id`, est, week, last),
      services: st.services, posts: st.posts, drafts: shifts.filter((s) => !s.published).length,
    });
  });

  // Champs communs à la création et à la modification
  const read = (req) => {
    const b = req.body;
    const person = staff(req.est.id).find((p) => p.id === Number(b.member_id));
    if (!person) fail(400, "Choisissez une personne de l'équipe");
    const start = hm(b.start), end = hm(b.end);
    if (!start || !end) fail(400, "Indiquez l'heure de début et de fin");
    if (start === end) fail(400, "Le début et la fin sont identiques");
    return { person, start, end, post: String(b.post || "").trim().slice(0, 60), note: String(b.note || "").trim().slice(0, 200) };
  };
  const checkDay = (d) => {
    if (!realDay(d)) fail(400, "Date invalide");
    if (d < addDays(localDate(), -31) || d > addDays(localDate(), 366)) fail(400, "Date trop éloignée");
  };

  app.post("/api/planning/shifts", (req, res) => {
    const me = need(req, MANAGERS), f = read(req);
    const dates = [...new Set(Array.isArray(req.body.dates) ? req.body.dates : [])].sort();
    if (!dates.length || dates.length > 14) fail(400, "Choisissez au moins un jour");
    const list = dates.map((date) => (checkDay(date), { date, start_hm: f.start, end_hm: f.end }));
    for (const s of list) { const c = conflict(req.est.id, f.person, s); if (c) fail(400, c); }
    for (const s of list)
      run("INSERT INTO shifts (est_id, member_id, date, start_hm, end_hm, post, note, published, created_by, created_at) VALUES (?,?,?,?,?,?,?,0,?,?)",
        req.est.id, f.person.id, s.date, f.start, f.end, f.post, f.note, me.id, Date.now());
    res.json({ created: list.length });
  });

  const find = (req) => {
    const s = get("SELECT * FROM shifts WHERE id = ? AND est_id = ?", Number(req.params.id), req.est.id);
    if (!s) fail(404, "Service introuvable");
    return s;
  };
  const tell = (me, ids, title, body, date) => notify(ids.filter((x) => x !== me.id), { title, body, url: `/#/planning?semaine=${date}` });

  app.post("/api/planning/shifts/:id", (req, res) => {
    const me = need(req, MANAGERS), old = find(req), f = read(req), date = req.body.date;
    checkDay(date);
    const s = { date, start_hm: f.start, end_hm: f.end, post: f.post };
    const c = conflict(req.est.id, f.person, s, old.id);
    if (c) fail(400, c);
    run("UPDATE shifts SET member_id = ?, date = ?, start_hm = ?, end_hm = ?, post = ?, note = ? WHERE id = ?", f.person.id, date, f.start, f.end, f.post, f.note, old.id);
    // Déjà publié : la personne est prévenue tout de suite
    if (old.published && old.member_id !== f.person.id) {
      if (old.date >= localDate()) tell(me, [old.member_id], "Service annulé", label(old), old.date);
      if (date >= localDate()) tell(me, [f.person.id], "Nouveau service", label(s), date);
    } else if (old.published && date >= localDate() && [old.date !== date, old.start_hm !== f.start, old.end_hm !== f.end, old.post !== f.post].includes(true))
      tell(me, [f.person.id], "Service modifié", label(s), date);
    res.json({ ok: true });
  });

  app.post("/api/planning/shifts/:id/delete", (req, res) => {
    const me = need(req, MANAGERS), s = find(req);
    run("DELETE FROM shifts WHERE id = ?", s.id);
    if (s.published && s.date >= localDate()) tell(me, [s.member_id], "Service annulé", label(s), s.date);
    res.json({ ok: true });
  });

  // Recopie la semaine précédente en brouillon, sans les services impossibles (congés, doublons, jours passés)
  app.post("/api/planning/copy", (req, res) => {
    const me = need(req, MANAGERS), week = weekOf(req.body.week), people = staff(req.est.id);
    const rows = all("SELECT * FROM shifts WHERE est_id = ? AND date >= ? AND date <= ? ORDER BY date, start_hm, id", req.est.id, addDays(week, -7), addDays(week, -1));
    if (!rows.length) fail(400, "La semaine précédente est vide");
    let copied = 0;
    for (const o of rows) {
      const person = people.find((p) => p.id === o.member_id), s = { ...o, date: addDays(o.date, 7) };
      if (!person || s.date < localDate() || conflict(req.est.id, person, s)) continue;
      run("INSERT INTO shifts (est_id, member_id, date, start_hm, end_hm, post, note, published, created_by, created_at) VALUES (?,?,?,?,?,?,?,0,?,?)",
        req.est.id, o.member_id, s.date, o.start_hm, o.end_hm, o.post, o.note, me.id, Date.now());
      copied++;
    }
    res.json({ copied, skipped: rows.length - copied });
  });

  app.post("/api/planning/publish", (req, res) => {
    const me = need(req, MANAGERS), week = weekOf(req.body.week), last = addDays(week, 6), ids = staff(req.est.id).map((p) => p.id);
    const rows = all("SELECT * FROM shifts WHERE est_id = ? AND date >= ? AND date <= ? ORDER BY member_id, id", req.est.id, week, last).filter((s) => ids.includes(s.member_id));
    const fresh = rows.filter((s) => !s.published);
    if (!fresh.length) fail(400, "Rien à publier cette semaine");
    for (const s of fresh) run("UPDATE shifts SET published = 1 WHERE id = ?", s.id);
    const who = [...new Set(fresh.map((s) => s.member_id))];
    for (const id of who) {
      const mine = rows.filter((s) => s.member_id === id);
      tell(me, [id], "Votre planning est prêt", `Semaine du ${frDay(week)} : ${mine.length} service${mine.length > 1 ? "s" : ""}, ${fmtH(mine.reduce((a, s) => a + shiftMs(s), 0))}`, week);
    }
    res.json({ published: fresh.length, people: who.length });
  });
}
