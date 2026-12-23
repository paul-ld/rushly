// Serveur Rushly : API, pages imprimables et application.
import express from "express";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { authMiddleware, routesCore, routesService, routesExtras, tick, DEV_MODE, get } from "./rushly.js";
import { routesFeatures, installFeatures } from "./features.js";

installFeatures();

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.disable("x-powered-by");
app.set("trust proxy", Number(process.env.TRUST_PROXY ?? 1));
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "same-origin",
    "X-Frame-Options": "SAMEORIGIN",
    "Permissions-Policy": "camera=(self), geolocation=(self)",
  });
  next();
});
// Stripe signe le corps brut : il reste du texte pour cette route.
app.use("/api/stripe/webhook", express.text({ type: "*/*", limit: "1mb" }));
app.use(express.json({ limit: "16mb" }));
app.use(["/api", "/print"], authMiddleware);

routesCore(app);
routesService(app);
routesExtras(app);
routesFeatures(app);

app.get("/healthz", (req, res) => {
  get("SELECT 1 ok");
  res.json({ ok: true });
});
app.use("/api", (req, res) => res.status(404).json({ error: "Route inconnue" }));

const pub = path.join(root, "public");
app.use(express.static(pub, { index: false, maxAge: DEV_MODE ? 0 : "1h" }));
// Titre et description propres à chaque page publique, pour Google
const pages = JSON.parse(fs.readFileSync(path.join(root, "server/pages.json"), "utf8"));
const esc = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#039;").replace(/</g, "&lt;");
const indexHtml = (url) => {
  const html = fs.readFileSync(path.join(pub, "index.html"), "utf8"), p = pages[url === "/" ? "/" : url.replace(/\/+$/, "")];
  return p ? html.replace(/<title>.*?<\/title>/s, () => `<title>${esc(p.title)}</title>\n  <link rel="canonical" href="${esc((process.env.APP_URL || "").replace(/\/$/, "") + url)}" />`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(p.description)}" />`) : html;
};
app.get(/^\/(?!api\/|print\/).*/, (req, res) => res.set("Cache-Control", "no-cache").send(indexHtml(req.path)));

// Erreurs : les HttpError ont un statut et un message pour l'utilisateur.
app.use((err, req, res, next) => {
  if (!err.status || err.status >= 500) console.error(err);
  if (res.headersSent) return next(err);
  const status = err.status || (err.type === "entity.too.large" ? 413 : 500);
  res.status(status).json({ ...(err.status && err.data), error: err.status ? err.message : status === 413 ? "Fichier trop lourd" : "Erreur du serveur, réessayez" });
});

setInterval(() => {
  try {
    tick();
  } catch (e) {
    console.error("tick", e);
  }
}, 60_000);

app.listen(PORT, () => console.log(`Rushly sur http://localhost:${PORT}${DEV_MODE ? " (développement)" : ""}`));
