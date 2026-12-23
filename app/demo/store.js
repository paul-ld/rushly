// Démo : la base et les fichiers sont gardés dans le navigateur (localStorage), 6 heures au plus.
const KEY = "rushly-demo-v3";
const b64 = (u8) => {
  let s = "";
  for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192));
  return btoa(s);
};
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

let saved = null;
try {
  saved = JSON.parse(localStorage.getItem(KEY));
} catch {}
if (saved && Date.now() - saved.at > 6 * 36e5) saved = null;

export const files = new Map(Object.entries(saved?.files || {}).map(([k, v]) => [k, unb64(v)]));
export const state = { as: saved?.as ?? "+33600000001", cookie: saved?.cookie || "" };
export const savedDb = saved ? unb64(saved.db) : null;
const startedAt = saved?.at || Date.now();
let exportDb = () => new Uint8Array();
export const setExporter = (fn) => (exportDb = fn);

export function persist() {
  const data = { at: startedAt, as: state.as, cookie: state.cookie, db: b64(exportDb()), files: Object.fromEntries([...files].map(([k, v]) => [k, b64(v)])) };
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    console.warn("Démo : stockage plein, la dernière action sera perdue au rechargement");
  }
}
export function reset() {
  localStorage.removeItem(KEY);
  location.hash = "#/";
  location.reload();
}

globalThis.process = { env: { APP_URL: location.href.split(/[?#]/)[0].replace(/\/(index\.html)?$/, "") } };
