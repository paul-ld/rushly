// Rushly : ouverture hors connexion et notifications push.
// Seule l'application (page, app.js, style.css, icônes) est gardée sur l'appareil. Les données (/api) ne le sont jamais.
const CACHE = "rushly-1";
const ASSET = /^\/(app\.js|style\.css|icon\.svg|icon-192\.png|icon-512\.png|manifest\.webmanifest)$/;

async function keepShell(res) {
  const c = await caches.open(CACHE), html = await res.clone().text();
  await c.put("/", res);
  // Fichiers de cette version, puis ménage des anciennes
  const urls = [...html.matchAll(/(?:src|href)="(\/(?:app\.js|style\.css)[^"]*)"/g)].map((m) => new URL(m[1], location.origin).href);
  await Promise.all(urls.map(async (u) => (await c.match(u)) || c.add(u)));
  for (const k of await c.keys()) if (/\/(app\.js|style\.css)$/.test(new URL(k.url).pathname) && !urls.includes(k.url)) await c.delete(k);
}
const fresh = () => fetch("/", { cache: "no-cache" }).then((r) => (r.ok ? keepShell(r) : null)).catch(() => {});

self.addEventListener("install", (e) => (self.skipWaiting(), e.waitUntil(fresh())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || /^\/(api|print)(\/|$)|\.php$/.test(u.pathname)) return;
  if (r.mode === "navigate")
    return e.respondWith(fetch(r).then((res) => {
      if (res.ok && u.pathname === "/") e.waitUntil(keepShell(res.clone()).catch(() => {}));
      return res;
    }).catch(async (err) => (await caches.match("/")) || Promise.reject(err)));
  // Réseau d'abord, copie de l'appareil si le réseau manque
  if (ASSET.test(u.pathname)) e.respondWith(fetch(r).then((res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(r, copy)).catch(() => {})); }
    return res;
  }).catch(async (err) => (await caches.match(r)) || Promise.reject(err)));
});

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: "Rushly", body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Rushly", { body: d.body || "", icon: "/icon-192.png", badge: "/icon-192.png", data: { url: d.url || "/" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const t = e.notification.data?.url || "/", url = new URL(t.startsWith("/#") ? t : "/#" + t, self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) if ("focus" in c) { c.navigate(url); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
