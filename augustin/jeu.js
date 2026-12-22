// Mission d'Augustin : se promener dans la rue des néons et marquer cinq buts au gardien. Tout est en 3D temps réel (monde.js, perso.js) ; ici, les règles, les doigts et la caméra.
import * as THREE from '../lib/three.module.js';
import { chargePerso } from './perso.js?v=2';
import { chargeMonde, Image, L, HB, YB } from './monde.js?v=2';
import { Son } from './son.js';

const BUTS = 5, YR = 8.55, A = [-.5, -.92], rad = Math.PI / 180;                                         // plan du robot, place d'Augustin derrière le ballon
const DUREE = { respire: 2.9, sautille: .77, regarde: 2.6, puissance: .65, enroule: .65, retourne: 1.12, decu: 1.25, cr7: 1.62, mbappe: 1.5, haaland: 1.36 }, CONTACT = { puissance: .27, enroule: .27, retourne: .52 }, JOIES = ['cr7', 'mbappe', 'haaland'];
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), hasard = (a, b) => a + Math.random() * (b - a), vers = (v, but, k, dt) => v + (but - v) * (1 - Math.exp(-k * dt)), tourne = (a, b, m) => a + borne(((b - a + 180) % 360 + 360) % 360 - 180, -m, m);
const lisse = t => { t = borne(t, 0, 1); return t * t * (3 - 2 * t); };
const lire = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
const image = n => new Promise((ok, non) => { const i = document.createElement('img'); i.onload = () => ok(i); i.onerror = () => non(new Error(n)); i.src = new URL(n, import.meta.url); });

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
.neon .manche{position:absolute;left:0;bottom:0;width:128px;height:128px;margin:0 0 calc(env(safe-area-inset-bottom) + 26px) 24px;border-radius:50%;border:2px solid #12e0ea88;background:radial-gradient(#12e0ea22,#0a061666);transition:opacity .3s;pointer-events:none}
.neon .manche i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff6a8,#ffe11a 45%,#d99a00);box-shadow:0 0 18px #ffe11a77}
.neon .tirer{position:absolute;right:22px;bottom:calc(env(safe-area-inset-bottom) + 42px);width:104px;height:96px;font-size:24px;font-weight:900;font-style:italic;color:#12081f;background:#ffe11a;clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%);transition:opacity .3s,transform .1s}.neon .tirer:active{transform:scale(.93);background:#12e0ea}.neon .tirer:focus-visible{background:#12e0ea}
.neon .score{position:absolute;top:calc(env(safe-area-inset-top) + 14px);left:0;right:0;display:flex;justify-content:center;gap:9px;pointer-events:none;transition:opacity .3s}.neon .score i{width:28px;height:31px;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:#12e0ea;display:grid;place-items:center;transition:transform .5s cubic-bezier(.2,2.4,.4,1)}.neon .score i::after{content:"";width:22px;height:25px;clip-path:inherit;background:#0a0616}.neon .score .ok{background:#fff6c0;transform:scale(1.18)}.neon .score .ok::after{background:#ffe11a}
.neon .mot{position:absolute;left:0;right:0;top:27%;text-align:center;font-size:clamp(64px,23vw,120px);font-weight:900;font-style:italic;line-height:1;color:#ffe11a;-webkit-text-stroke:0;text-shadow:-4px 1px #ff2f8b,4px 3px #12e0ea,0 0 34px #ff2f8b99;pointer-events:none;opacity:0}.neon .mot.non{color:#fff;text-shadow:-4px 1px #7a3cff,4px 3px #12e0ea}
.neon .aide{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 172px);margin:0;padding:0 30px;max-width:none;text-align:center;font-size:20px;font-weight:800;font-style:italic;pointer-events:none;transition:opacity .4s}
@keyframes hop{0%,72%,100%{transform:scale(1.04)}76%{transform:scale(1.04) rotate(-1.1deg)}80%{transform:scale(1.05) rotate(1.1deg)}84%{transform:scale(1.045) rotate(-.7deg)}88%{transform:scale(1.04) rotate(.4deg)}}
.neon .paquet{animation:hop 2.4s infinite;transform-origin:50% 70%}
@media (prefers-reduced-motion:reduce){.neon .paquet{animation:none}}`;

export async function jouer(fin) {
  const racine = document.createElement('div'); racine.className = 'neon';
  racine.innerHTML = `<style>${STYLE}</style><canvas aria-label="La rue des néons"></canvas><img class="vue heros" alt="" src="${new URL('heros.webp', import.meta.url)}"><div class="score cache">${'<i></i>'.repeat(BUTS)}</div><div class="mot" role="status"></div><p class="aide cache"></p><div class="manche cache"><i></i></div><button class="tirer cache">TIRER</button><div class="voile debut"><h1>5 buts</h1><p>Promène-toi dans la rue, puis marque cinq buts au gardien.</p><button class="go" disabled>Chargement…</button></div><button class="quitter" aria-label="Quitter">✕</button>`;
  document.body.append(racine);
  const $ = q => racine.querySelector(q), cv = $('canvas'), go = $('.go'), montre = (q, oui) => $(q).classList.toggle('cache', !oui);
  let vivant = true, raf = 0, avant = 0, vue, monde, perso; const son = new Son();
  const j = { etat: 'charge', t: 0, temps: 0, buts: 0, rates: 0, lent: 1, zoom: 0, choc: 0, balle: { x: 0, y: 0, z: .13 }, vise: null, rob: { x: 0, z: 0, clip: 'garde', k: 0, t: 0, va: 0, roule: 0 }, h: { x: -.5, y: -2.4, cap: 180, v: 0, u: 0, clip: 'respire', i: 0, tours: 0 }, cam: { a: 0, p: .22, zone: 'intro' } };
  const pause = () => { avant = 0; document.hidden ? son.dort() : son.reveille(); }; document.addEventListener('visibilitychange', pause);
  const cam = new THREE.PerspectiveCamera(48.9, 1, .08, 160), cible = new THREE.Vector3(0, 0, 1.2); cam.up.set(0, 0, 1); cam.position.set(1.2, -5, 1.5);
  let vw = 0, vh = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  function taille() { vw = innerWidth; vh = innerHeight; cam.aspect = vw / vh; vue?.taille(vw, vh, dpr); } addEventListener('resize', taille);
  const quitter = gagne => { if (!vivant) return; vivant = false; cancelAnimationFrame(raf); removeEventListener('resize', taille); document.removeEventListener('visibilitychange', pause); son.ferme(); vue?.r.dispose(); vue?.r.forceContextLoss(); racine.remove(); fin(gagne); };
  $('.quitter').onclick = () => quitter(j.etat === 'offert');
  let lus = 0; const pas = () => { go.textContent = `Chargement ${Math.round(++lus / 9 * 100)} %`; };
  try { [monde, perso] = await Promise.all([chargeMonde(import.meta.url, pas), chargePerso(import.meta.url, pas)]); if (!vivant) return; vue = new Image(cv); taille(); monde.scene.add(perso.objet); }
  catch (e) { console.error(e); if (vivant) { go.textContent = 'Réessayer'; go.disabled = false; go.onclick = () => { quitter(false); jouer(fin); }; } return; }
  j.etat = 'intro'; go.disabled = false; go.textContent = 'Jouer'; setTimeout(() => montre('.heros', false), 350);
  go.onclick = () => { son.demarre(); montre('.debut', false); montre('.score', true); libre(); aide('Glisse à gauche pour marcher, à droite pour regarder.'); };
  function aide(s) { if (s) $('.aide').textContent = s; montre('.aide', !!s); j.aide = s ? 5 : 0; }
  function mot(s, ok) { const m = $('.mot'); m.textContent = s; m.classList.toggle('non', !ok); m.style.fontSize = s.length > 7 ? '17vw' : ''; m.animate([{ opacity: 0, transform: 'rotate(-4deg) scale(2.2)' }, { opacity: 1, transform: 'rotate(-4deg) scale(1)', offset: .1 }, { opacity: 1, transform: 'rotate(-4deg) scale(1.05)', offset: .82 }, { opacity: 0, transform: 'rotate(-4deg) scale(1.1)' }], { duration: 1700, easing: 'cubic-bezier(.2,.9,.3,1)' }); }

  // ——— règles
  const portee = () => [1.45, 1.7, 1.92, 2.1, 2.22][Math.min(j.buts, 4)] * (1 - Math.min(.45, .15 * Math.max(0, j.rates - 1))), balance = () => ({ a: .5 + .13 * j.buts, v: 1.25 + .28 * j.buts });
  function anime(clip, duree) { if (j.h.clip !== clip || clip !== 'cours') perso.change(duree); j.h.clip = clip; j.h.i = 0; }
  function libre() { j.etat = 'libre'; j.t = 0; j.vise = null; j.balle = { x: 0, y: 0, z: .13 }; j.rob.roule = 0; if (!['respire', 'cours'].includes(j.h.clip)) anime('respire', .45); j.h.v = 0; j.cam.a = 0; montre('.manche', true); montre('.tirer', true); }
  function place() { if (j.etat !== 'libre') return; j.etat = 'place'; j.t = 0; doigts.clear(); manche = null; dessineManche(); montre('.manche', false); montre('.tirer', false); aide(''); anime('cours'); }
  $('.tirer').onclick = place;
  function tire() { j.tireur = j.vise; j.vise = null; j.etat = 'elan'; j.t = 0; const v = j.tireur; j.geste = j.buts === BUTS - 1 || v.z > 1.7 ? 'retourne' : Math.abs(v.x) > 1.3 ? 'enroule' : 'puissance'; aide(''); if (j.h.clip !== 'cours') anime('cours', .15); }
  function frappe() {
    const v = j.tireur, flou = .04 + .02 * j.buts + (v.t > 2.6 ? .22 : 0), cx = v.x + hasard(-flou, flou), cz = Math.max(.14, v.z + hasard(-flou, flou)), dx = cx - j.rob.x, p = portee();
    const cadre = Math.abs(cx) < L - .08 && cz < HB - .08, poteau = !cadre && ((Math.abs(Math.abs(cx) - L) < .13 && cz < HB + .1) || (Math.abs(cz - HB) < .13 && Math.abs(cx) < L + .1));
    j.arret = cadre && Math.abs(dx) < p; j.issue = poteau ? 'poteau' : !cadre ? 'cote' : j.arret ? 'arret' : 'but';
    j.balle = { x: j.balle.x, y: 0, z: j.balle.z, x0: j.balle.x, z0: j.balle.z, x1: cx, z1: cz, u: 0, duree: .62, courbe: hasard(-.35, .35) }; j.etat = 'vol'; j.t = 0; son.frappe(); navigator.vibrate?.(18);
    const cote = Math.sign(dx) || 1, r = j.rob; r.x0 = r.x; r.t = 0; r.cz = cz;
    if (Math.abs(dx) < .5) { r.vers = cz > 1.45 ? 'haut' : 'garde'; r.x1 = cx; } else { r.vers = cote > 0 ? 'droite' : 'gauche'; r.x1 = r.x + cote * Math.max(-.6, j.arret ? Math.abs(dx) - 2.1 : p - 2.5); r.roule = cote * borne((1.05 - cz) * .32, -.42, .3); }
  }
  function verdict() {
    const b = j.balle, i = j.issue; j.etat = 'suite'; j.t = 0; j.fete = null;
    if (i === 'but') { j.buts++; j.rates = 0; monde.filet(b.x1, b.z1); j.choc = 1; monde.uJoie.value = 1; son.but(); monde.pluieDor(b.x1, YB, b.z1); $('.score').children[j.buts - 1].classList.add('ok'); Object.assign(b, { vx: b.x1 * .12, vy: 1.4, vz: .4 }); }
    else { j.rates++; if (i === 'arret') { son.arret(); j.choc = .5; Object.assign(b, { vx: hasard(-2.4, 2.4), vy: -4.2, vz: 2.4 }); } else if (i === 'poteau') { son.poteau(); j.choc = .7; Object.assign(b, { vx: -Math.sign(b.x1) * 2, vy: -4.6, vz: 1.6 }); } else { son.rate(); Object.assign(b, { vx: b.x1 * .6, vy: 7, vz: 1.2 }); } }
    mot({ but: j.buts >= BUTS ? 'GAGNÉ !' : 'BUT !', arret: 'ARRÊTÉ !', poteau: 'POTEAU !', cote: 'À CÔTÉ…' }[i], i === 'but');
  }

  // ——— doigts : à gauche on marche, à droite on tourne la caméra ; devant le but, on glisse pour viser
  const doigts = new Map(); let manche = null, doigt = null;
  function dessineManche() { const m = $('.manche'), b = m.firstChild; if (!manche) { m.style.transform = b.style.transform = ''; return; } const r = m.offsetWidth / 2; m.style.transform = `translate(${manche.x0 - manche.cx}px,${manche.y0 - manche.cy}px)`; b.style.transform = `translate(${manche.x * r * .75}px,${-manche.y * r * .75}px)`; }
  cv.onpointerdown = e => {
    if (j.etat === 'suite' && j.t > 2 && j.buts < BUTS) { libre(); return; } cv.setPointerCapture(e.pointerId);
    if (j.etat === 'pret' && doigt === null) { doigt = e.pointerId; j.vise = { x: 0, z: 1.1, x0: e.clientX, y0: e.clientY, t: 0, bouge: false }; son.lent(true); return; }
    if (j.etat !== 'libre') return;
    if (!manche && e.clientX < vw * .5 && e.clientY > vh * .42) { const m = $('.manche'), r = m.offsetWidth / 2; manche = { id: e.pointerId, cx: m.offsetLeft + r, cy: m.offsetTop + r, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }; dessineManche(); } else doigts.set(e.pointerId, [e.clientX, e.clientY]);
  };
  cv.onpointermove = e => {
    if (e.pointerId === doigt && j.vise) { const v = j.vise, m = vh / 2 / .455 / (YB + 4.6), dx = e.clientX - v.x0, dy = e.clientY - v.y0; if (Math.hypot(dx, dy) > 8) v.bouge = true; v.x = borne(dx / m * 1.55, -L - .5, L + .5); v.z = borne(1.1 - dy / m * 1.55, .12, HB + .5); return; }
    if (manche?.id === e.pointerId) { let x = (e.clientX - manche.x0) / 52, y = (manche.y0 - e.clientY) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } manche.x = x; manche.y = y; dessineManche(); return; }
    const d = doigts.get(e.pointerId); if (d) { j.cam.a += (e.clientX - d[0]) * .0062; j.cam.p = borne(j.cam.p + (e.clientY - d[1]) * .004, -.12, .75); d[0] = e.clientX; d[1] = e.clientY; }
  };
  const lache = e => { doigts.delete(e.pointerId); if (manche?.id === e.pointerId) { manche = null; dessineManche(); } if (e.pointerId !== doigt) return; doigt = null; son.lent(false); if (!j.vise) return; if (e.type === 'pointercancel' || !j.vise.bouge) { j.vise = null; return; } tire(); };
  cv.onpointerup = lache; cv.onpointercancel = lache;

  const trajet = (b, u) => [b.x0 + (b.x1 - b.x0) * u + b.courbe * Math.sin(u * Math.PI), b.z0 + (b.z1 - b.z0) * u + Math.sin(u * Math.PI) * .32];
  // ——— Augustin : la foulée suit la vitesse réelle, tout s'enchaîne en fondu
  function court(d, x, y, v) {                                                                            // avance d'un pas vers la direction (x, y) à la vitesse v
    const h = j.h; h.v = vers(h.v, v, 7, d); if (v > .05) h.cap = tourne(h.cap, Math.atan2(x, -y) / rad, 620 * d); const a = lisse((h.v - 1) / 3); h.u = (h.u + d * h.v / (1.25 + 1.35 * a)) % 1; return a;
  }
  function joueur(d) {
    const h = j.h, A_ = perso.but; let p;
    if (j.etat === 'libre' || j.etat === 'place') {
      let x = 0, y = 0, v = 0;
      if (j.etat === 'place') { x = A[0] - h.x; y = A[1] - h.y; const l = Math.hypot(x, y); if (l < .07 || j.t > 6) { h.x = A[0]; h.y = A[1]; h.cap = 180; h.v = 0; j.etat = 'pret'; j.t = 0; anime('respire', .3); aide(j.buts + j.rates < 3 ? 'Pose ton doigt : le temps ralentit. Glisse pour viser, lâche pour tirer.' : ''); } else { v = Math.min(4, 1.2 + l * 2.2); x /= l; y /= l; } }
      else if (manche) { const s = Math.sin(j.cam.a), c = Math.cos(j.cam.a), l = Math.hypot(manche.x, manche.y); if (l > .12) { x = (s * manche.y + c * manche.x) / l; y = (c * manche.y - s * manche.x) / l; v = 4.3 * l; j.cam.a += manche.x * .9 * d; } }
      if (j.etat !== 'pret') {
        const a = court(d, x, y, v), sens = v > .05 ? [x, y] : [Math.sin(h.cap * rad), -Math.cos(h.cap * rad)]; h.x += sens[0] * h.v * d; h.y += sens[1] * h.v * d; if (j.etat === 'place' && Math.hypot(A[0] - h.x, A[1] - h.y) > .01 && (A[0] - h.x) * x + (A[1] - h.y) * y < 0) { h.x = A[0]; h.y = A[1]; }
        if (j.etat === 'libre') { h.x = borne(h.x, -3.35, 3.35); h.y = borne(h.y, -14.1, 11.1); for (const s of [1, -1]) { const y0 = s > 0 ? 7.75 : -13.75, y1 = y0 + 3; if (Math.abs(h.x) < 2.95 && h.y > y0 && h.y < y1) { const q = [2.95 - Math.abs(h.x), h.y - y0, y1 - h.y], m = Math.min(...q); if (m === q[0]) h.x = 2.95 * Math.sign(h.x); else h.y = m === q[1] ? y0 : y1; } } const l = Math.hypot(h.x, h.y); if (l < .42) { h.x *= .42 / l; h.y *= .42 / l; } }
        if (h.v > .25) { if (h.clip !== 'cours') anime('cours', .18); } else if (h.clip === 'cours') anime('respire', .28);
        if (h.clip === 'cours') p = perso.foulee(h.u, a * .95 + .05 * Math.min(1, h.v), h.x, h.y, h.cap);
      }
    } else if (j.vise) { if (h.clip !== 'cours') anime('cours', .12); h.u = (h.u + d * 1.5) % 1; p = perso.foulee(h.u, .45, A[0], A[1], 168); }
    else if (j.etat === 'elan' && h.clip === 'cours') { const u = Math.min(1, j.t / .34); h.u = (h.u + d * 1.9) % 1; h.x = A[0] + .26 * u; h.y = A[1] + .38 * u; p = perso.foulee(h.u, .6, h.x, h.y, 166); if (u >= 1) anime(j.geste, .13); }
    else if (j.etat === 'pret' && h.clip === 'cours') { h.x = A[0]; h.y = A[1]; h.cap = 180; anime('respire', .25); }
    if (!p) {
      const avant_ = h.i; h.i += d / DUREE[h.clip]; const attente = h.clip === 'respire' || h.clip === 'sautille' || h.clip === 'regarde';
      if (j.etat === 'elan' && CONTACT[h.clip]) { const u = Math.min(1, h.i / CONTACT[h.clip]); if (h.clip === 'retourne') Object.assign(j.balle, { x: -.1 * u, z: .13 + 1.6 * Math.sin(u * Math.PI / 2) }); if (u >= 1) frappe(); }
      if (h.clip === 'cr7' && avant_ < .667 && h.i >= .667) { mot('SIUUU !', true); j.choc = .6; son.rebond(); }
      if (attente && h.i >= 1) { h.i = 0; h.tours++; if (h.clip !== 'sautille' || h.tours > 4) { const n = h.clip === 'respire' ? (j.manie = !j.manie) ? 'regarde' : 'sautille' : 'respire'; anime(n, .3); h.tours = 0; } }
      if (j.etat === 'suite' && !j.fete && j.t > .55) { j.fete = j.issue === 'but' ? j.buts >= BUTS ? 'cr7' : JOIES[(j.buts - 1) % 3] : 'decu'; anime(j.fete, .28); }
      p = perso.geste(h.clip, Math.min(1, h.i)); if (attente) { const r = (h.cap - 180) * rad, x = p.ou[0] - A[0], y = p.ou[1] - A[1]; p.corps[1] += h.cap - 180; p.ou = [h.x + x * Math.cos(r) - y * Math.sin(r), h.y + x * Math.sin(r) + y * Math.cos(r)]; } else { h.x = p.ou[0]; h.y = p.ou[1]; h.cap = p.corps[1]; }
    }
    perso.joue(p, d);
    // le visage suit l'action
    const o = (b, s, c, y) => { A_.bouche = b; A_.sourire = s; A_.sourcils = c; A_.yeux = y; }, f = j.fete && h.clip === j.fete ? h.i : -1;
    if (j.vise || j.etat === 'elan') o(h.clip === 'cours' ? 0 : .28, -.15, -1, .22); else if (j.etat === 'vol') o(.22, .1, .5, 0);
    else if (j.etat === 'suite' && j.issue === 'but') h.clip === 'cr7' ? o(f < .4 ? .5 : f < 1.35 ? 1 : .30, .7, f < 1.35 ? .9 : .5, f > .62 && f < .85 ? .75 : .08) : h.clip === 'mbappe' ? o(f < .4 ? .6 : 0, 1, f < .5 ? .8 : .25, f > .75 ? .22 : 0) : h.clip === 'haaland' ? o(f < .35 ? .7 : 0, .85, .4, f > .5 && f < 1.5 ? 1 : 0) : o(1, .8, 1, 0);
    else if (j.etat === 'suite') o(f > .3 && f < .8 ? .35 : 0, -1, f > .4 ? .7 : -.8, f > .3 && f < .75 ? .9 : .15); else if (h.clip === 'cours') o(h.v > 3 ? .16 : 0, .25, -.2, 0); else if (h.clip === 'sautille') o(0, .75, .3, 0); else o(0, j.etat === 'intro' ? .75 : .35, 0, 0);
    perso.visage(d);
  }
  // ——— caméra
  const oeil = new THREE.Vector3(), regard = new THREE.Vector3();
  function camera(dt) {
    const h = j.h; let k = 5, f = 48.9; const fete = j.etat === 'suite' && j.fete && j.issue === 'but';
    if (j.etat === 'intro') { const a = .45 * Math.sin(j.temps * .35) + .25; oeil.set(h.x + 2.5 * Math.sin(a), h.y + 2.5 * Math.cos(a), 1.5); regard.set(h.x, h.y, 1.12); k = 9; }
    else if (j.etat === 'libre') { const s = Math.sin(j.cam.a), c = Math.cos(j.cam.a), r = 3.5 * Math.cos(j.cam.p); oeil.set(borne(h.x - s * r + c * .25, -3.9, 3.9), borne(h.y - c * r - s * .25, -14.6, 11.6), 1.2 + 3.5 * Math.sin(j.cam.p)); regard.set(h.x + s * .8, h.y + c * .8, 1.22); k = 8; f = 52; }
    else if (fete) { const t = perso.tetePos, u = lisse((j.t - 1.7) / 1.5), l = 3.7 - 2.25 * u; oeil.set(t.x + .55 * Math.sin(j.t * .8), t.y - l, 1.15 + (t.z - 1.15 + .16) * u); regard.set(t.x, t.y, t.z - .50 * (1 - u) + .03 * u); k = 5.5; f = 46 - 10 * u; }
    else if (j.etat === 'suite' && j.fete) { const t = perso.tetePos; oeil.set(t.x + .5, t.y + 2.5, 1.35); regard.set(t.x, t.y, t.z - .22); k = 3.4; f = 44; }
    else { oeil.set(.42, -4.6, 1.72); regard.set(j.rob.x * .12, YB, 1.40); f = 48.9 - 5.5 * lisse(j.zoom); k = 5; }
    if (dt === 0) { cam.position.copy(oeil); cible.copy(regard); cam.fov = f; } const q = 1 - Math.exp(-k * dt); cam.position.lerp(oeil, q); cible.lerp(regard, q); cam.fov += (f - cam.fov) * q; cam.lookAt(cible); const c = j.choc * j.choc; cam.rotateX(c * .012 * Math.sin(j.temps * 71)); cam.rotateY(c * .014 * Math.sin(j.temps * 93)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  // ——— un pas de temps
  function avance(dt) {
    const but = j.vise ? .24 : j.etat === 'elan' && j.h.clip === 'retourne' ? .62 : j.etat === 'vol' && j.issue === 'but' && j.buts === BUTS - 1 ? .5 : 1; j.lent += (but - j.lent) * Math.min(1, dt * 14); j.zoom += ((j.vise ? 1 : j.etat === 'vol' || j.etat === 'elan' ? .7 : 0) - j.zoom) * Math.min(1, dt * 5);
    if (j.vise) { j.vise.t += dt; if (j.vise.t > 3.4) { doigt = null; son.lent(false); j.vise.bouge ? tire() : j.vise = null; } } if (j.aide > 0 && j.etat === 'libre' && (j.aide -= dt) <= 0) aide('');
    const d = dt * j.lent, r = j.rob; j.t += d; j.temps += dt; j.choc = Math.max(0, j.choc - dt * 2.4); r.t += d; joueur(d); const b = j.balle;
    if (['pret', 'intro', 'elan', 'libre', 'place'].includes(j.etat)) { const q = balance(); r.va += d * q.v; const x = j.etat === 'libre' ? borne(j.h.x * .55, -1.3, 1.3) + .15 * Math.sin(r.va) : Math.sin(r.va) * q.a; r.x += (x - r.x) * Math.min(1, d * (j.etat === 'libre' ? 1.6 : 6)); r.clip = 'garde'; r.z = 0; r.k = (r.k + d * .9) % 1; }
    if (j.etat === 'vol') {
      const reac = .15, u = borne((r.t - reac) / .47, 0, 1); b.u = Math.min(1, b.u + d / b.duree);
      if (u > 0) { r.clip = r.vers; r.k = r.vers === 'garde' ? 0 : u; const e = 1 - (1 - u) ** 1.7; r.x = r.x0 + (r.x1 - r.x0) * e; r.z = r.vers === 'garde' ? 0 : r.vers === 'haut' ? .16 * Math.sin(u * 2.2) : borne(r.cz - .75, -.02, .75) * Math.sin(Math.min(1, u) * 1.9); }
      const y1 = j.issue === 'arret' ? YR - .15 : YB; [b.x, b.z] = trajet(b, b.u); b.y = y1 * b.u; if (b.u >= 1) verdict();
    } else if (j.etat === 'suite') {
      const but_ = j.issue === 'but'; b.vz -= 9.8 * d; b.x += b.vx * d; b.y += b.vy * d; b.z += b.vz * d; if (but_ && b.y > YB + .75) { b.y = YB + .75; b.vy = 0; b.vx *= .8; } if (b.z < .13) { b.z = .13; if (b.vz < -1) son.rebond(); b.vz = Math.abs(b.vz) * .5; if (b.vz < .3) b.vz = 0; b.vx *= .7; b.vy *= .7; }
      if (r.vers !== 'garde') r.z = Math.max(0, r.z - d * 2.6 * r.t); if (j.t > .62) { if (r.clip !== 'triste' && r.clip !== 'content') { r.clip = but_ ? 'triste' : 'content'; } r.k = but_ ? Math.min(.999, (j.t - .62) / 1.1) : ((j.t - .62) * 1.3) % 1; r.z = vers(r.z, 0, 9, d); r.roule = 0; }
      if (j.t > (but_ ? 4.6 : 2.7)) { if (j.buts >= BUTS) surprise(); else libre(); }
    }
    // le ballon roule comme il avance
    const m = monde.ballon, dx = b.x - m.position.x, dy = b.y - m.position.y, l = Math.hypot(dx, dy); if (l > .0005 && l < 2) m.rotateOnWorldAxis(new THREE.Vector3(-dy / l, dx / l, 0), l / .13); m.position.set(b.x, b.y, b.z);
    const tr = monde.traine.geometry.attributes.position; monde.traine.material.uniforms.a.value = j.etat === 'vol' ? 1 : Math.max(0, monde.traine.material.uniforms.a.value - d * 4); if (j.etat === 'vol') { for (let i = 0; i < 16; i++) { const u = Math.max(0, b.u - i * .022), [x, z] = trajet(b, u); tr.setXYZ(i, x, b.y / Math.max(.01, b.u) * u, z); } tr.needsUpdate = true; } monde.traine.material.uniforms.h.value = vh * dpr / 2 / Math.tan(cam.fov * rad / 2);
    monde.robot.joue(r.clip, r.k, d); const R = monde.robot.objet; R.position.set(r.x, YR, r.z); R.rotation.y = r.roule * (r.clip === 'gauche' || r.clip === 'droite' ? r.k : 0);
    const O = monde.uSol.uOmbre.value, pied = i => { const v = new THREE.Vector3(...perso.J[i]).applyMatrix4(perso.A[i]); return v; }, g = pied(11), q = pied(14); O[0].set(perso.x, perso.y, .75, .62 * Math.max(.25, 1 - perso.haut)); O[1].set(g.x, g.y, .24, .75 * borne(1.2 - g.z * 3, 0, 1)); O[2].set(q.x, q.y, .24, .75 * borne(1.2 - q.z * 3, 0, 1)); O[3].set(r.x, YR, .95, .8 * (1 - Math.min(.7, r.z))); O[4].set(b.x, b.y, .24, .85 * borne(1 - b.z / 1.6, .1, 1));
    if (j.vise) { const v = j.vise, M = new THREE.Matrix4(), o = (.03 + .012 * j.buts) * (v.t > 2.6 ? 3 : 1), T = j.temps, x = v.x + Math.sin(T * 5.1) * o, z = v.z + Math.cos(T * 4.3) * o, dedans = Math.abs(v.x) < L - .08 && v.z < HB - .08; monde.vise.visible = true; monde.cible.position.set(x, YB - .05, z); for (let i = 0; i < 20; i++) { const u = (i + (T * 3) % 1) / 20; M.makeScale(1 + u, 1 + u, 1 + u).setPosition(x * u, YB * u, .13 + (z - .13) * u + Math.sin(u * Math.PI) * .32); monde.points.setMatrixAt(i, M); } monde.points.instanceMatrix.needsUpdate = true; monde.jauge.geometry.setDrawRange(0, Math.round(60 * Math.max(0, 1 - v.t / 3.4)) * 6); const c = new THREE.Color(dedans ? '#12e0ea' : '#ff4a4a').multiplyScalar(1.5); monde.points.material.color.copy(c); monde.cible.children.forEach(e => { if (e !== monde.jauge) e.material.color.copy(c); }); } else monde.vise.visible = false;
    monde.avance(d); camera(dt); perso.regarde(cam.position, d);
  }
  const dessine = () => vue.dessine(monde, cam, perso, j.vise ? lisse(j.zoom) : lisse(j.zoom) * .35, j.choc);

  // ——— la fin : le paquet, puis la surprise
  async function surprise() {
    j.etat = 'cadeau'; montre('.score', false); let a, b; try { [a, b] = await Promise.all([image('carte.webp'), image('lueur.webp')]); } catch { quitter(true); return; } if (!vivant) return; b.className = 'vue scene cache'; a.className = 'vue scene cache paquet'; $('.quitter').before(b, a); a.alt = 'Un paquet cadeau'; b.alt = 'Ta surprise';
    const e = document.createElement('div'); e.className = 'eclat'; const v = document.createElement('div'); v.className = 'voile fin cache'; v.innerHTML = '<h1>Augustin</h1><p>Touche ton cadeau.</p>'; const o = document.createElement('button'); o.className = 'ouvrir'; o.setAttribute('aria-label', 'Ouvrir le cadeau'); $('.quitter').before(v, o, e); requestAnimationFrame(() => requestAnimationFrame(() => { a.classList.remove('cache'); v.classList.remove('cache'); }));
    o.onclick = () => { o.remove(); j.etat = 'offert'; son.ouvre(); navigator.vibrate?.([20, 40, 60]); e.animate([{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: 0 }], { duration: 1700, easing: 'ease-out' }); setTimeout(() => { if (!vivant) return; a.remove(); b.style.transition = 'none'; b.classList.remove('cache'); v.innerHTML = `<h1>${lire('Sm95ZXV4IE5vw6tsICE=')}</h1><p>${lire('TWEgUFM0IGVzdCDDoCB0b2ksIGF2ZWMgQ3liZXJwdW5rIDIwNzcu')}</p><button class="go">Retour au sapin</button>`; v.querySelector('.go').onclick = () => quitter(true); }, 600); };
  }

  let lentes = 0, images = 0;
  function boucle(t) {
    if (!vivant) return; raf = requestAnimationFrame(boucle); const brut = avant ? (t - avant) / 1000 : 0, dt = Math.min(.05, brut); avant = t; if (j.etat === 'offert' || (j.etat === 'cadeau' && $('.paquet:not(.cache)'))) return;
    avance(dt); dessine(); images++; if (brut > .021 && brut < .2) lentes++; if (images === 60) { if (lentes > 24 && dpr > 1) { dpr = Math.max(1, dpr * .84); taille(); } images = lentes = 0; }      // le téléphone peine : un peu moins de finesse, toujours fluide
  }
  camera(0); if (/^(localhost|127\.)/.test(location.hostname)) window.__jeu = { j, avance, dessine, cam, perso, monde, vue, libre, place, tire, taille, camera, manche: m => { manche = m; }, fige: () => cancelAnimationFrame(raf), dpr: v => { dpr = v; taille(); } };
  raf = requestAnimationFrame(boucle);
}
