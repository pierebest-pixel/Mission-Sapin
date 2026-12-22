// Augustin en temps réel : ses dessins montés en volume, un squelette calculé à chaque image, un visage qui bouge. Repère : x à droite, y vers le but, z en haut.
import * as THREE from '../lib/three.module.js';
import { VERSION } from './version.js';
const π = Math.PI, rad = π / 180, borne = (v, a, b) => Math.max(a, Math.min(b, v)), lisse = t => { t = borne(t, 0, 1); return t * t * (3 - 2 * t); };
const ecart = (a, b) => ((a - b + 180) % 360 + 360) % 360 - 180;
const T0 = [0, .012, 1.716], VC = [0, 90, 180, -90], VT = [0, 27.7, 90, -90, 180];                          // angle de chaque dessin : corps (face, gauche, dos, droite), tête (face, trois quarts, gauche, droite, dos)
const YEUX = [[217.5, 177.5, 21, 8.5], [301, 177.5, 23, 8.5], [183.5, 676, 17, 8], [264, 666, 25, 8], [663, 172.5, 18, 8], [0, 0, 1, 1], [1353, 173, 16, 8], [0, 0, 1, 1], [0, 0, 1, 1], [0, 0, 1, 1]].map(e => new THREE.Vector4(...e));
const MORCEAUX = [[1], [0], [3, 4], [6, 7], [5], [8], [9, 10], [12, 13], [11], [14], [2]];                  // os qui portent chaque morceau du corps
const VERT = `
attribute vec2 uvp; attribute vec4 teinte, os, poids, sorte, visage;
uniform mat4 uOs[15]; uniform float uW[55]; uniform vec3 uDir[11]; uniform vec4 uMine;                    // uMine : bouche ouverte, sourire, sourcils, paupières
varying vec2 vUv; varying vec4 vT; varying vec3 vN, vP; varying vec4 vS; varying float vW, vFace, vAng, vRep;
void main() {
  vec3 p = position / 15000., n = normalize(normal); int part = int(sorte.y + .5), vue = int(sorte.x + .5); float genre = sorte.w; float w = genre > .5 && genre < 1.5 ? 1. : uW[part * 5 + vue];
  vAng = atan(p.x, .02 - p.y); vRep = p.z; vFace = dot(n, uDir[part]);
  if (genre < .5) p -= n * .014 * (1. - w);
  if (genre > 1.5) {
    vec4 m = visage / 255.; float b = uMine.x;
    p.z += -.021 * b * m.x + .0045 * b * m.w + m.y * (.0075 * uMine.y - .003 * b) + m.z * .0065 * uMine.z; p.y += .0035 * b * m.x + .0025 * uMine.y * m.y; p.x += sign(p.x) * m.y * (.0045 * uMine.y - .004 * b);
    p = mix(vec3(0., .02, 1.72) + (p - vec3(0., .02, 1.72)) * vec3(.94, .94, .97), p, w);
  }
  vec4 k = poids / 255.; mat4 M = uOs[int(os.x + .5)] * k.x + uOs[int(os.y + .5)] * k.y + uOs[int(os.z + .5)] * k.z + uOs[int(os.w + .5)] * k.w;
  vec4 q = M * vec4(p, 1.); vP = q.xyz; vN = mat3(M) * n; vUv = uvp / 40.; vT = teinte / 255.; vS = sorte; vW = w; gl_Position = genre > 2.5 && uMine.x > .05 ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * q;
}`;
const FRAG = `
uniform sampler2D tCorps, tTete; uniform vec3 uOeil, uCle; uniform float uBiais[11], uTour, uReflet; uniform vec4 uMine, uYeux[10];
varying vec2 vUv; varying vec4 vT; varying vec3 vN, vP; varying vec4 vS; varying float vW, vFace, vAng, vRep;
void main() {
  vec4 c; float lum = vT.a, d = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); int part = int(vS.y + .5); bool tete = vS.w > 1.5, dessous = vW < .02 + .96 * d; vec2 t = vec2(vUv.x / 1536., 1. - vUv.y / 1024.);
  if (vS.w > .5 && vS.w < 1.5) { c = vec4(pow(vT.rgb, vec3(2.2)), 1.); lum = .12; }
  else if (tete) {
    if (dessous && abs(mod(vAng - uTour + 3.14159265, 6.2831853) - 3.14159265) < 1.0) discard;
    c = texture2D(tTete, t); int v = int(vS.x + .5);
    for (int i = 0; i < 2; i++) {                                                                        // paupières : la peau du dessus descend, bordée d'un trait
      vec4 e = uYeux[v * 2 + i]; vec2 q = (vUv - e.xy) / e.zw; float a = 1. - q.x * q.x; if (a <= 0. || uMine.w < .02) continue;
      float haut = -1.08 * a, bas = .82 * a, bord = mix(haut, bas, uMine.w); if (q.y > haut - .12 && q.y < bord) { vec3 peau = texture2D(tTete, vec2(vUv.x / 1536., 1. - (e.y - e.w * 1.75) / 1024.)).rgb; c.rgb = mix(peau, vec3(.012, .008, .008), smoothstep(bord - .30, bord - .12, q.y)); }
    }
  } else {
    if (dessous) { if (vS.z < 127. || vFace < .05 || part == 0 && vRep > 1.49) discard; } else if (vS.z < 51. && uBiais[part] > 15. && vP.z < 1.4) discard;
    c = texture2D(tCorps, t);
  }
  if (c.a < .5) discard;
  vec3 n = normalize(vN) , o = normalize(uOeil - vP); float cle = max(0., dot(n, uCle) * .62 + .38), ciel = .5 + .5 * n.z, bord = pow(1. - max(0., dot(n, o)), 3.);
  vec3 l = vec3(1., .95, .92) * cle * .95 + mix(vec3(.10, .07, .16), vec3(.20, .22, .36), ciel); vec3 r = vec3(1., .16, .56) * max(0., dot(n, vec3(-.86, .30, .42))) + vec3(.08, .74, 1.) * max(0., dot(n, vec3(.86, .30, .42)));
  if (vS.w > .5 && vS.w < 1.5) r *= .15; vec3 col = c.rgb * mix(l + r * .30, vec3(1.), lum) + r * bord * .10 * (1. - lum);
  gl_FragColor = vec4(col * uReflet, 1.);
  #include <colorspace_fragment>
}`;
// bouche : palais, dents et langue derrière les lèvres
const BOUCHE = `varying vec2 vQ; void main() { vec2 q = vQ; vec3 c = mix(vec3(.09, .008, .012), vec3(.018, .002, .004), smoothstep(.0, .9, abs(q.x))); float arc = q.y + q.x * q.x * .10;
  if (arc > .30 && arc < .86 && abs(q.x) < .82) { float j = abs(fract(q.x * 5.2) - .5); c = vec3(.92, .89, .84) * (.72 + .28 * smoothstep(.30, .55, arc)) * (1. - .30 * smoothstep(.44, .5, j)) * (1. - .55 * q.x * q.x); }
  float l = length((q - vec2(0., -.72)) * vec2(1.25, 1.35)); if (l < .78) c = mix(vec3(.62, .13, .15), vec3(.34, .05, .07), smoothstep(.25, .78, l)) * (1. - .25 * smoothstep(.05, .0, abs(q.x)));
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;

export async function chargePerso(url, pas = () => {}) {
  const lit = n => fetch(new URL(n + '?v=' + VERSION, url)).then(r => { if (!r.ok) throw new Error(n); return r; });
  const brut_ = n => lit(n).then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(b => { pas(); return b; });
  const image = n => new THREE.TextureLoader().loadAsync(new URL(n + '?v=' + VERSION, url).href).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; pas(); return t; });
  const [info, gestes, brut, corps, tete] = await Promise.all([lit('perso.json').then(r => r.json()), lit('gestes.json').then(r => r.json()), brut_('perso.bin'), image('corps.webp'), image('tete.webp')]);
  return new Perso(info, gestes, brut, corps, tete);
}
export class Perso {
  constructor(info, gestes, brut, corps, tete) {
    const TY = { int16: Int16Array, int8: Int8Array, uint16: Uint16Array, uint8: Uint8Array }, g = new THREE.BufferGeometry(), n = info.n;
    for (const [nom, type, k, ou] of info.blocs) g.setAttribute(nom, new THREE.BufferAttribute(new TY[type](brut, ou, n * k), k)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(brut, info.index, info.tri * 3), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.g = gestes; this.J = gestes.J; this.uni = { uOs: { value: Array.from({ length: 15 }, () => new THREE.Matrix4()) }, uW: { value: new Float32Array(55) }, uDir: { value: Array.from({ length: 11 }, () => new THREE.Vector3()) }, uBiais: { value: new Float32Array(11) }, uMine: { value: new THREE.Vector4() }, tCorps: { value: corps }, tTete: { value: tete }, uOeil: { value: new THREE.Vector3() }, uCle: { value: new THREE.Vector3(-.4, -.6, .7).normalize() }, uTour: { value: 0 }, uReflet: { value: 1 }, uYeux: { value: YEUX } };
    this.objet = new THREE.Group(); const m = this.maille = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.uni, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide })); m.frustumCulled = false; this.objet.add(m);
    const [bx, by, bz] = info.bouche, b = new THREE.PlaneGeometry(.058, .040, 16, 4), q = b.attributes.position, uv = b.attributes.uv; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getY(i); q.setXYZ(i, bx + x, by + .0115 + x * x * 27, bz - .011 + z); }
    this.bouche = new THREE.Mesh(b, new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying vec2 vQ; void main() { vQ = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: BOUCHE })); this.bouche.matrixAutoUpdate = false; this.bouche.frustumCulled = false; this.objet.add(this.bouche);
    const P = g.attributes.position, O = g.attributes.os, K = g.attributes.poids; this.sol = info.sol.map(i => [new THREE.Vector3(P.getX(i) / 15000, P.getY(i) / 15000, P.getZ(i) / 15000), [0, 1, 2, 3].map(k => [O.getComponent(i, k), K.getComponent(i, k) / 255]).filter(e => e[1] > 0)]);
    this.A = Array.from({ length: 15 }, () => new THREE.Matrix4()); this.mine = { bouche: 0, sourire: .15, sourcils: 0, yeux: 0 }; this.but = { ...this.mine }; this.cligne = 2; this.prec = null; this.fondu = 1;
  }
  // ——— pose : les mêmes angles que dans l'atelier (degrés)
  static rot(m, x, y, z, ordre) { return m.makeRotationFromEuler(new THREE.Euler(x * rad, y * rad, z * rad, ordre)); }
  pose(p, camera) {
    const A = this.A, L = this.L ??= Array.from({ length: 15 }, () => new THREE.Matrix4()), J = this.J, M = this.tmp ??= new THREE.Matrix4(), rot = Perso.rot;
    L[0].identity(); rot(L[1], p.dos[0], -p.dos[2], p.dos[1], 'ZXY'); rot(L[2], p.cou[0], -p.cou[2], p.cou[1], 'ZXY');
    for (const [i, s, k] of [[3, 1, 'G'], [6, -1, 'D']]) { const b = p['b' + k]; rot(L[i], -b[0], -b[1] * s, b[2] * s, 'ZXY'); rot(L[i + 1], -p['e' + k], 0, 0, 'XYZ'); rot(L[i + 2], -p['m' + k], 0, 0, 'XYZ'); }
    for (const [i, s, k] of [[9, 1, 'G'], [12, -1, 'D']]) { const b = p['c' + k]; rot(L[i], -b[0], -b[1] * s, b[2] * s, 'XYZ'); rot(L[i + 1], p['k' + k], 0, 0, 'XYZ'); rot(L[i + 2], p['p' + k], 0, 0, 'XYZ'); }
    const autour = (R, j) => { const v = new THREE.Vector3(...J[j]).applyMatrix4(R); R.setPosition(J[j][0] - v.x, J[j][1] - v.y, J[j][2] - v.z); return R; };
    const C = autour(rot(M, p.corps[0], -p.corps[2], p.corps[1], 'ZYX'), 0);
    for (let i = 0; i < 15; i++) { autour(L[i], i); A[i].multiplyMatrices(this.g.par[i] < 0 ? C : A[this.g.par[i]], L[i]); }
    let bas = 9; const v = new THREE.Vector3(); for (const [q, w] of this.sol) { let z = 0; for (const [j, k] of w) { const e = A[j].elements; z += k * (e[2] * q.x + e[6] * q.y + e[10] * q.z + e[14]); } if (z < bas) bas = z; }
    const dz = p.saut - bas; for (let i = 0; i < 15; i++) { const e = A[i].elements; e[12] += p.ou[0]; e[13] += p.ou[1]; e[14] += dz; this.uni.uOs.value[i].copy(A[i]); }
    this.bouche.matrix.copy(A[2]); this.x = p.ou[0]; this.y = p.ou[1]; this.haut = p.saut;
    this.tetePos = v.set(...J[2]).applyMatrix4(A[2]).clone(); this.pied = new THREE.Vector3(-.172, -.10, .06).applyMatrix4(A[14]);
  }
  // le dessin le mieux placé pour chaque morceau prend doucement la place du précédent
  regarde(oeil, dt) {
    const U = this.uni, W = U.uW.value, a = 1 - Math.exp(-dt * 32), d = new THREE.Vector3(), c = new THREE.Vector3(), inv = new THREE.Matrix4(); U.uOeil.value.copy(oeil);
    for (let k = 0; k < 11; k++) {
      d.set(0, 0, 0); for (const b of MORCEAUX[k]) { c.set(...this.J[b]).applyMatrix4(this.A[b]); inv.copy(this.A[b]).setPosition(0, 0, 0).transpose(); d.add(c.subVectors(oeil, c).applyMatrix4(inv)); }
      const an = Math.atan2(d.x, -d.y) / rad, V = k === 10 ? VT : VC, avant = this['g' + k] ?? -1; let g = 0; for (let i = 1; i < V.length; i++) if (Math.abs(ecart(an, V[i])) < Math.abs(ecart(an, V[g]))) g = i;
      if (avant >= 0 && Math.abs(ecart(an, V[avant])) < Math.abs(ecart(an, V[g])) + 5) g = avant; this['g' + k] = g; U.uBiais.value[k] = Math.abs(ecart(an, V[g])); U.uDir.value[k].set(Math.sin(an * rad), -Math.cos(an * rad), 0);
      for (let i = 0; i < 5; i++) { const q = k * 5 + i, but = i === g ? 1 : 0; W[q] = this.pret ? W[q] + (but - W[q]) * a : but; if (Math.abs(but - W[q]) < .02) W[q] = but; } if (k === 10) U.uTour.value = V[g] * rad;
    } this.pret = true;
  }
  visage(dt) {
    const m = this.mine, b = this.but, u = this.uni.uMine.value; for (const k in m) m[k] += (b[k] - m[k]) * (1 - Math.exp(-dt * (k === 'bouche' ? 18 : 11))); this.cligne -= dt; if (this.cligne < 0) this.cligne = 2 + Math.random() * 3.2;
    const c = this.cligne < .16 ? Math.sin(this.cligne / .16 * π) : 0; u.set(m.bouche, m.sourire, m.sourcils, borne(Math.max(m.yeux, c), 0, 1)); this.bouche.visible = m.bouche > .05;
  }
  // courbe continue passant par les poses clés : ni arrêt ni à-coup entre deux poses
  geste(nom, u) {
    const K = this.g.clips[nom], n = K.length; u = borne(u, 0, 1); let i = 0; while (i < n - 2 && u >= K[i + 1][0]) i++; const [t0, a] = K[i], [t1, b] = K[i + 1], h = t1 - t0, s = (u - t0) / h, pm = K[i - 1], pp = K[i + 2], boucle = nom === 'respire' || nom === 'sautille', o = {};
    const av = pm ?? (boucle ? [K[n - 2][0] - 1, K[n - 2][1]] : null), ap = pp ?? (boucle ? [1 + K[1][0], K[1][1]] : null), h00 = (1 + 2 * s) * (1 - s) ** 2, h10 = s * (1 - s) ** 2, h01 = s * s * (3 - 2 * s), h11 = s * s * (s - 1);
    const pente = (x0, y0, x1, y1, x2, y2) => { const d0 = (y1 - y0) / (x1 - x0), d1 = (y2 - y1) / (x2 - x1); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); };
    const f = g => { const y0 = g(a), y1 = g(b); if (y0 === y1) return y0; const m0 = av ? pente(av[0], g(av[1]), t0, y0, t1, y1) : 0, m1 = ap ? pente(t0, y0, t1, y1, ap[0], g(ap[1])) : 0; return y0 * h00 + m0 * h * h10 + y1 * h01 + m1 * h * h11; };
    for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((_, j) => f(q => q[k][j])) : f(q => q[k]); return o;
  }
  foulee(u, a, x, y, cap) {                                                                               // un cycle de marche ou de course ; a : ampleur, de 0 à 1
    const s = Math.sin(2 * π * u), c = Math.cos(2 * π * u), f = (s, c) => ({ c: [(6 + 6 * a) + (14 + 26 * a) * s, 0, 2], k: 8 + 14 * a + (26 + 38 * a) * Math.max(0, c) + 10 * a * Math.max(0, -s), p: -5 + (8 + 14 * a) * Math.max(0, -s) }), g = f(s, c), d = f(-s, -c), b = 16 + 26 * a, e = 22 + 60 * a;
    return { ...this.g.zero, corps: [2 + 3 * a, cap, 1.5 * s], ou: [x, y], dos: [4 + 8 * a, (5 + 6 * a) * s, 0], cou: [-3 - 5 * a, -(4 + 5 * a) * s, 0], cG: g.c, kG: g.k, pG: g.p, cD: d.c, kD: d.k, pD: d.p, bG: [-b * s, -14, -8 * a], bD: [b * s, -14, -8 * a], eG: e, eD: e, mG: 0, mD: 0, saut: .055 * Math.abs(c) * a };
  }
  mele(a, b, t) { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, j) => k === 'corps' && j === 1 ? v + ecart(b[k][j], v) * t : v + (b[k][j] - v) * t) : a[k] + (b[k] - a[k]) * t; return o; }
  // enchaîne deux gestes en fondu
  joue(p, dt, duree = .22) { if (this.fondu < 1 && this.depart) { this.fondu = Math.min(1, this.fondu + dt / this.temps); p = this.mele(this.depart, p, lisse(this.fondu)); } this.derniere = p; this.pose(p); }
  change(duree = .22) { this.depart = this.derniere; this.temps = duree; this.fondu = this.derniere ? 0 : 1; }
}
