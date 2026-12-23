// Les trois suspects, les six indices et le tirage : chaque indice désigne DEUX suspects, trois indices bien choisis n'en laissent qu'un.
export const melange = (T) => { T = [...T]; for (let i = T.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; } return T; };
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
export const BAVARDS = { armure: "L'armure : vide. Elle jure qu'elle est au régime.", pendule: "La pendule : elle a tout vu, mais elle ne donne que l'heure.", telephone: "Le téléphone : occupé. Comme toujours.", tableau: "Le tableau : il penche un peu. Il cache quelque chose ?", boite: "La boîte : vide ! Il reste un seul chocolat. Le voleur a des remords." };
