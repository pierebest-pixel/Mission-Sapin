// vérifie que chaque partie est loyale (trois indices, un seul coupable possible) et que chaque indice et suspect est à portée d'Astra.  node manoir/trois/enquete.test.mjs
import assert from "node:assert"; import { SUSPECTS, INDICES, tirage } from "./textes.js"; import { LIEUX, PLACES } from "./jeu.js"; import { chemin, libre, gens } from "./astra.js";
const vus = new Set(), noms = Object.keys(SUSPECTS);
for (let i = 0; i < 3000; i++) { const p = tirage(); assert.deepEqual(noms.filter((n) => p.indices.every((k) => INDICES[k].ou.includes(n))), [p.coupable]); assert.equal(new Set(p.indices).size, 3); vus.add(p.coupable + [...p.indices].sort()); }
assert.equal(vus.size, 12);
for (const [x, z] of Object.values(PLACES)) gens.push([x, z, .30]);
for (const [n, l] of Object.entries(LIEUX)) { assert(libre(...l.pied), n + " : place occupée"); const f = chemin(0, 8.1, ...l.pied).at(-1); assert(f && Math.hypot(f[0] - l.pied[0], f[1] - l.pied[1]) < .02, n + " : hors d'atteinte"); assert(Math.hypot(l.p[0] - l.pied[0], l.p[2] - l.pied[1]) < 1.25, n + " : trop loin pour le bouton"); }
console.log("enquête loyale : 12 affaires, tous les indices à portée");
