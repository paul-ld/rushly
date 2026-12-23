// Démo : historique pour le classement, les heures sup et les congés.
import { run, localDate } from "./rushly.js";

const DAY = 864e5, H = 36e5;
const TITLES = ["Mise en place terrasse", "Recharger les frigos", "Nettoyer la machine à café", "Plier les serviettes", "Vider les poubelles",
  "Préparer les citrons", "Contrôler les dates", "Laver les sols", "Ranger la réserve", "Dresser les tables", "Nettoyer la trancheuse", "Faire les vitres"];

export function seedFeatures(est, m) {
  const now = Date.now();
  const at = (daysAgo, h, min = 0) => {
    const d = new Date(now - daysAgo * DAY);
    d.setHours(h, min, 0, 0);
    return d.getTime();
  };
  // Tâches faites : ce mois-ci et le mois dernier
  const perDay = { Tom: 7, Inès: 6, Léa: 5, Julien: 2 };
  const today = new Date(now).getDate();
  for (let d = 1; d <= today - 1 + 31; d++)
    for (const [who, n] of Object.entries(perDay)) {
      const k = (d * 7 + who.length) % 5; // un peu de variété
      const count = who === "Julien" ? (d % 4 === 0 ? n : 0) : Math.max(0, n - (k === 0 ? n : k % 3)) + (who === "Inès" && d > today ? 2 : 0);
      for (let i = 0; i < count; i++) {
        const t = at(d, 18, 10 + i * 6);
        run(
          "INSERT INTO tasks (est_id, service_key, title, post, due_at, done_by, done_at, created_at) VALUES (?,?,?,?,?,?,?,?)",
          est, `${localDate(t)}|soir`, TITLES[(d + i) % TITLES.length], "", null, m[who], t, t,
        );
      }
    }
  // Gagnant du mois dernier
  const last = new Date(now);
  last.setDate(1);
  last.setMonth(last.getMonth() - 1);
  const lastMonth = localDate(last.getTime()).slice(0, 7);
  run("INSERT OR IGNORE INTO awards (est_id, month, member_id, points, at) VALUES (?,?,?,?,?)", est, lastMonth, m.Inès, 184, now - 5 * DAY);

  // Pointages validés des 3 dernières semaines (Tom fait beaucoup d’heures sup)
  const plan = { Tom: [9, 5], Inès: [7.5, 5], Léa: [5, 5], Karim: [7.5, 5] };
  for (const [who, [hours, days]] of Object.entries(plan))
    for (let d = 2; d <= 21; d++) {
      const wd = new Date(at(d, 12)).getDay();
      if (wd === 0 || (days === 5 && wd === 1)) continue;
      const inAt = at(d, 11, 30), outAt = inAt + (hours + 0.5) * H;
      run(
        "INSERT INTO punches (est_id, member_id, in_at, out_at, break_min, source, status, validated_by, validated_at) VALUES (?,?,?,?,?,?, 'validated', ?, ?)",
        est, m[who], inAt, outAt, 30, "tablette", m.Karim, outAt + H,
      );
    }
  run("UPDATE members SET weekly_hours = 39 WHERE id = ?", m.Karim);
  run("UPDATE members SET weekly_hours = 24 WHERE id = ?", m.Léa);

  // Congés
  const day = (n) => localDate(now + n * DAY);
  const leave = (who, type, a, b, status, note = "", decided = null) =>
    run(
      "INSERT INTO leaves (est_id, member_id, type, start_date, end_date, note, status, decided_by, decided_at, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
      est, m[who], type, day(a), day(b), note, status, decided, decided ? now - 2 * DAY : null, now - 3 * DAY,
    );
  leave("Léa", "conges", 24, 30, "pending", "Mariage de ma sœur");
  leave("Tom", "recup", 9, 9, "pending", "Récup des heures de décembre");
  leave("Inès", "conges", 40, 47, "approved", "", m.Karim);
  leave("Inès", "recup", -6, -6, "approved", "", m.Karim);
  leave("Karim", "conges", 60, 66, "approved", "", m.Sarah);

  // Planning : semaine passée et semaine en cours publiées, semaine prochaine en brouillon
  const monday = -((new Date(now).getDay() + 6) % 7);
  const shift = (who, d, a, b, post, published) =>
    run("INSERT INTO shifts (est_id, member_id, date, start_hm, end_hm, post, published, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?)",
      est, m[who], day(d), a, b, post, published, m.Karim, now - 4 * DAY);
  for (const w of [-1, 0, 1]) {
    const pub = w < 1 ? 1 : 0, at0 = monday + w * 7;
    for (const d of [1, 2, 3, 4, 5]) shift("Tom", at0 + d, "17:00", "23:30", "Bar", pub);
    for (const d of [0, 1, 3, 4, 5]) if (at0 + d !== -6) shift("Inès", at0 + d, "10:30", "17:30", "Salle", pub);
    for (const d of [2, 4, 5, 6]) shift("Léa", at0 + d, "18:00", "23:30", "Salle", pub);
    for (const d of [0, 1, 2, 4, 5]) shift("Karim", at0 + d, "10:00", "18:00", "", pub);
  }
}
