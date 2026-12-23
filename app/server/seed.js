// Données fictives de la démo : « Le Comptoir ».
import { seedFeatures } from "./seed-features.js";
import { fs as je, path as Pe } from "./platform.js";
import {
  run as ue,
  get as ao,
  DEFAULT_SETTINGS as JE,
  hashPin as qE,
  localDate as vi,
  currentService as ZE,
  saveFile as yc,
  starterKit as ef,
  ensureGenerated as tf,
} from "./rushly.js";
export function seedDemo() {
  var J, ft, rt, _e, nf, rf, le, st, lo, $c, sf, Rc, Lc, of, af;
  ((J = Date.now()),
    (ft = 864e5),
    (rt = 36e5),
    (_e = Number(
      ue(
        "INSERT INTO establishments (name, address, settings, plan, sub_status, trial_ends, created_at) VALUES (?,?,?,?,?,?,?)",
        "Le Comptoir",
        "12 rue de la Paix, Lyon",
        JSON.stringify(JE),
        "pro",
        "trial",
        J + 30 * ft,
        J,
      ).lastInsertRowid,
    )));
  ef(_e);
  ue("INSERT INTO equipment (est_id, name, min, max) VALUES (?,?,?,?)", _e, "Frigo bar", 0, 6);
  ((nf = qE("1234")),
    (rf = [
      ["Sarah Martin", "owner", ""],
      ["Karim Benali", "manager", "Salle"],
      ["Tom Roche", "employee", "Bar"],
      ["In\xE8s Kaci", "employee", "Cuisine"],
      ["L\xE9a Dubois", "employee", "Salle"],
      ["Julien Petit", "extra", "Salle"],
      ["Nadia Sow", "extra", "Bar"],
      ["Claire Roy", "hr", ""],
    ]),
    (le = {}));
  rf.forEach(([t, e, n], i) => {
    let s = Number(
      ue("INSERT INTO users (phone, name, created_at) VALUES (?,?,?)", `+3360000000${i + 1}`, t, J)
        .lastInsertRowid,
    );
    ((le[t.split(" ")[0]] = Number(
      ue(
        "INSERT INTO members (est_id, user_id, role, post, pin_hash, favorite, created_at) VALUES (?,?,?,?,?,?,?)",
        _e,
        s,
        e,
        n,
        e === "hr" ? null : nf,
        t.startsWith("Julien") ? 1 : 0,
        J,
      ).lastInsertRowid,
    )),
      (le[`u_${t.split(" ")[0]}`] = s));
  });
  ((st = ZE(ao("SELECT * FROM establishments WHERE id = ?", _e))), (lo = vi()));
  ue(
    "INSERT INTO infos (est_id, date, kind, text, created_by, created_at) VALUES (?,?,?,?,?,?)",
    _e,
    lo,
    "plat",
    "Risotto aux c\xE8pes",
    le.Karim,
    J,
  );
  ue(
    "INSERT INTO infos (est_id, date, kind, text, created_by, created_at) VALUES (?,?,?,?,?,?)",
    _e,
    lo,
    "allergie",
    "Table 12 : arachides",
    le.Karim,
    J,
  );
  ue(
    "INSERT INTO infos (est_id, date, kind, text, created_by, created_at) VALUES (?,?,?,?,?,?)",
    _e,
    lo,
    "epuise",
    "Tarte citron",
    le.Inès,
    J,
  );
  $c = Number(
    ue(
      "INSERT INTO incidents (est_id, service_key, category, title, description, urgent, created_by, created_at) VALUES (?,?,?,?,?,1,?,?)",
      _e,
      st.key,
      "Technique",
      "Fuite sous le lave-vaisselle",
      "Le sol est mouill\xE9 c\xF4t\xE9 plonge",
      le.Inès,
      J - 20 * 6e4,
    ).lastInsertRowid,
  );
  ue(
    "INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)",
    $c,
    le.Inès,
    J - 20 * 6e4,
    "Signal\xE9 par In\xE8s Kaci",
  );
  ue(
    "INSERT INTO incidents (est_id, service_key, category, title, created_by, created_at) VALUES (?,?,?,?,?,?)",
    _e,
    st.key,
    "Client",
    "Client m\xE9content table 4 (attente)",
    le.Léa,
    J - 50 * 6e4,
  );
  tf(ao("SELECT * FROM establishments WHERE id = ?", _e), st.key);
  ue(
    "UPDATE tasks SET done_by = ?, done_at = ? WHERE service_key = ? AND position < 3 AND checklist_id IN (SELECT id FROM checklists WHERE title = 'Mise en place salle')",
    le.Léa,
    J - 45 * 6e4,
    st.key,
  );
  ue(
    "INSERT INTO tasks (est_id, service_key, title, post, due_at, priority, created_by, created_at) VALUES (?,?,?,?,?,?,?,?)",
    _e,
    st.key,
    "Sortir les poubelles",
    "Plonge",
    J - 25 * 6e4,
    "haute",
    le.Karim,
    J - rt,
  );
  ue(
    "INSERT INTO tasks (est_id, service_key, title, post, due_at, created_by, created_at) VALUES (?,?,?,?,?,?,?)",
    _e,
    st.key,
    "Remplir le bac \xE0 gla\xE7ons",
    "Bar",
    J + rt,
    le.Karim,
    J - rt,
  );
  ((sf = ao("SELECT * FROM equipment WHERE est_id = ? AND name = 'Frigo bar'", _e)),
    (Rc = Number(
      ue(
        "INSERT INTO incidents (est_id, service_key, category, title, urgent, created_by, created_at) VALUES (?,?,?,?,1,?,?)",
        _e,
        st.key,
        "Technique",
        "Frigo bar \xE0 9 \xB0C",
        le.Tom,
        J - 10 * 6e4,
      ).lastInsertRowid,
    )));
  ue(
    "INSERT INTO incident_events (incident_id, member_id, at, text) VALUES (?,?,?,?)",
    Rc,
    le.Tom,
    J - 10 * 6e4,
    "Relev\xE9 hors limites (0 \xB0C \xE0 6 \xB0C) par Tom Roche",
  );
  ue(
    "INSERT INTO readings (est_id, equipment_id, service_key, value, out_of_range, incident_id, member_id, at) VALUES (?,?,?,9,1,?,?,?)",
    _e,
    sf.id,
    st.key,
    Rc,
    le.Tom,
    J - 10 * 6e4,
  );
  st.prev &&
    ue(
      "INSERT INTO handovers (est_id, service_key, author_id, sections, auto, published_at, created_at) VALUES (?,?,?,?,?,?,?)",
      _e,
      st.prev.key,
      le.Karim,
      JSON.stringify({
        Clients: "Table 7 \xE0 rappeler pour son anniversaire",
        Stock: "Plus de citrons, commander avant 10 h",
        Réservations: "Groupe de 14 \xE0 20 h 30",
      }),
      JSON.stringify([
        {
          type: "incident",
          id: $c,
          title: "Fuite sous le lave-vaisselle",
          sub: "Incident urgent ouvert",
        },
      ]),
      J - 3 * rt,
      J - 3 * rt,
    );
  ue(
    "INSERT INTO punches (est_id, member_id, in_at, source, status) VALUES (?,?,?,?, 'open')",
    _e,
    le.Tom,
    J - 2 * rt,
    "tablette",
  );
  ue(
    "INSERT INTO punches (est_id, member_id, in_at, out_at, break_min, source, status) VALUES (?,?,?,?,?,?, 'pending')",
    _e,
    le.Léa,
    J - 7 * rt,
    J - 40 * 6e4,
    30,
    "t\xE9l\xE9phone",
  );
  for (let t of ["Tom", "In\xE8s", "L\xE9a"])
    ue(
      "INSERT INTO punches (est_id, member_id, in_at, out_at, break_min, source, status, validated_by, validated_at) VALUES (?,?,?,?,?,?, 'validated', ?, ?)",
      _e,
      le[t],
      J - ft - 8 * rt,
      J - ft - rt,
      30,
      "tablette",
      le.Karim,
      J - ft,
    );
  Lc = `data:image/png;base64,${je.readFileSync(Pe.resolve("public/icon-192.png")).toString("base64")}`;
  for (let [t, e] of [
    ["identite", vi(J + 20 * ft)],
    ["secu", null],
    ["rib", null],
    ["domicile", null],
    ["contrat", null],
  ]) {
    let n = yc({
      ownerUser: le.u_Julien,
      kind: "doc",
      dataUrl: Lc,
      name: `${t}.png`,
    });
    ue(
      "INSERT INTO documents (user_id, type, file_id, expires, uploaded_at) VALUES (?,?,?,?,?)",
      le.u_Julien,
      t,
      n,
      e,
      J - 10 * ft,
    );
  }
  of = yc({
    ownerUser: le.u_Nadia,
    kind: "doc",
    dataUrl: Lc,
    name: "identite.png",
  });
  ue(
    "INSERT INTO documents (user_id, type, file_id, expires, uploaded_at) VALUES (?,?,?,?,?)",
    le.u_Nadia,
    "identite",
    of,
    vi(J + 400 * ft),
    J - 3 * ft,
  );
  af = Number(
    ue(
      "INSERT INTO dispo_requests (est_id, date, start, end, post, count, note, mode, created_by, created_at, status) VALUES (?,?,?,?,?,?,?,?,?,?, 'ouverte')",
      _e,
      vi(J + ft),
      "19:00",
      "23:30",
      "Salle",
      2,
      "Soir\xE9e priv\xE9e, tenue noire",
      "all",
      le.Karim,
      J - rt,
    ).lastInsertRowid,
  );
  ue(
    "INSERT INTO dispo_responses (request_id, member_id, answer, status, at) VALUES (?,?, 'yes', 'confirmed', ?)",
    af,
    le.Julien,
    J - 30 * 6e4,
  );
  ue(
    "INSERT INTO dispo_requests (est_id, date, start, end, post, count, note, mode, created_by, created_at, status) VALUES (?,?,?,?,?,?,?,?,?,?, 'ouverte')",
    _e,
    vi(J + 3 * ft),
    "18:00",
    "23:00",
    "Salle",
    1,
    "15 \u20AC/h, repas compris",
    "all",
    le.Karim,
    J - 20 * 6e4,
  );
  ue(
    "INSERT INTO messages (est_id, thread, from_id, text, at) VALUES (?,?,?,?,?)",
    _e,
    "pool",
    le.Karim,
    "Gros week-end en vue : pensez \xE0 r\xE9pondre aux demandes \u{1F64F}",
    J - 2 * rt,
  );
  // Nadia est en mission en ce moment : on voit l'écran de service d'un extra
  const hm = (t) => new Date(t).toTimeString().slice(0, 5);
  const mission = ue(
    "INSERT INTO dispo_requests (est_id, date, start, end, post, count, note, mode, created_by, created_at, status) VALUES (?,?,?,?,?,1,'','all',?,?, 'pourvue')",
    _e, vi(J - rt / 2), hm(J - rt / 2), hm(Math.max(J + 3 * rt, st.end)), "Bar", le.Karim, J - 2 * ft,
  ).lastInsertRowid;
  ue("INSERT INTO dispo_responses (request_id, member_id, answer, status, at) VALUES (?,?, 'yes', 'confirmed', ?)", Number(mission), le.Nadia, J - ft);
  seedFeatures(_e, le);
  console.log(`D\xE9mo pr\xEAte : \xAB Le Comptoir \xBB \xB7 service ${st.key}
  Propri\xE9taire 06 00 00 00 01 \xB7 Manager \u202602 \xB7 Employ\xE9 (Tom, bar) \u202603 \xB7 Extra (Julien) \u202606 \xB7 RH \u202608 \xB7 PIN tablette 1234`);
}
