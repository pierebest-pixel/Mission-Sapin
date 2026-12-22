// Musique et bruits joués par de vrais instruments enregistrés (atelier/suzie_musique.py). Ici on ne fait que les lancer.
// Deux couches bouclent ensemble : l'encre (koto, shakuhachi), puis la couleur (harpe, célesta, shamisen, taiko, cordes) qui monte de page en page.
const DEBUT = .25, FIN = 38.65, COUCHE = [.0, .32, .6, .85];
const BRUITS = { a0: [.1, .9], b0: [1.1, .9], a1: [2.1, .9], b1: [3.1, .9], a2: [4.1, .9], b2: [5.1, .9], a3: [6.1, .9], b3: [7.1, .9], c0: [8.1, .45], c1: [8.65, .45], c2: [9.2, .45], c3: [9.75, .45], c4: [10.3, .45], c5: [10.85, .45], c6: [11.4, .45], c7: [11.95, .45], f0: [12.5, .3], f1: [12.9, .3], f2: [13.3, .3], trace: [13.7, 1.2], page: [15, 1.6], rate: [16.7, 1.1], couleur: [17.9, 2.8], eveil: [20.8, 3.8], fin: [24.7, 7] };
const charge = (n) => fetch(new URL(n, import.meta.url)).then((r) => r.ok ? r.arrayBuffer() : null).catch(() => null), prendre = () => ["bruits.mp3", "encre.mp3", "couleur.mp3"].map(charge);
let avance = prendre();
export function orchestre() {
  const ac = new (window.AudioContext || window.webkitAudioContext)(), sortie = ac.createGain(), musique = ac.createGain(), encre = ac.createGain(), couleur = ac.createGain(), f = avance ?? prendre(); avance = null;
  sortie.connect(ac.destination); musique.connect(sortie); encre.connect(musique); couleur.connect(musique); musique.gain.value = .5; encre.gain.value = 1; couleur.gain.value = 0;
  let bruits = null, force = 0, cran = 0, gratte = 0; const T = () => ac.currentTime, va = (p, v, d, t = T()) => p.setTargetAtTime(v, t, d);
  const lire = async (p) => { const b = await p; return b && ac.state !== "closed" ? new Promise((ok) => ac.decodeAudioData(b, ok, () => ok(null))) : null; };
  lire(f[0]).then((b) => { bruits = b; });
  Promise.all([lire(f[1]), lire(f[2])]).then((L) => { if (ac.state === "closed") return; const t = T() + .1; L.forEach((b, i) => { if (!b) return; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = DEBUT; s.loopEnd = FIN; s.connect(i ? couleur : encre); s.start(t, DEBUT); }); });
  const joue = (n, g = 1) => { if (!bruits || ac.state !== "running") return; const s = ac.createBufferSource(), v = ac.createGain(), [d, l] = BRUITS[n]; s.buffer = bruits; v.gain.value = g; s.connect(v); v.connect(sortie); s.start(0, d, l); };
  const baisse = (d, v = .22) => { const p = musique.gain, t = T(); p.cancelScheduledValues(t); va(p, v, .06); va(p, .5, .5, t + d); };
  return {
    reveil() { if (ac.state === "suspended" || ac.state === "interrupted") ac.resume(); }, veille(v) { v ? ac.suspend() : ac.resume(); }, get etat() { return ac.state; },
    set force(v) { if (v !== force) { force = v; va(couleur.gain, COUCHE[v], 1.2); } },
    charge(k) { const c = Math.min(8, Math.ceil(k * 8)); if (c > cran) joue("c" + (c - 1)); cran = c; },          // la harpe monte d'un cran à mesure que le fil se remplit
    allume(cote, n) { joue((cote ? "b" : "a") + Math.min(3, n)); }, frotte() { joue("f" + gratte++ % 3); }, trace() { joue("trace", .8); }, page() { joue("page"); }, rate() { joue("rate"); },
    couleur() { joue("couleur"); const p = couleur.gain, t = T(); p.cancelScheduledValues(t); va(p, 1, .5); va(p, COUCHE[force], 1.5, t + 4); },
    eveil() { joue("eveil"); baisse(3); }, fin() { joue("fin"); baisse(6.2, .12); }, fermer() { if (ac.state !== "closed") ac.close(); },
  };
}
