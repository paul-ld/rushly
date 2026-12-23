// Tests propres à la version PHP, en mode production (DEV désactivé) :
// connexion par SMS sans Twilio, cookie sécurisé, X-Demo-As ignoré, fichiers chiffrés, webhook Stripe, sauvegarde.
//   node php/tests/php.test.mjs
import { spawn, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const data = fs.mkdtempSync(path.join(os.tmpdir(), "rushly-php-"));
const DB = "rushly_test", PORT = 8192, WH = "whsec_test";
fs.writeFileSync(path.join(data, "config.php"), `<?php return ['DB_HOST' => '127.0.0.1', 'DB_NAME' => '${DB}', 'DB_USER' => 'rushly', 'DB_PASS' => 'rushly', 'STRIPE_WEBHOOK_SECRET' => '${WH}', 'APP_URL' => 'https://app.rushly.test'];`);
execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", "-e", `DROP DATABASE IF EXISTS ${DB}; CREATE DATABASE ${DB} CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;`]);
const env = { ...process.env, RUSHLY_DATA: data, RUSHLY_MAIL_FROM: "log" };
const srv = spawn("php", ["-S", `127.0.0.1:${PORT}`, "php/dev-router.php"], { cwd: app, env, stdio: "ignore" });
process.on("exit", () => srv.kill());
await new Promise((r) => setTimeout(r, 800));

let cookie = "";
async function api(method, url, body, headers = {}) {
  const r = await fetch(`http://127.0.0.1:${PORT}${url}`, {
    method, headers: { "X-Rush": "1", Cookie: cookie, ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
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
r = await api("POST", "/api/setup", { estName: "Chez Paul", address: "1 rue du Port" });
assert.equal(r.status, 200);
r = await api("GET", "/api/me");
assert.equal(r.json.member.role, "owner"); assert.equal(r.json.est.name, "Chez Paul");
ok("création de l'établissement");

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

// 4. Webhook Stripe signé
const est = (await api("GET", "/api/me")).json.est.id;
const evt = JSON.stringify({ type: "checkout.session.completed", data: { object: { customer: "cus_1", subscription: "sub_1", client_reference_id: String(est), metadata: { plan: "essentiel" } } } });
const t = Math.floor(Date.now() / 1000);
const sig = crypto.createHmac("sha256", WH).update(`${t}.${evt}`).digest("hex");
r = await api("POST", "/api/stripe/webhook", evt, { "Stripe-Signature": `t=${t},v1=${sig}`, "X-Rush": "", "Content-Type": "application/json" });
assert.equal(r.status, 200); assert.deepEqual(r.json, { received: true });
r = await api("POST", "/api/stripe/webhook", evt, { "Stripe-Signature": `t=${t},v1=${"0".repeat(64)}`, "X-Rush": "" });
assert.equal(r.status, 400); assert.equal(r.raw, "bad signature");
r = await api("GET", "/api/me");
assert.equal(r.json.est.plan, "essentiel"); assert.equal(r.json.est.sub_status, "active");
ok("webhook Stripe : signature vérifiée, abonnement activé");

// 5. QR code d'invitation, pages imprimables, CSV
r = await api("POST", "/api/team/invite", { role: "employee", post: "Salle" });
assert.match(r.json.link, /^https:\/\/app\.rushly\.test\/#\/rejoindre\//); assert.match(r.json.qr, /^<svg/);
r = await api("GET", "/print/haccp");
assert.equal(r.status, 402); // offre Essentiel : HACCP réservé à Pro
ok("invitation avec QR code SVG, droits de l'offre respectés");

// 6. Limite de tentatives par adresse IP (20 par heure)
let last;
for (let i = 0; i < 21; i++) last = await api("POST", "/api/auth/send", { phone: `06000011${String(i).padStart(2, "0")}` });
assert.equal(last.status, 429); assert.match(last.json.error, /Trop de tentatives/);
ok("limite de 20 demandes de code par heure et par adresse IP (en base)");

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
