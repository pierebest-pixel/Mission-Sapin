// Astra, l'enquêteur : le héros du film, son squelette et ses gestes ; il marche où on lui dit, contourne les meubles et regarde ce qui l'intéresse.
import * as THREE from "../../lib/three.module.js";
import { GLTFLoader } from "./outils/GLTFLoader.js";
import { habiller } from "./personnages.js";
import { degonfle, W } from "./monde.js";
const V3 = THREE.Vector3, π = Math.PI, ecart = (a, b) => ((((a - b + π) % (2 * π)) + 2 * π) % (2 * π)) - π;
// plan au sol : cases de 10 cm, meubles arrondis au rayon d'Astra
const PAS = .1, NX = 52, NZ = 93, R0 = .30, plein = new Uint8Array(NX * NZ);
const RONDS = [[-2.12, .6, .42], [-1.62, 2.75, .52], [1.86, 1.5, .88], [2.15, 2.2, .35]], BOITES = [[-1.25, 0, 1.25, .92], [-1.02, 4.92, 1.02, 5.80], [-2.6, 2.0, -1.92, 2.75]];
export const gens = [];                                                          // suspects : [x, z, rayon]
export function libre(x, z, r = R0) { if (Math.abs(x) > W - .02 - r || z < .25 + r || z > 9.15 - r) return false; for (const [a, b, q] of [...RONDS, ...gens]) if (Math.hypot(x - a, z - b) < q + r) return false; for (const [a, b, c, d] of BOITES) { const dx = Math.max(a - x, 0, x - c), dz = Math.max(b - z, 0, z - d); if (Math.hypot(dx, dz) < r) return false; } return true; }
export function carte() { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) plein[j * NX + i] = libre((i + .5) * PAS - W, (j + .5) * PAS) ? 0 : 1; }
const ij = (x, z) => [Math.max(0, Math.min(NX - 1, Math.floor((x + W) / PAS))), Math.max(0, Math.min(NZ - 1, Math.floor(z / PAS)))];
function proche(i, j) { for (let r = 0; r < 60; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < NX && y < NZ && !plein[y * NX + x]) return [x, y]; } return [i, j]; }
export function chemin(x0, z0, x1, z1) {                                          // plus court chemin sur les cases, puis lignes droites
  carte(); const s = proche(...ij(x0, z0)), f = proche(...ij(x1, z1)), D = new Float32Array(NX * NZ).fill(1e9), av = new Int32Array(NX * NZ).fill(-1), S = s[1] * NX + s[0], F = f[1] * NX + f[0], T = [[0, S]]; D[S] = 0;
  while (T.length) { let k = 0; for (let i = 1; i < T.length; i++) if (T[i][0] < T[k][0]) k = i; const [, n] = T.splice(k, 1)[0]; if (n === F) break; const x = n % NX, y = (n / NX) | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + a, Y = y + b, m = Y * NX + X; if (!(a || b) || X < 0 || Y < 0 || X >= NX || Y >= NZ || plein[m] || (a && b && (plein[y * NX + X] || plein[Y * NX + x]))) continue; const d = D[n] + Math.hypot(a, b); if (d < D[m] - 1e-6) { D[m] = d; av[m] = n; T.push([d + Math.hypot(X - f[0], Y - f[1]), m]); } } }
  if (av[F] < 0 && F !== S) return []; const P = []; for (let n = F; n >= 0; n = av[n]) P.push([(n % NX + .5) * PAS - W, (((n / NX) | 0) + .5) * PAS]); P.reverse(); if (libre(x1, z1)) P.push([x1, z1]);
  const vu = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .06); for (let i = 1; i < n; i++) if (!libre(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, R0 - .04)) return false; return true; }, Q = [[x0, z0]]; let i = 0; while (i < P.length - 1) { let j = P.length - 1; while (j > i + 1 && !vu(Q[Q.length - 1], P[j])) j--; Q.push(P[j]); i = j; } return Q.slice(1).length ? Q.slice(1) : P;
}
export class Astra {
  static async charge(url) { const b = await degonfle(url), g = await new GLTFLoader().parseAsync(b, ""); return new Astra(g); }
  constructor(g) {
    habiller(g.scene); this.objet = g.scene; this.m = new THREE.AnimationMixer(g.scene); this.A = {}; for (const c of g.animations) this.A[c.name] = this.m.clipAction(c); this.os = {}; this.morph = []; g.scene.traverse((o) => { if (o.isBone) this.os[o.name] = o; if (o.morphTargetDictionary) this.morph.push(o); });
    this.pos = new V3(0, 0, 8.4); this.cap = π; this.route = []; this.vit = 0; this.joue("repos", 0); this.regard = null; this.tete = [0, 0]; this.bras = 0; this.brasBut = 0; this.cligne = 2; this.sourire = 0; this.fin = null; this.cible = new V3();
    this.poing = Object.keys(this.os).filter((n) => /^Phalange_[0-4]_\dR$/.test(n)).map((n) => [this.os[n], this.os[n].quaternion.clone(), n[9] === "4" ? +n[11] ? [.55, 0, .1] : [.25, .5, .3] : [[1.05, 1.35, .9][+n[11]] ?? .6, 0, 0]]); this.sens = 1; this.eul = new THREE.Euler(); this.qua = new THREE.Quaternion();
    // allure du cycle de marche : vitesse du pied posé
    const a = this.A.marche, d = a.getClip().duration; this.m.stopAllAction(); a.reset().play(); const P = []; for (let i = 0; i < 40; i++) { this.m.setTime((d * i) / 40); g.scene.updateMatrixWorld(true); const v = new V3().setFromMatrixPosition(this.os.ToeL.matrixWorld); P.push([v.y, v.z]); } const bas = Math.min(...P.map((p) => p[0])); let s = 0, n = 0; for (let i = 1; i < 40; i++) if (P[i][0] < bas + .012 && P[i - 1][0] < bas + .012) { s += P[i - 1][1] - P[i][1]; n++; } this.allure = Math.max(.6, Math.min(2, (s / Math.max(1, n)) * (40 / d))); a.stop(); this.geste = null; this.joue("repos", 0);
  }
  joue(n, f = .3) { if (this.geste === n || !this.A[n]) return; const a = this.A[n], b = this.A[this.geste]; a.reset().setEffectiveWeight(1).play(); if (b && f) a.crossFadeFrom(b, f, false); else b?.stop(); this.geste = n; }
  va(x, z, fin = null, cap = null) { this.route = chemin(this.pos.x, this.pos.z, x, z); this.fin = fin; this.capFin = cap; }
  arrete() { this.route = []; this.fin = null; }
  avance(dt, manche) {                                                            // manche : [dx, dz] au sol, longueur 0 à 1, ou null
    let but = 0, dir = null; if (manche) { this.arrete(); but = Math.hypot(...manche) * 1.7; dir = Math.atan2(manche[0], manche[1]); }
    else if (this.route.length) { const [x, z] = this.route[0], d = Math.hypot(x - this.pos.x, z - this.pos.z); if (d < (this.route.length > 1 ? .16 : .05)) { this.route.shift(); if (!this.route.length) { const f = this.fin; this.fin = null; this.virage = this.capFin; f?.(); } } else { but = Math.min(1.6, .35 + d * 2.4 + (this.route.length > 1 ? 1 : 0)); dir = Math.atan2(x - this.pos.x, z - this.pos.z); } }
    if (dir !== null && but > .05) { this.virage = null; const e = ecart(dir, this.cap); this.cap += e * (1 - Math.exp(-dt * 9)); but *= Math.max(.15, Math.cos(Math.min(1.4, Math.abs(e)))); } else if (this.virage != null) { const e = ecart(this.virage, this.cap); this.cap += e * (1 - Math.exp(-dt * 6)); if (Math.abs(e) < .02) this.virage = null; }
    this.vit += (but - this.vit) * (1 - Math.exp(-dt * (but ? 7 : 12))); if (this.vit > .02) { const px = Math.sin(this.cap) * this.vit * dt, pz = Math.cos(this.cap) * this.vit * dt, { x, z } = this.pos, ok = this.libre || !manche; if (ok || libre(x + px, z + pz)) { this.pos.x += px; this.pos.z += pz; } else if (libre(x + px, z)) this.pos.x += px; else if (libre(x, z + pz)) this.pos.z += pz; else this.vit *= .8; }
    if (this.vit > .12) { this.joue("marche", .22); this.A.marche.timeScale = Math.max(.55, this.vit / this.allure); } else if (this.geste === "marche") this.joue("repos", .3);
  }
  anime(dt, manche) {
    this.avance(dt, manche); for (const [o, q] of this.tenus ??= []) o.quaternion.copy(q); this.m.update(dt); this.objet.position.copy(this.pos); this.objet.rotation.y = this.cap;
    for (const [o, q, a] of this.poing) o.quaternion.copy(q).multiply(this.qua.setFromEuler(this.eul.set(a[0] * this.sens, a[1] * this.sens, a[2])));     // la main droite serre le manche de la loupe
    // la tête cherche ce qui l'intéresse
    let a = 0, b = 0; if (this.regard) { const d = this.cible.copy(this.regard).sub(this.pos), l = Math.hypot(d.x, d.z), e = ecart(Math.atan2(d.x, d.z), this.cap); if (Math.abs(e) < 1.9 && l > .15) { a = Math.max(-.95, Math.min(.95, e)); b = Math.max(-.5, Math.min(.6, Math.atan2(1.68 - d.y, l))); } } const k = 1 - Math.exp(-dt * 5); this.tete[0] += (a - this.tete[0]) * k; this.tete[1] += (b - this.tete[1]) * k; const { Neck: N, Head: H, UpperChest: U } = this.os; this.tenus = [N, H, U].map((o) => [o, o.quaternion.clone()]); for (const [o, w] of [[N, .4], [H, .5], [U, .12]]) if (o) { o.rotateY(this.tete[0] * w); o.rotateX(this.tete[1] * w); }
    this.cligne -= dt; if (this.cligne < -.13) this.cligne = 1.8 + Math.random() * 3; const c = this.cligne < 0 ? Math.sin((-this.cligne / .13) * π) : 0; for (const o of this.morph) { const d = o.morphTargetDictionary, i = o.morphTargetInfluences; for (const n in d) if (/clignement/i.test(n)) i[d[n]] = c; else if (/sourire/i.test(n)) i[d[n]] += (this.sourire - i[d[n]]) * k; }
  }
}
