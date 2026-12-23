// Rushly : calendrier, congés, classement, mes heures, heures sup et rythme des checklists.
import {
  html, useState, useEffect, useApi, useAction, post, api, toast, go, Header, Icon, Loading, ErrorBox, store, isManager, isoDate,
  shortDate, dur, hhmm, Segmented, Choices, Footer, Avatar, Sheet, Progress, isPro, getQuery,
} from "./app.js";

const DAY = 864e5;
const pad = (n) => String(n).padStart(2, "0");
const ym = (iso) => iso.slice(0, 7);
const addMonths = (month, n) => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};
const monthTitle = (month) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 15).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
};
const fromIso = (iso) => new Date(iso + "T12:00");
const frDay = (iso) => fromIso(iso).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
const mondayOf = (t = Date.now()) => {
  const d = new Date(t);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return isoDate(d.getTime());
};
const plural = (n, w) => `${String(n).replace(".", ",")} ${w}${n >= 2 ? "s" : ""}`;
const fmtSec = (s) => (s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`);
export const OT_LABEL = { green: "OK", amber: "Beaucoup d'heures sup", red: "À faire récupérer" };

// Présélections du calendrier
export function presets() {
  const now = Date.now(), today = isoDate(now), mon = mondayOf(now);
  const d = new Date(now), m0 = `${ym(today)}-01`;
  const lastM = new Date(d.getFullYear(), d.getMonth() - 1, 1), lastEnd = new Date(d.getFullYear(), d.getMonth(), 0);
  return [
    { l: "Aujourd'hui", from: today, to: today },
    { l: "Cette semaine", from: mon, to: today },
    { l: "Semaine dernière", from: isoDate(fromIso(mon).getTime() - 7 * DAY), to: isoDate(fromIso(mon).getTime() - DAY) },
    { l: "Ce mois", from: m0, to: today },
    { l: "Mois dernier", from: isoDate(lastM.getTime()), to: isoDate(lastEnd.getTime()) },
  ];
}

/* ---------------------------------------------------------------- Calendrier
   Un clic choisit un jour, un second clic choisit la fin de la période. */
export function Calendar({ from, to, onChange, marks = {}, markLabel, onMonth, single, min, max, presetList }) {
  const [month, setMonth] = useState(ym(to || from || isoDate()));
  const [picking, setPicking] = useState(false);
  useEffect(() => onMonth?.(month), [month]);
  useEffect(() => {
    const target = ym(to || from || isoDate());
    if (!picking && target !== month) setMonth(target);
  }, [from, to]);
  const [y, m] = month.split("-").map(Number);
  const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate(), lead = (first.getDay() + 6) % 7;
  const today = isoDate();
  const click = (iso) => {
    if (single) return onChange(iso, iso);
    if (!picking || !from) {
      setPicking(true);
      return onChange(iso, iso);
    }
    setPicking(false);
    iso < from ? onChange(iso, from) : onChange(from, iso);
  };
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(html`<span></span>`);
  for (let d = 1; d <= days; d++) {
    const iso = `${month}-${pad(d)}`;
    const inRange = from && to && iso >= from && iso <= to;
    const edge = iso === from || iso === to;
    const off = (min && iso < min) || (max && iso > max);
    const mk = marks[iso];
    cells.push(html`<button type="button" class=${`cal-d${inRange ? " in" : ""}${edge ? " edge" : ""}${iso === today ? " today" : ""}`} disabled=${off}
      aria-pressed=${!!inRange} aria-label=${frDay(iso) + (mk ? ` · ${markLabel ? markLabel(mk) : "activité"}` : "")} title=${mk && markLabel ? markLabel(mk) : undefined} onClick=${() => click(iso)}>
      ${d}${mk ? html`<i class=${typeof mk == "object" && mk.cls ? mk.cls : ""}></i>` : ""}</button>`);
  }
  return html`<div class="cal card">
    <div class="cal-h">
      <button type="button" class="iconbtn" aria-label="Mois précédent" onClick=${() => setMonth(addMonths(month, -1))}><${Icon} n="back" /></button>
      <b>${monthTitle(month)}</b>
      <button type="button" class="iconbtn" style="transform:scaleX(-1)" aria-label="Mois suivant" onClick=${() => setMonth(addMonths(month, 1))}><${Icon} n="back" /></button>
    </div>
    <div class="cal-g cal-w">${["L", "M", "M", "J", "V", "S", "D"].map((d) => html`<span>${d}</span>`)}</div>
    <div class="cal-g">${cells}</div>
    ${!single && html`<div class="s" style="text-align:center;margin-top:8px">${picking ? "Touchez le dernier jour de la période" : from && to ? (from === to ? frDay(from) : `Du ${frDay(from)} au ${frDay(to)}`) : "Touchez un jour, puis le dernier jour"}</div>`}
    ${presetList && html`<div class="chips scroll" style="margin-top:10px">${presetList.map(
      (p) => html`<button type="button" class=${`chip${p.from === from && p.to === to ? " on" : ""}`} onClick=${() => { setPicking(false); onChange(p.from, p.to); }}>${p.l}</button>`,
    )}</div>`}
  </div>`;
}

/* ---------------------------------------------------------------- Heures sup */
export function OtBadge({ row, short }) {
  if (!row) return null;
  if (row.balance_ms < 15 * 6e4) return short ? null : html`<span class="badge green">Pas d'heures sup</span>`;
  return html`<span class=${`badge ${row.level}`} title=${OT_LABEL[row.level]}>+${row.label} sup</span>`;
}

function OvertimeCard({ data }) {
  if (!data) return null;
  const rows = data.rows.filter((r) => r.balance_ms >= 15 * 6e4);
  return html`<div class="card flush">
    <div style="padding:16px 16px 6px"><h3>Heures supplémentaires</h3>
      <div class="s">Au-delà du contrat, semaine par semaine, moins les récupérations acceptées.</div>
      <div class="chips" style="margin-top:8px;gap:6px"><span class="badge green">Moins de ${data.warn_h} h</span><span class="badge amber">${data.warn_h} h et +</span><span class="badge red">${data.alert_h} h et + : à faire récupérer</span></div></div>
    ${rows.length
      ? rows.map((r) => html`<div class=${`row ot-${r.level}`}>
        <${Avatar} name=${r.name} small /><div class="grow"><div class="t">${r.name}</div>
        <div class="s">${dur(r.worked_ms)} travaillées · contrat ${String(r.contract_h).replace(".", ",")} h/sem.${r.recup_ms ? ` · ${dur(r.recup_ms)} récupérées` : ""}</div></div>
        <${OtBadge} row=${r} /></div>`)
      : html`<div class="empty" style="padding:12px">Personne n'a d'heures sup sur la période.</div>`}
  </div>`;
}

/* Heures validées (managers) : calendrier à la place des dates à écrire */
export function HoursPage() {
  const p = presets();
  const [range, setRange] = useState({ from: p[1].from, to: p[1].to });
  const [month, setMonth] = useState(ym(range.to));
  const q = `from=${range.from}&to=${range.to}`;
  const { data, error, reload } = useApi(`/punches?${q}`);
  const { data: ot } = useApi(`/overtime?${q}`);
  const { data: days } = useApi(`/punches/days?scope=team&month=${month}`);
  const byName = {};
  for (const r of data || []) (byName[r.name] ||= []).push(r);
  const otOf = Object.fromEntries((ot?.rows || []).map((r) => [r.name, r]));
  return html`
    <${Header} title="Heures validées" kicker="Pointage" backTo="/menu" />
    <${Calendar} from=${range.from} to=${range.to} onChange=${(from, to) => setRange({ from, to })} onMonth=${setMonth}
      marks=${days?.days || {}} markLabel=${(ms) => `${dur(ms)} validées`} presetList=${p} />
    <div class="split" style="margin:14px 0">
      <a class="btn small" href=${`/api/punches/export.csv?${q}`}><${Icon} n="download" s=${18} />Excel</a>
      <a class="btn small" href=${`/print/hours?${q}`} target="_blank" rel="noopener"><${Icon} n="file" s=${18} />PDF</a></div>
    <${OvertimeCard} data=${ot} />
    ${data
      ? data.length
        ? Object.entries(byName).map(([name, rows]) => html`<div class=${`card flush ot-card ot-${otOf[name]?.level || "none"}`}>
          <div class="row"><${Avatar} name=${name} small /><div class="grow"><div class="t">${name}</div><div class="s">${rows[0].post || ""}</div></div>
            <div style="text-align:right"><b>${dur(rows.reduce((a, r) => a + r.duration, 0))}</b><div><${OtBadge} row=${otOf[name]} short /></div></div></div>
          <details open=${rows.length <= 5}><summary class="row s" style="cursor:pointer;min-height:40px">${plural(rows.length, "jour")} · voir le détail</summary>
          ${rows.map((r) => html`<div class="row"><div class="grow"><div class="s">${shortDate(r.in_at)} · ${hhmm(r.in_at)} → ${hhmm(r.out_at)} · pause ${r.break_min} min</div>
            ${r.corrections.map((c) => html`<div class="s brand">Corrigé : ${c.reason} (${c.by})</div>`)}</div><span>${dur(r.duration)}</span></div>`)}
          </details>
        </div>`)
        : html`<div class="card empty">Aucune heure validée sur la période.</div>`
      : error ? html`<${ErrorBox} error=${error} reload=${reload} />` : html`<${Loading} />`}`;
}

/* Mes heures (chaque personne) */
const PUNCH_STATUS = { validated: ["green", "Validée"], pending: ["amber", "À valider"], open: ["blue", "En cours"] };
export function MyHoursPage() {
  const p = presets();
  const [range, setRange] = useState({ from: p[1].from, to: p[1].to });
  const [month, setMonth] = useState(ym(range.to));
  const { data, error, reload } = useApi(`/punches/mine?from=${range.from}&to=${range.to}`);
  const { data: days } = useApi(`/punches/days?month=${month}`);
  const ot = data?.overtime_month;
  return html`
    <${Header} title="Mes heures" backTo="/moi" sub="Touchez un jour ou une période sur le calendrier" />
    ${ot && ot.balance_ms >= 15 * 6e4 && html`<div class=${`card ${ot.level === "red" ? "redbg" : ot.level === "amber" ? "amberbg" : "greenbg"}`} style="display:flex;gap:12px;align-items:center">
      <div class="grow"><div class="kicker">Ce mois-ci</div><div class="t">+${ot.label} d'heures sup</div>
        <div class="s">Contrat ${String(ot.contract_h).replace(".", ",")} h/semaine${ot.recup_ms ? ` · ${dur(ot.recup_ms)} déjà récupérées` : ""}</div></div>
      <a class="btn small" href="#/conges?type=recup">Demander une récup</a></div>`}
    <${Calendar} from=${range.from} to=${range.to} onChange=${(from, to) => setRange({ from, to })} onMonth=${setMonth}
      marks=${days?.days || {}} markLabel=${(ms) => `${dur(ms)} travaillées`} presetList=${p} />
    ${data
      ? html`<div class="card flush">
        <div class="row"><div class="grow t">${range.from === range.to ? frDay(range.from) : `Du ${frDay(range.from)} au ${frDay(range.to)}`}</div><b>${dur(data.total)}</b></div>
        ${data.rows.length
          ? data.rows.map((r) => html`<div class="row"><div class="grow"><div class="t" style="font-weight:600">${shortDate(r.in_at)}</div>
            <div class="s">${hhmm(r.in_at)} → ${r.out_at ? hhmm(r.out_at) : "…"}${r.break_min ? ` · pause ${r.break_min} min` : ""}</div></div>
            <span class=${`badge ${PUNCH_STATUS[r.status]?.[0] || ""}`}>${PUNCH_STATUS[r.status]?.[1] || r.status}</span><b style="margin-left:8px">${r.out_at ? dur(r.duration) : ""}</b></div>`)
          : html`<div class="empty">Aucune heure sur cette période.</div>`}
      </div>`
      : error ? html`<${ErrorBox} error=${error} reload=${reload} />` : html`<${Loading} />`}`;
}

/* ---------------------------------------------------------------- Congés */
const LEAVE_STATUS = { pending: ["amber", "En attente"], approved: ["green", "Acceptée"], refused: ["red", "Refusée"], cancelled: ["", "Annulée"] };
const workDays = (from, to, half) => {
  let n = 0;
  for (let t = fromIso(from).getTime(); t <= fromIso(to).getTime(); t += DAY) if (new Date(t).getDay() !== 0) n++;
  return Math.max(0, n - (half ? 0.5 : 0));
};
const period = (l) => (l.start_date === l.end_date ? `${frDay(l.start_date)}${l.half ? (l.half === "am" ? " matin" : " après-midi") : ""}` : `Du ${frDay(l.start_date)} au ${frDay(l.end_date)}`);

function LeaveForm({ types, onDone }) {
  const initial = getQuery().get("type");
  const [f, setF] = useState({ type: types[initial] ? initial : "conges", start: "", end: "", half: "", note: "" });
  const [busy, run] = useAction();
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const n = f.start ? workDays(f.start, f.end || f.start, f.half) : 0;
  const send = async () => {
    if (!f.start) return toast("Choisissez les dates sur le calendrier", true);
    (await run(() => post("/leaves", f), "Demande envoyée à votre manager")) && onDone();
  };
  return html`<div>
    <label class="lbl" style="margin-top:0">Type</label>
    <${Choices} options=${Object.entries(types).map(([v, l]) => ({ v, l }))} value=${f.type} onChange=${set("type")} />
    <label class="lbl">Dates</label>
    <${Calendar} from=${f.start} to=${f.end} min=${isoDate(Date.now() - 30 * DAY)} onChange=${(start, end) => setF({ ...f, start, end, half: start === end ? f.half : "" })} />
    ${f.start && f.start === f.end && html`<${Segmented} value=${f.half} onChange=${set("half")} options=${[{ v: "", l: "Journée" }, { v: "am", l: "Matin" }, { v: "pm", l: "Après-midi" }]} />`}
    <label class="lbl">Message (facultatif)</label>
    <input class="input" maxlength="300" placeholder="Ex. : mariage, récup des heures de décembre…" value=${f.note} onInput=${(e) => set("note")(e.target.value)} />
    <button class="btn brand block big" style="margin-top:16px" disabled=${busy || !f.start} onClick=${send}>
      ${f.start ? `Envoyer la demande · ${plural(n, "jour")}` : "Choisissez les dates"}</button>
    <div class="s" style="text-align:center;margin-top:6px">Jours ouvrables, du lundi au samedi</div>
  </div>`;
}

function LeaveRow({ l, team, others, reload }) {
  const [busy, run] = useAction();
  const [st, label] = LEAVE_STATUS[l.status] || ["", l.status];
  const me = store.me.member;
  const decide = async (approve) => {
    let note = "";
    if (!approve) {
      note = prompt("Motif du refus (facultatif) :", "");
      if (note === null) return;
    }
    (await run(() => post(`/leaves/${l.id}/decide`, { approve, note }), approve ? "Demande acceptée" : "Demande refusée")) && reload();
  };
  const cancel = async () => confirm("Annuler cette demande ?") && (await run(() => post(`/leaves/${l.id}/cancel`), "Demande annulée")) && reload();
  const canCancel = ["pending", "approved"].includes(l.status) && (l.member_id === me.id ? l.status === "pending" || l.start_date > isoDate() : team);
  return html`<div class="card">
    <div style="display:flex;gap:10px;align-items:flex-start">
      ${team && html`<${Avatar} name=${l.name} small />`}
      <div class="grow">
        ${team && html`<div class="t">${l.name}</div>`}
        <div class=${team ? "s" : "t"}>${l.type_label} · ${plural(l.days, "jour")}</div>
        <div class="s">${period(l)}</div>
        ${l.note && html`<div class="s" style="margin-top:4px">« ${l.note} »</div>`}
        ${others > 0 && l.status === "pending" && html`<div class="s brand" style="margin-top:4px">⚠ ${plural(others, "autre personne")} absente${others > 1 ? "s" : ""} sur ces dates</div>`}
        ${l.status !== "pending" && l.decided_name && html`<div class="s" style="margin-top:4px">${label} par ${l.decided_name}${l.decision_note ? ` : ${l.decision_note}` : ""}</div>`}
      </div>
      <span class=${`badge ${st}`}>${label}</span>
    </div>
    ${team && l.status === "pending" && (l.member_id !== me.id || me.role === "owner") && html`<div class="split" style="margin-top:12px">
      <button class="btn redo" disabled=${busy} onClick=${() => decide(false)}>Refuser</button>
      <button class="btn green" disabled=${busy} onClick=${() => decide(true)}><${Icon} n="check" />Accepter</button></div>`}
    ${canCancel && !(team && l.status === "pending") && html`<div style="text-align:right;margin-top:8px"><button class="link red" disabled=${busy} onClick=${cancel}>Annuler la demande</button></div>`}
  </div>`;
}

export function LeavesPage() {
  const mgr = isManager(store.me);
  const [tab, setTab] = useState(mgr ? "team" : "mine");
  const [form, setForm] = useState(!!getQuery().get("type"));
  const { data, error, reload } = useApi(`/leaves?scope=${tab}`);
  if (!data) return error ? html`<${ErrorBox} error=${error} reload=${reload} />` : html`<${Loading} />`;
  const items = data.items;
  const overlap = (l) => items.filter((o) => o.id !== l.id && o.member_id !== l.member_id && ["approved", "pending"].includes(o.status) && o.start_date <= l.end_date && o.end_date >= l.start_date).length;
  const today = isoDate();
  const pending = items.filter((l) => l.status === "pending");
  const upcoming = items.filter((l) => l.status === "approved" && l.end_date >= today);
  const past = items.filter((l) => !pending.includes(l) && !upcoming.includes(l));
  const section = (title, list, empty) => html`<label class="lbl">${title}${list.length ? ` · ${list.length}` : ""}</label>
    ${list.length ? list.map((l) => html`<${LeaveRow} key=${l.id} l=${l} team=${data.team} others=${data.team ? overlap(l) : 0} reload=${reload} />`) : html`<div class="card empty">${empty}</div>`}`;
  return html`
    <${Header} title="Congés" backTo=${mgr ? "/menu" : "/moi"} sub=${data.team ? "Demandes de l'équipe" : `${plural(data.taken_year, "jour")} de congés payés déjà pris cette année`}
      right=${html`<button class="iconbtn dark" aria-label="Nouvelle demande" onClick=${() => setForm(true)}><${Icon} n="plus" /></button>`} />
    ${mgr && html`<${Segmented} value=${tab} onChange=${setTab} options=${[{ v: "team", l: "Équipe" }, { v: "mine", l: "Mes demandes" }]} />`}
    ${data.team
      ? html`${section("À traiter", pending, "Aucune demande en attente.")}${section("À venir", upcoming, "Aucune absence prévue.")}
        ${past.length > 0 && section("Passées et refusées", past, "")}`
      : html`<button class="btn brand block big" onClick=${() => setForm(true)}><${Icon} n="plus" />Demander des congés</button>
        ${section("Mes demandes", items, "Aucune demande pour l'instant.")}`}
    ${form && html`<${Sheet} onClose=${() => setForm(false)}><h3 style="margin-bottom:12px">Nouvelle demande</h3>
      <${LeaveForm} types=${data.types} onDone=${() => { setForm(false); tab === "mine" ? reload() : setTab("mine"); }} /><//>`}`;
}

/* ---------------------------------------------------------------- Points et classement */
const MEDAL = ["🥇", "🥈", "🥉"];
const rankLabel = (r) => (r === 1 ? "1er" : `${r}e`);

function LevelBar({ level, lifetime }) {
  if (!level.next) return html`<div class="s">Niveau maximum atteint 👑</div>`;
  const pct = (lifetime - level.from) / (level.next - level.from);
  return html`<div style="margin-top:8px"><${Progress} pct=${Math.min(1, pct)} />
    <div class="s" style="margin-top:4px">Encore ${plural(level.next - lifetime, "point")} pour devenir ${level.next_name}</div></div>`;
}

export function PointsCard({ p }) {
  if (!p) return null;
  return html`<a class="card points-card" href="#/classement" style="display:block;text-decoration:none">
    <div style="display:flex;gap:12px;align-items:center">
      <div class="tile amber"><${Icon} n="trophy" /></div>
      <div class="grow"><div class="t">${plural(p.points, "point")} ce mois</div>
        <div class="s">${p.rank ? `${rankLabel(p.rank)} sur ${p.of}` : "Pas encore classé"} · Niveau ${p.level.n} · ${p.level.name}</div></div>
      <${Icon} n="chev" /></div>
    <${LevelBar} level=${p.level} lifetime=${p.lifetime} />
  </a>`;
}

export function LeaderboardPage() {
  const [month, setMonth] = useState(null);
  const { data, error, reload } = useApi(`/points${month ? `?month=${month}` : ""}`, { poll: 3e4 });
  if (!data) return error ? html`<${ErrorBox} error=${error} reload=${reload} />` : html`<${Loading} />`;
  const back = isManager(store.me) ? "/menu" : "/moi";
  if (!data.enabled) return html`<${Header} title="Classement" backTo=${back} /><div class="card empty">Les points sont désactivés dans les réglages.</div>`;
  const top = data.ranking.slice(0, 3).filter((r) => r.points > 0);
  const me = store.me.member;
  return html`
    <${Header} title="Classement" backTo=${back} sub="1 tâche faite = 1 point" />
    <div class="cal-h card" style="margin-bottom:12px">
      <button class="iconbtn" aria-label="Mois précédent" onClick=${() => setMonth(data.prev)}><${Icon} n="back" /></button>
      <b style="text-transform:capitalize">${data.label}</b>
      <button class="iconbtn" style="transform:scaleX(-1)" aria-label="Mois suivant" disabled=${!data.next} onClick=${() => setMonth(data.next)}><${Icon} n="back" /></button>
    </div>
    ${["employee", "extra"].includes(me.role) && html`<div class="card dark">
      <div class="kicker" style="color:inherit;opacity:.7">${data.current ? "Mon mois" : data.label}</div>
      <div style="display:flex;align-items:baseline;gap:10px"><b style="font-size:40px">${data.me.points}</b><span>point${data.me.points > 1 ? "s" : ""}${data.me.rank ? ` · ${rankLabel(data.me.rank)} sur ${data.me.of}` : ""}</span></div>
      <div class="t">Niveau ${data.me.level.n} · ${data.me.level.name}</div>
      <${LevelBar} level=${data.me.level} lifetime=${data.me.lifetime} />
    </div>`}
    ${top.length > 0 && html`<div class="podium">${[1, 0, 2].map((i) => top[i] && html`<div class=${`pod pod${i + 1}`}>
      <div style="font-size:28px">${MEDAL[i]}</div><${Avatar} name=${top[i].name} small /><div class="t">${top[i].name.split(" ")[0]}</div><div class="s">${top[i].points} pts</div><div class="bar"></div></div>`)}</div>`}
    <div class="card flush">${data.ranking.length
      ? data.ranking.map((r) => html`<div class=${`row${r.id === me.id ? " cream" : ""}`}>
        <b style="width:34px;text-align:center">${r.rank <= 3 && r.points > 0 ? MEDAL[r.rank - 1] : r.rank}</b>
        <${Avatar} name=${r.name} small /><div class="grow"><div class="t">${r.name}${r.id === me.id ? " (moi)" : ""}</div><div class="s">Niv. ${r.level.n} · ${r.level.name}${r.post ? ` · ${r.post}` : ""}</div></div>
        <b>${r.points}</b></div>`)
      : html`<div class="empty">Personne n'a encore de points ce mois-ci.</div>`}</div>
    ${data.winners.length > 0 && html`<label class="lbl">Gagnants des mois précédents</label><div class="card flush">${data.winners.map(
      (w) => html`<div class="row"><span style="font-size:22px">🏆</span><div class="grow"><div class="t" style="text-transform:capitalize">${w.label}</div><div class="s">${w.name}${w.me ? " (moi)" : ""}</div></div><b>${w.points} pts</b></div>`,
    )}</div>`}
    <details class="card" style="margin-top:12px"><summary class="t" style="cursor:pointer">Les niveaux</summary>
      ${data.levels.map((l) => html`<div class="row" style="padding:8px 0"><div class="grow">${l.n}. ${l.name}</div><span class="s">${l.from} pts</span></div>`)}
      <div class="s" style="margin-top:8px">Le niveau dépend de tous vos points depuis votre arrivée. Le classement repart à zéro chaque mois ; le gagnant est annoncé le 1er.</div>
    </details>`;
}

/* ---------------------------------------------------------------- Accueil */
export function HomeExtras({ data }) {
  const mgr = isManager(store.me);
  const red = (data.overtime || []).filter((r) => r.level === "red"), amber = (data.overtime || []).filter((r) => r.level === "amber");
  return html`
    ${mgr && data.leaves_pending > 0 && html`<a class="card amberbg" href="#/conges" style="display:flex;gap:12px;align-items:center;text-decoration:none">
      <${Icon} n="sun" /><b style="flex:1">${data.leaves_pending} demande${data.leaves_pending > 1 ? "s" : ""} de congés à traiter</b><${Icon} n="chev" /></a>`}
    ${mgr && red.length + amber.length > 0 && isPro(store.me) && html`<a class=${`card ${red.length ? "redbg" : "amberbg"}`} href="#/heures" style="display:block;text-decoration:none">
      <div style="display:flex;gap:12px;align-items:center"><${Icon} n="clock" /><b style="flex:1">${red.length ? `${red.length} personne${red.length > 1 ? "s" : ""} à faire récupérer` : "Heures sup à surveiller"}</b><${Icon} n="chev" /></div>
      <div class="chips" style="margin-top:8px;gap:6px">${[...red, ...amber].map((r) => html`<span class=${`badge ${r.level}`}>${r.name.split(" ")[0]} +${r.label}</span>`)}</div></a>`}
    ${data.points && html`<${PointsCard} p=${data.points} />`}
    ${data.away_today?.length > 0 && html`<div class="s" style="margin:4px 2px 10px"><${Icon} n="sun" s=${14} /> Absent${data.away_today.length > 1 ? "s" : ""} aujourd'hui : ${data.away_today.map((a) => `${a.name} (${a.type.toLowerCase()})`).join(", ")}</div>`}`;
}

/* ---------------------------------------------------------------- Checklists : rythme */
const skew = new WeakMap();
export function paceState(data) {
  if (!data?.pace?.on || !data.pace.ref) return null;
  if (!skew.has(data)) skew.set(data, (data.now || Date.now()) - Date.now());
  const now = Date.now() + skew.get(data);
  return { ...data.pace, now, readyAt: (item) => data.pace.ref + Math.max(item.min_sec || 0, data.pace.default_sec) * 1000 };
}
// Vérifie avant d'envoyer : évite un aller-retour quand c'est trop tôt
export function paceBlocked(data, item) {
  const p = paceState(data);
  if (!p || item.done_at) return false;
  const wait = Math.ceil((p.readyAt(item) - p.now) / 1000);
  if (wait <= 0) return false;
  toast(`Pas si vite ! « ${item.title} » prend au moins ${fmtSec(Math.max(item.min_sec || 0, p.default_sec))}. Encore ${fmtSec(wait)}.`, true);
  return true;
}
export function PaceBanner({ data }) {
  const [, tick] = useState(0);
  const p = paceState(data);
  const pending = (data?.items || []).filter((i) => !i.done_at);
  const next = p && pending.length ? Math.min(...pending.map(p.readyAt)) : 0;
  const wait = p ? Math.ceil((next - p.now) / 1000) : 0;
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => tick((n) => n + 1), 1000);
    return () => clearTimeout(t);
  });
  if (!p || !pending.length) return null;
  return html`<div class=${`pace ${wait > 0 ? "wait" : "ok"}`} role="status">
    <${Icon} n="clock" s=${18} />${wait > 0 ? html`Prochaine tâche cochable dans <b>${Math.floor(wait / 60)}:${pad(wait % 60)}</b>` : "Prenez le temps de bien faire chaque point"}</div>`;
}
export const durationHint = (item, data) =>
  item.min_sec > (data?.pace?.default_sec || 0) && item.min_sec >= 60 ? ` · ≈ ${fmtSec(item.min_sec)}` : "";
export const MIN_OPTIONS = [0, 30, 60, 120, 300, 600, 900, 1800];
export const minLabel = (s) => (s ? fmtSec(s) : "Durée");
export const pointsToast = (r) => r?.done && r.points != null && toast(`+1 point ⭐ · ${r.points} ce mois`);
