// Le rythme et les sons du jeu. L'instrumentale est originale : composée puis jouée par de vrais instruments enregistrés (atelier/lyon_musique.py), en deux pistes (la base, et le bouzouki qui s'efface quand on rate).
// Une mesure = 16 pas. Chiffres : les touches 1 à 4 ; a = 1+4, b = 2+3, c = 1+3, d = 2+4.
export const NIVEAUX = [
  { bpm: 72, ton: 0, notes: ["", "", "1.......3.......", "2.......4.......", "1.....3.2.......", "4.....2.3.......", "1...3...2...4...", "4...2...3...1...", "1..2....3...4...", "4..3....2...1...", "1..2..3.4.......", "4..3..2.1.......", "1...2.3.4...3...", "4...3.2.1...2...", "1..2..3.4...2.1.", "a..............."] },
  { bpm: 78, ton: 2, notes: ["", "1..2..3.4...3.2.", "4..3..2.1...2.3.", "1...2...3.4.3.2.", "4...3...2.1.2.3.", "1..23.4.3...2.1.", "4..32.1.2...3.4.", "1.2.3.4.4.3.2.1.", "a.......b.......", "a...b...a...b...", "1..2..3.4..3..2.", "4..3..2.1..2..3.", "1..23.4.1..23.4.", "4..32.1.4..32.1.", "c...d...c...d...", "1.2.3.4.3.2.1.2.", "a..............."] }];
const DOUBLES = { a: [0, 3], b: [1, 2], c: [0, 2], d: [1, 3] };
export function temps(n, mesure, pas) { return .35 + (mesure * 16 + pas) * 15 / n.bpm; }
export const partition = (n) => n.notes.flatMap((m, i) => [...m].flatMap((c, p) => c === "." ? [] : (DOUBLES[c] || [c - 1]).map((voie) => ({ t: temps(n, i, p), voie }))));
export const duree = (n) => temps(n, n.notes.length, 0) + .6;
// Un clic inaudible est gravé à REPERE secondes : on le retrouve pour effacer le retard, variable, que chaque navigateur ajoute en décodant.
export const REPERE = .05;
// Une connexion capricieuse ne doit pas bloquer le jeu : quatre tentatives.
export async function insister(f) { for (let i = 0; ; i++) try { return await f(); } catch (e) { if (i > 2) throw e; await new Promise((ok) => setTimeout(ok, 700 * (i + 1))); } }
async function piste(ctx, nom) {
  const son = await ctx.decodeAudioData(await insister(() => fetch(new URL(nom, import.meta.url)).then((r) => { if (!r.ok) throw new Error(nom + " " + r.status); return r.arrayBuffer(); }))), d = son.getChannelData(0); let i = 0;
  for (let q = 0, fin = .25 * son.sampleRate; q < fin; q++) if (Math.abs(d[q]) > Math.abs(d[i])) i = q;
  return { son, debut: i / son.sampleRate };                                     // « debut » correspond à REPERE
}
export const charger = (ctx, n) => Promise.all([piste(ctx, `base${n + 1}.m4a`), piste(ctx, `chant${n + 1}.m4a`)]);
export const effets = (ctx) => piste(ctx, "sons.m4a");                           // une note par seconde dès .5 s : quatre parfaites, quatre justes, puis l'envol de la lettre
