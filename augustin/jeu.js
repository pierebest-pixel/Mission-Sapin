// Mission d'Augustin : cinq buts face au gardien des néons. Décor et robot pré-calculés en 3D, physique en mètres, dessin sur un canvas.
import { ROBOT, BALLON } from './images.js';
import { PERSO, PAGES, ECH } from './perso.js';
import { Son } from './son.js';

const H = 2532, W = 1500, F = H / 2 / .455;                       // même objectif que la caméra 3D : œil à (0, -4.6, 1.55)
const BUTS = 5, L = 2.6, HB = 2.3, YB = 9, YR = 8.55, PPM = 205;  // largeur/hauteur du but, plan du but, plan du robot, points par mètre des images
const P = (x, y, z) => { const d = y + 4.6; return [W / 2 + x / d * F, H / 2 - (z - 1.55) / d * F, F / d]; };
const IPS = { entree: 13, respire: 3.4, sautille: 13, regarde: 5.5, elan: 18, puissance: 17, enroule: 17, retourne: 17, decu: 9, cr7: 13, mbappe: 12, haaland: 11 }, CONTACT = { puissance: 3, enroule: 3, retourne: 10 }, JOIES = ['cr7', 'mbappe', 'haaland'];   // images par seconde, image où le pied touche le ballon
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), hasard = (a, b) => a + Math.random() * (b - a);
const lisse = t => { t = borne(t, 0, 1); return t * t * (3 - 2 * t); };
const lire = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
const image = n => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => non(new Error(n)); i.src = new URL(n, import.meta.url); });

const STYLE = `
.neon{position:fixed;inset:0;z-index:50;background:#0a0616;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"Avenir Next Condensed","AvenirNextCondensed-Heavy",Impact,"Arial Narrow",sans-serif;color:#fff}
.neon canvas{position:absolute;inset:0;width:100%;height:100%}
.neon .vue{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .9s}
.neon .voile{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 24px calc(env(safe-area-inset-bottom) + 34px);text-align:center;background:linear-gradient(#0a061600 45%,#0a0616e6 78%,#0a0616 91%);transition:opacity .5s}
.neon .scene{top:-15%}.neon .fin{background:linear-gradient(#0a061600 54%,#0a0616 83%)}
.neon h1{margin:0;font-size:clamp(46px,15vw,76px);line-height:.95;font-weight:900;font-style:italic;letter-spacing:.01em;color:#ffe11a;text-shadow:-3px 0 #ff1f6b,3px 2px #12e0ea,0 0 26px #ff1f6b66}
.neon p{margin:12px 0 20px;max-width:21em;font-size:19px;line-height:1.35;font-weight:600;text-shadow:0 2px 8px #000}
.neon button{appearance:none;border:0;font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
.neon .go{min-height:56px;padding:0 40px;font-size:23px;font-weight:800;font-style:italic;color:#12081f;background:#ffe11a;clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)}
.neon .go:active{background:#12e0ea}.neon .go:focus-visible,.neon .quitter:focus-visible{outline:3px solid #12e0ea;outline-offset:3px}
.neon .quitter{position:absolute;z-index:5;left:12px;top:calc(env(safe-area-inset-top) + 10px);width:46px;height:46px;border-radius:12px;background:#0a0616a6;font-size:22px}
.neon .cache{opacity:0;pointer-events:none}
.neon .ouvrir{position:absolute;inset:0;width:100%;background:none}
.neon .eclat{position:absolute;inset:0;background:radial-gradient(circle at 50% 62%,#fff,#ffe9a8 30%,#ff7ad0 70%,#5a1c9a);opacity:0;pointer-events:none}
@keyframes hop{0%,72%,100%{transform:scale(1.04)}76%{transform:scale(1.04) rotate(-1.1deg)}80%{transform:scale(1.05) rotate(1.1deg)}84%{transform:scale(1.045) rotate(-.7deg)}88%{transform:scale(1.04) rotate(.4deg)}}
.neon .paquet{animation:hop 2.4s infinite;transform-origin:50% 70%}
@media (prefers-reduced-motion:reduce){.neon .paquet{animation:none}}`;

export async function jouer(fin) {
  const racine = document.createElement('div'); racine.className = 'neon';
  racine.innerHTML = `<style>${STYLE}</style><canvas aria-label="Tirs au but"></canvas><img class="vue heros" alt=""><div class="voile debut"><h1>5 buts</h1><p>Pose ton doigt : le temps ralentit.<br>Glisse pour viser, lâche pour tirer.</p><button class="go" disabled>Chargement…</button></div><button class="quitter" aria-label="Quitter">✕</button>`;
  document.body.append(racine);
  const $ = q => racine.querySelector(q), cv = $('canvas'), c = cv.getContext('2d', { alpha: false }), go = $('.go');
  let vivant = true, raf = 0; const son = new Son();
  const quitter = gagne => { if (!vivant) return; vivant = false; cancelAnimationFrame(raf); removeEventListener('resize', taille); document.removeEventListener('visibilitychange', pause); son.ferme(); racine.remove(); fin(gagne); };
  $('.quitter').onclick = () => quitter(j.etat === 'offert');

  // ——— cadre : décor calé en hauteur, centré
  let S = 1, ox = 0, vw = 0, vh = 0, dpr = 1;
  function taille() { dpr = Math.min(devicePixelRatio || 1, 2); vw = innerWidth; vh = innerHeight; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); S = Math.max(vh / H, vw / W); ox = (vw - W * S) / 2; }
  addEventListener('resize', taille); taille();
  const pause = () => { avant = 0; document.hidden ? son.dort() : son.reveille(); }; document.addEventListener('visibilitychange', pause);

  const j = { etat: 'intro', t: 0, buts: 0, rates: 0, tir: 0, lent: 1, zoom: 0, choc: 0, balle: null, vise: null, rob: { x: 0, z: 0, clip: 'garde', k: 0, t: 0, va: 0, roule: 0 }, filet: { a: 0, x: 0, z: 0, t: 0 }, mot: null, h: { clip: 'respire', i: 0, tours: 0, a: 1 }, confettis: [], joie: 0 };
  let rue, robot, ballon, perso;
  try {
    [rue, robot, ballon] = await Promise.all([image('rue.webp'), image('robot.webp'), image('ballon.webp'), image('heros.webp').then(i => { $('.heros').src = i.src; }), Promise.all(Array.from({ length: PAGES }, (_, i) => image(`perso${i}.webp`))).then(p => { perso = p; })]);
  } catch { if (vivant) { go.textContent = 'Réessayer'; go.disabled = false; go.onclick = () => { quitter(false); jouer(fin); }; } return; }
  if (!vivant) return;
  go.disabled = false; go.textContent = 'Jouer';
  go.onclick = () => { son.demarre(); $('.debut').classList.add('cache'); $('.heros').classList.add('cache'); pose(); };

  // ——— règles
  const portee = () => [1.45, 1.7, 1.92, 2.1, 2.22][Math.min(j.buts, 4)] * (1 - Math.min(.45, .15 * Math.max(0, j.rates - 1)));
  const balance = () => ({ a: .5 + .13 * j.buts, v: 1.25 + .28 * j.buts });
  function pose() { j.etat = 'pret'; j.t = 0; j.tir++; j.balle = { x: 0, y: 0, z: .11, tour: 0 }; j.vise = null; anime('entree'); j.rob.clip = 'garde'; j.rob.z = 0; j.rob.roule = 0; }
  // ——— Augustin : entrée en courant, attentes, élan, trois tirs, célébrations
  function anime(clip) { j.h.clip = clip; j.h.i = 0; j.h.tours = 0; }
  function joueur(d) {
    const h = j.h, n = PERSO[h.clip].length, avant = h.i; h.i += d * IPS[h.clip]; h.a += ((j.vise ? .4 : 1) - h.a) * Math.min(1, d / j.lent * 9);
    if (j.vise) { if (h.clip !== 'elan') anime('elan'); h.i = Math.min(h.i, n - 2); return; }
    if (j.etat === 'elan') {
      if (h.clip === 'elan') { h.i += d * 14; if (h.i >= n) anime(j.geste); return; }
      const u = Math.min(1, h.i / CONTACT[h.clip]); if (h.clip === 'retourne') Object.assign(j.balle, { x: -.1 * u, z: .11 + 1.6 * Math.sin(u * Math.PI / 2), tour: j.balle.tour + d }); if (u >= 1) frappe();
    } else if (j.etat === 'pret' || j.etat === 'intro') {
      if (h.clip === 'elan') anime('respire');
      if (h.i >= n) { h.tours++; if (h.clip === 'respire' ? h.tours >= 1 : h.clip === 'sautille' ? h.tours >= 4 : true) anime(h.clip === 'respire' ? (j.manie = !j.manie) ? 'regarde' : 'sautille' : 'respire'); else h.i %= n; }
    } else if (j.etat === 'suite' && j.t > .5 && CONTACT[h.clip]) anime(j.issue === 'but' ? j.buts >= BUTS ? 'cr7' : JOIES[(j.buts - 1) % 3] : 'decu');
    if (h.clip === 'cr7' && avant < 14 && h.i >= 14) { j.mot = { s: 'SIUUU !', t: 0, ok: true }; j.choc = .6; son.rebond(); }
    if (h.i >= n) h.i = n - 1;
  }
  function tire() { const v = j.vise; j.tireur = v; j.vise = null; j.etat = 'elan'; j.t = 0; j.geste = j.buts === BUTS - 1 || v.z > 1.7 ? 'retourne' : Math.abs(v.x) > 1.3 ? 'enroule' : 'puissance'; if (j.h.clip !== 'elan') anime('elan'); }
  function frappe() {
    const v = j.tireur, flou = .04 + .02 * j.buts + (v.t > 2.6 ? .22 : 0), cx = v.x + hasard(-flou, flou), cz = Math.max(.14, v.z + hasard(-flou, flou)), dx = cx - j.rob.x, p = portee();
    const cadre = Math.abs(cx) < L - .08 && cz < HB - .08, poteau = !cadre && ((Math.abs(Math.abs(cx) - L) < .13 && cz < HB + .1) || (Math.abs(cz - HB) < .13 && Math.abs(cx) < L + .1));
    j.arret = cadre && Math.abs(dx) < p; j.issue = poteau ? 'poteau' : !cadre ? 'cote' : j.arret ? 'arret' : 'but';
    j.balle = { x: j.balle.x, y: 0, z: j.balle.z, x0: j.balle.x, z0: j.balle.z, x1: cx, z1: cz, u: 0, duree: .62, courbe: hasard(-.35, .35), tour: 0 }; j.etat = 'vol'; j.t = 0; son.frappe(); navigator.vibrate?.(18);
    const cote = Math.sign(dx) || 1, r = j.rob; r.x0 = r.x; r.t = 0; r.cz = cz;
    if (Math.abs(dx) < .5) { r.vers = cz > 1.45 ? 'haut' : 'garde'; r.x1 = cx; } else { r.vers = cote > 0 ? 'droite' : 'gauche'; r.x1 = r.x + cote * Math.max(-.6, j.arret ? Math.abs(dx) - 2.1 : p - 2.5); r.roule = cote * borne((1.05 - cz) * .32, -.42, .3); }
  }
  function verdict() {
    const b = j.balle, i = j.issue; j.etat = 'suite'; j.t = 0;
    if (i === 'but') { j.buts++; j.rates = 0; j.filet = { a: .55, x: b.x1, z: b.z1, t: 0 }; j.choc = 1; j.joie = 1; son.but(); pluie(b); Object.assign(b, { vx: b.x1 * .12, vy: 1.4, vz: .4 }); }
    else { j.rates++; if (i === 'arret') { son.arret(); j.choc = .5; Object.assign(b, { vx: hasard(-2.4, 2.4), vy: -4.2, vz: 2.4 }); } else if (i === 'poteau') { son.poteau(); j.choc = .7; Object.assign(b, { vx: -Math.sign(b.x1) * 2, vy: -4.6, vz: 1.6 }); } else { son.rate(); Object.assign(b, { vx: b.x1 * .6, vy: 7, vz: 1.2 }); } }
    j.mot = { s: { but: j.buts >= BUTS ? 'GAGNÉ !' : 'BUT !', arret: 'ARRÊTÉ !', poteau: 'POTEAU !', cote: 'À CÔTÉ…' }[i], t: 0, ok: i === 'but' };
  }
  function pluie(b) { const [x, y] = P(b.x1, YB, b.z1); for (let i = 0; i < 90; i++) { const a = hasard(0, 6.28), v = hasard(300, 1500); j.confettis.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 500, r: hasard(0, 6), vr: hasard(-9, 9), l: hasard(14, 34), h: hasard(6, 13), t: hasard(1.3, 2.6), c: ['#12e0ea', '#ff2f8b', '#ffe11a', '#8cff6a', '#ffffff'][i % 5] }); } }

  // ——— doigt : on vise par déplacement relatif, la main ne cache jamais le but
  let doigt = null;
  cv.onpointerdown = e => { if (j.etat === 'suite' && j.t > 1.6 && j.buts < BUTS) { pose(); return; } if (j.etat !== 'pret' || doigt !== null) return; doigt = e.pointerId; cv.setPointerCapture(e.pointerId); j.vise = { x: 0, z: 1.1, x0: e.clientX, y0: e.clientY, t: 0, bouge: false }; son.lent(true); };
  cv.onpointermove = e => { if (e.pointerId !== doigt || !j.vise) return; const v = j.vise, m = S * F / (YB + 4.6), dx = e.clientX - v.x0, dy = e.clientY - v.y0; if (Math.hypot(dx, dy) > 8) v.bouge = true; v.x = borne(dx / m * 1.55, -L - .5, L + .5); v.z = borne(1.1 - dy / m * 1.55, .12, HB + .5); };
  const lache = e => { if (e.pointerId !== doigt) return; doigt = null; son.lent(false); if (!j.vise) return; if (e.type === 'pointercancel' || !j.vise.bouge) { j.vise = null; return; } tire(); };
  cv.onpointerup = lache; cv.onpointercancel = lache;

  const trajet = (b, u) => [b.x0 + (b.x1 - b.x0) * u + b.courbe * Math.sin(u * Math.PI), b.z0 + (b.z1 - b.z0) * u + Math.sin(u * Math.PI) * .32];
  // ——— un pas de temps
  function avance(dt) {
    const but = j.vise ? .24 : j.etat === 'elan' && j.h.clip === 'retourne' ? .62 : j.etat === 'vol' && j.issue === 'but' && j.buts === BUTS - 1 ? .5 : 1; j.lent += (but - j.lent) * Math.min(1, dt * 14); j.zoom += ((j.vise ? 1 : j.etat === 'vol' || j.etat === 'elan' ? .7 : 0) - j.zoom) * Math.min(1, dt * 5);
    if (j.vise) { j.vise.t += dt; if (j.vise.t > 3.4) { doigt = null; son.lent(false); j.vise.bouge ? tire() : j.vise = null; } }
    const d = dt * j.lent, r = j.rob; j.t += d; j.temps = (j.temps || 0) + dt; j.choc = Math.max(0, j.choc - dt * 2.4); j.filet.t += d; r.t += d; joueur(d);
    if (j.etat === 'pret' || j.etat === 'intro' || j.etat === 'elan') { const q = balance(); r.va += d * q.v; const x = Math.sin(r.va) * q.a; r.x += (x - r.x) * Math.min(1, d * 6); r.k = (j.temps * .9 * (j.vise ? .4 : 1)) % 1; }
    if (j.etat === 'vol') {
      const b = j.balle, reac = .15, u = borne((r.t - reac) / .47, 0, 1); b.u = Math.min(1, b.u + d / b.duree);
      if (u > 0) { r.clip = r.vers; r.k = r.vers === 'garde' ? 0 : Math.min(.999, u); const e = 1 - (1 - u) ** 1.7; r.x = r.x0 + (r.x1 - r.x0) * e; r.z = r.vers === 'garde' ? 0 : r.vers === 'haut' ? .16 * Math.sin(u * 2.2) : borne(r.cz - .75, -.02, .75) * Math.sin(Math.min(1, u) * 1.9); }
      const y1 = j.issue === 'arret' ? YR - .15 : YB; [b.x, b.z] = trajet(b, b.u); b.y = y1 * b.u; b.tour += d * 2.6; if (b.u >= 1) verdict();
    }
    if (j.etat === 'suite') {
      const b = j.balle, but_ = j.issue === 'but'; b.vz -= 9.8 * d; b.x += b.vx * d; b.y += b.vy * d; b.z += b.vz * d; b.tour += d * (but_ ? .8 : 1.8); if (but_ && b.y > YB + .75) { b.y = YB + .75; b.vy = 0; b.vx *= .8; } if (b.z < .11) { b.z = .11; b.vz = Math.abs(b.vz) * .5; b.vx *= .7; b.vy *= .7; if (b.vz > .5) son.rebond(); }
      if (r.vers !== 'garde') { r.z = Math.max(0, r.z - d * 2.6 * r.t); }
      if (j.t > .62) { r.clip = but_ ? 'triste' : 'content'; r.k = but_ ? Math.min(.999, (j.t - .62) / 1.1) : ((j.t - .62) * 1.3) % 1; r.z = 0; r.roule = 0; }
      if (j.t > (but_ ? j.buts >= BUTS ? 3.4 : 2.9 : 1.9)) { if (j.buts >= BUTS) surprise(); else pose(); }
    }
    if (j.mot) { j.mot.t += dt; if (j.mot.t > 1.7) j.mot = null; } j.joie = Math.max(0, j.joie - dt * .5);
    for (const f of j.confettis) { f.vy += 1500 * d; f.vx *= 1 - 1.6 * d; f.vy *= 1 - 1.2 * d; f.x += f.vx * d; f.y += f.vy * d; f.r += f.vr * d; f.t -= d; } j.confettis = j.confettis.filter(f => f.t > 0);
    for (const g of gouttes) { g.y += g.v * d; g.x -= g.v * .07 * d; if (g.y > H) { g.y = -120; g.x = hasard(0, W + 200); } } for (const e of ronds) { e.t += d / e.d; if (e.t > 1) { e.t = 0; e.x = hasard(-3, 3); e.y = hasard(-1.6, 8.4); } }
  }
  const gouttes = Array.from({ length: 110 }, () => { const k = Math.random(); return { x: hasard(0, W + 200), y: hasard(-100, H), v: 1500 + 2300 * k, l: 40 + 130 * k, a: .05 + .17 * k, e: 1 + 2.2 * k }; }), ronds = Array.from({ length: 34 }, () => ({ x: hasard(-3, 3), y: hasard(-1.6, 8.4), t: Math.random(), d: hasard(.35, .7) }));

  // ——— dessin
  function dessineRobot(refl) {
    const r = j.rob, I = ROBOT[r.clip], f = I[Math.min(I.length - 1, Math.floor(r.k * I.length))], [px, py] = P(r.x, YR, 0), e = F / (YR + 4.6) / PPM * 1.16, h = r.z * F / (YR + 4.6); c.save(); c.translate(px, py);
    if (refl) { c.scale(1, -1); c.globalAlpha = .20; } c.translate(0, -h - 205 * e); c.rotate(r.roule * (r.clip === 'gauche' || r.clip === 'droite' ? r.k : 0)); c.drawImage(robot, f[0], f[1], f[2], f[3], (f[4] - 380) * e, (f[5] - 380) * e, f[2] * e, f[3] * e); c.restore();
  }
  function dessinePerso() {
    const h = j.h, f = PERSO[h.clip][Math.min(PERSO[h.clip].length - 1, Math.floor(h.i))]; if (!f) return; const [p, x, y, w, H_, ox, oy, gx, gy, s] = f, e = 1 / ECH, [sx, sy, m] = P(gx, gy, 0), im = perso[p];
    c.save(); c.translate(sx, sy); c.scale(1, .2); lueur(0, 0, m * .5, '#02010a', (.9 - Math.min(.6, s)) * h.a); c.restore(); c.save(); c.globalAlpha = .13 * h.a; c.translate(0, sy * 2); c.scale(1, -1); c.drawImage(im, x, y, w, H_, ox * e, oy * e, w * e, H_ * e); c.restore();
    c.globalAlpha = h.a; c.drawImage(im, x, y, w, H_, ox * e, oy * e, w * e, H_ * e);
    if (IPS[h.clip] < 6) { const L = PERSO[h.clip], [p2, x2, y2, w2, h2, ox2, oy2] = L[(Math.floor(h.i) + 1) % L.length]; c.globalAlpha = h.a * (h.i % 1); c.drawImage(perso[p2], x2, y2, w2, h2, ox2 * e, oy2 * e, w2 * e, h2 * e); } c.globalAlpha = 1;   // gestes lents : fondu entre deux images
  }
  function dessineBalle() {
    const b = j.balle; if (!b || b.y < -4) return; const [x, y, m] = P(b.x, b.y, b.z), [sx, sy] = P(b.x, b.y, 0), R = .135 * m, haut = borne(1 - b.z / 2.4, .15, 1); c.save(); c.globalAlpha = .55 * haut; c.fillStyle = '#04020c'; c.beginPath(); c.ellipse(sx, sy, R * 1.15, R * .32, 0, 0, 7); c.fill(); c.restore();
    if (j.etat === 'vol') for (let k = 1; k < 7; k++) { const u = Math.max(0, b.u - k * .035), [qx, qz] = trajet(b, u), [tx, ty, tm] = P(qx, b.y / Math.max(.01, b.u) * u, qz); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .15 * (1 - k / 7); c.fillStyle = k % 2 ? '#12e0ea' : '#ff2f8b'; c.beginPath(); c.arc(tx, ty, .13 * tm * (1 - k * .06), 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    const f = BALLON[Math.floor((((-b.tour * 1.0) % 1 + 1) % 1) * BALLON.length) % BALLON.length], q = R / (300 / 2.08); c.drawImage(ballon, f[0], f[1], f[2], f[3], x + (f[4] - 150) * q, y + (f[5] - 150) * q, f[2] * q, f[3] * q);
  }
  function filet() {                                                                  // les mailles : fond et côtés, avec l'onde du ballon
    const g = j.filet, on = g.a * Math.exp(-g.t * 2.1), pt = (u, v) => { const x = -L + 2 * L * u, k = Math.min(1, v * 3.4), q = Math.max(0, v - .294) / .706, z = HB - .08 * k - (HB - .13) * q; let y = YB + .75 * k + .75 * q, d2 = (x - g.x) ** 2 + (z - g.z) ** 2, w = on * Math.exp(-d2 / .35) + on * .22 * Math.sin(Math.sqrt(d2) * 7 - g.t * 16) * Math.exp(-d2 / 2.2); const m = Math.sin(v * Math.PI); return P(x + .02 * Math.sin(j.temps * 1.3 + u * 9) * m, y + w * 1.2, z - .05 * m * (1 + Math.sin(u * 17)) + w * .25); };
    c.lineWidth = 2.1; c.strokeStyle = 'rgba(196,226,255,.40)'; c.beginPath(); for (let i = 0; i <= 34; i++) for (let k = 0; k <= 14; k++) { const [x, y] = pt(i / 34, k / 14); k ? c.lineTo(x, y) : c.moveTo(x, y); } for (let k = 1; k <= 19; k++) for (let i = 0; i <= 34; i++) { const [x, y] = pt(i / 34, k / 19); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    for (const s of [-1, 1]) { for (let k = 0; k <= 15; k++) { let a = P(s * L, YB, HB * (1 - k / 15)), b = P(s * (L + .03), YB + .75 + .75 * k / 15, (HB - .08) * (1 - k / 15) + .04); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } for (let k = 1; k < 8; k++) { const q = k / 8, a = P(s * L, YB + .75 * q, HB - .08 * q), b = P(s * L, YB + 1.5 * q, .04); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } } c.stroke();
  }
  function neon(s, x, y, t, col = '#ffe11a', cote = '#ff2f8b') {                      // titre à la manière d'un néon qui grésille
    c.save(); c.translate(x, y); c.transform(1, -.05, -.10, 1, 0, 0); c.font = `italic 900 ${t}px "Avenir Next Condensed",Impact,"Arial Narrow",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const l = Math.min(1, 1080 / c.measureText(s).width); c.scale(l, l); c.lineJoin = 'round'; c.lineWidth = t * .16; c.strokeStyle = '#0a0616'; c.strokeText(s, 0, 0); const g = Math.random() < .12 ? 14 : 0; c.fillStyle = cote; c.fillText(s, -t * .045 - g, t * .02); c.fillStyle = '#12e0ea'; c.fillText(s, t * .045 + g, t * .05); c.fillStyle = col; c.fillText(s, 0, 0); c.restore();
  }
  function hexa(x, y, r) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; c[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); }
  function lueur(x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'transparent'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function dessine() {
    const T = j.temps || 0, k = S * dpr, z = 1 + .13 * lisse(j.zoom), fx = W / 2 + j.rob.x * 26, fy = 1330, qx = j.choc * j.choc * 26 * Math.sin(T * 71), qy = j.choc * j.choc * 20 * Math.sin(T * 93); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0a0616'; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(k * z, 0, 0, k * z, ox * dpr + (fx - fx * z + qx) * k, (fy - fy * z + qy) * k); c.drawImage(rue, 0, 0, W, H);
    c.globalCompositeOperation = 'lighter'; lueur(750, 1010, 620, '#37ffb0', .05 + .04 * Math.sin(T * 1.7) + j.joie * .22); lueur(1285, 550, 330, '#ff2f8b', .10 + (Math.sin(T * 23) > .93 ? 0 : .06)); lueur(220, 370, 360, '#ff9a2f', .08 + .03 * Math.sin(T * 2.3)); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.strokeStyle = '#bfe4ff'; for (const e of ronds) { const [x, y, m] = P(e.x, e.y, 0); c.globalAlpha = .34 * (1 - e.t); c.lineWidth = Math.max(1, m * .004); c.beginPath(); c.ellipse(x, y, m * .09 * e.t, m * .09 * e.t * .30, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    const b = j.balle, derriere = b && b.y > YR + .1; dessineRobot(true); filet(); if (derriere) dessineBalle(); const [rx, ry, rm] = P(j.rob.x, YR, 0); c.save(); c.translate(rx, ry + 2); c.scale(1, .17); lueur(0, 0, rm * .78, '#02010a', .95 - j.rob.z * .6); c.restore(); dessineRobot(false); const devant = b && b.y < -.6; if (!derriere && !devant) dessineBalle(); if (j.etat !== 'intro') dessinePerso(); if (devant) dessineBalle();
    if (j.vise) viseur(T);
    c.lineCap = 'round'; c.strokeStyle = '#d6ecff'; for (const g of gouttes) { c.globalAlpha = g.a; c.lineWidth = g.e; c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(g.x + g.l * .07, g.y - g.l * (.35 + .65 * j.lent)); c.stroke(); } c.globalAlpha = 1;
    for (const f of j.confettis) { c.save(); c.translate(f.x, f.y); c.rotate(f.r); c.scale(1, Math.cos(f.r * 2.3)); c.globalAlpha = Math.min(1, f.t * 2); c.fillStyle = f.c; c.fillRect(-f.l / 2, -f.h / 2, f.l, f.h); c.restore(); }
    // plan fixe : ambiance du ralenti, compteur, mots
    c.setTransform(k, 0, 0, k, ox * dpr, 0); if (j.zoom > .02) { const g = c.createRadialGradient(W / 2, 1330, 420, W / 2, 1330, 1350); g.addColorStop(0, 'transparent'); g.addColorStop(1, '#0b0230'); c.globalAlpha = .8 * j.zoom; c.fillStyle = g; c.fillRect(-W, 0, W * 3, H); c.globalAlpha = 1; }
    const haut = Math.max(150, (sur + 34) / S); for (let i = 0; i < BUTS; i++) { const x = W / 2 + (i - 2) * 118, ok = i < j.buts, n = ok && i === j.buts - 1 ? j.joie : 0; if (ok) { c.globalCompositeOperation = 'lighter'; lueur(x, haut, 110 + 90 * n, '#ffd21a', .38 + .4 * n); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } hexa(x, haut, 44 + 16 * n); c.fillStyle = ok ? '#ffe11a' : '#0a0616b8'; c.fill(); c.lineWidth = 7; c.strokeStyle = ok ? '#fff6c0' : '#12e0ea'; c.stroke(); }
    if (j.etat === 'pret' && !j.vise && j.t > .5 && j.tir < 3) { c.globalAlpha = .75 + .25 * Math.sin(T * 4); neon('GLISSE POUR VISER', W / 2, 2210, 78, '#ffffff'); c.globalAlpha = 1; }
    if (j.mot) { const t = j.mot.t, e = t < .16 ? 2.1 - 1.1 * lisse(t / .16) : 1 + .04 * t; c.globalAlpha = Math.min(1, t * 9, (1.7 - t) * 4); neon(j.mot.s, W / 2, 880, 270 * e, j.mot.ok ? '#ffe11a' : '#ffffff', j.mot.ok ? '#ff2f8b' : '#7a3cff'); c.globalAlpha = 1; }
  }
  function viseur(T) {
    const v = j.vise, o = (.03 + .012 * j.buts) * (v.t > 2.6 ? 3 : 1), x3 = v.x + Math.sin(T * 5.1) * o, z3 = v.z + Math.cos(T * 4.3) * o, [x, y] = P(x3, YB, z3), reste = 1 - v.t / 3.4, dedans = Math.abs(v.x) < L - .08 && v.z < HB - .08, col = dedans ? '#12e0ea' : '#ff4a4a', [bx, by] = P(0, 0, .11);
    c.save(); c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 22; c.lineCap = 'round'; c.globalAlpha = .7; c.lineWidth = 7; c.setLineDash([4, 26]); c.lineDashOffset = -T * 120; c.beginPath(); for (let i = 2; i <= 24; i++) { const u = i / 24, q = P(x3 * u, YB * u, .11 + (z3 - .11) * u + Math.sin(u * Math.PI) * .32); i > 2 ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    c.translate(x, y); c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.stroke(); c.lineWidth = 9; c.strokeStyle = '#ffe11a'; c.beginPath(); c.arc(0, 0, 58, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.max(0, reste)); c.stroke(); c.strokeStyle = col; c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(72, 0); c.lineTo(96, 0); c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.restore();
  }
  const essai = document.createElement('i'); essai.style.cssText = 'position:absolute;height:env(safe-area-inset-top)'; racine.append(essai); const sur = essai.offsetHeight; essai.remove();

  // ——— la fin : le paquet, puis la surprise
  async function surprise() {
    j.etat = 'cadeau'; let a, b; try { [a, b] = await Promise.all([image('carte.webp'), image('lueur.webp')]); } catch { quitter(true); return; } if (!vivant) return; b.className = 'vue scene cache'; a.className = 'vue scene cache paquet'; $('.quitter').before(b, a); a.alt = 'Un paquet cadeau'; b.alt = 'Ta surprise';
    const e = document.createElement('div'); e.className = 'eclat'; const v = document.createElement('div'); v.className = 'voile fin cache'; v.innerHTML = '<h1>Augustin</h1><p>Touche ton cadeau.</p>'; const o = document.createElement('button'); o.className = 'ouvrir'; o.setAttribute('aria-label', 'Ouvrir le cadeau'); $('.quitter').before(v, o, e); requestAnimationFrame(() => requestAnimationFrame(() => { a.classList.remove('cache'); v.classList.remove('cache'); }));
    o.onclick = () => { o.remove(); j.etat = 'offert'; son.ouvre(); navigator.vibrate?.([20, 40, 60]); e.animate([{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: 0 }], { duration: 1700, easing: 'ease-out' }); setTimeout(() => { if (!vivant) return; a.remove(); b.style.transition = 'none'; b.classList.remove('cache'); v.innerHTML = `<h1>${lire('Sm95ZXV4IE5vw6tsICE=')}</h1><p>${lire('TWEgUFM0IGVzdCDDoCB0b2ksIGF2ZWMgQ3liZXJwdW5rIDIwNzcu')}</p><button class="go">Retour au sapin</button>`; v.querySelector('.go').onclick = () => quitter(true); }, 600); };
  }

  let avant = 0;
  function boucle(t) { if (!vivant) return; raf = requestAnimationFrame(boucle); const dt = avant ? Math.min(.05, (t - avant) / 1000) : 0; avant = t; if (j.etat === 'offert' || (j.etat === 'cadeau' && $('.paquet:not(.cache)') && !j.confettis.length)) return; avance(dt); dessine(); }
  raf = requestAnimationFrame(boucle);
  if (/^(localhost|127\.)/.test(location.hostname)) window.__jeu = { j, P, avance, dessine, S: () => S, ox: () => ox, L, HB };
}
