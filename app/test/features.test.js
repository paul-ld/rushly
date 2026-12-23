// npm test : règles des nouvelles fonctions sur une base de démo temporaire.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "rushly-test-"));
const R = await import("../server/rushly.js");
const F = await import("../server/features.js");
F.installFeatures();
(await import("../server/seed.js")).seedDemo();

const est = R.get("SELECT * FROM establishments LIMIT 1");
const member = (name) => R.get("SELECT m.*, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE u.name LIKE ?", name + "%");

test("niveaux", () => {
  assert.equal(F.levelOf(0).name, "Commis");
  assert.equal(F.levelOf(150).n, 4);
  assert.equal(F.levelOf(99999).next, null);
});

test("jours de congés : lundi → samedi, demi-journée", () => {
  assert.equal(F.leaveDays({ start_date: "2026-12-14", end_date: "2026-12-20" }), 6);
  assert.equal(F.leaveDays({ start_date: "2026-12-15", end_date: "2026-12-15", half: "am" }), 0.5);
});

test("classement : 1 tâche = 1 point, rangs triés", () => {
  const list = F.ranking(est.id, R.localDate().slice(0, 7));
  assert.ok(list.length >= 3);
  for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].points >= list[i].points);
  const tom = member("Tom");
  assert.equal(list.find((r) => r.id === tom.id).points, F.monthPoints(est.id, tom.id));
});

test("heures sup : couleur selon les seuils", () => {
  const rows = F.overtime(est, new Date(Date.now() - 21 * 864e5).setHours(0, 0, 0, 0));
  const tom = rows.find((r) => r.name.startsWith("Tom"));
  assert.equal(tom.level, "red");
  for (const r of rows) assert.ok(["green", "amber", "red"].includes(r.level));
});

test("checklist : impossible de cocher deux points d'affilée", () => {
  const tom = member("Tom");
  const items = R.all("SELECT * FROM tasks WHERE checklist_id IS NOT NULL AND done_at IS NULL AND est_id = ? LIMIT 2", est.id);
  const req = { est };
  F.markChecklistOpen(items[0].checklist_id, tom);
  assert.throws(() => F.paceCheck(req, tom, items[0]), (e) => e.status === 429 && e.data.wait > 0);
  R.run("UPDATE checklist_opens SET at = ? WHERE member_id = ?", Date.now() - 60e3, tom.id);
  R.run("UPDATE tasks SET done_at = NULL, done_by = NULL WHERE done_by = ? AND service_key = ?", tom.id, items[0].service_key);
  F.paceCheck(req, tom, items[0]); // une minute après l'ouverture : accepté
  R.run("UPDATE tasks SET done_at = ?, done_by = ? WHERE id = ?", Date.now(), tom.id, items[0].id);
  assert.throws(() => F.paceCheck(req, tom, items[1]), (e) => e.status === 429);
  const karim = member("Karim"); // managers non concernés
  assert.doesNotThrow(() => F.paceCheck(req, karim, items[1]));
});

test("extra : écran de service de 1 h avant à 1 h après la mission, puis rallonge", () => {
  const H = 36e5, julien = member("Julien");
  R.run("DELETE FROM dispo_responses WHERE member_id = ?", julien.id);
  R.run("DELETE FROM punches WHERE member_id = ? AND status = 'open'", julien.id);
  const add = (date, start, end) => {
    const id = Number(R.run("INSERT INTO dispo_requests (est_id, date, start, end, post, count, mode, status) VALUES (?,?,?,?,'Bar',1,'all','pourvue')", est.id, date, start, end).lastInsertRowid);
    R.run("INSERT INTO dispo_responses (request_id, member_id, answer, status, at) VALUES (?,?,'yes','confirmed',1)", id, julien.id);
    return id;
  };
  const id = add("2026-06-10", "19:00", "01:00"); // finit après minuit
  const t = (h) => new Date(2026, 5, 10, 0, 0).getTime() + h * H;
  const state = (h) => R.shiftOf(est, julien, t(h))?.state ?? null;
  assert.equal(state(17.9), null);
  assert.equal(state(18), "active");
  assert.equal(state(25.9), "active");
  assert.equal(state(26), "ended"); // fin 1 h + 1 h
  assert.equal(state(28.9), "ended");
  assert.equal(state(29), null);
  R.run("UPDATE dispo_responses SET extended_until = ? WHERE request_id = ?", t(27), id);
  assert.equal(state(26.5), "active");
  assert.equal(state(27), "ended");
  R.run("UPDATE dispo_requests SET status = 'annulée' WHERE id = ?", id);
  assert.equal(state(20), null);
  assert.equal(R.shiftOf(est, member("Tom"), t(20)), null);
  // Pointé sans mission : ouvert, mais un départ oublié ne l'ouvre pas pour toujours
  R.run("INSERT INTO punches (est_id, member_id, in_at, source, status) VALUES (?,?,?,'tablette','open')", est.id, julien.id, t(12));
  assert.equal(state(14), "active");
  assert.equal(state(40), null);
});

test("planning : service de nuit, prochain service", async () => {
  const P = await import("../server/planning.js"), tom = member("Tom");
  const [a, b] = P.shiftRange({ date: "2026-12-14", start_hm: "18:00", end_hm: "01:30" });
  assert.equal(b - a, 7.5 * 36e5);
  assert.equal(P.addDays("2026-12-31", 1), "2027-01-01");
  R.run("DELETE FROM shifts WHERE member_id = ?", tom.id);
  const add = (n, published) => R.run("INSERT INTO shifts (est_id, member_id, date, start_hm, end_hm, published) VALUES (?,?,?,'10:00','15:00',?)", est.id, tom.id, P.addDays(R.localDate(), n), published);
  (add(1, 0), add(3, 1), add(2, 1));
  assert.equal(P.nextShift(est.id, tom.id).date, P.addDays(R.localDate(), 2)); // le brouillon de demain reste caché
  assert.equal(P.cell("=1+1"), "\"'=1+1\"");
});
