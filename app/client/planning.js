// Rushly : planning de l'équipe. Jour par jour, vue de la semaine, et « Mon planning » pour chaque personne.
import {
  html, useState, useEffect, useApi, useAction, post, toast, go, Header, Icon, Loading, ErrorBox, store, isManager, isoDate, dur, Segmented, Choices, Sheet, getQuery, isPro,
} from "./app.js";
import { Calendar, presets } from "./features.js";

const noon = (iso) => new Date(iso + "T12:00");
const add = (iso, n) => { const d = noon(iso); d.setDate(d.getDate() + n); return isoDate(d.getTime()); };
const mondayOf = (iso) => add(iso, -((noon(iso).getDay() + 6) % 7));
const fr = (iso, o) => noon(iso).toLocaleDateString("fr-FR", o);
const longDay = (iso) => fr(iso, { weekday: "long", day: "numeric", month: "long" });
const LETTERS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const h = (s) => s.replace(":", "h");
const hours = (s) => `${h(s.start)} à ${h(s.end)}`;
const plural = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;
const rel = (iso) => { const t = isoDate(); return iso === t ? "Aujourd'hui" : iso === add(t, 1) ? "Demain" : longDay(iso).replace(/^./, (c) => c.toUpperCase()); };

/** Accueil : prochain service et accès au planning */
export function PlanningCard({ next }) {
  return html`<a class="card planning-card" href="#/planning"><div class="tile blue"><${Icon} n="calendar" /></div>
    <div class="grow"><div class="t">${next ? `${rel(next.date)}, ${hours(next)}` : "Planning"}</div>
      <div class="s">${next ? `Votre prochain service${next.post ? ` · ${next.post}` : ""}` : "Voir les services de la semaine"}</div></div><${Icon} n="chev" /></a>`;
}

function ShiftForm({ data, shift, onDone }) {
  const edit = !!shift.id;
  const [f, setF] = useState({ member_id: shift.member_id || "", dates: [shift.date], date: shift.date, start: shift.start || "", end: shift.end || "", post: shift.post || "", note: shift.note || "" });
  const [busy, run] = useAction();
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const pick = (id) => { const p = data.members.find((m) => m.id === Number(id)); setF((x) => ({ ...x, member_id: id ? Number(id) : "", post: x.post || (p?.post || "").split(",")[0].trim() })); };
  const ok = f.member_id && f.start && f.end && (edit ? f.date : f.dates.length);
  const save = async () => (await run(() => post(edit ? `/planning/shifts/${shift.id}` : "/planning/shifts", f), edit ? "Service enregistré" : "Ajouté au brouillon")) && onDone();
  const del = async () => confirm(shift.published ? "Supprimer ce service ? La personne sera prévenue." : "Supprimer ce service ?") && (await run(() => post(`/planning/shifts/${shift.id}/delete`), "Service supprimé")) && onDone();
  return html`<h3>${edit ? "Modifier le service" : "Ajouter un service"}</h3>
    <label class="lbl" for="pl-who">Personne</label>
    <select id="pl-who" class="input" value=${f.member_id} onChange=${(e) => pick(e.target.value)}><option value="">Choisir…</option>
      ${data.members.map((m) => html`<option value=${m.id} selected=${m.id === f.member_id}>${m.name}${m.post ? ` · ${m.post}` : ""}</option>`)}</select>
    <label class="lbl">${edit ? "Jour" : "Jours"}</label>
    <div class="pl-days">${data.days.map((d, i) => { const on = edit ? f.date === d : f.dates.includes(d); return html`<button type="button" class=${on ? "on" : ""} aria-pressed=${on} aria-label=${longDay(d)}
      onClick=${() => (edit ? set("date")(d) : set("dates")(on ? f.dates.filter((x) => x !== d) : [...f.dates, d]))}><small>${LETTERS[i]}</small>${noon(d).getDate()}</button>`; })}</div>
    <label class="lbl">Horaires</label>
    <div class="chips" style="margin-bottom:10px">${data.services.map((s) => html`<button type="button" class=${`chip${f.start === s.start && f.end === s.end ? " on" : ""}`} onClick=${() => setF((x) => ({ ...x, start: s.start, end: s.end }))}>${s.name} · ${h(s.start)} à ${h(s.end)}</button>`)}</div>
    <div class="pl-times"><input class="input" type="time" aria-label="Début" value=${f.start} onInput=${(e) => set("start")(e.target.value)} /><span>à</span>
      <input class="input" type="time" aria-label="Fin" value=${f.end} onInput=${(e) => set("end")(e.target.value)} /></div>
    ${f.start && f.end && f.end < f.start && html`<div class="s" style="margin-top:6px">Se termine le lendemain</div>`}
    <label class="lbl">Poste (facultatif)</label>
    <${Choices} options=${[...new Set([...data.posts, ...(f.post ? [f.post] : [])])].map((p) => ({ v: p, l: p }))} value=${f.post} onChange=${(v) => set("post")(v === f.post ? "" : v)} />
    <label class="lbl" for="pl-note">Note (facultatif)</label>
    <input id="pl-note" class="input" maxlength="200" placeholder="Ex. : ouverture, groupe de 30 à 20h" value=${f.note} onInput=${(e) => set("note")(e.target.value)} />
    <button class="btn brand block big" style="margin-top:16px" disabled=${busy || !ok} onClick=${save}>${edit ? "Enregistrer" : f.dates.length > 1 ? `Ajouter ${f.dates.length} services` : "Ajouter"}</button>
    ${edit && html`<button class="btn redo block" style="margin-top:10px" disabled=${busy} onClick=${del}>Supprimer</button>`}`;
}

const Badge = ({ s }) => (s.published ? null : html`<span class="badge amber">Brouillon</span>`);

function DayView({ data, day, onEdit, onAdd }) {
  const who = Object.fromEntries(data.members.map((m) => [m.id, m]));
  const shifts = data.shifts.filter((s) => s.date === day), extras = data.extras.filter((x) => x.date === day);
  const away = data.leaves.filter((l) => l.start_date <= day && l.end_date >= day);
  return html`<div class="sec">${longDay(day)} · ${plural(new Set(shifts.map((s) => s.member_id)).size + extras.length, "personne")}</div>
    <div class="card flush">
      ${shifts.map((s) => {
        const off = away.some((l) => l.member_id === s.member_id && !l.half), inner = html`<div class="pl-h">${h(s.start)}<br />${h(s.end)}</div>
          <div class="grow"><div class="t">${who[s.member_id].name}${s.member_id === data.me ? " (vous)" : ""}</div><div class="s">${[s.post, dur(s.ms), s.note].filter(Boolean).join(" · ")}</div></div>
          ${off && html`<span class="badge red">En congé</span>`}<${Badge} s=${s} />`;
        return data.can_edit ? html`<button key=${s.id} class="row" onClick=${() => onEdit(s)}>${inner}<${Icon} n="chev" /></button>` : html`<div key=${s.id} class="row">${inner}</div>`;
      })}
      ${extras.map((x) => html`<div class="row"><div class="pl-h">${h(x.start)}<br />${h(x.end)}</div><div class="grow"><div class="t">${x.name}</div><div class="s">${x.post}</div></div><span class="badge">Extra</span></div>`)}
      ${!shifts.length && !extras.length && html`<div class="empty" style="padding:20px 16px">Personne n'est prévu ce jour-là.</div>`}
    </div>
    ${away.length > 0 && html`<div class="s" style="margin:0 2px 12px"><${Icon} n="sun" s=${14} /> En congé : ${away.map((l) => who[l.member_id].name + (l.half ? (l.half === "am" ? " (matin)" : " (après-midi)") : "")).join(", ")}</div>`}
    ${data.can_edit && html`<button class="btn block big" onClick=${onAdd}><${Icon} n="plus" />Ajouter un service</button>`}`;
}

function WeekView({ data, onEdit, onAdd }) {
  return html`<div class="card flush pl-wrap"><table class="pl-table" aria-label="Tableau de la semaine">
    <thead><tr><th scope="col">Équipe</th>${data.days.map((d, i) => html`<th scope="col" class=${d === data.today ? "today" : ""}><span>${LETTERS[i]}</span> ${noon(d).getDate()}</th>`)}</tr></thead>
    <tbody>${data.members.map((m) => {
      const over = m.contract_h && m.planned_ms > m.contract_h * 36e5;
      return html`<tr><th scope="row">${m.name.split(" ")[0]}<small class=${over ? "over" : ""}>${dur(m.planned_ms)}${m.contract_h ? html` <span>/ ${String(m.contract_h).replace(".", ",")}h</span>` : ""}</small></th>
      ${data.days.map((d) => {
        const list = data.shifts.filter((s) => s.member_id === m.id && s.date === d), off = data.leaves.some((l) => l.member_id === m.id && l.start_date <= d && l.end_date >= d);
        return html`<td class=${d === data.today ? "today" : ""}>${list.map((s) => html`<button class=${`pl-s${s.published ? "" : " draft"}`} disabled=${!data.can_edit} aria-label=${`${m.name}, ${longDay(d)}, ${hours(s)}`} onClick=${() => onEdit(s)}>${h(s.start)}<br />${h(s.end)}</button>`)}
          ${off ? html`<span class="pl-off">Congé</span>` : !list.length && data.can_edit && html`<button class="pl-add" aria-label=${`Ajouter ${m.name}, ${longDay(d)}`} onClick=${() => onAdd(d, m)}>+</button>`}</td>`;
      })}</tr>`;
    })}</tbody></table></div>`;
}

function MineView({ data }) {
  const mine = data.shifts.filter((s) => s.member_id === data.me), me = data.members.find((m) => m.id === data.me);
  const off = (d) => data.leaves.find((l) => l.member_id === data.me && l.start_date <= d && l.end_date >= d);
  return html`<div class="sec">${mine.length ? `${plural(mine.length, "service")} · ${dur(me?.planned_ms || 0)}` : "Aucun service cette semaine"}</div>
    <div class="card flush">${data.days.map((d, i) => {
      const list = mine.filter((s) => s.date === d), l = off(d);
      return html`<div class=${`row${d === data.today ? " cream" : ""}`}><div class="pl-d"><small>${LETTERS[i]}</small>${noon(d).getDate()}</div>
        <div class="grow">${list.map((s) => html`<div class="t">${hours(s)}</div><div class="s">${[s.post, dur(s.ms), s.note].filter(Boolean).join(" · ")}</div>`)}
          ${!list.length && html`<div class="s">${l ? "Congé" : "Pas de service"}</div>`}</div>${d === data.today && html`<span class="badge">Aujourd'hui</span>`}</div>`;
    })}</div>`;
}

export function PlanningPage() {
  const mgr = isManager(store.me), hr = store.me.member.role === "hr", asked = getQuery().get("semaine"), start = /^\d{4}-\d\d-\d\d$/.test(asked || "") ? asked : isoDate();
  const [week, setWeek] = useState(mondayOf(start));
  const [day, setDay] = useState(start);
  const [tab, setTab] = useState(asked && !mgr && !hr ? "mine" : mgr || hr ? "day" : "mine");
  const [form, setForm] = useState(null);
  const [busy, run] = useAction();
  const { data, error, reload } = useApi(`/planning?week=${week}`);
  useEffect(() => { if (asked) (setWeek(mondayOf(start)), setDay(start)); }, [asked]);
  const move = (n) => (setWeek(add(week, n * 7)), setDay(add(week, n * 7) === mondayOf(isoDate()) ? isoDate() : add(week, n * 7)));
  const fresh = data?.week === week; // l'ancienne semaine reste à l'écran une fraction de seconde
  const done = () => (setForm(null), reload());
  const copy = async () => { const r = await run(() => post("/planning/copy", { week })); if (r) (toast(`${plural(r.copied, "service")} copié${r.copied > 1 ? "s" : ""} en brouillon${r.skipped ? `, ${r.skipped} impossible${r.skipped > 1 ? "s" : ""}` : ""}`), reload()); };
  const publish = async () => { const r = await run(() => post("/planning/publish", { week })); if (r) (toast(`Planning publié, ${plural(r.people, "personne")} prévenue${r.people > 1 ? "s" : ""}`), reload()); };
  const tabs = [...(hr ? [] : [{ v: "mine", l: "Moi" }]), { v: "day", l: "Jour" }, { v: "week", l: "Semaine" }];
  return html`<${Header} title="Planning" backTo=${mgr ? "/menu" : "/"} sub=${`Du ${fr(week, { day: "numeric", month: "long" })} au ${fr(add(week, 6), { day: "numeric", month: "long" })}`}
      right=${mgr && fresh && html`<button class="iconbtn dark" aria-label="Ajouter un service" onClick=${() => setForm({ date: day })}><${Icon} n="plus" /></button>`} />
    <div class="pl-nav"><button class="iconbtn" aria-label="Semaine précédente" onClick=${() => move(-1)}><${Icon} n="back" /></button>
      <button class="btn grow" disabled=${week === mondayOf(isoDate())} onClick=${() => (setWeek(mondayOf(isoDate())), setDay(isoDate()))}>${week === mondayOf(isoDate()) ? "Cette semaine" : "Revenir à cette semaine"}</button>
      <button class="iconbtn" style="transform:scaleX(-1)" aria-label="Semaine suivante" onClick=${() => move(1)}><${Icon} n="back" /></button></div>
    <${Segmented} value=${tab} onChange=${setTab} options=${tabs} />
    ${!fresh ? (error ? html`<${ErrorBox} error=${error} reload=${reload} />` : html`<${Loading} />`) : html`
      ${mgr && data.drafts > 0 && html`<div class="card pl-pub"><div class="grow"><div class="t">${plural(data.drafts, "service")} en brouillon</div><div class="s">L'équipe ne les voit pas encore.</div></div>
        <button class="btn brand" disabled=${busy} onClick=${publish}>Publier</button></div>`}
      ${tab === "day" && html`<div class="pl-days">${data.days.map((d, i) => html`<button class=${`${d === day ? "on" : ""}${d === data.today ? " today" : ""}`} aria-pressed=${d === day} aria-label=${longDay(d)} onClick=${() => setDay(d)}><small>${LETTERS[i]}</small>${noon(d).getDate()}</button>`)}</div>
        <${DayView} data=${data} day=${day} onEdit=${setForm} onAdd=${() => setForm({ date: day })} />`}
      ${tab === "week" && html`<${WeekView} data=${data} onEdit=${setForm} onAdd=${(date, m) => setForm({ date, member_id: m.id, post: (m.post || "").split(",")[0].trim() })} />`}
      ${tab === "mine" && html`<${MineView} data=${data} />`}
      ${mgr && tab !== "mine" && add(week, 6) >= data.today && html`<button class="btn block dashed" style="margin-top:12px" disabled=${busy} onClick=${copy}>Copier la semaine précédente</button>`}
      ${mgr && tab !== "mine" && html`<div class="split" style="margin-top:12px"><a class="btn small" href=${`/api/planning/export.csv?from=${week}&to=${add(week, 6)}`}><${Icon} n="download" s=${18} />Excel</a>
        <a class="btn small" href=${`/print/planning?from=${week}&to=${add(week, 6)}`} target="_blank" rel="noopener"><${Icon} n="file" s=${18} />PDF</a></div>`}
      ${form && html`<${Sheet} onClose=${() => setForm(null)}><${ShiftForm} data=${data} shift=${form} onDone=${done} /><//>`}`}`;
}

/** Tous les exports au même endroit : une période, puis Excel ou PDF */
export function ExportsPage() {
  const p = presets(), t = isoDate(), monday = mondayOf(t);
  const list = [p[4], { l: "Ce mois", from: p[3].from, to: t }, { l: "Semaine dernière", from: add(monday, -7), to: add(monday, -1) }, { l: "Cette semaine", from: monday, to: add(monday, 6) }, { l: "Semaine prochaine", from: add(monday, 7), to: add(monday, 13) }];
  const [r, setR] = useState({ from: list[0].from, to: list[0].to });
  const q = `from=${r.from}&to=${r.to}`;
  const item = (icon, title, sub, csv, pdf) => html`<div class="card exp"><div class="tile dark"><${Icon} n=${icon} /></div><div class="grow"><div class="t">${title}</div><div class="s">${sub}</div>
    <div class="exp-b">${csv && html`<a class="btn small" href=${`${csv}?${q}`} aria-label=${`${title}, Excel`}><${Icon} n="download" s=${18} />Excel</a>`}
      ${pdf && html`<a class="btn small" href=${`${pdf}?${q}`} target="_blank" rel="noopener" aria-label=${`${title}, PDF`}><${Icon} n="file" s=${18} />PDF</a>`}</div></div></div>`;
  return html`<${Header} title="Exports" backTo="/menu" sub="Choisissez la période, puis le fichier" />
    <${Calendar} from=${r.from} to=${r.to} onChange=${(from, to) => setR({ from, to })} presetList=${list} />
    <div class="sec">Fichiers</div>
    ${item("clock", "Heures validées", "Pour la paie : arrivées, départs, pauses, corrections", "/api/punches/export.csv", "/print/hours")}
    ${item("calendar", "Planning", "Services publiés, par personne", "/api/planning/export.csv", "/print/planning")}
    ${item("sun", "Congés acceptés", "Dates, type et nombre de jours", "/api/leaves/export.csv")}
    ${isPro(store.me) && html`${item("thermo", "Registre d'hygiène (HACCP)", "Températures, réceptions et nettoyage", null, "/print/haccp")}
      <a class="card exp" href="#/extras" style="text-decoration:none;color:inherit;align-items:center"><div class="tile dark"><${Icon} n="userplus" /></div><div class="grow"><div class="t">Dossiers des extras</div><div class="s">Ouvrez un extra, puis « Télécharger le dossier »</div></div><${Icon} n="chev" /></a>`}`;
}
