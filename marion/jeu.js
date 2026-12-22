// Marion : la mélodie des fleurs.  Une suite de notes, une fleur par note ; bien jouée, elle fait éclore le jardin, qui s'ouvre comme un rideau.
const L = 1500, H = 2532, IMG = 24, CASE = 340, COLS = 12;
// nom, centre et côté de la fleur dans le décor (mêmes places que PLACE dans atelier/marion_serre.py), couleur du pollen
const FLEURS = [["Amaryllis", 372, 1322, [255, 120, 80]], ["Camélia", 352, 1742, [255, 170, 160]], ["Rose de Noël", 384, 2160, [255, 244, 214]], ["Orchidée", 1128, 1322, [222, 160, 255]], ["Jasmin", 1148, 1742, [255, 220, 90]], ["Hellébore", 1116, 2160, [230, 120, 170]]].map(([nom, x, y, c], n) => ({ nom, x, y, c, n, t: 0, but: 0, vite: 1, lueur: 0, refus: 0 }));
const COTE = 480;
// airs du domaine public, [fleur, durée en temps] : Douce nuit, Vive le vent, Ode à la joie, Ah ! vous dirai-je maman, Les anges dans nos campagnes
const AIRS = [
  { pas: .46, s: [[4, 1.5], [5, .5], [4, 1], [2, 3]] },
  { pas: .44, s: [[2, 1], [4, 1], [0, 1.5], [1, .5], [2, 3]] },
  { pas: .46, s: [[2, 1], [2, 1], [3, 1], [4, 1], [4, 1], [3, 2]] },
  { pas: .44, s: [[0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2]] },
  { pas: .42, s: [[4, 1.5], [5, .5], [4, .5], [3, .5], [2, .5], [3, 1.5], [4, .5], [3, 2]] }];
const clair = (b) => new TextDecoder().decode(Uint8Array.from(atob(b), (q) => q.charCodeAt(0)));
const CADEAU = ["TWFyaW9uLA==", "dW5lIHBsYWNlIMOgIGzigJlvcMOpcmE=", "YXZlYyBtb2k="].map(clair);
const url = (f) => new URL(f, import.meta.url).href;
const image = (f) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error(f)); i.src = url(f); });
const doux = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// ——— le son : de vrais instruments, enregistrés et mixés par atelier/marion_musique.py ; ici, le début (en secondes) de chaque passage de sons.mp3
const SONS = {"fleurs": [0.0, 2.6, 5.2, 7.8, 10.4, 13.0], "erreur": 15.6, "depart": 18.0, "reprises": [21.6, 26.41, 31.47, 36.65, 42.06], "fin": 47.23};
const COUPES = [...SONS.fleurs, SONS.erreur, SONS.depart, ...SONS.reprises, SONS.fin];
const morceau = (f) => fetch(url(f)).then((r) => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); });
async function orchestre(fichiers) {
  const ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const [sons, finale] = await Promise.all(fichiers.map((f) => ac.decodeAudioData(f)));
  const lance = (b, debut, duree) => { const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0, debut, duree); return s; };
  return { ac, joue: (debut) => lance(sons, debut, COUPES[COUPES.indexOf(debut) + 1] - debut), finale: () => lance(finale, 0, finale.duration) };
}

export async function jouer(fin) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches, F = FLEURS.map((f) => ({ ...f })), boite = document.createElement("section"); boite.setAttribute("aria-label", "La mélodie des fleurs");
  boite.innerHTML = `<style>
    .mfl { position: fixed; inset: 0; z-index: 50; overflow: hidden; background: #0b0a0c; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; opacity: 0; transition: opacity .9s; font-family: Baskerville, "Libre Baskerville", "Baskerville Old Face", Georgia, serif; color: #fff1d6; }
    .mfl .monde { position: absolute; top: 0; left: 50%; height: 100%; aspect-ratio: ${L} / ${H}; transform: translateX(-50%); }
    .mfl .monde > * { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    .mfl .jour { transition: opacity 2.2s ease; }
    .mfl .toucher { pointer-events: none; } .mfl .toucher button { position: absolute; transform: translate(-50%, -50%); width: 27%; height: 15.9%; border: 0; padding: 0; background: none; border-radius: 50%; pointer-events: auto; font-size: 0; touch-action: none; }
    .mfl .toucher button:focus-visible { outline: 3px solid #ffdf9a; outline-offset: -8px; }
    .mfl .quitter { position: absolute; top: calc(12px + env(safe-area-inset-top)); right: 14px; width: 44px; height: 44px; border-radius: 50%; border: 1px solid #d9a85488; background: #1a1210b8; color: #ffe6b8; font: 24px/1 Georgia, serif; padding: 0; z-index: 3; }
    .mfl .notes { position: absolute; top: calc(24px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); display: flex; gap: 9px; z-index: 2; pointer-events: none; }
    .mfl .notes i { width: 9px; height: 9px; border: 1px solid #ffdf9a; transform: rotate(45deg); transition: background .3s, box-shadow .3s; background: #1a121088; } .mfl .notes i.la { background: #ffd27a; box-shadow: 0 0 10px #ffb84d; }
    .mfl .mot { position: absolute; left: 50%; top: calc(66px + env(safe-area-inset-top)); transform: translateX(-50%); width: min(330px, calc(100% - 48px)); box-sizing: border-box; padding: 11px 16px; text-align: center; font-size: 18px; line-height: 1.35; background: #150f0dd9; border: 1px solid #d9a854aa; border-radius: 12px; transition: opacity .4s; pointer-events: none; z-index: 2; margin: 0; }
    .mfl .nom { position: absolute; transform: translate(-50%, 0); width: auto; height: auto; inset: auto; font-style: italic; font-size: 17px; white-space: nowrap; text-shadow: 0 1px 3px #000, 0 0 12px #000; opacity: 0; transition: opacity .35s; }
    .mfl .carte { position: absolute; left: 0; right: 0; top: calc(56px + env(safe-area-inset-top)); text-align: center; opacity: 0; transition: opacity 1.6s; pointer-events: none; z-index: 2; text-shadow: 0 2px 6px #000, 0 0 30px #000, 0 0 60px #1a0505; }
    .mfl .carte::before { content: ""; position: absolute; inset: -60px 0 -46px; z-index: -1; background: linear-gradient(#0d0203b8, #0d0203a0 70%, #0d020300); }
    .mfl .carte p { margin: 0; font-size: 24px; font-style: italic; } .mfl .carte h2 { margin: 6px 12px; font-weight: 400; font-size: clamp(30px, 8.6vw, 40px); line-height: 1.12; color: #ffdc94; }
    .mfl .bouton { font: 19px Baskerville, Georgia, serif; color: #2a0f0a; background: linear-gradient(#ffe5ab, #d9a040); border: 0; border-radius: 10px; padding: 13px 26px; min-height: 46px; box-shadow: 0 3px 14px #000a, inset 0 1px #fff8; position: absolute; left: 50%; bottom: calc(26px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 3; white-space: nowrap; }
    .mfl [hidden] { display: none; }
  </style><div class="monde"><img class="nuit" alt=""><img class="jour" alt="" style="opacity:0"><canvas class="toile" aria-hidden="true"></canvas><nav class="toucher" aria-label="Les fleurs"></nav></div>
  <div class="notes" aria-hidden="true"></div><button class="quitter" aria-label="Quitter">×</button><p class="mot" role="status" style="opacity:0"></p><div class="carte" role="status"></div><button class="bouton debut" hidden>Écouter le jardin</button>`;
  boite.className = "mfl"; const $ = (s) => boite.querySelector(s), toile = $(".toile"), x = toile.getContext("2d"), notes = $(".notes"), nav = $(".toucher"); document.body.append(boite);
  let vivant = true, son = null, tour = 0, essais = 0, attendu = -1, suite = [], aide = false, derniere = 0, avant = 0, dt = 0, ouverture = -1, boucle = 0, gagne = false, veille = null; const grains = [], minuteurs = new Set(), nuit = $(".nuit"), jour = $(".jour");
  const attendre = (s) => new Promise((ok) => { const m = setTimeout(() => { minuteurs.delete(m); if (vivant) ok(); }, s * 1000); minuteurs.add(m); });
  const dire = (t) => { const m = $(".mot"); if (t) m.textContent = t; m.style.opacity = t ? 1 : 0; };
  function sortir(ok) { if (!vivant) return; vivant = false; cancelAnimationFrame(boucle); minuteurs.forEach(clearTimeout); removeEventListener("resize", taille); document.removeEventListener("visibilitychange", pause); son?.ac.close().catch(() => {}); boite.style.opacity = 0; setTimeout(() => boite.remove(), 700); fin(ok); }
  const pause = () => { if (son) document.hidden ? son.ac.suspend() : son.ac.resume(); };
  function taille() { const d = Math.min(devicePixelRatio || 1, 2.5), h = Math.min(H, Math.round(toile.clientHeight * d)); toile.height = h; toile.width = Math.round(h * L / H); }
  $(".quitter").onclick = () => sortir(gagne); document.addEventListener("visibilitychange", pause); addEventListener("resize", taille);
  let atlas, opera, fichiers;
  try { let a, b;[a, b, atlas, opera] = await Promise.all(["nuit.webp", "jour.webp", "fleurs.webp", "salle.webp"].map(image)); nuit.src = a.src; jour.src = b.src; atlas = await createImageBitmap(atlas); opera = await createImageBitmap(opera); fichiers = await Promise.all(["sons.mp3", "finale.mp3"].map(morceau)); } catch (e) { console.warn(e); if (vivant) sortir(false); return; }
  if (!vivant) return; taille(); boite.style.opacity = 1;

  // ——— les fleurs et le pollen
  function pollen(f, n, force = 1) { for (let i = 0; i < n && grains.length < 260; i++) { const a = Math.random() * 6.283, v = (40 + Math.random() * 210) * force; grains.push({ x: f.x + Math.cos(a) * 30, y: f.y + Math.sin(a) * 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: 1.6 + Math.random() * 3.6, l: 0, d: 1.1 + Math.random() * 1.5, c: Math.random() < .5 ? [255, 214, 130] : f.c, p: Math.random() * 6 }); } }
  const poussiere = Array.from({ length: 46 }, () => ({ x: 170 + Math.random() * 1160, y: Math.random() * 2300, r: 1 + Math.random() * 2.6, v: 6 + Math.random() * 16, p: Math.random() * 6.28 }));
  const halo = document.createElement("canvas"); halo.width = halo.height = 64; { const h = halo.getContext("2d"), g = h.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fff6dcff"); g.addColorStop(.18, "#ffd98acc"); g.addColorStop(.5, "#ffb24a33"); g.addColorStop(1, "#ffb24a00"); h.fillStyle = g; h.fillRect(0, 0, 64, 64); }
  const ombre = document.createElement("canvas"); ombre.width = ombre.height = 64; { const h = ombre.getContext("2d"), g = h.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#020604ff"); g.addColorStop(.5, "#020604b0"); g.addColorStop(1, "#02060400"); h.fillStyle = g; h.fillRect(0, 0, 64, 64); }
  function dessiner(c, t) {
    c.globalCompositeOperation = "lighter";
    for (const f of F) if (f.lueur > .01) { const r = 400 + 40 * Math.sin(t * 3); c.globalAlpha = f.lueur * .55; c.drawImage(halo, f.x - r, f.y - r, 2 * r, 2 * r); }
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    for (const f of F) { const r = 150 + 130 * f.t; c.globalAlpha = .5; c.drawImage(ombre, f.x - r, f.y - r + 26, 2 * r, 2 * r); } c.globalAlpha = 1;
    for (const f of F) { const k = f.n * IMG + Math.round((.12 + .88 * f.t) * (IMG - 1)), s = COTE * (1 + .035 * Math.sin(Math.min(1, f.eclat || 0) * Math.PI)); c.save(); c.translate(f.x + (f.refus > 0 ? Math.sin(f.refus * 38) * 16 * f.refus : 0), f.y); c.rotate(calme ? 0 : .012 * Math.sin(t * .9 + f.n * 1.7)); c.drawImage(atlas, k % COLS * CASE, (k / COLS | 0) * CASE, CASE, CASE, -s / 2, -s / 2, s, s); c.restore(); }
    c.globalCompositeOperation = "lighter";
    for (const p of poussiere) { const y = ((p.y - t * p.v) % 2300 + 2300) % 2300, xx = p.x + 26 * Math.sin(t * .3 + p.p); c.globalAlpha = .22 + .30 * Math.sin(t * 1.1 + p.p) ** 2; const r = p.r * 4; c.drawImage(halo, xx - r, y - r, 2 * r, 2 * r); }
    for (const p of grains) { c.globalAlpha = (1 - p.l / p.d) * .9; const r = p.r * 4.2; c.drawImage(halo, p.x - r, p.y - r, 2 * r, 2 * r); c.fillStyle = `rgb(${p.c})`; c.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  }
  // ——— le jardin devient rideau : deux pans plissés qui s'écartent sur la salle
  let pan = null;
  function rideau(c, k) {
    c.drawImage(opera, 0, 0, L, H); const e = doux(0, 1, k), plis = doux(0, .22, k), N = 84;
    if (k < 1) { c.fillStyle = `rgba(10,3,2,${.75 * (1 - doux(.25, 1, k))})`; c.fillRect(0, 0, L, H); }
    for (const s of [-1, 1]) {
      const larg = (L / 2) * (1 - .93 * e); let xx = 0;
      for (let i = 0; i < N; i++) {
        const u = i / N, ph = u * 15 * Math.PI * 2 + Math.sin(k * 9 + u * 5) * .5, w = larg / N * (1 + .75 * plis * Math.cos(ph)), ombre = plis * (.42 - .42 * Math.sin(ph)), sx = s < 0 ? u * L / 2 : L - (u + 1 / N) * L / 2, X = s < 0 ? xx : L - xx - w, bas = H + 30 * plis * Math.sin(ph + 1);
        c.drawImage(pan, sx / L * pan.width, 0, pan.width / 2 / N, pan.height, X - .8, -12, w + 1.6, bas + 12);
        c.fillStyle = `rgba(${60 - 40 * ombre | 0},4,10,${Math.min(.86, ombre + .30 * e)})`; c.fillRect(X - .8, -12, w + 1.6, H + 60); const br = plis * Math.max(0, Math.sin(ph) - .72) * .8; if (br > .02) { c.fillStyle = `rgba(255,205,130,${br})`; c.fillRect(X, -12, w, H + 60); } xx += w;
      }
      const b = s < 0 ? larg : L - larg, g = c.createLinearGradient(b - 15, 0, b + 15, 0); g.addColorStop(0, "#5a3208"); g.addColorStop(.4, "#ffdf8c"); g.addColorStop(.6, "#c98a2c"); g.addColorStop(1, "#4a2806"); c.globalAlpha = plis; c.fillStyle = g; c.fillRect(b - 13, 0, 26, H); c.globalAlpha = 1;
    }
  }
  function trace(ms) {
    if (!vivant) return; const t = ms / 1000; const ecoule = avant ? t - avant : 0; dt = Math.min(.05, ecoule); avant = t; boucle = requestAnimationFrame(trace); x.setTransform(toile.width / L, 0, 0, toile.height / H, 0, 0);
    if (ouverture >= 0) { ouverture = Math.min(1, ouverture + ecoule / (calme ? 1.5 : 4.6)); rideau(x, ouverture); x.globalCompositeOperation = "lighter"; for (const p of poussiere) { x.globalAlpha = ouverture * (.2 + .3 * Math.sin(t + p.p) ** 2); const r = p.r * 4; x.drawImage(halo, p.x + 20 * Math.sin(t * .3 + p.p) - r, ((p.y - t * p.v) % 2300 + 2300) % 2300 - r, 2 * r, 2 * r); } x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; return; }
    x.clearRect(0, 0, L, H);
    for (const f of F) { const d = f.but - f.t, v = dt * f.vite; f.t += Math.abs(d) < v ? d : Math.sign(d) * v; f.eclat = Math.max(0, (f.eclat || 0) - dt * 2.2); f.refus = Math.max(0, f.refus - dt * 1.8); const l = attendu >= 0 && suite[attendu]?.[0] === f.n && (aide || t - derniere > 6) ? .65 + .35 * Math.sin(t * 4) : f.eclat * .8; f.lueur += (l - f.lueur) * Math.min(1, dt * 7); }
    for (let i = grains.length - 1; i >= 0; i--) { const p = grains[i]; p.l += dt; if (p.l > p.d) { grains.splice(i, 1); continue; } p.vx *= 1 - 1.6 * dt; p.vy += (-22 - p.vy) * 1.2 * dt; p.x += (p.vx + 24 * Math.sin(t * 3 + p.p)) * dt; p.y += p.vy * dt; }
    dessiner(x, t);
  }
  boucle = requestAnimationFrame(trace);

  // ——— la partie
  function eclore(f, but, vite = 1.7, n = 22) { if (f.t > but - .08) f.t = Math.max(0, f.t - .45); f.but = but; f.vite = vite; f.eclat = 1; pollen(f, n); }
  function nommer(f) { const e = noms[f.n]; e.style.opacity = 1; clearTimeout(e.m); e.m = setTimeout(() => { e.style.opacity = 0; }, 900); }
  const noms = F.map((f) => { const b = document.createElement("button"); b.textContent = f.nom; b.style.left = f.x / L * 100 + "%"; b.style.top = f.y / H * 100 + "%"; b.addEventListener("pointerdown", (e) => { e.preventDefault(); toucher(f); }); b.addEventListener("click", (e) => { if (!e.detail) toucher(f); }); nav.append(b); return f; }).map((f) => { const e = document.createElement("span"); e.className = "nom"; e.setAttribute("aria-hidden", "true"); e.textContent = f.nom; e.style.left = f.x / L * 100 + "%"; e.style.top = (f.y + 176) / H * 100 + "%"; nav.parentNode.append(e); return e; });
  const fermer = (v = 1.3) => F.forEach((f) => { f.but = 0; f.vite = v; });
  async function montrer() {
    attendu = -1; fermer(2); dire(tour === 0 ? "Écoute la mélodie…" : essais ? "Écoute encore…" : "Écoute la suite…"); await attendre(.75); const a = AIRS[tour];
    for (const [n, d] of a.s) { const f = F[n], s = Math.max(.36, d * a.pas); son.joue(SONS.fleurs[f.n]); eclore(f, .82, 2.6, 12); nommer(f); await attendre(s * .72); f.but = 0; f.vite = 2.3; await attendre(s * .28 + .06); }
    await attendre(.35); suite = a.s; attendu = 0; derniere = avant; dire(aide ? "Suis la lumière : touche la fleur qui brille." : "À toi : touche les fleurs dans le même ordre."); [...notes.children].forEach((q, i) => q.classList.toggle("la", i < tour));
  }
  function toucher(f) {
    if (attendu < 0 || !vivant) return; derniere = avant;
    if (suite[attendu][0] !== f.n) { attendu = -1; essais++; aide = essais >= 2; f.refus = 1; son.joue(SONS.erreur); fermer(1.6); dire(aide ? "Je t’aide : la bonne fleur va briller." : "Presque ! On réécoute."); attendre(1.25).then(montrer); return; }
    attendu++; son.joue(SONS.fleurs[f.n]); eclore(f, 1); nommer(f); if (attendu === suite.length) { attendu = -1; attendre(.65).then(reussir); } else dire("");
  }
  async function reussir() {
    const a = AIRS[tour]; dire(["Joli !", "Le jardin s’éveille…", "Quelle oreille !", "Encore une…", "Le jardin est en fleurs !"][tour]); tour++; essais = 0; aide = false; jour.style.opacity = tour / AIRS.length; notes.children[tour - 1].classList.add("la"); const pas = a.pas * .8, D = a.s.reduce((s, q) => s + q[1], 0) * pas; let t = 0; son.joue(SONS.reprises[tour - 1]); for (const [n, d] of a.s) { attendre(t).then(() => eclore(F[n], 1, 2, 8)); t += d * pas; }
    await attendre(D + 1.2); if (tour < AIRS.length) return montrer(); final();
  }
  async function final() {
    dire("Le jardin est en fleurs !"); son.joue(SONS.depart); for (const n of [0, 3, 1, 4, 2, 5]) { eclore(F[n], 1, 1.1, 34); await attendre(.2); } await attendre(1.7); dire(""); gagne = true;
    pan = document.createElement("canvas"); pan.width = L / 2; pan.height = H / 2; const c = pan.getContext("2d"); c.scale(.5, .5); c.drawImage(jour, 0, 0, L, H); dessiner(c, avant); noms.forEach((e) => e.remove()); nav.remove(); notes.remove(); ouverture = 0; nuit.hidden = jour.hidden = true; son.finale(); await attendre(4.9);
    const k = $(".carte"); k.innerHTML = "<p></p><h2></h2><p></p>"; [...k.children].forEach((e, i) => { e.textContent = CADEAU[i]; }); k.style.opacity = 1; await attendre(3.2); const b = document.createElement("button"); b.className = "bouton"; b.textContent = "Retour au sapin"; b.onclick = () => sortir(true); boite.append(b);
  }
  notes.innerHTML = "<i></i>".repeat(AIRS.length); dire("Écoute la mélodie, puis touche les fleurs dans le même ordre pour les faire éclore."); const go = $(".debut"); go.hidden = false;
  go.onclick = async () => { go.remove(); try { son = await orchestre(fichiers); } catch (e) { console.warn(e); return sortir(false); } if (!vivant) return son.ac.close(); son.joue(SONS.depart); await attendre(1.6); montrer(); };
}
