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
