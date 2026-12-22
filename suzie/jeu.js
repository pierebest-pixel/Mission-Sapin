// Sébastien et Suzie : la page de manga a perdu ses couleurs. Deux lumières par case, deux doigts, la couleur revient.
import PAGES from "./pages.js"; import { orchestre } from "./son.js";
const L = 1500, H = 2532, ROUGE = "#e0341f", BLEU = "#1f56b8", OR = "#ffd873", PAPIER = "#f3ecdc", ENCRE = "#120d16", PORTEE = 200;
const lien = (f) => new URL(f, import.meta.url).href, borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), doux = (x) => { x = borne(x); return x * x * (3 - 2 * x); }, clair = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
// un réseau qui hoquette ne bloque pas la partie : jusqu'à six nouveaux essais ; une image arrivée n'attend pas son décodage plus d'une seconde
const image = async (f, n = 0) => { const i = new Image(), assez = new Promise((k) => { i.onload = () => setTimeout(k, 1000); }); i.src = lien(f) + (n ? "?" + n : ""); try { await Promise.race([i.decode(), assez]); return i; } catch (e) { if (n > 5) throw e; await new Promise((k) => setTimeout(k, 400 * (n + 1))); return image(f, n + 1); } };
const MOTS = { tenir: "Chacun sa lumière : appuyez en même temps !", frotter: "Frottez vos lumières, tous les deux !", suivre: "Elles bougent ! Suivez-les du doigt.", suite: "De lumière en lumière, ensemble !" };
const FINALE = { nom: "pc", cases: [{ poly: [[0, 0], [L, 0], [L, H], [0, H]], a: [], b: [] }] };
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 s; uniform sampler2D encre, trame, coul, masque; uniform float t, px; uniform vec2 pente;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float etage(vec2 p, float k) { return texture(trame, vec2(p.x, (k + clamp(p.y, .001, .999)) / 3.)).r; }
void main() {
  vec4 m = texture(masque, v); vec2 P = v * vec2(1500., 2532.); float b = n(P / 90.) * .6 + n(P / 31.) * .28 + n(P / 11.) * .12;
  float r = smoothstep(.06, .24, m.r * 1.32 - b * .62), tr = smoothstep(.05, .20, m.g * 1.3 - (n(vec2(P.x + P.y, P.x - P.y) / vec2(420., 9.)) * .55 + b * .3)); vec2 p = v; for (int i = 0; i < 4; i++) p = v + pente * r * (etage(p, 1.) - .40);
  float e = 1. - texture(encre, p).r, k = etage(p, 0.); vec2 q = vec2(P.x + P.y, P.x - P.y) / 13.4; float f = px / 9.5, d = length(fract(q) - .5), d2 = length(fract(q + .5) - .5);      // la trame : points à 45°, inversés au-delà de la moitié
  float pt = k > .5 ? 1. - smoothstep(-f, f, sqrt((1. - k) / 3.1416) - d2) : smoothstep(-f, f, sqrt(k / 3.1416) - d); pt = k > .93 ? 1. : pt * step(.045, k); vec3 papier = vec3(.957, .930, .868) * (.985 + .03 * n(P / 3.)), bn = mix(papier, vec3(.070, .052, .086), max(pt, e) * tr);
  vec3 c = texture(coul, p).rgb; float g = etage(p, 2.); c *= 1. + g * .22 * (sin(t * 2.3 + P.x * .011) * .5 + sin(t * 5.1 + P.y * .017) * .3); c += (n(P / 2.2 + floor(t * 12.) * 7.) - .5) * .035;                                                  // lanternes qui respirent, grain de la pellicule
  float bord = r * (1. - r) * 4.; s = vec4(mix(bn, c, r) + vec3(1., .70, .25) * bord * .55 * tr, 1.);
}`;
export async function jouer(fin) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches, racine = document.createElement("div"); racine.setAttribute("role", "application"); racine.setAttribute("aria-label", "Le manga de Sébastien et Suzie");
  racine.innerHTML = `<style>
    .sz { position: fixed; inset: 0; z-index: 50; background: ${PAPIER}; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
    .sz canvas { position: absolute; top: 0; left: 50%; height: 100%; aspect-ratio: ${L} / ${H}; transform: translateX(-50%); display: block; }
    .sz button { font: 600 17px/1 "Hiragino Maru Gothic ProN", "Avenir Next", "Trebuchet MS", sans-serif; color: ${ENCRE}; background: ${PAPIER}; border: 2.5px solid ${ENCRE}; cursor: pointer; }
    .sz .x { position: absolute; top: calc(10px + env(safe-area-inset-top)); left: 12px; width: 44px; height: 44px; border-radius: 50%; padding: 0; display: grid; place-items: center; }
    .sz .mot { position: absolute; left: 50%; bottom: calc(26px + env(safe-area-inset-bottom)); transform: translate(-50%, 12px) rotate(-.6deg); width: max-content; max-width: min(86%, 350px); box-sizing: border-box; margin: 0; padding: 11px 18px; background: ${PAPIER}; color: ${ENCRE}; border: 2.5px solid ${ENCRE}; box-shadow: 4px 4px 0 ${ENCRE}; font: 700 17px/1.32 "Hiragino Maru Gothic ProN", "Avenir Next", "Trebuchet MS", sans-serif; text-align: center; text-wrap: balance; opacity: 0; transition: opacity .3s, transform .3s; pointer-events: none; }
    .sz .mot.la { opacity: 1; transform: translate(-50%, 0) rotate(-.6deg); }
    .sz .don { pointer-events: auto; padding: 16px 20px 18px; } .sz .don small { display: block; font-size: 14px; font-weight: 600; margin-bottom: 6px; color: #b3260f; } .sz .don button { display: block; margin: 13px auto 0; padding: 13px 20px; background: #d8341c; color: #fff8ea; }
    .sz :focus-visible { outline: 3px solid ${ROUGE}; outline-offset: 3px; }
  </style><canvas></canvas><canvas></canvas><canvas></canvas><p class="mot" role="status"></p><button class="x" aria-label="Quitter le jeu"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M3 3l12 12M15 3L3 15"/></svg></button>`;
  racine.className = "sz"; document.body.append(racine); const [cg, cd, ct] = racine.querySelectorAll("canvas"), d = cd.getContext("2d"), tp = ct.getContext("2d"), mot = racine.querySelector(".mot"), masque = document.createElement("canvas"); masque.width = 250; masque.height = 422; const mq = masque.getContext("2d", { willReadFrequently: true });
  ct.style.pointerEvents = cd.style.pointerEvents = "none"; let vivant = true, son = null, anim = 0; const fils = new AbortController(), ecoute = (o, e, f, p) => o.addEventListener(e, f, { signal: fils.signal, ...p });
  function quitter(gagne) { if (!vivant) return; vivant = false; cancelAnimationFrame(anim); fils.abort(); son?.fermer(); gl?.getExtension("WEBGL_lose_context")?.loseContext(); racine.remove(); fin(gagne); }
  ecoute(racine.querySelector(".x"), "click", () => quitter(false));
  let gl = cg.getContext("webgl2", { antialias: false, alpha: false }); const U = {}, TX = {};
  let cache = 0; const dire = (t) => { mot.className = "mot" + (t ? " la" : ""); clearTimeout(cache); if (t) { mot.textContent = t; cache = setTimeout(() => don || mot.classList.remove("la"), 3600); } };
  // ---- la planche : textures d'une page, chargées une page d'avance
  const reserve = new Map(), charger = (P) => { if (!reserve.has(P.nom)) reserve.set(P.nom, Promise.all(["e", "t", "c", "d"].map((k) => image(`${P.nom}_${k}.webp`)))); return reserve.get(P.nom); };
  function programme() {
    if (!gl) throw new Error("webgl2"); const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nin vec2 a; out vec2 v; void main() { v = vec2(a.x, 1. - a.y); gl_Position = vec4(a * 2. - 1., 0, 1); }"], [gl.FRAGMENT_SHADER, FS]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); }
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); for (const n of ["encre", "trame", "coul", "masque", "t", "px", "pente"]) U[n] = gl.getUniformLocation(p, n); ["encre", "trame", "coul", "masque"].forEach((n, i) => gl.uniform1i(U[n], i));
  }
  function poser(n, i, mip) { gl.activeTexture(gl.TEXTURE0 + n); const neuve = !TX[n]; if (neuve) TX[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, TX[n]); const f = n < 2 ? [gl.R8, gl.RED] : [gl.RGBA, gl.RGBA]; gl.texImage2D(gl.TEXTURE_2D, 0, f[0], f[1], gl.UNSIGNED_BYTE, i); if (neuve) for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w); if (mip) gl.generateMipmap(gl.TEXTURE_2D); }
  function taille() { const q = Math.min(devicePixelRatio || 1, 3), h = Math.min(H, Math.round(innerHeight * q)); cg.height = h; cg.width = Math.round(h * L / H); gl.viewport(0, 0, cg.width, cg.height); const h2 = Math.min(h, 1688); for (const c of [cd, ct]) { c.height = h2; c.width = Math.round(h2 * L / H); } gl.uniform1f(U.px, H / h); }
  // ---- état du jeu
  let np = 0, P = PAGES[0], nc = 0, tour = 0, etat = "attente", depuis = 0, dessus = null, echecs = 0, tourne = null, regard = [0, 0, 0, 0], avant = performance.now(), secousse = 0, cote = [{}, {}], don = false; const doigts = new Map(), eclats = [], flocons = Array.from({ length: calme ? 0 : 46 }, () => ({ x: Math.random() * L, y: Math.random() * H, r: 3 + Math.random() * 8, v: 60 + Math.random() * 120, a: Math.random() * 6 }));
  const c_ = () => P.cases[nc], chemin = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); }, neuf = () => { cote = [0, 1].map(() => ({ q: 0, lu: 0, touche: false, frot: 0 })); };
  const place = (s, t) => { const c = c_(), p = (s ? c.b : c.a)[tour]; if (!p) return null; if (c.geste !== "suivre") return p; const a = t * 1.15 + s * 2.1 + tour; return [p[0] + 82 * Math.sin(a), p[1] + 96 * Math.sin(a * 1.37 + 1)]; };
  function passer(e) { etat = e; depuis = 0; }
  let planche = null; const etaler = () => planche?.forEach((i, n) => poser(n, i, n !== 1));
  // au retour d'une mise en veille, le téléphone peut avoir vidé la carte graphique
  ecoute(cg, "webglcontextlost", (e) => e.preventDefault()); ecoute(cg, "webglcontextrestored", () => { for (const n in TX) delete TX[n]; programme(); taille(); etaler(); });
  async function ouvrir(k) {
    np = k; P = PAGES[k] ?? FINALE; nc = tour = 0; neuf(); const [e, t, c, o] = await charger(P); if (!vivant) return; planche = [e, t, c]; etaler(); dessus = o; mq.globalCompositeOperation = "source-over"; mq.fillStyle = "#000"; mq.fillRect(0, 0, 250, 422); reserve.delete(P.nom); const S = PAGES[k + 1] ?? (P === FINALE ? null : FINALE); if (S) charger(S).catch(() => {}); if (son) son.force = Math.min(3, k); passer("trait"); son?.trace();
  }
  // ---- ce qui est peint dans le masque : rouge = couleur revenue, vert = encre posée
  function peindre(dt) {
    const c = c_(), E = 250 / L; mq.save(); mq.scale(E, E); chemin(mq, c.poly); mq.lineWidth = 40; mq.clip(); const ys = c.poly.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (etat === "trait") { mq.globalCompositeOperation = "lighten"; const k = borne(depuis / 1.0) * 1.35, y = y0 + (y1 - y0) * k, g = mq.createLinearGradient(0, y - (y1 - y0) * .35, 0, y); g.addColorStop(0, "#0f0"); g.addColorStop(1, "#000"); mq.fillStyle = g; mq.fillRect(0, y0, L, y1 - y0); }
    if (etat === "jeu") { mq.globalCompositeOperation = "multiply"; mq.fillStyle = "rgb(249,255,255)"; mq.fillRect(0, 0, L, H); mq.globalCompositeOperation = "lighter"; const t = (x, y, r, a) => { const g = mq.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,0,0,${a})`); g.addColorStop(1, "rgba(255,0,0,0)"); mq.fillStyle = g; mq.fillRect(x - r, y - r, 2 * r, 2 * r); }; for (const f of doigts.values()) t(f.x, f.y, 190, .16); for (let i = 0; i < tour; i++) for (const p of [c.a[i], c.b[i]]) t(p[0], p[1], 330, .12); }
    if (etat === "couleur") { mq.globalCompositeOperation = "lighter"; const k = doux(depuis / 1.25) * 2300, S = c.a.length ? [c.a.at(-1), c.b.at(-1)] : [[L / 2, H * .6]]; for (const [x, y] of S) { const g = mq.createRadialGradient(x, y, Math.max(0, k - 420), x, y, k + 1); g.addColorStop(0, "rgba(255,0,0,.55)"); g.addColorStop(1, "rgba(255,0,0,0)"); mq.fillStyle = g; mq.fillRect(0, 0, L, H); } if (depuis > 1.2) { mq.fillStyle = "#f00"; mq.fillRect(0, 0, L, H); } }
    mq.restore();
  }
  const etoile = (x, y, r, c, a = 0) => { d.save(); d.translate(x, y); d.rotate(a); d.fillStyle = c; d.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .16 : r, b = i * Math.PI / 4; d.lineTo(q * Math.cos(b), q * Math.sin(b)); } d.closePath(); d.fill(); d.restore(); };
  function semer(x, y, n, f = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (120 + Math.random() * 620) * f; eclats.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 12 + Math.random() * 34, t: 0, l: .5 + Math.random() * .8, c: [OR, "#fff6dc", ROUGE, BLEU][i & 3] }); } }
  function sceau(s, t) {                                                                   // la lumière d'un joueur : traits de concentration à l'encre, anneau au pinceau, éclat
    const p = place(s, t); if (!p) return; const o = cote[s], K = s ? BLEU : ROUGE, [x, y] = p, R = 84 + 7 * Math.sin(t * 4 + s * 2) + (o.touche ? 14 : 0), n = 34; d.save(); d.translate(x, y);
    const g = d.createRadialGradient(0, 0, 0, 0, 0, R * 2.5); g.addColorStop(0, `rgba(255,226,140,${.75 + .25 * o.q})`); g.addColorStop(.42, `rgba(255,206,100,${.30 + .4 * o.q})`); g.addColorStop(1, "rgba(255,200,90,0)"); d.fillStyle = g; d.beginPath(); d.arc(0, 0, R * 2.5, 0, 7); d.fill();
    d.fillStyle = ENCRE; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (o.touche ? t * .9 : .12 * Math.sin(t * 9 + i)) * (calme ? 0 : 1), l = R * (1.50 + .5 * ((i * 7919) % 13) / 13), w = .020 + .016 * ((i * 31) % 5) / 5; d.beginPath(); d.moveTo(Math.cos(a) * R * 1.24, Math.sin(a) * R * 1.24); d.lineTo(Math.cos(a - w) * l * 1.18, Math.sin(a - w) * l * 1.18); d.lineTo(Math.cos(a + w) * l * 1.18, Math.sin(a + w) * l * 1.18); d.fill(); }
    d.fillStyle = PAPIER; d.beginPath(); d.arc(0, 0, R * 1.10, 0, 7); d.fill(); d.fillStyle = K; d.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, q = R * (.93 + .018 * Math.sin(i * 1.9 + s) + .012 * Math.sin(i * 5.3)); d.lineTo(q * Math.cos(a), q * Math.sin(a)); } d.fill(); d.lineCap = "round"; if (o.q > 0) { d.strokeStyle = ENCRE; d.lineWidth = 30; d.beginPath(); d.arc(0, 0, R * 1.20, -1.571, -1.571 + 6.283 * o.q); d.stroke(); d.strokeStyle = o.lu ? "#fff3c4" : OR; d.lineWidth = 18; d.stroke(); }
    d.restore(); etoile(x, y, R * (.74 + .16 * o.q), "#fff8e4", t * (o.touche ? 2.4 : .5)); if (o.lu) etoile(x, y, R * 2.4, "rgba(255,244,200,.85)", t * .7);
    if (np === 0 && nc === 0) { d.font = `800 58px "Hiragino Maru Gothic ProN", "Avenir Next", "Trebuchet MS", sans-serif`; d.textAlign = "center"; d.lineJoin = "round"; d.lineWidth = 18; d.strokeStyle = PAPIER; const m = s ? "Sébastien" : "Suzie"; d.strokeText(m, x, y + R + 138); d.fillStyle = K; d.fillText(m, x, y + R + 138); }
  }
  function dessiner(t, dt) {
    const e = cd.width / L; d.setTransform(e, 0, 0, e, 0, 0); d.clearRect(0, 0, L, H); const faites = P.cases.slice(0, nc + (etat === "attente" ? 0 : 1));
    d.save(); d.beginPath(); for (const c of faites) c.poly.forEach(([a, b], i) => i ? d.lineTo(a, b) : d.moveTo(a, b)); d.clip(); if (P !== FINALE) for (const f of flocons) { f.y += f.v * dt; f.a += dt; if (f.y > H + 20) { f.y = -20; f.x = Math.random() * L; } d.fillStyle = "rgba(255,255,255,.92)"; d.beginPath(); d.arc(f.x + 34 * Math.sin(f.a), f.y, f.r, 0, 7); d.fill(); }
    d.restore(); faites.forEach((c, i) => { d.save(); chemin(d, c.poly); d.clip(); d.globalAlpha = i < nc ? 1 : etat === "trait" ? doux((depuis - .7) * 4) : 1; if (dessus) d.drawImage(dessus, 0, 0, L, H); d.restore(); });
    d.fillStyle = PAPIER; d.beginPath(); d.rect(-50, -50, L + 100, H + 100); for (const c of faites) { const q = [...c.poly].reverse(); q.forEach(([a, b], i) => i ? d.lineTo(a, b) : d.moveTo(a, b)); d.closePath(); } if (P !== FINALE) d.fill("evenodd");
    if (P !== FINALE) { d.strokeStyle = ENCRE; d.lineWidth = 9; d.lineJoin = "miter"; faites.forEach((c, i) => { d.save(); if (i === nc && etat === "trait") d.setLineDash([6400 * depuis / .8, 9000]); chemin(d, c.poly); d.stroke(); d.restore(); }); }
    if (etat === "jeu") {
      const a = place(0, t), b = place(1, t); if (a && b && cote[0].touche && cote[1].touche) for (const [w, k] of [[30, "rgba(255,206,96,.45)"], [11, "#fff6d8"]]) { d.strokeStyle = k; d.lineWidth = w; d.lineCap = "round"; d.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, z = Math.sin(u * Math.PI); d.lineTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 90 * z + z * 26 * Math.sin(u * 14 - t * 12)); } d.stroke(); }
      if (c_().geste === "suite") for (const [L_, k] of [[c_().a, ROUGE], [c_().b, BLEU]]) { d.setLineDash([4, 30]); d.lineCap = "round"; d.lineWidth = 15; d.strokeStyle = PAPIER; d.beginPath(); L_.forEach(([x, y]) => d.lineTo(x, y)); d.stroke(); d.lineWidth = 10; d.strokeStyle = k; d.stroke(); d.setLineDash([]); L_.forEach(([x, y], i) => { if (i < tour) etoile(x, y, 62, OR, t); else if (i > tour) { d.fillStyle = PAPIER; d.strokeStyle = k; d.lineWidth = 9; d.beginPath(); d.arc(x, y, 34, 0, 7); d.fill(); d.stroke(); } }); }
      sceau(0, t); sceau(1, t);
    }
    for (let i = eclats.length; i--;) { const q = eclats[i]; q.t += dt; if (q.t > q.l) { eclats.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 260 * dt; const k = 1 - q.t / q.l; etoile(q.x, q.y, q.r * k * 1.25, ENCRE, q.t * 3); etoile(q.x, q.y, q.r * k, q.c, q.t * 3); }
  }
  // ---- règle : deux lumières pleines en même temps ; une lumière pleine attend l'autre un moment, donc un seul doigt suffit
  function regler(t, dt) {
    const c = c_(), attente = echecs >= 2 ? 1e9 : [6, 5.5, 5, 4.6][np] ?? 5, duo = cote[0].touche && cote[1].touche; let max = 0;
    cote.forEach((o, s) => {
      const p = place(s, t), R = PORTEE; o.touche = false; for (const f of doigts.values()) if (Math.hypot(f.x - p[0], f.y - p[1]) < R) { o.touche = true; o.frot += f.course; }
      if (o.lu) { if (o.touche) o.lu = attente; else if ((o.lu -= dt) <= 0) { o.lu = 0; o.q = .35; echecs++; son?.rate(); } return; }
      const v = c.geste === "frotter" ? o.frot / 1500 + (o.touche ? dt * .22 : 0) : o.touche ? dt / (c.geste === "suite" ? .6 : 1.25) : 0; o.frot = 0; o.q = v > 0 ? o.q + v * (duo ? 1.5 : 1) : Math.max(0, o.q - dt * .10); if (o.touche) max = Math.max(max, o.q);
      if (o.q >= 1) { o.q = 1; o.lu = attente; semer(...p, 14, .8); son?.allume(s, tour); }
    });
    for (const f of doigts.values()) f.course = 0; son?.charge(max);
    if (cote[0].lu && cote[1].lu) { son?.charge(0); for (const s of [0, 1]) semer(...place(s, t), 22); if (++tour < c.a.length) { neuf(); } else { tour = c.a.length - 1; dire(""); passer("couleur"); son?.couleur(); secousse = 1; echecs = 0; if (P.nom === "p4") setTimeout(() => vivant && son?.eveil(), 500); } }
  }
  // ---- la page tourne : le papier s'enroule sur un rouleau qui avance vers la droite, comme dans un manga
  function lever() { dessiner(0, 0); rendre(performance.now()); const i = document.createElement("canvas"); i.width = cd.width; i.height = cd.height; const x = i.getContext("2d"); x.drawImage(cg, 0, 0, i.width, i.height); x.drawImage(cd, 0, 0); return i; }
  function enrouler(k) {
    const i = tourne.img, W = i.width, h = i.height, r = W * .13, c = W * (-.02 + 1.75 * k), n = 6; tp.clearRect(0, 0, W, h); if (k >= 1) return;
    const o = tp.createLinearGradient(c - r * 2.1, 0, c, 0); o.addColorStop(0, "rgba(18,13,22,0)"); o.addColorStop(1, "rgba(18,13,22,.42)"); tp.fillStyle = o; tp.fillRect(c - r * 2.1, 0, r * 2.1, h); const a = Math.max(0, Math.floor(c)); if (a < W) tp.drawImage(i, a, 0, W - a, h, a, 0, W - a, h);
    for (let s = 0; s < c + n; s += n) {                                                     // s : distance à la pliure, le long du papier
      const x = c - s; if (x > W || x < -n) continue; const q = s / r, z = q < Math.PI ? (1 - Math.cos(q)) / 2 : 1, X = q < Math.PI ? c - r * Math.sin(q) : c + s - Math.PI * r, X2 = q + n / r < Math.PI ? c - r * Math.sin(q + n / r) : c + s + n - Math.PI * r, g = Math.min(X, X2), l = Math.abs(X2 - X) + 1.2, y = -h * .035 * z, hh = h * (1 + .07 * z); if (g > W) continue;
      if (q < Math.PI / 2) { tp.drawImage(i, Math.max(0, x - n), 0, n, h, g, y, l, hh); tp.fillStyle = `rgba(18,13,22,${.38 * Math.sin(q) ** 2})`; } else { tp.fillStyle = "#e9dfca"; tp.fillRect(g, y, l, hh); tp.globalAlpha = .10; tp.drawImage(i, Math.max(0, x - n), 0, n, h, g, y, l, hh); tp.globalAlpha = 1; tp.fillStyle = `rgba(18,13,22,${.05 + .34 * Math.max(0, Math.cos(q - Math.PI) < .98 && q < Math.PI ? 1 - (q - Math.PI / 2) / (Math.PI / 2) : 0) ** 1.4})`; } tp.fillRect(g, y, l, hh);
    }
  }
  function rendre(ms) { gl.activeTexture(gl.TEXTURE3); poser(3, masque); regard[0] += (regard[2] - regard[0]) * .07; regard[1] += (regard[3] - regard[1]) * .07; const t = ms / 1000, b = calme ? 0 : 1; gl.uniform1f(U.t, calme ? 0 : t % 600); gl.uniform2f(U.pente, regard[0] * .011 + b * .0035 * Math.sin(t * .55), regard[1] * .006 + b * .0018 * Math.cos(t * .43)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function remettre() {                                                                     // la surprise
    don = true; mot.className = "mot don la"; mot.innerHTML = `<small></small><span></span><button>Retour au sapin</button>`; mot.querySelector("small").textContent = "Pour Sébastien et Suzie"; mot.querySelector("span").textContent = clair("VW4gbGl2cmUgc3VyIGzigJl1bml2ZXJzIGRlcyBtYW5nYXMsIGV0IHVuIG1hbmdhIMOgIGxpcmUgZW5zZW1ibGUgIQ=="); ecoute(mot.querySelector("button"), "click", () => quitter(true)); son?.fin(); for (let i = 0; i < 5; i++) setTimeout(() => vivant && semer(300 + Math.random() * 900, 500 + Math.random() * 700, 16), i * 260);
  }
  function image_(ms) {
    if (!vivant) return; anim = requestAnimationFrame(image_); const dt = Math.min(.05, (ms - avant) / 1000), t = ms / 1000; avant = ms; depuis += dt;
    if (tourne) { tourne.t += dt; const k = tourne.t / 1.5; enrouler(doux(k) * .55 + borne(k) * .45); if (k >= 1) { tourne = null; tp.clearRect(0, 0, ct.width, ct.height); } }
    if (etat === "trait" || etat === "jeu" || etat === "couleur") peindre(dt);
    if (etat === "trait" && depuis > 1.15) { if (P === FINALE) { passer("couleur"); son?.couleur(); } else { passer("jeu"); dire(MOTS[c_().geste]); } } else if (etat === "jeu") regler(t, dt);
    else if (etat === "couleur" && depuis > 1.5) { if (P === FINALE) { passer("fin"); remettre(); } else if (nc + 1 < P.cases.length) { nc++; tour = 0; neuf(); passer("trait"); son?.trace(); } else passer("admirer"); }
    else if (etat === "admirer" && depuis > (P.nom === "p4" ? 3.4 : 1.5)) { passer("attente"); const img = lever(); tourne = { img, t: -9 }; tp.drawImage(img, 0, 0); ouvrir(np + 1).then(() => { if (tourne) tourne.t = 0; son?.page(); }, panne); }
    racine.dataset.etat = `${np}.${nc}.${tour}.${etat}`; secousse = Math.max(0, secousse - dt * 2.2); racine.style.transform = secousse && !calme ? `translate(${Math.sin(ms * .09) * 5 * secousse}px,${Math.cos(ms * .11) * 4 * secousse}px)` : ""; dessiner(t, dt); rendre(ms);
  }
  const versPage = (e) => { const r = cd.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * L, (e.clientY - r.top) / r.height * H]; };
  ecoute(racine, "pointerdown", (e) => { try { son ??= orchestre(); son.force = Math.min(3, np); son.reveil(); } catch {} if (e.target.closest("button")) return; const [x, y] = versPage(e); doigts.set(e.pointerId, { x, y, course: 0, bruit: 0 }); });
  ecoute(window, "pointermove", (e) => { regard[2] = e.clientX / innerWidth * 2 - 1; regard[3] = e.clientY / innerHeight * 2 - 1; const f = doigts.get(e.pointerId); if (!f) return; const [x, y] = versPage(e), l = Math.hypot(x - f.x, y - f.y); f.x = x; f.y = y; f.course += l; if ((f.bruit += l) > 260 && etat === "jeu") { f.bruit = 0; son?.frotte(); if (Math.random() < .6) semer(x, y, 2, .5); } });
  for (const n of ["pointerup", "pointercancel"]) ecoute(window, n, (e) => doigts.delete(e.pointerId)); ecoute(window, "blur", () => doigts.clear()); ecoute(racine, "touchmove", (e) => e.preventDefault(), { passive: false }); ecoute(racine, "contextmenu", (e) => e.preventDefault());
  ecoute(document, "visibilitychange", () => { doigts.clear(); son?.veille(document.hidden); }); ecoute(window, "deviceorientation", (e) => { if (e.gamma == null) return; regard[2] = borne(e.gamma / 22, -1, 1); regard[3] = borne((e.beta - 50) / 30, -1, 1); });
  const panne = (e) => { if (!vivant) return; console.warn(e); dire("La page ne s’ouvre pas. Quittez, puis réessayez."); };
  try { programme(); taille(); gl.clearColor(.957, .930, .868, 1); gl.clear(gl.COLOR_BUFFER_BIT); ecoute(window, "resize", taille); await ouvrir(0); if (!vivant) return; anim = requestAnimationFrame(image_); } catch (e) { panne(e); }
}
