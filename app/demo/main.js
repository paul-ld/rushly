// Démo : le serveur Rushly tourne dans le navigateur, fetch("/api/…") lui est envoyé directement.
import { files, state, savedDb, persist, reset } from "./store.js";
import { authMiddleware, routesCore, routesService, routesExtras, tick } from "../server/rushly.js";
import { routesFeatures, installFeatures } from "../server/features.js";

installFeatures();

if (!savedDb) {
  files.set("public/icon-192.png", new Uint8Array(await (await fetch("icon-192.png")).arrayBuffer()));
  const { seedDemo } = await import("../server/seed.js");
  seedDemo();
}

const routes = [];
const router = Object.fromEntries(
  ["get", "post", "put", "delete", "patch"].map((m) => [
    m,
    (pattern, ...fns) => {
      const keys = [];
      const re = new RegExp(`^${pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)"))}$`);
      routes.push({ m: m.toUpperCase(), re, keys, fns });
    },
  ]),
);
routesCore(router);
routesService(router);
routesExtras(router);
routesFeatures(router);

async function handle(method, url, { headers = {}, body } = {}) {
  const u = new URL(url, "http://demo");
  const h = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  if (state.as !== "none") h["x-demo-as"] = state.as;
  else if (state.cookie) h.cookie = `rush_s=${state.cookie}`;
  const out = { status: 200, headers: { "Content-Type": "application/json" }, body: "{}" };
  const res = {
    status(s) { out.status = s; return res; },
    set(k, v) { typeof k == "object" ? Object.assign(out.headers, k) : (out.headers[k] = v); return res; },
    json(d) { out.body = JSON.stringify(d); return res; },
    send(d) {
      if (typeof d == "string" && out.headers["Content-Type"] === "application/json") out.headers["Content-Type"] = "text/html; charset=utf-8";
      out.body = d;
      return res;
    },
    cookie(_, v) { state.as = "none"; state.cookie = v; return res; },
    clearCookie() { state.as = "none"; state.cookie = ""; return res; },
  };
  const req = {
    method, path: u.pathname, query: Object.fromEntries(u.searchParams), headers: h, body: body ? JSON.parse(body) : {},
    params: {}, ip: "127.0.0.1", protocol: location.protocol.slice(0, -1), socket: { remoteAddress: "127.0.0.1" },
    get: (k) => h[k.toLowerCase()],
  };
  try {
    let go = false;
    authMiddleware(req, res, () => (go = true));
    if (go) {
      const r = routes.find((x) => x.m === method && x.re.test(u.pathname));
      if (!r) res.status(404).json({ error: "Route inconnue" });
      else {
        r.re.exec(u.pathname).slice(1).forEach((v, i) => (req.params[r.keys[i]] = decodeURIComponent(v)));
        for (const fn of r.fns) await fn(req, res);
      }
    }
  } catch (e) {
    if (!e.status) console.error(e);
    res.status(e.status || 500).json({ ...(e.status && e.data), error: e.status ? e.message : "Erreur de la démo, réessayez" });
  }
  if (method !== "GET") persist();
  return new Response(out.body, { status: out.status, headers: out.headers });
}

const isApi = (u) => typeof u == "string" && /^\/(api|print)\//.test(u);
const realFetch = window.fetch.bind(window);
window.fetch = (u, o = {}) => (isApi(u) ? handle(o.method || "GET", u, o) : realFetch(u, o));
delete Navigator.prototype.serviceWorker;
delete window.PushManager;
// Images et liens vers /api ou /print : servis par le serveur de la démo
addEventListener("error", async (e) => {
  const src = e.target?.tagName === "IMG" && e.target.getAttribute("src");
  if (isApi(src)) e.target.src = URL.createObjectURL(await (await handle("GET", src)).blob());
}, true);
addEventListener("click", async (e) => {
  const href = e.target.closest?.("a[href]")?.getAttribute("href");
  if (!isApi(href)) return;
  e.preventDefault();
  const win = window.open("", "_blank");
  const r = await handle("GET", href);
  const blob = URL.createObjectURL(await r.blob());
  const name = /attachment; filename="([^"]+)"/.exec(r.headers.get("Content-Disposition") || "")?.[1];
  if (name) { win?.close(); Object.assign(document.createElement("a"), { href: blob, download: name }).click(); }
  else if (win) win.location = blob;
}, true);

const sel = document.getElementById("demo-role");
sel.value = state.as;
sel.onchange = () => { state.as = sel.value; state.cookie = ""; persist(); location.hash = "#/"; location.reload(); };
document.getElementById("demo-reset").onclick = reset;
setInterval(() => { try { tick(); } catch (e) { console.error(e); } }, 60_000);
persist();
await import("../client/app.js");
