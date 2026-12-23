// Tests HTTP : la même suite de requêtes est jouée sur l'API Node (référence) et sur l'API PHP,
// à partir des mêmes données (démo « Le Comptoir »). Les réponses doivent être identiques.
//
//   node php/tests/compare.mjs          (depuis app/, MariaDB ou MySQL lancé, client mysql installé)
//
// Différences voulues, ignorées ici : devCode (jamais renvoyé par PHP), qr (même lien, dessin différent).
import { DatabaseSync } from "node:sqlite";
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rushly-cmp-"));
const TZ = "Europe/Paris";
const DB = process.env.DB_NAME || "rushly_test";
const NODE_PORT = 3191, PHP_PORT = 8191;
const APP_URL = "https://app.rushly.test";

const nodeData = path.join(tmp, "node"), phpData = path.join(tmp, "php");
fs.mkdirSync(nodeData); fs.mkdirSync(phpData);
fs.writeFileSync(path.join(phpData, "config.php"), `<?php return ${JSON.stringify({ DB_HOST: "127.0.0.1", DB_NAME: DB, DB_USER: "rushly", DB_PASS: "rushly", DEV: true, TIMEZONE: TZ, APP_URL })
  .replace(/^\{/, "[").replace(/\}$/, "]").replace(/":/g, '" =>')};`);

const env = { ...process.env, TZ, DATA_DIR: nodeData, APP_URL, NODE_ENV: "development" };
execFileSync("node", ["server/seed-cli.js"], { cwd: app, env, stdio: "inherit" });
fs.mkdirSync(path.join(phpData, "files"), { recursive: true });
fs.copyFileSync(path.join(nodeData, "secret.json"), path.join(phpData, "secret.json"));
for (const f of fs.readdirSync(path.join(nodeData, "files"))) fs.copyFileSync(path.join(nodeData, "files", f), path.join(phpData, "files", f));

// Base MySQL neuve, schéma créé par PHP, puis copie des données de la démo
execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", "-e", `DROP DATABASE IF EXISTS ${DB}; CREATE DATABASE ${DB} CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;`]);
const phpEnv = { ...process.env, RUSHLY_DATA: phpData, TZ };
execFileSync("php", ["-r", "require 'php/src/app.php'; db();"], { cwd: app, env: phpEnv });
// Le minuteur Node ne tourne qu'au bout d'une minute : on décale de même la première tâche de fond PHP
execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", DB, "-e", `REPLACE INTO kv (k, v) VALUES ('tick_at', '${Date.now() + 10 * 60e3}')`]);
const pin = execFileSync("php", ["-r", "echo password_hash('1234', PASSWORD_BCRYPT);"]).toString();
execFileSync("node", ["php/tests/import-sqlite.mjs", path.join(nodeData, "rush.db"), DB], { cwd: app, env: { ...process.env, PIN_BCRYPT: pin }, stdio: "inherit" });

const procs = [
  spawn("node", ["server/index.js"], { cwd: app, env: { ...env, PORT: String(NODE_PORT) }, stdio: ["ignore", "ignore", "inherit"] }),
  spawn("php", ["-S", `127.0.0.1:${PHP_PORT}`, "php/dev-router.php"], { cwd: app, env: phpEnv, stdio: ["ignore", "ignore", "ignore"] }),
];
const stop = () => procs.forEach((p) => p.kill());
process.on("exit", stop);
await new Promise((r) => setTimeout(r, 1500));
const t0 = Date.now() - 1500;

/* ------------------------------------------------------------------ Comparaison */
const IGNORE = new Set(["devCode", "qr", "now", "actor"]); // actor : jeton tiré au hasard
// Node omet les clés « undefined » du JSON, PHP les écrit à null : pour l'application c'est pareil.
const same = (a, b) => (a === undefined && b === null) || (a === null && b === undefined);
const near = (a, b) => typeof a === "number" && typeof b === "number" && a > 1e12 && Math.abs(a - b) < 5 * 60e3;
function diff(a, b, p = "") {
  if (near(a, b) || same(a, b)) return [];
  // Durées calculées à partir de l'heure de la requête : quelques millisecondes d'écart entre les deux serveurs
  if (/duration|_ms$/.test(p) && typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 5000) return [];
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b) || (a === null) !== (b === null)) return [`${p}: ${JSON.stringify(a)?.slice(0, 120)} ≠ ${JSON.stringify(b)?.slice(0, 120)}`];
  // Tâches sans heure (due_at NULL) : à égalité dans « ORDER BY due_at », SQLite et MySQL les rendent dans un ordre
  // différent. Seul cas toléré : mêmes tâches, ordre libre parmi celles qui n'ont pas d'heure.
  if (/^\.(done|todo|late)$/.test(p) && Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
    const key = (x) => [x.due_at ?? -1, x.id];
    const sort = (l) => [...l].sort((x, y) => key(x)[0] - key(y)[0] || key(x)[1] - key(y)[1]);
    if (a.map((x) => x.due_at ?? null).join() !== b.map((x) => x.due_at ?? null).join()) return [`${p}: ordre des heures différent`];
    return diff(sort(a), sort(b), p + "[]");
  }
  if (a && typeof a === "object") {
    if (Array.isArray(a) && a.length !== b.length) return [`${p}: longueur ${a.length} ≠ ${b.length}`];
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    return [...keys].filter((k) => !IGNORE.has(k)).flatMap((k) => diff(a[k], b[k], `${p}.${k}`));
  }
  return a === b ? [] : [`${p}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`];
}
const who = { sarah: "+33600000001", karim: "+33600000002", tom: "+33600000003", ines: "+33600000004", lea: "+33600000005", julien: "+33600000006", nadia: "+33600000007", claire: "+33600000008", none: "none", tablet: "tablet" };
async function call(port, as, method, url, body, extra = {}) {
  const r = await fetch(`http://127.0.0.1:${port}${url}`, {
    method, headers: { "X-Demo-As": who[as], "X-Rush": "1", ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...extra },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = text.replace(/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/g, "<date>"); }
  return { status: r.status, json, type: (r.headers.get("content-type") || "").split(";")[0] };
}
let ok = 0, ko = 0;
const failures = [];
async function check(as, method, url, body, extra) {
  const [a, b] = [await call(NODE_PORT, as, method, url, body, extra), await call(PHP_PORT, as, method, url, body, extra)];
  const d = [...(a.status !== b.status ? [`statut ${a.status} ≠ ${b.status}`] : []), ...(a.type !== b.type ? [`type ${a.type} ≠ ${b.type}`] : []), ...diff(a.json, b.json)];
  if (d.length) { ko++; failures.push(`✗ ${as} ${method} ${url}\n    ` + d.slice(0, 6).join("\n    ")); }
  else ok++;
  return b.json;
}
const GET = (as, url) => check(as, "GET", url);
const POST = (as, url, body = {}) => check(as, "POST", url, body);

/* ------------------------------------------------------------------ Scénario */
// Lecture
for (const as of ["sarah", "karim", "tom", "ines", "lea", "julien", "claire", "none", "tablet"]) await GET(as, "/api/me");
for (const as of ["sarah", "karim", "tom", "lea", "julien", "claire"]) {
  for (const u of ["/api/home", "/api/tasks", "/api/tasks?scope=all", "/api/tasks?scope=done", "/api/infos", "/api/incidents", "/api/handover/latest", "/api/notifications",
    "/api/punch/me", "/api/points", "/api/points?month=2026-11", "/api/leaves", "/api/leaves?scope=team", "/api/punches/days", "/api/punches/days?scope=team", "/api/punches/mine",
    "/api/hygiene", "/api/team", "/api/settings", "/api/templates", "/api/history", "/api/history?days=30&type=incidents", "/api/handover/draft",
    "/api/punches/pending", "/api/punches", "/api/punches?from=2026-01-01&to=2026-12-31", "/api/overtime", "/api/overtime?from=2026-12-01&to=2026-12-31",
    "/api/extras", "/api/messages", "/api/extra/home", "/api/extra/missions", "/api/me/documents", "/api/messages/pool", "/api/nimporte"])
    await GET(as, u);
}
for (const id of [1, 2, 3, 4, 99]) { await GET("karim", `/api/checklists/${id}`); await GET("karim", `/api/incidents/${id}`); await GET("sarah", `/api/dispo/${id}`); }
for (const id of [6, 7, 3]) { await GET("sarah", `/api/extras/${id}`); await GET("claire", `/api/extras/${id}`); await GET("julien", `/api/messages/${id}`); }
await GET("tablet", "/api/tablet/board");
await GET("none", "/api/invite/inconnu");
await GET("karim", "/api/punches/export.csv?from=2026-01-01&to=2026-12-31");
await GET("karim", "/print/hours?from=2026-01-01&to=2026-12-31");
await GET("claire", "/print/haccp");
// Planning et exports
{
  const iso = (n) => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const next = iso(7), far = iso(28);
  for (const as of ["sarah", "karim", "tom", "julien", "claire", "none"]) for (const u of ["/api/planning", `/api/planning?week=${next}`, `/api/planning?week=${iso(-7)}`, "/api/planning?week=2026-02-31",
    `/api/planning/export.csv?from=${iso(-14)}&to=${next}`, `/print/planning?from=${iso(-14)}&to=${next}`, "/api/leaves/export.csv?from=2026-06-01&to=2027-05-31"]) await GET(as, u);
  await GET("karim", "/api/planning/export.csv?from=2026-06-01&to=2028-01-01");
  await GET("karim", "/print/planning?from=2027-06-02&to=2027-06-01");
  const S = "/api/planning/shifts", base = { member_id: 3, dates: [far, iso(29)], start: "18:00", end: "01:30", post: "Bar", note: "=1+1" };
  for (const b of [{}, { ...base, member_id: 6 }, { ...base, start: "25:00" }, { ...base, end: "18:00" }, { ...base, dates: [] }, { ...base, dates: ["2026-02-31"] }, { ...base, dates: [iso(900)] }, base, base,
    { ...base, dates: [iso(30)], start: "01:00", end: "05:00" }, { ...base, dates: [iso(30)], start: "01:30", end: "05:00" }]) await POST("karim", S, b);
  await POST("tom", S, base);
  await POST("karim", "/api/planning/publish", { week: far });
  await POST("karim", "/api/planning/publish", { week: far });
  await POST("tom", "/api/planning/publish", { week: far });
  await GET("tom", `/api/planning?week=${far}`);
  await GET("karim", `/api/planning/export.csv?from=${far}&to=${iso(35)}`);
  const id = (await GET("karim", `/api/planning?week=${far}`)).shifts.find((s) => s.member_id === 3 && s.date === far)?.id;
  await POST("karim", `${S}/${id}`, { ...base, date: far, start: "17:00" });
  await POST("karim", `${S}/${id}`, { ...base, date: iso(29) });
  await POST("karim", `${S}/${id}`, { ...base, member_id: 4, date: far });
  await POST("tom", `${S}/${id}/delete`);
  await POST("karim", `${S}/${id}/delete`);
  await POST("karim", `${S}/${id}/delete`);
  await POST("karim", "/api/planning/copy", { week: iso(35) });
  await POST("karim", "/api/planning/copy", { week: iso(35) });
  await POST("karim", "/api/planning/copy", { week: iso(90) });
  await GET("karim", `/api/planning?week=${iso(35)}`);
  for (const as of ["tom", "ines"]) { await GET(as, "/api/notifications"); await GET(as, "/api/home"); }
}
await GET("sarah", "/api/extras/6/zip");

// Écriture (mêmes actions, dans le même ordre, sur les deux serveurs)
await check("tom", "POST", "/api/infos", { kind: "plat", text: "x" }, { "X-Rush": "0" });
await POST("karim", "/api/infos", { kind: "vip", text: "Table 4 : anniversaire" });
await POST("karim", "/api/infos", { kind: "nope", text: "x" });
await POST("tom", "/api/infos/read", { ids: [1, 2, 3] });
await POST("karim", "/api/tasks", { title: "Vider le lave-vaisselle", post: "Bar", priority: "haute" });
await POST("karim", "/api/tasks", { title: "" });
await POST("karim", "/api/tasks", { title: "Appeler le fournisseur", assignee_id: 3 });
await GET("tom", "/api/tasks");
const tasks = (await GET("tom", "/api/tasks?scope=all")).todo || [];
for (const t of tasks.slice(0, 2)) await POST("tom", `/api/tasks/${t.id}/toggle`);
await POST("lea", "/api/tasks/1/toggle");
await POST("lea", "/api/tasks/1/toggle");
await POST("karim", "/api/tasks/2/toggle");
await POST("julien", "/api/tasks/2/toggle");
await POST("tom", "/api/incidents", { category: "Bar", title: "Pompe à bière en panne", urgent: true });
await POST("tom", "/api/incidents", { category: "Inconnue", title: "x" });
await POST("tom", "/api/incidents/1/note", { text: "Technicien appelé" });
await GET("karim", "/api/incidents/1");
await POST("karim", "/api/incidents/1/resolve", { resolution: "Réparé" });
await POST("julien", "/api/incidents/2/resolve", { resolution: "x" });
await check("karim", "PUT", "/api/handover/draft", { sections: { Clients: "RAS", Stock: "Plus de citrons" } });
await GET("karim", "/api/handover/draft");
await POST("karim", "/api/handover/publish", { sections: { Clients: "RAS" } });
await POST("karim", "/api/templates", { title: "Bar ouverture", zone: "Bar", days: "1111111", services: "all", before_time: "11:15", items: [{ label: "Glace", min_sec: 30 }, { label: "Citrons", photo: true }] });
await POST("karim", "/api/templates", { title: "x", days: "11", items: [{ label: "a" }] });
await check("karim", "PUT", "/api/templates/1", { title: "Ouverture", zone: "Salle", days: "1111100", services: "midi", items: [{ label: "Lumières" }] });
await check("karim", "DELETE", "/api/templates/2");
await GET("karim", "/api/templates");
await POST("karim", "/api/equipment", { name: "Cave à vin", min: 10, max: 14 });
await POST("karim", "/api/equipment", { name: "x", min: 5, max: 1 });
await POST("tom", "/api/readings", { equipment_id: 1, value: 3.5 });
await POST("tom", "/api/readings", { equipment_id: 2, value: -12.25 });
await POST("tom", "/api/readings", { equipment_id: 1, value: "abc" });
await POST("tom", "/api/receptions", { supplier: "Poissonnier", temp: "2,5", lot: "L42", conform: true });
await POST("tom", "/api/receptions", { supplier: "Primeur", temp: 4, conform: "oui" });
await GET("karim", "/api/hygiene");
await POST("lea", "/api/punch", { action: "in" });
await POST("lea", "/api/punch", { action: "in" });
await POST("lea", "/api/punch", { action: "break" });
await POST("lea", "/api/punch", { action: "break" });
await POST("lea", "/api/punch", { action: "out" });
await POST("lea", "/api/punch", { action: "dance" });
await POST("tablet", "/api/punch", { action: "in", member_id: 3, pin: "0000" });
await POST("tablet", "/api/punch", { action: "in", member_id: 4, pin: "1234" });
await POST("tablet", "/api/tablet/actor", { member_id: 2, pin: "1234" }).then(() => {});
await GET("karim", "/api/punches/pending");
const pend = await GET("karim", "/api/punches/pending");
if (pend[0]) {
  await POST("karim", `/api/punches/${pend[0].id}/correct`, { reason: "Oubli de pause", break_min: 30 });
  await POST("karim", `/api/punches/${pend[0].id}/correct`, { reason: "", break_min: 30 });
}
await POST("karim", "/api/punches/validate-all");
await GET("karim", "/api/punches?from=2026-01-01&to=2027-12-31");
await POST("sarah", "/api/dispo", { date: "2027-01-15", start: "18:00", end: "23:30", post: "Salle", count: 2, mode: "favorites", note: "Soirée privée" });
await POST("sarah", "/api/dispo", { date: "2020-01-15", start: "18:00", end: "23:30", post: "Salle" });
await GET("julien", "/api/extra/home");
await GET("nadia", "/api/extra/home");
const reqs = (await GET("julien", "/api/extra/home")).requests || [];
for (const r of reqs.slice(0, 2)) await POST("julien", `/api/dispo/${r.id}/answer`, { answer: "yes" });
await POST("nadia", `/api/dispo/${reqs[0]?.id || 1}/answer`, { answer: "no" });
await POST("julien", `/api/dispo/${reqs[0]?.id || 1}/withdraw`);
await GET("sarah", "/api/extras");
await POST("sarah", "/api/extras/6/remind");
await POST("karim", "/api/messages/pool", { text: "Qui est dispo samedi ?" });
await POST("julien", "/api/messages/6", { text: "Moi !" });
await POST("julien", "/api/messages/7", { text: "Moi !" });
await POST("julien", "/api/messages/pool", { text: "x" });
await GET("karim", "/api/messages");
await POST("tom", "/api/leaves", { start: "2027-02-01", end: "2027-02-06", type: "conges", note: "Vacances" });
await POST("tom", "/api/leaves", { start: "2027-02-03", type: "recup" });
await POST("tom", "/api/leaves", { start: "2027-03-03", type: "recup", half: "am" });
await POST("tom", "/api/leaves", { start: "2027-02-06", end: "2027-02-01" });
const myLeaves = (await GET("tom", "/api/leaves")).items || [];
await POST("karim", `/api/leaves/${myLeaves[0]?.id}/decide`, { approve: true, note: "OK" });
await POST("karim", `/api/leaves/${myLeaves[1]?.id}/decide`, { approve: false });
await POST("karim", `/api/leaves/${myLeaves[0]?.id}/decide`, { approve: true });
await POST("lea", `/api/leaves/${myLeaves[0]?.id}/cancel`);
await POST("tom", `/api/leaves/${myLeaves[0]?.id}/cancel`);
await GET("karim", "/api/leaves?scope=team");
await check("sarah", "PATCH", "/api/team/3", { weekly_hours: 39, favorite: true, post: "Bar,Salle" });
await check("karim", "PATCH", "/api/team/3", { role: "manager" });
await check("sarah", "PATCH", "/api/team/1", { role: "employee" });
await check("sarah", "PATCH", "/api/team/99", { name: "x" });
await GET("sarah", "/api/team");
await check("sarah", "PUT", "/api/settings", { name: "Le Comptoir", address: "12 rue de la Paix, Lyon", radius_m: "200", settings: { task_min_sec: 15, favorites_delay_min: 10 } });
await check("sarah", "PUT", "/api/settings", { settings: { services: [] } });
await GET("sarah", "/api/settings");
await POST("sarah", "/api/notifications/read");
await GET("karim", "/api/notifications");
await GET("tom", "/api/notifications");
await POST("julien", "/api/me/documents/sejour", { na: false });
await GET("julien", "/api/me/documents");
await POST("julien", "/api/me/documents", { type: "rib", dataUrl: "data:text/plain;base64,aGVsbG8=" });
await POST("sarah", "/api/billing/checkout", { plan: "pro" });
await POST("none", "/api/whop/webhook", {}, { "webhook-id": "a", "webhook-timestamp": "1", "webhook-signature": "v1,abc" });
await POST("sarah", "/api/billing/portal");
await POST("tom", "/api/billing/checkout", { plan: "pro" });
await POST("none", "/api/me/password", { password: "x" });
await POST("nina", "/api/me/password", { password: "court" });
await POST("none", "/api/auth/password", { email: "inconnu@exemple.ch", password: "mauvais-code" });
await POST("none", "/api/auth/verify", { phone: "0600000001", code: "000000" });
await POST("none", "/api/auth/send", { phone: "123" });
await POST("none", "/api/setup", { estName: "x" });
await POST("none", "/api/auth/send", { email: "pas une adresse" });
await POST("none", "/api/auth/send", { email: " Lea@Exemple.CH " });
await POST("none", "/api/auth/verify", { email: "lea@exemple.ch", code: "abc" });
await POST("karim", "/api/team/invite", { role: "employee", email: "x@y" });
await POST("none", "/api/join", { invite: "x" });
await POST("tablet", "/api/join", { invite: "x" });
await POST("tom", "/api/join", { invite: "inconnu" });
// Extra en service : mission de Nadia en cours, puis terminée depuis 90 min, puis rallongée
const paris = (t) => new Date(t).toLocaleString("sv-SE", { timeZone: TZ }).slice(0, 16).split(" ");
const setMission = (from, to) => {
  const [[date, start], [, end]] = [paris(from), paris(to)];
  const sql = `UPDATE dispo_requests SET date = '${date}', start = '${start}', \`end\` = '${end}' WHERE id = ${mission}`;
  const db = new DatabaseSync(path.join(nodeData, "rush.db")); db.exec("PRAGMA busy_timeout = 3000"); db.exec(sql); db.close();
  execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", DB, "-e", sql]);
};
const inService = ["/api/me", "/api/home", "/api/tasks", "/api/tasks?scope=all", "/api/incidents", "/api/handover/latest", "/api/hygiene", "/api/checklists/1", "/api/extra/home"];
const shift = (await GET("nadia", "/api/me")).shift, mission = shift?.request_id;
const expect = (got, want, what) => { if (got === want) ok++; else { ko++; failures.push(`✗ ${what} : ${got} au lieu de ${want}`); } };
expect(shift?.state, "active", "Nadia en mission");
for (const u of inService) await GET("nadia", u);
await POST("nadia", "/api/extra/extend"); // pas encore terminé : refusé
await POST("nadia", "/api/incidents/2/resolve", { resolution: "Réglé" });
const min = 60e3, T = Date.now();
setMission(T - 300 * min, T - 90 * min);
expect((await GET("nadia", "/api/me")).shift?.state, "ended", "écran fermé 1 h après la fin");
for (const u of inService) await GET("nadia", u);
await POST("nadia", "/api/tasks/2/toggle");
await POST("nadia", "/api/extra/extend");
expect((await GET("nadia", "/api/me")).shift?.state, "active", "service rallongé");
for (const u of inService) await GET("nadia", u);
await POST("nadia", "/api/extra/extend");
await POST("nadia", "/api/extra/extend");
await POST("tom", "/api/extra/extend");
await POST("julien", "/api/extra/extend");
await GET("karim", "/api/notifications");
for (const as of ["sarah", "karim", "tom", "julien"]) for (const u of ["/api/home", "/api/points", "/api/tasks?scope=all", "/api/history?days=90"]) await GET(as, u);

// Tâches de fond : le minuteur Node tourne 60 s après le démarrage ; côté PHP, une requête la déclenche après sa réponse.
await new Promise((r) => setTimeout(r, Math.max(0, 66e3 - (Date.now() - t0))));
execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", DB, "-e", "REPLACE INTO kv (k, v) VALUES ('tick_at', '0')"]);
await call(PHP_PORT, "none", "GET", "/api/me");
await new Promise((r) => setTimeout(r, 1500));
for (const as of ["sarah", "karim", "tom", "lea", "julien", "nadia", "claire"]) { await GET(as, "/api/notifications"); await GET(as, "/api/me"); }
await GET("julien", "/api/me/documents");

console.log(`\n${ok} réponses identiques, ${ko} différentes`);
if (failures.length) console.log("\n" + failures.join("\n"));
stop();
process.exit(ko ? 1 : 0);
