// AldoNora : la nuit au musée. Chaque instrument rejoint la vitrine de son époque, l'orchestre se construit, puis les portes s'ouvrent sur l'opéra.
import { SONS, LUEURS } from "./donnees.js";
const ici = (f) => new URL(f, import.meta.url).href, L = 1500, H = 2532, { PI, sin, cos, min, max, abs, floor, random, hypot, exp } = Math;
const borne = (x, a = 0, b = 1) => min(b, max(a, x)), doux = (x) => (x = borne(x)) * x * (3 - 2 * x), mix = (a, b, t) => a + (b - a) * t;
const clair = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
// vitrines : centre, sol, demi-largeur, haut du verre ; la rangée du fond d'abord
const VITRINES = { antique: { nom: "Antiquité", dates: "avant 476", x: 418, y: 1209, l: 108, h: 246, haut: 962 }, moyen: { nom: "Moyen Âge", dates: "476 – 1492", x: 1083, y: 1209, l: 112, h: 246, haut: 962 }, baroque: { nom: "Baroque", dates: "1600 – 1750", x: 358, y: 1784, l: 150, h: 380, haut: 1392 }, classique: { nom: "Classique", dates: "1750 – 1820", x: 752, y: 1784, l: 168, h: 380, haut: 1392 }, romantique: { nom: "Romantique", dates: "1820 – 1900", x: 1152, y: 1784, l: 168, h: 380, haut: 1392 } };
// rang dans la planche, nom, indice, époque, air joué, place dans la vitrine (décalage, hauteur)
const INSTRUMENTS = [
  ["lyre", "Lyre", "Athènes, 450 av. J.-C.", "antique", "Épitaphe de Seikilos, Grèce antique", -52, 200], ["syrinx", "Flûte de Pan", "L’instrument du dieu grec Pan", "antique", "Épitaphe de Seikilos, Grèce antique", 62, 190],
  ["luth", "Luth", "Ménestrel, vers 1450", "moyen", "In dulci jubilo, chant du XIVᵉ siècle", -52, 200], ["vielle", "Vielle à roue", "Compagne des troubadours", "moyen", "Veni, veni, Emmanuel", 60, 192],
  ["clavecin", "Clavecin", "Versailles, vers 1730", "baroque", "J.-S. Bach, Prélude en do majeur", -28, 300], ["viole", "Viole de gambe", "Jouée à la cour de Louis XIV", "baroque", "J.-S. Bach, Suite en sol majeur", 88, 325],
  ["violon", "Violon", "Salzbourg, vers 1780", "classique", "Mozart, Petite musique de nuit", 92, 318], ["pianoforte", "Pianoforte", "Le clavier de Mozart", "classique", "Mozart, Sonate en do majeur", -34, 296],
  ["harpe", "Harpe", "Paris, vers 1850", "romantique", "Tchaïkovski, Le Lac des cygnes", -62, 334], ["cor", "Cor d’harmonie", "Orchestre, vers 1870", "romantique", "Dvořák, Symphonie du Nouveau Monde", 70, 226],
].map(([cle, nom, indice, ere, air, dx, h], rang) => ({ cle, nom, indice, ere, air, dx, h, rang }));
const VAGUES = [["clavecin", "lyre", "harpe"], ["violon", "cor", "luth"], ["vielle", "pianoforte", "syrinx", "viole"]], NB = 9, CW = 304, CH = 321;
const STYLE = `.an{position:fixed;inset:0;z-index:50;background:#0b0708;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .9s;font-family:Baskerville,"Libre Baskerville",Georgia,serif;color:#f7e6c4}
.an canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.an button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent;cursor:pointer}
.an .q{position:absolute;top:calc(10px + env(safe-area-inset-top));left:12px;width:44px;height:44px;border-radius:50%;border:1px solid #c79a4e;background:#1c0d0ddb;font-size:24px;line-height:40px;padding:0;z-index:3}
.an .m{position:absolute;top:calc(10px + env(safe-area-inset-top));left:64px;right:20px;margin:0;padding:10px 14px;min-height:22px;border:1px solid #b98a42;border-radius:6px;background:linear-gradient(#2b1412ee,#180b0bee);box-shadow:inset 0 0 0 2px #180b0b,inset 0 0 0 3px #7c5a2a88,0 6px 20px #0009;font-size:17px;line-height:1.28;text-align:center;transition:opacity .4s;opacity:0;pointer-events:none}
.an .m small{display:block;font-size:14px;color:#dcb877}.an .la{opacity:1!important}
.an .d{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 22px calc(44px + env(safe-area-inset-bottom));box-sizing:border-box;text-align:center;background:linear-gradient(#0000 40%,#0b0708e0 78%);opacity:0;pointer-events:none;transition:opacity .8s,visibility .8s;border:0;width:100%}
.an .d:not(.la){visibility:hidden}.an .d.la{pointer-events:auto}.an h1{font-weight:400;font-size:33px;line-height:1.1;margin:0 0 10px;text-wrap:balance;text-shadow:0 2px 12px #000}.an .d p{margin:0 0 20px;font-size:18.5px;line-height:1.4;text-shadow:0 1px 8px #000;max-width:330px}
.an .b{padding:13px 30px;border:1px solid #ecca86;border-radius:4px;background:linear-gradient(#7d1b1f,#4d0c11);box-shadow:inset 0 0 0 3px #4d0c11,inset 0 0 0 4px #c79a4e99,0 8px 24px #000a;font-size:19px}
.an .f{justify-content:flex-end;background:linear-gradient(#0000 34%,#0b0708d8 74%)}.an .f img{width:min(94vw,400px);transform:translateY(40px) rotate(-7deg) scale(.7);opacity:0;transition:transform 1.5s cubic-bezier(.2,.9,.25,1),opacity .9s;filter:drop-shadow(0 16px 22px #000c);margin-bottom:12px}.an .f.la img{transform:rotate(-2deg);opacity:1}
@media (prefers-reduced-motion:reduce){.an .f img{transition:opacity .9s;transform:none!important}}`;

export async function jouer(fin) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches, r = document.createElement("section"); r.className = "an"; r.setAttribute("aria-label", "La nuit au musée");
  r.innerHTML = `<style>${STYLE}</style><canvas aria-hidden="true"></canvas><button class="q" aria-label="Quitter">×</button><p class="m" role="status"></p><button class="d i"><h1>La nuit au musée</h1><p>Cette nuit, les instruments se sont mélangés. Fais glisser chacun dans la vitrine de son époque.</p><span class="b">Commencer</span></button><div class="d f"><img alt=""><h1></h1><p></p><button class="b">Merci !</button></div>`;
  document.body.append(r); const $ = (s) => r.querySelector(s), c = $("canvas"), g = c.getContext("2d", { alpha: false }), stop = new AbortController(), ecoute = (o, t, f, p = {}) => o.addEventListener(t, f, { ...p, signal: stop.signal }), minutes = [];
  let t = 0, avant = 0, vivant = true, k = 1, ox = 0, trame = 0, ac = null, tampon = null, sortie, ambiance, solo = null;
  const attend = (ms, f) => minutes.push([t + ms / 1000, f]);                       // minuteries sur l’horloge du jeu : elles s’arrêtent avec lui
  function finir(gagne) { if (!vivant) return; vivant = false; stop.abort(); cancelAnimationFrame(trame); sortie?.gain.linearRampToValueAtTime(0, ac.currentTime + .6); r.style.opacity = 0; setTimeout(() => { ac?.close(); r.remove(); fin(gagne); }, 800); }
  $(".q").onclick = () => finir(false);
  const image = (f) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i); i.onerror = () => ko(new Error(f)); i.src = ici(f + ".webp"); });
  const son = Promise.all(["airs.mp3", "canon.mp3"].map((f) => fetch(ici(f)).then((q) => { if (!q.ok) throw new Error(f); return q.arrayBuffer(); }))); son.catch(() => {});
  function taille() { const d = min(devicePixelRatio || 1, 2.5); c.width = innerWidth * d; c.height = innerHeight * d; k = c.height / H; ox = (c.width - L * k) / 2; voile = 0; }
  let voile = 0; ecoute(window, "resize", taille);

  // --- son : airs et effets, puis canon, joués par de vrais instruments ; les dix parties du canon tournent ensemble, muettes, et s'ouvrent une à une
  const parties = {};
  async function allumeSon() {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); sortie = ac.createGain(); sortie.gain.value = .9; const co = ac.createDynamicsCompressor(); co.threshold.value = -10; co.ratio.value = 6; sortie.connect(co).connect(ac.destination); ambiance = ac.createGain(); ambiance.connect(sortie);
      const [airs, canon] = await son; tampon = await ac.decodeAudioData(airs); if (!vivant) return; const boucle = await ac.decodeAudioData(canon); if (!vivant) return; const t = ac.currentTime + .1;
      INSTRUMENTS.forEach((o, i) => { const [a, d] = SONS["c_" + o.cle], s = ac.createBufferSource(), v = ac.createGain(); s.buffer = boucle; s.loop = true; s.loopStart = a; s.loopEnd = a + d; v.gain.value = jeu[o.cle].etat === "place" ? 1 : 0; let bout = v; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = (i / 9 - .5) * 1.1; v.connect(p); bout = p; } s.connect(v); bout.connect(ambiance); s.start(t, a); parties[o.cle] = v; });
    } catch (e) { console.warn("Musique indisponible", e); }
  }
  function joue(n, v = 1) { if (!tampon) return null; const s = ac.createBufferSource(), q = ac.createGain(); s.buffer = tampon; q.gain.value = v; s.connect(q).connect(sortie); s.start(0, ...SONS[n]); return { s, q }; }
  const glisse = (p, v, d) => { if (!ac || !p) return; p.cancelScheduledValues(ac.currentTime); p.setTargetAtTime(v, ac.currentTime, d / 3); };
  function phrase(o) { if (solo) glisse(solo.q.gain, 0, .5); glisse(ambiance?.gain, .16, .5); solo = joue(o.cle, 1); const s = solo; attend(SONS[o.cle][1] * 1000 - 900, () => { if (solo !== s) return; solo = null; glisse(ambiance?.gain, 1, 1.6); }); attend(SONS[o.cle][1] * 1000 - 1500, () => glisse(parties[o.cle]?.gain, 1, 1.5)); }

  // --- état
  const jeu = Object.fromEntries(INSTRUMENTS.map((o) => [o.cle, { ...o, etat: "absent", x: 0, y: 0, h: 0, vue: 4, vx: 0, t0: 0, ratés: 0 }])), eclat = {}, poussieres = Array.from({ length: 46 }, () => [random() * L, 500 + random() * 1500, random() * 6.3, .4 + random()]), flocons = Array.from({ length: 120 }, () => [random(), random(), .4 + random() * .6, random() * 6.3]), etincelles = [];
  const essai = new URLSearchParams(location.search).has("essai"); let vague = -1, pris = null, survol = null, acte = "musee", debut = 0, img = {};
  function dire(a, b = "", ms = 0) { const m = $(".m"); m.textContent = a; if (b) { const s = document.createElement("small"); s.textContent = b; m.append(s); } m.classList.add("la"); dire.n = (dire.n || 0) + 1; const n = dire.n; ms && attend(ms, () => n === dire.n && m.classList.remove("la")); }
  function suivante() {
    vague++; const V = VAGUES[vague]; if (!V) return concert(); const n = V.length, pas = n === 3 ? 385 : 279;
    V.forEach((cle, i) => { const o = jeu[cle]; Object.assign(o, { etat: "banc", bx: L / 2 + (i - (n - 1) / 2) * pas, by: 2262, bh: n === 3 ? 400 : 330, x: L / 2 + (i - (n - 1) / 2) * pas, y: 2262 + 700, t0: t + i * .18 }); o.h = o.bh; });
    dire(["À toi de jouer !", "L’orchestre grandit…", "Les plus difficiles !"][vague], ["Regarde la date sous chaque instrument.", "Trois nouveaux instruments.", "Plus de date : lis bien l’indice."][vague], 5200);
  }
  function concert() { dire("L’orchestre est au complet !", "Pachelbel, Canon en ré", 6500); for (const v in eclat) eclat[v] = t; INSTRUMENTS.forEach((o) => jeu[o.cle].t0 = t); attend(9000, () => { acte = "approche"; debut = t; glisse(ambiance?.gain, 0, 3.5); $(".m").classList.remove("la"); attend(2300, () => { acte = "portes"; debut = t; attend(700, () => joue("portes", .9)); attend(4300, () => joue("bravo", .5)); attend(8200, () => joue("rideau", .8)); attend(8600, () => joue("finale", 1)); attend(23500, cadeau); attend(48500, () => joue("bravo", .9)); }); }); }
  function cadeau() { const f = $(".f"); f.querySelector("img").src = ici("billet.webp"); f.querySelector("h1").textContent = clair("VW5lIHBsYWNlIMOgIGzigJlvcMOpcmE="); f.querySelector("p").textContent = clair("UG91ciB0b2ksIEFsZG9Ob3JhLiBPbiBpcmEgZW5zZW1ibGUgOiB0dSB2aWVucyBhdmVjIG1vaS4="); f.querySelector("button").onclick = () => finir(true); f.classList.add("la"); }

  // --- toucher
  const point = (e) => { const b = c.getBoundingClientRect(), s = c.width / b.width; return [((e.clientX - b.left) * s - ox) / k, (e.clientY - b.top) * s / k]; };
  ecoute(c, "pointerdown", (e) => { if (pris || acte !== "musee") return; const [x, y] = point(e); let m = 1e9; for (const o of Object.values(jeu)) if (o.etat === "banc") { const d = abs(x - o.x) * 1.2 + abs(y - o.y + o.h * .4) * .6; if (d < m && abs(x - o.x) < 210 && y > o.y - o.h - 60) { m = d; pris = o; } } if (!pris) return; pris.etat = "main"; pris.id = e.pointerId; pris.dx = pris.x - x; pris.dy = pris.y - y; pris.cx = x; pris.cy = y; pris.t0 = t; try { c.setPointerCapture(e.pointerId); } catch {} joue("prend", .8); dire(pris.nom, pris.indice); });
  ecoute(c, "pointermove", (e) => { if (!pris || pris.id !== e.pointerId) return; const [x, y] = point(e); pris.vx += (x - pris.cx) * .02; pris.cx = x; pris.cy = y; });
  const vise = (o) => { const X = o.x, Y = o.y - o.h * .45; let b = null, m = 1e9; for (const [n, v] of Object.entries(VITRINES)) { const ex = max(0, abs(X - v.x) - v.l), ey = max(0, abs(Y - (v.y - v.h / 2)) - v.h / 2 - 40), d = hypot(ex, ey) + .15 * abs(X - v.x) + .15 * abs(Y - v.y + v.h / 2); if (hypot(ex, ey) < 95 && d < m) { m = d; b = n; } } return b; };
  function lache(e) {
    if (!pris || (e && pris.id !== e.pointerId)) return; const o = pris, n = vise(o); pris = null; survol = null;
    if (n === o.ere) { const v = VITRINES[n]; Object.assign(o, { etat: "place", t0: t, x0: o.x, y0: o.y, h0: o.h, x: v.x + o.dx1, y: v.y }); eclat[n] = t; joue("pose", .8); dire(o.nom, o.air, 6500); attend(260, () => phrase(o)); for (let i = 0; i < 34; i++) etincelles.push([v.x + (random() - .5) * v.l * 2, v.y - random() * v.h * .8, (random() - .5) * 60, -60 - random() * 170, 1.4 + random() * 1.5, random() * 6]); if (VAGUES[vague].every((q) => jeu[q].etat === "place")) attend(vague === 2 ? 7200 : 3600, suivante); }
    else { o.etat = "banc"; if (n) { o.ratés++; joue("non", .55); o.secoue = t; const v = VITRINES[o.ere]; o.ratés >= 2 ? dire(`${o.nom} : ${v.nom}`, "Suis la vitrine qui s’illumine.", 5000) : dire("Pas cette époque…", o.indice, 3800); } }
  }
  ecoute(c, "pointerup", lache); ecoute(c, "pointercancel", lache);
  for (const o of Object.values(jeu)) { o.dx1 = o.dx; }

  // --- dessin
  const halo = (() => { const q = document.createElement("canvas"); q.width = q.height = 128; const h = q.getContext("2d"), d = h.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "#fff"); d.addColorStop(.12, "#ffe2a4"); d.addColorStop(.38, "#ffae4a55"); d.addColorStop(1, "#ff8a2000"); h.fillStyle = d; h.fillRect(0, 0, 128, 128); return q; })();
  const ombre = (() => { const q = document.createElement("canvas"); q.width = q.height = 128; const h = q.getContext("2d"), d = h.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, "#000c"); d.addColorStop(.5, "#0007"); d.addColorStop(1, "#0000"); h.fillStyle = d; h.fillRect(0, 0, 128, 128); return q; })();
  const lueur = (x, y, s, a) => { if (a <= .004) return; g.globalAlpha = min(1, a); g.drawImage(halo, x - s, y - s, 2 * s, 2 * s); };
  function instrument(o, x, y, h, vue, a = 1) { const w = h * CW / CH, i = borne(vue, 0, NB - 1), n = floor(i), f = i - n; g.globalAlpha = a; g.drawImage(img.instruments, n * CW, o.rang * CH, CW, CH, x - w / 2, y - h * .985, w, h); if (f > .04 && n < NB - 1) { g.globalAlpha = a * f; g.drawImage(img.instruments, (n + 1) * CW, o.rang * CH, CW, CH, x - w / 2, y - h * .985, w, h); } g.globalAlpha = 1; }
  function pieces(dt) {
    for (const o of Object.values(jeu)) {
      if (o.etat === "banc") { const e = borne((t - o.t0) * 2.2); if (t < o.t0) continue; const r_ = 1 - exp(-dt * 9), s = o.secoue && t - o.secoue < .5 ? sin((t - o.secoue) * 44) * 14 * (1 - (t - o.secoue) * 2) : 0; o.x += (o.bx - o.x) * r_; o.y += (o.by - o.y) * r_; o.h += (o.bh - o.h) * r_; o.vx *= exp(-dt * 5); o.vue += (4 + o.vx - o.vue) * r_; o.s = s; o.e = e; }
      if (o.etat === "main") { const r_ = 1 - exp(-dt * 20), v = survol && VITRINES[survol], hh = o.bh * 1.06; o.x += (o.cx - o.x) * r_; o.y += (o.cy - 30 + hh * .42 - o.y) * r_; o.h += ((v ? max(o.h1 || o.bh * .8, o.bh * .82) : hh) - o.h) * r_; o.vx *= exp(-dt * 6); o.vue += (borne(4 + o.vx * 1.6 + sin(t * 1.8) * .8, 0, 8) - o.vue) * r_; survol = vise(o); }
    }
  }
  const place = (o) => { const v = VITRINES[o.ere], e = doux((t - o.t0) * 2.4), joue_ = max(0, 1 - max(0, t - o.t0 - 6.5)), x = mix(o.x0, v.x + o.dx1, e), y = mix(o.y0, v.y + (o.dx1 * o.dx1 > 3000 ? 6 : 0), e) - sin(e * PI) * 40, a = calme ? 0 : joue_ * sin((t - o.t0) * 1.5) * 3.2; g.globalAlpha = .75 * e; g.drawImage(ombre, x - o.h1 * .42, y - 26, o.h1 * .84, 44); instrument(o, x, y, mix(o.h0, o.h1, e), 4 + a + sin(t * .5 + o.rang) * .35 * (calme ? 0 : 1)); };
  for (const o of Object.values(jeu)) { o.h1 = INSTRUMENTS[o.rang].h; o.h = o.bh; }
  const police = (s) => `${s}px Baskerville, "Libre Baskerville", Georgia, serif`;
  function vitrines(noms) {
    for (const n of noms) {
      const v = VITRINES[n], f = v.h > 300, dans = Object.values(jeu).filter((o) => o.etat === "place" && o.ere === n).sort((a, b) => abs(a.dx1) - abs(b.dx1)), e = eclat[n] === undefined ? 0 : exp(-(t - eclat[n]) * .55), aide = Object.values(jeu).some((o) => o.ere === n && o.ratés >= 2 && (o.etat === "main" || o.etat === "banc")) ? .55 + .35 * sin(t * 4) : 0, s = survol === n ? .5 : 0, vie = dans.length * .10;
      g.globalCompositeOperation = "lighter"; const a = max(s, aide, e * .8) + vie; if (a > .01) { g.globalAlpha = min(1, a); const d = g.createLinearGradient(0, v.haut, 0, v.y); d.addColorStop(0, "#ffcf7a99"); d.addColorStop(.5, "#c9823a44"); d.addColorStop(1, "#c9823a55"); g.fillStyle = d; g.fillRect(v.x - v.l, v.haut, 2 * v.l, v.y - v.haut); lueur(v.x, v.haut + 6, v.l * 1.6, a * .5); } g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      if (dans.length < 2) { g.font = police(f ? 37 : 32); g.textAlign = "center"; g.fillStyle = "#ffdf9f"; g.shadowColor = "#000c"; g.shadowBlur = 8 * k; g.globalAlpha = dans.length ? .8 : 1; g.fillText(v.dates, v.x, v.haut + (f ? 48 : 40)); g.shadowBlur = 0; g.globalAlpha = 1; }
      dans.forEach(place);
      g.save(); g.beginPath(); g.rect(v.x - v.l, v.haut, 2 * v.l, v.y - v.haut + 26); g.clip(); g.globalCompositeOperation = "lighter"; const b = v.x - v.l + ((t * 26 + v.x) % 900) - 250; for (const [q, w, al] of [[v.x - v.l * .8, v.l * .5, .055], [v.x + v.l * .15, v.l * .2, .04], [b, v.l * .3, .05]]) { g.fillStyle = `rgba(190,215,255,${al})`; g.beginPath(); g.moveTo(q + 90, v.haut); g.lineTo(q + 90 + w, v.haut); g.lineTo(q + w - 60, v.y + 26); g.lineTo(q - 60, v.y + 26); g.fill(); } if (s || aide) { g.strokeStyle = "#ffe6a8"; for (const [w, q] of [[34, .10], [20, .14], [9, .22], [3, .55]]) { g.globalAlpha = max(s * 1.6, aide) * q; g.lineWidth = w; g.strokeRect(v.x - v.l, v.haut, 2 * v.l, v.y - v.haut + 26); } } g.restore(); g.globalAlpha = 1;
    }
  }
  const devant = [[0, 1172, 1500, 175]];                                         // couronnements du premier rang, repassés devant la rangée du fond
  function musee(dt) {
    g.drawImage(img.musee, 0, 0, L, H); pieces(dt);
    g.save(); g.beginPath(); g.ellipse(752, 800, 172, 215, 0, PI, 2 * PI); g.rect(580, 800, 344, 180); g.clip(); g.fillStyle = "#e8f0ff"; if (!calme) for (const [x, y, s, p] of flocons) { const Y = (y + t * .035 * s) % 1, X = 580 + 344 * ((x + .02 * sin(t * .6 + p) + 1) % 1); if (abs(X - 752) < 45 + 30 * (1 - Y) && Y > .3) continue; g.globalAlpha = .7 * s; g.fillRect(X, 590 + 390 * Y, 3.6 * s, 3.6 * s); } g.restore();
    vitrines(["antique", "moyen"]); for (const [x, y, w, h] of devant) g.drawImage(img.couronnes, x, y); vitrines(["baroque", "classique", "romantique"]);
    g.globalCompositeOperation = "lighter"; const n = Object.values(jeu).filter((o) => o.etat === "place").length; LUEURS.forEach(([x, y], i) => lueur(x, y, 19 + n * .5, .20 + .018 * n + (calme ? 0 : .28 * max(0, sin(t * (1 + (i * 7 % 5) * .22) + i * 2.4)))));
    if (!calme) for (const [x, y, p, s] of poussieres) { const X = x + 60 * sin(t * .13 * s + p), Y = 500 + (y - 500 + 1500 - t * 9 * s % 1500) % 1500; lueur(X, Y, 5 * s, .20 * (.5 + .5 * sin(t * s + p))); }
    for (const [x0, x1, l, al, p] of [[690, 90, 95, .13, 0], [735, 470, 80, .10, 2], [800, 1010, 90, .11, 4], [835, 1400, 80, .12, 1]]) { const d = g.createLinearGradient(x0, 640, x1, 2150), q = al * (calme ? 1 : .7 + .3 * sin(t * .35 + p)); d.addColorStop(0, `rgba(150,190,255,${q / 2.2})`); d.addColorStop(.55, `rgba(130,170,255,${q * .25})`); d.addColorStop(1, "rgba(120,160,255,0)"); g.globalAlpha = 1; for (const w of [1, .66, .36]) { g.fillStyle = d; g.beginPath(); g.moveTo(x0 - 24 * w, 640); g.lineTo(x0 + 24 * w, 640); g.lineTo(x1 + l * 1.5 * w, 2150); g.lineTo(x1 - l * 1.5 * w, 2150); g.fill(); } }      // rayons de lune
    for (let i = etincelles.length; i--;) { const e = etincelles[i]; e[4] -= dt; if (e[4] < 0) { etincelles.splice(i, 1); continue; } e[0] += (e[2] + 40 * sin(t * 3 + e[5])) * dt; e[1] += e[3] * dt; e[3] *= 1 - .5 * dt; lueur(e[0], e[1], 15, e[4] * .8); }
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.textAlign = "center"; g.shadowColor = "#000";
    for (const o of Object.values(jeu)) if (o.etat === "banc" && t >= o.t0) { g.globalAlpha = .9; g.drawImage(ombre, o.x - o.bh * .46, o.y - 30, o.bh * .92, 66); instrument(o, o.x + (o.s || 0), o.y, o.h, o.vue, o.e); const w = VAGUES[vague].length === 3 ? 350 : 264; g.globalAlpha = o.e; g.shadowBlur = 10 * k; g.fillStyle = "#ffe3ac"; g.font = police(44); g.fillText(o.nom, o.bx, 2322, w); g.fillStyle = "#e8cfa0"; g.font = police(35); lignes(o.indice, w).forEach((q, i) => g.fillText(q, o.bx, 2366 + i * 40)); g.shadowBlur = 0; g.globalAlpha = 1; }
    if (pris) { g.globalAlpha = .45; g.drawImage(ombre, pris.x - pris.h * .4, pris.y + 18, pris.h * .8, 60); instrument(pris, pris.x, pris.y, pris.h, pris.vue); }
  }
  const memo = {}; function lignes(s, w) { const c_ = s + w; if (memo[c_]) return memo[c_]; const R = [""]; for (const m of s.split(" ")) { const q = R.at(-1) + (R.at(-1) && " ") + m; g.measureText(q).width > w && R.at(-1) ? R.push(m) : R[R.length - 1] = q; } return memo[c_] = R; }
  const sombre = document.createElement("canvas");
  function salle(n) {                                                              // la salle, assombrie sans toucher au trou de la scène ; recalculée seulement quand la lumière change
    const q = n.toFixed(2) + c.height; if (voile !== q) { voile = q; const w = min(1200, round_(L * k)), h = round_(w * H / L); sombre.width = w; sombre.height = h; const s = sombre.getContext("2d"); s.drawImage(img.salle, 0, 0, w, h); s.globalCompositeOperation = "source-atop"; const d = s.createRadialGradient(w / 2, h * .62, w * .15, w / 2, h * .55, h * .62); d.addColorStop(0, `rgba(10,5,14,${.34 * n})`); d.addColorStop(1, `rgba(7,4,12,${.80 * n})`); s.fillStyle = d; s.fillRect(0, 0, w, h); } g.drawImage(sombre, 0, 0, L, H);
  }
  const round_ = Math.round, image_ = (f, n, col, w, h, x, y, W, Hh, b = col > 1 ? 2 : 0) => g.drawImage(f, n % col * w + b, floor(n / col) * h + b, w - 2 * b, h - 2 * b, x + b * W / w, y + b * Hh / h, W - 2 * b * W / w, Hh - 2 * b * Hh / h);   // b : bord de case, sinon la voisine déborde
  function anime(f, x, n, col, w, h, ...ou) { const i = floor(x) % n, a = x - floor(x); image_(f, i, col, w, h, ...ou); if (a > .05) { g.globalAlpha *= a; image_(f, (i + 1) % n, col, w, h, ...ou); g.globalAlpha = 1; } }
  function opera(u) {                                                              // u : secondes depuis les portes
    const zoom = 1 + .16 * doux((u - 2) / 16), n = doux((u - 5) / 2.6), ou = doux((u - 8.2) / 4.2); g.save(); g.translate(750, 1330); g.scale(zoom, zoom); g.translate(-750, -1330);
    g.drawImage(img.scene, 350, 640, 800, 1220); if (ou > 0) {
      g.save(); g.beginPath(); g.rect(380, 640, 740, 1190); g.clip(); if (!calme) { g.fillStyle = "#eef4ff"; for (const [x, y, s, p] of flocons) { g.globalAlpha = .85 * s; const q = 5.5 * s; g.fillRect(380 + 740 * ((x + .03 * sin(u * .7 + p) + 1) % 1), 640 + 1170 * ((y + u * .055 * s) % 1), q, q); } g.globalAlpha = 1; }
      const e = .30 + .05 * sin(u * 1.3); g.globalCompositeOperation = "lighter"; g.globalAlpha = e * ou; const d = g.createLinearGradient(0, 640, 0, 1840); d.addColorStop(0, "#ffe9bf66"); d.addColorStop(1, "#ffe9bf10"); g.fillStyle = d; g.beginPath(); g.moveTo(735, 640); g.lineTo(765, 640); g.lineTo(905, 1835); g.lineTo(595, 1835); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; anime(img.diva, calme ? 0 : u * 2.6, 12, 12, 260, 360, 620, 1480, 260, 360); g.restore(); }
    const R = 13 * ou, i = floor(R); image_(img.rideau, i, 7, 490, 747, 350, 640, 800, 1220); if (n > 0) { g.globalCompositeOperation = "lighter"; g.globalAlpha = .20 * n * (1 - ou); g.drawImage(halo, 300, 1250, 900, 900); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    salle(n); g.save(); g.beginPath(); g.rect(0, 1500, L, 464); g.clip(); anime(img.fosse, calme ? 0 : max(0, u - 8.4) * 9, 12, 4, 880, 315, 150, 1560, 1200, 430); g.restore();
    g.globalCompositeOperation = "lighter"; const l = 1 - .80 * n; for (let j = 0; j < 44; j++) { const a = j * 2.39996, R_ = 185 * Math.sqrt((j + 1) / 44), s = max(0, sin(u * (1.4 + j % 5 * .3) + j * 1.7)); lueur(750 + R_ * cos(a), 330 + R_ * .52 * sin(a), 16 + 26 * s ** 6, l * (.08 + .75 * s ** 8)); } lueur(750, 320, 420, .22 * l); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.restore();
  }
  function image1(ms) {
    if (!vivant) return; const T = ms / 1000, dt = max(0, min(.2, T - (avant || T))); avant = T; t += dt; for (let i = 0; i < minutes.length;) minutes[i][0] <= t ? minutes.splice(i, 1)[0][1]() : i++; if (!vivant) return; const u = t - debut; g.setTransform(k, 0, 0, k, ox, 0);
    if (acte === "musee") musee(dt);
    else if (acte === "approche") { const z = 1 + 2.4 * doux(u / 2.3) ** 1.5; g.save(); g.translate(752, 860); g.scale(z, z); g.translate(-752, -860); musee(dt); g.restore(); g.globalAlpha = doux((u - 1.3) / 1); g.fillStyle = "#0b0708"; g.fillRect(-900, 0, 3300, H); g.globalAlpha = 1; }
    else { const p = borne((u - .7) / 2.9), z = 1 + 1.15 * doux((u - 1.5) / 3); g.fillStyle = "#0b0708"; g.fillRect(-900, 0, 3300, H); if (p > 0) opera(u - 1); if (u < 4.7) { g.save(); g.translate(750, 1330); g.scale(z, z); g.translate(-750, -1330); g.globalAlpha = 1 - doux((u - 3.7) / 1); if (p < .12) { g.fillStyle = `rgba(11,7,8,${1 - p / .12})`; g.fillRect(300, 300, 900, 2000); } image_(img.portes, 0, 1, 630, 1063, 0, 0, L, H); image_(img.battants, min(11, floor(doux(p) * 11.99)), 6, 360, 686, 321, 595.5, 857, 1634); g.restore(); g.globalAlpha = 1 - doux(u / .8); g.fillStyle = "#0b0708"; g.fillRect(-900, 0, 3300, H); g.globalAlpha = 1; } }
    essai || (trame = requestAnimationFrame(image1));
  }
  ecoute(document, "visibilitychange", () => { avant = 0; document.hidden ? ac?.suspend() : ac?.resume(); });
  try {
    [img.musee, img.instruments] = await Promise.all(["musee", "instruments"].map(image)); if (!vivant) return; taille();
    { const q = document.createElement("canvas"); q.width = L; q.height = 200; const h = q.getContext("2d"); COURONNES(h); h.globalCompositeOperation = "source-in"; h.drawImage(img.musee, 0, 1172, L, 200, 0, 0, L, 200); img.couronnes = q; }
    trame = requestAnimationFrame(image1); r.style.opacity = 1; $(".i").classList.add("la"); const reste = Promise.all(["scene", "salle", "rideau", "diva", "fosse", "portes", "battants"].map(async (n) => img[n] = await image(n)));
    $(".i").onclick = () => { $(".i").onclick = null; $(".i").classList.remove("la"); allumeSon(); reste.then(() => attend(500, suivante), rate); }; reste.catch(() => {});
  } catch (e) { rate(e); }
  function rate(e) { console.warn(e); r.style.opacity = 1; dire("Le musée ne répond pas.", "Vérifie la connexion, puis réessaie."); attend(3500, () => finir(false)); }
  function COURONNES(h) { h.fillStyle = "#000"; h.fillRect(0, 62, L, 138); for (const [x, y, a, b] of [[344, 78, 150, 68], [752, 60, 78, 84], [640, 78, 90, 28], [864, 78, 90, 28], [1159, 50, 52, 70], [1051, 72, 62, 36], [1271, 72, 62, 36]]) { h.beginPath(); h.ellipse(x, y, a, b, 0, 0, 2 * PI); h.fill(); } }
  if (essai) globalThis.__an = { jeu, VITRINES, etat: () => ({ acte, vague, t, u: t - debut, k, ox }), pas: (d, fps = 30) => { for (let i = 0; i < d * fps && vivant; i++) image1((avant || 1) * 1000 + 1000 / fps); }, arrete: () => vivant, zone: (o) => [o.x, o.y, o.h] };
}
