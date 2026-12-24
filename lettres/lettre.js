// La lettre de Sixte : elle se joue en entier avant le mini-jeu ; une fois lue, on peut la passer les fois suivantes.
const CLE = "sapin:lettres", FICHIERS = { Augustin: "augustin", Virgile: "virgile", Marion: "parents", AldoNora: "parents", "Sébastien et Suzie": "sebastien-et-suzie", "Valérie et Homère": "valerie-et-homere", "Lily et Jean": "lily-et-jean" };
const CSS = `
.lettre-film { position: fixed; inset: 0; z-index: 60; background: #0a0504; opacity: 0; transition: opacity .8s; touch-action: manipulation; font: 17px/1.4 Baskerville, "Libre Baskerville", Georgia, serif; color: #fff0d2; }
.lettre-film.la { opacity: 1; } .lettre-film video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; display: block; }
.lettre-film button { min-height: 44px; color: #fff0d2; font: inherit; cursor: pointer; } .lettre-film button:focus-visible { outline: 3px solid #ffdf9a; outline-offset: 2px; } .lettre-film [hidden] { display: none !important; }
.lettre-film .coin { position: absolute; top: calc(8px + env(safe-area-inset-top)); padding: 8px 14px; border: 0; background: none; opacity: .75; text-shadow: 0 1px 5px #000, 0 0 2px #000; } .lettre-film .retour { left: 6px; } .lettre-film .passer { right: 6px; }
.lettre-film .centre { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px; text-align: center; pointer-events: none; } .lettre-film .centre p { margin: 0; text-shadow: 0 1px 6px #000; }
.lettre-film .centre button { pointer-events: auto; padding: 13px 26px; background: #2a0b0cee; border: 1px solid #d9a854; border-radius: 14px; font-size: 19px; }`;
const lues = () => { try { return new Set(JSON.parse(localStorage.getItem(CLE) || "[]")); } catch { return new Set(); } };
/** À appeler pendant le toucher : les téléphones n'accordent le son qu'à ce moment-là. suite() part du bouton « Commencer », retour() ramène au sapin. */
export function lettre(nom, suite, retour) {
  if (!FICHIERS[nom]) return suite();
  if (!document.getElementById("lettre-css")) { const s = document.createElement("style"); s.id = "lettre-css"; s.textContent = CSS; document.head.append(s); }
  const R = document.createElement("div"); R.className = "lettre-film"; R.setAttribute("role", "dialog"); R.setAttribute("aria-label", `Lettre de Sixte pour ${nom}`);
  R.innerHTML = `<video playsinline webkit-playsinline preload="auto" disablepictureinpicture disableremoteplayback></video><button class="coin retour">‹ Retour</button><button class="coin passer" hidden>Passer ›</button><div class="centre" aria-live="polite"><p hidden></p><button class="action" hidden></button><button class="sans" hidden>Jouer sans la lettre</button></div>`;
  const $ = (q) => R.querySelector(q), v = $("video"), mot = $("p"), action = $(".action"), sans = $(".sans"), src = new URL(FICHIERS[nom] + ".mp4", import.meta.url).href; let fini = false, attente, essais = 0;
  const montre = (texte, bouton, faire, secours = false) => { clearTimeout(attente); mot.textContent = texte || ""; mot.hidden = !texte; action.textContent = bouton || ""; action.hidden = !bouton; action.onclick = faire || null; sans.hidden = !secours; };
  const lance = () => { montre(); const p = v.play(); p?.catch((e) => { if (!fini && e.name === "NotAllowedError") montre("", "Ouvrir la lettre", lance); }); };
  const patiente = () => { clearTimeout(attente); attente = setTimeout(() => { if (!fini && !v.ended && !v.paused) montre("La lettre arrive…"); }, 700); };
  const quitter = (apres) => { if (fini) return; fini = true; clearTimeout(attente); document.removeEventListener("visibilitychange", cache); v.pause(); R.classList.remove("la"); R.inert = true; setTimeout(() => { v.removeAttribute("src"); v.load(); R.remove(); }, 800); apres(); };
  const cache = () => { if (fini || v.ended || v.error) return; if (document.hidden) v.pause(); else if (action.hidden) lance(); };
  const reprendre = () => { const t = v.currentTime || 0; v.src = src + (essais++ ? "?" + essais : ""); v.addEventListener("loadedmetadata", () => { if (t) v.currentTime = t; }, { once: true }); lance(); };
  v.addEventListener("playing", () => montre()); v.addEventListener("waiting", patiente);
  v.addEventListener("pause", () => { if (!fini && !v.ended && !v.error && !document.hidden) montre("", "Reprendre la lettre", lance); });
  v.addEventListener("error", () => { if (!fini) montre("La lettre n'arrive pas. Vérifie ta connexion.", "Réessayer", reprendre, true); });
  v.addEventListener("ended", () => { if (fini) return; try { localStorage.setItem(CLE, JSON.stringify([...lues().add(nom)])); } catch {} $(".passer").hidden = true; montre("", "Commencer le jeu", () => quitter(suite)); action.focus({ preventScroll: true }); });
  $(".passer").hidden = !lues().has(nom); $(".passer").onclick = sans.onclick = () => quitter(suite); $(".retour").onclick = () => quitter(retour);
  document.addEventListener("visibilitychange", cache); document.body.append(R); reprendre(); patiente(); setTimeout(() => R.classList.add("la"), 500);
}
