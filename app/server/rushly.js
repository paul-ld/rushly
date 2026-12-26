// Rushly : base de données, règles métier et routes de l'API.
// Fichier reconstruit depuis la version compilée : les noms courts viennent de la minification.
import {
  DatabaseSync as ri,
  fs as je,
  path as Pe,
  crypto as De,
  zlib as bs,
  webpush,
  QRCode,
  DEV,
} from "./platform.js";
// Fonctions ajoutées par features.js (installFeatures) : rythme des checklists, points, congés…
const H = {};
const { generateVAPIDKeys: gs, setVapidDetails: vs, sendNotification: Is } = webpush;
var Mt, kt, el, Ss, M, O, C, si, qi, Ne;
// ---- an
Mt = process.env.DATA_DIR || Pe.resolve("data");
je.mkdirSync(Pe.join(Mt, "files"), {
  recursive: !0,
});
kt = new ri(Pe.join(Mt, "rush.db"));
kt.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;");
kt.exec(`
CREATE TABLE IF NOT EXISTS establishments (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, address TEXT DEFAULT '',
  lat REAL, lng REAL, radius_m INTEGER DEFAULT 150, geo_required INTEGER DEFAULT 0,
  settings TEXT NOT NULL DEFAULT '{}',
  plan TEXT DEFAULT 'pro', sub_status TEXT DEFAULT 'unpaid', trial_ends INTEGER,
  stripe_customer TEXT, stripe_sub TEXT, created_at INTEGER
);
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, phone TEXT UNIQUE NOT NULL, name TEXT DEFAULT '', created_at INTEGER);
CREATE TABLE IF NOT EXISTS members (
  id INTEGER PRIMARY KEY, est_id INTEGER NOT NULL REFERENCES establishments(id), user_id INTEGER NOT NULL REFERENCES users(id),
  role TEXT NOT NULL, post TEXT DEFAULT '', pin_hash TEXT, favorite INTEGER DEFAULT 0, active INTEGER DEFAULT 1,
  created_at INTEGER, UNIQUE(est_id, user_id)
);
CREATE TABLE IF NOT EXISTS invites (token TEXT PRIMARY KEY, est_id INTEGER, role TEXT, post TEXT, invited_by INTEGER, created_at INTEGER);
CREATE TABLE IF NOT EXISTS sms_codes (phone TEXT PRIMARY KEY, code_hash TEXT, expires INTEGER, attempts INTEGER DEFAULT 0, sent_at INTEGER);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id INTEGER, est_id INTEGER, kind TEXT DEFAULT 'user', member_id INTEGER, expires INTEGER, created_at INTEGER);

CREATE TABLE IF NOT EXISTS templates (
  id INTEGER PRIMARY KEY, est_id INTEGER, title TEXT, zone TEXT, kind TEXT DEFAULT 'service',
  days TEXT DEFAULT '1111111', services TEXT DEFAULT 'all', before_time TEXT, after_time TEXT,
  items TEXT DEFAULT '[]', active INTEGER DEFAULT 1, created_at INTEGER
);
CREATE TABLE IF NOT EXISTS generated (est_id INTEGER, service_key TEXT, PRIMARY KEY(est_id, service_key));
CREATE TABLE IF NOT EXISTS checklists (id INTEGER PRIMARY KEY, est_id INTEGER, service_key TEXT, template_id INTEGER, title TEXT, zone TEXT, kind TEXT, before_at INTEGER, after_at INTEGER);
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY, est_id INTEGER, service_key TEXT, checklist_id INTEGER, position INTEGER DEFAULT 0,
  title TEXT, post TEXT, assignee_id INTEGER, due_at INTEGER, priority TEXT DEFAULT 'normale',
  photo_required INTEGER DEFAULT 0, photo_file INTEGER, done_by INTEGER, done_at INTEGER, created_by INTEGER, created_at INTEGER
);
CREATE TABLE IF NOT EXISTS infos (id INTEGER PRIMARY KEY, est_id INTEGER, date TEXT, kind TEXT, text TEXT, created_by INTEGER, created_at INTEGER);
CREATE TABLE IF NOT EXISTS info_reads (info_id INTEGER, member_id INTEGER, PRIMARY KEY(info_id, member_id));
CREATE TABLE IF NOT EXISTS incidents (
  id INTEGER PRIMARY KEY, est_id INTEGER, service_key TEXT, category TEXT, title TEXT, description TEXT DEFAULT '',
  photo_file INTEGER, urgent INTEGER DEFAULT 0, status TEXT DEFAULT 'ouvert', resolution TEXT,
  created_by INTEGER, created_at INTEGER, resolved_by INTEGER, resolved_at INTEGER
);
CREATE TABLE IF NOT EXISTS incident_events (id INTEGER PRIMARY KEY, incident_id INTEGER, member_id INTEGER, at INTEGER, text TEXT);
CREATE TABLE IF NOT EXISTS handovers (id INTEGER PRIMARY KEY, est_id INTEGER, service_key TEXT, author_id INTEGER, sections TEXT DEFAULT '{}', auto TEXT DEFAULT '[]', published_at INTEGER, created_at INTEGER, UNIQUE(est_id, service_key));
CREATE TABLE IF NOT EXISTS handover_reads (handover_id INTEGER, member_id INTEGER, at INTEGER, PRIMARY KEY(handover_id, member_id));

CREATE TABLE IF NOT EXISTS equipment (id INTEGER PRIMARY KEY, est_id INTEGER, name TEXT, min REAL, max REAL, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS readings (id INTEGER PRIMARY KEY, est_id INTEGER, equipment_id INTEGER, service_key TEXT, value REAL, out_of_range INTEGER, incident_id INTEGER, member_id INTEGER, at INTEGER);
CREATE TABLE IF NOT EXISTS receptions (id INTEGER PRIMARY KEY, est_id INTEGER, supplier TEXT, temp REAL, lot TEXT, conform INTEGER, photo_file INTEGER, member_id INTEGER, at INTEGER);

CREATE TABLE IF NOT EXISTS punches (
  id INTEGER PRIMARY KEY, est_id INTEGER, member_id INTEGER, in_at INTEGER, out_at INTEGER, break_min INTEGER DEFAULT 0,
  break_start INTEGER, photo_in INTEGER, photo_out INTEGER, source TEXT, status TEXT DEFAULT 'open',
  validated_by INTEGER, validated_at INTEGER, reminded INTEGER DEFAULT 0, alerted INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS punch_corrections (id INTEGER PRIMARY KEY, punch_id INTEGER, by_id INTEGER, at INTEGER, reason TEXT, before TEXT, after TEXT);

CREATE TABLE IF NOT EXISTS documents (id INTEGER PRIMARY KEY, user_id INTEGER, type TEXT, file_id INTEGER, expires TEXT, uploaded_at INTEGER, expiry_alerted INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS doc_flags (user_id INTEGER PRIMARY KEY, sejour_na INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS dispo_requests (
  id INTEGER PRIMARY KEY, est_id INTEGER, date TEXT, start TEXT, end TEXT, post TEXT, count INTEGER, note TEXT,
  mode TEXT, created_by INTEGER, created_at INTEGER, broadcast_all_at INTEGER, status TEXT DEFAULT 'ouverte'
);
CREATE TABLE IF NOT EXISTS dispo_responses (id INTEGER PRIMARY KEY, request_id INTEGER, member_id INTEGER, answer TEXT, status TEXT, at INTEGER, UNIQUE(request_id, member_id));
CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, est_id INTEGER, thread TEXT, from_id INTEGER, text TEXT, at INTEGER);

CREATE TABLE IF NOT EXISTS files (id INTEGER PRIMARY KEY, est_id INTEGER, owner_user INTEGER, kind TEXT, name TEXT, mime TEXT, iv TEXT, tag TEXT, size INTEGER, created_at INTEGER);
CREATE TABLE IF NOT EXISTS notifications (id INTEGER PRIMARY KEY, member_id INTEGER, title TEXT, body TEXT, url TEXT, at INTEGER, read INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, member_id INTEGER, keys TEXT);
`);
for (const sql of [
  "ALTER TABLE establishments ADD COLUMN wifi_ip TEXT",
  "ALTER TABLE dispo_responses ADD COLUMN extended_until INTEGER",
  "ALTER TABLE establishments ADD COLUMN wanted_period TEXT DEFAULT 'month'",
  "ALTER TABLE establishments ADD COLUMN country TEXT DEFAULT 'CH'",
  "ALTER TABLE users ADD COLUMN pass_hash TEXT",
])
  try {
    kt.exec(sql);
  } catch {}
((el = new Map()),
  (Ss = (t) => {
    let e = el.get(t);
    return (e || ((e = kt.prepare(t)), el.set(t, e)), e);
  }),
  (M = (t, ...e) => Ss(t).all(...e)),
  (O = (t, ...e) => Ss(t).get(...e)),
  (C = (t, ...e) => Ss(t).run(...e)),
  (si = (t) => {
    kt.exec("BEGIN");
    try {
      let e = t();
      return (kt.exec("COMMIT"), e);
    } catch (e) {
      throw (kt.exec("ROLLBACK"), e);
    }
  }),
  (qi = {
    services: [
      {
        id: "midi",
        name: "Midi",
        start: "11:00",
        end: "15:00",
      },
      {
        id: "soir",
        name: "Soir",
        start: "18:00",
        end: "23:00",
      },
    ],
    posts: ["Salle", "Bar", "Cuisine", "Plonge"],
    suppliers: ["Primeur", "Boucherie", "Grossiste"],
    auto_accept_first_yes: !0,
    block_incomplete: !1,
    favorites_delay_min: 15,
    break_auto_min: 0,
    break_auto_after_h: 6,
    forget_reminder_min: 30,
    forget_alert_min: 60,
    phone_punch: !0,
  }),
  (Ne = (t) => {
    let e = { ...qi, ...JSON.parse(t.settings || "{}") };
    if (!Object.hasOwn(WEEK_HOURS, e.work_country)) {
      // Établissement créé avant le choix du pays : l'ancien réglage par défaut (35 h) suit le pays, une durée choisie reste
      e.work_country = Object.hasOwn(WEEK_HOURS, t.country) ? t.country : "CH";
      if (Number(e.contract_hours) === 35) e.contract_hours = WEEK_HOURS[e.work_country];
    }
    return e;
  }));
// Semaine de référence d'un plein temps en restauration : CCNT en Suisse, durée légale ailleurs. XX : autre pays
const WEEK_HOURS = { CH: 42, FR: 35, BE: 38, LU: 40, XX: 40 };
// ---- ys
// ---- nl
// ---- il
function ai(t) {
  let e = String(t || "").replace(/[\s.\-()]/g, "");
  return (
    /^0\d{9}$/.test(e) && (e = "+33" + e.slice(1)),
    /^\+\d{8,15}$/.test(e) || w(400, "Num\xE9ro de t\xE9l\xE9phone invalide"),
    e
  );
}
// Identifiant de connexion : numéro de téléphone (code par SMS) ou adresse e-mail (code par e-mail).
// Il est gardé dans users.phone, unique dans les deux cas.
function loginId(body) {
  if (!body.email) return ai(body.phone);
  const e = String(body.email).trim().toLowerCase();
  (e.length <= 120 && /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e)) || w(400, "Adresse e-mail invalide");
  return e;
}
// La version Node n'envoie pas d'e-mail : le message est affiché dans la console (la version PHP l'envoie).
async function sendTo(id, subject, text) {
  if (!id.includes("@")) return ir(id, text);
  console.log(`[E-mail → ${id}] ${subject} : ${text}`);
}
function nr(t) {
  /^\d{4}$/.test(String(t)) || w(400, "Le code PIN doit faire 4 chiffres");
  let e = De.randomBytes(8).toString("hex");
  return e + ":" + De.scryptSync(String(t), e, 32).toString("hex");
}
function Rs(t, e) {
  if (!e || !/^\d{4}$/.test(String(t))) return !1;
  let [n, i] = e.split(":");
  return De.timingSafeEqual(Buffer.from(i, "hex"), De.scryptSync(String(t), n, 32));
}
function cn(t, e) {
  let [n, i] = e.split("|"),
    s = Ne(t).services.find((c) => c.id === i) || {
      id: i,
      name: i,
      start: "00:00",
      end: "23:59",
    },
    r = oi(n, s.start),
    o = oi(n, s.end);
  return (
    o <= r && (o += ol),
    {
      key: e,
      date: n,
      id: i,
      name: s.name,
      start: r,
      end: o,
    }
  );
}
function li(t, e = Date.now()) {
  return [-1, 0, 1].flatMap((n) => Vp(t, fe(e + n * ol)));
}
function Fe(t, e = Date.now()) {
  let n = li(t, e),
    i = n.findIndex((s) => s.end + Yp >= e);
  return {
    ...n[i],
    prev: n[i - 1] || null,
    next: n[i + 1] || null,
  };
}
function Xp(t, e) {
  let n = cn(t, e),
    i = li(t, n.start),
    s = i.findIndex((r) => r.key === e);
  return i[s - 1]?.key || null;
}
function yt({ estId: t = null, ownerUser: e = null, kind: n, dataUrl: i, name: s = "" }) {
  let r = /^data:([\w/+.-]+);base64,(.+)$/s.exec(i || "");
  (!r || !rl[r[1]]) && w(400, "Fichier non pris en charge (JPEG, PNG, WebP ou PDF)");
  let o = Buffer.from(r[2], "base64");
  o.length > 10 * 1024 * 1024 && w(400, "Fichier trop lourd (10 Mo max)");
  let c = De.randomBytes(12),
    l = De.createCipheriv("aes-256-gcm", sl, c),
    p = Buffer.concat([l.update(o), l.final()]),
    u =
      String(s)
        .replace(/[^\w.\- ]/g, "_")
        .slice(0, 120) || n + rl[r[1]],
    f = C(
      "INSERT INTO files (est_id, owner_user, kind, name, mime, iv, tag, size, created_at) VALUES (?,?,?,?,?,?,?,?,?)",
      t,
      e,
      n,
      u,
      r[1],
      c.toString("hex"),
      l.getAuthTag().toString("hex"),
      o.length,
      Date.now(),
    ),
    T = Number(f.lastInsertRowid);
  return (je.writeFileSync(Pe.join(Mt, "files", `${T}.enc`), p), T);
}
function ci(t) {
  let e = O("SELECT * FROM files WHERE id = ?", t);
  if (!e) return null;
  let n = De.createDecipheriv("aes-256-gcm", sl, Buffer.from(e.iv, "hex"));
  return (
    n.setAuthTag(Buffer.from(e.tag, "hex")),
    {
      ...e,
      data: Buffer.concat([n.update(je.readFileSync(Pe.join(Mt, "files", `${t}.enc`))), n.final()]),
    }
  );
}
function On(t) {
  t &&
    (C("DELETE FROM files WHERE id = ?", t),
    je.rmSync(Pe.join(Mt, "files", `${t}.enc`), {
      force: !0,
    }));
}
async function ir(t, e) {
  let { TWILIO_SID: n, TWILIO_TOKEN: i, TWILIO_FROM: s } = process.env;
  if (!n) {
    console.log(`[SMS \u2192 ${t}] ${e}`);
    return;
  }
  let r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${n}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${n}:${i}`).toString("base64"),
    },
    body: new URLSearchParams({
      To: t,
      [s?.startsWith("MG") ? "MessagingServiceSid" : "From"]: s,
      Body: e,
    }),
  });
  r.ok || (console.error("SMS error", r.status, await r.text()), w(502, "L'envoi du SMS a \xE9chou\xE9"));
}
function be(t, { title: e, body: n = "", url: i = "/" }) {
  let s = [...new Set(t.filter(Boolean))],
    r = Date.now();
  for (let o of s) {
    C("INSERT INTO notifications (member_id, title, body, url, at) VALUES (?,?,?,?,?)", o, e, n, i, r);
    for (let c of M("SELECT * FROM push_subs WHERE member_id = ?", o))
      Is(
        {
          endpoint: c.endpoint,
          keys: JSON.parse(c.keys),
        },
        JSON.stringify({
          title: e,
          body: n,
          url: i,
        }),
      ).catch((l) => {
        (l.statusCode === 404 || l.statusCode === 410) &&
          C("DELETE FROM push_subs WHERE endpoint = ?", c.endpoint);
      });
  }
}
function Ns(t) {
  let e = [],
    n = [],
    i = 0;
  for (let o of t) {
    let c = Buffer.from(o.name),
      l = bs.crc32(o.data),
      p = o.data.length,
      u = Buffer.alloc(30);
    (u.writeUInt32LE(67324752, 0),
      u.writeUInt16LE(20, 4),
      u.writeUInt16LE(2048, 6),
      u.writeUInt16LE(33, 12),
      u.writeUInt32LE(l, 14),
      u.writeUInt32LE(p, 18),
      u.writeUInt32LE(p, 22),
      u.writeUInt16LE(c.length, 26));
    let f = Buffer.alloc(46);
    (f.writeUInt32LE(33639248, 0),
      f.writeUInt16LE(20, 4),
      f.writeUInt16LE(20, 6),
      f.writeUInt16LE(2048, 8),
      f.writeUInt16LE(33, 14),
      f.writeUInt32LE(l, 16),
      f.writeUInt32LE(p, 20),
      f.writeUInt32LE(p, 24),
      f.writeUInt16LE(c.length, 28),
      f.writeUInt32LE(i, 42),
      e.push(u, c, o.data),
      n.push(f, c),
      (i += 30 + c.length + p));
  }
  let s = Buffer.concat(n),
    r = Buffer.alloc(22);
  return (
    r.writeUInt32LE(101010256, 0),
    r.writeUInt16LE(t.length, 8),
    r.writeUInt16LE(t.length, 10),
    r.writeUInt32LE(s.length, 12),
    r.writeUInt32LE(i, 16),
    Buffer.concat([...e, s, r])
  );
}
var $s, Pt, sl, er, wn, ln, fe, oi, Ye, Cn, tr, Zi, w, ol, Yp, Vp, rl, it, xn, Ls, rr;
// ---- Dn
(($s = Pe.join(Mt, "secret.json")), (Pt = je.existsSync($s) ? JSON.parse(je.readFileSync($s, "utf8")) : {}));
Pt.fileKey || (Pt.fileKey = De.randomBytes(32).toString("hex"));
Pt.vapid || (Pt.vapid = gs());
je.writeFileSync($s, JSON.stringify(Pt, null, 2), {
  mode: 384,
});
((sl = Buffer.from(process.env.FILE_KEY || Pt.fileKey, "hex")),
  (er = process.env.VAPID_PUBLIC_KEY || Pt.vapid.publicKey));
vs(
  process.env.VAPID_SUBJECT || "mailto:admin@example.com",
  er,
  process.env.VAPID_PRIVATE_KEY || Pt.vapid.privateKey,
);
((wn = DEV),
  (ln = (t) => String(t).padStart(2, "0")),
  (fe = (t = Date.now()) => {
    let e = new Date(t);
    return `${e.getFullYear()}-${ln(e.getMonth() + 1)}-${ln(e.getDate())}`;
  }),
  (oi = (t, e) => {
    let [n, i, s] = t.split("-").map(Number),
      [r, o] = e.split(":").map(Number);
    return new Date(n, i - 1, s, r, o).getTime();
  }),
  (Ye = (t) => {
    let e = new Date(t);
    return `${ln(e.getHours())}h${ln(e.getMinutes())}`;
  }),
  (Cn = (t = 24) => De.randomBytes(t).toString("base64url")),
  (tr = (t) => De.createHash("sha256").update(t).digest("hex")),
  (Zi = class extends Error {
    constructor(e, n) {
      (super(n), (this.status = e));
    }
  }),
  (w = (t, e) => {
    throw new Zi(t, e);
  }));
((ol = 864e5), (Yp = 90 * 6e4));
Vp = (t, e) =>
  Ne(t)
    .services.map((n) => cn(t, `${e}|${n.id}`))
    .sort((n, i) => n.start - i.start);
rl = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};
((it = (t) =>
  M("SELECT id FROM members WHERE est_id = ? AND active = 1 AND role IN ('owner','manager')", t).map(
    (e) => e.id,
  )),
  (xn = (t) =>
    String(t.post || "")
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean)),
  (Ls = (t, e) =>
    M("SELECT id, post FROM members WHERE est_id = ? AND active = 1 AND role != 'hr'", t)
      .filter((n) => xn(n).includes(e))
      .map((n) => n.id)),
  (rr = (t) =>
    M(
      "SELECT id FROM members WHERE est_id = ? AND active = 1 AND role IN ('owner','manager','employee')",
      t,
    ).map((e) => e.id)));
function _r(t, { userId: e = null, estId: n = null, kind: i = "user" }) {
  let s = Cn(),
    r = i === "tablet" ? 365 * lc : 90 * lc;
  return (
    C(
      "INSERT INTO sessions (token, user_id, est_id, kind, expires, created_at) VALUES (?,?,?,?,?,?)",
      s,
      e,
      n,
      i,
      Date.now() + r,
      Date.now(),
    ),
    t.cookie(qs, s, {
      httpOnly: !0,
      sameSite: "lax",
      secure: !wn,
      maxAge: r,
      path: "/",
    }),
    s
  );
}
function Bn(t, e) {
  (t.sid && C("DELETE FROM sessions WHERE token = ?", t.sid),
    e.clearCookie(qs, {
      path: "/",
    }));
}
function jE(t) {
  let e = t.get("X-Demo-As");
  if (!e || !wn || !GE.has(t.socket.remoteAddress) || t.get("X-Forwarded-For")) return;
  if (e === "none") return null;
  if (e === "tablet") {
    let i = O("SELECT id FROM establishments ORDER BY id LIMIT 1");
    return (
      i && {
        kind: "tablet",
        est_id: i.id,
      }
    );
  }
  let n = O(
    "SELECT m.user_id, m.est_id FROM members m JOIN users u ON u.id = m.user_id WHERE u.phone = ? AND m.active = 1 ORDER BY m.id LIMIT 1",
    e,
  );
  return n
    ? {
        kind: "user",
        user_id: n.user_id,
        est_id: n.est_id,
      }
    : null;
}
/* Service d'un extra. Son écran de service (le même que celui d'un employé) s'ouvre 1 h avant le début de sa
   mission confirmée et se ferme 1 h après la fin. Il peut ensuite le rallonger, 1 h à la fois. Un extra pointé
   sans mission dans Rushly voit aussi l'écran, tant qu'il n'a pas pointé son départ. */
const SHIFT_MARGIN = 36e5,
  EXTEND_STEP = 36e5,
  EXTEND_LIMIT = 3 * 36e5, // le bouton « Rallonger » reste proposé 3 h après la fermeture
  PUNCH_ONLY_MAX = 16 * 36e5; // un départ oublié n'ouvre pas l'écran pour toujours
function shiftOf(est, member, t = Date.now()) {
  if (!est || member?.role !== "extra") return null;
  const punch = O("SELECT in_at FROM punches WHERE member_id = ? AND status = 'open'", member.id);
  let active = null,
    ended = null;
  for (const q of M(
    `SELECT q.id, q.date, q.start, q.end, q.post, r.extended_until FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id
     WHERE r.member_id = ? AND q.est_id = ? AND r.status = 'confirmed' AND q.status != 'annulée' AND q.date BETWEEN ? AND ? ORDER BY q.date, q.start`,
    member.id, est.id, fe(t - 2 * 864e5), fe(t + 864e5),
  )) {
    const start = oi(q.date, q.start);
    let end = oi(q.date, q.end);
    if (end <= start) end += 864e5;
    const until = Math.max(end + SHIFT_MARGIN, q.extended_until || 0);
    const s = { request_id: q.id, post: q.post, start, end, until, extended: !!q.extended_until };
    if (t >= start - SHIFT_MARGIN && t < until) active ??= s;
    else if (t >= until && (t < until + EXTEND_LIMIT || (punch && punch.in_at >= start - SHIFT_MARGIN && punch.in_at < until))) ended = s;
  }
  if (active) return { state: "active", ...active };
  if (ended) return { state: "ended", ...ended };
  if (punch && t - punch.in_at < PUNCH_ONLY_MAX)
    return { state: "active", request_id: null, post: "", start: punch.in_at, end: null, until: null, extended: false };
  return null;
}
// Le service affiché : pour un extra, toujours celui de sa mission, même s'il arrive en avance ou finit tard.
function serviceFor(req) {
  const s = req.shift;
  if (s?.state !== "active" || !s.end) return Fe(req.est);
  const svc = Fe(req.est, Math.min(Math.max(Date.now(), s.start), s.end));
  return svc.start >= s.end && svc.prev ? Fe(req.est, svc.prev.end) : svc;
}
function needShift(req, member) {
  io(req, member) || w(403, "Cet écran s'ouvre 1 h avant votre service");
}
function YE(t, e, n) {
  if (t.method !== "GET" && t.path !== "/whop/webhook" && t.get("X-Rush") !== "1")
    return e.status(403).json({
      error: "Requ\xEAte refus\xE9e",
    });
  let i = HE(t),
    s = i && O("SELECT * FROM sessions WHERE token = ? AND expires > ?", i, Date.now()),
    r = jE(t);
  if (
    (r !== void 0 && (s = r),
    s &&
      ((t.sid = r === void 0 ? i : null),
      (t.session = s),
      s.est_id && (t.est = O("SELECT * FROM establishments WHERE id = ?", s.est_id)),
      s.user_id && (t.user = O("SELECT * FROM users WHERE id = ?", s.user_id)),
      s.kind === "user" && t.est && t.user && (t.member = WE(t.est.id, t.user.id)),
      s.kind === "tablet"))
  ) {
    t.tablet = !0;
    let o =
      t.get("X-Actor") &&
      O(
        "SELECT * FROM sessions WHERE token = ? AND kind = 'actor' AND est_id = ? AND expires > ?",
        t.get("X-Actor"),
        s.est_id,
        Date.now(),
      );
    o &&
      (t.member = O(
        "SELECT m.*, u.name, u.phone FROM members m JOIN users u ON u.id = m.user_id WHERE m.id = ? AND m.active = 1",
        o.member_id,
      ));
  }
  t.shift = shiftOf(t.est, t.member);
  // Pendant la mission, « mes tâches » comprend le poste de la mission en plus de ses postes habituels
  t.shift?.state === "active" &&
    t.shift.post &&
    (t.member = { ...t.member, post: [...new Set([ro(t.shift.post), ...xn(t.member)])].join(",") });
  n();
}
function Rt(t) {
  return t
    ? t.sub_status === "trial"
      ? t.trial_ends > Date.now()
        ? "pro"
        : null
      : ["active", "trialing", "past_due", "free"].includes(t.sub_status)
        ? t.sub_status === "free" ? "pro" : t.plan
        : null
    : null;
}
function F(t, e = [], { pro: n = !1, billing: i = !1 } = {}) {
  if (
    (t.member || w(401, "Connexion requise"),
    e.length && !e.includes(t.member.role) && w(403, "Vous n'avez pas acc\xE8s \xE0 cette fonction"),
    !i)
  ) {
    let s = Rt(t.est);
    (s || w(402, "L'\xE9tablissement n'a pas d'abonnement actif"),
      n && s !== "pro" && w(402, "Fonction r\xE9serv\xE9e \xE0 l'offre Service"));
  }
  return t.member;
}
var qs, lc, HE, WE, GE, V, Zs;
// ---- Ti
((qs = "rush_s"), (lc = 864e5));
((HE = (t) => {
  for (let e of (t.headers.cookie || "").split(";")) {
    let [n, i] = e.trim().split("=");
    if (n === qs) return decodeURIComponent(i || "");
  }
  return null;
}),
  (WE = (t, e) =>
    O(
      `SELECT m.*, u.name, u.phone FROM members m JOIN users u ON u.id = m.user_id
  WHERE m.est_id = ? AND m.user_id = ? AND m.active = 1`,
      t,
      e,
    )),
  (GE = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"])));
((V = ["owner", "manager"]), (Zs = ["owner", "manager", "employee"]));
function VE(t, e = 20) {
  let n = t.ip,
    i = Date.now(),
    s = (uc.get(n) || []).filter((r) => i - r < 36e5);
  (s.length >= e && w(429, "Trop de tentatives, r\xE9essayez plus tard"), s.push(i), uc.set(n, s));
}
function bi(t, e) {
  let n = eo.get(t.id) || {
    n: 0,
    until: 0,
  };
  (n.until > Date.now() && w(429, "Code bloqu\xE9 5 minutes apr\xE8s 5 erreurs"),
    t.pin_hash || w(400, "Pas encore de code PIN : demandez-le \xE0 votre manager"),
    Rs(e, t.pin_hash) ||
      ((n.n += 1),
      n.n >= 5 && ((n.n = 0), (n.until = Date.now() + 5 * 6e4)),
      eo.set(t.id, n),
      w(403, "Code PIN incorrect")),
    eo.delete(t.id));
}
function Ec(t) {
  let e = Date.now(),
    n = (i, s, r, o, c = {}) =>
      C(
        "INSERT INTO templates (est_id, title, zone, kind, days, services, before_time, after_time, items, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
        t,
        i,
        s,
        r,
        "1111111",
        c.services || "all",
        c.before || null,
        c.after || null,
        JSON.stringify(
          o.map((l) => ({
            label: l,
            photo: !1,
          })),
        ),
        e,
      );
  (n(
    "Ouverture",
    "Salle",
    "service",
    ["Allumer lumi\xE8res et musique", "V\xE9rifier la caisse", "Ouvrir la terrasse"],
    {
      services: "midi",
      before: "11:30",
    },
  ),
    n(
      "Mise en place salle",
      "Salle",
      "service",
      [
        "Nappes et sets",
        "Couverts salle",
        "Verres essuy\xE9s",
        "Carafes d'eau remplies",
        "Menus propres et complets",
      ],
      {
        services: "midi",
        before: "11:45",
      },
    ),
    n(
      "Mise en place salle",
      "Salle",
      "service",
      [
        "Nappes et sets",
        "Couverts salle",
        "Verres essuy\xE9s",
        "Carafes d'eau remplies",
        "Menus propres et complets",
      ],
      {
        services: "soir",
        before: "18:45",
      },
    ),
    n(
      "Fermeture salle",
      "Salle",
      "service",
      ["Chaises sur les tables", "Terrasse rang\xE9e", "Lumi\xE8res \xE9teintes"],
      {
        services: "soir",
        after: "22:30",
      },
    ),
    n(
      "Nettoyage cuisine",
      "Cuisine",
      "nettoyage",
      [
        "Plans de travail d\xE9sinfect\xE9s",
        "Sols lav\xE9s",
        "Hotte d\xE9graiss\xE9e",
        "Poubelles vid\xE9es",
      ],
      {
        services: "soir",
        after: "22:00",
      },
    ),
    C("INSERT INTO equipment (est_id, name, min, max) VALUES (?,?,?,?)", t, "Chambre froide positive", 0, 4),
    C("INSERT INTO equipment (est_id, name, min, max) VALUES (?,?,?,?)", t, "Cong\xE9lateur", -25, -18));
}
// Offre Essentiel : 15 salariés au plus (managers, employés, RH), sans extras
function checkSeat(estId, role, exceptMember = 0) {
  if (Rt(O("SELECT * FROM establishments WHERE id = ?", estId)) !== "essentiel") return;
  role === "extra" && w(402, "Les extras font partie de l'offre Service");
  if (role === "owner") return;
  O("SELECT COUNT(*) n FROM members WHERE est_id = ? AND active = 1 AND role IN ('manager','employee','hr') AND id <> ?", estId, exceptMember).n >= 15 &&
    w(402, "L'offre Essentiel est limitée à 15 salariés");
}
// Confirmation de création de compte
const welcome = (login) => login.includes("@") && sendTo(login, "Votre compte Rushly est créé", "Votre compte Rushly est bien créé.");
function joinWith(invite, userId) {
  const m = O("SELECT id, role, active FROM members WHERE est_id = ? AND user_id = ?", invite.est_id, userId);
  m?.active || checkSeat(invite.est_id, m?.role || invite.role, m?.id);
  m
    ? C("UPDATE members SET active = 1 WHERE id = ?", m.id)
    : C("INSERT INTO members (est_id, user_id, role, post, created_at) VALUES (?,?,?,?,?)", invite.est_id, userId, invite.role, invite.post || "", Date.now());
}
function fc(t) {
  (t.get("/api/me", (n, i) => {
    let s = n.est,
      r = n.user
        ? M(
            `SELECT m.est_id, m.role, e.name FROM members m JOIN establishments e ON e.id = m.est_id
      WHERE m.user_id = ? AND m.active = 1`,
            n.user.id,
          )
        : [],
      o = n.member;
    i.json({
      user: n.user
        ? {
            id: n.user.id,
            name: n.user.name,
            phone: n.user.phone,
            has_password: !!n.user.pass_hash,
            free: !1,
          }
        : null,
      tablet: !!n.tablet,
      member: o
        ? {
            id: o.id,
            role: o.role,
            post: o.post,
            name: o.name,
            has_pin: !!o.pin_hash,
          }
        : null,
      est: s
        ? {
            id: s.id,
            name: s.name,
            address: s.address,
            plan: Rt(s),
            country: s.country,
            wanted_plan: s.plan,
            wanted_period: s.wanted_period,
            sub_status: s.sub_status,
            trial_ends: s.trial_ends,
            settings: Ne(s),
            geo_required: s.geo_required,
            has_geo: s.lat != null,
          }
        : null,
      service: s ? serviceFor(n) : null,
      shift: n.shift || null,
      login: process.env.TWILIO_SID ? "sms" : "email",
      google: !1, // connexion Google et liste des contacts : version PHP seulement
      admin: !1,
      memberships: r,
      unread: o ? O("SELECT COUNT(*) n FROM notifications WHERE member_id = ? AND read = 0", o.id).n : 0,
      vapid: er,
      billing: !1,
      contact: process.env.CONTACT_EMAIL || null,
    });
  }),
    t.post("/api/auth/send", async (n, i) => {
      VE(n);
      let s = loginId(n.body),
        r = O("SELECT * FROM sms_codes WHERE phone = ?", s);
      r && Date.now() - r.sent_at < 3e4 && w(429, "Attendez 30 secondes avant de redemander un code");
      let o = String(De.randomInt(0, 1e6)).padStart(6, "0");
      (C(
        "INSERT OR REPLACE INTO sms_codes (phone, code_hash, expires, attempts, sent_at) VALUES (?,?,?,0,?)",
        s,
        tr(s + o),
        Date.now() + 10 * 6e4,
        Date.now(),
      ),
        await sendTo(s, `${o} est votre code Rushly`, `Rushly : votre code de connexion est ${o}`),
        i.json({
          ok: !0,
          ...(wn && (s.includes("@") || !process.env.TWILIO_SID)
            ? {
                devCode: o,
              }
            : {}),
        }));
    }),
    // Connexion par mot de passe, facultative
    t.post("/api/auth/password", (n, i) => {
      VE(n);
      let s = loginId(n.body),
        r = O("SELECT * FROM users WHERE phone = ?", s),
        [o, c] = (r?.pass_hash || "").split(":");
      VE({ ip: "pw:" + s }, 10);
      (c && De.timingSafeEqual(Buffer.from(c, "hex"), De.scryptSync(String(n.body.password || ""), o, 32))) || w(400, "Identifiant ou mot de passe incorrect");
      let l = O("SELECT est_id FROM members WHERE user_id = ? AND active = 1 ORDER BY id LIMIT 1", r.id)?.est_id || null;
      (Bn(n, i), _r(i, { userId: r.id, estId: l }), i.json({ ok: !0, needsSetup: !l, needsName: !r.name }));
    }),
    t.post("/api/me/password", (n, i) => {
      (!n.user || n.tablet) && w(401, "Connexion requise");
      let s = String(n.body.password ?? ""),
        r = De.randomBytes(8).toString("hex");
      (s.length < 8 || s.length > 72) && w(400, "Le mot de passe doit faire au moins 8 caractères");
      C("UPDATE users SET pass_hash = ? WHERE id = ?", r + ":" + De.scryptSync(s, r, 32).toString("hex"), n.user.id);
      i.json({ ok: !0 });
    }),
    t.post("/api/auth/verify", (n, i) => {
      let s = loginId(n.body),
        r = O("SELECT * FROM sms_codes WHERE phone = ?", s);
      ((!r || r.expires < Date.now() || r.attempts >= 5) && w(400, "Code expir\xE9, demandez-en un nouveau"),
        r.code_hash !== tr(s + String(n.body.code || "")) &&
          (C("UPDATE sms_codes SET attempts = attempts + 1 WHERE phone = ?", s), w(400, "Code incorrect")),
        C("DELETE FROM sms_codes WHERE phone = ?", s));
      let o = O("SELECT * FROM users WHERE phone = ?", s);
      o
        ? n.body.name &&
          !o.name &&
          C("UPDATE users SET name = ? WHERE id = ?", String(n.body.name).trim().slice(0, 60), o.id)
        : (C(
            "INSERT INTO users (phone, name, created_at) VALUES (?,?,?)",
            s,
            String(n.body.name || "")
              .trim()
              .slice(0, 60),
            Date.now(),
          ),
          (o = O("SELECT * FROM users WHERE phone = ?", s)),
          welcome(s));
      let c = null,
        l = n.body.invite && O("SELECT * FROM invites WHERE token = ?", n.body.invite);
      if (l) {
        joinWith(l, o.id);
        c = l.est_id;
      } else
        c =
          O("SELECT est_id FROM members WHERE user_id = ? AND active = 1 ORDER BY id LIMIT 1", o.id)
            ?.est_id || null;
      (Bn(n, i),
        _r(i, {
          userId: o.id,
          estId: c,
        }),
        i.json({
          ok: !0,
          needsSetup: !c,
          needsName: !O("SELECT name FROM users WHERE id = ?", o.id).name,
        }));
    }),
    // Déjà connecté : rejoindre une équipe avec son lien, sans nouveau code
    t.post("/api/join", (n, i) => {
      (!n.user || n.tablet) && w(401, "Connexion requise");
      let s = O("SELECT * FROM invites WHERE token = ?", String(n.body.invite || ""));
      s || w(404, "Invitation introuvable ou expir\xE9e");
      let r = String(n.body.name || "").trim();
      (r && !n.user.name && C("UPDATE users SET name = ? WHERE id = ?", r.slice(0, 60), n.user.id),
        joinWith(s, n.user.id),
        C("UPDATE sessions SET est_id = ? WHERE token = ?", s.est_id, n.sid),
        i.json({
          ok: !0,
        }));
    }),
    t.post("/api/auth/logout", (n, i) => {
      (Bn(n, i),
        i.json({
          ok: !0,
        }));
    }),
    t.post("/api/setup", (n, i) => {
      n.user || w(401, "Connexion requise");
      let s = String(n.body.estName || "").trim(),
        r = String(n.body.name || n.user.name || "").trim();
      (!s || !r) && w(400, "Nom et nom de l'\xE9tablissement obligatoires");
      let addr = String(n.body.address || "").trim(),
        work = String(n.body.work_country || "");
      (!addr || !Object.hasOwn(WEEK_HOURS, work)) && w(400, "Adresse et pays de l'établissement obligatoires");
      let o = si(() => {
        C("UPDATE users SET name = ? WHERE id = ?", r.slice(0, 60), n.user.id);
        let c = C(
            "INSERT INTO establishments (name, address, settings, plan, sub_status, trial_ends, created_at, wanted_period, country) VALUES (?,?,?,?,?,?,?,?,?)",
            s.slice(0, 80),
            addr.slice(0, 200),
            JSON.stringify({ ...qi, work_country: work, contract_hours: WEEK_HOURS[work] }),
            n.body.plan === "essentiel" ? "essentiel" : "pro", // l'offre choisie, active après le paiement
            "unpaid",
            null,
            Date.now(),
            n.body.period === "year" ? "year" : "month",
            n.body.country === "FR" ? "FR" : "CH",
          ),
          l = Number(c.lastInsertRowid);
        return (
          C(
            "INSERT INTO members (est_id, user_id, role, post, created_at) VALUES (?,?,?,?,?)",
            l,
            n.user.id,
            "owner",
            "",
            Date.now(),
          ),
          Ec(l),
          l
        );
      });
      (C("UPDATE sessions SET est_id = ? WHERE token = ?", o, n.sid),
        i.json({
          ok: !0,
        }));
    }),
    t.post("/api/profile", (n, i) => {
      n.user || w(401, "Connexion requise");
      let s = String(n.body.name || "").trim();
      (s || w(400, "Nom obligatoire"),
        C("UPDATE users SET name = ? WHERE id = ?", s.slice(0, 60), n.user.id),
        i.json({
          ok: !0,
        }));
    }),
    t.post("/api/me/pin", (n, i) => {
      let s = F(n, [], {
        billing: !0,
      });
      (n.tablet && w(403, "Impossible depuis la tablette"),
        C("UPDATE members SET pin_hash = ? WHERE id = ?", nr(n.body.pin), s.id),
        i.json({
          ok: !0,
        }));
    }),
    t.post("/api/switch", (n, i) => {
      n.user || w(401, "Connexion requise");
      let s = O(
        "SELECT * FROM members WHERE user_id = ? AND est_id = ? AND active = 1",
        n.user.id,
        Number(n.body.est_id),
      );
      (s || w(404, "\xC9tablissement introuvable"),
        C("UPDATE sessions SET est_id = ? WHERE token = ?", s.est_id, n.sid),
        i.json({
          ok: !0,
        }));
    }),
    t.get("/api/invite/:token", (n, i) => {
      let s = O(
        `SELECT i.*, e.name est_name, u.name by_name FROM invites i JOIN establishments e ON e.id = i.est_id
      LEFT JOIN members m ON m.id = i.invited_by LEFT JOIN users u ON u.id = m.user_id WHERE i.token = ?`,
        n.params.token,
      );
      (s || w(404, "Invitation introuvable ou expir\xE9e"),
        i.json({
          est_name: s.est_name,
          role: s.role,
          post: s.post,
          by: s.by_name,
        }));
    }),
    t.post("/api/team/invite", async (n, i) => {
      let s = F(n, V),
        r = n.body.role || "employee";
      (["owner", "manager", "employee", "extra", "hr"].includes(r) || w(400, "R\xF4le inconnu"),
        ["owner", "manager", "hr"].includes(r) &&
          s.role !== "owner" &&
          w(403, "Seul le g\xE9rant peut inviter ce r\xF4le"),
        checkSeat(n.est.id, r));
      let o = Cn(12);
      C(
        "INSERT INTO invites (token, est_id, role, post, invited_by, created_at) VALUES (?,?,?,?,?,?)",
        o,
        n.est.id,
        r,
        String(n.body.post || ""),
        s.id,
        Date.now(),
      );
      let c = `${hr(n)}/#/rejoindre/${o}`;
      ((n.body.phone || n.body.email) &&
        (await sendTo(loginId(n.body), `Rejoignez ${n.est.name} sur Rushly`, `${s.name} vous invite sur Rushly (${n.est.name}) : ${c}`)),
        i.json({
          link: c,
          qr: await pc.default.toString(c, {
            type: "svg",
            margin: 1,
          }),
        }));
    }),
    t.get("/api/team", (n, i) => {
      F(n, [...V, "hr"]);
      let s = to(n.est.id),
        r = M(
          `SELECT m.id, m.role, m.post, m.favorite, m.active, m.weekly_hours, (m.pin_hash IS NOT NULL) has_pin, u.name, u.phone
      FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ? ORDER BY m.active DESC, u.name`,
          n.est.id,
        );
      i.json(
        r.map((o) => ({
          ...o,
          status: s[o.id] ? (s[o.id].break_start ? "pause" : "present") : "off",
        })),
      );
    }),
    t.patch("/api/team/:id", (n, i) => {
      let s = F(n, V),
        r = O("SELECT * FROM members WHERE id = ? AND est_id = ?", Number(n.params.id), n.est.id);
      r || w(404, "Membre introuvable");
      let o = n.body;
      (o.role !== void 0 &&
        o.role !== r.role &&
        (s.role !== "owner" && w(403, "Seul le g\xE9rant change les r\xF4les"),
        ["owner", "manager", "employee", "extra", "hr"].includes(o.role) || w(400, "R\xF4le inconnu"),
        r.role === "owner" &&
          O("SELECT COUNT(*) n FROM members WHERE est_id = ? AND role = 'owner' AND active = 1", n.est.id).n <
            2 &&
          w(400, "Il faut garder au moins un g\xE9rant"),
        r.active && checkSeat(n.est.id, o.role, r.id),
        C("UPDATE members SET role = ? WHERE id = ?", o.role, r.id)),
        o.post !== void 0 && C("UPDATE members SET post = ? WHERE id = ?", String(o.post), r.id),
        o.pin && C("UPDATE members SET pin_hash = ? WHERE id = ?", nr(o.pin), r.id),
        o.active !== void 0 &&
          (r.role === "owner" && !o.active && w(400, "Impossible de retirer un g\xE9rant"),
          o.active && !r.active && checkSeat(n.est.id, o.role ?? r.role, r.id),
          C("UPDATE members SET active = ? WHERE id = ?", o.active ? 1 : 0, r.id)),
        o.favorite !== void 0 && C("UPDATE members SET favorite = ? WHERE id = ?", o.favorite ? 1 : 0, r.id),
        o.weekly_hours !== void 0 &&
          C(
            "UPDATE members SET weekly_hours = ? WHERE id = ?",
            o.weekly_hours === null || o.weekly_hours === "" ? null : Math.max(0, Math.min(60, Number(o.weekly_hours) || 0)),
            r.id,
          ),
        o.name && C("UPDATE users SET name = ? WHERE id = ?", String(o.name).slice(0, 60), r.user_id),
        i.json({
          ok: !0,
        }));
    }),
    t.post("/api/tablet/enable", (n, i) => {
      F(n, V);
      let s = n.est.id;
      (Bn(n, i),
        _r(i, {
          estId: s,
          kind: "tablet",
        }),
        i.json({
          ok: !0,
        }));
    }),
    t.post("/api/tablet/exit", (n, i) => {
      n.tablet || w(400, "Pas en mode tablette");
      let s = O(
        "SELECT * FROM members WHERE id = ? AND est_id = ? AND active = 1",
        Number(n.body.member_id),
        n.est.id,
      );
      ((!s || !V.includes(s.role)) && w(403, "Seul un manager peut quitter le mode tablette"),
        bi(s, n.body.pin),
        Bn(n, i),
        i.json({
          ok: !0,
        }));
    }),
    t.get("/api/tablet/board", (n, i) => {
      n.tablet || w(403, "R\xE9serv\xE9 \xE0 la tablette");
      let s = to(n.est.id),
        r = M(
          `SELECT m.id, m.role, m.post, u.name FROM members m JOIN users u ON u.id = m.user_id
      WHERE m.est_id = ? AND m.active = 1 AND m.role != 'hr' ORDER BY u.name`,
          n.est.id,
        );
      i.json(
        r.map((o) => {
          let c = s[o.id];
          return {
            ...o,
            status: c ? (c.break_start ? "pause" : "present") : "off",
            since: c?.in_at || null,
          };
        }),
      );
    }),
    t.post("/api/tablet/actor", (n, i) => {
      n.tablet || w(403, "R\xE9serv\xE9 \xE0 la tablette");
      let s = O(
        "SELECT * FROM members WHERE id = ? AND est_id = ? AND active = 1",
        Number(n.body.member_id),
        n.est.id,
      );
      (s || w(404, "Membre introuvable"), bi(s, n.body.pin));
      let r = Cn();
      (C(
        "INSERT INTO sessions (token, est_id, kind, member_id, expires, created_at) VALUES (?,?,'actor',?,?,?)",
        r,
        n.est.id,
        s.id,
        Date.now() + 5 * 6e4,
        Date.now(),
      ),
        i.json({
          actor: r,
        }));
    }),
    t.get("/api/settings", (n, i) => {
      F(n, V, {
        billing: !0,
      });
      let s = n.est;
      i.json({
        name: s.name,
        address: s.address,
        lat: s.lat,
        lng: s.lng,
        radius_m: s.radius_m,
        geo_required: !!s.geo_required,
        settings: Ne(s),
        wifi: !!s.wifi_ip,
        on_wifi: !!s.wifi_ip && s.wifi_ip === n.ip,
      });
    }),
    t.post("/api/settings/wifi", (n, i) => {
      (F(n, V, {
        billing: !0,
      }),
        C("UPDATE establishments SET wifi_ip = ? WHERE id = ?", n.body.clear ? null : n.ip, n.est.id),
        i.json({
          ok: !0,
        }));
    }),
    t.put("/api/settings", (n, i) => {
      F(n, V, {
        billing: !0,
      });
      let s = n.body,
        r = {
          ...Ne(n.est),
          ...(s.settings || {}),
        };
      (!Array.isArray(r.services) || !r.services.length) && w(400, "Au moins un service est n\xE9cessaire");
      for (let o of r.services)
        (!o.id || !/^\d\d:\d\d$/.test(o.start) || !/^\d\d:\d\d$/.test(o.end)) &&
          w(400, "Horaires de service invalides");
      (C(
        "UPDATE establishments SET name = ?, address = ?, lat = ?, lng = ?, radius_m = ?, geo_required = ?, settings = ? WHERE id = ?",
        String(s.name || n.est.name).slice(0, 80),
        String(s.address ?? n.est.address).slice(0, 200),
        s.lat ?? null,
        s.lng ?? null,
        Number(s.radius_m) || 150,
        s.geo_required ? 1 : 0,
        JSON.stringify(r),
        n.est.id,
      ),
        i.json({
          ok: !0,
        }));
    }),
    t.get("/api/notifications", (n, i) => {
      let s = F(n, [], {
        billing: !0,
      });
      i.json(M("SELECT * FROM notifications WHERE member_id = ? ORDER BY at DESC LIMIT 60", s.id));
    }),
    t.post("/api/notifications/read", (n, i) => {
      let s = F(n, [], {
        billing: !0,
      });
      (C("UPDATE notifications SET read = 1 WHERE member_id = ?", s.id),
        i.json({
          ok: !0,
        }));
    }),
    t.post("/api/push/subscribe", (n, i) => {
      let s = F(n, [], {
        billing: !0,
      });
      n.tablet && w(400, "Pas de notifications sur la tablette partag\xE9e");
      let r = n.body.subscription;
      ((!r?.endpoint?.startsWith("https://") || !r.keys) && w(400, "Abonnement invalide"),
        C(
          "INSERT OR REPLACE INTO push_subs (endpoint, member_id, keys) VALUES (?,?,?)",
          r.endpoint,
          s.id,
          JSON.stringify(r.keys),
        ),
        i.json({
          ok: !0,
        }));
    }),
    t.get("/api/files/:id", (n, i) => {
      let s = ci(Number(n.params.id));
      s || w(404, "Fichier introuvable");
      let r = n.member,
        o = !1;
      (s.kind === "doc"
        ? (o =
            (n.user && !n.tablet && n.user.id === s.owner_user) ||
            (r &&
              ["owner", "hr"].includes(r.role) &&
              !!O("SELECT 1 FROM members WHERE user_id = ? AND est_id = ?", s.owner_user, r.est_id)))
        : (o = !!n.est && s.est_id === n.est.id && (!!r || n.tablet)),
        o || w(403, "Acc\xE8s refus\xE9"),
        i.set("Content-Type", s.mime),
        i.set("Cache-Control", "private, max-age=3600"),
        i.set("Content-Disposition", `${n.query.dl ? "attachment" : "inline"}; filename="${s.name}"`),
        i.send(s.data));
    }));
  // Le paiement (Whop) n'existe que dans la version PHP, celle qui est en ligne.
  (t.post("/api/billing/checkout", (n, i) => {
    let s = F(n, ["owner"], { billing: !0 }) && n.est;
    ["active", "free"].includes(s.sub_status) && w(400, "Votre abonnement est d\xE9j\xE0 actif");
    w(503, "Le paiement en ligne sera bient\xF4t disponible");
  }),
    t.post("/api/billing/portal", (n, i) => {
      F(n, ["owner"], { billing: !0 });
      w(400, "G\xE9rez votre abonnement depuis l'e-mail de confirmation envoy\xE9 par Whop");
    }),
    t.post("/api/whop/webhook", (n, i) => i.status(400).send("bad signature")));
}
var pc, dc, hr, uc, eo, to;
// ---- Tr
pc = { default: QRCode };
((dc = 864e5), (hr = (t) => process.env.APP_URL || `${t.protocol}://${t.get("host")}`), (uc = new Map()));
eo = new Map();
to = (t) => {
  let e = {};
  for (let n of M("SELECT * FROM punches WHERE est_id = ? AND status = 'open'", t)) e[n.member_id] = n;
  return e;
};
function gc(t, e) {
  let n = (new Date(e.start).getDay() + 6) % 7;
  return t.active && t.days[n] === "1" && (t.services === "all" || t.services.split(",").includes(e.id));
}
function vc(t, e, n) {
  let i = (c) => {
      if (!c) return null;
      let l = oi(e.date, c);
      return (l < e.start - 216e5 && (l += bc), l);
    },
    s = i(n.before_time),
    r = C(
      "INSERT INTO checklists (est_id, service_key, template_id, title, zone, kind, before_at, after_at) VALUES (?,?,?,?,?,?,?,?)",
      t.id,
      e.key,
      n.id,
      n.title,
      n.zone,
      n.kind,
      s,
      i(n.after_time),
    ),
    o = Number(r.lastInsertRowid);
  JSON.parse(n.items).forEach((c, l) =>
    C(
      "INSERT INTO tasks (est_id, service_key, checklist_id, position, title, post, due_at, photo_required, min_sec, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
      t.id,
      e.key,
      o,
      l,
      c.label,
      ro(n.zone),
      s,
      c.photo ? 1 : 0,
      Math.max(0, Math.min(3600, Number(c.min_sec) || 0)),
      Date.now(),
    ),
  );
}
function gi(t, e) {
  if (O("SELECT 1 FROM generated WHERE est_id = ? AND service_key = ?", t.id, e)) return;
  let n = cn(t, e);
  si(() => {
    C("INSERT INTO generated (est_id, service_key) VALUES (?,?)", t.id, e);
    for (let i of M("SELECT * FROM templates WHERE est_id = ? AND active = 1", t.id)) gc(i, n) && vc(t, n, i);
  });
}
function io(t, e) {
  return e.role !== "extra" || t.shift?.state === "active";
}
function so(t, e, n) {
  return M(
    `SELECT c.*, COUNT(t.id) total, COALESCE(SUM(t.done_at IS NOT NULL), 0) done, MAX(t.done_at) last_done
    FROM checklists c LEFT JOIN tasks t ON t.checklist_id = c.id WHERE c.est_id = ? AND c.service_key = ? GROUP BY c.id ORDER BY COALESCE(c.before_at, c.after_at, 0), c.id`,
    t.id,
    e,
  ).filter(n || (() => !0));
}
function _c(t, e) {
  let n = $e(t.id),
    i = M(
      "SELECT * FROM incidents WHERE est_id = ? AND status = 'ouvert' ORDER BY urgent DESC, created_at",
      t.id,
    ).map((s) => ({
      type: "incident",
      id: s.id,
      title: s.title,
      sub: `Incident ouvert \xB7 ${s.category}`,
      urgent: !!s.urgent,
      last:
        O("SELECT text FROM incident_events WHERE incident_id = ? ORDER BY at DESC LIMIT 1", s.id)?.text ||
        "",
    }));
  for (let s of M(
    "SELECT * FROM tasks WHERE est_id = ? AND service_key = ? AND checklist_id IS NULL AND done_at IS NULL",
    t.id,
    e,
  ))
    i.push({
      type: "task",
      id: s.id,
      title: s.title,
      sub: `T\xE2che non faite \xB7 ${s.assignee_id ? n[s.assignee_id] : s.post}`,
    });
  for (let s of so(t, e, (r) => r.done < r.total)) {
    let r = s.total - s.done;
    i.push({
      type: "checklist",
      id: s.id,
      title: s.title,
      sub: `Checklist \xB7 ${r} point${r > 1 ? "s" : ""} non fait${r > 1 ? "s" : ""} \xB7 ${s.zone}`,
    });
  }
  return i;
}
function hc(t, e) {
  let n = Fe(t),
    i = O(
      "SELECT * FROM handovers WHERE est_id = ? AND published_at IS NOT NULL AND service_key != ? ORDER BY published_at DESC LIMIT 1",
      t.id,
      n.key,
    );
  if (!i) return null;
  let s = $e(t.id),
    r = cn(t, i.service_key),
    o = JSON.parse(i.auto).map((p) =>
      p.type === "incident"
        ? {
            ...p,
            resolved: O("SELECT status FROM incidents WHERE id = ?", p.id)?.status === "r\xE9solu",
          }
        : p,
    ),
    c = M("SELECT member_id, at FROM handover_reads WHERE handover_id = ? ORDER BY at", i.id).map((p) => ({
      name: s[p.member_id],
      at: p.at,
      member_id: p.member_id,
    })),
    l = JSON.parse(i.sections);
  return {
    id: i.id,
    service_name: r.name,
    date: r.date,
    author: s[i.author_id],
    published_at: i.published_at,
    sections: l,
    auto: o,
    reads: c,
    read: !!c.find((p) => p.member_id === e.id),
    points: o.length + Object.values(l).filter((p) => p && p.trim()).length,
  };
}
function Tc(t) {
  let e = rr(t.id).length;
  return M("SELECT * FROM infos WHERE est_id = ? AND date = ? ORDER BY created_at DESC", t.id, fe()).map(
    (n) => ({
      ...n,
      reads: O("SELECT COUNT(*) n FROM info_reads WHERE info_id = ?", n.id).n,
      staff: e,
    }),
  );
}
function Ic(t) {
  (t.get("/api/home", (i, s) => {
    let r = F(i),
      o = i.est,
      c = serviceFor(i);
    needShift(i, r);
    gi(o, c.key);
    let l = Date.now(),
      p = V.includes(r.role),
      u = $e(o.id),
      f = M(
        "SELECT * FROM tasks WHERE est_id = ? AND service_key = ? AND done_at IS NULL AND due_at < ? ORDER BY due_at",
        o.id,
        c.key,
        l,
      )
        .filter((h) => !h.checklist_id && (p || mc(h, r)))
        .slice(0, 5)
        .map((h) => ({
          ...h,
          who: h.assignee_id ? u[h.assignee_id] : `Poste ${h.post}`,
        })),
      T = M(
        "SELECT * FROM incidents WHERE est_id = ? AND status = 'ouvert' ORDER BY urgent DESC, created_at DESC",
        o.id,
      );
    s.json({
      service: c,
      present: O("SELECT COUNT(*) n FROM punches WHERE est_id = ? AND status = 'open'", o.id).n,
      staff: O(
        "SELECT COUNT(*) n FROM members WHERE est_id = ? AND active = 1 AND role IN ('manager','employee')",
        o.id,
      ).n,
      incidents: T.slice(0, 3),
      incidents_total: T.length,
      late: f,
      checklists: so(o, c.key, (h) => p || xn(r).includes(ro(h.zone))),
      handover: hc(o, r),
      infos: Tc(o),
      pending_punches: p
        ? O("SELECT COUNT(*) n FROM punches WHERE est_id = ? AND status = 'pending'", o.id).n
        : 0,
      ...H.homeExtras(i, r),
      hygiene:
        Rt(o) === "pro"
          ? {
              total: O("SELECT COUNT(*) n FROM equipment WHERE est_id = ? AND active = 1", o.id).n,
              done: O(
                "SELECT COUNT(DISTINCT r.equipment_id) n FROM readings r JOIN equipment e ON e.id = r.equipment_id WHERE r.est_id = ? AND r.service_key = ? AND e.active = 1",
                o.id,
                c.key,
              ).n,
            }
          : null,
    });
  }),
    t.get("/api/tasks", (i, s) => {
      let r = F(i),
        o = i.est,
        c = serviceFor(i);
      if ((gi(o, c.key), !io(i, r)))
        return s.json({
          service: c,
          hidden: !0,
          late: [],
          checklists: [],
          todo: [],
          done: [],
        });
      let l = i.query.scope || "mine",
        p = $e(o.id),
        u = Date.now(),
        f = (b) => l !== "mine" || mc(b, r),
        T = M(
          "SELECT * FROM tasks WHERE est_id = ? AND service_key = ? AND checklist_id IS NULL ORDER BY due_at",
          o.id,
          c.key,
        )
          .filter(f)
          .map((b) => ({
            ...b,
            who: b.assignee_id ? p[b.assignee_id] : b.post,
            done_name: p[b.done_by],
          })),
        h = so(o, c.key, (b) => l !== "mine" || xn(r).includes(ro(b.zone)));
      s.json({
        service: c,
        late: T.filter((b) => !b.done_at && b.due_at && b.due_at < u),
        checklists: l === "done" ? h.filter((b) => b.total && b.done === b.total) : h,
        todo: T.filter((b) => !b.done_at && !(b.due_at && b.due_at < u)),
        done: T.filter((b) => b.done_at),
      });
    }),
    t.get("/api/checklists/:id", (i, s) => {
      let me = F(i);
      needShift(i, me);
      let r = O("SELECT * FROM checklists WHERE id = ? AND est_id = ?", Number(i.params.id), i.est.id);
      r || w(404, "Checklist introuvable");
      H.markChecklistOpen(r.id, me);
      let o = $e(i.est.id);
      s.json({
        ...r,
        pace: H.paceInfo(i.est, me, r),
        now: Date.now(),
        items: M(
          "SELECT * FROM tasks WHERE checklist_id = ? ORDER BY (done_at IS NOT NULL), position",
          r.id,
        ).map((c) => ({
          ...c,
          done_name: o[c.done_by],
        })),
      });
    }),
    t.post("/api/tasks", (i, s) => {
      let r = F(i, V),
        o = i.body,
        c = i.est,
        l = Fe(c),
        p = String(o.title || "")
          .trim()
          .slice(0, 140);
      p || w(400, "Titre obligatoire");
      let u = o.assignee_id
          ? O("SELECT id FROM members WHERE id = ? AND est_id = ?", Number(o.assignee_id), c.id)
          : null,
        f = u ? "" : String(o.post || "");
      (!u && !f && w(400, "Choisissez un poste ou une personne"), gi(c, l.key));
      let T = C(
          "INSERT INTO tasks (est_id, service_key, title, post, assignee_id, due_at, priority, photo_required, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
          c.id,
          l.key,
          p,
          f,
          u?.id || null,
          Number(o.due_at) || null,
          o.priority === "haute" ? "haute" : "normale",
          o.photo_required ? 1 : 0,
          r.id,
          Date.now(),
        ),
        h = u ? [u.id] : Ls(c.id, f);
      (be(
        h.filter((b) => b !== r.id),
        {
          title: "Nouvelle t\xE2che",
          body: p,
          url: "/#/taches",
        },
      ),
        s.json({
          id: Number(T.lastInsertRowid),
        }));
    }),
    t.post("/api/tasks/:id/toggle", (i, s) => {
      let r = F(i);
      io(i, r) || w(403, "Les t\xE2ches s'ouvrent 1 h avant votre service");
      let o = O("SELECT * FROM tasks WHERE id = ? AND est_id = ?", Number(i.params.id), i.est.id);
      if ((o || w(404, "T\xE2che introuvable"), o.done_at))
        (o.done_by !== r.id &&
          !V.includes(r.role) &&
          w(403, "Seule la personne qui a coch\xE9 peut d\xE9cocher"),
          C("UPDATE tasks SET done_at = NULL, done_by = NULL, photo_file = NULL WHERE id = ?", o.id));
      else {
        o.photo_required && !i.body.photo && w(400, "Photo de preuve demand\xE9e");
        H.paceCheck(i, r, o);
        let c = i.body.photo
          ? yt({
              estId: i.est.id,
              kind: "photo",
              dataUrl: i.body.photo,
              name: `tache-${o.id}.jpg`,
            })
          : null;
        C(
          "UPDATE tasks SET done_at = ?, done_by = ?, photo_file = ? WHERE id = ?",
          Date.now(),
          r.id,
          c,
          o.id,
        );
      }
      s.json({
        ok: !0,
        done: !o.done_at,
        points: Ne(i.est).points_enabled ? H.monthPoints(i.est.id, r.id) : null,
      });
    }),
    t.get("/api/templates", (i, s) => {
      (F(i, V),
        s.json(
          M(
            "SELECT * FROM templates WHERE est_id = ? AND active = 1 ORDER BY kind, zone, title",
            i.est.id,
          ).map((r) => ({
            ...r,
            items: JSON.parse(r.items),
          })),
        ));
    }));
  let e = (i, s) => {
    F(i, V);
    let r = i.body,
      o = String(r.title || "")
        .trim()
        .slice(0, 80),
      c = (r.items || [])
        .map((T) => ({
          label: String(T.label || "")
            .trim()
            .slice(0, 140),
          photo: !!T.photo,
          min_sec: Math.max(0, Math.min(3600, Math.round(Number(T.min_sec) || 0))),
        }))
        .filter((T) => T.label);
    ((!o || !c.length) && w(400, "Titre et au moins un point obligatoires"),
      /^[01]{7}$/.test(r.days || "") || w(400, "Jours invalides"));
    let l = (T) => (T && /^\d\d:\d\d$/.test(T) ? T : null),
      p = [
        o,
        String(r.zone || "Salle"),
        r.kind === "nettoyage" ? "nettoyage" : "service",
        r.days,
        String(r.services || "all"),
        l(r.before_time),
        l(r.after_time),
        JSON.stringify(c),
      ];
    s
      ? (O("SELECT 1 FROM templates WHERE id = ? AND est_id = ?", s, i.est.id) ||
          w(404, "Mod\xE8le introuvable"),
        C(
          "UPDATE templates SET title = ?, zone = ?, kind = ?, days = ?, services = ?, before_time = ?, after_time = ?, items = ? WHERE id = ?",
          ...p,
          s,
        ))
      : (s = Number(
          C(
            "INSERT INTO templates (title, zone, kind, days, services, before_time, after_time, items, est_id, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
            ...p,
            i.est.id,
            Date.now(),
          ).lastInsertRowid,
        ));
    let u = Fe(i.est),
      f = O("SELECT * FROM templates WHERE id = ?", s);
    return (
      O("SELECT 1 FROM generated WHERE est_id = ? AND service_key = ?", i.est.id, u.key) &&
        gc(f, u) &&
        !O("SELECT 1 FROM checklists WHERE template_id = ? AND service_key = ?", s, u.key) &&
        vc(i.est, u, f),
      s
    );
  };
  (t.post("/api/templates", (i, s) =>
    s.json({
      id: e(i),
    }),
  ),
    t.put("/api/templates/:id", (i, s) =>
      s.json({
        id: e(i, Number(i.params.id)),
      }),
    ),
    t.delete("/api/templates/:id", (i, s) => {
      (F(i, V),
        C("UPDATE templates SET active = 0 WHERE id = ? AND est_id = ?", Number(i.params.id), i.est.id),
        s.json({
          ok: !0,
        }));
    }),
    t.get("/api/infos", (i, s) => {
      (F(i), s.json(Tc(i.est)));
    }),
    t.post("/api/infos", (i, s) => {
      let r = F(i, V),
        o = String(i.body.text || "")
          .trim()
          .slice(0, 200);
      ((!o || !zE.includes(i.body.kind)) && w(400, "Type et message obligatoires"),
        C(
          "INSERT INTO infos (est_id, date, kind, text, created_by, created_at) VALUES (?,?,?,?,?,?)",
          i.est.id,
          fe(),
          i.body.kind,
          o,
          r.id,
          Date.now(),
        ),
        s.json({
          ok: !0,
        }));
    }),
    t.delete("/api/infos/:id", (i, s) => {
      (F(i, V),
        C("DELETE FROM infos WHERE id = ? AND est_id = ?", Number(i.params.id), i.est.id),
        s.json({
          ok: !0,
        }));
    }),
    t.post("/api/infos/read", (i, s) => {
      let r = F(i);
      for (let o of (i.body.ids || []).slice(0, 50))
        C(
          "INSERT OR IGNORE INTO info_reads (info_id, member_id) SELECT id, ? FROM infos WHERE id = ? AND est_id = ?",
          r.id,
          Number(o),
          i.est.id,
        );
      s.json({
        ok: !0,
      });
    }),
    t.get("/api/incidents", (i, s) => {
      needShift(i, F(i));
      let r = $e(i.est.id),
        o = (c) => ({
          ...c,
          by: r[c.created_by],
          resolved_name: r[c.resolved_by],
        });
      s.json({
        open: M(
          "SELECT * FROM incidents WHERE est_id = ? AND status = 'ouvert' ORDER BY urgent DESC, created_at DESC",
          i.est.id,
        ).map(o),
        resolved: M(
          "SELECT * FROM incidents WHERE est_id = ? AND status = 'r\xE9solu' AND resolved_at > ? ORDER BY resolved_at DESC",
          i.est.id,
          Date.now() - 12 * 36e5,
        ).map(o),
      });
    }),
    t.get("/api/incidents/:id", (i, s) => {
      let r = F(i),
        o = O("SELECT * FROM incidents WHERE id = ? AND est_id = ?", Number(i.params.id), i.est.id);
      o || w(404, "Incident introuvable");
      let c = $e(i.est.id);
      (V.includes(r.role) &&
        o.status === "ouvert" &&
        o.created_by !== r.id &&
        !O("SELECT 1 FROM incident_events WHERE incident_id = ? AND text LIKE 'Vu par%'", o.id) &&
        C(
          "INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)",
          o.id,
          r.id,
          Date.now(),
          `Vu par ${r.name} (manager)`,
        ),
        s.json({
          ...o,
          by: c[o.created_by],
          resolved_name: c[o.resolved_by],
          events: M("SELECT * FROM incident_events WHERE incident_id = ? ORDER BY at", o.id).map((l) => ({
            ...l,
            name: c[l.member_id],
          })),
        }));
    }),
    t.post("/api/incidents", (i, s) => {
      let r = F(i),
        o = i.body;
      XE.includes(o.category) || w(400, "Cat\xE9gorie obligatoire");
      let c = String(o.title || "")
        .trim()
        .slice(0, 120);
      c || w(400, "Titre obligatoire");
      let l = serviceFor(i),
        p = o.photo
          ? yt({
              estId: i.est.id,
              kind: "photo",
              dataUrl: o.photo,
              name: "incident.jpg",
            })
          : null,
        u = Number(
          C(
            "INSERT INTO incidents (est_id, service_key, category, title, description, photo_file, urgent, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?)",
            i.est.id,
            l.key,
            o.category,
            c,
            String(o.description || "").slice(0, 1e3),
            p,
            o.urgent ? 1 : 0,
            r.id,
            Date.now(),
          ).lastInsertRowid,
        );
      (C(
        "INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)",
        u,
        r.id,
        Date.now(),
        `Signal\xE9 par ${r.name}${o.urgent ? " \xB7 urgent" : ""}`,
      ),
        o.urgent &&
          be(
            it(i.est.id).filter((f) => f !== r.id),
            {
              title: `Incident urgent \xB7 ${o.category}`,
              body: `${c} (${r.name})`,
              url: `/#/incidents/${u}`,
            },
          ),
        s.json({
          id: u,
        }));
    }),
    t.post("/api/incidents/:id/note", (i, s) => {
      let r = F(i),
        o = O("SELECT * FROM incidents WHERE id = ? AND est_id = ?", Number(i.params.id), i.est.id),
        c = String(i.body.text || "")
          .trim()
          .slice(0, 300);
      ((!o || !c) && w(400, "Note vide"),
        C(
          "INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)",
          o.id,
          r.id,
          Date.now(),
          `Note : ${c}`,
        ),
        s.json({
          ok: !0,
        }));
    }),
    t.post("/api/incidents/:id/resolve", (i, s) => {
      let r = F(i, [...Zs, "extra"]);
      needShift(i, r);
      let o = O("SELECT * FROM incidents WHERE id = ? AND est_id = ?", Number(i.params.id), i.est.id);
      o || w(404, "Incident introuvable");
      let c = String(i.body.resolution || "")
        .trim()
        .slice(0, 300);
      (c || w(400, "Note de r\xE9solution obligatoire"),
        C(
          "UPDATE incidents SET status = 'r\xE9solu', resolution = ?, resolved_by = ?, resolved_at = ? WHERE id = ?",
          c,
          r.id,
          Date.now(),
          o.id,
        ),
        C(
          "INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)",
          o.id,
          r.id,
          Date.now(),
          `R\xE9solu : ${c}`,
        ),
        s.json({
          ok: !0,
        }));
    }),
    t.get("/api/handover/draft", (i, s) => {
      F(i, V);
      let r = i.est,
        o = Fe(r);
      gi(r, o.key);
      let c = O("SELECT * FROM handovers WHERE est_id = ? AND service_key = ?", r.id, o.key);
      s.json({
        service: o,
        next_name: o.next?.name || "",
        sections: c ? JSON.parse(c.sections) : {},
        auto: _c(r, o.key),
        published_at: c?.published_at || null,
        author: c ? $e(r.id)[c.author_id] : null,
      });
    }));
  let n = (i, s) => {
    let r = F(i, V),
      o = i.est,
      c = Fe(o),
      l = Object.fromEntries(KE.map((u) => [u, String(i.body.sections?.[u] || "").slice(0, 1e3)])),
      p = JSON.stringify(_c(o, c.key));
    if (
      (C(
        `INSERT INTO handovers (est_id, service_key, author_id, sections, auto, created_at) VALUES (?,?,?,?,?,?)
      ON CONFLICT(est_id, service_key) DO UPDATE SET sections = excluded.sections, author_id = excluded.author_id, auto = excluded.auto`,
        o.id,
        c.key,
        r.id,
        JSON.stringify(l),
        p,
        Date.now(),
      ),
      s)
    ) {
      let u = O("SELECT * FROM handovers WHERE est_id = ? AND service_key = ?", o.id, c.key);
      (C("UPDATE handovers SET published_at = ? WHERE id = ?", Date.now(), u.id),
        C("DELETE FROM handover_reads WHERE handover_id = ?", u.id),
        be(
          rr(o.id).filter((f) => f !== r.id),
          {
            title: `Passation du service ${c.name.toLowerCase()} publi\xE9e`,
            body: `Par ${r.name}`,
            url: "/#/passation",
          },
        ));
    }
  };
  (t.put("/api/handover/draft", (i, s) => {
    (n(i, !1),
      s.json({
        ok: !0,
      }));
  }),
    t.post("/api/handover/publish", (i, s) => {
      (n(i, !0),
        s.json({
          ok: !0,
        }));
    }),
    t.get("/api/handover/latest", (i, s) => {
      let r = F(i);
      needShift(i, r);
      s.json(hc(i.est, r));
    }),
    t.post("/api/handover/:id/read", (i, s) => {
      let r = F(i),
        o = O("SELECT id FROM handovers WHERE id = ? AND est_id = ?", Number(i.params.id), i.est.id);
      (o || w(404, "Passation introuvable"),
        C(
          "INSERT OR IGNORE INTO handover_reads (handover_id, member_id, at) VALUES (?,?,?)",
          o.id,
          r.id,
          Date.now(),
        ),
        s.json({
          ok: !0,
        }));
    }),
    t.get("/api/history", (i, s) => {
      F(i, V);
      let r = i.est,
        o = $e(r.id),
        c = Math.min(Number(i.query.days) || 7, 90),
        l = Date.now() - c * bc,
        p = i.query.type || "all",
        u = [],
        f = (h) => p === "all" || p === h,
        T = (h) => cn(r, h).name.toLowerCase();
      if (f("incidents"))
        for (let h of M("SELECT * FROM incidents WHERE est_id = ? AND created_at > ?", r.id, l))
          u.push({
            type: "incident",
            at: h.created_at,
            ok: h.status === "r\xE9solu",
            title: h.title,
            sub:
              h.status === "r\xE9solu"
                ? `Incident r\xE9solu par ${o[h.resolved_by] || "?"} \xB7 \xAB ${h.resolution} \xBB`
                : `Incident ouvert \xB7 ${h.category}${h.urgent ? " \xB7 urgent" : ""}`,
          });
      if (f("handovers"))
        for (let h of M("SELECT * FROM handovers WHERE est_id = ? AND published_at > ?", r.id, l))
          u.push({
            type: "handover",
            at: h.published_at,
            title: `Passation du ${T(h.service_key)}`,
            sub: `${o[h.author_id]} \xB7 lue par ${O("SELECT COUNT(*) n FROM handover_reads WHERE handover_id = ?", h.id).n}`,
          });
      if (f("tasks"))
        for (let h of M(
          `SELECT c.service_key, COUNT(*) n, SUM(x.done = x.total) complete, MAX(x.last) last FROM checklists c
        JOIN (SELECT checklist_id, COUNT(*) total, SUM(done_at IS NOT NULL) done, MAX(COALESCE(done_at, created_at)) last FROM tasks GROUP BY checklist_id) x ON x.checklist_id = c.id
        WHERE c.est_id = ? AND x.last > ? GROUP BY c.service_key`,
          r.id,
          l,
        )) {
          let b = O(
            "SELECT COUNT(*) n FROM tasks WHERE est_id = ? AND service_key = ? AND due_at < COALESCE(done_at, ?)",
            r.id,
            h.service_key,
            Date.now(),
          ).n;
          u.push({
            type: "tasks",
            at: h.last,
            title: `Checklists ${T(h.service_key)}`,
            ok: h.complete === h.n,
            sub: `${h.complete} sur ${h.n} termin\xE9es${b ? ` \xB7 ${b} t\xE2che${b > 1 ? "s" : ""} en retard` : ""}`,
          });
        }
      if (f("readings")) {
        for (let h of M(
          "SELECT service_key, COUNT(*) n, SUM(out_of_range) bad, MAX(at) last FROM readings WHERE est_id = ? AND at > ? GROUP BY service_key",
          r.id,
          l,
        ))
          u.push({
            type: "readings",
            at: h.last,
            ok: !h.bad,
            title: "Relev\xE9s temp\xE9ratures",
            sub: `${h.n} relev\xE9${h.n > 1 ? "s" : ""} \xB7 ${h.bad ? `${h.bad} hors limites` : "tout dans les limites"}`,
          });
        for (let h of M(
          "SELECT r.*, e.name FROM readings r JOIN equipment e ON e.id = r.equipment_id WHERE r.est_id = ? AND r.at > ? AND r.out_of_range = 1",
          r.id,
          l,
        ))
          u.push({
            type: "readings",
            at: h.at,
            ok: !1,
            title: `${h.name} \xE0 ${String(h.value).replace(".", ",")} \xB0C`,
            sub: "Relev\xE9 hors limites \xB7 incident cr\xE9\xE9",
          });
        for (let h of M("SELECT * FROM receptions WHERE est_id = ? AND at > ?", r.id, l))
          u.push({
            type: "reception",
            at: h.at,
            ok: !!h.conform,
            title: `R\xE9ception ${h.supplier}`,
            sub: `${h.conform ? "Conforme" : "Refus\xE9e"} \xB7 ${String(h.temp).replace(".", ",")} \xB0C \xB7 ${o[h.member_id] || ""}`,
          });
      }
      s.json(u.sort((h, b) => b.at - h.at));
    }));
}
var bc, $e, ro, XE, KE, zE, mc;
// ---- br
((bc = 864e5),
  ($e = (t) =>
    Object.fromEntries(
      M("SELECT m.id, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.est_id = ?", t).map(
        (e) => [e.id, e.name],
      ),
    )),
  (ro = (t) => (t === "Terrasse" ? "Salle" : t)),
  (XE = ["Client", "Cuisine", "Bar", "Technique", "S\xE9curit\xE9"]),
  (KE = ["Clients", "Stock", "Technique", "R\xE9servations", "Divers"]),
  (zE = ["plat", "epuise", "allergie", "vip", "consigne"]));
mc = (t, e) => t.assignee_id === e.id || (!t.assignee_id && xn(e).includes(t.post));
function fn(t) {
  let e = O("SELECT sejour_na FROM doc_flags WHERE user_id = ?", t)?.sejour_na ?? 1,
    n = ["identite", "secu", "rib", "domicile", "contrat", ...(e ? [] : ["sejour"])],
    i = fe(),
    s = fe(Date.now() + 30 * Ht),
    r = M("SELECT * FROM documents WHERE user_id = ? ORDER BY uploaded_at DESC", t),
    o = (p) => r.some((u) => u.type === p && (!u.expires || u.expires >= i)),
    c = n.filter((p) => !o(p)),
    l = r.filter((p) => p.expires && p.expires >= i && p.expires <= s);
  return {
    complete: !c.length,
    count: n.length - c.length,
    total: n.length,
    missing: c.map((p) => Wt[p]),
    expiring: l,
    sejour_na: !!e,
    docs: r,
  };
}
function cf(t) {
  Rt(t.est) || w(402, "L'\xE9tablissement n'a pas d'abonnement actif");
}
function df(t, e, n, i) {
  let r = Math.PI / 180,
    o =
      Math.sin(((n - t) * r) / 2) ** 2 + Math.cos(t * r) * Math.cos(n * r) * Math.sin(((i - e) * r) / 2) ** 2;
  return 2 * 6371e3 * Math.asin(Math.sqrt(o));
}
function wc(t, e) {
  return M(
    "SELECT * FROM dispo_requests WHERE est_id = ? AND status != 'annul\xE9e' AND date >= ? ORDER BY date, start",
    t,
    fe(),
  ).filter((n) => n.mode === "all" || e.favorite);
}
function uo(t, e, n) {
  (C("UPDATE dispo_responses SET status = 'confirmed' WHERE id = ?", e.id),
    O("SELECT COUNT(*) n FROM dispo_responses WHERE request_id = ? AND status = 'confirmed'", t.id).n >=
      t.count && C("UPDATE dispo_requests SET status = 'pourvue' WHERE id = ?", t.id),
    be([e.member_id], {
      title: `Mission confirm\xE9e \xB7 ${mn(t.date)}`,
      body: `${t.start} \u2013 ${t.end} \xB7 ${t.post} \xB7 ${n.name}${n.address ? " \xB7 " + n.address : ""}${t.note ? " \xB7 " + t.note : ""}`,
      url: "/#/missions",
    }));
}
function uf(t, e) {
  if (
    O(
      "SELECT COUNT(*) n FROM dispo_responses WHERE request_id = ? AND status IN ('confirmed','pending')",
      t.id,
    ).n >= t.count
  )
    return;
  C("UPDATE dispo_requests SET status = 'ouverte' WHERE id = ?", t.id);
  let i = O(
    "SELECT * FROM dispo_responses WHERE request_id = ? AND status = 'waitlist' ORDER BY at LIMIT 1",
    t.id,
  );
  i &&
    (Ne(e).auto_accept_first_yes
      ? uo(t, i, e)
      : (C("UPDATE dispo_responses SET status = 'pending' WHERE id = ?", i.id),
        be(it(e.id), {
          title: "Extra \xE0 confirmer",
          body: `${$e(e.id)[i.member_id]} \xB7 ${mn(t.date)} ${t.start}`,
          url: `/#/extras/demande/${t.id}`,
        })));
}
function Cc(t) {
  (t.get("/api/hygiene", (l, p) => {
    needShift(
      l,
      F(l, [], {
        pro: !0,
      }),
    );
    let u = l.est,
      f = serviceFor(l),
      T = $e(u.id),
      h = M("SELECT * FROM equipment WHERE est_id = ? AND active = 1 ORDER BY id", u.id).map((b) => {
        let g = O(
            "SELECT * FROM readings WHERE equipment_id = ? AND service_key = ? ORDER BY at DESC LIMIT 1",
            b.id,
            f.key,
          ),
          $ = O("SELECT value FROM readings WHERE equipment_id = ? ORDER BY at DESC LIMIT 1", b.id);
        return {
          ...b,
          reading: g
            ? {
                ...g,
                name: T[g.member_id],
              }
            : null,
          last: $?.value ?? null,
        };
      });
    p.json({
      service: f,
      equipment: h,
      done: h.filter((b) => b.reading).length,
      receptions: M(
        "SELECT * FROM receptions WHERE est_id = ? AND at >= ? ORDER BY at DESC",
        u.id,
        new Date(fe() + "T00:00").getTime(),
      ).map((b) => ({
        ...b,
        name: T[b.member_id],
      })),
      suppliers: Ne(u).suppliers,
      cleaning: M(
        `SELECT c.*, COUNT(t.id) total, COALESCE(SUM(t.done_at IS NOT NULL), 0) done FROM checklists c LEFT JOIN tasks t ON t.checklist_id = c.id
        WHERE c.est_id = ? AND c.service_key = ? AND c.kind = 'nettoyage' GROUP BY c.id`,
        u.id,
        f.key,
      ),
    });
  }),
    t.post("/api/equipment", (l, p) => {
      F(l, V, {
        pro: !0,
      });
      let { name: u, min: f, max: T } = l.body;
      ((!String(u || "").trim() || !Number.isFinite(+f) || !Number.isFinite(+T) || +f >= +T) &&
        w(400, "Nom et limites (min < max) obligatoires"),
        C(
          "INSERT INTO equipment (est_id, name, min, max) VALUES (?,?,?,?)",
          l.est.id,
          String(u).trim().slice(0, 60),
          +f,
          +T,
        ),
        p.json({
          ok: !0,
        }));
    }),
    t.delete("/api/equipment/:id", (l, p) => {
      (F(l, V, {
        pro: !0,
      }),
        C("UPDATE equipment SET active = 0 WHERE id = ? AND est_id = ?", Number(l.params.id), l.est.id),
        p.json({
          ok: !0,
        }));
    }),
    t.post("/api/readings", (l, p) => {
      let u = F(l, [], {
          pro: !0,
        }),
        f = O(
          "SELECT * FROM equipment WHERE id = ? AND est_id = ? AND active = 1",
          Number(l.body.equipment_id),
          l.est.id,
        ),
        T = Number(l.body.value);
      (!f || !Number.isFinite(T) || T < -60 || T > 60) && w(400, "Relev\xE9 invalide");
      let h = serviceFor(l),
        b = T < f.min || T > f.max,
        g = null;
      (b &&
        ((g = Number(
          C(
            "INSERT INTO incidents (est_id, service_key, category, title, urgent, created_by, created_at) VALUES (?,?,?,?,1,?,?)",
            l.est.id,
            h.key,
            "Technique",
            `${f.name} \xE0 ${mt(T)}`,
            u.id,
            Date.now(),
          ).lastInsertRowid,
        )),
        C(
          "INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)",
          g,
          u.id,
          Date.now(),
          `Relev\xE9 hors limites (${mt(f.min)} \xE0 ${mt(f.max)}) par ${u.name}`,
        ),
        be(it(l.est.id), {
          title: "Temp\xE9rature hors limites",
          body: `${f.name} \xE0 ${mt(T)} (limites ${mt(f.min)} \xE0 ${mt(f.max)})`,
          url: `/#/incidents/${g}`,
        })),
        C(
          "INSERT INTO readings (est_id, equipment_id, service_key, value, out_of_range, incident_id, member_id, at) VALUES (?,?,?,?,?,?,?,?)",
          l.est.id,
          f.id,
          h.key,
          T,
          b ? 1 : 0,
          g,
          u.id,
          Date.now(),
        ),
        p.json({
          ok: !0,
          out: b,
          incident: g,
        }));
    }),
    t.post("/api/receptions", (l, p) => {
      let u = F(l, [], {
          pro: !0,
        }),
        f = l.body,
        T = String(f.supplier || "")
          .trim()
          .slice(0, 60),
        h = Number(String(f.temp).replace(",", "."));
      (!T || !Number.isFinite(h) || typeof f.conform != "boolean") &&
        w(400, "Fournisseur, temp\xE9rature et conformit\xE9 obligatoires");
      let b = Ne(l.est);
      b.suppliers.includes(T) ||
        C(
          "UPDATE establishments SET settings = ? WHERE id = ?",
          JSON.stringify({
            ...b,
            suppliers: [...b.suppliers, T],
          }),
          l.est.id,
        );
      let g = f.photo
        ? yt({
            estId: l.est.id,
            kind: "photo",
            dataUrl: f.photo,
            name: "bon-livraison.jpg",
          })
        : null;
      (C(
        "INSERT INTO receptions (est_id, supplier, temp, lot, conform, photo_file, member_id, at) VALUES (?,?,?,?,?,?,?,?)",
        l.est.id,
        T,
        h,
        String(f.lot || "").slice(0, 60),
        f.conform ? 1 : 0,
        g,
        u.id,
        Date.now(),
      ),
        p.json({
          ok: !0,
        }));
    }),
    t.get("/api/punch/me", (l, p) => {
      let u = F(l);
      p.json({
        open: O("SELECT * FROM punches WHERE member_id = ? AND status = 'open'", u.id) || null,
        phone_punch: Ne(l.est).phone_punch,
      });
    }),
    t.post("/api/punch", (l, p) => {
      cf(l);
      let u = l.body,
        f = l.est,
        T = Ne(f),
        h,
        b;
      if (l.tablet)
        ((h = O(
          "SELECT m.*, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.id = ? AND m.est_id = ? AND m.active = 1",
          Number(u.member_id),
          f.id,
        )),
          h || w(404, "Membre introuvable"),
          bi(h, u.pin),
          (b = "tablette"));
      else {
        if (
          ((h = F(l, ["owner", "manager", "employee", "extra"])),
          T.phone_punch || w(403, "Le pointage se fait sur la tablette de l'\xE9tablissement"),
          f.geo_required && (f.lat != null || f.wifi_ip))
        ) {
          let ce = !!f.wifi_ip && l.ip === f.wifi_ip,
            A = Number.isFinite(u.lat) && Number.isFinite(u.lng),
            ne = f.lat != null && A && df(f.lat, f.lng, u.lat, u.lng) <= f.radius_m;
          !ce &&
            !ne &&
            w(
              403,
              A || f.lat == null
                ? "Vous devez \xEAtre sur place pour pointer"
                : "Activez la localisation ou connectez-vous au Wi-Fi pour pointer",
            );
        }
        b = "t\xE9l\xE9phone";
      }
      let g = Date.now(),
        $ = O("SELECT * FROM punches WHERE member_id = ? AND status = 'open'", h.id);
      if (u.action === "in") {
        $ && w(400, `${h.name} est d\xE9j\xE0 point\xE9(e) depuis ${Ye($.in_at)}`);
        let ce = u.photo
          ? yt({
              estId: f.id,
              kind: "photo",
              dataUrl: u.photo,
              name: `pointage-${h.id}.jpg`,
            })
          : null;
        return (
          C(
            "INSERT INTO punches (est_id, member_id, in_at, photo_in, source) VALUES (?,?,?,?,?)",
            f.id,
            h.id,
            g,
            ce,
            b,
          ),
          p.json({
            ok: !0,
            message: `Arriv\xE9e de ${h.name} \xE0 ${Ye(g)}`,
          })
        );
      }
      if (($ || w(400, `${h.name} n'a pas point\xE9 son arriv\xE9e`), u.action === "break"))
        return $.break_start
          ? (C(
              "UPDATE punches SET break_min = break_min + ?, break_start = NULL WHERE id = ?",
              Math.round((g - $.break_start) / 6e4),
              $.id,
            ),
            p.json({
              ok: !0,
              message: `Fin de pause pour ${h.name}`,
            }))
          : (C("UPDATE punches SET break_start = ? WHERE id = ?", g, $.id),
            p.json({
              ok: !0,
              message: `Pause de ${h.name} \xE0 ${Ye(g)}`,
            }));
      u.action !== "out" && w(400, "Action inconnue");
      let y = $.break_min + ($.break_start ? Math.round((g - $.break_start) / 6e4) : 0);
      !y && T.break_auto_min && g - $.in_at >= T.break_auto_after_h * 36e5 && (y = T.break_auto_min);
      let G = u.photo
        ? yt({
            estId: f.id,
            kind: "photo",
            dataUrl: u.photo,
            name: `pointage-${h.id}.jpg`,
          })
        : null;
      (C(
        "UPDATE punches SET out_at = ?, break_min = ?, break_start = NULL, photo_out = ?, status = 'pending' WHERE id = ?",
        g,
        y,
        G,
        $.id,
      ),
        be(it(f.id), {
          title: "D\xE9pointage \xE0 valider",
          body: `${h.name} \xB7 ${h.post || h.role} \xB7 ${Ye($.in_at)} \u2013 ${Ye(g)} \xB7 ${co(g - $.in_at - y * 6e4)}`,
          url: "/#/depointages",
        }),
        p.json({
          ok: !0,
          message: `D\xE9part de ${h.name} \xE0 ${Ye(g)} \xB7 en attente de validation`,
        }));
    }));
  let e = (l) => {
    let p = $e(l),
      u = {};
    for (let f of M("SELECT id, post, role FROM members WHERE est_id = ?", l))
      u[f.id] = f.role === "extra" ? `Extra ${f.post}`.trim() : f.post;
    return {
      names: p,
      posts: u,
    };
  };
  t.get("/api/punches/pending", (l, p) => {
    F(l, V);
    let { names: u, posts: f } = e(l.est.id);
    p.json(
      M("SELECT * FROM punches WHERE est_id = ? AND status = 'pending' ORDER BY out_at", l.est.id).map((T) =>
        Ac(T, u, f),
      ),
    );
  });
  let n = (l, p) =>
      C(
        "UPDATE punches SET status = 'validated', validated_by = ?, validated_at = ? WHERE id = ?",
        l.member.id,
        Date.now(),
        p.id,
      ),
    i = (l) => {
      let p = O(
        "SELECT * FROM punches WHERE id = ? AND est_id = ? AND status IN ('pending','validated')",
        Number(l.params.id),
        l.est.id,
      );
      return (p || w(404, "Pointage introuvable"), p);
    };
  (t.post("/api/punches/:id/validate", (l, p) => {
    (F(l, V),
      n(l, i(l)),
      p.json({
        ok: !0,
      }));
  }),
    t.post("/api/punches/validate-all", (l, p) => {
      F(l, V);
      for (let u of M("SELECT * FROM punches WHERE est_id = ? AND status = 'pending'", l.est.id)) n(l, u);
      p.json({
        ok: !0,
      });
    }),
    t.post("/api/punches/:id/correct", (l, p) => {
      let u = F(l, V),
        f = i(l),
        T = String(l.body.reason || "")
          .trim()
          .slice(0, 120);
      T || w(400, "Motif obligatoire");
      let h = Number(l.body.in_at) || f.in_at,
        b = Number(l.body.out_at) || f.out_at,
        g = Math.max(0, Math.round(Number(l.body.break_min ?? f.break_min)));
      ((b <= h || b - h > Ht) && w(400, "Horaires incoh\xE9rents"),
        C(
          "INSERT INTO punch_corrections (punch_id, by_id, at, reason, before, after) VALUES (?,?,?,?,?,?)",
          f.id,
          u.id,
          Date.now(),
          T,
          JSON.stringify({
            in_at: f.in_at,
            out_at: f.out_at,
            break_min: f.break_min,
          }),
          JSON.stringify({
            in_at: h,
            out_at: b,
            break_min: g,
          }),
        ),
        C("UPDATE punches SET in_at = ?, out_at = ?, break_min = ? WHERE id = ?", h, b, g, f.id),
        n(l, f),
        p.json({
          ok: !0,
        }));
    }));
  let s = (l) => {
    F(l, V);
    let p = new Date((l.query.from || fe(Date.now() - 6 * Ht)) + "T00:00").getTime(),
      u = new Date((l.query.to || fe()) + "T23:59:59").getTime(),
      { names: f, posts: T } = e(l.est.id);
    return {
      rows: M(
        "SELECT * FROM punches WHERE est_id = ? AND status = 'validated' AND in_at BETWEEN ? AND ? ORDER BY member_id, in_at",
        l.est.id,
        p,
        u,
      ).map((b) => ({
        ...Ac(b, f, T),
        corrections: M("SELECT * FROM punch_corrections WHERE punch_id = ?", b.id).map((g) => ({
          ...g,
          by: f[g.by_id],
        })),
      })),
      from: p,
      to: u,
    };
  };
  (t.get("/api/punches", (l, p) => p.json(s(l).rows)),
    t.get("/api/punches/export.csv", (l, p) => {
      let { rows: u } = s(l),
        f = (h) => `"${String(h ?? "").replace(/"/g, '""')}"`,
        T = [
          [
            "Nom",
            "Poste",
            "Date",
            "Arriv\xE9e",
            "D\xE9part",
            "Pause (min)",
            "Dur\xE9e (h)",
            "Corrections",
          ].join(";"),
          ...u.map((h) =>
            [
              f(h.name),
              f(h.post),
              fe(h.in_at),
              Ye(h.in_at),
              Ye(h.out_at),
              h.break_min,
              (h.duration / 36e5).toFixed(2).replace(".", ","),
              f(h.corrections.map((b) => `${b.reason} par ${b.by} le ${fe(b.at)}`).join(" | ")),
            ].join(";"),
          ),
        ];
      (p.set("Content-Type", "text/csv; charset=utf-8"),
        p.set(
          "Content-Disposition",
          `attachment; filename="heures-${String(l.query.from || "").replace(/[^\d-]/g, "")}-${String(l.query.to || "").replace(/[^\d-]/g, "")}.csv"`,
        ),
        p.send(
          "\uFEFF" +
            T.join(`\r
`),
        ));
    }),
    t.get("/api/extras", (l, p) => {
      F(l, [...V, "hr"], {
        pro: !0,
      });
      let u = M(
          `SELECT m.id, m.user_id, m.post, m.favorite, u.name, u.phone FROM members m JOIN users u ON u.id = m.user_id
      WHERE m.est_id = ? AND m.role = 'extra' AND m.active = 1 ORDER BY m.favorite DESC, u.name`,
          l.est.id,
        ).map((h) => {
          let b = fn(h.user_id);
          return {
            ...h,
            docs: {
              complete: b.complete,
              count: b.count,
              total: b.total,
              missing: b.missing,
              expiring: b.expiring.map((g) => ({
                type: Wt[g.type],
                expires: g.expires,
              })),
            },
            missions: O(
              "SELECT COUNT(*) n FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id WHERE r.member_id = ? AND r.status = 'confirmed' AND q.status != 'annul\xE9e'",
              h.id,
            ).n,
          };
        }),
        f = $e(l.est.id),
        T = M(
          "SELECT * FROM dispo_requests WHERE est_id = ? AND date >= ? AND status != 'annul\xE9e' ORDER BY date, start",
          l.est.id,
          fe(),
        ).map((h) => {
          let b = M("SELECT * FROM dispo_responses WHERE request_id = ? ORDER BY at", h.id);
          return {
            ...h,
            confirmed: b
              .filter((g) => g.status === "confirmed")
              .map((g) => ({
                name: f[g.member_id],
                at: g.at,
              })),
            waitlist: b.filter((g) => g.status === "waitlist").length,
            pending: b.filter((g) => g.status === "pending").length,
          };
        });
      p.json({
        pool: u,
        requests: T,
        favorites: u.filter((h) => h.favorite).length,
      });
    }),
    t.get("/api/extras/:id", (l, p) => {
      let u = F(l, [...V, "hr"], {
          pro: !0,
        }),
        f = O(
          "SELECT m.*, u.name, u.phone FROM members m JOIN users u ON u.id = m.user_id WHERE m.id = ? AND m.est_id = ? AND m.role = 'extra'",
          Number(l.params.id),
          l.est.id,
        );
      f || w(404, "Extra introuvable");
      let T = fn(f.user_id),
        h = ["owner", "hr"].includes(u.role),
        b = M(
          "SELECT q.* FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id WHERE r.member_id = ? AND r.status = 'confirmed' ORDER BY q.date DESC",
          f.id,
        ).map((g) => ({
          ...g,
          punches: M(
            "SELECT in_at, out_at, break_min, status FROM punches WHERE member_id = ? AND in_at BETWEEN ? AND ?",
            f.id,
            new Date(g.date + "T00:00").getTime(),
            new Date(g.date + "T00:00").getTime() + Ht,
          ),
        }));
      p.json({
        id: f.id,
        name: f.name,
        phone: f.phone,
        post: f.post,
        favorite: !!f.favorite,
        can_files: h,
        docs: {
          ...T,
          docs: h
            ? T.docs.map((g) => ({
                id: g.id,
                type: g.type,
                label: Wt[g.type],
                expires: g.expires,
                uploaded_at: g.uploaded_at,
                file_id: g.file_id,
              }))
            : [],
        },
        missions: b,
      });
    }),
    t.get("/api/extras/:id/zip", (l, p) => {
      F(l, ["owner", "hr"], {
        pro: !0,
      });
      let u = O(
        "SELECT m.*, u.name FROM members m JOIN users u ON u.id = m.user_id WHERE m.id = ? AND m.est_id = ? AND m.role = 'extra'",
        Number(l.params.id),
        l.est.id,
      );
      u || w(404, "Extra introuvable");
      let f = M("SELECT * FROM documents WHERE user_id = ?", u.user_id).map((T, h) => {
        let b = ci(T.file_id);
        return {
          name: `${h + 1}-${T.type}-${b.name}`,
          data: b.data,
        };
      });
      (f.length || w(404, "Aucun document"),
        p.set("Content-Type", "application/zip"),
        p.set("Content-Disposition", `attachment; filename="dossier-${u.name.replace(/[^\w-]/g, "_")}.zip"`),
        p.send(Ns(f)));
    }),
    t.post("/api/extras/:id/remind", (l, p) => {
      F(l, V, {
        pro: !0,
      });
      let u = O(
        "SELECT * FROM members WHERE id = ? AND est_id = ? AND role = 'extra'",
        Number(l.params.id),
        l.est.id,
      );
      u || w(404, "Extra introuvable");
      let f = fn(u.user_id);
      (be([u.id], {
        title: "Dossier \xE0 compl\xE9ter",
        body: `${l.est.name} : ${f.missing.join(", ") || "documents \xE0 mettre \xE0 jour"}`,
        url: "/#/documents",
      }),
        p.json({
          ok: !0,
        }));
    }),
    t.post("/api/dispo", (l, p) => {
      let u = F(l, V, {
          pro: !0,
        }),
        f = l.body,
        T = Ne(l.est);
      ((!/^\d{4}-\d\d-\d\d$/.test(f.date || "") ||
        !/^\d\d:\d\d$/.test(f.start || "") ||
        !/^\d\d:\d\d$/.test(f.end || "") ||
        !f.post) &&
        w(400, "Date, horaires et poste obligatoires"),
        f.date < fe() && w(400, "La date est pass\xE9e"));
      let h = Math.min(Math.max(Number(f.count) || 1, 1), 20),
        b = f.mode === "favorites" ? "favorites" : "all",
        g = Number(
          C(
            "INSERT INTO dispo_requests (est_id, date, start, end, post, count, note, mode, created_by, created_at, broadcast_all_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            l.est.id,
            f.date,
            f.start,
            f.end,
            String(f.post),
            h,
            String(f.note || "").slice(0, 200),
            b,
            u.id,
            Date.now(),
            b === "favorites" ? Date.now() + T.favorites_delay_min * 6e4 : null,
          ).lastInsertRowid,
        ),
        $ = M(
          `SELECT id FROM members WHERE est_id = ? AND role = 'extra' AND active = 1 ${b === "favorites" ? "AND favorite = 1" : ""}`,
          l.est.id,
        ).map((y) => y.id);
      (be($, {
        title: `${l.est.name} cherche ${h} extra${h > 1 ? "s" : ""}`,
        body: `${mn(f.date)} \xB7 ${f.start} \u2013 ${f.end} \xB7 ${f.post}`,
        url: "/#/demandes",
      }),
        p.json({
          id: g,
          sent: $.length,
        }));
    }),
    t.get("/api/dispo/:id", (l, p) => {
      F(l, V, {
        pro: !0,
      });
      let u = O("SELECT * FROM dispo_requests WHERE id = ? AND est_id = ?", Number(l.params.id), l.est.id);
      u || w(404, "Demande introuvable");
      let f = $e(l.est.id);
      p.json({
        ...u,
        responses: M("SELECT * FROM dispo_responses WHERE request_id = ? ORDER BY at", u.id).map((T) => ({
          ...T,
          name: f[T.member_id],
        })),
      });
    }),
    t.post("/api/dispo/:id/confirm", (l, p) => {
      F(l, V, {
        pro: !0,
      });
      let u = O("SELECT * FROM dispo_requests WHERE id = ? AND est_id = ?", Number(l.params.id), l.est.id),
        f =
          u &&
          O(
            "SELECT * FROM dispo_responses WHERE id = ? AND request_id = ? AND status IN ('pending','waitlist')",
            Number(l.body.response_id),
            u.id,
          );
      (f || w(404, "R\xE9ponse introuvable"),
        O("SELECT COUNT(*) n FROM dispo_responses WHERE request_id = ? AND status = 'confirmed'", u.id).n >=
          u.count && w(400, "Poste d\xE9j\xE0 pourvu"),
        uo(u, f, l.est),
        p.json({
          ok: !0,
        }));
    }),
    t.post("/api/dispo/:id/cancel", (l, p) => {
      F(l, V, {
        pro: !0,
      });
      let u = O("SELECT * FROM dispo_requests WHERE id = ? AND est_id = ?", Number(l.params.id), l.est.id);
      (u || w(404, "Demande introuvable"),
        C("UPDATE dispo_requests SET status = 'annul\xE9e' WHERE id = ?", u.id));
      let f = M(
        "SELECT member_id FROM dispo_responses WHERE request_id = ? AND status IN ('confirmed','pending','waitlist')",
        u.id,
      ).map((T) => T.member_id);
      (be(f, {
        title: "Mission annul\xE9e",
        body: `${l.est.name} \xB7 ${mn(u.date)} ${u.start} \u2013 ${u.end}`,
        url: "/#/missions",
      }),
        p.json({
          ok: !0,
        }));
    }),
    t.get("/api/extra/home", (l, p) => {
      let u = F(l, ["extra"], {
          pro: !0,
        }),
        f = wc(l.est.id, u).map((b) => {
          let g = O("SELECT * FROM dispo_responses WHERE request_id = ? AND member_id = ?", b.id, u.id);
          return {
            ...b,
            my: g?.status || null,
          };
        }),
        { docs: T, ...h } = fn(u.user_id);
      p.json({
        est: {
          name: l.est.name,
          address: l.est.address,
        },
        requests: f.filter(
          (b) =>
            (b.status === "ouverte" && !b.my) ||
            ["pending", "waitlist"].includes(b.my) ||
            (b.status === "pourvue" && !b.my),
        ),
        docs: h,
        block_incomplete: Ne(l.est).block_incomplete,
        on_shift: l.shift?.state === "active",
        punched: !!O("SELECT 1 FROM punches WHERE member_id = ? AND status = 'open'", u.id),
      });
    }),
    // « Je n'ai pas fini mon service » : rouvre (ou garde ouvert) l'écran de service 1 h de plus
    t.post("/api/extra/extend", (l, p) => {
      let u = F(l, ["extra"], {
          pro: !0,
        }),
        f = l.shift;
      f?.request_id || w(400, "Aucun service \xE0 rallonger");
      let T = Date.now();
      T < f.end && w(400, "Votre service n'est pas encore termin\xE9");
      f.until - T > EXTEND_STEP && w(400, `Votre \xE9cran est d\xE9j\xE0 ouvert jusqu'\xE0 ${Ye(f.until)}`);
      let h = Math.max(T, f.until) + EXTEND_STEP;
      (C("UPDATE dispo_responses SET extended_until = ? WHERE request_id = ? AND member_id = ?", h, f.request_id, u.id),
        be(it(l.est.id), {
          title: "Un extra prolonge son service",
          body: `${u.name} \xB7 fin pr\xE9vue ${Ye(f.end)} \xB7 \xE9cran ouvert jusqu'\xE0 ${Ye(h)}`,
          url: `/#/extras/demande/${f.request_id}`,
        }),
        p.json({
          ok: !0,
          until: h,
        }));
    }),
    t.post("/api/dispo/:id/answer", (l, p) => {
      let u = F(l, ["extra"], {
          pro: !0,
        }),
        f = wc(l.est.id, u).find(($) => $.id === Number(l.params.id));
      if (
        (f || w(404, "Demande introuvable"),
        O("SELECT 1 FROM dispo_responses WHERE request_id = ? AND member_id = ?", f.id, u.id) &&
          w(400, "Vous avez d\xE9j\xE0 r\xE9pondu"),
        l.body.answer !== "yes")
      )
        return (
          C(
            "INSERT INTO dispo_responses (request_id, member_id, answer, status, at) VALUES (?,?,'no','declined',?)",
            f.id,
            u.id,
            Date.now(),
          ),
          p.json({
            status: "declined",
          })
        );
      let T = Ne(l.est);
      T.block_incomplete &&
        !fn(u.user_id).complete &&
        w(400, "Compl\xE9tez votre dossier avant de r\xE9pondre oui");
      let b =
          O(
            "SELECT COUNT(*) n FROM dispo_responses WHERE request_id = ? AND status IN ('confirmed','pending')",
            f.id,
          ).n >= f.count
            ? "waitlist"
            : T.auto_accept_first_yes
              ? "confirmed"
              : "pending",
        g = Number(
          C(
            "INSERT INTO dispo_responses (request_id, member_id, answer, status, at) VALUES (?,?,'yes',?,?)",
            f.id,
            u.id,
            b === "confirmed" ? "waitlist" : b,
            Date.now(),
          ).lastInsertRowid,
        );
      (b === "confirmed" && uo(f, O("SELECT * FROM dispo_responses WHERE id = ?", g), l.est),
        be(it(l.est.id), {
          title:
            b === "pending"
              ? "Extra \xE0 confirmer"
              : b === "confirmed"
                ? "Un extra a dit oui"
                : "Extra en liste d'attente",
          body: `${u.name} \xB7 ${mn(f.date)} ${f.start} \u2013 ${f.end} \xB7 ${f.post}`,
          url: `/#/extras/demande/${f.id}`,
        }),
        p.json({
          status: b,
        }));
    }),
    t.post("/api/dispo/:id/withdraw", (l, p) => {
      let u = F(l, ["extra"], {
          pro: !0,
        }),
        f = O(
          "SELECT * FROM dispo_responses WHERE request_id = ? AND member_id = ? AND status IN ('confirmed','pending','waitlist')",
          Number(l.params.id),
          u.id,
        );
      f || w(404, "Aucune r\xE9ponse \xE0 annuler");
      let T = O("SELECT * FROM dispo_requests WHERE id = ?", f.request_id);
      (C("UPDATE dispo_responses SET status = 'cancelled' WHERE id = ?", f.id),
        f.status !== "waitlist" &&
          (be(it(l.est.id), {
            title: "D\xE9sistement d'un extra",
            body: `${u.name} \xB7 ${mn(T.date)} ${T.start} \u2013 ${T.end}`,
            url: `/#/extras/demande/${T.id}`,
          }),
          uf(T, l.est)),
        p.json({
          ok: !0,
        }));
    }),
    t.get("/api/extra/missions", (l, p) => {
      let u = F(l, ["extra"], {
        pro: !0,
      });
      p.json(
        M(
          `SELECT q.*, r.status my FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id
      WHERE r.member_id = ? AND r.status = 'confirmed' AND q.status != 'annul\xE9e' ORDER BY q.date DESC, q.start`,
          u.id,
        ).map((f) => ({
          ...f,
          punches: M(
            "SELECT in_at, out_at, break_min, status FROM punches WHERE member_id = ? AND in_at BETWEEN ? AND ?",
            u.id,
            new Date(f.date + "T00:00").getTime(),
            new Date(f.date + "T00:00").getTime() + Ht,
          ),
        })),
      );
    }));
  let r = (l) => ((!l.user || l.tablet) && w(401, "Connexion requise"), l.user.id);
  (t.get("/api/me/documents", (l, p) => {
    let u = fn(r(l));
    p.json({
      ...u,
      docs: u.docs.map((f) => ({
        id: f.id,
        type: f.type,
        expires: f.expires,
        uploaded_at: f.uploaded_at,
        file_id: f.file_id,
      })),
      types: Wt,
      retention_months: po,
    });
  }),
    t.post("/api/me/documents", (l, p) => {
      let u = r(l);
      Wt[l.body.type] || w(400, "Type de document inconnu");
      let f = /^\d{4}-\d\d-\d\d$/.test(l.body.expires || "") ? l.body.expires : null;
      ["identite", "sejour"].includes(l.body.type) &&
        !f &&
        w(400, "Date d'expiration obligatoire pour ce document");
      let T = yt({
        ownerUser: u,
        kind: "doc",
        dataUrl: l.body.dataUrl,
        name: l.body.name || l.body.type,
      });
      if (l.body.type !== "contrat")
        for (let h of M("SELECT * FROM documents WHERE user_id = ? AND type = ?", u, l.body.type))
          (On(h.file_id), C("DELETE FROM documents WHERE id = ?", h.id));
      (C(
        "INSERT INTO documents (user_id, type, file_id, expires, uploaded_at) VALUES (?,?,?,?,?)",
        u,
        l.body.type,
        T,
        f,
        Date.now(),
      ),
        p.json({
          ok: !0,
        }));
    }),
    t.delete("/api/me/documents/:id", (l, p) => {
      let u = r(l),
        f = O("SELECT * FROM documents WHERE id = ? AND user_id = ?", Number(l.params.id), u);
      (f || w(404, "Document introuvable"),
        On(f.file_id),
        C("DELETE FROM documents WHERE id = ?", f.id),
        p.json({
          ok: !0,
        }));
    }),
    t.delete("/api/me/documents", (l, p) => {
      let u = r(l);
      for (let f of M("SELECT * FROM documents WHERE user_id = ?", u))
        (On(f.file_id), C("DELETE FROM documents WHERE id = ?", f.id));
      p.json({
        ok: !0,
      });
    }),
    t.post("/api/me/documents/sejour", (l, p) => {
      let u = r(l);
      (C(
        "INSERT INTO doc_flags (user_id, sejour_na) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET sejour_na = excluded.sejour_na",
        u,
        l.body.na ? 1 : 0,
      ),
        p.json({
          ok: !0,
        }));
    }));
  let o = (l) => {
    let p = F(l, [...V, "extra"], {
        pro: !0,
      }),
      u = String(l.params.thread);
    if (u === "pool")
      return {
        m: p,
        thread: u,
      };
    let f = O("SELECT * FROM members WHERE id = ? AND est_id = ? AND role = 'extra'", Number(u), l.est.id);
    return (
      (!f || (p.role === "extra" && p.id !== f.id)) && w(403, "Conversation inaccessible"),
      {
        m: p,
        thread: String(f.id),
        extra: f,
      }
    );
  };
  (t.get("/api/messages", (l, p) => {
    F(l, V, {
      pro: !0,
    });
    let u = $e(l.est.id),
      f = (T) =>
        O("SELECT * FROM messages WHERE est_id = ? AND thread = ? ORDER BY at DESC LIMIT 1", l.est.id, T);
    p.json([
      {
        thread: "pool",
        name: "Fil du vivier (annonces)",
        last: f("pool"),
      },
      ...M("SELECT id FROM members WHERE est_id = ? AND role = 'extra' AND active = 1", l.est.id).map(
        (T) => ({
          thread: String(T.id),
          name: u[T.id],
          last: f(String(T.id)),
        }),
      ),
    ]);
  }),
    t.get("/api/messages/:thread", (l, p) => {
      let { thread: u } = o(l),
        f = $e(l.est.id);
      p.json(
        M("SELECT * FROM messages WHERE est_id = ? AND thread = ? ORDER BY at DESC LIMIT 100", l.est.id, u)
          .reverse()
          .map((T) => ({
            ...T,
            name: f[T.from_id],
          })),
      );
    }),
    t.post("/api/messages/:thread", (l, p) => {
      let { m: u, thread: f, extra: T } = o(l);
      f === "pool" &&
        !V.includes(u.role) &&
        w(403, "Le fil du vivier est r\xE9serv\xE9 aux annonces du manager");
      let h = String(l.body.text || "")
        .trim()
        .slice(0, 500);
      (h || w(400, "Message vide"),
        C(
          "INSERT INTO messages (est_id, thread, from_id, text, at) VALUES (?,?,?,?,?)",
          l.est.id,
          f,
          u.id,
          h,
          Date.now(),
        ));
      let b =
        f === "pool"
          ? M("SELECT id FROM members WHERE est_id = ? AND role = 'extra' AND active = 1", l.est.id).map(
              (g) => g.id,
            )
          : u.role === "extra"
            ? it(l.est.id)
            : [T.id];
      (be(b, {
        title: f === "pool" ? `Annonce \xB7 ${l.est.name}` : `Message de ${u.name}`,
        body: h.slice(0, 120),
        url: `/#/messages/${f}`,
      }),
        p.json({
          ok: !0,
        }));
    }));
  (t.get("/print/haccp", (l, p) => {
    F(l, [...V, "hr"], {
      pro: !0,
    });
    let u = l.est,
      f = $e(u.id),
      T = /^\d{4}-\d\d-\d\d$/.test(l.query.from) ? l.query.from : fe(Date.now() - 29 * Ht),
      h = /^\d{4}-\d\d-\d\d$/.test(l.query.to) ? l.query.to : fe(),
      b = new Date(T + "T00:00").getTime(),
      g = new Date(h + "T23:59:59").getTime(),
      $ = (A) =>
        new Date(A).toLocaleString("fr-FR", {
          dateStyle: "short",
          timeStyle: "short",
        }),
      y = M(
        "SELECT r.*, e.name eq, e.min, e.max FROM readings r JOIN equipment e ON e.id = r.equipment_id WHERE r.est_id = ? AND r.at BETWEEN ? AND ? ORDER BY r.at",
        u.id,
        b,
        g,
      ),
      G = M("SELECT * FROM receptions WHERE est_id = ? AND at BETWEEN ? AND ? ORDER BY at", u.id, b, g),
      ce = M(
        `SELECT c.title, c.service_key, COUNT(t.id) total, COALESCE(SUM(t.done_at IS NOT NULL),0) done, MAX(t.done_at) last, GROUP_CONCAT(DISTINCT t.done_by) who
      FROM checklists c JOIN tasks t ON t.checklist_id = c.id WHERE c.est_id = ? AND c.kind = 'nettoyage' AND c.service_key BETWEEN ? AND ? GROUP BY c.id ORDER BY c.service_key`,
        u.id,
        T,
        h + "|~",
      );
    p.send(
      printPage(
        `HACCP ${u.name}`,
        `<h1>Registre d'hygi\xE8ne (HACCP) \xB7 ${we(u.name)}</h1>
<div class="muted">${we(u.address)} \xB7 du ${we(T)} au ${we(h)} \xB7 \xE9dit\xE9 le ${$(Date.now())}</div>
<h2>Relev\xE9s de temp\xE9ratures (${y.length})</h2><table><tr><th>Date</th><th>\xC9quipement</th><th>Limites</th><th>Relev\xE9</th><th>Par</th></tr>
${y.map((A) => `<tr><td>${$(A.at)}</td><td>${we(A.eq)}</td><td>${mt(A.min)} \xE0 ${mt(A.max)}</td><td class="${A.out_of_range ? "bad" : ""}">${mt(A.value)}${A.out_of_range ? " \xB7 hors limites" : ""}</td><td>${we(f[A.member_id])}</td></tr>`).join("")}</table>
<h2>R\xE9ceptions de marchandises (${G.length})</h2><table><tr><th>Date</th><th>Fournisseur</th><th>Temp\xE9rature</th><th>N\xB0 de lot</th><th>Conformit\xE9</th><th>Par</th></tr>
${G.map((A) => `<tr><td>${$(A.at)}</td><td>${we(A.supplier)}</td><td>${mt(A.temp)}</td><td>${we(A.lot)}</td><td class="${A.conform ? "" : "bad"}">${A.conform ? "Conforme" : "Refus\xE9e"}</td><td>${we(f[A.member_id])}</td></tr>`).join("")}</table>
<h2>Plan de nettoyage (${ce.length})</h2><table><tr><th>Service</th><th>Checklist</th><th>R\xE9alis\xE9</th><th>Par</th></tr>
${ce
  .map(
    (A) =>
      `<tr><td>${we(A.service_key.replace("|", " \xB7 "))}</td><td>${we(A.title)}</td><td class="${A.done < A.total ? "bad" : ""}">${A.done} / ${A.total}${A.last ? " \xB7 " + $(A.last) : ""}</td><td>${we(
        String(A.who || "")
          .split(",")
          .filter(Boolean)
          .map((ne) => f[ne])
          .join(", "),
      )}</td></tr>`,
  )
  .join("")}</table>`,
      ),
    );
  }),
    t.get("/print/hours", (l, p) => {
      let { rows: u, from: f, to: T } = s(l),
        h = {};
      for (let b of u) (h[b.name] ||= []).push(b);
      p.send(
        printPage(
          `Heures ${l.est.name}`,
          `<h1>Heures valid\xE9es \xB7 ${we(l.est.name)}</h1>
<div class="muted">Du ${fe(f)} au ${fe(T)} \xB7 \xE0 transmettre pour la paie</div>
${
  Object.entries(h)
    .map(
      ([
        b,
        g,
      ]) => `<h2>${we(b)} \xB7 ${we(g[0].post)} \xB7 total ${co(g.reduce(($, y) => $ + y.duration, 0))}</h2>
<table><tr><th>Date</th><th>Arriv\xE9e</th><th>D\xE9part</th><th>Pause</th><th>Dur\xE9e</th><th>Corrections</th></tr>
${g.map(($) => `<tr><td>${fe($.in_at)}</td><td>${Ye($.in_at)}</td><td>${Ye($.out_at)}</td><td>${$.break_min} min</td><td>${co($.duration)}</td><td>${we($.corrections.map((y) => `${y.reason} (${y.by})`).join(", "))}</td></tr>`).join("")}</table>`,
    )
    .join("") || "<p>Aucune heure valid\xE9e sur la p\xE9riode.</p>"
}`,
        ),
      );
    }));
}
function pf() {
  let t = Date.now();
  H.featuresTick?.(t);
  for (let e of M(
    "SELECT * FROM dispo_requests WHERE mode = 'favorites' AND status = 'ouverte' AND broadcast_all_at <= ?",
    t,
  )) {
    C("UPDATE dispo_requests SET mode = 'all' WHERE id = ?", e.id);
    let n = O("SELECT * FROM establishments WHERE id = ?", e.est_id),
      i = M(
        "SELECT id FROM members WHERE est_id = ? AND role = 'extra' AND active = 1 AND favorite = 0",
        e.est_id,
      ).map((s) => s.id);
    be(i, {
      title: `${n.name} cherche ${e.count} extra${e.count > 1 ? "s" : ""}`,
      body: `${mn(e.date)} \xB7 ${e.start} \u2013 ${e.end} \xB7 ${e.post}`,
      url: "/#/demandes",
    });
  }
  for (let e of M(
    "SELECT p.*, u.name FROM punches p JOIN members m ON m.id = p.member_id JOIN users u ON u.id = m.user_id WHERE p.status = 'open' AND p.alerted = 0",
  )) {
    let n = O("SELECT * FROM establishments WHERE id = ?", e.est_id),
      i = Ne(n),
      s = li(n, e.in_at).find((r) => r.end >= e.in_at);
    s &&
      (!e.reminded &&
        t > s.end + i.forget_reminder_min * 6e4 &&
        (C("UPDATE punches SET reminded = 1 WHERE id = ?", e.id),
        be([e.member_id], {
          title: "Pensez \xE0 pointer votre d\xE9part",
          body: `Arriv\xE9e point\xE9e \xE0 ${Ye(e.in_at)}`,
          url: "/",
        })),
      t > s.end + i.forget_alert_min * 6e4 &&
        (C("UPDATE punches SET alerted = 1 WHERE id = ?", e.id),
        be(it(e.est_id), {
          title: "Oubli de d\xE9pointage",
          body: `${e.name} est toujours point\xE9(e) depuis ${Ye(e.in_at)}`,
          url: "/#/equipe",
        })));
  }
  for (let e of M(
    "SELECT * FROM documents WHERE expires IS NOT NULL AND expiry_alerted = 0 AND expires <= ?",
    fe(t + 30 * Ht),
  )) {
    C("UPDATE documents SET expiry_alerted = 1 WHERE id = ?", e.id);
    let n = O("SELECT name FROM users WHERE id = ?", e.user_id);
    for (let i of M("SELECT * FROM members WHERE user_id = ? AND role = 'extra' AND active = 1", e.user_id))
      (be([i.id], {
        title: "Document bient\xF4t expir\xE9",
        body: `${Wt[e.type]} : expire le ${e.expires}`,
        url: "/#/documents",
      }),
        be(
          M(
            "SELECT id FROM members WHERE est_id = ? AND role IN ('owner','hr') AND active = 1",
            i.est_id,
          ).map((s) => s.id),
          {
            title: "Document d'extra bient\xF4t expir\xE9",
            body: `${Wt[e.type]} de ${n?.name} : ${e.expires}`,
            url: `/#/extras/${i.id}`,
          },
        ));
  }
  (C("DELETE FROM sessions WHERE expires < ?", t), new Date(t).getMinutes() === 0 && Oc(t));
}
function Oc(t = Date.now()) {
  let e = t - po * 30 * Ht;
  for (let n of M("SELECT user_id FROM documents GROUP BY user_id HAVING MAX(uploaded_at) < ?", e))
    if (
      !O(
        `SELECT 1 FROM dispo_responses r JOIN dispo_requests q ON q.id = r.request_id JOIN members m ON m.id = r.member_id
      WHERE m.user_id = ? AND r.status = 'confirmed' AND q.date >= ? LIMIT 1`,
        n.user_id,
        fe(e),
      )
    )
      for (let s of M("SELECT * FROM documents WHERE user_id = ?", n.user_id))
        (On(s.file_id), C("DELETE FROM documents WHERE id = ?", s.id));
}
var Ht, mt, co, we, mn, po, Wt, Ac;
// ---- Dc
((Ht = 864e5),
  (mt = (t) => `${String(Math.round(t * 10) / 10).replace(".", ",")} \xB0C`),
  (co = (t) => {
    let e = Math.max(0, Math.round(t / 6e4));
    return `${Math.floor(e / 60)}h${ln(e % 60)}`;
  }),
  (we = (t) =>
    String(t ?? "").replace(
      /[&<>"']/g,
      (e) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[e],
    )),
  (mn = (t) =>
    new Date(t + "T12:00").toLocaleDateString("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
    })),
  (po = Number(process.env.DOC_RETENTION_MONTHS) || 24),
  (Wt = {
    identite: "Pi\xE8ce d'identit\xE9",
    sejour: "Titre de s\xE9jour",
    secu: "Num\xE9ro de s\xE9curit\xE9 sociale",
    rib: "RIB",
    domicile: "Justificatif de domicile",
    contrat: "Contrats sign\xE9s",
  }));
Ac = (t, e, n) => ({
  ...t,
  name: e[t.member_id],
  post: n[t.member_id],
  duration: t.out_at ? t.out_at - t.in_at - t.break_min * 6e4 : null,
});
// Page à imprimer (PDF)
const printPage = (l, p) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${we(l)}</title>
<style>body{font:13px/1.4 system-ui,sans-serif;margin:32px;color:#1a1a1a}h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:28px 0 8px}
table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:6px 8px;text-align:left}th{background:#f4f2ee}.bad{color:#b91c1c;font-weight:600}
.muted{color:#666}.bar{display:flex;gap:8px;margin:16px 0}button{font:inherit;padding:8px 14px;border-radius:8px;border:1px solid #1a1a1a;background:#1a1a1a;color:#fff;cursor:pointer}
@media print{.bar{display:none}body{margin:12mm}}</style></head><body>
<div class="bar"><button onclick="print()">Enregistrer en PDF / imprimer</button></div>${p}</body></html>`;
export {
  printPage,
  we as esc,
  H as hooks,
  Mt as DATA_DIR,
  qi as DEFAULT_SETTINGS,
  M as all,
  kt as db,
  O as get,
  C as run,
  Ne as settingsOf,
  si as tx,
  wn as DEV_MODE,
  Zi as HttpError,
  er as VAPID_PUBLIC,
  rr as allStaff,
  oi as at,
  Rs as checkPin,
  Fe as currentService,
  shiftOf,
  On as deleteFile,
  w as fail,
  nr as hashPin,
  Ye as hhmm,
  fe as localDate,
  it as managersOf,
  ai as normPhone,
  be as notify,
  ln as pad,
  xn as postsOf,
  Xp as previousServiceKey,
  ci as readFile,
  yt as saveFile,
  ir as sendSms,
  li as serviceList,
  cn as serviceWindow,
  tr as sha,
  Ls as staffOfPost,
  Cn as token,
  Ns as zip,
  V as MANAGERS,
  Zs as STAFF,
  YE as authMiddleware,
  Rt as effectivePlan,
  Bn as endSession,
  F as need,
  _r as startSession,
  fc as routesCore,
  to as presence,
  Ec as starterKit,
  bi as verifyPinOrFail,
  Ic as routesService,
  gi as ensureGenerated,
  $e as nameMap,
  po as DOC_RETENTION_MONTHS,
  Wt as DOC_TYPES,
  Cc as routesExtras,
  fn as docStatus,
  Oc as purgeOldDocuments,
  pf as tick,
};
