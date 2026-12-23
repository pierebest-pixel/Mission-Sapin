// vérifie que chaque partie est loyale : trois indices, un seul coupable possible.  node manoir/deduction.test.mjs
import { readFileSync } from "node:fs"; import assert from "node:assert";
const s = readFileSync(new URL("./jeu2d.js", import.meta.url), "utf8").replace(/^import.*$/gm, ""), { SUSPECTS, INDICES, tirage } = await import("data:text/javascript;base64," + Buffer.from(s.replace(/import\.meta\.url/g, "'file:///x'")).toString("base64")); const vus = new Set();
for (let i = 0; i < 3000; i++) { const p = tirage(), r = Object.keys(SUSPECTS).filter((n) => p.indices.every((k) => INDICES[k].ou.includes(n))); assert.deepEqual(r, [p.coupable]); assert.equal(new Set(p.indices).size, 3); for (const n of Object.keys(SUSPECTS)) if (n !== p.coupable) assert(p.indices.some((k) => !INDICES[k].ou.includes(n))); vus.add(p.coupable + [...p.indices].sort()); }
assert.equal(vus.size, 12); console.log("enquête loyale : 12 affaires différentes");
