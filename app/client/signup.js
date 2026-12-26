// Rushly : connexion, création de compte (e-mail → rôle → équipe ou établissement) et premiers pas.
import { buzz } from "./haptics.js";
import { InstallCard, isInstalled, canInstall, useInstall, guides } from "./install.js";
import {
  html, useState, useEffect, useRef, useApi, useAction, post, toast, go, Icon, Loading, store, Sheet, Segmented, getQuery, refreshMe,
  ROLE_LABELS, enableNotifications, isManager, Header,
} from "./app.js";

/* ---------------------------------------------------------------- Téléphone : pays avec drapeau
   Drapeaux dessinés en SVG : les emojis drapeaux ne s'affichent pas sous Windows. */
const bands = (dir, ...colors) => {
  const n = colors.length;
  return colors.map((c, i) => (dir === "v" ? `<rect x="${(i * 24) / n}" width="${24 / n}" height="16" fill="${c}"/>` : `<rect y="${(i * 16) / n}" width="24" height="${16 / n}" fill="${c}"/>`)).join("");
};
const COUNTRIES = [
  { id: "CH", name: "Suisse", dial: "41", ex: "079 123 45 67", flag: '<rect width="24" height="16" fill="#d8232a"/><path d="M10.4 3h3.2v3.4H17v3.2h-3.4V13h-3.2V9.600H7V6.400h3.4z" fill="#fff"/>' },
  { id: "FR", name: "France", dial: "33", ex: "06 12 34 56 78", flag: bands("v", "#0055a4", "#fff", "#ef4135") },
  { id: "BE", name: "Belgique", dial: "32", ex: "0470 12 34 56", flag: bands("v", "#111", "#fdda24", "#ef3340") },
  { id: "LU", name: "Luxembourg", dial: "352", ex: "621 123 456", flag: bands("h", "#ef3340", "#fff", "#00a3e0") },
  { id: "MC", name: "Monaco", dial: "377", ex: "06 12 34 56 78", flag: bands("h", "#ce1126", "#fff") },
  { id: "DE", name: "Allemagne", dial: "49", ex: "0151 23456789", flag: bands("h", "#111", "#d00", "#ffce00") },
  { id: "AT", name: "Autriche", dial: "43", ex: "0664 1234567", flag: bands("h", "#ed2939", "#fff", "#ed2939") },
  { id: "IT", name: "Italie", dial: "39", ex: "312 345 6789", keep0: true, flag: bands("v", "#009246", "#fff", "#ce2b37") },
  { id: "ES", name: "Espagne", dial: "34", ex: "612 34 56 78", flag: bands("h", "#aa151b", "#f1bf00", "#f1bf00", "#aa151b") },
  { id: "PT", name: "Portugal", dial: "351", ex: "912 345 678", flag: '<rect width="24" height="16" fill="#da291c"/><rect width="9.6" height="16" fill="#046a38"/><circle cx="9.6" cy="8" r="3" fill="#ffe900"/>' },
];
const Flag = ({ c }) => html`<svg class="flag" viewBox="0 0 24 16" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: c.flag }}></svg>`;
const TZ_COUNTRY = { "Europe/Zurich": "CH", "Europe/Paris": "FR", "Europe/Brussels": "BE", "Europe/Luxembourg": "LU", "Europe/Monaco": "MC", "Europe/Berlin": "DE", "Europe/Vienna": "AT", "Europe/Rome": "IT", "Europe/Madrid": "ES", "Europe/Lisbon": "PT" };
export function defaultCountry() {
  const id = localStorage.getItem("rush-country") || TZ_COUNTRY[Intl.DateTimeFormat().resolvedOptions().timeZone] || "CH";
  return COUNTRIES.find((c) => c.id === id) || COUNTRIES[0];
}
// « 079 123 45 67 » + Suisse → « +41791234567 ». Un numéro déjà tapé avec + ou 00 est gardé tel quel.
export function fullPhone(c, value) {
  const v = value.replace(/[^\d+]/g, "");
  if (v.startsWith("+")) return v;
  if (v.startsWith("00")) return "+" + v.slice(2);
  return "+" + c.dial + (c.keep0 ? v : v.replace(/^0/, ""));
}
export const phoneOk = (p) => /^\+\d{10,15}$/.test(p);
export function PhoneInput({ value, onChange, country, onCountry }) {
  const [open, setOpen] = useState(false);
  return html`<div class="phone">
    <button type="button" class="input country" aria-label=${`Pays : ${country.name}, +${country.dial}`} onClick=${() => setOpen(true)}><${Flag} c=${country} />+${country.dial}<${Icon} n="chev" s=${14} /></button>
    <input class="input strong" type="tel" inputmode="tel" autocomplete="tel-national" aria-label="Numéro de téléphone" value=${value} placeholder=${country.ex} onInput=${(e) => onChange(e.target.value)} />
    ${open && html`<${Sheet} onClose=${() => setOpen(false)}><h3>Votre pays</h3>
      <div class="countries">${COUNTRIES.map((c) => html`<button type="button" class="row" aria-pressed=${c.id === country.id} onClick=${() => {
        localStorage.setItem("rush-country", c.id);
        onCountry(c);
        setOpen(false);
      }}><${Flag} c=${c} /><span class="grow t">${c.name}</span><span class="s">+${c.dial}</span>${c.id === country.id && html`<${Icon} n="check" s=${18} />`}</button>`)}</div>
      <div class="s" style="margin-top:10px">Autre pays : tapez le numéro complet, avec le +.</div><//>`}
  </div>`;
}

function AutoInput(props) {
  const ref = useRef();
  useEffect(() => ref.current?.focus(), []);
  return html`<input ref=${ref} ...${props} />`;
}

/* ---------------------------------------------------------------- Numéro puis code reçu par SMS */
// Sans Twilio, le code part par e-mail (store.me.login = "email"). Avec Twilio : SMS, l'e-mail restant possible.
export const byEmail = () => store.me?.login === "email" && !getQuery().get("tel");
export const cleanEmail = (v) => v.trim().toLowerCase();
export const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(cleanEmail(v));
// Bouton Google : la page part chez Google, puis revient sur next, connectée
const GoogleButton = ({ next }) => html`<a class="btn block big google" href=${`/api/auth/google?next=${encodeURIComponent(next)}`}>
    <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M46.1 24.6c0-1.600-.1-3.100-.4-4.600H24v8.700h12.400a10.600 10.600 0 0 1-4.600 7v5.700h7.400c4.400-4 6.900-10 6.900-16.800z"/><path fill="#34A853" d="M24 47c6.200 0 11.500-2.100 15.200-5.600l-7.400-5.700c-2.100 1.400-4.700 2.200-7.800 2.200-6 0-11.100-4.100-12.900-9.500H3.500v5.900A23 23 0 0 0 24 47z"/><path fill="#FBBC05" d="M11.100 28.400a13.800 13.800 0 0 1 0-8.800v-5.900H3.500a23 23 0 0 0 0 20.600z"/><path fill="#EA4335" d="M24 10.100c3.400 0 6.400 1.200 8.800 3.400l6.500-6.500A23 23 0 0 0 3.500 13.700l7.600 5.900c1.800-5.400 6.900-9.500 12.900-9.500z"/></svg>
    Continuer avec Google</a><div class="or">ou</div>`;
// source : d'où vient l'adresse (inscription, invitation, connexion). À l'inscription, l'e-mail est toujours demandé.
function PhoneAndCode({ invite, name, onDone, footer, password, source = "connexion", next = "/" }) {
  const [mail, setMail] = useState(source === "inscription" || byEmail);
  const [country, setCountry] = useState(defaultCountry);
  const [value, setValue] = useState("");
  const [sent, setSent] = useState("");
  const [code, setCode] = useState("");
  const [busy, run] = useAction();
  const phone = mail ? cleanEmail(value) : fullPhone(country, value);
  const valid = mail ? emailOk(value) : phoneOk(phone);
  const id = (v) => (v.includes("@") ? { email: v } : { phone: v });
  const send = async (e) => {
    e?.preventDefault();
    const r = await run(() => post("/auth/send", { ...id(phone), source }));
    if (!r) return;
    setSent(phone);
    if (r.devCode) (setCode(r.devCode), toast(`Mode test : code ${r.devCode}`));
  };
  const verify = async (e) => {
    e.preventDefault();
    await run(async () => { const r = await post("/auth/verify", { ...id(sent), code, source, invite, name: name || undefined }); buzz("ok"); await onDone(r); });
  };
  const [pass, setPass] = useState(null); // null : connexion par code
  if (pass !== null)
    return html`<form onSubmit=${async (e) => {
      e.preventDefault();
      await run(async () => onDone(await post("/auth/password", { ...id(phone), password: pass })));
    }}><label class="lbl">Adresse e-mail</label><input class="input strong" type="email" autocomplete="username" autocapitalize="off" spellcheck="false" aria-label="Adresse e-mail" value=${value} onInput=${(e) => setValue(e.target.value)} />
      <label class="lbl">Mot de passe</label><input class="input strong" type="password" autocomplete="current-password" aria-label="Mot de passe" value=${pass} onInput=${(e) => setPass(e.target.value)} />
      <button class="btn brand block big" style="margin-top:20px" disabled=${busy || !valid || !pass}>Se connecter</button>
      <button type="button" class="link linkbtn" onClick=${() => setPass(null)}>Recevoir plutôt un code</button></form>`;
  if (!sent)
    return html`${store.me.google && html`<${GoogleButton} next=${next} />`}<form onSubmit=${send}><label class="lbl">${mail ? "Adresse e-mail" : "Numéro de téléphone"}</label>
      ${mail ? html`<input class="input strong" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" aria-label="Adresse e-mail" placeholder="prenom@exemple.ch" value=${value} onInput=${(e) => setValue(e.target.value)} />`
        : html`<${PhoneInput} value=${value} onChange=${setValue} country=${country} onCountry=${setCountry} />`}
      <button class="btn brand block big" style="margin-top:20px" disabled=${busy || !valid || name === ""}>${mail ? "Recevoir un code par e-mail" : "Recevoir un code par SMS"}</button>
      ${store.me.login === "sms" && source !== "inscription" && html`<button type="button" class="link linkbtn" onClick=${() => (setMail(!mail), setValue(""))}>${mail ? "Utiliser mon numéro de téléphone" : "Utiliser mon adresse e-mail"}</button>`}
      ${password && mail && html`<button type="button" class="link linkbtn" onClick=${() => setPass("")}>Se connecter avec un mot de passe</button>`}
      <div class="s" style="margin-top:14px">${mail ? "Votre adresse" : "Votre numéro"} sert à votre compte et à vous recontacter au sujet de votre inscription. <a class="link" href="/confidentialite" target="_blank" rel="noopener">Confidentialité</a></div>${footer}</form>`;
  return html`<form onSubmit=${verify}><label class="lbl">Code reçu ${sent.includes("@") ? "à" : "au"} ${sent}</label>
      <${AutoInput} class="input strong code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Code à 6 chiffres" value=${code} onInput=${(e) => setCode(e.target.value.replace(/\D/g, ""))} />
      ${sent.includes("@") && html`<div class="s" style="margin-top:8px">Rien reçu ? Regardez aussi dans les courriers indésirables.</div>`}
      <button class="btn brand block big" style="margin-top:20px" disabled=${busy || code.length !== 6}>Valider</button>
      <div class="split" style="margin-top:12px"><button type="button" class="btn small" onClick=${() => (setSent(""), setCode(""))}>${sent.includes("@") ? "Changer d'adresse" : "Changer de numéro"}</button>
        <button type="button" class="btn small" disabled=${busy} onClick=${send}>Renvoyer le code</button></div></form>`;
}

export function Login() {
  useEffect(() => {
    const g = getQuery().get("google");
    if (g) toast(g === "code" ? "Vous avez déjà un compte : recevez un code pour vous connecter" : "La connexion avec Google n'a pas abouti, réessayez ou recevez un code");
  }, []);
  return html`<div class="app nonav"><div style="margin:40px 0 28px"><div class="kicker" style="font-size:15px">Rushly</div><h1>Connexion</h1>
      <div class="sub">Le service, sans papier ni groupe WhatsApp.</div></div>
    <${PhoneAndCode} password onDone=${async (r) => {
      if (r.needsSetup) toast("Vous n'avez pas encore d'équipe : terminons votre compte");
      await refreshMe();
      go(r.needsSetup ? "/inscription" : r.needsName ? "/moi?nom=1" : "/");
    }} footer=${html`<div class="card signup-link"><div class="grow"><div class="t">Pas encore de compte ?</div><div class="s">Gérant, manager, employé ou extra</div></div>
      <a class="btn" href="#/inscription">Créer un compte</a></div><${InstallCard} />`} /></div>`;
}

// Pays de l'établissement : fixe la semaine de référence du planning et des heures supplémentaires (mêmes valeurs côté serveur)
export const WORK = { CH: { l: "Suisse", h: 42 }, FR: { l: "France", h: 35 }, BE: { l: "Belgique", h: 38 }, LU: { l: "Luxembourg", h: 40 }, XX: { l: "Autre pays", h: 40 } };
export const guessWork = () => { const c = TZ_COUNTRY[Intl.DateTimeFormat().resolvedOptions().timeZone]; return WORK[c] ? c : c ? "XX" : ""; };
export function WorkCountry({ value, onChange }) {
  return html`<label class="lbl" for="work-country">Pays de l'établissement</label>
    <select id="work-country" class="input" required value=${value} onChange=${(e) => onChange(e.target.value)}><option value="" disabled selected=${!value}>Choisir…</option>
      ${Object.entries(WORK).map(([id, c]) => html`<option value=${id} selected=${id === value}>${c.l}</option>`)}</select>
    ${value && html`<div class="s" style="margin-top:6px">Planning sur une base de ${WORK[value].h} h par semaine pour un plein temps, modifiable dans les réglages.</div>`}`;
}

// Conditions générales : la case n'existe que si elles sont publiées (me.legal, réglé dans config.php)
export const termsOk = (v) => !store.me.legal || v;
export function Terms({ value, onChange }) {
  return !store.me.legal ? null : html`<label class="terms"><input type="checkbox" checked=${value} onChange=${(e) => onChange(e.target.checked)} />
    <span>J'accepte les <a class="link" href="/conditions" target="_blank" rel="noopener">conditions générales</a> et l'<a class="link" href="/sous-traitance" target="_blank" rel="noopener">accord de sous-traitance des données</a>.</span></label>`;
}

/* ---------------------------------------------------------------- Création de compte */
const ROLES = {
  gerant: { role: "owner", icon: "home", label: "Gérant", sub: "Je dirige l'établissement", create: true },
  manager: { role: "manager", icon: "list", label: "Manager", sub: "Je gère l'équipe et le service", create: true },
  employe: { role: "employee", icon: "user", label: "Employé", sub: "Je travaille dans l'équipe" },
  extra: { role: "extra", icon: "calendar", label: "Extra", sub: "Je fais des missions ponctuelles" },
};
export const PLANS = {
  essentiel: { label: "Essentiel", sub: "Tout le service", price: { CH: 49, FR: 39 }, points: ["Tâches et checklists", "Incidents et suivi", "Passation entre services", "Infos du jour et historique", "Pointage PIN et validation des heures", "Export des heures du mois", "Jusqu'à 15 salariés"] },
  pro: { label: "Service", sub: "Service + extras + hygiène", price: { CH: 69, FR: 59 }, points: ["Tout Essentiel", "Vivier d'extras et « Qui est dispo ? »", "Appli extra et documents", "Alertes d'expiration", "Relevés de températures", "Réception des marchandises", "Salariés et extras illimités"] },
};
// Tarif selon la localisation de l'appareil (fuseau horaire) : francs en Suisse, euros ailleurs. Le client ne choisit pas et ne voit qu'un prix.
export const payCountry = () => (["Europe/Zurich", "Europe/Vaduz", "Europe/Busingen"].includes(Intl.DateTimeFormat().resolvedOptions().timeZone) ? "CH" : "FR");
// Choix de la période et de l'offre : inscription et page Abonnement
export function PlanPicker({ value, onChange }) {
  const { plan, period, country } = value, set = (k) => (v) => onChange({ ...value, [k]: v });
  return html`<${Segmented} value=${period} onChange=${set("period")} options=${[{ v: "month", l: "Mensuel" }, { v: "year", l: "Annuel · 1 mois offert" }]} />
    ${Object.entries(PLANS).map(([id, p]) => html`<button class="card plan ${plan === id ? "on" : ""}" aria-pressed=${plan === id} onClick=${() => set("plan")(id)}>
      ${id === "pro" && html`<span class="plan-tag">Le plus complet</span>`}
      <div class="plan-h"><h3>${p.label}</h3><b>${p.price[country] * (period === "year" ? 11 : 1)} ${country === "CH" ? "CHF" : "€"}</b></div>
      <div class="plan-h s"><span>${p.sub}</span><span>${country === "CH" ? "hors TVA" : "HT"} / ${period === "year" ? "an" : "mois"}</span></div>
      <ul>${p.points.map((x) => html`<li>${x}</li>`)}</ul></button>`)}
    <div class="s" style="margin:4px 2px 14px">Prix par établissement. Plusieurs sites ? −20 % à partir du 2e établissement.</div>`;
}
// Le brouillon survit à un rechargement (retour depuis l'application SMS sur certains téléphones)
const KEY = "rush-signup";
let draft = { plan: "pro", period: "month", name: "", estName: "", address: "", work_country: "", invite: "" };
try {
  draft = { ...draft, ...JSON.parse(sessionStorage.getItem(KEY)) };
} catch {}
const save = (d) => {
  draft = { ...draft, ...d };
  sessionStorage.setItem(KEY, JSON.stringify(draft));
};
const clear = () => {
  sessionStorage.removeItem(KEY);
  draft = { plan: "pro", period: "month", name: "", estName: "", address: "", work_country: "", invite: "" };
};
export const inviteToken = (text) => /rejoindre\/([\w-]+)/.exec(text)?.[1] || (/^[\w-]{12,}$/.test(text.trim()) ? text.trim() : "");

function Page({ step, of, title, sub, back, children }) {
  return html`<div class="app nonav">
    <div class="signup-top">${back ? html`<button class="iconbtn" aria-label="Retour" onClick=${() => go(back)}><${Icon} n="back" /></button>` : html`<b class="kicker" style="font-size:15px">Rushly</b>`}
      ${step && html`<div class="steps" role="img" aria-label=${`Étape ${step} sur ${of}`}>${Array.from({ length: of }, (_, i) => html`<i class=${i < step ? "on" : ""}></i>`)}</div>`}</div>
    <h1>${title}</h1>${sub && html`<div class="sub">${sub}</div>`}<div style="margin-top:20px">${children}</div></div>`;
}
const Choice = ({ icon, t, s, onClick }) => html`<button class="card choice" onClick=${onClick}><div class="tile brand"><${Icon} n=${icon} /></div><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div><${Icon} n="chev" /></button>`;
const Field = ({ label, value, onInput, ...rest }) => html`<label class="lbl">${label}</label><input class="input" aria-label=${label} value=${value} onInput=${(e) => onInput(e.target.value)} ...${rest} />`;

// path : /inscription[/rôle[/equipe|tarif|etablissement]]. L'adresse e-mail est demandée avant tout le reste.
export function SignUp({ path }) {
  const [, , slug, step] = path.split("?")[0].split("/");
  const r = ROLES[slug], base = `/inscription/${slug}`;
  if (!store.me.user) return html`<${EmailStep} next=${path} />`;
  if (!r) return html`<${RoleStep} />`;
  if (r.create && step === "tarif") return html`<${PlanStep} base=${base} />`;
  if (r.create && step === "etablissement") return html`<${EstStep} base=${base} r=${r} />`;
  if (r.create && step !== "equipe") {
    const q = PLANS[getQuery().get("offre")] && getQuery().get("offre");
    return html`<${Page} step=${2} of=${4 + plus()} back="/inscription" title="Votre équipe est-elle déjà sur Rushly ?">
      <${Choice} icon="plus" t="Non, je crée mon établissement" s="Choisissez votre offre, puis invitez l'équipe" onClick=${() => (q && save({ plan: q }), go(`${base}/${store.me.user?.free ? "etablissement" : "tarif"}`))} />
      <${Choice} icon="users" t="Oui, je rejoins une équipe" s="Avec le lien envoyé par l'équipe" onClick=${() => go(`${base}/equipe`)} /><//>`;
  }
  return html`<${TeamStep} r=${r} back=${r.create ? base : "/inscription"} />`;
}

const create = async (terms) => {
  await post("/setup", { name: draft.name, estName: draft.estName, address: draft.address, work_country: draft.work_country, plan: draft.plan, period: draft.period, country: payCountry(), terms });
  clear();
  await refreshMe();
  finish(4);
};

// Fin de l'inscription : installer l'application, une étape de plus dans la barre de progression quand c'est possible
const plus = () => (canInstall() ? 1 : 0);
const finish = (n) => (buzz("success"), go(canInstall() ? `/bienvenue?n=${n + 1}` : "/"));
export function InstallStep() {
  const { ready, ask } = useInstall(), n = Math.min(6, Number(getQuery().get("n")) || 4), next = () => go("/"), unpaid = !store.me.est.plan && store.me.member.role === "owner";
  return html`<${Page} step=${n} of=${n} title="Installez l'application" sub="Rushly s'ouvre alors en une touche, en plein écran, et peut vous envoyer des notifications.">
    <div style="text-align:center;margin:4px 0 20px"><img src="/icon-192.png" width="88" height="88" alt="" style="border-radius:20px" /></div>
    ${isInstalled() ? null : ready ? html`<button class="btn brand block big" onClick=${async () => (await ask()) && next()}>Installer l'application</button>` : guides()[0]}
    <button class=${`btn block big${ready ? "" : " brand"}`} style="margin-top:10px" onClick=${next}>${unpaid ? "Continuer vers le paiement" : ready ? "Plus tard" : "Continuer"}</button><//>`;
}

function EmailStep({ next }) {
  return html`<${Page} title="Créer un compte" sub="Commencez par votre adresse e-mail.">
    <${PhoneAndCode} source="inscription" next=${next} onDone=${async (v) => {
      if (!v.needsSetup) (clear(), toast("Vous aviez déjà un compte : vous êtes connecté(e)"));
      await refreshMe();
      if (!v.needsSetup) go("/");
    }} footer=${html`<div class="s" style="text-align:center;margin-top:22px">Déjà un compte ? <a class="link" href="#/connexion">Se connecter</a></div>`} /><//>`;
}

function RoleStep() {
  return html`<${Page} title="Votre rôle" sub="Quel est votre rôle dans l'établissement ?">
    ${Object.entries(ROLES).map(([slug, r]) => html`<${Choice} icon=${r.icon} t=${r.label} s=${r.sub} onClick=${() => go(`/inscription/${slug}`)} />`)}
    <button class="btn block" style="margin-top:18px" onClick=${async () => (await post("/auth/logout").catch(() => {}), (location.hash = "#/"), location.reload())}>Changer de compte</button><//>`;
}

function TeamStep({ r, back }) {
  const [text, setText] = useState("");
  const token = inviteToken(text);
  return html`<${Page} step=${2} of=${3 + plus()} back=${back} title="Rejoindre votre équipe" sub="Collez le lien d'invitation reçu de votre responsable.">
    <${Field} label="Lien de l'équipe" value=${text} onInput=${setText} placeholder="https://app.rushly.ch/#/rejoindre/…" autocomplete="off" autocapitalize="off" spellcheck="false" />
    ${text.trim() && !token && html`<div class="s red" style="margin-top:8px">Ce n'est pas un lien d'équipe Rushly.</div>`}
    ${token && html`<${InvitePreview} token=${token} key=${token} chosen=${r.role} />`}
    <div class="card" style="margin-top:20px"><div class="t">Vous n'avez pas de lien ?</div>
      <div class="s" style="margin-top:4px">Demandez-le à votre gérant ou à votre manager. Dans Rushly : Menu, Équipe, puis le bouton d'invitation.</div></div><//>`;
}
function InvitePreview({ token, chosen }) {
  const { data, error } = useApi(`/invite/${token}`);
  if (error) return html`<div class="s red" style="margin-top:8px">${error.message}. Demandez un nouveau lien.</div>`;
  if (!data) return html`<${Loading} />`;
  return html`<div class="card" style="margin-top:14px;border:2px solid var(--brand)"><div class="kicker">Équipe trouvée</div><h3 style="margin:4px 0">${data.est_name}</h3>
      <div class="s">${ROLE_LABELS[data.role]}${data.post ? ` · ${data.post}` : ""}${data.by ? ` · invité par ${data.by}` : ""}</div>
      ${data.role !== chosen && html`<div class="s" style="margin-top:6px">Ce lien donne le rôle « ${ROLE_LABELS[data.role]} ». Si ce n'est pas le vôtre, demandez un autre lien.</div>`}</div>
    <button class="btn brand block big" onClick=${() => go(`/rejoindre/${token}`)}>Continuer</button>`;
}

function PlanStep({ base }) {
  const [v, setV] = useState({ plan: draft.plan, period: draft.period, country: payCountry() });
  return html`<${Page} step=${3} of=${4 + plus()} back=${base} title="Votre offre" sub="Vous réglez à la fin, une fois votre établissement créé.">
    <${PlanPicker} value=${v} onChange=${setV} />
    <button class="btn brand block big" style="margin-top:8px" onClick=${() => (save(v), go(`${base}/etablissement`))}>Continuer avec ${PLANS[v.plan].label}</button><//>`;
}

function EstStep({ base, r }) {
  const [f, setF] = useState({ name: draft.name || store.me.user?.name || "", estName: draft.estName, address: draft.address, work_country: draft.work_country || guessWork() });
  const [busy, run] = useAction(), [terms, setTerms] = useState(false);
  const set = (k) => (v) => setF({ ...f, [k]: v });
  return html`<${Page} step=${4} of=${4 + plus()} back=${store.me.user?.free ? base : `${base}/tarif`} title="Votre établissement" sub=${r.role === "manager" ? "Vous en aurez la gestion complète, et vous pourrez inviter le gérant ensuite." : "Vous inviterez votre équipe juste après."}>
    <form onSubmit=${async (e) => {
      e.preventDefault();
      save({ ...f, name: f.name.trim(), estName: f.estName.trim(), address: f.address.trim() });
      await run(() => create(terms));
    }}>
      <${Field} label="Votre prénom et nom" value=${f.name} onInput=${set("name")} autocomplete="name" />
      <${Field} label="Nom de l'établissement" value=${f.estName} onInput=${set("estName")} placeholder="Le Comptoir" autocomplete="organization" />
      <${Field} label="Adresse" value=${f.address} onInput=${set("address")} placeholder="Rue, ville" autocomplete="street-address" />
      <${WorkCountry} value=${f.work_country} onChange=${set("work_country")} />
      <${Terms} value=${terms} onChange=${setTerms} />
      <button class="btn brand block big" style="margin-top:20px" disabled=${busy || !f.name.trim() || !f.estName.trim() || !f.address.trim() || !f.work_country || !termsOk(terms)}>Créer mon établissement</button></form><//>`;
}

// Lien d'invitation : /rejoindre/:token
export function Join({ token }) {
  const { data, error } = useApi(`/invite/${token}`);
  const user = store.me.user;
  const [name, setName] = useState(user?.name || draft.name);
  const [busy, run] = useAction();
  if (error) return html`<${Page} back="/inscription" title="Lien introuvable" sub="Ce lien d'équipe n'existe pas ou n'est plus valable. Demandez-en un nouveau à votre responsable." />`;
  if (!data) return html`<${Loading} />`;
  const done = async () => (clear(), await refreshMe(), finish(3));
  return html`<${Page} step=${3} of=${3 + plus()} title=${`Rejoindre ${data.est_name}`} sub=${`${data.by ? `${data.by} vous invite` : "Vous êtes invité(e)"} comme ${ROLE_LABELS[data.role].toLowerCase()}${data.post ? ` · ${data.post}` : ""}`}>
    <${Field} label="Votre prénom et nom" value=${name} onInput=${(v) => (setName(v), save({ name: v }))} autocomplete="name" />
    ${user ? html`<button class="btn brand block big" style="margin-top:20px" disabled=${busy || !name.trim()} onClick=${() => run(async () => (await post("/join", { invite: token, name: name.trim() }), await done()))}>Rejoindre l'équipe</button>`
      : html`<${PhoneAndCode} source="invitation" next=${`/rejoindre/${token}`} invite=${token} name=${name.trim()} onDone=${done} />`}<//>`;
}

/* ---------------------------------------------------------------- Premiers pas, sur l'accueil */
export function StartCard({ staff }) {
  const me = store.me, key = `rush-start-${me.member.id}`;
  const [hidden, setHidden] = useState(() => !!localStorage.getItem(key));
  const [pin, setPin] = useState(null);
  const [, redraw] = useState(0);
  const [busy, run] = useAction();
  const push = "PushManager" in window && "Notification" in window;
  const items = [
    isManager(me) && staff != null && { t: "Inviter votre équipe", s: "Un lien ou un QR code par rôle", ok: staff > (me.member.role === "manager" ? 1 : 0), on: () => go("/equipe?inviter=1") },
    { t: "Choisir votre code PIN", s: "Pour pointer sur la tablette", ok: me.member.has_pin, on: () => setPin("") },
    push && { t: "Activer les notifications", s: me.member.role === "extra" ? "Pour ne rater aucune demande de mission" : "Incidents urgents, congés, passation", ok: Notification.permission === "granted", on: async () => (await run(enableNotifications, "Notifications activées"), redraw(Math.random())) },
    { t: "Installer l'application", s: "Sur l'écran d'accueil, en plein écran", ok: isInstalled(), on: () => go("/installer") },
  ].filter(Boolean);
  if (hidden || me.tablet || items.every((i) => i.ok)) return null;
  return html`<div class="card"><div style="display:flex;align-items:center"><h3 class="grow">Pour bien démarrer</h3>
      <button class="link" style="background:none;border:0;cursor:pointer" onClick=${() => (localStorage.setItem(key, "1"), setHidden(true))}>Masquer</button></div>
    ${items.map((i) => html`<button class="row start" disabled=${i.ok || busy || !i.on} onClick=${i.on}><span class="check ${i.ok ? "on" : ""}">${i.ok && html`<${Icon} n="check" s=${18} w=${3} />`}</span>
      <div class="grow"><div class="t">${i.t}</div><div class="s">${i.s}</div></div>${!i.ok && i.on && html`<${Icon} n="chev" />`}</button>`)}
    ${pin !== null && html`<${Sheet} onClose=${() => setPin(null)}><h3>Votre code PIN</h3><div class="s">4 chiffres, pour pointer sur la tablette de l'établissement.</div>
      <${AutoInput} class="input strong code" style="margin-top:14px" type="password" inputmode="numeric" maxlength="4" aria-label="Nouveau code PIN" value=${pin} onInput=${(e) => setPin(e.target.value.replace(/\D/g, ""))} />
      <button class="btn brand block big" style="margin-top:14px" disabled=${busy || pin.length !== 4} onClick=${async () => (await run(() => post("/me/pin", { pin }), "Code PIN enregistré")) && (setPin(null), refreshMe())}>Enregistrer</button><//>`}</div>`;
}

/* ---------------------------------------------------------------- Abonnement */
export function Billing({ header }) {
  const me = store.me, est = me.est, owner = me.member.role === "owner";
  const live = ["active", "trialing", "past_due", "free"].includes(est.sub_status);
  const [v, setV] = useState({ plan: est.wanted_plan === "essentiel" ? "essentiel" : "pro", period: est.wanted_period === "year" ? "year" : "month", country: est.country === "FR" ? "FR" : "CH" });
  const [wait, setWait] = useState(() => !!getQuery().get("ok") && !live);
  const [busy, run] = useAction(), [terms, setTerms] = useState(false);
  // Retour de Whop : l'activation arrive par webhook, en général en quelques secondes
  useEffect(() => {
    if (!wait) return;
    let n = 0;
    const t = setInterval(async () => {
      await refreshMe().catch(() => {});
      if (store.me.est.sub_status === "active") (clearInterval(t), buzz("success"), toast("Abonnement activé, merci !"), go("/"));
      else if (++n >= 20) (clearInterval(t), setWait(false));
    }, 3000);
    return () => clearInterval(t);
  }, [wait]);
  const status = { active: "Abonnement actif", trialing: "Abonnement actif", past_due: "Paiement en retard", canceled: "Abonnement résilié", free: "Compte offert, sans abonnement", unpaid: "Pas encore d'abonnement" }[est.sub_status]
    || (est.plan ? "Accès ouvert" : "Pas d'abonnement actif");
  const open = async (path, body) => {
    const r = await run(() => post(path, body));
    if (r?.url) location.href = r.url;
  };
  const contact = me.contact && html`<a class="btn block" style="margin-top:12px" href=${`mailto:${me.contact}?subject=Abonnement%20Rushly`}>Nous écrire</a>`;
  const p = PLANS[est.plan === "essentiel" ? "essentiel" : "pro"];
  return html`${header(status)}
    ${wait ? html`<div class="card"><h3>Merci !</h3><div class="s" style="margin-top:6px">Nous vérifions votre paiement et ouvrons votre établissement, cela prend quelques secondes…</div></div>`
      : live ? html`<div class="card"><h3>Offre ${p.label}</h3><ul class="s" style="padding-left:18px;margin:8px 0 0">${p.points.map((x) => html`<li>${x}</li>`)}</ul></div>
        ${owner && est.sub_status !== "free" && html`<button class="btn block" disabled=${busy} onClick=${() => open("/billing/portal")}><${Icon} n="card" />Gérer le paiement et les factures</button>
          <div class="s" style="margin-top:12px">Pour changer d'offre, écrivez-nous : vous ne paierez pas deux abonnements.</div>${contact}`}`
      : !owner ? html`<div class="note">L'établissement n'a pas d'abonnement actif. Prévenez le gérant.</div>`
      : html`<div class="note" style="margin-bottom:12px">${est.sub_status === "unpaid" ? `« ${est.name} » est créé. Réglez votre offre pour ouvrir l'application à toute l'équipe.` : `Choisissez une offre pour continuer. ${est.delete_at ? `Vos données sont conservées jusqu'au ${new Date(est.delete_at).toLocaleDateString("fr-CH", { day: "numeric", month: "long", year: "numeric" })}, puis effacées.` : "Vos données sont conservées."}`}</div>
        <${PlanPicker} value=${v} onChange=${setV} />
        ${me.billing && !est.terms_at && html`<${Terms} value=${terms} onChange=${setTerms} />`}
        ${me.billing ? html`<button class="btn brand block big" disabled=${busy || (!est.terms_at && !termsOk(terms))} onClick=${() => open("/billing/checkout", { ...v, terms })}>Payer l'offre ${PLANS[v.plan].label}</button>`
          : html`<div class="card"><div class="t">Le paiement en ligne sera bientôt disponible</div><div class="s" style="margin-top:4px">Votre établissement est enregistré : il s'ouvrira dès le premier paiement.</div></div>${contact}`}`}`;
}

export function PasswordCard() {
  const [pass, setPass] = useState(""), [busy, run] = useAction();
  return html`<form class="card" onSubmit=${async (e) => {
    e.preventDefault();
    if (await run(() => post("/me/password", { password: pass }), "Mot de passe enregistré")) (setPass(""), refreshMe());
  }}><label class="lbl" style="margin-top:0">Mot de passe · ${store.me.user.has_password ? "défini" : "facultatif"}</label>
    <div style="display:flex;gap:8px"><input class="input" type="password" autocomplete="new-password" placeholder="8 caractères au moins" aria-label="Nouveau mot de passe" value=${pass} onInput=${(e) => setPass(e.target.value)} />
      <button class="btn dark" disabled=${busy || pass.length < 8}>OK</button></div></form>`;
}

/* ---------------------------------------------------------------- Adresses recueillies (ADMIN_EMAILS de config.php) */
export function ContactsPage() {
  const { data, error, reload } = useApi("/contacts"), [busy, run] = useAction();
  if (error) return html`<${Header} title="E-mails recueillis" backTo="/moi" /><div class="note">${error.message}</div>`;
  if (!data) return html`<${Loading} />`;
  const ok = data.filter((c) => c.verified_at).length;
  return html`<${Header} title="E-mails recueillis" backTo="/moi" sub=${`${data.length} au total · ${ok} confirmé${ok > 1 ? "s" : ""}`} />
    <a class="btn dark block" href="/api/contacts/export.csv"><${Icon} n="download" />Télécharger pour Excel</a>
    <div class="s" style="margin:12px 2px">Une adresse non confirmée est effacée après 12 mois. Demandez l'accord des personnes avant tout envoi publicitaire.</div>
    <div class="card flush">${data.map((c) => html`<div class="row" key=${c.email}><div class="grow"><div class="t" style="overflow-wrap:anywhere">${c.email}</div>
      <div class="s">${[c.name, c.est_name, c.source, new Date(c.first_at).toLocaleDateString("fr-CH"), c.verified_at ? "confirmé" : "non confirmé"].filter(Boolean).join(" · ")}</div></div>
      <button class="btn small" disabled=${busy} aria-label=${`Effacer ${c.email}`} onClick=${async () => confirm(`Effacer ${c.email} de la liste ?`) && (await run(() => post("/contacts/delete", { email: c.email }), "Adresse effacée")) && reload()}>Effacer</button></div>`)}</div>`;
}
