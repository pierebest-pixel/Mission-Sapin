// Musique et bruits joués par de vrais instruments enregistrés (atelier/augustin_musique.py). Ici on ne fait que les lancer.
const FIN = 65.33474, DEBUT = .25;
const BRUITS = { frappe: [.1, .8], but: [1, 3.2], arret: [4.3, 1.6], poteau: [6, 2.2], rate: [8.3, 1.7], rebond: [10.1, .5], lent: [10.7, 1.8], ouvre: [12.6, 6.6] };
const charge = n => fetch(new URL(n, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);

export class Son {
  constructor() { this.fichiers = [charge('bruits.mp3'), charge('musique.mp3')]; }
  demarre() {
    if (this.c) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(); c.resume();
    this.sortie = c.createGain(); this.sortie.connect(c.destination); this.voile = c.createBiquadFilter(); this.voile.type = 'lowpass'; this.voile.frequency.value = 18000; this.mus = c.createGain(); this.mus.gain.value = .55; this.voile.connect(this.mus).connect(this.sortie);
    const lit = async p => { const b = await p; return b && this.c === c ? new Promise(ok => c.decodeAudioData(b, ok, () => ok(null))) : null; };
    lit(this.fichiers[0]).then(b => { this.b = b; });
    lit(this.fichiers[1]).then(b => { if (!b || this.c !== c) return; const s = this.piste = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = DEBUT; s.loopEnd = FIN; s.connect(this.voile); s.start(0, DEBUT); });
  }
  joue(n, g = 1) { if (!this.b || !this.c) return null; const [d, l] = BRUITS[n], s = this.c.createBufferSource(), v = this.c.createGain(); s.buffer = this.b; v.gain.value = g; s.connect(v).connect(this.sortie); s.start(0, d, l); return s; }
  // au ralenti, l'orchestre ralentit lui aussi, comme un disque qu'on retient du doigt
  lent(oui) { if (!this.c) return; const t = this.c.currentTime, d = oui ? .3 : .16, va = (p, v) => { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + d); }; va(this.voile.frequency, oui ? 1300 : 18000); if (this.piste) va(this.piste.playbackRate, oui ? .5 : 1); if (oui) this.joue('lent', .8); }
  baisse(d) { const p = this.mus.gain, t = this.c.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(.26, t + .08); p.setValueAtTime(.26, t + d); p.linearRampToValueAtTime(.55, t + d + .7); }
  frappe() { this.joue('frappe'); } arret() { this.joue('arret'); } poteau() { this.joue('poteau'); } rate() { this.joue('rate'); } rebond() { this.joue('rebond', .8); }
  but() { if (this.joue('but')) this.baisse(1.5); }
  ouvre() { if (this.joue('ouvre')) this.baisse(6); }
  dort() { this.c?.suspend(); } reveille() { this.c?.resume(); }
  ferme() { this.c?.close(); this.c = null; }
}
