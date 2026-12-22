// Lyon en lumières, le jeu de rythme de Valérie et Homère : les lumignons arrivent sur la passerelle, chaque note réussie allume des fenêtres.
import { NIVEAUX, REPERE, partition, duree, charger, effets, insister } from "./musique.js";
const ici = (f) => new URL(f, import.meta.url).href, image = async (f) => { const i = new Image(); i.src = ici(f); await i.decode(); return i; };
const L = 1500, H = 2532, FOYER = 2782, HORIZON = 1000, HAUT = 5.2, TOUCHE = 13.4, LOIN = 80, VOIES = [-1.77, -.59, .59, 1.77];      // même caméra que le décor
const COULEURS = ["255,92,58", "255,196,72", "92,226,128", "96,152,255"], pers = (X, d) => [750 + X / d * FOYER, HORIZON + HAUT / d * FOYER];
const FRAPPE = .17, PARFAIT = .075, CLE = "sapin:lettre-lyon";
const CSS = `
.lyon { position: fixed; inset: 0; z-index: 50; overflow: hidden; background: #070a14; color: #fff0d2; font: 17px/1.45 Baskerville, "Libre Baskerville", Georgia, serif; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }
.lyon canvas { position: absolute; top: 0; left: 50%; height: 100%; transform: translateX(-50%); display: block; } .lyon .jeu { width: 100%; left: 0; transform: none; }
.lyon button { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; } .lyon button:focus-visible, .lyon textarea:focus-visible { outline: 3px solid #ffdf9a; outline-offset: 2px; }
.lyon .quitter { position: absolute; z-index: 4; top: calc(10px + env(safe-area-inset-top)); left: 12px; width: 44px; height: 44px; border-radius: 50%; background: #0b1020b8; border: 1px solid #d9a85480; font-size: 20px; line-height: 1; }
.lyon .compte { position: absolute; top: calc(14px + env(safe-area-inset-top)); right: 16px; text-align: right; text-shadow: 0 1px 6px #000; font-variant-numeric: tabular-nums; } .lyon .compte b { display: block; font-size: 25px; line-height: 1; color: #ffd98a; font-weight: 600; } .lyon .compte span { font-size: 14px; }
.lyon .annonce { position: absolute; left: 0; right: 0; top: 60%; text-align: center; font-size: 27px; color: #ffe2a0; text-shadow: 0 2px 14px #000, 0 0 3px #000; pointer-events: none; opacity: 0; transition: opacity .16s; } .lyon .annonce.la { opacity: 1; }
.lyon .panneau { position: absolute; z-index: 3; left: 50%; bottom: calc(6% + env(safe-area-inset-bottom)); width: min(86%, 350px); box-sizing: border-box; transform: translateX(-50%); padding: 24px 22px 22px; text-align: center; background: #0a0f1fee; border: 1px solid #d9a854; box-shadow: 0 0 0 5px #0a0f1fcc, 0 0 0 6px #d9a85466, 0 24px 60px #000a; }
.lyon .panneau h1 { margin: 0 0 8px; font-size: 28px; line-height: 1.12; font-weight: 600; color: #ffdf9a; text-wrap: balance; } .lyon .panneau p { margin: 0 0 18px; text-wrap: pretty; } .lyon .action { min-height: 50px; width: 100%; padding: 12px 18px; color: #2a1206 !important; background: linear-gradient(#ffe0a0, #dda24a) !important; font-weight: 700 !important; font-size: 19px !important; } .lyon .action:disabled { filter: saturate(.3) brightness(.7); } .lyon [hidden] { display: none !important; }
.lyon .courrier { position: absolute; inset: 0; z-index: 3; overflow-y: auto; touch-action: pan-y; background: #05081099; padding: calc(60px + env(safe-area-inset-top)) 0 calc(24px + env(safe-area-inset-bottom)); animation: lyon-ouvre .9s ease-out; } @keyframes lyon-ouvre { from { opacity: 0; } }
.lyon .lettre { --l: max(290px, min(94vw, 420px, (100vh - 222px) * .682)); position: relative; box-sizing: border-box; width: var(--l); aspect-ratio: 900 / 1320; margin: 0 auto; padding: calc(var(--l) * .215) calc(var(--l) * .195) 0; color: #3a2110; background: center / 100% 100% no-repeat; animation: lyon-deplie 1.1s cubic-bezier(.2, .8, .2, 1); transform-origin: 50% 0; } @keyframes lyon-deplie { from { transform: perspective(900px) rotateX(-70deg) translateY(-30px); } }
.lyon .lettre h1 { margin: 0 0 6px; font: 400 calc(var(--l) * .066)/1.25 "Snell Roundhand", "Savoye LET", "Segoe Script", cursive; color: #7c1712; text-align: center; white-space: nowrap; } .lyon .lettre p { margin: 0 0 calc(var(--l) * .02); font-size: max(14.5px, var(--l) * .043); line-height: 1.35; text-align: center; } .lyon .lettre textarea { box-sizing: border-box; width: 100%; height: calc(var(--l) * .087 * 5); resize: none; padding: 0 6px; border: 0; border-radius: 0; color: #1d2b57; background: repeating-linear-gradient(#0000 0 calc(var(--l) * .087 - 1px), #7a4a2255 calc(var(--l) * .087 - 1px) calc(var(--l) * .087)) local; font: calc(var(--l) * .054)/calc(var(--l) * .087) "Bradley Hand", "Noteworthy", "Segoe Print", cursive; -webkit-user-select: text; user-select: text; touch-action: auto; } .lyon .lettre textarea::placeholder { color: #7a4a2299; }
.lyon .lettre .signe { white-space: nowrap; font: 400 calc(var(--l) * .058)/1.2 "Snell Roundhand", "Savoye LET", "Segoe Script", cursive; text-align: right; } .lyon .envoi { width: min(86vw, 350px); margin: 14px auto 0; text-align: center; } .lyon .envoi p { min-height: 1.4em; margin: 10px 0 0; text-shadow: 0 1px 6px #000; } .lyon .rentrer { min-height: 44px; padding: 8px 14px; text-decoration: underline; text-underline-offset: 4px; }
@media (prefers-reduced-motion: reduce) { .lyon .courrier, .lyon .lettre { animation: none; } }`;
export function jouer(fin) {
  const R = document.createElement("section"); R.className = "lyon"; R.setAttribute("aria-label", "Lyon en lumières");
  R.innerHTML = `<style>${CSS}</style><canvas class="fond" width="${L}" height="${H}" aria-hidden="true"></canvas><canvas class="jeu" aria-hidden="true"></canvas><button class="quitter" aria-label="Quitter">✕</button><div class="compte" hidden><b>0</b><span>fenêtres</span></div><div class="annonce" role="status"></div><div class="panneau" role="dialog" aria-live="polite"><h1></h1><p></p><button class="action"></button></div>`;
  document.body.append(R); const $ = (s) => R.querySelector(s), fond = $(".fond").getContext("2d"), toile = $(".jeu"), x = toile.getContext("2d"), calme = matchMedia("(prefers-reduced-motion: reduce)").matches, stop = new AbortController(), ecoute = (o, e, f) => o.addEventListener(e, f, { signal: stop.signal });
  let vivant = true, gagne = false, ctx, gain, analyse, spectre, sources = [], images, fenetres = [], musiques, bruits, W = 0, HH = 0, dpr = 1, k = 1, dx = 0, partie = null, essais = 0, minuteur, rafale = [], reveils = [], allumees = 0, frappes = [-9, -9, -9, -9], halos;
  const flocons = Array.from({ length: calme ? 0 : 46 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.7, v: .02 + Math.random() * .035, p: Math.random() * 7 }));
  function taille() { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; HH = innerHeight; toile.width = W * dpr; toile.height = HH * dpr; k = HH / H; dx = W / 2 - 750 * k; }
  function finir() { if (!vivant) return; vivant = false; stop.abort(); clearTimeout(minuteur); sources.forEach((s) => { try { s.stop(); } catch {} }); ctx?.close(); try { if (navigator.audioSession) navigator.audioSession.type = "auto"; } catch {} R.remove(); fin(gagne); }
  const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
  function dire(t, ms = 620) { const a = $(".annonce"); a.textContent = t; a.classList.add("la"); clearTimeout(minuteur); minuteur = setTimeout(() => a.classList.remove("la"), ms); }
  const panneau = (titre, texte, bouton) => new Promise((ok) => { const p = $(".panneau"), b = $(".panneau .action"); p.hidden = false; $(".panneau h1").textContent = titre; $(".panneau p").textContent = texte; b.textContent = bouton; b.disabled = false; b.onclick = () => { p.hidden = true; ok(); }; });
  // ---------- la lumière : on recopie la ville allumée à travers un masque doux
  const pochoir = document.createElement("canvas"), px = pochoir.getContext("2d");
  function eclaire(img, X, Y, rx, ry, force = 1) {
    const w = Math.ceil(rx * 2), h = Math.ceil(ry * 2); if (pochoir.width < w || pochoir.height < h) { pochoir.width = Math.max(w, pochoir.width); pochoir.height = Math.max(h, pochoir.height); } px.globalCompositeOperation = "copy"; const g = px.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(0,0,0,${force})`); g.addColorStop(.45, `rgba(0,0,0,${force * .9})`); g.addColorStop(1, "rgba(0,0,0,0)");
    px.setTransform(rx, 0, 0, ry, rx, ry); px.fillStyle = g; px.fillRect(-1, -1, 2, 2); px.setTransform(1, 0, 0, 1, 0, 0); px.globalCompositeOperation = "source-in"; const e = img.width / L; px.drawImage(img, (X - rx) * e, (Y - ry) * e, w * e, h * e, 0, 0, w, h); fond.drawImage(pochoir, 0, 0, w, h, X - rx, Y - ry, w, h);
  }
  const allume = (img, X, Y, rx, ry) => reveils.push({ img, X, Y, rx, ry, n: 0 });
  function eveiller() { reveils = reveils.filter((r) => { eclaire(r.img, r.X, r.Y, r.rx, r.ry, .34); return ++r.n < 9; }); }
  function fenetre(f, img, large) { const [X, Y, l, h] = f, r = Math.max(l, h) * (large ? 5 : 1.5) + 14; allume(img, X, Y, r, r); if (Y > 760) allume(img, X, 2 * HORIZON - Y + 388, r * 1.2, r * 4); rafale.push({ X, Y, t: performance.now(), g: large ? 1.8 : 1 }); }
  // ---------- son
  function demarrerSon() {
    if (ctx) return ctx.resume(); try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {}                                              // iPhone : on entend même en mode silencieux
    ctx = new (globalThis.AudioContext || globalThis.webkitAudioContext)(); gain = ctx.createGain(); analyse = ctx.createAnalyser(); analyse.fftSize = 256; analyse.smoothingTimeConstant = .72; spectre = new Uint8Array(analyse.frequencyBinCount); gain.connect(analyse).connect(ctx.destination); return ctx.resume();
  }
  function effet(q, d, v, ton = 0) { if (!bruits) return; const o = ctx.createBufferSource(), g = ctx.createGain(); o.buffer = bruits.son; o.playbackRate.value = 2 ** (ton / 12); g.gain.value = v; o.connect(g).connect(gain); o.start(0, bruits.debut - REPERE + .5 + q, d); }
  const tinte = (voie, juste) => effet(voie + (juste ? 0 : 4), .95, .4, partie.n.ton);
  const heure = () => partie ? ctx.currentTime - partie.t0 - (ctx.outputLatency || ctx.baseLatency || 0) : 0;                                                    // l'horloge du son, telle qu'on l'entend
  // ---------- une manche
  async function manche(i) {
    const n = NIVEAUX[i], aide = essais > 1, notes = partition(n).filter((_, q) => !aide || q % 2 === 0).map((o) => ({ ...o })), [a, b] = await musiques[i]; if (!vivant) return; await ctx.resume();
    const ordre = i ? [...fenetres].sort(() => Math.random() - .5) : fenetres, m = ctx.createGain(); m.connect(gain); const t0 = ctx.currentTime + .15 - REPERE, s = [a, b].map(({ son, debut }, q) => { const o = ctx.createBufferSource(); o.buffer = son; o.connect(q ? m : gain); o.start(t0 + REPERE + .004, debut + .004); return o; }); sources = s;
    partie = { i, n, notes, t0, m, serie: 0, belle: 0, ok: 0, passe: 0, ordre, vol: i ? 1.75 : 2.1, tol: aide ? .3 : FRAPPE, aide }; $(".compte").hidden = false;
    return new Promise((ok) => { partie.termine = () => { const p = partie; partie = null; ok(p); }; });
  }
  function frapper(voie) {
    const p = partie; if (!p || ctx.state !== "running") return; const t = heure(), note = p.notes.filter((o) => !o.fait && o.voie === voie && Math.abs(o.t - t) < p.tol).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]; if (!note) return void (frappes[voie] = -performance.now());
    const juste = Math.abs(note.t - t) < PARFAIT; note.fait = 1; p.ok++; p.serie++; p.belle = Math.max(p.belle, p.serie); frappes[voie] = performance.now(); tinte(voie, juste); p.m.gain.setTargetAtTime(1, ctx.currentTime, .02); if (p.serie % 10 === 0) dire(`${p.serie} à la suite !`, 900); else if (juste && p.serie % 10 < 8) dire("Parfait", 380);
    const N = p.notes.length, de = Math.floor(p.ordre.length * (p.ok - 1) / N), a = Math.floor(p.ordre.length * p.ok / N); p.ordre.slice(de, a).forEach((f) => fenetre(f, images[p.i + 1], p.i)); if (!p.i) allumees = a; $(".compte b").textContent = p.i ? p.ok : allumees; $(".compte span").textContent = p.i ? "notes" : "fenêtres";
    for (const [part, ...z] of images.monuments) if ((p.ok - 1) / N < part && p.ok / N >= part) { allume(images[p.i + 1], ...z); dire(images.noms[part], 1300); }
  }
  // ---------- dessin
  function dessine(ms) {
    if (!vivant) return; requestAnimationFrame(dessine); if (!images) return; if (reveils.length) eveiller(); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, HH); x.setTransform(dpr * k, 0, 0, dpr * k, dpr * dx, 0);
    const p = partie, t = p ? heure() : 0;
    if (p) { analyse.getByteFrequencyData(spectre); const c = p.i ? "120,92,255" : "255,176,92"; for (let i = 0; i < 23; i++) { const v = spectre[2 + (Math.abs(i - 11) * 1.6 | 0)] / 255, X = 750 + ((i + 1) * 1.78 - 21.36) / 179.3 * FOYER, h = 134 * v * v; if (h < 6) continue; const g = x.createLinearGradient(0, 1040 - h, 0, 1040); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${.62 * v})`); x.fillStyle = g; x.fillRect(X - 9, 1040 - h, 18, h); } }      // les 24 colonnes battent comme un égaliseur
    for (const v of [0, 1, 2, 3]) { const g = x.createLinearGradient(0, HORIZON + 220, 0, 2300), f = Math.max(0, 1 - (ms - Math.abs(frappes[v])) / 380); g.addColorStop(0, `rgba(${COULEURS[v]},0)`); g.addColorStop(.75, `rgba(${COULEURS[v]},${.13 + .34 * f})`); g.addColorStop(1, `rgba(${COULEURS[v]},0)`); x.fillStyle = g; const a = pers(VOIES[v] - .40, LOIN), b = pers(VOIES[v] + .40, LOIN), c = pers(VOIES[v] + .40, 11), d = pers(VOIES[v] - .40, 11); x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.lineTo(...c); x.lineTo(...d); x.fill(); }
    if (p) {
      const battement = Math.max(0, 1 - ((t - .35) * p.n.bpm / 60 % 1) * 2.4);
      for (let v = 0; v < 4; v++) { const f = ms - frappes[v], vif = frappes[v] > 0 && f < 260, [X, Y] = pers(VOIES[v], TOUCHE), T = 262 * (1 + (vif ? .10 * (1 - f / 260) : .018 * battement)); if (vif) halo(v, X, Y - 40, 210 + f, 1 - f / 260); sprite(vif ? v + 4 : v, X, Y, T); }
      for (let q = p.notes.length - 1; q >= 0; q--) {
        const o = p.notes[q], r = o.t - t; if (o.fait || r > p.vol) continue; if (r < -p.tol && !o.rate) { o.rate = 1; p.passe++; p.serie = 0; p.m.gain.setTargetAtTime(.22, ctx.currentTime, .03); } if (r < -.35) { o.fait = 2; continue; }
        const d = TOUCHE + (LOIN - TOUCHE) * r / p.vol; if (d < 9) continue; const [X, Y] = pers(VOIES[o.voie], d), T = 236 * TOUCHE / d, al = Math.min(1, (p.vol - r) * 4) * (o.rate ? Math.max(0, 1 + (r + p.tol) * 5) : 1); if (al <= 0) continue; const [X2, Y2] = pers(VOIES[o.voie], d + 7); x.globalAlpha = al * .55; x.strokeStyle = `rgb(${COULEURS[o.voie]})`; x.lineWidth = T * .10; x.lineCap = "round"; const g = x.createLinearGradient(X, Y, X2, Y2); g.addColorStop(0, `rgba(${COULEURS[o.voie]},.9)`); g.addColorStop(1, `rgba(${COULEURS[o.voie]},0)`); x.strokeStyle = g; x.beginPath(); x.moveTo(X, Y); x.lineTo(X2, Y2); x.stroke(); x.globalAlpha = al; halo(o.voie, X, Y - T * .2, T * .85, .75 * al); x.globalAlpha = al; sprite(o.voie + 4, X, Y, T); x.globalAlpha = 1;
      }
      if (t > duree(p.n) - .3) p.termine();
    }
    rafale = rafale.filter((r) => { const u = (ms - r.t) / 620; if (u >= 1 || u < 0) return u < 0; x.globalAlpha = (1 - u) * .8; const T = 60 * r.g * (1 + u); x.drawImage(halos[1], r.X - T, r.Y - T, 2 * T, 2 * T); x.globalAlpha = 1; return true; });
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = "#e8eeff"; for (const f of flocons) { f.y += f.v / 60; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } x.globalAlpha = .28 + f.r * .2; x.beginPath(); x.arc((f.x + Math.sin(ms / 2600 + f.p) * .02) * W, f.y * HH, f.r, 0, 7); x.fill(); } x.globalAlpha = 1;
  }
  function halo(v, X, Y, r, a) { x.globalAlpha = a; x.drawImage(halos[v], X - r, Y - r, 2 * r, 2 * r); x.globalAlpha = 1; }
  function sprite(c, X, Y, T) { const al = x.globalAlpha; x.globalAlpha = al * .5; x.fillStyle = "#040208"; for (const q of [.50, .44]) { x.beginPath(); x.ellipse(X, Y + T * .05, T * q, T * q * .5, 0, 0, 7); x.fill(); } x.globalAlpha = al; const s = images.objets.width / 4; x.drawImage(images.objets, (c % 4) * s, (c >> 2) * s, s, s, X - T / 2, Y - T * .66, T, T); }
  // ---------- la lettre au Père Noël
  function lettre() {
    gagne = true; $(".compte").hidden = true; const c = document.createElement("div"); c.className = "courrier"; c.innerHTML = `<div class="lettre" role="group" aria-label="Lettre au Père Noël"><h1>Cher Père Noël,</h1><p>Nous avons rallumé tout Lyon, fenêtre par fenêtre. Pour Noël, nous aimerions&nbsp;:</p><textarea maxlength="600" aria-label="Le cadeau que vous voulez" placeholder="Écrivez ici votre cadeau…"></textarea><p class="signe">Valérie et Homère</p></div><div class="envoi"><button class="action">Envoyer la lettre</button><p role="status"></p><button class="rentrer" hidden>Revenir au sapin</button></div>`;
    c.querySelector(".lettre").style.backgroundImage = `url(${ici("lettre.webp")})`; R.append(c); const z = c.querySelector("textarea"), mot = c.querySelector(".envoi p"), rentrer = c.querySelector(".rentrer"); rentrer.onclick = finir; try { z.value = localStorage.getItem(CLE) || ""; z.oninput = () => localStorage.setItem(CLE, z.value); } catch {}
    c.querySelector(".action").onclick = async () => {
      const v = z.value.trim(); if (!v) { mot.textContent = "Écrivez d'abord le cadeau sur la lettre."; return z.focus(); }
      const text = `Cher Père Noël,\n\nNous avons rallumé tout Lyon, fenêtre par fenêtre. Pour Noël, nous aimerions :\n\n${v}\n\nMerci, et bonne tournée !\nValérie et Homère`;
      if (navigator.share) { try { await navigator.share({ title: "Lettre au Père Noël", text }); effet(8, 4.2, .9); mot.textContent = "La lettre est prête à s'envoler. Joyeux Noël !"; rentrer.hidden = false; return; } catch (e) { if (e.name === "AbortError") return void (mot.textContent = "La lettre n'est pas partie. Vous pouvez réessayer."); } }
      try { await navigator.clipboard.writeText(text); mot.textContent = "Lettre copiée : collez-la dans un message."; } catch { z.focus(); z.select(); mot.textContent = "Copiez votre texte, puis collez-le dans un message."; } rentrer.hidden = false;
    };
  }
  // ---------- déroulé
  async function partir() {
    $(".panneau h1").textContent = "Lyon attend sa lumière"; $(".panneau p").textContent = "Touche le lumignon du bas quand la flamme de sa couleur arrive dessus."; const b = $(".panneau .action"); b.textContent = "On accorde le bouzouki…"; b.disabled = true;
    
    const [n, v, c, o, d] = await Promise.all([insister(() => image("nuit.webp")), insister(() => image("ville.webp")), insister(() => image("fete.webp")), insister(() => image("objets.webp")), insister(() => fetch(ici("fenetres.json")).then((r) => r.json()))]); if (!vivant) return;
    halos = COULEURS.map((q) => { const e = document.createElement("canvas"); e.width = e.height = 128; const y = e.getContext("2d"), g = y.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${q},.85)`); g.addColorStop(.3, `rgba(${q},.32)`); g.addColorStop(1, `rgba(${q},0)`); y.fillStyle = g; y.fillRect(0, 0, 128, 128); return e; });
    images = { 0: n, 1: v, 2: c, objets: o, monuments: d.monuments, noms: Object.fromEntries(d.monuments.map((m) => [m[0], m.pop()])) }; fenetres = d.fenetres; fond.drawImage(n, 0, 0, L, H);
    await panneau($(".panneau h1").textContent, $(".panneau p").textContent, "Jouer"); await demarrerSon(); musiques = [charger(ctx, 0), charger(ctx, 1)]; musiques[1].catch(() => {}); effets(ctx).then((e) => bruits = e, () => {}); dire("La musique arrive…", 9000); await musiques[0]; dire("", 0);
    for (let i = 0; i < 2; i++) for (essais = 0; ; essais++) {
      const p = await manche(i); if (!vivant) return; if (p.ok / p.notes.length >= .45 || essais >= 2) { for (let q = 0; q < 14; q++) { fond.globalAlpha = .28; fond.drawImage(images[i + 1], 0, 0, L, H); fond.globalAlpha = 1; await attendre(70); if (!vivant) return; } fond.drawImage(images[i + 1], 0, 0, L, H); if (!i) await panneau("La ville s'éveille !", `${p.ok} notes sur ${p.notes.length}. Maintenant, la grande Fête des Lumières, plus vite !`, "En avant"); break; }
      fond.drawImage(images[i], 0, 0, L, H); allumees = 0; $(".compte b").textContent = 0; await panneau("Encore une fois ?", essais ? "Cette fois, il y a moins de flammes et plus de temps. Tu vas y arriver !" : "Écoute bien le bouzouki : chaque flamme tombe pile sur la musique.", "Rejouer");
    }
    dire("Tout Lyon est illuminé !", 3000); await attendre(calme ? 1500 : 3600); if (vivant) lettre();
  }
  ecoute(R, "pointerdown", (e) => { if (e.target.closest("button, textarea, .panneau, .courrier")) return; e.preventDefault(); if (e.clientY < HH * .45) return; const X = (e.clientX - dx) / k; let v = 0, m = 1e9; VOIES.forEach((q, i) => { const g = Math.abs(pers(q, TOUCHE)[0] - X); if (g < m) { m = g; v = i; } }); frapper(v); });
  ecoute(globalThis, "keydown", (e) => { const v = "dfjk".indexOf(e.key.toLowerCase()); if (v >= 0 && !e.repeat && partie) frapper(v); }); ecoute(globalThis, "resize", taille); $(".quitter").onclick = finir;
  ecoute(document, "visibilitychange", async () => { if (!ctx || !vivant || !partie || !document.hidden) return; await ctx.suspend(); if (!vivant) return; await panneau("Petite pause", "La musique t'attend.", "Reprendre"); await ctx.resume(); });
  taille(); requestAnimationFrame(dessine); partir().catch((e) => { console.error(e); if (!vivant) return; $(".panneau p").textContent = "Lyon n'a pas pu s'ouvrir. Vérifie la connexion, puis réessaie."; const b = $(".panneau .action"); b.textContent = "Revenir au sapin"; b.disabled = false; b.onclick = finir; });
}
