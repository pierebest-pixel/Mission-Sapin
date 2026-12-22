// Le Manoir de Sombreneige — « Qui a mangé les chocolats ? » : trois indices à la loupe, trois suspects, un coffre.
import { creerSon } from "./son.js";
import { LIEUX, CHARNIERES } from "./lieux.js";
const U = (f) => new URL(f, import.meta.url).href, clair = (b) => new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)));
const melange = (T) => { T = [...T]; for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; } return T; };
// chaque indice désigne DEUX suspects : trois indices bien choisis n'en laissent qu'un
export const SUSPECTS = {
  blaireau: { nom: "Colonel Terrebasse", role: "blaireau en retraite", mot: "« À l'heure du crime, je ronflais. Toute la vallée peut en témoigner. »", traits: ["Fourrure", "Pattes nues", "Monocle", "Montre à chaîne", "Aucune plume"], aveu: "« Bon, d'accord. J'ai goûté le premier pour vérifier… puis j'ai vérifié les vingt-trois autres. »" },
  renarde: { nom: "Comtesse de Finemouche", role: "renarde du grand monde", mot: "« Du chocolat ? Voyons ! Je ne me nourris que de compliments. »", traits: ["Fourrure", "Gants blancs", "Aucune lunette", "Collier de perles", "Plume au chapeau"], aveu: "« Je n'en ai mangé qu'un. Ensuite, les autres se sentaient seuls. »" },
  heron: { nom: "Firmin Longbec", role: "majordome héron", mot: "« Je n'ai rien vu, rien entendu. J'avais le bec dans l'argenterie. »", traits: ["Plumage", "Gants blancs", "Lorgnon", "Montre à chaîne", "Plumes partout"], aveu: "« Vingt ans que je les sers sans y toucher. Ce soir, mon bec a démissionné. »" },
};
export const INDICES = {
  poils: { titre: "Une touffe de poils", texte: "Le coupable a de la fourrure.", ou: ["blaireau", "renarde"], enigme: "Quelqu'un est monté à l'échelle des livres…", non: "De la fourrure ? Moi, je n'ai que des plumes !" },
  patte: { titre: "Une patte à coussinets", texte: "Une trace de cacao, laissée par une patte à poils.", ou: ["blaireau", "renarde"], enigme: "On a marché sur le bureau ! Quelles manières…", non: "Des coussinets ? J'ai trois longs doigts d'échassier !" },
  plume: { titre: "Une plume grise", texte: "Le coupable porte au moins une plume.", ou: ["renarde", "heron"], enigme: "Quelque chose chatouille le sapin…", non: "Une plume ? Je n'en porte aucune !" },
  gant: { titre: "Un gant blanc", texte: "Le coupable porte des gants blancs.", ou: ["renarde", "heron"], enigme: "On a oublié quelque chose sur le fauteuil…", non: "Un gant ? Regardez mes pattes : toujours nues !" },
  chaine: { titre: "Une chaîne en or", texte: "Elle vient d'une montre de gilet.", ou: ["blaireau", "heron"], enigme: "Ça brille au bord de la cheminée…", non: "Une montre ? Je suis toujours en retard, je n'en ai pas !" },
  verre: { titre: "Un verre de lunettes", texte: "Le coupable porte un monocle ou un lorgnon.", ou: ["blaireau", "heron"], enigme: "Un petit rond brille sous la lampe du bureau…", non: "Des lunettes ? J'ai une vue de renarde !" },
};
export function tirage(coupable = melange(Object.keys(SUSPECTS))[0]) { return { coupable, indices: melange(Object.keys(INDICES).filter((i) => INDICES[i].ou.includes(coupable))).slice(0, 3) }; }
const BAVARDS = { armure: "L'armure : vide. Elle jure qu'elle est au régime.", pendule: "La pendule : elle a tout vu, mais elle ne donne que l'heure.", telephone: "Le téléphone : occupé. Comme toujours.", tableau: "Le tableau : il penche un peu. Il cache quelque chose ?", boite: "La boîte : vide ! Il reste un seul chocolat. Le voleur a des remords." };
const CSS = `
#manoir{position:fixed;inset:0;z-index:50;overflow:hidden;background:#07080a;color:#f3e7cf;font-family:Baskerville,"Libre Baskerville",Georgia,serif;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
#manoir *{box-sizing:border-box}
#manoir .cadre{position:absolute;top:0;left:50%;height:100%;aspect-ratio:1500/2532;transform:translateX(-50%)}
#manoir canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#manoir button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation}
#manoir button:focus-visible{outline:3px solid #ffd98a;outline-offset:3px}
#manoir .quitter{position:absolute;z-index:9;top:calc(10px + env(safe-area-inset-top));right:12px;width:46px;height:46px;border-radius:50%;background:#0b0a09c4;border:1.5px solid #c9a05c;font-size:24px;line-height:1}
#manoir .barre{position:absolute;left:0;right:0;bottom:0;padding:26px 14px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(#07080a00,#07080ae8 34%);display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none}
#manoir .phrase{margin:0;text-align:center;font-size:20px;line-height:1.3;min-height:26px;text-shadow:0 2px 6px #000,0 0 2px #000;max-width:360px}
#manoir .cases{display:flex;gap:12px}
#manoir .case{width:64px;height:64px;border:1.5px solid #8d7142;background:#0d0c0bd8 center/cover;border-radius:4px;display:grid;place-items:center;font-size:30px;color:#8d7142;box-shadow:0 4px 14px #000a,inset 0 0 12px #000;transition:border-color .4s}
#manoir .case.la{border-color:#ffd98a}
#manoir .loupe{position:absolute;left:0;top:0;pointer-events:none;will-change:transform;transition:opacity .4s;filter:drop-shadow(0 14px 12px #000b)}
#manoir .jauge{position:absolute;left:0;top:0;pointer-events:none;will-change:transform}
#manoir .jauge circle{fill:none;stroke:#ffd98a;stroke-width:5;stroke-linecap:round;filter:drop-shadow(0 0 6px #ffb03a)}
#manoir .carte{position:absolute;inset:0;z-index:6;display:grid;place-items:center;background:#050507b8;opacity:0;pointer-events:none;transition:opacity .35s}
#manoir .carte.la{opacity:1;pointer-events:auto}
#manoir .fiche{width:min(320px,84vw);background:#e9dcc0;color:#1b1510;padding:12px 12px 16px;box-shadow:0 24px 60px #000,0 0 0 1px #0008;transform:rotate(-1.6deg);text-align:center;background-image:radial-gradient(#0000 60%,#6b4a1e33),repeating-linear-gradient(3deg,#0000 0 3px,#8a6a3a0d 3px 4px)}
#manoir .fiche img,#manoir .fiche .photo{width:100%;aspect-ratio:1;display:block;background-size:300% 200%;border:1px solid #0009;margin-bottom:12px}
#manoir .fiche h2{font-size:25px;margin:0 0 6px;line-height:1.15}
#manoir .fiche p{font-size:20px;line-height:1.3;margin:0}
#manoir .bouton{pointer-events:auto;min-height:54px;padding:12px 28px;font-size:21px;font-weight:700;color:#fff3dc;background:linear-gradient(#a3171a,#6c0b0f);border:1.5px solid #e0ab5e;border-radius:3px;box-shadow:0 8px 22px #000a,inset 0 1px 0 #ff8c7a66;letter-spacing:.02em}
#manoir .bouton.sobre{background:linear-gradient(#26221d,#12100e)}
#manoir .fiche .bouton{margin-top:14px;width:100%}
#manoir .titre{position:absolute;left:0;right:0;top:calc(66px + env(safe-area-inset-top));text-align:center;padding:0 16px;text-shadow:0 3px 14px #000,0 0 3px #000}
#manoir .titre small{display:block;font-size:18px;letter-spacing:.18em;text-transform:uppercase;color:#e2b873}
#manoir .titre h1{font-size:clamp(34px,10.4vw,46px);line-height:1.02;margin:8px 0 0;font-weight:700}
#manoir .ligne{position:absolute;left:50%;top:0;height:100%;aspect-ratio:1500/2532;max-width:100vw;transform:translateX(-50%)}
#manoir .suspect{position:absolute;bottom:23.5%;width:47%;height:46%;transition:filter .4s,opacity .4s,transform .4s;filter:drop-shadow(0 10px 18px #000)}
#manoir .suspect img{position:absolute;left:50%;bottom:0;height:100%;transform:translateX(-50%);pointer-events:none;-webkit-mask:linear-gradient(#000 80%,#0000 99%);mask:linear-gradient(#000 80%,#0000 99%)}
#manoir .suspect.non{opacity:.42;filter:grayscale(1) brightness(.55)}
#manoir .dossier{position:absolute;inset:0;z-index:7;opacity:0;pointer-events:none;transition:opacity .3s;background:radial-gradient(120% 70% at 50% 34%,#2a231ba0,#060607f2 75%)}
#manoir .dossier.la{opacity:1;pointer-events:auto}
#manoir .dossier>img{position:absolute;left:50%;top:calc(24px + env(safe-area-inset-top));height:56%;transform:translateX(-50%);filter:drop-shadow(0 12px 24px #000);-webkit-mask:linear-gradient(#000 80%,#0000 99%);mask:linear-gradient(#000 80%,#0000 99%)}
#manoir .dossier .bas{position:absolute;left:0;right:0;bottom:0;padding:42px 18px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(#0a090800,#0a0908f0 15%);text-align:center}
#manoir .dossier h2{margin:0;font-size:27px;line-height:1.1}
#manoir .dossier .role{margin:2px 0 8px;font-size:18px;color:#e2b873;font-style:italic}
#manoir .dossier .mot{margin:0 auto 10px;font-size:19px;line-height:1.28;max-width:350px}
#manoir .traits{display:flex;flex-wrap:wrap;gap:6px 7px;justify-content:center;margin:0 0 13px;padding:0;list-style:none}
#manoir .traits li{font-size:17px;padding:5px 10px;border:1px solid #9b7a45;background:#1a1613}
#manoir .rang{display:flex;gap:10px;justify-content:center}
#manoir .rang .bouton{flex:1;max-width:190px;padding:12px 8px}
#manoir .fin{position:absolute;inset:0;z-index:8}
#manoir .fin canvas{cursor:pointer}
#manoir .voile{position:absolute;inset:0;z-index:20;background:#050506;pointer-events:none;transition:opacity .6s}
@media (max-height:700px){#manoir .fiche{width:min(270px,76vw)}#manoir .dossier>img{height:50%}#manoir .phrase{font-size:19px}#manoir .case{width:56px;height:56px}#manoir .titre{top:calc(52px + env(safe-area-inset-top))}#manoir .dossier .mot{margin-bottom:8px;font-size:18px}}
@media (prefers-reduced-motion:reduce){#manoir *{transition-duration:.01s!important}}`;
const FS = `precision highp float; varying vec2 v; uniform sampler2D facade, salle; uniform float t, scene, puis, lum, montre; uniform vec3 loupe; uniform vec2 px, feu, lueur; uniform float eclat;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 noir(vec3 c, float k) { float g = dot(c, vec3(.30, .58, .12)); float r = smoothstep(.10, .42, (c.r - c.b) / (c.r + c.g + c.b + .02)) * smoothstep(.10, .5, c.r); vec3 n = mix(vec3(g) * vec3(.95, .99, 1.06), c, r * .80); n = mix(n, n * n * (3. - 2. * n), .42); return mix(n, c, k); }     // presque noir et blanc : seuls survivent les ors et les rouges
float flocons(vec2 p, float n, float vit) { float s = 0.; vec2 q = p * n; q.y -= t * vit; q.x += .35 * sin(t * .5 + floor(q.y)); vec2 i = floor(q), f = fract(q); float a = h1(i); vec2 c = vec2(.25 + .5 * a, .25 + .5 * h1(i + 7.)); return smoothstep(.10 * a + .025, 0., length(f - c)) * step(.42, h1(i + 3.)); }
void main() {
  vec2 a = vec2(1., px.y / px.x), u = v, d = (v - loupe.xy) * a; float r = loupe.z, q = length(d) / max(r, 1e-4), dans = step(q, 1.) * step(.001, r); vec3 c;
  float gl = 1.;
  if (scene < .5) { float z = 1. + .05 * sin(t * .12) + puis * puis * 2.6; vec2 o = vec2(.5, .625); u = o + (v - o) / z; c = noir(texture2D(facade, u).rgb, .35); vec2 p = v * vec2(1., 1.688); float n = flocons(p, 9., .9) * .8 + flocons(p + 3., 16., 1.1) * .6 + flocons(p + 8., 30., 1.2) * .45; c += n * vec3(.72, .80, .95) * .75; }
  else {
    float amb = 1. + .06 * (sin(t * 7.3) + sin(t * 11.7 + 2.) + sin(t * 3.1)) * smoothstep(.45, .0, length((v - feu) * a));
    vec2 ombre = (v - loupe.xy - vec2(.018, .016)) * a; float so = smoothstep(1.18, .92, length(ombre) / max(r, 1e-4)) * step(.001, r) * (1. - dans);
    if (dans > .5) {
      float b = q * q, k = mix(.47, .74, b * b); vec2 dir = d / a; float ab = .004 * b * b + .0005;                      // verre bombé : grossit au centre, plie les bords, sépare un peu les couleurs
      vec2 w = loupe.xy + dir * k; vec2 e = dir * ab * 3.; c = vec3(texture2D(salle, w + e).r, texture2D(salle, w).g, texture2D(salle, w - e).b);
      c = pow(c, vec3(1.02)); c = noir(c * 1.42 / (1. + .36 * c * c), .82); c *= 1. - .62 * smoothstep(.80, 1., q); c += vec3(.95, .82, .60) * .05 * (1. - b);
      vec2 n = d / r; float arc = smoothstep(.80, .87, q) * smoothstep(.975, .90, q); c += vec3(.86, .93, 1.) * arc * (.55 * smoothstep(.55, 1., dot(n / q, normalize(vec2(-.65, -.76)))) + .22 * smoothstep(.80, 1., dot(n / q, normalize(vec2(.7, .72))))); vec2 g = (n - vec2(-.36, -.44)) * mat2(.77, .64, -.64, .77); c += vec3(1.) * .10 * smoothstep(1., .55, length(g * vec2(1.9, 4.6)));
    } else { vec2 z = v; c = noir(texture2D(salle, z).rgb * amb, .0); c *= mix(1., .52, so); }
    float s = length((v - lueur) * a); c += vec3(1., .80, .42) * eclat * (exp(-s * s * 2600.) * .55 + .7 * exp(-abs((v - lueur).x * a.x) * 260. - abs((v - lueur).y * a.y) * 34.) + .7 * exp(-abs((v - lueur).y * a.y) * 260. - abs((v - lueur).x * a.x) * 34.));
    vec2 p = v * vec2(1., 1.688); float pou = 0.; for (int i = 0; i < 3; i++) { float n = 7. + 5. * float(i); vec2 w = p * n + vec2(t * .05, -t * .035 * float(i + 1)); vec2 j = floor(w), f = fract(w) - .5; float h = h1(j + float(i) * 13.); pou += smoothstep(.030, 0., length(f - .3 * vec2(sin(t * .3 + h * 6.), cos(t * .24 + h * 9.)))) * h; } c += vec3(1., .86, .62) * pou * .13 * smoothstep(.15, .6, v.x) * (1. - dans);
    if (montre > .001) { vec2 w = p; float lame = smoothstep(.30, .50, abs(fract((w.y * 1.02 + w.x * .22) * 9.) - .5) * 1.0); c = c * mix(1., .16 + .34 * lame * smoothstep(1.5, .2, w.y), montre); }
  }
  float vg = smoothstep(1.05, .35, length((v - .5) * vec2(1.15, 1.))); c *= mix(.62, 1., vg); c += (h1(v * px + fract(t) * 91.) - .5) * .035; gl_FragColor = vec4(c * lum, 1.);
}`;
const image = (f) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error(f)); i.src = U(f); });
function peintre(c) {
  const gl = c.getContext("webgl", { antialias: false, alpha: false }); if (!gl) throw new Error("webgl"); const P = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, "attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x, 1. - a.y); gl_Position = vec4(a * 2. - 1., 0, 1); }"], [gl.FRAGMENT_SHADER, FS]]) { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(P, q); }
  gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.bindAttribLocation(P, 0, "a"); const at = gl.getAttribLocation(P, "a"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const L = {}; for (const n of ["facade", "salle", "t", "scene", "puis", "lum", "montre", "loupe", "px", "feu", "lueur", "eclat"]) L[n] = gl.getUniformLocation(P, n);
  return { gl, L, texture(n, i, nom) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w); gl.uniform1i(L[nom], n); }, f(n, ...a) { gl["uniform" + a.length + "f"](L[n], ...a); } };
}
export async function jouer(fin) {
  const R = document.createElement("div"); R.id = "manoir"; R.setAttribute("role", "dialog"); R.setAttribute("aria-label", "Enquête au manoir de Sombreneige");
  R.innerHTML = `<style>${CSS}</style><div class="cadre"><canvas aria-hidden="true"></canvas></div><div class="scene"></div><button class="quitter" aria-label="Quitter le jeu">×</button><div class="voile"></div>`; document.body.append(R);
  const $ = (s) => R.querySelector(s), S = $(".scene"), voile = $(".voile"), cadre = $(".cadre"), c = $("canvas"), son = creerSon(), calme = matchMedia("(prefers-reduced-motion: reduce)").matches, minuteurs = new Set(); let vivant = true, etape = "arrivee", P = null, raf = 0;
  const apres = (f, ms) => { const k = setTimeout(() => { minuteurs.delete(k); if (vivant) f(); }, ms); minuteurs.add(k); return k; };
  const fermer = (gagne) => { if (!vivant) return; vivant = false; cancelAnimationFrame(raf); minuteurs.forEach(clearTimeout); son.arreter(); removeEventListener("resize", taille); document.removeEventListener("visibilitychange", cache); P?.gl.getExtension("WEBGL_lose_context")?.loseContext(); R.remove(); fin(gagne); };
  const cache = () => son.pause(document.hidden); document.addEventListener("visibilitychange", cache); R.addEventListener("pointerdown", () => son.demarrer(), { capture: true }); $(".quitter").onclick = () => fermer(false);
  function taille() { const d = Math.min(devicePixelRatio || 1, 2.5), h = Math.min(2100, Math.round(innerHeight * d)); c.height = h; c.width = Math.round(h * 1500 / 2532); P?.gl.viewport(0, 0, c.width, c.height); }
  addEventListener("resize", taille);
  const partie = tirage(), trouves = [], ecartes = new Set(); let t0 = 0, puis = 0, eclat = 0, montre = 0, L = { x: .5, y: .5, r: 0, vx: .5, vy: .5 }, garde = 0, cible = null, dernier = 0, bavard = null, dit = new Set(), enMain = false, pas = 0;
  const fondu = async (f) => { voile.style.opacity = 1; await new Promise((ok) => apres(ok, 480)); if (!vivant) return; f(); voile.style.opacity = 0; };
  let F, Q, mini, lp;
  try { [F, Q, mini, lp] = await Promise.all(["facade.webp", "salle.webp", "indices.webp", "loupe.webp"].map(image)); if (!vivant) return; P = peintre(c); } catch (e) { console.warn(e); if (vivant) fermer(false); return; }
  // la pièce de cette partie : le décor, plus les trois indices tirés
  const piece = document.createElement("canvas"); piece.width = Q.width; piece.height = Q.height; { const g = piece.getContext("2d"); g.drawImage(Q, 0, 0); for (const n of partie.indices) { const [x, y, w, h, ax, ay] = LIEUX[n].piece; g.drawImage(mini, ax, ay, w, h, x, y, w, h); } }
  taille(); P.texture(0, F, "facade"); P.texture(1, piece, "salle"); piece.width = piece.height = 1; P.gl.viewport(0, 0, c.width, c.height);
  // ---------- l'arrivée ----------
  S.innerHTML = `<div class="titre"><small>Nuit de Noël</small><h1>Le mystère de Sombreneige</h1></div><div class="barre"><p class="phrase">Une boîte de chocolats a disparu.<br>Trouvez trois indices, puis le coupable.</p><button class="bouton">Entrer au manoir</button></div>`; voile.style.opacity = 0;
  S.querySelector(".bouton").onclick = (e) => { e.currentTarget.disabled = true; son.porte(); etape = "entree"; t0 = performance.now(); apres(() => fondu(fouille), calme ? 60 : 1150); };
  // ---------- la fouille ----------
  let phrase, jauge, arc, limg;
  const dire = (h) => { if (phrase) phrase.innerHTML = h; };
  const reste = () => partie.indices.filter((n) => !trouves.includes(n));
  function fouille() {
    etape = "fouille"; dernier = performance.now(); S.innerHTML = `<div class="ligne zone"></div><img class="loupe" alt="" src="${lp.src}"><svg class="jauge" aria-hidden="true"><circle/></svg><div class="barre"><p class="phrase" role="status"></p><div class="cases">${"<div class='case'>?</div>".repeat(3)}</div></div><div class="carte" role="dialog"><div class="fiche"><div class="photo"></div><h2></h2><p></p><button class="bouton">Continuer</button></div></div>`;
    phrase = S.querySelector(".phrase"); jauge = S.querySelector(".jauge"); arc = jauge.firstChild; limg = S.querySelector(".loupe"); L = { x: .5, y: .60, r: .001, vx: .5, vy: .52 }; dire("Glissez la loupe dans la pièce.<br>" + INDICES[reste()[0]].enigme); son.ambiance("salle");
    const vers = (e) => { const b = cadre.getBoundingClientRect(); L.vx = Math.max(.12, Math.min(.88, (e.clientX - b.left) / b.width)); L.vy = Math.max(.04, Math.min(.90, (e.clientY - 74 - b.top) / b.height)); }, z = S.querySelector(".zone"); z.style.zIndex = 1;
    z.onpointerdown = (e) => { z.setPointerCapture(e.pointerId); enMain = true; vers(e); son.verre(); }; z.onpointermove = (e) => { if (e.buttons || e.pointerType === "touch") vers(e); }; z.onpointerup = z.onpointercancel = () => (enMain = false);
    S.querySelector(".carte .bouton").onclick = () => { S.querySelector(".carte").classList.remove("la"); dernier = performance.now(); son.papier(); if (trouves.length === 3) return apres(() => fondu(confrontation), 250); dire(INDICES[reste()[0]].enigme); };
  }
  function trouve(n) {
    trouves.push(n); garde = 0; cible = null; eclat = 0; son.trouve(trouves.length);  const k = Object.keys(INDICES).indexOf(n), photo = `url(${U("photos.webp")})`, pos = `${(k % 3) * 50}% ${Math.floor(k / 3) * 100}%`, q = S.querySelectorAll(".case")[trouves.length - 1]; q.textContent = ""; q.classList.add("la"); q.style.background = `${photo} ${pos} / 300% 200%`;
    const C = S.querySelector(".carte"); C.querySelector(".photo").style.background = `${photo} ${pos} / 300% 200%`; C.querySelector("h2").textContent = INDICES[n].titre; C.querySelector("p").textContent = INDICES[n].texte; C.querySelector(".bouton").textContent = trouves.length === 3 ? "Voir les suspects" : "Continuer"; apres(() => C.classList.add("la"), 250);
  }
  function chercher(ms, dt) {
    const k = Math.min(1, dt * (enMain ? 14 : 6)); L.x += (L.vx - L.x) * k; L.y += (L.vy - L.y) * k; L.r += (.185 - L.r) * Math.min(1, dt * 7); const b = cadre.getBoundingClientRect(), X = b.left + L.x * b.width, Y = b.top + L.y * b.height, r = L.r * b.width;
    const e = r / CHARNIERES.r; limg.style.width = CHARNIERES.w * e + "px"; limg.style.transform = `translate(${X - CHARNIERES.x * e}px,${Y - CHARNIERES.y * e}px)`;
    if (S.querySelector(".carte").classList.contains("la") || trouves.length === 3) { jauge.style.opacity = 0; return; }
    let pres = null, dm = 1e9; for (const n of reste()) { const [x, y] = LIEUX[n].centre, d = Math.hypot((x - L.x) * b.width, (y - L.y) * b.height); if (d < dm) { dm = d; pres = n; } }
    if (dm < Math.max(34, r * .62) && L.r > .15) { if (cible !== pres) { cible = pres; garde = 0; } garde += dt / .62; if (garde > 1) return trouve(pres); } else garde = Math.max(0, garde - dt * 2.5);
    const a = r * 1.04, tour = 2 * Math.PI * a; jauge.setAttribute("width", a * 2 + 20); jauge.setAttribute("height", a * 2 + 20); jauge.style.opacity = garde > .02 ? 1 : 0; jauge.style.transform = `translate(${X - a - 10}px,${Y - a - 10}px) rotate(-90deg)`; arc.setAttribute("cx", a + 10); arc.setAttribute("cy", a + 10); arc.setAttribute("r", a); arc.setAttribute("stroke-dasharray", `${tour * Math.min(1, garde)} ${tour}`);
    // aide progressive : l'énigme, puis « tout près », puis un éclat d'or de plus en plus vif
    const att = (ms - dernier) / 1000, seuil = 9 + trouves.length * 4; eclat = Math.max(0, Math.min(1, (att - seuil) / 10)) * (.55 + .45 * Math.sin(ms / 320)); if (att > seuil + 12 && pas !== trouves.length + 1) { pas = trouves.length + 1; dire("Un éclat doré vous montre l'endroit."); }
    if (!cible || garde <= 0) for (const [n, q] of Object.entries(LIEUX.bavards)) if (!dit.has(n) && Math.hypot((q[0] - L.x) * b.width, (q[1] - L.y) * b.height) < r * .45) { if (bavard?.n !== n) bavard = { n, t: ms }; else if (ms - bavard.t > 900) { dit.add(n); dire(BAVARDS[n]); son.papier(); const ici = trouves.length; apres(() => { if (etape === "fouille" && trouves.length === ici && reste()[0]) dire(INDICES[reste()[0]].enigme); }, 4200); } }
  }
  // ---------- la confrontation ----------
  async function confrontation() {
    etape = "suspects"; eclat = 0; L.r = 0; son.ambiance("suspects"); const T = melange(Object.keys(SUSPECTS)); for (const n of T) image(n + "_pris.webp").catch(() => {});
    S.innerHTML = `<div class="ligne">${T.map((n, i) => `<button class="suspect" data-n="${n}" style="left:${[1, 26.5, 52][i]}%;z-index:${i === 1 ? 1 : 2}" aria-label="Interroger ${SUSPECTS[n].nom}"><img alt="" src="${U(n + ".webp")}"></button>`).join("")}</div><div class="barre"><p class="phrase" role="status">Qui a mangé les chocolats ?<br>Touchez un suspect pour l'interroger.</p><div class="cases">${trouves.map((n) => { const k = Object.keys(INDICES).indexOf(n); return `<button class="case la" style="pointer-events:auto;background:url(${U("photos.webp")}) ${(k % 3) * 50}% ${Math.floor(k / 3) * 100}% / 300% 200%" data-i="${n}" aria-label="${INDICES[n].titre}"></button>`; }).join("")}</div></div><div class="dossier" role="dialog"></div>`; phrase = S.querySelector(".phrase");
    S.querySelectorAll(".suspect").forEach((b) => (b.onclick = () => interroger(b.dataset.n))); S.querySelectorAll(".case").forEach((b) => (b.onclick = () => { son.papier(); dire(`<b>${INDICES[b.dataset.i].titre}.</b><br>${INDICES[b.dataset.i].texte}`); }));
  }
  function interroger(n) {
    if (ecartes.has(n)) return dire(`${SUSPECTS[n].nom} est innocenté.`); const q = SUSPECTS[n], D = S.querySelector(".dossier"); son.papier();
    D.innerHTML = `<img alt="" src="${U(n + ".webp")}"><div class="bas"><h2>${q.nom}</h2><p class="role">${q.role}</p><p class="mot">${q.mot}</p><ul class="traits">${q.traits.map((x) => `<li>${x}</li>`).join("")}</ul><div class="rang"><button class="bouton sobre">Retour</button><button class="bouton">J'accuse !</button></div></div>`; D.classList.add("la"); const [r, a] = D.querySelectorAll(".bouton"); r.onclick = () => { D.classList.remove("la"); son.papier(); }; a.onclick = () => { r.disabled = a.disabled = true; n === partie.coupable ? aveu(n, D) : erreur(n, D); };
  }
  function erreur(n, D) {
    const i = partie.indices.find((k) => !INDICES[k].ou.includes(n)); ecartes.add(n); son.rate(); D.querySelector(".mot").innerHTML = `« ${INDICES[i].non} »`; D.querySelector(".traits").innerHTML = `<li>Innocent : ${INDICES[i].titre.toLowerCase()}</li>`; const g = D.querySelector(".rang"); g.innerHTML = `<button class="bouton sobre">Reprendre l'enquête</button>`;
    g.firstChild.onclick = () => { D.classList.remove("la"); son.papier(); S.querySelector(`[data-n="${n}"]`).classList.add("non"); dire(ecartes.size > 1 ? "Il ne reste qu'un seul nom…" : "Un de moins !<br>Comparez les indices et les portraits."); if (ecartes.size > 1) S.querySelectorAll(".suspect:not(.non)").forEach((b) => (b.style.transform = "scale(1.07)")); };
  }
  function aveu(n, D) {
    etape = "aveu"; son.gagne();  const q = SUSPECTS[n]; D.innerHTML = `<img alt="" src="${U(n + "_pris.webp")}"><div class="bas"><h2>Démasqué !</h2><p class="role">${q.nom}</p><p class="mot">${q.aveu}</p><p class="mot">Mais une autre boîte dort dans le coffre, derrière le tableau…</p><div class="rang"><button class="bouton">Ouvrir le coffre</button></div></div>`; const p = charger(); D.querySelector(".bouton").onclick = async (e) => { e.currentTarget.disabled = true; let im; try { im = await p; } catch (x) { console.warn(x); return fermer(true); } fondu(() => coffre(im)); };
  }
  // ---------- le coffre ----------
  const N = 14, charger = () => Promise.all([image("coffre.webp"), image("cadeau.webp")]);
  function coffre([A, B]) {
    etape = "coffre"; montre = 0; son.ambiance("coffre"); S.innerHTML = `<div class="fin"><div class="cadre"><canvas aria-label="Le coffre-fort"></canvas></div><div class="barre"><p class="phrase" role="status">Touchez le coffre.</p></div></div>`; phrase = S.querySelector(".phrase"); const k = S.querySelector(".fin canvas"), g = k.getContext("2d"), w = A.width / 5, h = A.height / 3; k.width = 1500; k.height = 2532; g.imageSmoothingQuality = "high"; const pose = (f) => { const i = Math.min(N - 1, Math.floor(f)), j = Math.min(N - 1, i + 1), z = (n, a) => { g.globalAlpha = a; g.drawImage(A, (n % 5) * w, Math.floor(n / 5) * h, w, h, 0, 0, 1500, 2532); }; z(i, 1); if (f > i) z(j, f - i); g.globalAlpha = 1; }; pose(0);
    k.onpointerdown = () => {
      k.onpointerdown = null; dire(""); son.coffre(); const d = performance.now(), T = calme ? 700 : 3000; (function va() {
        if (!vivant) return; const u = Math.min(1, (performance.now() - d) / T); pose(u * (N - 1)); if (u < 1) return void requestAnimationFrame(va); const e = performance.now(); (function f() { if (!vivant) return; const a = Math.min(1, (performance.now() - e) / 500); g.globalAlpha = a; g.drawImage(B, 0, 0, 1500, 2532); g.globalAlpha = 1; if (a < 1) requestAnimationFrame(f); })();
        son.final(); S.querySelector(".barre").innerHTML = `<p class="phrase" style="font-size:23px" role="status"><b>${clair("Sm95ZXV4IE5vw6tsLCBMaWx5IGV0IEplYW4gIQ==")}</b><br>${clair("VW4gcm9tYW4gcG9saWNpZXIgZXQgdW5lIGJvw650ZSBkZSBjaG9jb2xhdHMsIHJpZW4gcXVlIHBvdXIgdm91cy4=")}</p><button class="bouton">Affaire classée</button>`; S.querySelector(".bouton").onclick = () => fermer(true);
      })();
    };
  }
  // ---------- l'image ----------
  let av = performance.now(); const [fx, fy] = LIEUX.feu;
  (function trace(ms) {
    if (!vivant) return; raf = requestAnimationFrame(trace); ms = performance.now(); const dt = Math.min(.05, (ms - av) / 1000); av = ms; if (etape === "coffre") return; if (etape === "entree") puis = Math.min(1, (ms - t0) / 1600); if (etape === "fouille") chercher(ms, dt); montre += ((etape === "suspects" || etape === "aveu" ? 1 : 0) - montre) * Math.min(1, dt * 4);
    const t = (ms / 1000) % 600, l = cible || reste()[0], q = l ? LIEUX[l].centre : [0, 0]; P.f("t", calme ? 0 : t); P.f("scene", etape === "arrivee" || etape === "entree" ? 0 : 1); P.f("puis", puis); P.f("lum", 1); P.f("montre", montre); P.f("loupe", L.x, L.y, etape === "fouille" ? L.r : 0); P.f("px", c.width, c.height); P.f("feu", fx, fy); P.f("lueur", ...(eclat > 0 ? LIEUX[reste()[0]]?.centre || q : q)); P.f("eclat", etape === "fouille" ? eclat : 0); P.gl.drawArrays(P.gl.TRIANGLE_STRIP, 0, 4);
  })();
}
