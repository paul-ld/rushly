// Tests dans un vrai navigateur (Chromium) contre la version PHP.
//  A. Site « comme chez OVH » (Apache + PHP-FPM + .htaccess, mode production) : inscription par code, création
//     de l'établissement, checklist trop rapide refusée, demande de congés.
//  B. Démo « Le Comptoir » importée : chaque écran de l'application pour chaque rôle, sans erreur.
//
//     (le config.php de ce site doit avoir MAIL_FROM = log et WHOP_WEBHOOK_SECRET = ws_test)
//   E2E_URL=http://localhost:8090 E2E_DATA=/srv/ovhhome/rushly-data node php/tests/e2e.mjs
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { spawn, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const browser = await chromium.launch();
const ok = (m) => console.log("✓", m);

/* ------------------------------------------------------------------ A. Parcours réel en production */
if (process.env.E2E_URL) {
  const URL = process.env.E2E_URL, DATA = process.env.E2E_DATA;
  const ctx = await browser.newContext({ extraHTTPHeaders: { "X-Forwarded-Proto": "https" }, locale: "fr-FR", timezoneId: "Europe/Zurich" });
  await ctx.addInitScript(() => { window.buzzes = []; navigator.vibrate = (p) => window.buzzes.push(JSON.stringify(p)); });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => r.status() >= 500 && errors.push(`${r.status()} ${r.url()}`));
  const email = `gerant${Date.now()}@exemple.ch`;
  const html = await (await ctx.request.get(URL + "/inscription/extra")).text();
  assert.match(html, /<title>Rushly pour les extras/); assert.match(html, /rel="canonical" href="[^"]+\/inscription\/extra"/);
  const enterCode = async (page, id, logged = id) => {
    const mail = id.includes("@");
    await page.getByLabel(mail ? "Adresse e-mail" : "Numéro de téléphone").fill(id);
    await page.getByRole("button", { name: /^Recevoir un code/ }).click();
    await page.getByLabel("Code à 6 chiffres").waitFor();
    const log = fs.readFileSync(path.join(DATA, mail ? "logs/mail.log" : "logs/sms.log"), "utf8").trim().split("\n").pop();
    assert.ok(log.includes(logged), "bon destinataire");
    assert.ok(!(await page.content()).includes(log.slice(-6)), "le code n'apparaît pas dans la page");
    await page.getByLabel("Code à 6 chiffres").fill(/(\d{6})$/.exec(log)[1]);
    await page.getByRole("button", { name: "Valider" }).click();
  };
  await page.goto(URL + "/inscription?x=1");
  await page.getByText("Commencez par votre adresse e-mail").waitFor(); // l'e-mail d'abord
  await enterCode(page, email);
  await page.getByRole("button", { name: /Gérant/ }).click();
  await page.getByRole("button", { name: /je crée mon établissement/ }).click();
  await page.getByRole("button", { name: /^Essentiel/ }).click();
  assert.equal(await page.title(), "Choisir une offre · Rushly");
  await page.getByText("Annuel · 1 mois offert").click();
  await page.getByText("539 CHF").waitFor(); assert.ok(await page.getByText("759 CHF").isVisible(), "annuel : 11 mois payés");
  await page.getByText("Mensuel", { exact: true }).click();
  await page.getByRole("button", { name: "Continuer avec Essentiel" }).click();
  await page.getByLabel("Votre prénom et nom").fill("Paul Test");
  await page.getByLabel("Nom de l'établissement").fill("Chez Paul");
  assert.ok(await page.getByRole("button", { name: "Créer mon établissement" }).isDisabled(), "adresse obligatoire");
  await page.getByLabel("Adresse", { exact: true }).fill("Rue du Port 1, Genève");
  assert.equal(await page.getByLabel("Pays de l'établissement").inputValue(), "CH");
  if (await page.evaluate(() => fetch("/api/me").then((r) => r.json()).then((m) => m.legal))) {
    assert.ok(await page.getByRole("button", { name: "Créer mon établissement" }).isDisabled(), "conditions à accepter");
    await page.getByRole("checkbox", { name: /J'accepte les conditions générales/ }).check();
    for (const p of ["mentions-legales", "conditions", "confidentialite", "sous-traitance"]) {
      const doc = await ctx.newPage();
      for (const width of [320, 390, 1280]) {
        await doc.setViewportSize({ width, height: 800 });
        assert.equal((await doc.goto(`${URL}/${p}`)).status(), 200);
        assert.ok(await doc.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${p} déborde à ${width} px`);
      }
      await doc.close();
    }
    ok("conditions à accepter, pages légales lisibles sur téléphone et ordinateur");
  }
  await page.getByRole("button", { name: "Créer mon établissement" }).click();
  await page.getByRole("heading", { name: "Installez l'application" }).waitFor();
  const buzzes = await page.evaluate(() => window.buzzes);
  assert.ok(buzzes.includes("12") && buzzes.includes("30") && buzzes.includes("[30,60,30,60,70]"), "vibrations : toucher, code validé, établissement créé");
  await page.getByRole("button", { name: "Continuer vers le paiement" }).click();
  await page.getByText("Réglez votre offre").waitFor();
  assert.equal(await page.title(), "Abonnement · Chez Paul · Rushly");
  assert.ok(await page.getByText("49 CHF").isVisible()); assert.ok(!(await page.locator("#app").innerText()).includes("€"), "un seul prix visible");
  const est = (await page.evaluate(() => fetch("/api/me").then((r) => r.json()))).est;
  assert.equal(est.plan, null); assert.equal(est.wanted_plan, "essentiel"); assert.equal(est.country, "CH");
  // Retour du paiement : le webhook signé de Whop ouvre l'établissement
  await page.goto(URL + "/?paye=1");
  await page.getByText("Nous vérifions votre paiement").waitFor();
  const evt = JSON.stringify({ type: "membership.activated", data: { id: "mem_" + est.id, metadata: { est_id: String(est.id), plan: "pro" } } }), ts = String(Math.floor(Date.now() / 1000));
  const sig = crypto.createHmac("sha256", process.env.E2E_WHOP || "ws_test").update(`msg_e2e.${ts}.${evt}`).digest("base64");
  const hook = await ctx.request.post(URL + "/api/whop/webhook", { data: Buffer.from(evt), headers: { "Content-Type": "application/json", "webhook-id": "msg_e2e", "webhook-timestamp": ts, "webhook-signature": "v1," + sig } });
  assert.equal(hook.status(), 200);
  await page.getByText("Pour bien démarrer").waitFor();
  await page.getByText("Checklists du service").waitFor();
  ok("compte gérant : e-mail et code, rôle, offre, établissement, paiement");
  // Un extra colle le lien de l'équipe ; un inconnu qui se connecte est guidé vers l'inscription
  const link = (await page.evaluate(() => fetch("/api/team/invite", { method: "POST", headers: { "X-Rush": "1", "Content-Type": "application/json" }, body: JSON.stringify({ role: "extra", post: "Salle" }) }).then((r) => r.json()))).link;
  {
    const c2 = await browser.newContext({ extraHTTPHeaders: { "X-Forwarded-Proto": "https" }, locale: "fr-FR", timezoneId: "Europe/Zurich" }), p2 = await c2.newPage();
    await p2.goto(URL + "/connexion?tel=1"); // par SMS, comme avec Twilio
    const n = "78" + String(Date.now()).slice(-7);
    await enterCode(p2, "0" + n, "+41" + n);
    await p2.getByText("Quel est votre rôle").waitFor();
    await p2.getByRole("button", { name: /Extra/ }).click();
    await p2.getByLabel("Lien de l'équipe").fill(link);
    await p2.getByText("Équipe trouvée").waitFor();
    await p2.getByRole("button", { name: "Continuer" }).click();
    await p2.getByLabel("Votre prénom et nom").fill("Julien Extra");
    await p2.getByRole("button", { name: "Rejoindre l'équipe" }).click();
    await p2.getByRole("heading", { name: "Installez l'application" }).waitFor(); // fin de l'inscription
    // Le navigateur propose l'installation : bouton direct
    await p2.evaluate(() => { const e = new Event("beforeinstallprompt"); e.prompt = () => (window.asked = 1); e.userChoice = Promise.resolve({ outcome: "accepted" }); dispatchEvent(e); });
    await p2.getByRole("button", { name: "Installer l'application" }).click();
    assert.equal(await p2.evaluate(() => window.asked), 1);
    await p2.getByText("Dossier incomplet").waitFor();
    await c2.close();
  }
  ok("extra sans compte (numéro suisse) : guidé vers le lien de l'équipe, puis ses demandes");

  // Une checklist du service, cochée trop vite par un employé : refus « Pas si vite »
  // (le gérant n'est pas concerné ; on vérifie donc côté API avec un employé invité)
  await page.goto(URL + "/#/taches");
  await page.getByText(/Mise en place|Fermeture|Nettoyage|Ouverture/).first().click();
  await page.waitForURL(/#\/checklist\//);
  await page.getByText(/Nappes et sets|Sols lavés|Chaises sur les tables|Vérifier la caisse/).first().waitFor();
  ok("checklist ouverte");

  await page.goto(URL + "/#/conges");
  await page.getByText(/Congés|congés/).first().waitFor();
  await page.goto(URL + "/#/classement");
  await page.getByText(/Classement|classement/).first().waitFor();
  await page.goto(URL + "/#/heures");
  await page.waitForTimeout(500);
  await page.goto(URL + "/#/equipe");
  await page.waitForTimeout(500);
  assert.deepEqual(errors, []);
  ok("congés, classement, heures, équipe : aucune erreur");
  await page.screenshot({ path: path.join(os.tmpdir(), "rushly-e2e-ovh.png") });
  await ctx.close();
}

/* ------------------------------------------------------------------ B. Tous les écrans sur la démo */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rushly-e2e-"));
const DB = "rushly_test", PORT = 8193, TZ = "Europe/Paris";
const nodeData = path.join(tmp, "node"), phpData = path.join(tmp, "php");
fs.mkdirSync(nodeData); fs.mkdirSync(path.join(phpData, "files"), { recursive: true });
fs.writeFileSync(path.join(phpData, "config.php"), `<?php return ['DB_HOST' => '127.0.0.1', 'DB_NAME' => '${DB}', 'DB_USER' => 'rushly', 'DB_PASS' => 'rushly', 'DEV' => true, 'TIMEZONE' => '${TZ}'];`);
execFileSync("node", ["server/seed-cli.js"], { cwd: app, env: { ...process.env, TZ, DATA_DIR: nodeData }, stdio: "ignore" });
fs.copyFileSync(path.join(nodeData, "secret.json"), path.join(phpData, "secret.json"));
for (const f of fs.readdirSync(path.join(nodeData, "files"))) fs.copyFileSync(path.join(nodeData, "files", f), path.join(phpData, "files", f));
execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", "-e", `DROP DATABASE IF EXISTS ${DB}; CREATE DATABASE ${DB} CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;`]);
const env = { ...process.env, RUSHLY_DATA: phpData, TZ };
execFileSync("php", ["-r", "require 'php/src/app.php'; db();"], { cwd: app, env });
const pin = execFileSync("php", ["-r", "echo password_hash('1234', PASSWORD_BCRYPT);"]).toString();
execFileSync("node", ["php/tests/import-sqlite.mjs", path.join(nodeData, "rush.db"), DB], { cwd: app, env: { ...process.env, PIN_BCRYPT: pin }, stdio: "ignore" });
const srv = spawn("php", ["-S", `127.0.0.1:${PORT}`, "php/dev-router.php"], { cwd: app, env, stdio: "ignore" });
process.on("exit", () => srv.kill());
await new Promise((r) => setTimeout(r, 800));

const routes = {
  "+33600000001": ["/", "/taches", "/incidents", "/passation", "/passation/rediger", "/infos", "/hygiene", "/reception", "/equipe", "/depointages", "/heures", "/historique",
    "/extras", "/extras/dispo", "/extras/6", "/extras/demande/1", "/messages", "/messages/pool", "/modeles", "/modele/nouveau", "/reglages", "/abonnement", "/notifications",
    "/conges", "/planning", "/exports", "/installer", "/classement", "/mes-heures", "/moi", "/menu", "/signaler", "/tache/nouvelle", "/checklist/1", "/incidents/1"],
  "+33600000002": ["/", "/taches", "/conges", "/planning", "/exports", "/heures", "/classement", "/depointages", "/equipe"],
  "+33600000003": ["/", "/taches", "/checklist/1", "/conges", "/planning", "/classement", "/mes-heures", "/incidents", "/signaler", "/moi"],
  "+33600000006": ["/", "/documents", "/messages/6", "/classement", "/moi"],
  "+33600000007": ["/", "/taches", "/checklist/1", "/incidents", "/incidents/1", "/passation", "/hygiene", "/demandes", "/missions", "/documents", "/moi"],
  "+33600000008": ["/", "/extras", "/extras/6", "/moi"],
};
let screens = 0;
for (const [phone, list] of Object.entries(routes)) {
  const ctx = await browser.newContext({ extraHTTPHeaders: { "X-Demo-As": phone }, locale: "fr-FR", timezoneId: TZ });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource.*40[0-9]/.test(m.text()) && errors.push(m.text()));
  page.on("response", (r) => r.status() >= 500 && errors.push(`${r.status()} ${r.url()}`));
  for (const r of list) {
    await page.goto(`http://127.0.0.1:${PORT}/#${r}`);
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(() => !/Chargement…/.test(document.body.innerText), null, { timeout: 8000 }).catch(() => {});
    const text = await page.locator("body").innerText();
    assert.ok(!/Erreur du serveur/.test(text), `${phone} ${r} : erreur du serveur`);
    const fields = await page.locator("input, textarea, button").count();
    assert.ok(text.trim().length > 20 || fields > 2, `${phone} ${r} : écran vide (${JSON.stringify(text)})`);
    screens++;
  }
  assert.deepEqual(errors, [], `${phone} : erreurs ${errors.join(" | ")}`);
  if (phone === "+33600000001") {
    await page.goto(`http://127.0.0.1:${PORT}/#/heures`);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: path.join(os.tmpdir(), "rushly-e2e-heures.png"), fullPage: true });
  }
  await ctx.close();
}
ok(`${screens} écrans ouverts sur la démo (gérant, manager, employé, extra, RH) : aucune erreur`);

// Anti-rush dans le navigateur : Tom coche deux points d'affilée
const ctx = await browser.newContext({ extraHTTPHeaders: { "X-Demo-As": "+33600000003" }, locale: "fr-FR", timezoneId: TZ });
const page = await ctx.newPage();
await page.goto(`http://127.0.0.1:${PORT}/#/taches`);
await page.waitForLoadState("networkidle");
const res = await page.evaluate(async () => {
  const h = { "X-Rush": "1", "Content-Type": "application/json" };
  const t = await (await fetch("/api/tasks?scope=all")).json();
  const c = t.checklists.find((x) => x.done < x.total);
  const d = await (await fetch(`/api/checklists/${c.id}`)).json();
  const todo = d.items.filter((i) => !i.done_at);
  const a = await fetch(`/api/tasks/${todo[0].id}/toggle`, { method: "POST", headers: h, body: "{}" });
  const b = await fetch(`/api/tasks/${todo[1].id}/toggle`, { method: "POST", headers: h, body: "{}" });
  return [a.status, await a.json(), b.status, await b.json(), todo[0].title, c.id];
});
assert.equal(res[2], 429); assert.match(res[3].error, /Pas si vite/); assert.ok(res[3].wait > 0);
ok(`anti-rush : 2e point coché trop vite refusé (« ${res[3].error} »)`);
{
  // Même refus à l'écran, puis un point coché et décoché : une vibration différente à chaque fois
  const list = res[5];
  await page.goto("about:blank"); await page.goto(`http://127.0.0.1:${PORT}/#/checklist/${list}`);
  await page.locator('.check[aria-pressed="true"]').first().waitFor();
  await page.evaluate(() => { window.buzzes = []; navigator.vibrate = (p) => window.buzzes.push(JSON.stringify(p)); });
  const got = (v) => page.waitForFunction((v) => window.buzzes.includes(v), v, { timeout: 8000 });
  await page.locator('.check[aria-pressed="false"]').first().click(); await got("[60,50,60]");
  // Le temps minimum est passé : la tâche se coche
  execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", DB, "-e", "UPDATE tasks SET done_at = done_at - 3600000; UPDATE checklist_opens SET at = at - 3600000"]);
  await page.reload();
  await page.locator('.check[aria-pressed="false"]').first().waitFor();
  await page.evaluate(() => { window.buzzes = []; navigator.vibrate = (p) => window.buzzes.push(JSON.stringify(p)); });
  await page.getByRole("button", { name: res[4], exact: true }).click(); await got("30");
  assert.equal(await page.evaluate(() => window.buzzes.length), 1, "une seule vibration par tâche");
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: res[4], exact: true }).click(); await got("12");
  ok("vibrations : tâche cochée, décochée, refusée");
}

// Extra : écran des employés pendant la mission, fermeture 1 h après la fin, puis « Rallonger »
{
  const ctx = await browser.newContext({ extraHTTPHeaders: { "X-Demo-As": "+33600000007" }, locale: "fr-FR", timezoneId: TZ });
  const page = await ctx.newPage(), base = `http://127.0.0.1:${PORT}/#`;
  const nav = () => page.locator("nav.nav a").allInnerTexts().then((l) => l.map((s) => s.trim()));
  await page.goto(base + "/");
  await page.getByText("Checklists du service").waitFor();
  assert.deepEqual(await nav(), ["Accueil", "Tâches", "Incidents", "Passation", "Moi"]);
  const hm = (t) => new Date(t).toLocaleString("sv-SE", { timeZone: TZ }).slice(0, 16).split(" "), t = Date.now();
  const [[date, start], [, end]] = [hm(t - 300 * 60e3), hm(t - 90 * 60e3)];
  execFileSync("mysql", ["-h127.0.0.1", "-urushly", "-prushly", DB, "-e",
    `UPDATE dispo_requests q JOIN dispo_responses r ON r.request_id = q.id JOIN members m ON m.id = r.member_id JOIN users u ON u.id = m.user_id SET q.date = '${date}', q.start = '${start}', q.end = '${end}' WHERE u.phone = '+33600000007'`]);
  await page.goto(base + "/taches");
  await page.reload();
  await page.getByText("Votre service est terminé").waitFor();
  assert.deepEqual(await nav(), ["Demandes", "Missions", "Documents", "Profil"]);
  await page.getByRole("button", { name: /Rallonger/ }).click();
  await page.getByText("Checklists du service").waitFor();
  assert.deepEqual(await nav(), ["Accueil", "Tâches", "Incidents", "Passation", "Moi"]);
  await ctx.close();
  ok("extra : écran de service, fermeture, rallonge");
}
// Planning : brouillon, publication, vue de l'employé, exports
{
  const base = `http://127.0.0.1:${PORT}/#`, open = async (phone) => {
    const ctx = await browser.newContext({ extraHTTPHeaders: { "X-Demo-As": phone }, locale: "fr-FR", timezoneId: TZ, viewport: { width: 390, height: 844 } });
    return [ctx, await ctx.newPage()];
  };
  const [cm, mgr] = await open("+33600000002"), [ce, tom] = await open("+33600000003");
  mgr.on("dialog", (d) => d.accept());
  await tom.goto(base + "/planning");
  await tom.getByLabel("Semaine suivante").click();
  await tom.getByText("Aucun service cette semaine").waitFor(); // les brouillons restent cachés
  await mgr.goto(base + "/menu");
  await mgr.getByRole("link", { name: "Planning" }).click();
  await mgr.getByLabel("Semaine suivante").click();
  await mgr.getByText("en brouillon").waitFor();
  await mgr.getByLabel("Ajouter un service").first().click();
  await mgr.getByLabel("Personne").selectOption({ label: "Tom Rossi · Bar" }).catch(async () => mgr.getByLabel("Personne").selectOption({ index: 5 }));
  await mgr.getByRole("button", { name: /^Midi/ }).click();
  await mgr.getByRole("button", { name: "Ajouter", exact: true }).click();
  await mgr.getByText("11h00").first().waitFor();
  await mgr.getByRole("button", { name: "Publier" }).click();
  await mgr.getByText(/Planning publié/).waitFor();
  await tom.reload();
  await tom.getByLabel("Semaine suivante").click();
  await tom.getByText("11h00 à 15h00").waitFor();
  await tom.goto(base + "/notifications");
  await tom.getByText("Votre planning est prêt").waitFor();
  await mgr.goto(base + "/menu");
  await mgr.getByRole("link", { name: "Exports" }).click();
  await mgr.getByRole("button", { name: "Semaine prochaine" }).click();
  const [file] = await Promise.all([mgr.waitForEvent("download"), mgr.getByLabel("Planning, Excel").click()]);
  assert.match(fs.readFileSync(await file.path(), "utf8"), /11:00;15:00;4,00/);
  const [pdf] = await Promise.all([cm.waitForEvent("page"), mgr.getByLabel("Planning, PDF").click()]);
  await pdf.getByText(/Planning · /).first().waitFor();
  await cm.close(); await ce.close();
  ok("planning : brouillon caché, publication, notification, exports Excel et PDF");
}

// Application web : installable, et ouverte sans réseau
{
  const ctx = await browser.newContext({ locale: "fr-FR", timezoneId: TZ }), page = await ctx.newPage(), url = `http://127.0.0.1:${PORT}/`;
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(async () => (await (await caches.open("rushly-1")).keys()).length >= 3);
  assert.ok(!(await page.evaluate(async () => (await (await caches.open("rushly-1")).keys()).map((k) => k.url))).some((u) => u.includes("/api/")), "aucune donnée gardée sur l'appareil");
  const cdp = await ctx.newCDPSession(page);
  const { installabilityErrors } = await cdp.send("Page.getInstallabilityErrors");
  assert.deepEqual(installabilityErrors.filter((e) => e.errorId !== "in-incognito"), []);
  const m = await cdp.send("Page.getAppManifest");
  assert.deepEqual(m.errors, []);
  await ctx.setOffline(true);
  await page.reload();
  await page.getByText("Pas de connexion").waitFor();
  await ctx.setOffline(false);
  await page.getByRole("heading", { name: "Connexion", exact: true }).waitFor({ timeout: 12000 }).catch(async (e) => { throw new Error(e.message + "\n" + (await page.locator("body").innerText())); }); // se rouvre tout seul
  await page.goto(url + "installer");
  await page.getByText("iPhone et iPad").waitFor();
  await ctx.close();
  ok("application web : installable, écran hors connexion, reprise au retour du réseau");
}
await browser.close();
srv.kill();
console.log("\nTests navigateur OK");
