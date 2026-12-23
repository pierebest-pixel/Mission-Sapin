// Le mystère de Sombreneige : l'enquête d'Astra en 3D ; l'ancienne version en images prend le relais si le téléphone ne sait pas l'afficher.
export const jouer = (fin) => import("./trois/jeu.js").then((m) => m.jouer(fin)).catch((e) => { console.error(e); return import("./jeu2d.js").then((m) => m.jouer(fin)); });
