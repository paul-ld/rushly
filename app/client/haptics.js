// Vibrations courtes sur téléphone : un cran quand on touche un bouton de l'inscription, un signal à la réussite, un autre en cas de refus.
// Android : navigator.vibrate. iPhone : Safari ne l'a pas ; basculer un interrupteur « switch » donne le même petit cran (iOS 18 et suivants).
const PATTERNS = { tap: 12, ok: 30, success: [30, 60, 30, 60, 70], error: [60, 50, 60] };
const RANK = { tap: 0, ok: 1, error: 2, success: 2 };
let last = { at: 0, rank: -1 }, label;

export function buzz(kind = "tap") {
  if (document.hidden || navigator.userActivation?.hasBeenActive === false) return; // refusé par le navigateur avant le premier toucher
  // Un message et l'action qui le déclenche ne vibrent pas deux fois
  const at = Date.now(), rank = RANK[kind];
  if (at - last.at < 250 && rank <= last.rank) return;
  last = { at, rank };
  try {
    if (navigator.vibrate) return void navigator.vibrate(PATTERNS[kind]);
    if (!/iPhone/.test(navigator.userAgent)) return;
    if (!label) {
      label = document.createElement("label");
      label.setAttribute("aria-hidden", "true");
      label.style.display = "none";
      label.innerHTML = '<input type="checkbox" switch tabindex="-1">';
      document.head.append(label);
    }
    label.click();
  } catch {}
}

// Connexion, inscription et installation : pages sans barre de navigation
document.addEventListener("click", (e) => {
  if (e.target.closest?.(".app.nonav")) { const b = e.target.closest("button, a, label.terms, select"); if (b && !b.disabled) buzz("tap"); }
}, true);
