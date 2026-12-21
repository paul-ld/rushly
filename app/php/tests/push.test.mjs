// Vérifie le push web PHP : un faux navigateur reçoit la notification, contrôle la signature VAPID
// et déchiffre le message (RFC 8291, aes128gcm), comme le ferait Chrome ou Firefox.
//   node php/tests/push.test.mjs
import crypto from "node:crypto";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const data = fs.mkdtempSync(path.join(os.tmpdir(), "rushly-push-"));
fs.writeFileSync(path.join(data, "config.php"), "<?php return ['VAPID_SUBJECT' => 'mailto:test@rushly.test'];");

const ua = crypto.createECDH("prime256v1"); ua.generateKeys();
const auth = crypto.randomBytes(16);
let got;
const server = http.createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => { got = { headers: req.headers, body: Buffer.concat(chunks) }; res.writeHead(201).end(); });
}).listen(0);
const port = server.address().port;
const endpoint = `http://127.0.0.1:${port}/push/abc`;
const payload = JSON.stringify({ title: "Incident urgent · Bar", body: "Pompe à bière en panne (Tom)", url: "/#/incidents/1" });

const php = `require 'php/src/core.php'; require 'php/src/util.php'; require 'php/src/push.php';
  push_queue(${JSON.stringify(endpoint)}, ['p256dh' => ${JSON.stringify(ua.getPublicKey("base64url"))}, 'auth' => ${JSON.stringify(auth.toString("base64url"))}], ${JSON.stringify(payload)});
  push_flush(); echo json_encode(secrets()['vapid']);`;
const run = () => new Promise((resolve, reject) => {
  import("node:child_process").then(({ execFile }) =>
    execFile("php", ["-r", php], { cwd: app, env: { ...process.env, RUSHLY_DATA: data } }, (e, out) => (e ? reject(e) : resolve(JSON.parse(out)))));
});
const vapid = await run();
server.close();

// En-têtes et signature VAPID (JWT ES256)
assert.equal(got.headers["content-encoding"], "aes128gcm");
assert.equal(got.headers["ttl"], "2419200");
const m = /^vapid t=([^,]+), k=(.+)$/.exec(got.headers.authorization);
assert.ok(m, "en-tête Authorization VAPID");
assert.equal(m[2], vapid.publicKey);
const [h, c, s] = m[1].split(".");
const claims = JSON.parse(Buffer.from(c, "base64url"));
assert.equal(claims.aud, `http://127.0.0.1:${port}`);
assert.equal(claims.sub, "mailto:test@rushly.test");
assert.ok(claims.exp > Date.now() / 1000);
const pub = crypto.createPublicKey({ key: { kty: "EC", crv: "P-256", x: Buffer.from(vapid.publicKey, "base64url").subarray(1, 33).toString("base64url"), y: Buffer.from(vapid.publicKey, "base64url").subarray(33).toString("base64url") }, format: "jwk" });
assert.ok(crypto.verify("sha256", Buffer.from(`${h}.${c}`), { key: pub, dsaEncoding: "ieee-p1363" }, Buffer.from(s, "base64url")), "signature VAPID valide");

// Déchiffrement comme un navigateur
const b = got.body;
const salt = b.subarray(0, 16), idlen = b[20], asPub = b.subarray(21, 21 + idlen), ct = b.subarray(21 + idlen);
const shared = ua.computeSecret(asPub);
const hmac = (k, d) => crypto.createHmac("sha256", k).update(d).digest();
const ikm = hmac(hmac(auth, shared), Buffer.concat([Buffer.from("WebPush: info\0"), ua.getPublicKey(), asPub, Buffer.from([1])]));
const prk = hmac(salt, ikm);
const cek = hmac(prk, Buffer.from("Content-Encoding: aes128gcm\0\x01")).subarray(0, 16);
const nonce = hmac(prk, Buffer.from("Content-Encoding: nonce\0\x01")).subarray(0, 12);
const d = crypto.createDecipheriv("aes-128-gcm", cek, nonce);
d.setAuthTag(ct.subarray(ct.length - 16));
const plain = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]);
assert.equal(plain[plain.length - 1], 2, "délimiteur du dernier bloc");
assert.equal(plain.subarray(0, -1).toString(), payload);
console.log("Push web PHP : signature VAPID et chiffrement aes128gcm corrects ✓");
