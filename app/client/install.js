// Rushly : installation de l'application web (écran d'accueil, ordinateur) et écran hors connexion.
import { html, useState, useEffect, Icon, Header, store, refreshMe } from "./app.js";

const ua = navigator.userAgent;
export const isInstalled = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIos = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const isDemo = () => !!document.getElementById("demo-bar");

// Le navigateur propose l'installation une seule fois : public/index.html garde l'événement dans window.rushlyInstall
export function useInstall() {
  const [, redraw] = useState(0);
  useEffect(() => {
    const f = () => redraw(Math.random());
    addEventListener("rushly-install", f);
    return () => removeEventListener("rushly-install", f);
  }, []);
  const ask = async () => {
    const e = window.rushlyInstall;
    if (!e) return;
    e.prompt();
    const choice = await e.userChoice.catch(() => null);
    window.rushlyInstall = null; // utilisable une seule fois
    redraw(Math.random());
    return choice?.outcome === "accepted";
  };
  return { ready: !!window.rushlyInstall, ask };
}

/** Accueil, connexion et profil : bouton d'installation, masqué une fois l'application installée */
export function InstallCard() {
  const { ready, ask } = useInstall();
  if (isInstalled() || isDemo() || store.me?.tablet) return null;
  const inner = html`<img src="/icon-192.png" width="44" height="44" alt="" style="border-radius:11px" /><div class="grow"><div class="t">Installer l'application</div>
    <div class="s">Rushly sur l'écran d'accueil, en plein écran</div></div><${Icon} n="chev" />`;
  return ready ? html`<button class="card install-card" onClick=${ask}>${inner}</button>` : html`<a class="card install-card" href="#/installer">${inner}</a>`;
}

const Steps = ({ list }) => html`<ol class="install-steps">${list.map((s) => html`<li>${s}</li>`)}</ol>`;
/** Étape d'installation proposée à la fin de l'inscription, sauf si c'est déjà fait ou dans la démo */
export const canInstall = () => !isInstalled() && !isDemo();
/** Marche à suivre par appareil, celui de la personne en premier */
export function guides() {
  const android = /Android/.test(ua);
  const ios = html`<div class="card"><h3>iPhone et iPad</h3><${Steps} list=${["Ouvrez app.rushly.ch dans Safari.", "Touchez Partager (le carré avec une flèche vers le haut).", "Choisissez « Sur l'écran d'accueil », puis « Ajouter »."]} />
    <div class="s">Ouvrez ensuite Rushly avec son icône et connectez-vous une fois. C'est aussi ce qui permet les notifications.</div></div>`;
  const droid = html`<div class="card"><h3>Android</h3><${Steps} list=${["Ouvrez app.rushly.ch dans Chrome.", "Touchez le menu ⋮ en haut à droite.", "Choisissez « Installer l'application » ou « Ajouter à l'écran d'accueil »."]} /></div>`;
  const desk = html`<div class="card"><h3>Ordinateur</h3><${Steps} list=${["Ouvrez app.rushly.ch dans Chrome ou Edge.", "Cliquez sur l'icône d'installation à droite de la barre d'adresse.", "Validez avec « Installer »."]} /></div>`;
  return isIos ? [ios, droid, desk] : android ? [droid, ios, desk] : [desk, ios, droid];
}
export function InstallPage() {
  const { ready, ask } = useInstall();
  return html`<div class="app nonav"><${Header} title="Installer Rushly" backTo="/" sub="Gratuit, sans passer par un magasin d'applications" />
    ${isInstalled() ? html`<div class="card"><b>Rushly est déjà installée sur cet appareil.</b></div>` : ready && html`<button class="btn brand block big" style="margin-bottom:16px" onClick=${ask}>Installer l'application</button>`}
    ${guides()}</div>`;
}

export function Offline() {
  const [busy, setBusy] = useState(false);
  const retry = () => (setBusy(true), refreshMe().catch(() => {}).finally(() => setBusy(false)));
  useEffect(() => {
    // L'événement « online » peut arriver avant que le réseau réponde vraiment : on réessaie aussi toutes les 5 secondes
    const again = () => refreshMe().catch(() => {}), t = setInterval(again, 5000);
    addEventListener("online", again);
    return () => (clearInterval(t), removeEventListener("online", again));
  }, []);
  return html`<div class="app nonav"><div style="margin:40px 0 20px"><div class="kicker" style="font-size:15px">Rushly</div><h1>Pas de connexion</h1>
    <div class="sub">Rushly se rouvre tout seul dès que le réseau revient.</div></div>
    <button class="btn brand block big" disabled=${busy} onClick=${retry}>Réessayer</button></div>`;
}
/** Bandeau quand le réseau tombe pendant l'utilisation */
export function OfflineBar() {
  const [off, setOff] = useState(!navigator.onLine);
  useEffect(() => {
    const f = () => setOff(!navigator.onLine);
    (addEventListener("online", f), addEventListener("offline", f));
    return () => (removeEventListener("online", f), removeEventListener("offline", f));
  }, []);
  return off ? html`<div class="offbar" role="status">Hors connexion : rien n'est enregistré pour le moment</div>` : null;
}
