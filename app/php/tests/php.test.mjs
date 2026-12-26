// Tests propres à la version PHP, en mode production (DEV désactivé) :
// connexion par SMS sans Twilio, cookie sécurisé, X-Demo-As ignoré, fichiers chiffrés, paiement Whop, comptes gratuits, sauvegarde.
//   node php/tests/php.test.mjs
import { spawn, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const data = fs.mkdtempSync(path.join(os.tmpdir(), "rushly-php-"));
const DB = "rushly_test", PORT = 8192, WH = "ws_test";
const FREE = execFileSync("php", ["-r", "echo password_hash('motdepasse-test', PASSWORD_BCRYPT);"]).toString();
fs.writeFileSync(path.join(data, "config.php"), `<?php return ['DB_HOST' => '127.0.0.1', 'DB_NAME' => '${DB}', 'DB_USER' => 'rushly', 'DB_PASS' => 'rushly', 'WHOP_WEBHOOK_SECRET' => '${WH}', 'WHOP_API_KEY' => 'cle', 'WHOP_COMPANY_ID' => 'biz_1', 'WHOP_PROMO_MULTI' => 'MULTI20', 'WHOP_API' => 'http://127.0.0.1:${PORT + 1}', 'WHOP_PLANS' => ['CH_ESSENTIEL_MOIS' => 'plan_a', 'FR_SERVICE_AN' => 'plan_b'], 'GOOGLE_CLIENT_ID' => 'client.test', 'GOOGLE_CLIENT_SECRET' => 'secret-g', 'GOOGLE_TOKEN_URL' => 'http://127.0.0.1:${PORT + 2}/token', 'ADMIN_EMAILS' => ['Patron@gmail.com'], 'FREE_ACCOUNTS' => ['Gratuit@Exemple.ch' => '${FREE}'], 'APP_URL' => 'https://app.rushly.test'];`);
execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", "-e", `DROP DATABASE IF EXISTS ${DB}; CREATE DATABASE ${DB} CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;`]);
const env = { ...process.env, RUSHLY_DATA: data, RUSHLY_MAIL_FROM: "log" };
const srv = spawn("php", ["-S", `127.0.0.1:${PORT}`, "php/dev-router.php"], { cwd: app, env, stdio: "ignore" });
process.on("exit", () => srv.kill());
await new Promise((r) => setTimeout(r, 800));

let cookie = "";
async function api(method, url, body, headers = {}) {
  const r = await fetch(`http://127.0.0.1:${PORT}${url}`, {
    method, redirect: "manual", headers: { "X-Rush": "1", Cookie: cookie, ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
    body: typeof body === "string" ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
  const all = r.headers.getSetCookie();
  const set = all[all.length - 1]; // le navigateur garde le dernier (effacement puis nouvelle session)
  if (set) cookie = set.split(";")[0];
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: r.status, json, setCookie: set, headers: r.headers, raw: text };
}
const ok = (name) => console.log("✓", name);

// 1. Connexion : le code n'est jamais dans la réponse, il est dans le journal privé
let r = await api("POST", "/api/auth/send", { phone: "06 12 34 56 78" });
assert.equal(r.status, 200); assert.deepEqual(r.json, { ok: true });
const log = fs.readFileSync(path.join(data, "logs/sms.log"), "utf8");
const code = /(\d{6})\s*$/.exec(log)[1];
ok("code SMS absent de la réponse, présent dans logs/sms.log");
r = await api("POST", "/api/auth/send", { email: "Test@Exemple.CH" });
assert.equal(r.status, 200); assert.deepEqual(r.json, { ok: true });
assert.match(fs.readFileSync(path.join(data, "logs/mail.log"), "utf8"), /→ test@exemple\.ch : .*\d{6}\s*$/);
r = await api("POST", "/api/auth/send", { email: "a@b.ch\r\nBcc: x@y.ch" });
assert.equal(r.status, 400); ok("code par e-mail absent de la réponse, adresse piégée refusée");
r = await api("POST", "/api/auth/send", { phone: "0612345678" });
assert.equal(r.status, 429); ok("30 s entre deux codes");
r = await api("POST", "/api/auth/verify", { phone: "0612345678", code: "000000" });
assert.equal(r.status, 400); assert.equal(r.json.error, "Code incorrect");
r = await api("POST", "/api/auth/verify", { phone: "0612345678", code, name: "Paul" });
assert.equal(r.status, 200); assert.match(r.setCookie, /HttpOnly/i); assert.match(r.setCookie, /Secure/i); assert.match(r.setCookie, /SameSite=Lax/i);
ok("cookie de session HttpOnly + Secure + SameSite=Lax");
r = await api("POST", "/api/setup", { estName: "Chez Paul", address: "1 rue du Port" }); assert.equal(r.status, 400); // pays obligatoire
r = await api("POST", "/api/setup", { estName: "Chez Paul", address: "1 rue du Port", work_country: "BE" });
assert.equal(r.status, 200);
r = await api("GET", "/api/me");
assert.equal(r.json.member.role, "owner"); assert.equal(r.json.est.name, "Chez Paul");
assert.equal(r.json.est.settings.contract_hours, 38); assert.equal(r.json.est.plan, null); assert.equal(r.json.est.sub_status, "unpaid");
r = await api("GET", "/api/home"); assert.equal(r.status, 402);
ok("création de l'établissement, fermé tant qu'il n'est pas payé");

// Connexion Google (faux serveur de jetons) et adresses recueillies
{
  const before = cookie;
  const wipe = () => execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", DB, "-e", "DELETE FROM throttle"]);
  wipe();
  let claims = {}, asked;
  const google = http.createServer((q, a) => { let b = ""; q.on("data", (d) => (b += d)).on("end", () => {
    asked = new URLSearchParams(b);
    a.setHeader("Content-Type", "application/json");
    a.end(JSON.stringify({ id_token: "x." + Buffer.from(JSON.stringify(claims)).toString("base64url") + ".y" }));
  }); }).listen(PORT + 2, "127.0.0.1");
  const base = { iss: "https://accounts.google.com", aud: "client.test", exp: Math.floor(Date.now() / 1000) + 3600, email_verified: true };
  const login = async (c, { next = "/inscription/gerant?offre=pro", state, nonce } = {}) => {
    cookie = "";
    const a = await api("GET", "/api/auth/google?next=" + encodeURIComponent(next));
    assert.equal(a.status, 302);
    const u = new URL(a.headers.get("location"));
    assert.equal(u.origin + u.pathname, "https://accounts.google.com/o/oauth2/v2/auth"); assert.equal(u.searchParams.get("redirect_uri"), "https://app.rushly.test/api/auth/google/callback");
    claims = { ...base, nonce: nonce || u.searchParams.get("nonce"), ...c };
    return api("GET", `/api/auth/google/callback?code=abc&state=${state || u.searchParams.get("state")}`);
  };
  const me = async () => (await api("GET", "/api/me")).json;
  let g = await login({ sub: "1", email: "Patron@gmail.com", name: "Paul Patron" });
  assert.equal(g.status, 302); assert.equal(g.headers.get("location"), "/#/inscription/gerant?offre=pro");
  assert.match(g.setCookie, /HttpOnly/i); assert.equal(asked.get("client_secret"), "secret-g");
  let m = await me(); assert.equal(m.user.phone, "patron@gmail.com"); assert.equal(m.user.name, "Paul Patron"); assert.equal(m.admin, true); assert.equal(m.google, true);
  const admin = cookie, id = m.user.id;
  await login({ sub: "1", email: "patron@gmail.com" }); assert.equal((await me()).user.id, id);
  for (const [c, o] of [[{ aud: "autre" }], [{ iss: "https://pirate.test" }], [{ exp: 1 }], [{ email_verified: false }], [{}, { state: "faux" }], [{}, { nonce: "faux" }]]) {
    g = await login({ sub: "9", email: "x@gmail.com", ...c }, o);
    assert.equal(g.headers.get("location"), "/#/connexion?google=erreur"); assert.equal((await me()).user, null);
  }
  for (const next of ["//pirate.test", "https://pirate.test", "/x\r\ny"]) assert.equal((await login({ sub: "1", email: "patron@gmail.com" }, { next })).headers.get("location"), "/#/");
  g = await login({ sub: "2", email: "gratuit@exemple.ch" }); // compte existant, adresse que Google ne garantit pas
  assert.equal(g.headers.get("location"), "/#/connexion?google=code"); assert.equal((await me()).user, null);
  ok("Google : compte créé puis retrouvé, jetons et redirections piégés refusés");

  cookie = "";
  await api("POST", "/api/auth/send", { email: "Curieux@Exemple.ch", source: "inscription" });
  assert.equal((await api("GET", "/api/contacts")).status, 403); assert.equal((await api("GET", "/api/contacts/export.csv")).status, 403);
  cookie = admin;
  let l = (await api("GET", "/api/contacts")).json;
  const c = l.find((x) => x.email === "curieux@exemple.ch");
  assert.equal(c.source, "inscription"); assert.equal(c.verified_at, null); assert.ok(l.find((x) => x.email === "patron@gmail.com").verified_at);
  assert.match((await api("GET", "/api/contacts/export.csv")).raw, /"curieux@exemple\.ch".*;non/);
  assert.equal((await api("POST", "/api/contacts/delete", { email: c.email })).status, 200);
  assert.ok(!(await api("GET", "/api/contacts")).json.some((x) => x.email === c.email));
  ok("e-mails recueillis avant la fin de l'inscription, visibles par l'administrateur seulement");
  google.close(); wipe(); cookie = before;
}

// Paiement Whop : page de paiement, puis webhook signé
const est = (await api("GET", "/api/me")).json.est.id;
const asked = [];
const whop = http.createServer((q, a) => { let b = ""; q.on("data", (d) => (b += d)).on("end", () => { asked.push({ url: q.url, auth: q.headers.authorization, ...JSON.parse(b) }); a.setHeader("Content-Type", "application/json"); a.end('{"purchase_url":"https://whop.com/checkout/plan_a?session=ch_1"}'); }); }).listen(PORT + 1, "127.0.0.1");
r = await api("POST", "/api/billing/checkout", { plan: "essentiel", period: "month", country: "CH" });
assert.deepEqual(r.json, { url: "https://whop.com/checkout/plan_a?session=ch_1" });
assert.equal(asked[0].url, "/checkout_configurations"); assert.equal(asked[0].auth, "Bearer cle"); assert.equal(asked[0].variant_id, "plan_a");
assert.deepEqual(asked[0].metadata, { est_id: String(est), plan: "essentiel", period: "month" });
r = await api("POST", "/api/billing/checkout", { plan: "pro", period: "month", country: "CH" }); assert.equal(r.status, 503);
const hook = (type, id, meta, key = WH, ts = Math.floor(Date.now() / 1000)) => {
  const evt = JSON.stringify({ api_version: "v1", type, data: { id, status: "active", manage_url: "https://whop.com/gerer/" + id, metadata: meta } });
  const sig = crypto.createHmac("sha256", key).update(`msg_1.${ts}.${evt}`).digest("base64");
  return api("POST", "/api/whop/webhook", evt, { "webhook-id": "msg_1", "webhook-timestamp": String(ts), "webhook-signature": `v1,AAAA v1,${sig}`, "X-Rush": "", "Content-Type": "application/json" });
};
const estMe = async () => (await api("GET", "/api/me")).json.est;
r = await hook("membership.activated", "mem_1", { est_id: String(est), plan: "pro" }, "ws_faux"); assert.equal(r.status, 400); assert.equal(r.raw, "bad signature");
r = await hook("membership.activated", "mem_1", { est_id: String(est), plan: "pro" }, WH, Math.floor(Date.now() / 1000) - 900); assert.equal(r.status, 400);
assert.equal((await estMe()).sub_status, "unpaid");
r = await hook("membership.activated", "mem_1", { est_id: String(est), plan: "pro" }); assert.equal(r.status, 200); assert.deepEqual(r.json, { received: true });
assert.equal((await estMe()).plan, "pro");
r = await api("POST", "/api/billing/portal"); assert.equal(r.json.url, "https://whop.com/gerer/mem_1");
r = await api("POST", "/api/billing/checkout", { plan: "essentiel" }); assert.equal(r.status, 400);
await hook("membership.deactivated", "mem_autre", {}); assert.equal((await estMe()).sub_status, "active");
await hook("membership.deactivated", "mem_1", {}); assert.equal((await estMe()).sub_status, "canceled"); assert.equal((await estMe()).plan, null);
await hook("membership.activated", "mem_2", { est_id: String(est), plan: "pro" }); assert.equal((await estMe()).plan, "pro");
ok("Whop : page de paiement, webhook signé, activation, résiliation, fausse signature refusée");
// 2e établissement du même gérant : code promo
await api("POST", "/api/setup", { estName: "Chez Paul 2", country: "FR", address: "2 rue du Port", work_country: "FR" });
r = await api("POST", "/api/billing/checkout", { plan: "pro", period: "year", country: "CH" });
assert.equal(r.json.url, "https://whop.com/checkout/plan_a?session=ch_1&promoCode=MULTI20"); assert.equal(asked.at(-1).variant_id, "plan_b");
await api("POST", "/api/switch", { est_id: est }); whop.close();
ok("-20 % à partir du 2e établissement, tarif du pays de l'établissement même si la demande en indique un autre");

// 2. Sans X-Rush, les écritures sont refusées ; X-Demo-As est ignoré hors développement
r = await api("POST", "/api/profile", { name: "x" }, { "X-Rush": "" });
assert.equal(r.status, 403);
const saved = cookie; cookie = "";
r = await api("GET", "/api/me", undefined, { "X-Demo-As": "+33612345678" });
assert.equal(r.json.user, null); cookie = saved;
ok("X-Rush exigé, X-Demo-As ignoré en production");

// 3. Fichiers : photo chiffrée sur le disque, relue à l'identique
const png = fs.readFileSync(path.join(app, "public/icon-192.png"));
r = await api("POST", "/api/incidents", { category: "Cuisine", title: "Fuite sous l'évier", photo: "data:image/png;base64," + png.toString("base64") });
assert.equal(r.status, 200);
const inc = (await api("GET", `/api/incidents/${r.json.id}`)).json;
assert.ok(inc.photo_file);
const enc = fs.readFileSync(path.join(data, "files", `${inc.photo_file}.enc`));
assert.ok(!enc.includes(png.subarray(0, 64)), "le fichier est chiffré");
const f = await fetch(`http://127.0.0.1:${PORT}/api/files/${inc.photo_file}`, { headers: { Cookie: cookie } });
assert.equal(f.headers.get("content-type"), "image/png");
assert.ok(Buffer.from(await f.arrayBuffer()).equals(png));
const f2 = await fetch(`http://127.0.0.1:${PORT}/api/files/${inc.photo_file}`);
assert.equal(f2.status, 403);
ok("photo chiffrée (AES-256-GCM), relue à l'identique, refusée sans session");

// 4. Offre Essentiel : 15 salariés, pas d'extras, pointage compris
await hook("membership.activated", "mem_2", { est_id: String(est), plan: "essentiel" });
assert.equal((await estMe()).plan, "essentiel");
r = await api("GET", "/api/punches/pending"); assert.equal(r.status, 200);
r = await api("GET", "/api/overtime"); assert.equal(r.status, 200);
r = await api("POST", "/api/team/invite", { role: "extra" }); assert.equal(r.status, 402);
{
  const inv = (await api("POST", "/api/team/invite", { role: "employee", post: "Salle" })).json.link.split("/").pop();
  const sql = (x) => execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", DB, "-e", x], { stdio: "pipe" });
  for (let i = 0; i < 15; i++) sql(`INSERT INTO users (phone, name, created_at) VALUES ('+4170000000${i}', 'E${i}', 1); INSERT INTO members (est_id, user_id, role, post, created_at) VALUES (${est}, LAST_INSERT_ID(), 'employee', 'Salle', 1)`);
  r = await api("POST", "/api/team/invite", { role: "employee" }); assert.equal(r.status, 402); assert.match(r.json.error, /15 salariés/);
  // compte gratuit : créé depuis config.php, mot de passe, e-mail de confirmation, établissement ouvert sans payer
  const owner = cookie; cookie = "";
  r = await api("POST", "/api/auth/password", { email: "gratuit@exemple.ch", password: "mauvais" }); assert.equal(r.status, 400);
  r = await api("POST", "/api/auth/password", { email: "Gratuit@exemple.ch", password: "motdepasse-test" }); assert.equal(r.status, 200); assert.equal(r.json.needsSetup, true);
  assert.match(fs.readFileSync(path.join(data, "logs/mail.log"), "utf8"), /→ gratuit@exemple\.ch : .*compte Rushly est bien créé/);
  r = await api("POST", "/api/join", { invite: inv }); assert.equal(r.status, 402);
  r = await api("POST", "/api/setup", { name: "Zoé", estName: "Offert", address: "3 rue du Port", work_country: "CH" }); assert.equal(r.status, 200);
  assert.equal((await estMe()).plan, "pro"); assert.equal((await estMe()).sub_status, "free");
  r = await api("GET", "/api/extras"); assert.equal(r.status, 200);
  r = await api("POST", "/api/me/password", { password: "nouveau-mot-de-passe" }); assert.equal(r.status, 200);
  cookie = "";
  r = await api("POST", "/api/auth/password", { email: "gratuit@exemple.ch", password: "motdepasse-test" }); assert.equal(r.status, 400);
  r = await api("POST", "/api/auth/password", { email: "gratuit@exemple.ch", password: "nouveau-mot-de-passe" }); assert.equal(r.status, 200);
  cookie = owner;
  sql(`UPDATE members SET active = 0 WHERE est_id = ${est} AND role = 'employee'; DELETE FROM throttle`);
}
ok("offre Essentiel : 15 salariés, sans extras, pointage compris");
ok("compte gratuit : mot de passe, e-mail de confirmation, établissement ouvert, mot de passe modifiable");

// 5. QR code d'invitation, pages imprimables, CSV
r = await api("POST", "/api/team/invite", { role: "employee", post: "Salle" });
assert.match(r.json.link, /^https:\/\/app\.rushly\.test\/#\/rejoindre\//); assert.match(r.json.qr, /^<svg/);
r = await api("GET", "/print/haccp");
assert.equal(r.status, 402); // offre Essentiel : HACCP réservé à Service
ok("invitation avec QR code SVG, droits de l'offre respectés");

// 6. Limite de tentatives par adresse IP (20 par heure)
let last;
for (let i = 0; i < 21; i++) last = await api("POST", "/api/auth/send", { phone: `06000011${String(i).padStart(2, "0")}` });
assert.equal(last.status, 429); assert.match(last.json.error, /Trop de tentatives/);
ok("limite de 20 demandes de code par heure et par adresse IP (en base)");

// 6 bis. Pages légales, acceptation des conditions, effacement après la fin de l'abonnement
{
  const cfg = path.join(data, "config.php"), base = fs.readFileSync(cfg, "utf8");
  const sql = (x) => execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", DB, "-N", "-e", x], { stdio: "pipe" }).toString().trim();
  const page = async (p) => { const f = await fetch(`http://127.0.0.1:${PORT}${p}`); return { status: f.status, type: f.headers.get("content-type"), text: await f.text() }; };
  // Sans LEGAL : conditions non publiées, rien d'exigé, page de confidentialité ouverte
  assert.equal((await page("/conditions")).status, 404); assert.equal((await page("/confidentialite.html")).status, 200);
  assert.equal((await api("GET", "/api/me")).json.legal, null);
  fs.writeFileSync(cfg, base.replace("return [", "return ['LEGAL' => ['COMPANY' => 'Rushly en formation', 'PERSON' => 'Zoé <Test>', 'ADDRESS' => '1 rue X, Ville', 'PHONE' => '+41 00', 'NUMBER' => 'en cours', 'VAT' => 'en cours', 'DATE' => '2027-01-05'],"));
  await new Promise((r) => setTimeout(r, 2500)); // opcache relit config.php au bout de 2 secondes
  for (const p of ["/mentions-legales", "/conditions", "/confidentialite", "/sous-traitance"]) {
    const g = await page(p);
    assert.equal(g.status, 200, p); assert.match(g.type, /text\/html/); assert.ok(!/\{\{|\[à |\[nom/.test(g.text), `${p} : tout est rempli`); assert.match(g.text, /Zoé &lt;Test&gt;/); assert.match(g.text, /noindex/);
  }
  const cgv = (await page("/conditions")).text;
  assert.match(cgv, /5 janvier 2027/); assert.match(cgv, /12 mois après la fin/); assert.match(cgv, /Une fois immatriculée/); assert.ok(!/\d (CHF|€) *<|49 CHF|39 €/.test(cgv), "jamais les deux prix");
  ok("pages légales : identité prise dans config.php, non publiées sans elle");

  sql("DELETE FROM throttle");
  const before = cookie; cookie = "";
  await api("POST", "/api/auth/send", { email: "fin@exemple.ch" });
  const c = /(\d{6})\s*$/.exec(fs.readFileSync(path.join(data, "logs/mail.log"), "utf8"))[1];
  await api("POST", "/api/auth/verify", { email: "fin@exemple.ch", code: c, name: "Fin" });
  const form = { estName: "Fini", address: "4 rue du Port", work_country: "FR" };
  r = await api("POST", "/api/setup", form); assert.equal(r.status, 400); assert.match(r.json.error, /conditions/);
  r = await api("POST", "/api/setup", { ...form, terms: true }); assert.equal(r.status, 200);
  const e = await estMe(), id = e.id; assert.ok(e.terms_at);
  const version = sql(`SELECT terms_version FROM establishments WHERE id = ${id}`);
  assert.match(version, /^2027-01-05-[0-9a-f]{16}$/); assert.match(fs.readFileSync(path.join(data, "conditions", version + ".html"), "utf8"), /Droit applicable/);
  // Établissement créé avant les conditions : acceptation demandée au paiement
  sql(`UPDATE establishments SET terms_at = NULL WHERE id = ${id}`);
  r = await api("POST", "/api/billing/checkout", { plan: "essentiel" }); assert.equal(r.status, 400); assert.match(r.json.error, /conditions/);
  await api("POST", "/api/billing/checkout", { plan: "essentiel", terms: true }); assert.ok((await estMe()).terms_at);
  ok("conditions : case exigée par le serveur, date et texte exact gardés");

  await hook("membership.activated", "mem_fin", { est_id: String(id), plan: "pro" });
  r = await api("POST", "/api/incidents", { category: "Cuisine", title: "Photo", photo: "data:image/png;base64," + png.toString("base64") }); assert.equal(r.status, 200);
  const file = sql(`SELECT id FROM files WHERE est_id = ${id}`), enc = path.join(data, "files", `${file}.enc`); assert.ok(fs.existsSync(enc));
  // Une ligne dans chaque table de l'établissement ; une personne qui travaille aussi ailleurs, une autre non
  sql(`INSERT INTO users (phone, name, created_at) VALUES ('ici@exemple.ch', 'Ici', 1), ('ailleurs@exemple.ch', 'Ailleurs', 1);
    INSERT INTO members (est_id, user_id, role, created_at) SELECT ${id}, id, 'employee', 1 FROM users WHERE phone IN ('ici@exemple.ch', 'ailleurs@exemple.ch');
    INSERT INTO members (est_id, user_id, role, created_at, active) SELECT ${est}, id, 'employee', 1, 0 FROM users WHERE phone = 'ailleurs@exemple.ch';`);
  const tables = sql(`SELECT TABLE_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = '${DB}' AND COLUMN_NAME = 'est_id'`).split("\n");
  assert.ok(tables.length >= 20);
  for (const t of tables) if (!["members", "files", "sessions", "invites", "generated", "awards"].includes(t)) sql(`INSERT INTO \`${t}\` (est_id) VALUES (${id})`);
  sql(`INSERT INTO invites (token, est_id) VALUES ('t_fin', ${id}); INSERT IGNORE INTO \`generated\` VALUES (${id}, 'x'); INSERT INTO awards (est_id, month) VALUES (${id}, '2026-01')`);
  sql(`INSERT INTO punch_corrections (punch_id) SELECT id FROM punches WHERE est_id = ${id}; INSERT INTO notifications (member_id) SELECT id FROM members WHERE est_id = ${id}`);
  const count = (t, w) => Number(sql(`SELECT COUNT(*) FROM \`${t}\` WHERE ${w}`));
  const others = () => tables.map((t) => count(t, `est_id <> ${id}`));
  const mails = () => fs.readFileSync(path.join(data, "logs/mail.log"), "utf8").split("\n").filter((l) => /fin@exemple\.ch : .*effacées définitivement/.test(l)).length;
  const D = 86400e3, T0 = Date.now();
  const purge = (t) => execFileSync("php", ["-r", `require 'php/src/app.php'; run("DELETE FROM kv WHERE k = 'est_purge_at'"); purgeEstablishments(${Math.round(t)});`], { cwd: app, env });
  purge(T0 + 3000 * D); assert.equal(count("establishments", `id = ${id}`), 1); assert.equal(mails(), 0); // abonnement actif : jamais
  await hook("membership.deactivated", "mem_fin", {});
  let me = await estMe(); assert.ok(me.delete_at > T0 + 360 * D && me.delete_at < T0 + 366 * D);
  purge(T0 + 300 * D); assert.equal(mails(), 0);
  purge(T0 + 335 * D); assert.equal(mails(), 1); purge(T0 + 350 * D); assert.equal(mails(), 1); assert.equal(count("establishments", `id = ${id}`), 1);
  // Reprise de l'abonnement : le compte à rebours s'arrête
  await hook("membership.activated", "mem_fin", { est_id: String(id), plan: "pro" }); purge(T0 + 3000 * D); assert.equal(count("establishments", `id = ${id}`), 1); assert.equal((await estMe()).delete_at, null);
  await hook("membership.deactivated", "mem_fin", {});
  // Jamais prévenu : l'e-mail part d'abord, l'effacement attend 30 jours de plus
  purge(T0 + 800 * D); assert.equal(count("establishments", `id = ${id}`), 1); assert.equal(mails(), 2);
  purge(T0 + 829 * D); assert.equal(count("establishments", `id = ${id}`), 1);
  const kept = others(), users = count("users", "1");
  purge(T0 + 831 * D);
  assert.equal(count("establishments", `id = ${id}`), 0); for (const t of tables) assert.equal(count(t, `est_id = ${id}`), 0, `${t} vidée`);
  assert.deepEqual(others(), kept, "les autres établissements sont intacts"); assert.equal(count("punch_corrections", "punch_id NOT IN (SELECT id FROM punches)"), 0); assert.equal(count("notifications", "member_id NOT IN (SELECT id FROM members)"), 0);
  assert.equal(users - count("users", "1"), 2); assert.equal(count("users", "phone = 'ailleurs@exemple.ch'"), 1); assert.equal(count("users", "phone = 'ici@exemple.ch'"), 0); assert.equal(count("contacts", "email = 'fin@exemple.ch'"), 0);
  assert.ok(!fs.existsSync(enc), "photo effacée du disque");
  ok("fin d'abonnement : avertissement, 30 jours de délai, reprise possible, effacement complet sans toucher aux autres");
  fs.writeFileSync(cfg, base); cookie = before;
}

// 7. Sauvegarde et tâche planifiée
const out = execFileSync("php", ["php/cron/cron.php", "--backup"], { cwd: app, env }).toString();
assert.match(out, /Sauvegarde/);
const files = fs.readdirSync(path.join(data, "sauvegardes"));
assert.ok(files.some((x) => x.endsWith(".sql.gz")) && files.some((x) => x.endsWith(".tar.gz")));
ok("cron.php : tâches de fond + sauvegarde (base .sql.gz et fichiers .tar.gz)");
const r2 = await fetch(`http://127.0.0.1:${PORT}/healthz`);
assert.deepEqual(await r2.json(), { ok: true });
const spa = await (await fetch(`http://127.0.0.1:${PORT}/equipe`)).text();
assert.match(spa, /<!doctype html>/i);
ok("/healthz et page de l'application");
console.log("\nTous les tests PHP passent.");
srv.kill();
