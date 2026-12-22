// la bande-son du manoir : de vrais instruments enregistrés (voir atelier/manoir_musique.py), deux boucles et une bande d'effets
import { BOUCLE, EFFETS } from "./reperes.js";
export function creerSon() {
  let x = null, sortie, mode = "facade", cours = null, mort = false; const B = {}, F = ["enquete", "suspects", "effets"], octets = Object.fromEntries(F.map((n) => [n, fetch(new URL(n + ".mp3", import.meta.url)).then((r) => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).catch((e) => (console.warn(e), null))]));
  const VOL = { facade: .45, salle: .75, suspects: .75, coffre: 0 };
  function demarrer() {
    if (mort) return; if (x) { if (x.state !== "running" && !document.hidden) x.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; x = new C(); sortie = x.createGain(); sortie.connect(x.destination);
    for (const n of F) octets[n].then((o) => o && !mort && new Promise((ok, ko) => x.decodeAudioData(o, ok, ko))).then((b) => { if (b && !mort) { B[n] = b; if (n !== "effets") musique(); } }).catch(console.warn);
  }
  function musique() {
    if (!x || mort) return; const n = mode === "suspects" ? "suspects" : "enquete", v = VOL[mode], t = x.currentTime; if (cours?.n === n || !v) { if (cours) { cours.g.gain.cancelScheduledValues(t); cours.g.gain.setTargetAtTime(v, t, .5); } return; }
    if (!B[n]) return; if (cours) { cours.g.gain.setTargetAtTime(0, t, .35); cours.s.stop(t + 2.5); } const s = x.createBufferSource(), g = x.createGain(); s.buffer = B[n]; s.loop = true; [s.loopStart, s.loopEnd] = BOUCLE; g.gain.value = 0; g.gain.setTargetAtTime(v, t, .4); s.connect(g); g.connect(sortie); s.start(t, BOUCLE[0]); cours = { n, s, g };
  }
  function effet(n, v = 1, creux = 0) {
    if (!x || !B.effets || mort) return; const s = x.createBufferSource(), g = x.createGain(), [a, d] = EFFETS[n], t = x.currentTime; s.buffer = B.effets; g.gain.value = v; s.connect(g); g.connect(sortie); s.start(t, a, d);
    if (creux && cours && VOL[mode]) { cours.g.gain.setTargetAtTime(VOL[mode] * .18, t, .08); cours.g.gain.setTargetAtTime(VOL[mode], t + creux, .6); }
  }
  return { demarrer, ambiance(m) { mode = m; musique(); }, pause(p) { if (x) p ? x.suspend() : x.resume(); }, arreter() { mort = true; x?.close(); }, porte: () => effet("porte", 1, 1.6), verre: () => effet("verre", .5), papier: () => effet("papier", .7), trouve: (n) => effet("trouve" + n, .9, 1.6), rate: () => effet("rate", .9, 2.6), gagne: () => effet("gagne", 1, 2.8), coffre: () => effet("coffre", 1), final: () => effet("final", 1) };
}
