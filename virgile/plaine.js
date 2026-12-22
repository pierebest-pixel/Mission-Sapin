// La grande chevauchée à plat : sert de secours quand le téléphone ne sait pas afficher la 3D (voir jeu.js).
import { I } from './images.js';
import { B } from './sons.js';

const H = 2532, W = 1500, SOL = 1858, BUT = 30, G = 2350, V0 = 1065;      // unités du décor ; sol de la piste ; friandises à croquer ; saut (gravité, élan)
const DUREE = 2 * V0 / G, TAU = Math.PI * 2;
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), hasard = (a, b) => a + Math.random() * (b - a), choix = a => a[Math.random() * a.length | 0];
const lisse = t => { t = borne(t, 0, 1); return t * t * (3 - 2 * t); };
export const lire = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
const url = n => new URL(n, import.meta.url);
const image = n => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => non(new Error(n)); i.src = url(n); });
const FONDS = ['ciel', 'aurore', 'monts', 'foret', 'loin', 'piste', 'devant'], ATLAS = ['cheval', 'choses', 'dents', 'coffre'];
const BONBONS = ['sucre', 'pain', 'pomme', 'chocolat', 'papillote'];
const OBST = { tronc: [105, 165], barriere: [95, 170], congere: [130, 165], ruisseau: [165, 40] };   // demi-largeur gênante, hauteur à franchir
export const MOTS = ['', 'Miam ! Encore !', 'Tiens, du chocolat entre les dents…', 'Ça commence à coller.', 'Oh là là, ce sourire…', 'Plus une dent blanche !'];

const STYLE = `
.vir{position:fixed;inset:0;z-index:50;background:#0a1230;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-family:"Iowan Old Style",Palatino,"Palatino Linotype",Georgia,serif;color:#f6ead2}
.vir canvas{position:absolute;inset:0;width:100%;height:100%}
.vir button{appearance:none;border:0;font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
.vir .quitter{position:absolute;top:calc(env(safe-area-inset-top) + 10px);right:12px;width:46px;height:46px;border-radius:50%;background:#0b1230b8;border:1.5px solid #d9a64a99;display:grid;place-items:center;z-index:4}
.vir .quitter svg{width:18px;height:18px;stroke:#f6e3b8;stroke-width:2.4;stroke-linecap:round}
.vir .voile{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 26px calc(env(safe-area-inset-bottom) + 38px);text-align:center;transition:opacity .5s;background:linear-gradient(#0a123000 48%,#0a1230e8 80%)}
.vir .voile.bas{pointer-events:none;background:linear-gradient(#0a123000 58%,#070b1ef2 82%)}.vir .voile.bas .go{pointer-events:auto}
.vir [hidden]{display:none}
.vir h1{margin:0;font-family:Copperplate,"Copperplate Gothic Light","Iowan Old Style",Palatino,serif;font-weight:700;font-size:clamp(34px,11vw,54px);line-height:1;letter-spacing:.02em;color:#f3cd7c;text-shadow:0 2px 0 #4b2a08,0 6px 24px #000}
@media(max-height:720px){.vir h1{font-size:min(6.6vw,40px);text-wrap:balance}}
.vir p{margin:12px 0 20px;max-width:19em;font-size:20px;line-height:1.38;text-shadow:0 2px 8px #000}
.vir .go{min-height:56px;padding:0 34px;font-size:21px;font-weight:700;color:#2a1403;background:linear-gradient(#f9dc95,#cf9437);border-radius:6px;box-shadow:0 0 0 2px #6d430f,0 0 0 4px #e9bd66,0 10px 26px #000a}
.vir .go:active{transform:translateY(2px)}.vir button:focus-visible{outline:3px solid #7fe7d0;outline-offset:4px}
.vir .dit{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + var(--dit,44%));text-align:center;font-size:25px;font-weight:700;font-style:italic;text-shadow:0 2px 0 #3a1c04,0 3px 16px #000;opacity:0;transition:opacity .3s;pointer-events:none;padding:0 30px;z-index:2}
.vir .dit.vu{opacity:1}`;

// ---------- le son : musique et bruitages joués par de vrais instruments enregistrés
export class Son {
  constructor() { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); this.g = c.createGain(); this.g.gain.value = .95; this.g.connect(c.createDynamicsCompressor()).connect(c.destination); this.m = c.createGain(); this.m.gain.value = .6; this.m.connect(this.g); this.derniers = {}; c.resume(); }
  async charge() { if (!this.c) return; const f = async n => this.c.decodeAudioData(await (await fetch(url(n))).arrayBuffer()), l = (n, k) => f(n).then(b => this[k] = b, () => null); await l('effets.mp3', 'bande'); await Promise.all([l('musique.mp3', 'boucle'), l('coffre.mp3', 'royal')]); }
  musique() { if (!this.boucle || this.s || this.c.state === 'closed') return; const s = this.s = this.c.createBufferSource(); s.buffer = this.boucle; s.loop = true; s.loopStart = .25; s.loopEnd = 61.69; s.connect(this.m); s.start(0, .25); }
  taire(t = 1.2) { if (!this.s) return; const n = this.c.currentTime; this.m.gain.setTargetAtTime(0, n, t / 3); this.s.stop(n + t * 2); this.s = null; }
  joue(b, v = 1, o = 0, d = 99) { if (!b || this.c.state === 'closed') return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(this.g); s.start(0, o, Math.min(d, b.duration - o)); }
  effet(n, v = 1) { this.joue(this.bande, v, ...B[n]); }
  un(n, k, v) { let i; do i = Math.random() * k | 0; while (i === this.derniers[n]); this.derniers[n] = i; this.effet(n + i, v); }
  sabot(v = 1) { this.un('sabot', 3, .75 * v * hasard(.85, 1.1)); }
  grelots(v = 1) { this.effet('grelots', .5 * v); }
  saute() { this.effet('saut', .7); }
  recoit() { this.effet('reception', .8); }
  croque() { this.un('croc', 3, .9); }
  choc() { this.effet('choc'); }
  hennit(v = 1) { this.effet('hennit', .8 * v); }
  sale(n) { this.effet('sale' + (n - 1)); }
  brille() { this.effet('brille'); }
  frotte() { this.effet('frotte'); }
  veille(o) { if (this.c && this.c.state !== 'closed') o ? this.c.suspend() : this.c.resume(); }
  ferme() { if (this.c && this.c.state !== 'closed') this.c.close(); }
}

export async function jouer(fin, essai) {
  const doux = matchMedia('(prefers-reduced-motion: reduce)').matches, stop = new AbortController(), sig = { signal: stop.signal };
  const R = document.createElement('div'); R.className = 'vir'; R.setAttribute('role', 'dialog'); R.setAttribute('aria-label', 'La grande chevauchée');
  R.innerHTML = `<style>${STYLE}</style><canvas></canvas><div class="dit" aria-live="polite"></div><button class="quitter" aria-label="Quitter"><svg viewBox="0 0 18 18" fill="none"><path d="M2 2l14 14M16 2L2 16"/></svg></button><div class="voile"><h1>La grande chevauchée</h1><p class="texte">Le destrier a une faim de loup. Touche l'écran pour sauter et croquer toutes les friandises !</p><button class="go" disabled>On selle le cheval…</button></div>`;
  document.body.append(R); const $ = s => R.querySelector(s), cv = $('canvas'), x = cv.getContext('2d'), voile = $('.voile'), go = $('.go'), dit = $('.dit');
  let son = null, vivant = true, raf = 0, ech = 1, dpr = 1, dx = 0, dy = 0, vg = 0, vd = W, vh = 0;
  function quitter(gagne) { if (!vivant) return; vivant = false; stop.abort(); cancelAnimationFrame(raf); clearTimeout(dire.t); son?.ferme(); R.remove(); fin(gagne); }
  $('.quitter').addEventListener('click', () => quitter(false), sig);
  function taille() { const w = R.clientWidth, h = R.clientHeight; dpr = Math.min(2.5, devicePixelRatio || 1); cv.width = w * dpr | 0; cv.height = h * dpr | 0; ech = Math.max(h / H, w / W); dx = (w - W * ech) / 2; dy = h - H * ech; vg = -dx / ech; vd = W + dx / ech; vh = -dy / ech; }
  taille(); addEventListener('resize', taille, sig);
  let img; try { const l = await Promise.all([...FONDS, ...ATLAS].map(n => image(n + '.webp'))); img = Object.fromEntries([...FONDS, ...ATLAS].map((n, i) => [n, l[i]])); } catch (e) { if (vivant) { $('.texte').textContent = "Le réseau n'a pas suivi. Quitte et réessaie."; go.hidden = true; } return; }
  if (!vivant) return;
  // ---------- état
  const E = { phase: 'accueil', t: 0, dist: 0, vit: 0, cible: 0, y: 0, vy: 0, air: false, file: 0, pas: 0, mange: 0, niv: 0, croc: 0, gros: 0, chocs: 0, suite: 0, secoue: 0, eclat: 0, chute: 0, prochain: 1500, faits: 0, arrive: 0, cab: 0, fin: 0, ouvre: 0, brosse: 0, aide: false };
  const obst = [], bonb = [], bord = [], pous = [], neige = [], restes = []; for (let i = 0; i < 90; i++) neige.push({ x: Math.random() * W, y: Math.random() * H, r: hasard(.5, 1) ** 2 * 6.5, p: Math.random() * TAU });
  const HX = () => vg + (vd - vg) * .36, puffs = lueur('255,244,236'), dore = lueur('255,176,74'), feu = lueur('255,120,30'), ombre = lueur('14,24,66');
  function lueur(c) { const o = document.createElement('canvas'); o.width = o.height = 128; const k = o.getContext('2d'), d = k.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, `rgba(${c},1)`); d.addColorStop(.35, `rgba(${c},.45)`); d.addColorStop(1, `rgba(${c},0)`); k.fillStyle = d; k.fillRect(0, 0, 128, 128); return o; }
  function dire(t, d = 1900) { dit.textContent = t; dit.classList.add('vu'); clearTimeout(dire.t); dire.t = setTimeout(() => dit.classList.remove('vu'), d); }
  const place = (a, n, px, py, k = 1, al = 1, rot = 0) => { const r = I[a][n]; if (!r) return; x.save(); x.globalAlpha *= al; x.translate(px, py); if (rot) x.rotate(rot); x.scale(k, k); x.drawImage(img[a], r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); x.restore(); };
  function semer() {                                                          // obstacles de plus en plus serrés ; friandises en l'air (à sauter) et à hauteur de bouche
    while (E.prochain < E.dist + 3600) {
      const p = E.prochain, d = Math.min(1, E.faits / 24), libre = E.faits < 3 ? ['tronc'] : E.faits < 7 ? ['tronc', 'congere', 'barriere'] : Object.keys(OBST), n = choix(libre.length > 1 ? libre.filter(o => o !== semer.d) : libre); semer.d = n; obst.push({ x: p, n, vu: false }); E.faits++;
      bonb.push({ x: p + 215, h: 640, n: choix(BONBONS), p: Math.random() * 6 }); const ecart = hasard(1500, 1900) + 420 * (1 - d); if (E.faits % 3 === 0) bonb.push({ x: p + ecart * .56, h: 425, n: choix(BONBONS), p: Math.random() * 6 }); E.prochain += ecart;
    }
    while ((bord.at(-1)?.x ?? -400) < E.dist * .62 + 2600) bord.push({ x: (bord.at(-1)?.x ?? -400) + hasard(420, 760), n: choix(['arbre0', 'arbre1', 'banniere', 'torchere', 'arbre1']), k: hasard(.82, 1.05), f: Math.random() < .5 });
  }
  function sauter() { if (E.phase !== 'jeu' && E.phase !== 'arrivee') return; if (E.air) { E.file = .2; return; } E.air = true; E.vy = V0; E.file = 0; E.chute = 0; son?.saute(); poudre(HX() - 150, SOL, 16, 1.2); }
  function poudre(px, py, n, f = 1) { for (let i = 0; i < n; i++) pous.push({ x: px + hasard(-60, 60), y: py + hasard(-14, 10), vx: hasard(-420, 60) * f, vy: hasard(-430, -60) * f, r: hasard(16, 56) * f, t: 0, d: hasard(.5, 1.15) }); }
  R.addEventListener('pointerdown', e => { if (e.target.closest('button') ) return; if (E.phase === 'arrivee') return; e.preventDefault(); if (E.phase === 'coffre' && E.t > .8) ouvrir(); else sauter(); }, sig);
  addEventListener('keydown', e => { if (e.key === 'Escape') quitter(false); else if ((e.key === ' ' || e.key === 'ArrowUp') && !e.target.closest?.('.go')) { e.preventDefault(); E.phase === 'coffre' ? ouvrir() : sauter(); } }, sig);
  document.addEventListener('visibilitychange', () => son?.veille(document.hidden), sig);
  go.disabled = false; go.textContent = 'Au galop !'; go.addEventListener('click', () => { if (E.phase === 'fini') return quitter(true); if (E.phase !== 'accueil') return; son = new Son(); son.charge().then(() => vivant && E.phase !== 'coffre' && son.musique()); son.hennit(.7); E.phase = 'jeu'; E.t = 0; E.cible = 640; voile.style.opacity = 0; voile.style.pointerEvents = 'none'; setTimeout(() => voile.hidden = true, 500); dire('Touche pour sauter !', 3200); }, sig);
  const niveau = () => Math.min(5, Math.floor(E.mange / BUT * 5 + .001));
  function croquer(b) { b.pris = true; E.mange++; E.croc = .55; son?.croque(); const px = b.x - E.dist, py = SOL - b.h; for (let i = 0; i < 12; i++) restes.push({ x: px, y: py, vx: hasard(-300, 260), vy: hasard(-420, 60), t: 0, r: hasard(5, 13), c: choix(['#7a3f16', '#c98a3c', '#c4121f', '#f3e2c0']) }); const n = niveau(); if (n > E.niv) { E.niv = n; E.gros = 2.3; son?.sale(n); dire(MOTS[n], 2300); } if (E.mange >= BUT) { E.phase = 'arrivee'; E.t = 0; for (let i = obst.length; i--;) if (obst[i].x - E.dist > vd + 60) obst.splice(i, 1); } }
  function ouvrir() { if (E.ouvre) return; E.ouvre = .001; dit.classList.remove('vu'); son?.taire(.3); son?.joue(son.royal, .95); }
  // ---------- le temps qui passe
  function avance(dt) {
    E.t += dt; const jeu = E.phase === 'jeu', hx = HX();
    if (E.phase === 'coffre') { if (E.ouvre) { E.ouvre += dt; if (E.ouvre > 3.35 && !E.brosse) { E.brosse = .001; E.eclat = 1; } if (E.brosse) { E.brosse += dt; if (E.brosse > .9 && !E.luit) { E.luit = 1; son?.brille(); } if (E.brosse > 4.2 && !E.dit) { E.dit = 1; son?.frotte(); cadeau(); } } } E.eclat = Math.max(0, E.eclat - dt * .7); return; }
    if (E.phase === 'fini') { E.brosse += dt; E.eclat = Math.max(0, E.eclat - dt); return; }
    if (jeu) { semer(); E.cible = 640 + 230 * E.mange / BUT; }
    E.aide = false; let ral = 1; const o = obst.find(q => !q.vu && q.x - E.dist > hx - 40);                     // aide : ralenti juste avant l'obstacle après deux chocs de suite
    if (jeu && o && !E.air) { const reste = (o.x - E.dist - hx) / Math.max(1, E.vit); if (reste < .72 && reste > .3 && (E.suite >= 2 || E.faits < 3 + 0 && !E.appris)) { ral = .38; E.aide = true; } }
    if (E.gros > 1.2 && jeu) ral = Math.min(ral, .8); const d = dt * ral;
    if (E.phase === 'arrivee') { if (o && !E.air && (o.x - E.dist - hx) / Math.max(1, E.vit) < .45) sauter(); E.arrive = Math.min(1, E.arrive + dt / 4.2); E.cible = E.arrive < .62 ? 640 : 640 * (1 - lisse((E.arrive - .62) / .36)); if (E.arrive >= 1 && !E.air) { E.cab += dt; if (E.cab - dt < .5 && E.cab >= .5) son?.hennit(1.1); if (E.cab > 3.1) { E.phase = 'coffre'; E.t = 0; son?.taire(1.4); dire('Le roi t\'offre son plus précieux trésor… Touche le coffre !', 9e5); dit.style.setProperty('--dit', '15%'); } } }
    if (E.chute > 0) { E.chute -= d; } E.vit += ((E.chute > 0 ? E.cible * .5 : E.cible) - E.vit) * Math.min(1, dt * 2.6); if (E.vit < 4) E.vit = 0; E.dist += E.vit * d;
    const avant = E.pas; if (!E.air) E.pas += d * (E.vit > 60 ? Math.max(1.35, E.vit / 400) : 0); if (E.air) { E.vy -= G * d; E.y += E.vy * d; if (E.y <= 0) { E.y = 0; E.air = false; E.pas = .52; son?.recoit(); poudre(hx + 120, SOL + 8, 22, 1.25); if (E.file > 0) sauter(); } } E.file -= dt;
    for (const c of [.02, .15, .38, .52]) if (!E.air && Math.floor(E.pas - c) > Math.floor(avant - c)) { son?.sabot(c < .2 ? .8 : 1); poudre(hx + (c < .2 ? -120 : 130), SOL + 6, 5, .8); if (c === .52) son?.grelots(.5); }
    if (jeu || E.phase === 'arrivee') {
      for (const q of obst) { const ox = q.x - E.dist; if (q.vu) continue; const [l, h] = OBST[q.n]; if (ox < hx + l * .55 && ox > hx - l && E.y < h && !E.air | E.y < h * .55) { q.vu = true; if (E.phase === 'jeu') { q.brise = .001; E.chocs++; E.suite++; E.chute = .9; E.secoue = doux ? 0 : 1; son?.choc(); poudre(ox, SOL - 60, 34, 1.5); dire(E.suite > 1 ? 'Je t\'aide : touche au bon moment !' : 'Aïe ! Saute un peu plus tôt.', 1500); } } else if (ox < hx - l) { q.vu = true; if (!q.brise) { E.suite = 0; E.appris = true; } } if (q.brise) q.brise += dt; }
      for (const q of obst) if (q.brise) q.brise += dt * .5; const bx = hx + 320, by = 440 + E.y; for (const b of bonb) if (!b.pris && Math.abs(b.x - E.dist - bx) < 105 && Math.abs(b.h - by) < 150) { if (E.phase === 'jeu') croquer(b); }
    }
    const vieux = (a, f) => { while (a.length && f(a[0])) a.shift(); }; vieux(obst, q => q.x < E.dist - 600); vieux(bonb, q => q.x < E.dist - 600); vieux(bord, q => q.x < E.dist * .62 - 700);
    for (const p of pous) { p.t += d; p.x += (p.vx - E.vit * .55) * d; p.y += p.vy * d; p.vy += 520 * d; p.vx *= 1 - d; } for (const p of restes) { p.t += d; p.x += (p.vx - E.vit * .4) * d; p.y += p.vy * d; p.vy += 1500 * d; }
    for (const l of [pous, restes]) for (let i = l.length; i--;) if (l[i].t > (l[i].d || .9)) l.splice(i, 1);
    E.croc = Math.max(0, E.croc - dt); E.gros = Math.max(0, E.gros - dt); E.secoue = Math.max(0, E.secoue - dt * 2.4);
  }
  // ---------- dessin
  function bande(n, py, k, f, al = 1) { const i = img[n], w = i.width * k, h = i.height * k; let o = -((E.dist * f) % w); if (o > 0) o -= w; x.globalAlpha = al; while (o < vd) { if (o + w > vg) x.drawImage(i, o, py, w + 1, h); o += w; } x.globalAlpha = 1; }
  function halo(i, px, py, r, al, ry = r) { x.globalAlpha = al; x.drawImage(i, px - r, py - ry, r * 2, ry * 2); x.globalAlpha = 1; }
  function flamme(px, py, k, s) { x.globalCompositeOperation = 'lighter'; const v = .85 + .15 * Math.sin(E.h * 11 + s) * Math.sin(E.h * 17 + s * 2); halo(dore, px, py - 20 * k, 330 * k * v, .34); for (let i = 0; i < 7; i++) { const u = (E.h * 1.5 + i / 7 + s) % 1; halo(i % 2 ? feu : dore, px + Math.sin(u * 7 + s + i) * 15 * k * u, py - u * 118 * k, (46 - 36 * u) * k, .75 * (1 - u), (66 - 40 * u) * k); } x.globalCompositeOperation = 'source-over'; }
  function monde(dt) {
    const hx = HX(), s = E.secoue; x.setTransform(dpr * ech, 0, 0, dpr * ech, dpr * dx, dpr * dy); if (s) x.translate(Math.sin(E.h * 71) * 16 * s, Math.cos(E.h * 57) * 13 * s);
    x.drawImage(img.ciel, 0, 0); if (vh < 0 || s) { x.fillStyle = '#050a26'; }
    x.globalCompositeOperation = 'lighter'; const a = .5 + .5 * Math.sin(E.h * .43), b = .5 + .5 * Math.sin(E.h * .31 + 2); x.globalAlpha = .30 * a; x.drawImage(img.aurore, -40 + 40 * Math.sin(E.h * .11), -20, W * 1.06, 1000); x.globalAlpha = .22 * b; x.drawImage(img.aurore, W + 60 * Math.sin(E.h * .07), 40, -W * 1.05, 900); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    bande('monts', 760, 1.055, .035); const ch = lisse(E.arrive); if (E.phase !== 'arrivee' || ch < 1) { const cx = vd - 210 - E.dist * .006, k = .30; if (ch < .02) place('choses', 'chateau', cx, 1335, k, .92); }
    if (I.foret) bande('foret', 1330 - 495 * .62, 2400 / I.foret[0] * .62, .10); if (ch > .0) { place('choses', 'chateau', vd + 760 - ch * (vd - vg) * .5 - 420 * ch, 1480, .55 + 1.25 * ch, Math.min(1, ch * 6)); }
    bande('loin', 1290, 1.375, .2); if (I.foret && 0) bande('foret', 1400, 1, .3);
    for (const q of bord) { const px = q.x - E.dist * .62; if (px < vg - 300 || px > vd + 300 || ch > .5) continue; const py = 1575 + 40 * Math.sin(q.x); x.save(); if (q.f && q.n.startsWith('arbre')) { x.translate(px, 0); x.scale(-1, 1); x.translate(-px, 0); } place('choses', q.n, px, py, q.k * (q.n.startsWith('arbre') ? 1.0 : .62), 1 - ch * 2 > 0 ? 1 : 0); x.restore(); if (q.n === 'torchere') flamme(px, py - 510 * .62 * q.k, .55 * q.k, q.x % 7); }
    bande('piste', 1400, 1.353, 1);
    // ce qui est sur la piste
    for (const q of obst) { const px = q.x - E.dist; if (px < vg - 500 || px > vd + 500) continue; const br = q.brise || 0; if (br) { place('choses', q.n, px + br * 260, SOL + 14 - br * 210 + br * br * 420, 1.05, Math.max(0, 1 - br * 1.3), br * .7); continue; } if (q.n !== 'ruisseau') { halo(ombre, px + 90, SOL + 22, 250, .40, 42); } place('choses', q.n, px, SOL + 30, q.n === 'ruisseau' ? 1.25 : 1.12); if (px > vd - 60 && E.phase === 'jeu') { } }
    const haut = E.y; halo(ombre, hx + 40 + haut * .35, SOL + 14, 395 - haut * .25, .62 - haut * .0009, 40 - haut * .03);
    const nom = E.phase === 'arrivee' && E.arrive >= 1 ? 'cabre' + Math.round(6 * lisse(E.cab < 1.9 ? (E.cab - .35) / .8 : 1 - (E.cab - 2.2) / .8)) : E.air ? 'saut' + borne(Math.round((1 - (E.vy + V0) / (2 * V0)) * 10), 0, 10) : E.vit < 50 ? 'cabre0' : 'galop' + (Math.floor(E.pas * 12) % 12 + 12) % 12;
    place('cheval', nom, hx, SOL + 10 - haut + (E.chute > 0 ? Math.sin(E.chute * 22) * 9 : 0), 1.27, 1, E.chute > .45 ? .07 * Math.sin((E.chute - .45) * 7) : 0);
    if (E.vit > 100 && E.h % 1.1 < .5) { const u = E.h % 1.1 / .5; halo(puffs, hx + 385 - u * 60, SOL - 440 - haut - u * 30, 26 + 46 * u, .30 * (1 - u)); }
    for (const q of bonb) { if (q.pris) continue; const px = q.x - E.dist, py = SOL - q.h + 12 * Math.sin(E.h * 2.6 + q.p); if (px < vg - 150 || px > vd + 150 || E.phase !== 'jeu') continue; x.globalCompositeOperation = 'lighter'; halo(dore, px, py, 150 + 12 * Math.sin(E.h * 4 + q.p), .55); x.globalCompositeOperation = 'source-over'; place('choses', q.n, px, py, 1.02, 1, .12 * Math.sin(E.h * 2 + q.p)); }
    for (const p of pous) { const u = p.t / p.d; halo(puffs, p.x, p.y, p.r * (1 + 1.4 * u), .55 * (1 - u) ** 1.3); } for (const p of restes) { x.globalAlpha = 1 - p.t / .9; x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(p.t * 9 + p.r); x.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .7); x.restore(); } x.globalAlpha = 1;
    bande('devant', 1914, 1.83, 1.45); brume(); floc(dt, 1);
    // liseré de lumière : soleil bas à gauche, vignette
    x.globalCompositeOperation = 'lighter'; halo(dore, vg + 80, 1300, 620, .20, 420); x.globalCompositeOperation = 'source-over'; vignette(.42);
  }
  function brume() { x.globalAlpha = .16; for (let i = 0; i < 4; i++) { const w = 1500, px = vg - w + ((i * 640 - E.dist * 1.1 + E.h * 25) % (vd - vg + w * 1.6) + (vd - vg + w * 1.6)) % (vd - vg + w * 1.6); x.drawImage(puffs, px, SOL - 60 + 60 * Math.sin(i * 3), w, 230); } x.globalAlpha = 1; }
  function floc(dt, f) { const l = vd - vg; x.fillStyle = '#fff'; for (const n of neige) { n.y += (120 + n.r * 45) * dt; n.x -= (E.vit * .5 * n.r / 6 + 30 + 40 * Math.sin(E.h + n.p)) * dt; if (n.y > H) n.y = vh - 20; n.x = vg + ((n.x - vg) % l + l) % l; x.globalAlpha = Math.min(.85, .25 + n.r * .09) * f; x.beginPath(); x.arc(n.x, n.y, n.r, 0, TAU); x.fill(); } x.globalAlpha = 1; }
  function vignette(f) { const g = vignette.g ||= (() => { const d = x.createRadialGradient(W / 2, H * .55, 700, W / 2, H * .55, 1650); d.addColorStop(0, 'rgba(4,8,30,0)'); d.addColorStop(1, 'rgba(4,8,30,1)'); return d; })(); x.globalAlpha = f; x.fillStyle = g; x.fillRect(0, vh, W, H - vh); x.globalAlpha = 1; }
  function medaillon() {                                                       // le sourire : petit à gauche, énorme à chaque nouveau dégât
    if (E.phase !== 'jeu' && E.phase !== 'arrivee') return; const u = lisse(Math.min(1, E.gros * 2.2) * Math.min(1, (2.3 - E.gros) * 3.2 + (E.gros ? 0 : 1))) * (E.gros ? 1 : 0), top = vh + 130 / ech * .42, k = .60 + .72 * u, px = vg + 205 + ((vg + vd) / 2 - vg - 205) * u, py = top + 185 + 215 * u, m = E.croc > 0 && Math.floor(E.croc * 9) % 2 ? 'ouvert' : E.gros > .3 ? 'ouvert' : 'serre';
    const b = 1 + .05 * Math.sin(E.croc * 20) * (E.croc > 0 ? 1 : 0), al = E.phase === 'arrivee' ? Math.max(0, 1 - E.t) : 1; halo(ombre, px + 10, py + 22, 330 * k, .6 * al); place('dents', m + E.niv, px, py, k * b * 1.02, al); place('dents', 'cadre', px, py, k * b * 1.06, al, 0);
    const lx = vg + 350, ly = top + 175, L = Math.min(520, vd - vg - 350 - 215), av = E.mange / BUT; x.globalAlpha = al * (1 - u); if (x.globalAlpha > .01) { x.lineCap = 'round'; for (const [w, c, f] of [[34, '#3b210a', 1], [28, '#e3b257', 1], [20, '#170b22', 1], [16, '#a5121d', av]]) { if (f === 0) continue; x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + Math.max(1, L * f), ly); x.stroke(); } x.lineWidth = 4; x.strokeStyle = '#ff9a7a'; if (av) { x.beginPath(); x.moveTo(lx, ly - 4); x.lineTo(lx + L * av, ly - 4); x.stroke(); } place('choses', 'sucre', lx + L * av, ly, .62, 1, .35); x.fillStyle = '#f8e6bd'; x.font = '700 46px "Iowan Old Style",Palatino,Georgia,serif'; x.shadowColor = '#000'; x.shadowBlur = 14; x.fillText(`${E.mange} / ${BUT}`, lx - 4, ly - 38); x.shadowBlur = 0; } x.globalAlpha = 1;
    if (E.aide) { const a = .6 + .4 * Math.sin(E.h * 14); x.globalAlpha = a; x.textAlign = 'center'; x.font = '700 120px Copperplate,"Iowan Old Style",Palatino,serif'; x.fillStyle = '#ffe3a0'; x.strokeStyle = '#3b1c04'; x.lineWidth = 16; x.lineJoin = 'round'; x.strokeText('TOUCHE !', (vg + vd) / 2, 1130); x.fillText('TOUCHE !', (vg + vd) / 2, 1130); x.textAlign = 'left'; x.globalAlpha = 1; }
  }
  function tresor(dt) {                                                        // la salle du trésor, à ciel ouvert : rayons d'or, coffre, puis l'humble brosse
    x.setTransform(dpr * ech, 0, 0, dpr * ech, dpr * dx, dpr * dy); const c = (vg + vd) / 2, cy = 1660 - 110 * lisse((E.brosse - .1) / 2.2), o = E.ouvre, ou = lisse((o - 1.1) / 2.3), e = lisse(E.t / 1.2), b = lisse((E.brosse - .1) / 2.2), respire = 1 + .012 * Math.sin(E.h * 2);
    x.drawImage(img.ciel, 0, 0); bande('monts', 760, 1.055, 0); place('choses', 'chateau', c, 1420, 1.45); bande('loin', 1290, 1.375, 0); bande('piste', 1400, 1.353, 0); bande('devant', 1914, 1.83, 0); x.fillStyle = 'rgba(5,8,28,.62)'; x.fillRect(0, vh, W, H - vh);
    x.globalCompositeOperation = 'lighter'; const f = .10 + .90 * ou; x.save(); x.translate(c, cy - 420); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + E.h * (i % 2 ? .07 : -.05), l = 1250 * (.65 + .35 * Math.sin(i * 7.3)), w = .035 + .03 * Math.sin(i * 3.1 + E.h * .4); const g = tresor.g ||= (() => { const d = x.createRadialGradient(0, 0, 40, 0, 0, 1250); d.addColorStop(0, 'rgba(255,196,96,.55)'); d.addColorStop(.4, 'rgba(255,160,60,.20)'); d.addColorStop(1, 'rgba(255,140,40,0)'); return d; })(); x.globalAlpha = .55 * f; x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - w) * l, Math.sin(a - w) * l); x.lineTo(Math.cos(a + w) * l, Math.sin(a + w) * l); x.fill(); } x.restore(); halo(dore, c, cy - 380, 900 * respire, .20 + .5 * ou); x.globalCompositeOperation = 'source-over';
    halo(ombre, c, cy + 20, 560, .9 * e, 90); const tr = o > 0 && o < 1.2 ? Math.sin(o * 60) * 7 * o : 0; place('coffre', 'coffre' + borne(Math.round(ou * 9), 0, 9), c + tr, cy + 130 * (1 - e), 1.16, e); x.globalCompositeOperation = 'lighter'; halo(dore, c, cy - 430, 520, .75 * ou * (1 - b * .5)); if (E.eclat) halo(puffs, c, cy - 430, 1500, E.eclat * .9); x.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 40 * ou; i++) { const u = (E.h * (.16 + i % 5 * .03) + i * .37) % 1; x.globalCompositeOperation = 'lighter'; halo(dore, c + Math.sin(i * 12.9) * (150 + 430 * u) + 24 * Math.sin(E.h * 2 + i), cy - 330 - u * 900, 9 + i % 4 * 4, .9 * Math.sin(u * Math.PI)); } x.globalCompositeOperation = 'source-over';
    if (b) { const by = cy - 330 - 520 * b, k = .35 + .72 * b; x.globalCompositeOperation = 'lighter'; halo(dore, c, by, 620 * k, .55); x.globalCompositeOperation = 'source-over'; place('coffre', 'brosse', c, by + 90 + 10 * Math.sin(E.h * 1.5), k, Math.min(1, b * 4), .02 * Math.sin(E.h * 1.1)); if (E.brosse > 2.4) { const s = E.h * 1.3 % 1.6; if (s < .5) etoile(c + 270, by - 40, 95 * Math.sin(s / .5 * Math.PI)); } }
    floc(dt, .8); vignette(.7);
  }
  function etoile(px, py, r) { x.fillStyle = '#fff8e2'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? r * .13 : r; x.lineTo(px + Math.cos(a) * q, py + Math.sin(a) * q); } x.fill(); }
  function cadeau() { E.phase = 'fini'; voile.classList.add('bas'); $('h1').textContent = lire('VW5lIGJyb3NzZSDDoCBkZW50cyAh'); $('.texte').textContent = lire('VmlyZ2lsZSwgdG9uIGNoZXZhbCBlc3QgY291dmVydCBkZSBjaG9jb2xhdC4gVG9pIGF1c3NpLCBvbiB0J2EgdnUuIEpveWV1eCBOb8OrbCwgY2hldmFsaWVyLCBvbiB0J2FpbWUgZm9ydCAh'); go.textContent = 'Merci, mon roi !'; voile.hidden = false; voile.style.pointerEvents = ''; requestAnimationFrame(() => voile.style.opacity = 1); go.focus({ preventScroll: true }); }
  let avantT = 0; E.h = 0;
  function image_(t) { if (!vivant) return; const dt = Math.min(.045, (t - avantT) / 1000 || 0); avantT = t; E.h += dt; if (E.phase !== 'accueil') avance(dt); else { E.pas = 0; } if (E.phase === 'coffre' || E.phase === 'fini') tresor(dt); else { monde(dt); medaillon(); if (E.phase === 'arrivee' && E.cab > 2.6) { x.fillStyle = `rgba(5,8,28,${lisse((E.cab - 2.6) / .5)})`; x.fillRect(0, vh, W, H - vh); } } raf = requestAnimationFrame(image_); }
  if (essai) Object.assign(essai, { E, obst, bonb, sauter, ouvrir, HX, pas: (dt, dessin = true) => { E.h += dt; avance(dt); if (dessin) E.phase === 'coffre' || E.phase === 'fini' ? tresor(dt) : (monde(dt), medaillon()); } });
  raf = requestAnimationFrame(image_);
}
