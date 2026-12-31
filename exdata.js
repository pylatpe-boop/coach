// Lot 1 d'exercices. Poses vues de profil (x vers l'avant, y vers le bas, sol à 212),
// complétées par les écartements latéraux en mètres : hx (mains), fx (pieds).
(() => {
  const L = Exercises.LIST;
  const P = (b, m) => ({ ...b, ...m });
  const st = { h: [120, 121], t: -88, f: [120, 212] };
  const sq = { h: [92, 170], t: -55, f: [120, 212] };
  const hg = { h: [95, 135], t: -25, f: [120, 212] };
  const ly = { h: [130, 207], t: 180, f: [178, 212] };
  const bench = { h: [130, 172], t: 180, f: [180, 212] };
  const seat = { h: [105, 162], t: -90, f: [155, 212] };
  const quad = { h: [95, 170], t: 0, f: [50, 208] };
  const prone = { h: [110, 208], t: 0, f: [18, 209] };
  const plankA = { h: [125, 176], t: -22, hand: [178, 212], f: [40, 212] };
  const plankB = { h: [131, 199], t: -7, hand: [178, 212], f: [40, 212] };

  const TEXT = {
    Jambes: ["Inspirez en descendant, soufflez en remontant.", "Dos neutre, pieds bien à plat, genoux dans l'axe des pieds.", ["Genoux qui rentrent", "Dos qui s'arrondit"]],
    Poussée: ["Soufflez en poussant.", "Ventre serré, poignets droits.", ["Cambrer le dos", "Amplitude non contrôlée"]],
    Tirage: ["Soufflez en tirant.", "Épaules basses, buste stable.", ["Hausser les épaules", "S'aider d'un élan"]],
    Tronc: ["Respirez sans bloquer.", "Bas du dos contrôlé, nuque longue.", ["Tirer sur la nuque", "Aller trop vite"]],
    Cardio: ["Respirez à un rythme régulier.", "Appuis souples, buste gainé.", ["Retomber lourdement", "Rythme impossible à tenir"]],
    Mobilité: ["Respirez lentement, relâchez à chaque expiration.", "Restez dans une amplitude confortable.", ["Forcer en donnant des à-coups", "Bloquer la respiration"]]
  };
  // cat, équipement, [id, nom, muscles, images, consignes, options]
  const add = (cat, eq, list) => list.forEach(([id, name, muscles, frames, how, o]) => L.push({
    id, name, muscles, frames, how: how.split("|"), cat, eq, labels: frames.length > 1 ? ["Départ", "Effort", "Retour", "Autre côté"].slice(0, frames.length) : ["Position"],
    breath: TEXT[cat][0], posture: TEXT[cat][1], errors: TEXT[cat][2], tip: "Commencez léger et augmentez seulement si le mouvement reste propre.",
    legs: cat === "Jambes", kb: eq === "kb", band: eq === "band", ...o }));
  const pair = (a, b) => [a, b];
  const hold = a => [a, P(a, { h: [a.h[0], a.h[1] - 1] })];

  // Jambes
  const squatArm = (arm, m) => pair(P(st, { arm, ...m }), P(sq, { arm, ...m }));
  const hinge = (m) => pair(P(st, { arm: [90, 61], ...m }), P(hg, { arm: [90, 61], ...m }));
  const lunge = (arm, m) => pair(P(st, { arm, ...m }), P(st, { h: [98, 168], t: -86, arm, f: [128, 212], f2: [45, 210], ...m }));
  add("Jambes", "body", [
    ["sumosquat", "Squat sumo", "Cuisses, adducteurs, fessiers", squatArm([20, 30], { fx: .36 }), "Pieds très écartés, pointes ouvertes.|Descendez entre les jambes.|Poussez pour remonter."],
    ["jumpsquat", "Squat sauté", "Cuisses, fessiers, explosivité", [P(sq, { arm: [100, 58] }), P(st, { h: [120, 100], arm: [-70, 61], f: [120, 192] })], "Descendez en demi-squat.|Sautez vers le haut.|Réceptionnez en souplesse.", { speed: 650 }],
    ["splitsquat", "Squat fendu", "Cuisses, fessiers", pair(P(st, { h: [95, 138], arm: [95, 60], f: [135, 212], f2: [55, 212] }), P(st, { h: [95, 172], arm: [95, 60], f: [135, 212], f2: [55, 210] })), "Placez un pied devant, un derrière.|Descendez à la verticale.|Remontez sans bouger les pieds."],
    ["revlunge", "Fente avant", "Cuisses, fessiers, équilibre", pair(P(st, { arm: [95, 60] }), P(st, { h: [125, 168], arm: [95, 60], f: [165, 212], f2: [80, 210] })), "Faites un grand pas devant.|Descendez jusqu'à un angle confortable.|Repoussez pour revenir."],
    ["sidelunge", "Fente latérale", "Cuisses, adducteurs, fessiers", pair(P(st, { arm: [15, 35] }), P(st, { h: [105, 165], t: -65, arm: [15, 35], fx: .55 })), "Faites un grand pas sur le côté.|Asseyez-vous sur cette jambe.|Revenez au centre."],
    ["stepup", "Montée sur support", "Cuisses, fessiers", pair(P(st, { arm: [95, 60], f: [150, 182], f2: [110, 212] }), P(st, { h: [150, 92], arm: [95, 60], f: [150, 182], f2: [145, 180] })), "Posez un pied sur un support stable.|Montez en poussant sur ce pied.|Redescendez lentement.", { prop: "box" }],
    ["calf", "Montée sur pointes", "Mollets", pair(P(st, { arm: [92, 60] }), P(st, { h: [120, 111], arm: [92, 60], f: [120, 202] })), "Debout, pieds largeur de hanches.|Montez sur la pointe des pieds.|Redescendez lentement."],
    ["goodmorning", "Good morning", "Arrière des cuisses, fessiers, bas du dos", pair(P(st, { arm: [-150, 16] }), P(hg, { arm: [-150, 16] })), "Mains derrière la tête.|Reculez les hanches, dos droit.|Redressez-vous."],
    ["hipthrust", "Hip thrust au sol", "Fessiers", pair(P(ly, { hand: [131, 213] }), P(ly, { h: [128, 175], t: 152, hand: [133, 213] })), "Allongé, pieds à plat.|Levez le bassin.|Serrez les fessiers puis redescendez."],
    ["singlebridge", "Pont sur une jambe", "Fessiers, arrière des cuisses", pair(P(ly, { hand: [131, 213], f2: [215, 180] }), P(ly, { h: [128, 178], t: 153, hand: [133, 213], f2: [215, 140] })), "Une jambe tendue, l'autre pied au sol.|Levez le bassin sans le tourner.|Redescendez."],
    ["wallsit", "Chaise contre un mur", "Cuisses", hold(P(st, { h: [80, 166], t: -90, arm: [20, 40] })), "Dos contre un mur.|Descendez comme sur une chaise.|Tenez la position.", { hold: true }]
  ]);
  add("Jambes", "db", [
    ["dbsquat", "Squat avec haltères", "Cuisses, fessiers", squatArm([90, 60], { hx: .3 }), "Un haltère dans chaque main.|Descendez, bras le long du corps.|Remontez."],
    ["dblunge", "Fente arrière avec haltères", "Cuisses, fessiers", lunge([90, 60], { hx: .3 }), "Haltères le long du corps.|Reculez un pied et descendez.|Revenez et alternez."],
    ["dbrdl", "Soulevé de terre jambes semi-tendues haltères", "Arrière des cuisses, fessiers", hinge({ hx: .2 }), "Haltères devant les cuisses.|Reculez les hanches.|Redressez-vous."],
    ["dbcalf", "Mollets avec haltères", "Mollets", pair(P(st, { arm: [92, 60], hx: .3 }), P(st, { h: [120, 111], arm: [92, 60], f: [120, 202], hx: .3 })), "Haltères le long du corps.|Montez sur les pointes.|Redescendez."]
  ]);
  add("Jambes", "bar", [
    ["backsquat", "Squat barre", "Cuisses, fessiers, gainage", squatArm([140, 22], { hx: .42 }), "Barre posée sur le haut du dos.|Descendez en contrôlant.|Poussez dans le sol.", { tip: "Utilisez un rack avec des sécurités." }],
    ["frontsquat", "Front squat", "Cuisses, gainage", squatArm([5, 16], { hx: .24 }), "Barre devant, sur les épaules.|Coudes hauts, descendez.|Remontez.", { tip: "Utilisez un rack avec des sécurités." }],
    ["barrdl", "Soulevé de terre roumain", "Arrière des cuisses, fessiers", hinge({ hx: .24 }), "Barre devant les cuisses.|Reculez les hanches, barre proche.|Redressez-vous."],
    ["bardl", "Soulevé de terre barre", "Dos, fessiers, cuisses", pair(P(st, { h: [95, 160], t: -32, hand: [146, 190], hx: .28 }), P(st, { hand: [128, 122], hx: .28 })), "Barre au-dessus du milieu des pieds.|Gainez puis poussez le sol.|Redescendez avec contrôle."],
    ["barlunge", "Fente arrière barre", "Cuisses, fessiers", lunge([140, 22], { hx: .42 }), "Barre sur le haut du dos.|Reculez un pied et descendez.|Revenez."],
    ["barthrust", "Hip thrust barre", "Fessiers", pair(P(ly, { hand: [128, 190], hx: .3 }), P(ly, { h: [128, 176], t: 153, hand: [128, 162], hx: .3 })), "Barre posée sur le bassin, protégée.|Levez les hanches.|Redescendez."]
  ]);
  add("Jambes", "kb", [
    ["kbsumodl", "Soulevé de terre sumo", "Fessiers, adducteurs, dos", pair(P(st, { h: [95, 160], t: -38, hand: [130, 190], fx: .34, hx: 0 }), P(st, { hand: [128, 122], fx: .34, hx: 0 })), "Pieds larges, kettlebell au centre.|Saisissez-la dos droit.|Redressez-vous."],
    ["kblunge", "Fente avec kettlebell", "Cuisses, fessiers", lunge([48, 30], { hx: .02 }), "Kettlebell contre la poitrine.|Reculez un pied et descendez.|Revenez."]
  ]);
  add("Jambes", "band", [
    ["bandsquat", "Squat à l'élastique", "Cuisses, fessiers", squatArm([20, 14], {}), "Debout sur l'élastique, mains aux épaules.|Descendez.|Remontez contre la résistance.", { anchor: [120, 220] }]
  ]);
  add("Jambes", "machine", [
    ["legpress", "Presse à cuisses", "Cuisses, fessiers", pair(P(seat, { h: [80, 175], t: -125, hand: [95, 180], f: [128, 140] }), P(seat, { h: [80, 175], t: -125, hand: [95, 180], f: [158, 120] })), "Pieds sur la plateforme.|Poussez sans verrouiller les genoux.|Revenez lentement.", { equip: "Presse à cuisses", prop: "seat" }],
    ["legext", "Leg extension", "Avant des cuisses", pair(P(seat, { hand: [100, 170], f: [150, 205] }), P(seat, { hand: [100, 170], f: [195, 165] })), "Assis, chevilles sous le coussin.|Tendez les jambes.|Redescendez lentement.", { equip: "Machine à quadriceps", prop: "seat" }],
    ["legcurl", "Leg curl allongé", "Arrière des cuisses", pair(P(prone, { h: [110, 172], hand: [185, 190] }), P(prone, { h: [110, 172], hand: [185, 190], f: [95, 125] })), "À plat ventre sur la machine.|Ramenez les talons vers les fesses.|Revenez lentement.", { equip: "Machine à ischio-jambiers", prop: "bench" }]
  ]);

  // Poussée
  const press = (m) => pair(P(st, { hand: [141, 72], ...m }), P(st, { hand: [126, 0], ...m }));
  const chest = (base, lo, hi, m) => pair(P(base, { hand: lo, ...m }), P(base, { hand: hi, ...m }));
  const fly = (base, y, m) => pair(P(base, { hand: [72, y - 60], hx: .05, ...m }), P(base, { hand: [72, y - 12], hx: .72, ...m }));
  add("Poussée", "body", [
    ["pushwide", "Pompes larges", "Pectoraux, épaules", [plankA, plankB].map(f => P(f, { hx: .48 })), "Mains plus larges que les épaules.|Descendez la poitrine.|Repoussez."],
    ["pushdiamond", "Pompes serrées", "Triceps, pectoraux", [plankA, plankB].map(f => P(f, { hx: .05 })), "Mains rapprochées sous la poitrine.|Coudes près du corps.|Repoussez."],
    ["pushknee", "Pompes sur les genoux", "Pectoraux, triceps", [P(plankA, { h: [125, 178], f: [62, 190] }), P(plankB, { h: [128, 198], f: [65, 190] })], "Genoux au sol, corps aligné.|Descendez la poitrine.|Repoussez."],
    ["pushincline", "Pompes mains surélevées", "Pectoraux, triceps", [{ h: [122, 150], t: -38, hand: [182, 162], f: [52, 212] }, { h: [130, 170], t: -28, hand: [182, 162], f: [52, 212] }], "Mains sur un support stable.|Descendez vers le support.|Repoussez.", { prop: "box" }],
    ["pushdecline", "Pompes pieds surélevés", "Haut des pectoraux, épaules", [{ h: [122, 160], t: -2, hand: [186, 212], f: [32, 162] }, { h: [126, 180], t: 10, hand: [186, 212], f: [32, 162] }], "Pieds sur un support stable.|Descendez la poitrine.|Repoussez."],
    ["shouldertap", "Planche touche d'épaule", "Gainage, épaules", [plankA, P(plankA, { hand2: [178, 212], hand: [168, 150] }), plankA, P(plankA, { hand: [178, 212], hand2: [168, 150] })], "En position de pompe.|Touchez l'épaule opposée.|Gardez le bassin immobile.", { cat: "Tronc" }]
  ]);
  add("Poussée", "db", [
    ["dbpress", "Développé épaules haltères", "Épaules, triceps", press({ hx: .3 }), "Haltères aux épaules.|Poussez vers le plafond.|Redescendez."],
    ["dblateral", "Élévations latérales", "Épaules", [P(st, { arm: [90, 60], hx: .25 }), P(st, { arm: [8, 12], hx: .78 })], "Haltères le long du corps.|Montez les bras sur les côtés jusqu'aux épaules.|Redescendez lentement."],
    ["dbfront", "Élévations frontales", "Avant des épaules", [P(st, { arm: [90, 60], hx: .2 }), P(st, { arm: [0, 60], hx: .2 })], "Haltères devant les cuisses.|Montez devant jusqu'aux épaules.|Redescendez."],
    ["dbbench", "Développé couché haltères", "Pectoraux, triceps", chest(bench, [82, 150], [70, 112], { hx: .3 }), "Allongé sur le banc.|Poussez au-dessus de la poitrine.|Redescendez.", { prop: "bench", needs: "Banc plat" }],
    ["dbfloor", "Développé au sol haltères", "Pectoraux, triceps", chest(ly, [93, 180], [71, 147], { hx: .3 }), "Allongé, genoux pliés.|Poussez les haltères.|Posez doucement les coudes."],
    ["dbfly", "Écarté couché haltères", "Pectoraux", fly(bench, 172), "Bras presque tendus au-dessus.|Ouvrez en arc.|Refermez.", { prop: "bench", needs: "Banc plat" }],
    ["dbkick", "Kickback triceps", "Triceps", [P(hg, { hand: [142, 133], hx: .24 }), P(hg, { hand: [92, 92], hx: .24 })], "Buste penché, coudes au corps.|Tendez les bras vers l'arrière.|Revenez."],
    ["dbskull", "Extension triceps couché", "Triceps", chest(ly, [46, 184], [70, 147], { hx: .14 }), "Allongé, bras à la verticale.|Pliez les coudes vers la tête.|Tendez."],
    ["dboverext", "Extension nuque haltère", "Triceps", pair(P(st, { hand: [99, 48], hx: 0 }), P(st, { hand: [124, -1], hx: 0 })), "Un haltère à deux mains.|Descendez derrière la tête.|Tendez les bras.", { oneLoad: true }]
  ]);
  add("Poussée", "bar", [
    ["benchpress", "Développé couché barre", "Pectoraux, triceps", chest(bench, [80, 150], [70, 112], { hx: .38 }), "Allongé, barre au-dessus de la poitrine.|Descendez à la poitrine.|Poussez.", { prop: "bench", needs: "Banc plat", tip: "Faites-vous surveiller ou utilisez des sécurités." }],
    ["ohp", "Développé militaire", "Épaules, triceps", press({ hx: .28 }), "Barre aux clavicules.|Poussez au-dessus de la tête.|Redescendez."],
    ["closebench", "Développé couché prise serrée", "Triceps, pectoraux", chest(bench, [86, 152], [70, 112], { hx: .18 }), "Mains largeur d'épaules.|Coudes près du corps.|Poussez.", { prop: "bench", needs: "Banc plat", tip: "Utilisez des sécurités." }],
    ["barfront", "Élévation frontale barre", "Avant des épaules", [P(st, { arm: [88, 60], hx: .22 }), P(st, { arm: [0, 60], hx: .22 })], "Barre devant les cuisses.|Montez à hauteur d'épaules.|Redescendez."]
  ]);
  add("Poussée", "kb", [
    ["kbpushpress", "Push press kettlebell", "Épaules, cuisses", [P(st, { h: [110, 138], hand: [136, 88], hx: .24 }), P(st, { hand: [126, 0], hx: .2 })], "Kettlebell à l'épaule.|Fléchissez légèrement les jambes.|Poussez avec les jambes puis le bras.", { one: true, legs: true }],
    ["thruster", "Thruster kettlebell", "Cuisses, épaules, cardio", [P(sq, { hand: [120, 122], hx: .02 }), P(st, { hand: [128, 0], hx: .02 })], "Charge contre la poitrine.|Descendez en squat.|Remontez et poussez au-dessus de la tête.", { legs: true }]
  ]);
  add("Poussée", "band", [
    ["bandlateral", "Élévations latérales élastique", "Épaules", [P(st, { arm: [90, 60], hx: .25 }), P(st, { arm: [8, 12], hx: .76 })], "Debout sur l'élastique.|Montez les bras sur les côtés.|Redescendez.", { anchor: [120, 220] }],
    ["bandfront", "Élévations frontales élastique", "Avant des épaules", [P(st, { arm: [90, 60] }), P(st, { arm: [0, 60] })], "Debout sur l'élastique.|Montez les bras devant.|Redescendez.", { anchor: [120, 220] }]
  ]);
  add("Poussée", "machine", [
    ["chestmachine", "Développé à la machine", "Pectoraux, triceps", chest(seat, [132, 118], [164, 108], { hx: .32 }), "Dos contre le dossier.|Poussez les poignées.|Revenez.", { equip: "Machine à pectoraux", prop: "seat" }],
    ["pecdeck", "Butterfly (pec deck)", "Pectoraux", [P(seat, { hand: [118, 112], hx: .72 }), P(seat, { hand: [158, 112], hx: .06 })], "Coudes légèrement pliés.|Rapprochez les mains devant.|Ouvrez lentement.", { equip: "Machine à pectoraux", prop: "seat" }]
  ]);
  add("Poussée", "dips", [
    ["dips", "Dips", "Triceps, pectoraux, épaules", [{ h: [116, 138], t: -86, hand: [120, 140], f: [85, 200], hx: .28 }, { h: [112, 164], t: -76, hand: [120, 140], f: [80, 210], hx: .28 }], "En appui bras tendus sur les barres.|Descendez en pliant les coudes.|Repoussez.", { needs: "Barres à dips", prop: "dips" }]
  ]);

  // Tirage
  const row = (lo, hi, m) => pair(P(hg, { hand: lo, ...m }), P(hg, { hand: hi, ...m }));
  const curl = (m) => pair(P(st, { arm: [88, 61], ...m }), P(st, { arm: [25, 21], ...m }));
  const hang = { h: [118, 130], t: -88, hand: [121, 10], f: [100, 205] };
  const top = { h: [108, 84], t: -82, hand: [121, 10], f: [88, 158] };
  add("Tirage", "body", [
    ["revsnow", "Anges inversés au sol", "Haut du dos, arrière des épaules", [P(prone, { hand: [231, 196], hx: .12 }), P(prone, { t: -10, hand: [120, 196], hx: .48 })], "À plat ventre, bras devant.|Balayez les bras vers les hanches.|Revenez."],
    ["prony", "Y à plat ventre", "Bas des trapèzes, épaules", [P(prone, { hand: [230, 208], hx: .3 }), P(prone, { t: -12, hand: [228, 182], hx: .5 })], "Bras en Y devant.|Levez les bras et la poitrine.|Reposez."]
  ]);
  add("Tirage", "pullup", [
    ["pullup", "Tractions pronation", "Dos, biceps", [P(hang, { hx: .38 }), P(top, { hx: .38 })], "Mains plus larges que les épaules.|Tirez la poitrine vers la barre.|Descendez avec contrôle.", { needs: "Barre de traction", prop: "bar" }],
    ["chinup", "Tractions supination", "Biceps, dos", [P(hang, { hx: .2 }), P(top, { hx: .2 })], "Paumes vers vous.|Tirez jusqu'au menton.|Descendez.", { needs: "Barre de traction", prop: "bar" }],
    ["deadhang", "Suspension à la barre", "Avant-bras, épaules", [P(hang, { hx: .25 }), P(hang, { h: [119, 131], hx: .25 })], "Suspendez-vous bras tendus.|Épaules actives.|Tenez.", { hold: true, needs: "Barre de traction", prop: "bar" }],
    ["hangknee", "Relevé de genoux suspendu", "Abdominaux", [P(hang, { hx: .25 }), P(hang, { hx: .25, f: [160, 145] })], "Suspendu à la barre.|Montez les genoux.|Redescendez sans balancer.", { cat: "Tronc", needs: "Barre de traction", prop: "bar" }]
  ]);
  add("Tirage", "db", [
    ["dbrow", "Rowing haltères buste penché", "Dos, biceps", row([150, 160], [118, 126], { hx: .26 }), "Buste penché, dos plat.|Tirez les coudes en arrière.|Redescendez."],
    ["dbcurl", "Curl haltères", "Biceps", curl({ hx: .28 }), "Coudes au corps.|Montez les haltères.|Redescendez lentement."],
    ["hammer", "Curl marteau", "Biceps, avant-bras", curl({ hx: .25 }), "Paumes face à face.|Montez sans bouger les coudes.|Redescendez."],
    ["dbshrug", "Shrugs haltères", "Trapèzes", pair(P(st, { arm: [90, 61], hx: .3 }), P(st, { arm: [90, 53], hx: .3 })), "Bras tendus le long du corps.|Montez les épaules vers les oreilles.|Relâchez."],
    ["dbrear", "Oiseau (élévations buste penché)", "Arrière des épaules", [P(hg, { arm: [90, 60], hx: .2 }), P(hg, { arm: [20, 14], hx: .78 })], "Buste penché.|Ouvrez les bras sur les côtés.|Refermez."],
    ["dbupright", "Tirage menton haltères", "Épaules, trapèzes", [P(st, { hand: [132, 120], hx: .14 }), P(st, { hand: [138, 75], hx: .14 })], "Haltères devant les cuisses.|Montez les coudes, sans dépasser les épaules.|Redescendez."]
  ]);
  add("Tirage", "bar", [
    ["barrow", "Rowing barre", "Dos, biceps", row([150, 160], [120, 128], { hx: .3 }), "Buste penché, dos plat.|Tirez la barre vers le nombril.|Redescendez."],
    ["barcurl", "Curl barre", "Biceps", curl({ hx: .25 }), "Coudes au corps.|Montez la barre.|Redescendez."],
    ["barshrug", "Shrugs barre", "Trapèzes", pair(P(st, { arm: [88, 61], hx: .28 }), P(st, { arm: [88, 53], hx: .28 })), "Barre devant les cuisses.|Montez les épaules.|Relâchez."],
    ["barupright", "Tirage menton barre", "Épaules, trapèzes", [P(st, { hand: [132, 120], hx: .18 }), P(st, { hand: [138, 75], hx: .18 })], "Prise moyenne.|Montez les coudes à hauteur d'épaules.|Redescendez."]
  ]);
  add("Tirage", "kb", [
    ["kbhighpull", "Tirage haut kettlebell", "Épaules, dos, hanches", [P(hg, { h: [95, 145], hand: [135, 180], hx: .02 }), P(st, { hand: [140, 62], hx: .02 })], "Kettlebell à deux mains.|Poussez les hanches.|Tirez les coudes hauts.", { legs: true }],
    ["kbrow2", "Rowing kettlebells deux bras", "Dos, biceps", row([150, 160], [118, 126], { hx: .26 }), "Une kettlebell par main.|Tirez les coudes en arrière.|Redescendez.", { twoLoads: true }]
  ]);
  add("Tirage", "band", [
    ["bandpull", "Écartement d'élastique", "Arrière des épaules, haut du dos", [P(st, { hand: [180, 68], hx: .12 }), P(st, { hand: [132, 66], hx: .76 })], "Élastique tenu devant, bras tendus.|Écartez les mains.|Revenez.", { between: true }],
    ["facepull", "Face pull élastique", "Arrière des épaules, trapèzes", [P(st, { hand: [182, 52], hx: .08 }), P(st, { hand: [128, 40], hx: .36 })], "Élastique fixé à hauteur du visage.|Tirez vers le front, coudes hauts.|Revenez.", { anchor: [228, 45] }],
    ["bandpulldown", "Tirage vertical élastique", "Dos, biceps", [P(st, { hand: [140, 6], hx: .34 }), P(st, { hand: [130, 72], hx: .42 })], "Élastique fixé en hauteur.|Tirez les coudes vers les côtes.|Remontez.", { anchor: [160, -14] }],
    ["bandhammer", "Curl marteau élastique", "Biceps, avant-bras", curl({ hx: .24 }), "Debout sur l'élastique.|Paumes face à face, montez.|Redescendez.", { anchor: [120, 220] }]
  ]);
  add("Tirage", "machine", [
    ["latpull", "Tirage vertical à la poulie", "Dos, biceps", [P(seat, { hand: [118, 44], hx: .42 }), P(seat, { hand: [126, 104], hx: .4 })], "Assis, cuisses calées.|Tirez la barre vers le haut de la poitrine.|Remontez.", { equip: "Poulie", prop: "seat", anchor: [118, -14], oneBar: true }],
    ["cablerow", "Tirage horizontal à la poulie", "Dos, biceps", [P(seat, { hand: [164, 120], hx: .12 }), P(seat, { hand: [116, 138], hx: .14 })], "Dos droit, jambes en appui.|Tirez vers le ventre.|Revenez.", { equip: "Poulie", prop: "seat", anchor: [228, 115] }],
    ["cablepush", "Extension triceps à la poulie", "Triceps", [P(st, { arm: [33, 31] }), P(st, { arm: [84, 61] })], "Coudes au corps.|Tendez les bras.|Remontez.", { equip: "Poulie", anchor: [172, -12], cat: "Poussée" }],
    ["cablecurl", "Curl à la poulie basse", "Biceps", curl({ hx: .2 }), "Face à la poulie basse.|Montez la poignée.|Redescendez.", { equip: "Poulie", anchor: [200, 212] }]
  ]);

  // Tronc
  const back = { h: [130, 207], t: 180, f: [178, 212] };
  add("Tronc", "body", [
    ["crunch", "Crunch", "Abdominaux", [P(back, { arm: [-150, 18] }), P(back, { t: -153, arm: [-110, 18] })], "Allongé, genoux pliés.|Décollez les épaules.|Redescendez."],
    ["situp", "Relevé de buste", "Abdominaux, fléchisseurs de hanche", [P(back, { arm: [-30, 16] }), P(back, { t: -103, arm: [20, 18] })], "Mains sur la poitrine.|Redressez le buste.|Redescendez avec contrôle."],
    ["legraise", "Relevé de jambes", "Bas des abdominaux", [P(back, { hand: [131, 213], f: [220, 200] }), P(back, { hand: [131, 213], f: [142, 117] })], "Allongé, mains le long du corps.|Montez les jambes.|Redescendez sans cambrer."],
    ["reversecrunch", "Crunch inversé", "Bas des abdominaux", [P(back, { hand: [131, 213], f: [170, 160] }), P(back, { h: [125, 192], t: 170, hand: [131, 213], f: [105, 135] })], "Genoux pliés en l'air.|Ramenez les genoux vers la poitrine.|Revenez."],
    ["bicycle", "Crunch bicyclette", "Obliques, abdominaux", [P(back, { t: -160, arm: [-120, 18], f: [155, 165], f2: [218, 190] }), P(back, { t: -160, arm: [-120, 18], f: [218, 190], f2: [155, 165] })], "Épaules décollées.|Amenez un genou, puis l'autre.|Alternez."],
    ["flutter", "Battements de jambes", "Abdominaux", [P(back, { hand: [131, 213], f: [218, 192], f2: [215, 165] }), P(back, { hand: [131, 213], f: [215, 165], f2: [218, 192] })], "Bas du dos plaqué.|Battez des jambes tendues.|Gardez le rythme.", { speed: 500 }],
    ["toetouch", "Touche-pointes allongé", "Haut des abdominaux", [P(back, { arm: [-90, 60], f: [135, 118] }), P(back, { t: -145, arm: [-55, 60], f: [135, 118] })], "Jambes à la verticale.|Montez les mains vers les pieds.|Redescendez."],
    ["russian", "Rotation russe", "Obliques", [{ h: [120, 207], t: -118, hand: [140, 175], f: [185, 210], hx: -.4 }, { h: [120, 207], t: -118, hand: [140, 175], f: [185, 210], hx: .4 }], "Assis, buste incliné en arrière.|Amenez les mains d'un côté.|Puis de l'autre."],
    ["vsit", "Position en V", "Abdominaux", hold({ h: [120, 206], t: -125, arm: [0, 55], f: [190, 150] }), "Assis, penchez le buste.|Levez les jambes.|Tenez.", { hold: true }],
    ["birddog", "Bird dog", "Bas du dos, fessiers, stabilité", [P(quad, { hand: [162, 212] }), P(quad, { hand: [221, 168], hand2: [162, 212], f2: [6, 168] }), P(quad, { hand: [162, 212] }), P(quad, { hand: [162, 212], hand2: [221, 168], f: [6, 168], f2: [50, 208] })], "À quatre pattes.|Tendez un bras et la jambe opposée.|Changez de côté."],
    ["plankhigh", "Planche bras tendus", "Gainage, épaules", [plankA, P(plankA, { h: [125, 175] })], "Mains sous les épaules.|Corps aligné.|Tenez.", { hold: true }],
    ["sideplank", "Planche latérale", "Obliques, hanches", hold({ h: [120, 184], t: -16, hand: [178, 212], hand2: [176, 122], f: [34, 212], hx: 0, fx: 0, narrow: true }), "Sur le côté, en appui sur un coude.|Levez le bassin.|Tenez, puis changez de côté.", { hold: true }],
    ["reverseplank", "Planche inversée", "Fessiers, dos, épaules", hold({ h: [115, 180], t: -164, hand: [60, 212], f: [200, 212] }), "Mains derrière vous.|Levez le bassin.|Tenez.", { hold: true }]
  ]);
  add("Tronc", "kb", [
    ["kbrussian", "Rotation russe kettlebell", "Obliques", [{ h: [120, 207], t: -118, hand: [140, 170], f: [185, 210], hx: -.38 }, { h: [120, 207], t: -118, hand: [140, 170], f: [185, 210], hx: .38 }], "Assis, charge à deux mains.|Passez d'un côté à l'autre.|Gardez le dos droit."],
    ["kbhalo", "Halo kettlebell", "Épaules, gainage", [P(st, { hand: [138, 45], hx: 0 }), P(st, { hand: [122, 32], hx: .28 }), P(st, { hand: [100, 45], hx: 0 }), P(st, { hand: [122, 32], hx: -.28 })], "Charge devant le visage.|Tournez-la autour de la tête.|Changez de sens."]
  ]);
  add("Tronc", "band", [
    ["pallof", "Presse Pallof", "Gainage anti-rotation", [P(st, { hand: [138, 82], hx: 0 }), P(st, { hand: [182, 75], hx: 0 })], "Élastique fixé sur le côté, à la poitrine.|Tendez les bras devant.|Résistez à la rotation.", { sideAnchor: true, anchor: [120, 75] }]
  ]);
  add("Tronc", "wheel", [
    ["abwheel", "Roue abdominale", "Abdominaux, dos, épaules", [{ h: [100, 170], t: -10, hand: [172, 205], f: [55, 208], hx: .12 }, { h: [130, 195], t: -3, hand: [228, 205], f: [55, 208], hx: .12 }], "À genoux, mains sur la roue.|Avancez sans cambrer.|Revenez.", { needs: "Roue abdominale" }]
  ]);

  // Cardio
  add("Cardio", "body", [
    ["jacks", "Jumping jacks", "Cardio, corps entier", [P(st, { arm: [88, 60], hx: .24, fx: .1 }), P(st, { h: [120, 123], arm: [-84, 56], hx: .4, fx: .45 })], "Debout, bras le long du corps.|Écartez jambes et bras en sautant.|Revenez.", { speed: 500, legs: true }],
    ["highknees", "Montées de genoux", "Cardio, cuisses", [P(st, { hand: [150, 80], hand2: [105, 100], f: [145, 165] }), P(st, { hand: [105, 100], hand2: [150, 80], f2: [145, 165] })], "Courez sur place.|Montez haut les genoux.|Balancez les bras.", { speed: 380, legs: true }],
    ["buttkicks", "Talons-fesses", "Cardio, arrière des cuisses", [P(st, { hand: [150, 90], hand2: [108, 108], f: [85, 160] }), P(st, { hand: [108, 108], hand2: [150, 90], f2: [85, 160] })], "Courez sur place.|Ramenez les talons vers les fesses.|Gardez le buste droit.", { speed: 380, legs: true }],
    ["burpee", "Burpee", "Corps entier, cardio", [P(st, { arm: [88, 60] }), { h: [95, 175], t: -30, hand: [165, 212], f: [120, 212] }, plankA, { h: [95, 175], t: -30, hand: [165, 212], f: [120, 212] }, P(st, { h: [120, 100], arm: [-80, 61], f: [120, 192] })], "Posez les mains au sol.|Lancez les pieds en arrière.|Revenez et sautez.", { speed: 600, legs: true }],
    ["skater", "Pas du patineur", "Cuisses, fessiers, cardio", [P(st, { h: [112, 140], t: -65, arm: [20, 40], fx: .1, f2: [80, 190] }), P(st, { h: [112, 140], t: -65, arm: [20, 40], fx: .45, f: [80, 190], f2: [120, 212] })], "Sautez d'un côté à l'autre.|Réceptionnez sur un pied.|Alternez.", { speed: 650, legs: true }],
    ["shadowbox", "Boxe dans le vide", "Cardio, épaules", [P(st, { hand: [182, 62], hand2: [142, 66] }), P(st, { hand: [142, 66], hand2: [182, 62] })], "En garde, genoux souples.|Frappez devant en alternant.|Gardez le ventre serré.", { speed: 420 }],
    ["inchworm", "Chenille (inchworm)", "Corps entier, mobilité", [P(st, { arm: [88, 60] }), { h: [100, 130], t: 40, hand: [160, 212], f: [95, 212] }, plankA, { h: [100, 130], t: 40, hand: [160, 212], f: [95, 212] }], "Posez les mains au sol.|Avancez jusqu'à la planche.|Revenez.", { legs: true }]
  ]);
  add("Cardio", "rope", [["rope", "Corde à sauter", "Mollets, cardio", [P(st, { hand: [136, 118], hx: .36 }), P(st, { h: [120, 112], hand: [136, 118], f: [120, 200], hx: .36 })], "Coudes près du corps.|Sautez bas sur l'avant des pieds.|Tournez avec les poignets.", { needs: "Corde à sauter", speed: 320, legs: true }]]);
  add("Cardio", "machine", [
    ["bike", "Vélo d'appartement", "Cardio, cuisses", [[150, 195], [165, 175], [145, 162], [130, 180]].map((f, i) => ({ h: [95, 135], t: -52, hand: [175, 105], f, f2: [[145, 162], [130, 180], [150, 195], [165, 175]][i], hx: .24 })), "Réglez la selle.|Pédalez à un rythme régulier.|Gardez le buste calme.", { needs: "Vélo d'appartement", prop: "bike", speed: 250, legs: true }],
    ["rower", "Rameur", "Dos, jambes, cardio", [{ h: [125, 190], t: -68, hand: [190, 155], f: [178, 195] }, { h: [85, 190], t: -108, hand: [100, 150], f: [178, 195] }], "Poussez avec les jambes.|Inclinez le buste puis tirez.|Revenez en ordre inverse.", { needs: "Rameur", prop: "rail", anchor: [225, 165], legs: true, oneBar: true }],
    ["treadmill", "Course sur tapis", "Cardio, jambes", [P(st, { hand: [152, 92], hand2: [100, 105], f: [160, 205], f2: [80, 185] }), P(st, { hand: [128, 100], hand2: [125, 100], f: [120, 212], f2: [130, 170] }), P(st, { hand: [100, 105], hand2: [152, 92], f: [80, 185], f2: [160, 205] }), P(st, { hand: [125, 100], hand2: [128, 100], f: [130, 170], f2: [120, 212] })], "Démarrez lentement.|Foulée courte et souple.|Ralentissez avant de descendre.", { needs: "Tapis de course", prop: "rail", speed: 220, legs: true }]
  ]);

  // Mobilité et étirements
  const still = (a) => ({ hold: true, ...a });
  add("Mobilité", "body", [
    ["catcow", "Chat-vache", "Colonne vertébrale", [P(quad, { h: [95, 165], t: -6, hand: [160, 212] }), P(quad, { h: [95, 176], t: 6, hand: [160, 212] })], "À quatre pattes.|Arrondissez le dos.|Puis creusez doucement."],
    ["child", "Posture de l'enfant", "Dos, épaules", hold({ h: [85, 190], t: 8, hand: [205, 212], f: [50, 208] }), "Fesses vers les talons.|Bras devant au sol.|Relâchez.", still()],
    ["cobra", "Cobra", "Abdominaux, colonne", hold({ h: [110, 206], t: -38, hand: [165, 212], f: [18, 209] }), "À plat ventre, mains sous les épaules.|Redressez la poitrine.|Gardez le bassin au sol.", still()],
    ["downdog", "Chien tête en bas", "Arrière des jambes, épaules", hold({ h: [105, 124], t: 40, hand: [180, 212], f: [70, 212] }), "Mains au sol, bassin haut.|Poussez la poitrine vers les cuisses.|Pliez les genoux si besoin.", still()],
    ["hipflexor", "Étirement des fléchisseurs de hanche", "Avant de la hanche", hold({ h: [112, 164], t: -88, hand: [140, 160], f: [155, 212], f2: [55, 208] }), "Un genou au sol.|Avancez le bassin.|Changez de côté.", still({ legs: true })],
    ["hamseated", "Étirement assis des ischio-jambiers", "Arrière des cuisses", hold({ h: [85, 206], t: -30, hand: [172, 192], f: [175, 210] }), "Assis, jambes tendues.|Penchez-vous dos long.|Relâchez.", still({ legs: true })],
    ["quadstretch", "Étirement du quadriceps debout", "Avant de la cuisse", hold(P(st, { hand: [108, 122], hand2: [160, 90], f: [98, 135], f2: [122, 212] })), "Attrapez un pied derrière vous.|Genoux rapprochés.|Changez de côté.", still({ legs: true })],
    ["calfstretch", "Étirement du mollet", "Mollets", hold(P(st, { h: [125, 130], t: -70, arm: [0, 55], f: [155, 212], f2: [70, 212] })), "Mains contre un mur.|Jambe arrière tendue, talon au sol.|Changez de côté.", still({ legs: true })],
    ["glutestretch", "Genou à la poitrine", "Fessiers, bas du dos", hold({ h: [130, 207], t: 180, hand: [125, 165], f: [130, 168], f2: [215, 210] }), "Allongé sur le dos.|Ramenez un genou vers vous.|Changez de côté.", still({ legs: true })],
    ["chestopen", "Ouverture de poitrine", "Pectoraux, épaules", hold(P(st, { hand: [88, 100], hx: .3 })), "Mains jointes ou écartées derrière.|Ouvrez la poitrine.|Respirez.", still()],
    ["shouldercross", "Étirement de l'épaule croisé", "Épaules", hold(P(st, { hand: [155, 68], hand2: [140, 74], hx: -.28 })), "Bras tendu devant la poitrine.|Maintenez-le avec l'autre.|Changez de côté.", still()],
    ["tristretch", "Étirement des triceps", "Triceps, épaules", hold(P(st, { hand: [103, 55], hand2: [112, 36], hx: .04 })), "Main derrière la nuque.|Poussez doucement le coude.|Changez de côté.", still()],
    ["sidebend", "Inclinaison latérale", "Flancs", [P(st, { arm: [-88, 60], hx: .5, lean: -.22 }), P(st, { arm: [-88, 60], hx: .1, lean: .22 })], "Bras au-dessus de la tête.|Penchez-vous d'un côté.|Puis de l'autre."],
    ["armcircle", "Cercles de bras", "Épaules", [P(st, { arm: [90, 60], hx: .28 }), P(st, { arm: [10, 12], hx: .76 }), P(st, { arm: [-88, 60], hx: .28 }), P(st, { arm: [10, 12], hx: .76 })], "Bras tendus.|Dessinez de grands cercles.|Changez de sens."],
    ["hipcircle", "Cercles de hanches", "Hanches, bas du dos", [P(st, { h: [132, 122], arm: [60, 30] }), P(st, { arm: [60, 30], lean: .14 }), P(st, { h: [108, 122], arm: [60, 30] }), P(st, { arm: [60, 30], lean: -.14 })], "Mains sur les hanches.|Tournez le bassin.|Changez de sens."],
    ["deepsquat", "Squat profond tenu", "Hanches, chevilles", hold({ h: [98, 184], t: -68, hand: [140, 140], f: [120, 212], fx: .3, hx: .03 }), "Descendez aussi bas que confortable.|Poitrine haute.|Respirez.", still({ legs: true })],
    ["thoracic", "Rotation thoracique à quatre pattes", "Haut du dos", [P(quad, { hand: [162, 212] }), P(quad, { hand: [165, 110], hand2: [162, 212] })], "À quatre pattes.|Ouvrez un bras vers le plafond.|Revenez, puis changez."]
  ]);

  // Lot 2
  add("Jambes", "body", [
    ["pausesquat", "Squat avec pause", "Cuisses, fessiers, gainage", [P(st, { arm: [85, 61] }), P(sq, { arm: [0, 61] }), P(sq, { arm: [0, 61] })], "Descendez lentement.|Marquez deux secondes en bas.|Remontez."],
    ["pulsesquat", "Squat par petites impulsions", "Cuisses, fessiers", pair(P(sq, { arm: [0, 61] }), P(sq, { h: [97, 158], t: -60, arm: [0, 61] })), "Restez en position basse.|Faites de petits mouvements.|Gardez la tension.", { speed: 500 }],
    ["narrowsquat", "Squat pieds serrés", "Avant des cuisses", squatArm([0, 61], { fx: .05 }), "Pieds proches.|Descendez en contrôle.|Remontez."],
    ["pistolbox", "Squat sur une jambe vers une chaise", "Cuisses, fessiers, équilibre", [P(st, { arm: [0, 60], f2: [150, 195] }), P(st, { h: [88, 165], t: -55, arm: [0, 60], f2: [180, 170] })], "Une jambe tendue devant.|Asseyez-vous lentement sur la chaise.|Relevez-vous.", { prop: "box" }],
    ["jumplunge", "Fentes sautées", "Cuisses, fessiers, cardio", [P(st, { h: [105, 165], arm: [60, 40], f: [145, 212], f2: [60, 208] }), P(st, { h: [105, 100], arm: [-20, 50], f: [120, 192], f2: [95, 185] }), P(st, { h: [105, 165], arm: [60, 40], f: [60, 208], f2: [145, 212] }), P(st, { h: [105, 100], arm: [-20, 50], f: [95, 185], f2: [120, 192] })], "Partez en fente.|Sautez et changez de jambe.|Réceptionnez en souplesse.", { speed: 500 }],
    ["curtsy", "Fente croisée (révérence)", "Fessiers, cuisses", pair(P(st, { arm: [15, 35] }), P(st, { h: [105, 168], t: -82, arm: [15, 35], f2: [60, 210] })), "Reculez un pied en le croisant derrière.|Descendez.|Revenez."],
    ["donkeykick", "Ruade à quatre pattes", "Fessiers", pair(P(quad, { hand: [162, 212] }), P(quad, { hand: [162, 212], f2: [20, 130] })), "À quatre pattes.|Poussez un talon vers le plafond.|Revenez, puis changez."],
    ["firehydrant", "Abduction à quatre pattes", "Abducteurs, fessiers", pair(P(quad, { hand: [162, 212], fx: .13 }), P(quad, { hand: [162, 212], fx: .5, f: [60, 170], f2: [50, 208] })), "À quatre pattes.|Levez un genou sur le côté.|Reposez."],
    ["sidelegraise", "Élévation latérale de jambe debout", "Abducteurs, fessiers", pair(P(st, { arm: [60, 30] }), P(st, { arm: [60, 30], fx: .6, f: [120, 190] })), "Tenez-vous droit.|Levez la jambe sur le côté.|Redescendez."],
    ["backkick", "Extension de hanche debout", "Fessiers", pair(P(st, { arm: [20, 40] }), P(st, { t: -70, arm: [10, 55], f2: [55, 180] })), "Mains sur un appui.|Poussez une jambe vers l'arrière.|Revenez."],
    ["marchbridge", "Pont fessier marché", "Fessiers, gainage", [P(ly, { h: [128, 178], t: 153, hand: [133, 213] }), P(ly, { h: [128, 178], t: 153, hand: [133, 213], f: [160, 150] }), P(ly, { h: [128, 178], t: 153, hand: [133, 213] }), P(ly, { h: [128, 178], t: 153, hand: [133, 213], f2: [160, 150] })], "Bassin levé.|Levez un pied, reposez-le.|Puis l'autre."]
  ]);
  add("Jambes", "kb", [
    ["kbbulgare", "Fente bulgare kettlebell", "Cuisses, fessiers, gainage", pair(P(st, { h: [105, 130], arm: [48, 30], f: [140, 212], f2: [50, 170] }), P(st, { h: [105, 172], t: -80, arm: [48, 30], f: [140, 212], f2: [50, 170] })), "Kettlebell contre la poitrine, pied arrière sur un banc ou une chaise stable.|Descendez à la verticale, genou avant dans l'axe du pied.|Poussez dans le talon avant, puis changez de jambe.", { prop: "bench", sides: true, tip: "Avancez assez le pied avant. Commencez sans charge." }]
  ]);
  add("Jambes", "body", [
    ["bulgare", "Fente bulgare", "Cuisses, fessiers, équilibre", pair(P(st, { h: [105, 130], arm: [48, 30], f: [140, 212], f2: [50, 170] }), P(st, { h: [105, 172], t: -80, arm: [48, 30], f: [140, 212], f2: [50, 170] })), "Dos à un banc ou une chaise stable, un pied posé dessus.|Descendez à la verticale, genou avant dans l'axe du pied.|Poussez dans le talon avant, puis changez de jambe.", { prop: "bench", sides: true, tip: "Avancez assez le pied avant. Tenez-vous à un mur si l'équilibre manque." }]
  ]);
  add("Jambes", "db", [
    ["dbsplit", "Fente bulgare haltères", "Cuisses, fessiers", pair(P(st, { h: [105, 130], arm: [90, 60], f: [140, 212], f2: [50, 170], hx: .3 }), P(st, { h: [105, 172], t: -80, arm: [90, 60], f: [140, 212], f2: [50, 170], hx: .3 })), "Pied arrière sur un banc ou une chaise stable.|Descendez à la verticale, haltères le long du corps.|Remontez, puis changez de jambe.", { prop: "bench", sides: true, tip: "Avancez assez le pied avant. Commencez sans charge." }],
    ["dbstepup", "Montée sur banc haltères", "Cuisses, fessiers", pair(P(st, { arm: [92, 60], f: [150, 182], f2: [110, 212], hx: .3 }), P(st, { h: [150, 92], arm: [92, 60], f: [150, 182], f2: [145, 180], hx: .3 })), "Un pied sur le support.|Montez.|Redescendez.", { prop: "box", sides: true }],
    ["dbsumo", "Squat sumo haltère", "Adducteurs, fessiers", squatArm([80, 55], { fx: .36, hx: .02 }), "Un haltère à deux mains.|Pieds larges, descendez.|Remontez.", { oneLoad: true }],
    ["dbsidelunge", "Fente latérale haltère", "Cuisses, adducteurs", pair(P(st, { arm: [48, 30], hx: .02 }), P(st, { h: [105, 165], t: -65, arm: [48, 30], fx: .55, hx: .02 })), "Haltère contre la poitrine.|Pas sur le côté.|Revenez.", { oneLoad: true, sides: true }]
  ]);
  add("Jambes", "bar", [
    ["barsumo", "Soulevé de terre sumo barre", "Fessiers, adducteurs, dos", pair(P(st, { h: [95, 162], t: -40, hand: [138, 190], fx: .38, hx: .16 }), P(st, { hand: [128, 122], fx: .38, hx: .16 })), "Pieds larges, mains entre les jambes.|Poussez le sol.|Redescendez."],
    ["barcalf", "Mollets barre", "Mollets", pair(P(st, { arm: [140, 22], hx: .42 }), P(st, { h: [120, 111], arm: [140, 22], f: [120, 202], hx: .42 })), "Barre sur le haut du dos.|Montez sur les pointes.|Redescendez."],
    ["barsplit", "Squat fendu barre", "Cuisses, fessiers", pair(P(st, { h: [95, 138], arm: [140, 22], f: [135, 212], f2: [55, 212], hx: .42 }), P(st, { h: [95, 172], arm: [140, 22], f: [135, 212], f2: [55, 210], hx: .42 })), "Un pied devant, un derrière.|Descendez.|Remontez.", { sides: true }]
  ]);
  add("Poussée", "body", [
    ["pushpause", "Pompes avec pause", "Pectoraux, triceps", [plankA, plankB, plankB], "Descendez lentement.|Tenez une seconde en bas.|Repoussez."],
    ["archerpush", "Pompes archer", "Pectoraux, épaules", [P(plankA, { hx: .5 }), P(plankB, { hx: .5, lean: .28 }), P(plankA, { hx: .5 }), P(plankB, { hx: .5, lean: -.28 })], "Mains très écartées.|Descendez vers une main.|Alternez."],
    ["wallpush", "Pompes contre un mur", "Pectoraux, triceps", [{ h: [118, 126], t: -72, hand: [190, 76], f: [82, 212] }, { h: [134, 132], t: -58, hand: [190, 80], f: [82, 212] }], "Mains contre un mur.|Approchez la poitrine.|Repoussez."],
    ["plankup", "Planche montante", "Gainage, triceps", [{ h: [130, 191], t: -11, hand: [220, 212], f: [40, 212] }, plankA], "En planche sur les avant-bras.|Posez une main puis l'autre.|Redescendez."],
    ["benchdips", "Dips sur support", "Triceps", [{ h: [125, 160], t: -90, hand: [105, 162], f: [200, 212] }, { h: [125, 188], t: -90, hand: [105, 162], f: [200, 212] }], "Mains sur un support derrière vous.|Pliez les coudes.|Repoussez.", { prop: "box" }]
  ]);
  add("Poussée", "db", [
    ["arnold", "Développé Arnold", "Épaules", [P(st, { hand: [145, 80], hx: .05 }), P(st, { hand: [126, 0], hx: .3 })], "Haltères devant le visage, paumes vers vous.|Ouvrez et poussez.|Revenez."],
    ["dbseatpress", "Développé épaules assis", "Épaules, triceps", pair(P(seat, { hand: [125, 108], hx: .3 }), P(seat, { hand: [110, 42], hx: .28 })), "Assis, dos soutenu.|Poussez vers le plafond.|Redescendez.", { prop: "seat", needs: "Banc plat" }],
    ["dbsqueeze", "Développé haltères serrés", "Pectoraux, triceps", chest(bench, [82, 150], [70, 112], { hx: .08 }), "Haltères collés l'un à l'autre.|Poussez.|Redescendez.", { prop: "bench", needs: "Banc plat" }],
    ["dbincline", "Développé incliné haltères", "Haut des pectoraux, épaules", pair({ h: [130, 180], t: -145, hand: [105, 140], f: [180, 212], hx: .32 }, { h: [130, 180], t: -145, hand: [88, 86], f: [180, 212], hx: .28 }), "Banc incliné.|Poussez vers le plafond.|Redescendez.", { prop: "seat", needs: "Banc inclinable" }],
    ["dbonepress", "Développé un bras", "Épaules, gainage", press({ hx: .28 }), "Un haltère à l'épaule.|Poussez sans pencher.|Changez de bras.", { one: true }]
  ]);
  add("Poussée", "bar", [
    ["barincline", "Développé incliné barre", "Haut des pectoraux", pair({ h: [130, 180], t: -145, hand: [108, 138], f: [180, 212], hx: .38 }, { h: [130, 180], t: -145, hand: [88, 86], f: [180, 212], hx: .38 }), "Banc incliné.|Descendez vers le haut de la poitrine.|Poussez.", { prop: "seat", needs: "Banc inclinable", tip: "Utilisez des sécurités." }],
    ["pushpressbar", "Push press barre", "Épaules, cuisses", [P(st, { h: [110, 138], hand: [136, 88], hx: .28 }), P(st, { hand: [126, 0], hx: .28 })], "Barre aux clavicules.|Fléchissez puis poussez avec les jambes.|Finissez avec les bras.", { legs: true }],
    ["barfloor", "Développé au sol barre", "Pectoraux, triceps", chest(ly, [93, 180], [71, 147], { hx: .36 }), "Allongé au sol.|Poussez la barre.|Posez doucement les coudes."],
    ["barskull", "Barre au front", "Triceps", chest(ly, [46, 184], [70, 147], { hx: .16 }), "Allongé, bras à la verticale.|Pliez les coudes.|Tendez.", { tip: "Commencez très léger : la barre passe au-dessus du visage." }]
  ]);
  add("Poussée", "band", [
    ["bandpushup", "Pompes avec élastique", "Pectoraux, triceps", [plankA, plankB], "Élastique dans le dos, tenu sous les mains.|Descendez.|Repoussez contre la résistance.", { between: true }],
    ["bandfly", "Écarté à l'élastique", "Pectoraux", [P(st, { hand: [128, 70], hx: .72 }), P(st, { hand: [182, 68], hx: .05 })], "Élastique fixé derrière vous.|Rapprochez les mains devant.|Ouvrez lentement.", { anchor: [14, 68] }]
  ]);
  add("Tirage", "db", [
    ["dbonerow", "Rowing haltère un bras", "Dos, biceps", pair(P(hg, { hand: [150, 165], hand2: [122, 152], hx: .22 }), P(hg, { hand: [118, 126], hand2: [122, 152], hx: .22 })), "Main libre en appui sur la cuisse.|Tirez le coude vers la hanche.|Changez de bras.", { one: false, singleLoad: true, sides: true }],
    ["concurl", "Curl concentré", "Biceps", pair(P(seat, { t: -62, hand: [160, 160], hx: .12 }), P(seat, { t: -62, hand: [150, 112], hx: .14 })), "Assis, coude contre la cuisse.|Montez l'haltère.|Redescendez.", { singleLoad: true, prop: "bench", sides: true }],
    ["inclcurl", "Curl incliné", "Biceps", pair({ h: [130, 175], t: -125, hand: [95, 186], f: [180, 212], hx: .3 }, { h: [130, 175], t: -125, hand: [116, 128], f: [180, 212], hx: .3 }), "Allongé sur banc incliné, bras pendants.|Montez les haltères.|Redescendez.", { prop: "seat", needs: "Banc inclinable" }],
    ["zottman", "Curl Zottman", "Biceps, avant-bras", curl({ hx: .28 }), "Montez paumes vers le haut.|Tournez les poignets en haut.|Descendez paumes vers le bas."],
    ["dbpullover", "Pull-over haltère", "Grand dorsal, pectoraux", pair(P(bench, { arm: [-90, 60], hx: .02 }), P(bench, { arm: [-168, 60], hx: .02 })), "Haltère à deux mains.|Descendez derrière la tête.|Ramenez.", { prop: "bench", needs: "Banc plat", oneLoad: true }]
  ]);
  add("Tirage", "bar", [
    ["barrowunder", "Rowing barre supination", "Dos, biceps", row([150, 160], [120, 132], { hx: .22 }), "Paumes vers le haut.|Tirez vers le nombril.|Redescendez."],
    ["pendlay", "Rowing Pendlay", "Dos", pair(P(st, { h: [90, 140], t: -8, hand: [158, 195], hx: .32 }), P(st, { h: [90, 140], t: -8, hand: [132, 140], hx: .32 })), "Buste presque horizontal.|Tirez la barre depuis le sol.|Reposez-la."],
    ["dragcurl", "Curl tiré", "Biceps", pair(P(st, { hand: [128, 122], hx: .24 }), P(st, { hand: [128, 82], hx: .24 })), "Barre contre le corps.|Montez-la en reculant les coudes.|Redescendez."],
    ["revcurl", "Curl inversé", "Avant-bras, biceps", curl({ hx: .25 }), "Paumes vers le bas.|Montez la barre.|Redescendez."]
  ]);
  add("Tirage", "pullup", [
    ["negpull", "Traction négative", "Dos, biceps", [P(top, { hx: .34 }), P(hang, { hx: .34 })], "Montez avec un appui.|Descendez très lentement.|Recommencez.", { needs: "Barre de traction", prop: "bar", speed: 2600 }],
    ["scappull", "Traction scapulaire", "Trapèzes, dos", [P(hang, { hx: .34 }), P(hang, { h: [117, 122], hx: .34 })], "Suspendu bras tendus.|Abaissez les épaules.|Relâchez.", { needs: "Barre de traction", prop: "bar" }],
    ["hangleg", "Relevé de jambes suspendu", "Abdominaux", [P(hang, { hx: .25 }), P(hang, { hx: .25, f: [205, 122] })], "Suspendu à la barre.|Montez les jambes.|Redescendez lentement.", { cat: "Tronc", needs: "Barre de traction", prop: "bar" }]
  ]);
  add("Tirage", "kb", [
    ["kbclean", "Épaulé kettlebell", "Hanches, dos, épaules", [P(hg, { h: [95, 145], hand: [130, 190] }), P(st, { hand: [141, 72] })], "Kettlebell entre les jambes.|Poussez les hanches.|Amenez la charge à l'épaule.", { one: true, legs: true }],
    ["kbsnatch", "Arraché kettlebell", "Hanches, épaules, cardio", [P(hg, { h: [95, 145], hand: [130, 190] }), P(st, { hand: [150, 65] }), P(st, { hand: [126, 0] })], "Balancez la charge entre les jambes.|Poussez les hanches.|Amenez-la bras tendu au-dessus.", { one: true, legs: true, tip: "Maîtrisez d'abord le swing et l'épaulé." }]
  ]);
  add("Tronc", "body", [
    ["deadbugarms", "Dead bug bras seuls", "Abdominaux profonds", [P(back, { hand: [70, 147], f: [178, 160] }), P(back, { hand: [12, 198], f: [178, 160] })], "Genoux pliés en l'air.|Descendez les bras derrière la tête.|Revenez."],
    ["heeltap", "Touche-talons", "Obliques", [P(back, { t: -160, hand: [172, 210], hx: -.26 }), P(back, { t: -160, hand: [172, 210], hx: .26 })], "Épaules décollées.|Touchez un talon.|Puis l'autre."],
    ["plankjack", "Planche jumping jack", "Gainage, cardio", [P(plankA, { fx: .1 }), P(plankA, { fx: .42 })], "En planche.|Écartez les pieds en sautant.|Resserrez.", { speed: 450, legs: true }],
    ["crossclimb", "Mountain climber croisé", "Obliques, cardio", [{ h: [120, 172], t: -20, hand: [178, 212], f: [118, 200], f2: [40, 212], fx: -.06 }, { h: [120, 172], t: -20, hand: [178, 212], f: [40, 212], f2: [118, 200], fx: -.06 }], "En planche.|Genou vers le coude opposé.|Alternez.", { legs: true, speed: 700 }],
    ["bearhold", "Position de l'ours", "Gainage, épaules", hold(P(quad, { h: [95, 164], hand: [162, 212], f: [50, 205] })), "À quatre pattes.|Décollez les genoux de quelques centimètres.|Tenez.", { hold: true }],
    ["bearcrawl", "Marche de l'ours", "Corps entier, gainage", [P(quad, { h: [95, 160], hand: [178, 212], hand2: [150, 212], f: [50, 208], f2: [78, 208] }), P(quad, { h: [95, 160], hand: [150, 212], hand2: [178, 212], f: [78, 208], f2: [50, 208] })], "Genoux décollés.|Avancez main et pied opposés.|Gardez le dos plat.", { legs: true, speed: 650 }]
  ]);
  add("Tronc", "db", [
    ["sidebenddb", "Flexion latérale haltère", "Obliques", [P(st, { arm: [90, 60], hx: .3, lean: -.14 }), P(st, { arm: [90, 60], hx: .3, lean: .14 })], "Haltère dans une main.|Penchez-vous doucement.|Revenez.", { one: true, sides: true }],
    ["dbsuitcase", "Marche de la valise", "Gainage, poigne", [P(st, { arm: [90, 60], hx: .28, f: [145, 212], f2: [100, 205] }), P(st, { arm: [90, 60], hx: .28, f: [100, 205], f2: [145, 212] })], "Une charge d'un seul côté.|Marchez droit.|Changez de main.", { one: true, sides: true, legs: true, speed: 600 }]
  ]);
  add("Cardio", "body", [
    ["marchplace", "Marche sur place", "Cardio doux", [P(st, { hand: [145, 100], hand2: [105, 115], f: [130, 185] }), P(st, { hand: [105, 115], hand2: [145, 100], f2: [130, 185] })], "Marchez sur place.|Balancez les bras.|Augmentez le rythme.", { legs: true, speed: 600 }],
    ["armpunch", "Coups vers le plafond", "Épaules, cardio", [P(st, { hand: [128, 2], hand2: [140, 70] }), P(st, { hand: [140, 70], hand2: [128, 2] })], "Poings aux épaules.|Frappez vers le haut en alternant.|Gardez le ventre serré.", { speed: 450 }],
    ["seatjacks", "Jumping jacks assis", "Cardio, épaules", [P(seat, { hand: [115, 160], hx: .28, fx: .1 }), P(seat, { hand: [112, 45], hx: .4, fx: .42 })], "Assis au bord d'un support.|Écartez bras et jambes.|Revenez.", { prop: "bench", speed: 600 }],
    ["squatthrust", "Squat thrust", "Corps entier, cardio", [P(st, { arm: [88, 60] }), { h: [95, 175], t: -30, hand: [165, 212], f: [120, 212] }, plankA, { h: [95, 175], t: -30, hand: [165, 212], f: [120, 212] }], "Mains au sol.|Reculez les pieds en planche.|Revenez debout.", { legs: true, speed: 650 }]
  ]);
  add("Mobilité", "body", [
    ["neckflex", "Inclinaison de la nuque", "Nuque", [P(st, { arm: [90, 60], lean: .05 }), P(st, { arm: [90, 60], lean: -.05 })], "Debout, épaules basses.|Inclinez doucement la tête.|Changez de côté.", { speed: 3000 }],
    ["armswing", "Balancements de bras croisés", "Épaules, poitrine", [P(st, { hand: [132, 66], hx: .78 }), P(st, { hand: [178, 68], hx: -.14 })], "Bras à l'horizontale.|Croisez puis ouvrez.|Sans à-coups."],
    ["legswing", "Balancements de jambe", "Hanches", [P(st, { arm: [20, 40], f: [185, 180] }), P(st, { arm: [20, 40], f: [60, 188] })], "Tenez un appui.|Balancez la jambe d'avant en arrière.|Changez.", { legs: true, sides: true }],
    ["worldstretch", "Grand étirement en fente", "Hanches, haut du dos", [{ h: [100, 175], t: -15, hand: [170, 212], f: [155, 212], f2: [20, 205] }, { h: [100, 175], t: -20, hand: [160, 110], hand2: [170, 212], f: [155, 212], f2: [20, 205] }], "En fente, mains au sol.|Ouvrez un bras vers le plafond.|Changez de côté.", { legs: true }],
    ["butterflystretch", "Étirement papillon", "Adducteurs", hold({ h: [110, 207], t: -82, hand: [145, 200], f: [148, 205], fx: .02 }), "Assis, plantes des pieds jointes.|Laissez les genoux descendre.|Respirez.", { hold: true, legs: true }],
    ["kneehug", "Deux genoux à la poitrine", "Bas du dos", hold({ h: [130, 205], t: 180, hand: [125, 165], f: [130, 166] }), "Allongé sur le dos.|Ramenez les deux genoux.|Relâchez.", { hold: true, legs: true }]
  ]);

  // Complexe de la flemme : les trois mouvements et leur enchaînement.
  const two = (hand, mx) => P(st, { hand, mx });
  const curlSteps = [pair([124, 122], 0), pair([141, 70], 0)];
  const overSteps = mx => [pair([142, 100], 0), pair([134, 32], mx * .9), pair([112, 57], mx), pair([134, 32], mx * .9)];
  const pullSteps = [pair([152, 72], 0), pair([126, -2], 0), pair([97, 42], 0), pair([126, -2], 0)];
  const names = (name, list) => list.map(() => name);
  add("Tirage", "kb", [["curl2", "Curl à deux mains", "Biceps, avant-bras", curlSteps, "Kettlebell tenue à deux mains.|Montez sans bouger les coudes.|Redescendez lentement.", { together: true, labels: ["Bras tendus", "Charge à la poitrine"] }]]);
  add("Poussée", "kb", [
    ["overshoulder", "Overshoulder (par-dessus l'épaule)", "Épaules, dos, gainage", [...overSteps(-.22), ...overSteps(.22)], "Charge à deux mains devant vous.|Passez-la par-dessus une épaule, derrière.|Revenez devant et changez de côté.", { together: true, speed: 650, labels: [...names("Côté droit", overSteps(1)), ...names("Côté gauche", overSteps(1))], tip: "Commencez léger et éloignez la charge de la tête." }],
    ["pulloverstand", "Pull-over debout", "Grand dorsal, triceps, épaules", pullSteps, "Charge à deux mains devant vous.|Montez-la puis descendez derrière la tête.|Ramenez-la devant.", { together: true, speed: 800, labels: ["Devant", "Au-dessus", "Derrière la tête", "Au-dessus"] }]
  ]);
  add("Cardio", "kb", [["flemme", "Complexe de la flemme", "Bras, épaules, dos, gainage", [...curlSteps, ...overSteps(-.22), ...overSteps(.22), ...pullSteps],
    "Curl à deux mains.|Overshoulder à droite, puis à gauche.|Pull-over.|Recommencez jusqu'à la fin du temps.",
    { complex: true, together: true, speed: 650, labels: [...names("Curl", curlSteps), ...names("Overshoulder droite", overSteps(1)), ...names("Overshoulder gauche", overSteps(1)), ...names("Pull-over", pullSteps)], tip: "Charge légère : le mouvement passe près de la tête." }]]);

  // Wall ball : ballon lesté, à deux mains. « ball » place le ballon pendant le lancer.
  const wall = { equip: "Wall ball", together: true, speed: 700 };
  const sit = (t, hand) => ({ h: [120, 207], t, hand, f: [185, 210] });
  add("Jambes", "wall", [["wbshot", "Wall ball", "Cuisses, fessiers, épaules, cardio", [P(sq, { hand: [148, 128] }), P(st, { hand: [140, 32] }), P(st, { hand: [140, 32], ball: [215, -4] }), P(st, { hand: [142, 50] })],
    "Face au mur, ballon contre la poitrine.|Descendez en squat.|Remontez et lancez le ballon en hauteur.|Rattrapez-le et enchaînez.", { ...wall, prop: "wall", labels: ["Squat", "Poussée", "Lancer", "Réception"] }]]);
  add("Poussée", "wall", [
    ["wbchest", "Passe poitrine au mur (wall ball)", "Pectoraux, triceps", [P(st, { hand: [146, 80] }), P(st, { hand: [180, 72] }), P(st, { hand: [180, 72], ball: [218, 75] }), P(st, { hand: [166, 75] })],
      "Face au mur, ballon à la poitrine.|Poussez-le vers le mur.|Rattrapez-le bras souples.", { ...wall, prop: "wall", labels: ["Départ", "Poussée", "Lancer", "Réception"] }],
    ["wboverhead", "Lancer au-dessus de la tête (wall ball)", "Épaules, dos, gainage", [P(st, { hand: [108, 22] }), P(st, { hand: [150, 16] }), P(st, { hand: [150, 16], ball: [218, 30] }), P(st, { hand: [140, 25] })],
      "Face au mur, ballon derrière la tête.|Lancez à deux mains.|Rattrapez avec contrôle.", { ...wall, prop: "wall", labels: ["Armé", "Poussée", "Lancer", "Réception"] }]]);
  add("Tronc", "wall", [
    ["wbsitup", "Relevé de buste avec wall ball", "Abdominaux", [sit(180, [120, 150]), sit(-103, [145, 140])], "Allongé, ballon contre la poitrine.|Redressez le buste.|Redescendez lentement.", { ...wall, speed: 1400 }],
    ["wbtwist", "Rotation russe avec wall ball", "Obliques", [{ ...sit(-118, [140, 170]), mx: -.34 }, { ...sit(-118, [140, 170]), mx: .34 }], "Assis, buste incliné, ballon à deux mains.|Passez-le d'un côté.|Puis de l'autre.", { ...wall, speed: 1100 }]]);

  // Swiss ball : « sw » place le gros ballon (vu de profil).
  const sb = { equip: "Swiss ball" };
  const on = (sw, pose) => ({ ...pose, sw });
  const rest = (frames, hand) => frames.map(f => ({ ...f, hand }));
  add("Tronc", "swiss", [
    ["sbcrunch", "Crunch sur swiss ball", "Abdominaux", [on([105, 189], { h: [132, 160], t: 180, hand: [88, 146], f: [182, 212] }), on([105, 189], { h: [132, 160], t: -142, hand: [103, 118], f: [182, 212] })],
      "Bas du dos posé sur le ballon, pieds au sol.|Redressez le haut du buste.|Redescendez lentement.", { ...sb }],
    ["sbplank", "Planche sur swiss ball", "Gainage, épaules", [on([188, 189], { h: [116, 166], t: -25, hand: [192, 156], f: [35, 212] }), on([188, 189], { h: [116, 165], t: -25, hand: [192, 156], f: [35, 212] })],
      "Avant-bras sur le ballon, pieds au sol.|Alignez épaules, hanches et chevilles.|Tenez sans cambrer.", { ...sb, hold: true }],
    ["sbtuck", "Ramené de genoux sur swiss ball", "Abdominaux, épaules", [on([42, 189], { h: [116, 154], t: 2, hand: [178, 212], f: [36, 156] }), on([102, 189], { h: [118, 132], t: 28, hand: [178, 212], f: [96, 156] })],
      "En appui sur les mains, tibias sur le ballon.|Ramenez les genoux vers la poitrine.|Retendez les jambes.", { ...sb, legs: true }]]);
  add("Tirage", "swiss", [["sbextension", "Extension du dos sur swiss ball", "Bas du dos, fessiers", [on([122, 189], { h: [100, 160], t: 22, arm: [-100, 16], f: [36, 212] }), on([122, 189], { h: [100, 160], t: -16, arm: [-130, 16], f: [36, 212] })],
    "Ventre sur le ballon, pieds calés.|Relevez le buste dans l'alignement.|Redescendez sans à-coup.", { ...sb }]]);
  add("Poussée", "swiss", [["sbpushup", "Pompes mains sur swiss ball", "Pectoraux, triceps, gainage", [on([182, 189], { h: [106, 160], t: -34, hand: [180, 156], f: [35, 212] }), on([182, 189], { h: [115, 175], t: -19, hand: [180, 156], f: [35, 212] })],
    "Mains de chaque côté du ballon.|Descendez la poitrine vers le ballon.|Poussez.", { ...sb }]]);
  add("Jambes", "swiss", [["sblegcurl", "Leg curl sur swiss ball", "Arrière des cuisses, fessiers", [on([204, 189], { h: [112, 196], t: 180, hand: [112, 212], f: [202, 160] }), on([174, 189], { h: [115, 176], t: 163, hand: [110, 212], f: [172, 156] })],
    "Allongé, talons sur le ballon.|Levez le bassin et ramenez le ballon.|Retendez les jambes.", { ...sb }]]);

  // Medicine ball.
  const med = { equip: "Medicine ball", together: true };
  const up = (hand, mx) => P(st, { hand, mx });
  add("Tronc", "med", [
    ["mbchop", "Bûcheron (medicine ball)", "Obliques, épaules", [up([138, 30], .3), up([140, 140], -.3)], "Ballon tenu à deux mains, au-dessus d'une épaule.|Descendez-le en diagonale vers la hanche opposée.|Remontez, puis changez de côté.", { ...med }],
    ["mbrotation", "Rotation debout (medicine ball)", "Obliques", [up([160, 82], -.36), up([160, 82], .36)], "Debout, ballon devant la poitrine.|Tournez d'un côté.|Puis de l'autre, sans forcer le bas du dos.", { ...med, speed: 1000 }],
    ["mbreach", "Crunch ballon tendu (medicine ball)", "Abdominaux", [{ h: [120, 207], t: 180, hand: [66, 147], f: [185, 210] }, { h: [120, 207], t: -135, hand: [108, 104], f: [185, 210] }],
      "Allongé, ballon bras tendus au-dessus de vous.|Montez le ballon vers le plafond.|Redescendez.", { ...med }]]);
  add("Cardio", "med", [["mbslam", "Slam (medicine ball)", "Corps entier, cardio", [P(st, { hand: [126, -4] }), P(sq, { hand: [156, 190] })],
    "Utilisez un ballon sans rebond.|Levez-le au-dessus de la tête.|Lancez-le au sol en fléchissant.", { ...med, legs: true, speed: 800 }]]);
  // Lot 3 : salle (poulie, barre, machines), kettlebell, haltères et mobilité.
  const cable = (anchor, o) => ({ equip: "Poulie", anchor, ...o });
  const incline = { h: [130, 180], t: -145, f: [180, 212] };
  add("Poussée", "machine", [
    ["cablefly", "Écarté à la poulie haute", "Pectoraux", [P(st, { t: -80, hand: [132, 60], hx: .75 }), P(st, { t: -80, hand: [172, 108], hx: .05 })], "Poulies hautes, buste un peu penché.|Rapprochez les mains devant le bassin.|Ouvrez lentement.", cable([20, 2])],
    ["cableflylow", "Écarté à la poulie basse", "Haut des pectoraux", [P(st, { hand: [125, 128], hx: .65 }), P(st, { hand: [172, 66], hx: .05 })], "Poulies basses.|Montez les mains devant la poitrine.|Redescendez.", cable([30, 212])],
    ["cablelateral", "Élévation latérale à la poulie", "Épaules", [P(st, { arm: [90, 60], hx: .1 }), P(st, { arm: [8, 12], hx: .76 })], "Poulie basse sur le côté.|Montez le bras jusqu'à l'épaule.|Changez de bras.", cable([60, 212], { one: true })],
    ["cablefrontraise", "Élévation frontale à la poulie", "Avant des épaules", [P(st, { arm: [90, 60] }), P(st, { arm: [0, 60] })], "Dos à la poulie basse.|Montez les bras devant.|Redescendez.", cable([14, 212])],
    ["cableoverext", "Extension nuque à la poulie", "Triceps", pair(P(st, { t: -75, hand: [118, 48], hx: .05 }), P(st, { t: -75, hand: [182, 30], hx: .05 })), "Dos à la poulie, mains derrière la tête.|Tendez les bras devant.|Pliez lentement.", cable([14, 60])]
  ]);
  add("Tirage", "machine", [
    ["cablefacepull", "Face pull à la poulie", "Arrière des épaules, trapèzes", [P(st, { hand: [182, 52], hx: .08 }), P(st, { hand: [128, 40], hx: .36 })], "Corde à hauteur du visage.|Tirez vers le front, coudes hauts.|Revenez.", cable([228, 45])],
    ["cablerear", "Oiseau à la poulie", "Arrière des épaules", [P(st, { hand: [178, 68], hx: -.12 }), P(st, { hand: [125, 68], hx: .76 })], "Câbles croisés à hauteur d'épaules.|Écartez les bras presque tendus.|Revenez.", cable([228, 62])],
    ["cablestraight", "Tirage bras tendus à la poulie", "Grand dorsal", [P(st, { t: -70, hand: [190, 40], hx: .18 }), P(st, { t: -70, hand: [150, 135], hx: .2 })], "Face à la poulie haute, bras tendus.|Amenez la barre aux cuisses.|Remontez.", cable([228, -10])],
    ["cableclose", "Tirage vertical prise serrée", "Dos, biceps", [P(seat, { hand: [128, 42], hx: .1 }), P(seat, { hand: [126, 110], hx: .12 })], "Mains rapprochées.|Tirez vers le haut de la poitrine.|Remontez.", cable([135, -14], { prop: "seat" })],
    ["cableonerow", "Tirage un bras à la poulie", "Dos, biceps", pair(P(st, { t: -75, hand: [182, 100], hand2: [110, 130], hx: .15 }), P(st, { t: -75, hand: [112, 112], hand2: [110, 130], hx: .18 })), "Face à la poulie.|Tirez le coude vers l'arrière.|Changez de bras.", cable([228, 95])],
    ["cablehammer", "Curl corde à la poulie", "Biceps, avant-bras", curl({ hx: .2 }), "Poulie basse, paumes face à face.|Montez sans bouger les coudes.|Redescendez.", cable([200, 212])],
    ["cableupright", "Tirage menton à la poulie", "Épaules, trapèzes", [P(st, { hand: [132, 120], hx: .14 }), P(st, { hand: [138, 75], hx: .14 })], "Poulie basse.|Montez les coudes, sans dépasser les épaules.|Redescendez.", cable([190, 212])],
    ["reversepec", "Oiseau à la machine", "Arrière des épaules", [P(seat, { hand: [158, 112], hx: .06 }), P(seat, { hand: [110, 112], hx: .72 })], "Face au dossier.|Écartez les bras.|Revenez lentement.", { equip: "Machine à pectoraux", prop: "seat" }]
  ]);
  add("Tronc", "machine", [
    ["cablecrunch", "Crunch à la poulie", "Abdominaux", [{ h: [105, 170], t: -75, hand: [135, 80], f: [55, 208] }, { h: [105, 170], t: -20, hand: [160, 140], f: [55, 208] }], "À genoux sous la poulie haute.|Enroulez le buste.|Remontez.", cable([190, -10])],
    ["cablechop", "Bûcheron à la poulie", "Obliques", [P(st, { hand: [135, 25], hx: .45 }), P(st, { hand: [150, 140], hx: -.4 })], "Poulie haute sur le côté.|Tirez en diagonale vers la hanche.|Changez de côté.", cable([30, -10])],
    ["cablepallof", "Presse Pallof à la poulie", "Gainage anti-rotation", [P(st, { hand: [138, 82], hx: 0 }), P(st, { hand: [182, 75], hx: 0 })], "Poulie à la poitrine, sur le côté.|Tendez les bras devant.|Résistez à la rotation.", cable([120, 80], { sideAnchor: true })]
  ]);
  add("Jambes", "machine", [
    ["pullthrough", "Tirage entre les jambes à la poulie", "Fessiers, arrière des cuisses", hinge({ hx: .05 }), "Dos à la poulie basse, corde entre les jambes.|Reculez les hanches.|Redressez-vous en serrant les fessiers.", cable([14, 208])],
    ["cablekick", "Extension de hanche à la poulie", "Fessiers", pair(P(st, { t: -70, arm: [10, 55] }), P(st, { t: -70, arm: [10, 55], f2: [55, 180] })), "Sangle à la cheville.|Poussez la jambe vers l'arrière.|Changez de jambe.", cable([228, 208])],
    ["legpresscalf", "Mollets à la presse", "Mollets", pair(P(seat, { h: [80, 175], t: -125, hand: [95, 180], f: [158, 122] }), P(seat, { h: [80, 175], t: -125, hand: [95, 180], f: [166, 114] })), "Avant des pieds sur le plateau.|Poussez avec les chevilles.|Revenez lentement.", { equip: "Presse à cuisses", prop: "seat" }],
    ["legpressone", "Presse à une jambe", "Cuisses, fessiers", pair(P(seat, { h: [80, 175], t: -125, hand: [95, 180], f: [128, 140], f2: [130, 212] }), P(seat, { h: [80, 175], t: -125, hand: [95, 180], f: [158, 120], f2: [130, 212] })), "Un pied au centre du plateau.|Poussez sans verrouiller le genou.|Changez de jambe.", { equip: "Presse à cuisses", prop: "seat" }]
  ]);
  add("Jambes", "bar", [
    ["pausebacksquat", "Squat barre avec pause", "Cuisses, fessiers, gainage", [P(st, { arm: [140, 22], hx: .42 }), P(sq, { arm: [140, 22], hx: .42 }), P(sq, { arm: [140, 22], hx: .42 })], "Barre sur le haut du dos.|Marquez deux secondes en bas.|Remontez.", { tip: "Utilisez un rack avec des sécurités." }],
    ["barmorning", "Good morning barre", "Arrière des cuisses, bas du dos", pair(P(st, { arm: [140, 22], hx: .42 }), P(hg, { arm: [140, 22], hx: .42 })), "Barre sur le haut du dos.|Reculez les hanches, dos droit.|Redressez-vous.", { tip: "Commencez très léger." }],
    ["rackpull", "Tirage au rack", "Dos, fessiers", pair(P(st, { h: [100, 138], t: -45, hand: [142, 160], hx: .28 }), P(st, { hand: [128, 122], hx: .28 })), "Barre posée à hauteur des genoux.|Poussez les hanches.|Reposez en contrôle.", { needs: "Rack ou cage à squat" }]
  ]);
  add("Poussée", "bar", [
    ["pausebench", "Développé couché avec pause", "Pectoraux, triceps", [P(bench, { hand: [70, 112], hx: .38 }), P(bench, { hand: [80, 150], hx: .38 }), P(bench, { hand: [80, 150], hx: .38 })], "Descendez à la poitrine.|Marquez une seconde.|Poussez.", { prop: "bench", needs: "Banc plat", tip: "Avec un pareur ou des barres de sécurité." }],
    ["barseatpress", "Développé militaire assis", "Épaules, triceps", pair(P(seat, { hand: [125, 108], hx: .28 }), P(seat, { hand: [110, 42], hx: .28 })), "Assis, dos soutenu.|Poussez au-dessus de la tête.|Redescendez.", { prop: "seat", needs: "Banc inclinable" }]
  ]);
  add("Tirage", "bar", [
    ["barpullover", "Pull-over barre", "Grand dorsal, pectoraux", pair(P(bench, { arm: [-90, 60], hx: .16 }), P(bench, { arm: [-168, 60], hx: .16 })), "Allongé sur le banc.|Descendez la barre derrière la tête.|Ramenez.", { prop: "bench", needs: "Banc plat" }],
    ["barwrist", "Flexion des poignets barre", "Avant-bras", pair(P(seat, { t: -70, hand: [150, 158], hx: .14 }), P(seat, { t: -70, hand: [152, 146], hx: .14 })), "Assis, avant-bras sur les cuisses.|Montez les poignets.|Redescendez.", { prop: "bench" }]
  ]);
  add("Jambes", "kb", [
    ["kbfrontsquat", "Front squat deux kettlebells", "Cuisses, gainage", squatArm([48, 30], { hx: .2 }), "Une kettlebell à chaque épaule.|Descendez, coudes au corps.|Remontez.", { twoLoads: true }],
    ["kbrdl", "Soulevé de terre roumain kettlebell", "Arrière des cuisses, fessiers", hinge({ hx: .02 }), "Kettlebell à deux mains.|Reculez les hanches.|Redressez-vous."],
    ["kbonerdl", "Soulevé de terre sur une jambe", "Fessiers, arrière des cuisses, équilibre", pair(P(st, { arm: [90, 61] }), P(hg, { arm: [90, 61], f2: [30, 150] })), "Kettlebell en main.|Penchez-vous en levant la jambe arrière.|Revenez, puis changez.", { one: true }]
  ]);
  add("Tronc", "kb", [
    ["kbwindmill", "Moulin à vent kettlebell", "Obliques, épaules", [P(st, { hand: [124, 0], hand2: [130, 130], fx: .34 }), P(st, { h: [112, 128], t: -30, hand: [128, 10], hand2: [150, 180], fx: .34 })], "Charge bras tendu au-dessus.|Penchez-vous sur le côté opposé.|Remontez.", { tip: "Commencez sans charge." }],
    ["kbfarmer", "Marche du fermier", "Gainage, poigne", [P(st, { arm: [90, 60], hx: .28, f: [145, 212], f2: [100, 205] }), P(st, { arm: [90, 60], hx: .28, f: [100, 205], f2: [145, 212] })], "Une charge dans chaque main.|Marchez droit, épaules basses.|Posez en pliant les jambes.", { twoLoads: true, legs: true }]
  ]);
  add("Poussée", "db", [
    ["dbinclfly", "Écarté incliné haltères", "Haut des pectoraux", [P(incline, { hand: [88, 86], hx: .05 }), P(incline, { hand: [100, 128], hx: .72 })], "Banc incliné.|Ouvrez les bras en arc.|Refermez.", { prop: "bench", needs: "Banc inclinable" }],
    ["dbthruster", "Thruster haltères", "Cuisses, épaules, cardio", [P(sq, { hand: [120, 122], hx: .25 }), P(st, { hand: [128, 0], hx: .25 })], "Haltères aux épaules.|Descendez en squat.|Remontez et poussez.", { legs: true }]
  ]);
  add("Tirage", "db", [
    ["dbchestrow", "Rowing sur banc incliné", "Dos, arrière des épaules", pair({ h: [95, 165], t: -35, hand: [145, 190], f: [50, 212], hx: .28 }, { h: [95, 165], t: -35, hand: [112, 145], f: [50, 212], hx: .3 }), "Poitrine contre le banc.|Tirez les coudes en arrière.|Redescendez.", { needs: "Banc inclinable" }],
    ["dbseatcurl", "Curl assis haltères", "Biceps", pair(P(seat, { hand: [118, 165], hx: .3 }), P(seat, { hand: [138, 105], hx: .28 })), "Assis, dos droit.|Montez les haltères.|Redescendez lentement.", { prop: "bench" }],
    ["dbrenegade", "Rowing en planche", "Dos, gainage", [P(plankA, { hx: .25 }), P(plankA, { hand: [140, 180], hand2: [178, 212] }), P(plankA, { hx: .25 }), P(plankA, { hand2: [140, 180], hand: [178, 212] })], "En planche, mains sur les haltères.|Tirez un coude, bassin immobile.|Alternez.", { twoLoads: true }]
  ]);
  add("Mobilité", "body", [
    ["pigeon", "Posture du pigeon", "Fessiers, hanches", hold({ h: [112, 196], t: -70, hand: [165, 212], f: [150, 210], f2: [30, 210] }), "Une jambe pliée devant, l'autre tendue derrière.|Penchez le buste.|Changez de côté.", still({ legs: true })],
    ["ninety", "Position 90-90", "Hanches", hold({ h: [115, 200], t: -85, hand: [85, 212], f: [165, 210], f2: [70, 208], fx: .3 }), "Assis, les deux genoux pliés à angle droit.|Grandissez-vous.|Changez de côté.", still({ legs: true })],
    ["frog", "Étirement de la grenouille", "Adducteurs", hold(P(quad, { h: [95, 182], hand: [168, 212], fx: .55 })), "Genoux écartés au sol.|Reculez doucement le bassin.|Respirez.", still({ legs: true })],
    ["ankle", "Mobilité de cheville", "Chevilles", [P(st, { h: [112, 165], t: -88, hand: [160, 160], f: [150, 212], f2: [60, 208] }), P(st, { h: [138, 170], t: -88, hand: [178, 165], f: [150, 212], f2: [65, 208] })], "Un genou au sol.|Avancez le genou avant, talon au sol.|Changez de côté.", { legs: true }],
    ["wrist", "Étirement des poignets", "Poignets, avant-bras", [P(quad, { hand: [162, 212] }), P(quad, { h: [80, 172], hand: [162, 212] })], "À quatre pattes, mains à plat.|Reculez doucement.|Revenez."],
    ["wallslide", "Anges contre un mur", "Épaules, haut du dos", [P(st, { hand: [112, 62], hx: .55 }), P(st, { hand: [116, 2], hx: .4 })], "Dos contre un mur.|Faites glisser les bras vers le haut.|Redescendez."],
    ["latstretch", "Étirement du grand dorsal", "Dos, épaules", hold({ h: [85, 135], t: -5, hand: [200, 135], f: [95, 212] }), "Mains sur un support.|Reculez les hanches, bras tendus.|Respirez.", still()],
    ["needle", "Enfiler l'aiguille", "Haut du dos", [P(quad, { hand: [162, 212] }), P(quad, { h: [95, 170], t: 12, hand: [120, 210], hand2: [180, 212] })], "À quatre pattes.|Passez un bras sous la poitrine.|Revenez, puis changez."],
    ["sphinx", "Posture du sphinx", "Abdominaux, bas du dos", hold({ h: [110, 208], t: -20, hand: [195, 212], f: [18, 209] }), "À plat ventre, sur les avant-bras.|Relâchez le bas du dos.|Respirez.", still()],
    ["lyingtwist", "Torsion allongée", "Bas du dos, fessiers", hold({ h: [130, 207], t: 180, hand: [75, 210], hx: .7, f: [150, 180], fx: .4 }), "Sur le dos, bras en croix.|Laissez tomber les genoux d'un côté.|Changez de côté.", still({ legs: true })],
    ["happybaby", "Posture du bébé heureux", "Hanches, bas du dos", hold({ h: [130, 207], t: 180, hand: [140, 150], f: [160, 145], fx: .35, hx: .35 }), "Sur le dos, attrapez vos pieds.|Laissez descendre les genoux.|Respirez.", still({ legs: true })]
  ]);

  // V37 : mouvements à deux mains, around the world et variantes à une jambe.
  const from = id => L.find(e => e.id === id);
  add("Tronc", "kb", [["kbaround", "Around the world kettlebell", "Gainage, obliques, poigne", [P(st, { hand: [142, 130] }), P(st, { hand: [106, 128], hx: .34 })],
    "Charge à une main devant les hanches.|Passez-la dans le dos et changez de main.|Ramenez-la devant : un tour.|Faites les deux sens.", { tip: "Charge légère. Bassin et buste restent immobiles." }]]);
  add("Poussée", "kb", [["kbpress2", "Développé à deux mains kettlebell", "Épaules, triceps, gainage", [P(st, { hand: [146, 80] }), P(st, { hand: [126, 2] })],
    "Kettlebell tenue à deux mains, à la poitrine.|Poussez au-dessus de la tête.|Redescendez lentement.", { together: true }]]);
  add("Tirage", "kb", [["kbupright", "Tirage menton kettlebell", "Épaules, trapèzes", [P(st, { hand: [132, 124] }), P(st, { hand: [140, 74] })],
    "Charge à deux mains devant les cuisses.|Montez les coudes, charge sous le menton.|Redescendez lentement.", { together: true, tip: "Arrêtez-vous avant toute gêne dans l'épaule." }]]);
  // Variante : mêmes images 2D et même matériel que l'exercice d'origine.
  const variant = (id, base, name, how) => { const b = from(base); L.push({ ...b, id, name, how: how.split("|"), tip: "Commencez par votre côté le plus faible et faites le même nombre de répétitions de l'autre." }); };
  variant("legext1", "legext", "Leg extension à une jambe", "Assis, une cheville sous le coussin.|Tendez la jambe.|Redescendez lentement.|Faites l'autre jambe.");
  variant("calf1", "calf", "Montée sur une pointe", "Debout sur un pied, une main sur un appui stable.|Montez sur la pointe.|Redescendez lentement.|Faites l'autre jambe.");
  variant("dbcalf1", "dbcalf", "Mollet à une jambe avec haltère", "Haltère du côté qui travaille, l'autre main sur un appui.|Montez sur la pointe.|Redescendez.|Faites l'autre jambe.");
  variant("legpresscalf1", "legpresscalf", "Mollet à la presse, une jambe", "Avant d'un pied sur le plateau.|Poussez avec la cheville.|Revenez lentement.|Faites l'autre jambe.");
  variant("dbsplit1", "dbsplit", "Fente bulgare un haltère", "Haltère à deux mains contre la poitrine, pied arrière sur un banc stable.|Descendez à la verticale.|Remontez.|Changez de jambe.");
  from("dbsplit").name = "Fente bulgare deux haltères";
  from("dbsplit1").oneLoad = true;
  ["legext1", "calf1", "dbcalf1", "legpresscalf1"].forEach(id => from(id).uni = true);
  // Les fentes bulgares se comptent jambe par jambe.
  ["dbsplit", "dbsplit1", "bulgare", "kbbulgare"].forEach(id => from(id).sides = true);

  // V40 : lot 5. Textes écrits pour l'application. make : reprend le secours 2D d'un exercice proche.
  // id | base | nom | muscles | consignes | matériel, options
  const make = (id, base, cat, eq, name, muscles, how, o = {}) => { const b = from(base); L.push({ ...b, equip: undefined, needs: undefined, sides: undefined, uni: undefined, one: undefined, prop: b.prop, tip: b.tip, ...{
    id, name, muscles, cat, eq, kb: eq === "kb", band: eq === "band", legs: cat === "Jambes", how: how.split("|"), breath: TEXT[cat][0], posture: TEXT[cat][1], errors: TEXT[cat][2], ...o } }); };
  const SM = { equip: "Machine Smith (barre guidée)", tip: "Réglez les butées de sécurité avant de charger." }, LM = { equip: "Landmine" };
  make("smithsquat", "backsquat", "Jambes", "machine", "Squat à la Smith", "Cuisses, fessiers", "Barre sur le haut du dos, pieds un peu en avant.|Descendez en contrôlant.|Remontez en poussant dans tout le pied.", SM);
  make("smithbulg", "bulgare", "Jambes", "machine", "Fente bulgare à la Smith", "Cuisses, fessiers", "Pied arrière sur un banc, barre sur le haut du dos.|Descendez à la verticale.|Poussez sur la jambe avant, puis changez.", { ...SM, sides: true });
  make("smithbench", "benchpress", "Poussée", "machine", "Développé couché à la Smith", "Pectoraux, triceps", "Banc placé pour que la barre tombe au milieu de la poitrine.|Descendez jusqu'à effleurer la poitrine.|Repoussez.", SM);
  make("smithincl", "barincline", "Poussée", "machine", "Développé incliné à la Smith", "Haut des pectoraux, épaules, triceps", "Banc incliné vers 30°, placé pour que la barre tombe sur le haut de la poitrine.|Descendez en contrôlant.|Repoussez sans verrouiller les coudes.", SM);
  make("smithohp", "barseatpress", "Poussée", "machine", "Développé épaules à la Smith", "Épaules, triceps", "Assis, dossier presque vertical.|Poussez au-dessus de la tête.|Redescendez jusqu'au menton.", SM);
  make("smithcalf", "barcalf", "Jambes", "machine", "Mollets à la Smith", "Mollets", "Barre sur le haut du dos.|Montez sur les pointes.|Redescendez lentement.", SM);
  make("smithhip", "barthrust", "Jambes", "machine", "Hip thrust à la Smith", "Fessiers, arrière des cuisses", "Haut du dos sur un banc, barre protégée sur les hanches.|Montez le bassin.|Redescendez en contrôlant.", SM);
  make("hacksquat", "legpress", "Jambes", "machine", "Hack squat", "Cuisses, fessiers", "Dos et épaules contre les coussins, pieds sur le plateau.|Débloquez la sécurité et descendez lentement.|Poussez sans verrouiller les genoux.", { equip: "Hack squat" });
  make("shouldermach", "barseatpress", "Poussée", "machine", "Développé épaules à la machine", "Épaules, triceps", "Réglez le siège : poignées à hauteur d'épaules.|Poussez vers le haut.|Redescendez sans relâcher.", { equip: "Machine à épaules" });
  make("inclmach", "chestmachine", "Poussée", "machine", "Développé incliné à la machine", "Haut des pectoraux, épaules, triceps", "Dos calé, poignées en haut de la poitrine.|Poussez vers l'avant et le haut.|Revenez lentement.", { equip: "Machine à pectoraux" });
  make("rowmach", "cablerow", "Tirage", "machine", "Rowing à la machine, poitrine en appui", "Dos, biceps", "Poitrine contre le coussin.|Tirez les coudes vers l'arrière.|Revenez jusqu'à l'étirement.", { equip: "Machine à dos" });
  make("highrow", "latpull", "Tirage", "machine", "Tirage haut à la machine", "Grand dorsal, haut du dos, biceps", "Poitrine contre le coussin, bras vers le haut.|Tirez les coudes vers les côtes.|Remontez en contrôlant.", { equip: "Machine à dos" });
  make("lateralm", "dblateral", "Poussée", "machine", "Élévations latérales à la machine", "Épaules, trapèzes", "Assis, avant-bras contre les coussins.|Montez les coudes à hauteur d'épaules.|Redescendez lentement.", { equip: "Machine à épaules" });
  make("seatlegcurl", "legext", "Jambes", "machine", "Leg curl assis", "Arrière des cuisses", "Dos calé, boudin derrière les chevilles, cuisses bloquées.|Ramenez les talons sous le siège.|Remontez lentement.", { equip: "Machine à ischio-jambiers" });
  make("abductor", "legext", "Jambes", "machine", "Machine à abducteurs", "Abducteurs, fessiers", "Assis, coussins à l'extérieur des genoux.|Écartez les jambes.|Refermez lentement.", { equip: "Machine abducteurs / adducteurs" });
  make("adductor", "legext", "Jambes", "machine", "Machine à adducteurs", "Adducteurs", "Assis, coussins à l'intérieur des genoux.|Rapprochez les jambes.|Ouvrez lentement, sans forcer l'étirement.", { equip: "Machine abducteurs / adducteurs" });
  make("bicepsm", "dbseatcurl", "Tirage", "machine", "Curl à la machine", "Biceps, avant-bras", "Bras posés sur le pupitre, coudes face à l'axe.|Montez les poignées.|Redescendez sans claquer la charge.", { equip: "Machine à biceps" });
  make("barpreacher", "dbseatcurl", "Tirage", "bar", "Curl au pupitre", "Biceps, avant-bras", "Arrière des bras posé sur le pupitre.|Montez la barre sans décoller les bras.|Redescendez presque jusqu'aux bras tendus.", { equip: "Pupitre à biceps" });
  make("calfmach", "barcalf", "Jambes", "machine", "Mollets debout à la machine", "Mollets", "Épaules sous les coussins, avant des pieds sur la marche.|Montez sur les pointes.|Descendez les talons lentement.", { equip: "Machine à mollets" });
  make("seatcalfm", "legpresscalf", "Jambes", "machine", "Mollets assis à la machine", "Mollets", "Assis, coussin sur les cuisses, avant des pieds sur la marche.|Montez les talons.|Redescendez lentement.", { equip: "Machine à mollets" });
  make("dbseatcalf", "legpresscalf", "Jambes", "db", "Mollets assis haltères", "Mollets", "Assis, un haltère posé sur chaque cuisse, avant des pieds surélevé.|Montez les talons.|Redescendez lentement.");
  make("backext", "sbextension", "Tirage", "machine", "Extension du dos au banc à lombaires", "Bas du dos, fessiers, arrière des cuisses", "Hanches sur le coussin, chevilles calées.|Descendez le buste, dos long.|Remontez jusqu'à l'alignement, pas plus haut.", { equip: "Banc à lombaires", noload: true });
  make("assistpull", "pullup", "Tirage", "machine", "Tractions assistées à la machine", "Dos, biceps", "Genoux sur le coussin.|Tirez jusqu'au menton au-dessus de la barre.|Redescendez bras presque tendus.", { equip: "Machine à tractions assistées", noload: true, tip: "Plus la charge affichée est grande, plus la machine vous aide : baissez-la pour progresser." });
  make("cablelat1", "latpull", "Tirage", "machine", "Tirage vertical un bras", "Grand dorsal, biceps", "Assis, une poignée en main, bras tendu vers le haut.|Tirez le coude vers la hanche.|Remontez lentement. Changez de bras.", { equip: "Poulie", sides: true });
  make("latunder", "latpull", "Tirage", "machine", "Tirage vertical supination", "Grand dorsal, biceps", "Paumes vers vous, mains à largeur d'épaules.|Tirez la barre au haut de la poitrine.|Remontez en contrôlant.", { equip: "Poulie" });
  make("cablechest", "cablefly", "Poussée", "machine", "Développé debout à la poulie", "Pectoraux, triceps, gainage", "Dos aux poulies, un pied devant, mains à la poitrine.|Poussez devant vous.|Revenez lentement.", { equip: "Poulie" });
  make("cablerdl", "barrdl", "Jambes", "machine", "Soulevé de terre roumain à la poulie", "Arrière des cuisses, fessiers", "Face à la poulie basse, barre en mains.|Reculez les hanches, dos plat.|Redressez-vous en serrant les fessiers.", { equip: "Poulie" });
  make("cableabd", "sidelegraise", "Jambes", "machine", "Abduction de hanche à la poulie", "Abducteurs, fessiers", "Sangle à la cheville la plus loin de la poulie.|Écartez la jambe sans pencher le buste.|Revenez lentement. Changez de côté.", { equip: "Poulie", sides: true });
  make("cablepush1", "cablepush", "Poussée", "machine", "Extension triceps un bras à la poulie", "Triceps", "Une poignée en main, coude au corps.|Tendez le bras vers le bas.|Remontez lentement. Changez de bras.", { equip: "Poulie", sides: true });
  make("bayesian", "cablecurl", "Tirage", "machine", "Curl bras en arrière à la poulie", "Biceps", "Dos à la poulie basse, bras légèrement en arrière.|Montez la main sans avancer le coude.|Redescendez jusqu'à l'étirement. Changez de bras.", { equip: "Poulie", sides: true });
  make("lmpress", "dbonepress", "Poussée", "bar", "Développé landmine un bras", "Épaules, haut des pectoraux, triceps", "Bout de la barre à l'épaule, un pied devant.|Poussez vers le haut et l'avant.|Ramenez à l'épaule. Changez de bras.", { ...LM, sides: true });
  make("lmsquat", "goblet", "Jambes", "bar", "Squat landmine", "Cuisses, fessiers, gainage", "Bout de la barre tenu contre la poitrine.|Descendez buste droit.|Remontez en poussant dans le sol.", LM);
  make("tbar", "barrow", "Tirage", "bar", "Rowing barre en T (landmine)", "Dos, biceps", "Barre entre les jambes, dos plat.|Tirez vers le ventre.|Redescendez en contrôlant.", LM);
  make("lmrow", "dbonerow", "Tirage", "bar", "Rowing landmine un bras", "Dos, biceps", "À côté du bout de la barre, main libre sur la cuisse.|Tirez vers la hanche.|Redescendez. Changez de bras.", { ...LM, sides: true });
  make("trapdl", "deadlift", "Jambes", "bar", "Soulevé de terre barre hexagonale", "Fessiers, cuisses, arrière des cuisses, dos", "Au centre de la barre, poignées sur les côtés.|Dos plat, poussez le sol.|Redescendez en reculant les hanches.", { equip: "Trap bar (hexagonale)" });
  make("barbox", "backsquat", "Jambes", "bar", "Squat sur box à la barre", "Cuisses, fessiers", "Box derrière vous, barre sur le haut du dos.|Reculez les hanches et touchez la box sans vous relâcher.|Remontez.", { equip: "Box (caisson)" });
  make("sitstand", "squat", "Jambes", "body", "Assis-debout", "Cuisses, fessiers", "Devant une chaise stable.|Asseyez-vous lentement.|Relevez-vous sans élan ni appui des mains.");
  make("dbthrust", "barthrust", "Jambes", "db", "Hip thrust haltère", "Fessiers, arrière des cuisses", "Haut du dos sur un banc, haltère sur les hanches.|Montez le bassin.|Redescendez en contrôlant.");
  make("dbfarmer", "kbfarmer", "Tronc", "db", "Marche du fermier haltères", "Gainage, poigne, trapèzes", "Un haltère dans chaque main.|Marchez à petits pas, épaules basses.|Gardez le buste droit.");
  make("kbsuitcase", "dbsuitcase", "Tronc", "kb", "Marche de la valise kettlebell", "Obliques, gainage, poigne", "Une kettlebell d'un seul côté.|Marchez sans pencher.|Changez de main.");
  make("dbfrontsquat", "kbfrontsquat", "Jambes", "db", "Front squat haltères", "Cuisses, gainage", "Un haltère sur chaque épaule.|Descendez, buste droit.|Remontez.");
  make("dbonerdl", "kbonerdl", "Jambes", "db", "Soulevé de terre sur une jambe haltère", "Fessiers, arrière des cuisses, équilibre", "Haltère en main, en appui sur une jambe.|Penchez-vous, la jambe libre monte derrière.|Redressez-vous. Changez de côté.", { sides: true });
  make("dbseatlat", "dblateral", "Poussée", "db", "Élévations latérales assis", "Épaules, trapèzes", "Assis au bord d'un banc, dos droit.|Montez les bras à hauteur d'épaules.|Redescendez lentement.");
  make("dbchestfly", "dbrear", "Tirage", "db", "Oiseau sur banc incliné", "Arrière des épaules, haut du dos", "Poitrine sur un banc incliné.|Ouvrez les bras sur les côtés.|Refermez lentement.", { equip: "Banc inclinable" });
  make("kbrack", "kbfarmer", "Tronc", "kb", "Marche kettlebells aux épaules", "Gainage, épaules", "Une kettlebell posée à chaque épaule.|Marchez, coudes au corps.|Respirez sans cambrer.", { twoLoads: true });
  make("kboverwalk", "kbfarmer", "Tronc", "kb", "Marche bras tendu au-dessus de la tête", "Épaules, gainage", "Une kettlebell bras tendu vers le haut.|Marchez, côtes basses.|Changez de bras.", { tip: "Charge légère. Gardez un espace dégagé autour de vous." });
  make("bandbridge", "bridge", "Jambes", "band", "Pont fessier avec élastique", "Fessiers, arrière des cuisses", "Élastique court au-dessus des genoux.|Montez le bassin en poussant les genoux vers l'extérieur.|Redescendez.");
  make("bandpullup", "pullup", "Tirage", "band", "Tractions avec élastique", "Dos, biceps", "Élastique noué à la barre, un genou dedans.|Tirez jusqu'au menton au-dessus de la barre.|Redescendez en contrôlant.", { needs: "Barre de traction", prop: "bar", tip: "Vérifiez l'élastique et le nœud avant chaque série." });
  make("bandrear", "dbrear", "Tirage", "band", "Oiseau à l'élastique", "Arrière des épaules, haut du dos", "Élastique sous les pieds, buste penché.|Ouvrez les bras.|Refermez lentement.");
  make("bandrow2", "barrow", "Tirage", "band", "Rowing penché à l'élastique", "Dos, biceps", "Élastique sous les pieds, dos plat.|Tirez les coudes vers l'arrière.|Redescendez lentement.");
  make("bandtri", "triceps", "Poussée", "band", "Extension nuque à l'élastique", "Triceps", "Élastique coincé sous le pied arrière.|Tendez les bras vers le haut, coudes près de la tête.|Redescendez lentement.");
  make("bandwalk", "wallsit", "Jambes", "band", "Pas latéraux avec élastique", "Abducteurs, fessiers", "Élastique court au-dessus des genoux, jambes fléchies.|Faites des pas de côté sans relâcher l'élastique.|Revenez dans l'autre sens.", { hold: undefined });
  make("clamshell", "sideplank", "Jambes", "body", "Ouverture de hanche sur le côté (clamshell)", "Abducteurs, fessiers", "Allongé sur le côté, genoux pliés, pieds joints.|Ouvrez le genou du dessus sans rouler en arrière.|Refermez. Changez de côté.", { hold: undefined, sides: true });
  make("frogpump", "bridge", "Jambes", "body", "Pont fessier pieds joints (frog pump)", "Fessiers", "Sur le dos, plantes de pieds jointes, genoux ouverts.|Montez le bassin.|Redescendez sans vous reposer.");
  make("stepcalf", "calf", "Jambes", "body", "Mollets sur une marche", "Mollets", "Avant des pieds sur une marche, mains au mur.|Montez sur les pointes.|Descendez les talons sous la marche.");
  make("kneeplank", "plank", "Tronc", "body", "Planche sur les genoux", "Abdominaux, épaules", "Avant-bras au sol, coudes sous les épaules.|Alignez épaules, bassin et genoux.|Tenez en respirant.", { hold: true });
  make("slidecurl", "bridge", "Jambes", "body", "Leg curl glissé au sol", "Arrière des cuisses, fessiers", "Talons sur une serviette, bassin levé.|Laissez glisser les talons.|Ramenez-les sans poser le bassin.");
  make("beartap", "shouldertap", "Tronc", "body", "Position de l'ours, touche d'épaule", "Abdominaux, épaules", "À quatre pattes, genoux décollés.|Touchez l'épaule opposée.|Alternez, bassin immobile.");
  make("inclclimb", "climber", "Tronc", "body", "Mountain climber mains surélevées", "Abdominaux, cuisses, cardio", "Mains sur un support stable.|Ramenez un genou vers la poitrine.|Alternez.");
  make("elliptical", "bike", "Cardio", "machine", "Vélo elliptique", "Cardio, cuisses, fessiers", "Pieds à plat, poignées en mains.|Poussez et tirez de façon fluide.|Gardez le buste droit.", { equip: "Vélo elliptique" });
  make("airbike", "bike", "Cardio", "machine", "Air bike", "Cardio, cuisses, épaules", "Réglez la selle à hauteur de hanche.|Pédalez en poussant et tirant les bras.|Dosez l'effort : la résistance suit votre vitesse.", { equip: "Air bike" });
  make("walk", "treadmill", "Cardio", "machine", "Marche rapide sur tapis", "Cardio, mollets, fessiers", "Commencez lentement, puis accélérez.|Marchez à grands pas naturels.|Une légère pente augmente l'effort.", { equip: "Tapis de course" });
  make("walklunge", "revlunge", "Jambes", "body", "Fentes marchées", "Cuisses, fessiers, équilibre", "Faites un grand pas devant et descendez.|Poussez sur le pied avant pour avancer.|Enchaînez avec l'autre jambe.");
  make("dbwalklunge", "revlunge", "Jambes", "db", "Fentes marchées haltères", "Cuisses, fessiers, équilibre", "Un haltère dans chaque main.|Faites un grand pas devant et descendez.|Avancez et changez de jambe.");

  make("dipslest", "dips", "Poussée", "dips", "Dips lestés", "Triceps, pectoraux, épaules", "Lest accroché à une ceinture, disque entre les cuisses.|Descendez en pliant les coudes, sans laisser le disque balancer.|Arrêtez-vous bras à l'horizontale, puis repoussez.", { needs: "Barres à dips", lest: true, tip: "Ajoutez du lest quand vous réussissez 3 séries de 10 dips au poids du corps, sans douleur à l'épaule." });

  // Familles : un même mouvement, une seule fiche. Chaque version (id) garde ses charges et son historique.
  // nom | id Matériel[/Exécution], ...
  const PDC = "Poids du corps", KB = "Kettlebell", DB = "Haltères", BAR = "Barre", EL = "Élastique", PO = "Poulie", MA = "Machine", SB = "Swiss ball", SG = "Smith", LA = "Landmine";
  Exercises.families = [
    ["Squat", ["squat", PDC], ["goblet", KB], ["dbsquat", DB], ["backsquat", BAR], ["bandsquat", EL], ["smithsquat", SG], ["lmsquat", LA]],
    ["Front squat", ["frontsquat", BAR], ["kbfrontsquat", KB], ["dbfrontsquat", DB]],
    ["Squat sumo", ["sumosquat", PDC], ["dbsumo", DB]],
    ["Squat fendu", ["splitsquat", PDC], ["barsplit", BAR]],
    ["Squat avec pause", ["pausesquat", PDC], ["pausebacksquat", BAR]],
    ["Fente arrière", ["lunge", PDC], ["kblunge", KB], ["dblunge", DB], ["barlunge", BAR]],
    ["Fente latérale", ["sidelunge", PDC], ["dbsidelunge", DB]],
    ["Fente bulgare", ["bulgare", PDC], ["kbbulgare", KB], ["dbsplit", DB, "Deux haltères"], ["dbsplit1", DB, "Un haltère"], ["smithbulg", SG]],
    ["Montée sur banc", ["stepup", PDC], ["dbstepup", DB]],
    ["Soulevé de terre", ["deadlift", KB], ["bardl", BAR], ["trapdl", "Barre hexagonale"]],
    ["Soulevé de terre roumain", ["kbrdl", KB], ["dbrdl", DB], ["barrdl", BAR], ["cablerdl", PO]],
    ["Soulevé de terre sur une jambe", ["kbonerdl", KB], ["dbonerdl", DB]],
    ["Squat sur box ou chaise", ["sitstand", PDC], ["barbox", BAR]],
    ["Pont fessier", ["bridge", PDC], ["bandbridge", EL]],
    ["Fentes marchées", ["walklunge", PDC], ["dbwalklunge", DB]],
    ["Abduction de hanche debout", ["sidelegraise", PDC], ["cableabd", PO]],
    ["Soulevé de terre sumo", ["kbsumodl", KB], ["barsumo", BAR]],
    ["Good morning", ["goodmorning", PDC], ["barmorning", BAR]],
    ["Hip thrust", ["hipthrust", PDC], ["dbthrust", DB], ["barthrust", BAR], ["smithhip", SG]],
    ["Leg curl", ["legcurl", MA, "Allongé"], ["seatlegcurl", MA, "Assis"], ["slidecurl", PDC], ["sblegcurl", SB]],
    ["Leg extension", ["legext", MA, "Deux jambes"], ["legext1", MA, "Une jambe"]],
    ["Presse à cuisses", ["legpress", MA, "Deux jambes"], ["legpressone", MA, "Une jambe"]],
    ["Mollets", ["calf", PDC, "Deux jambes"], ["calf1", PDC, "Une jambe"], ["stepcalf", PDC, "Sur une marche"], ["dbcalf", DB, "Deux jambes"], ["dbcalf1", DB, "Une jambe"], ["barcalf", BAR], ["legpresscalf", "Presse", "Deux jambes"], ["legpresscalf1", "Presse", "Une jambe"], ["calfmach", MA], ["smithcalf", SG]],
    ["Mollets assis", ["dbseatcalf", DB], ["seatcalfm", MA]],
    ["Extension de hanche", ["backkick", PDC], ["cablekick", PO]],
    ["Pompes", ["pushup", PDC], ["bandpushup", EL], ["sbpushup", SB]],
    ["Dips", ["dips", PDC], ["dipslest", "Lesté"]],
    ["Développé épaules", ["press", KB, "Un bras"], ["kbpress2", KB, "Deux mains"], ["dbpress", DB, "Deux bras"], ["dbonepress", DB, "Un bras"], ["ohp", BAR], ["bandoverhead", EL]],
    ["Développé épaules assis", ["dbseatpress", DB], ["barseatpress", BAR], ["shouldermach", MA], ["smithohp", SG]],
    ["Push press", ["kbpushpress", KB], ["pushpressbar", BAR]],
    ["Thruster", ["thruster", KB], ["dbthruster", DB]],
    ["Développé couché", ["dbbench", DB], ["benchpress", BAR], ["smithbench", SG], ["chestmachine", MA], ["cablechest", PO]],
    ["Développé incliné", ["dbincline", DB], ["barincline", BAR], ["smithincl", SG], ["inclmach", MA]],
    ["Développé au sol", ["floorpress", KB], ["dbfloor", DB], ["barfloor", BAR]],
    ["Élévations latérales", ["dblateral", DB, "Debout"], ["dbseatlat", DB, "Assis"], ["bandlateral", EL], ["cablelateral", PO], ["lateralm", MA]],
    ["Élévations frontales", ["dbfront", DB], ["barfront", BAR], ["bandfront", EL], ["cablefrontraise", PO]],
    ["Écarté pectoraux", ["dbfly", DB], ["bandfly", EL], ["cablefly", PO, "Poulie haute"], ["cableflylow", PO, "Poulie basse"], ["pecdeck", MA]],
    ["Extension triceps nuque", ["triceps", KB], ["dboverext", DB], ["bandtri", EL], ["cableoverext", PO]],
    ["Extension triceps couché", ["dbskull", DB], ["barskull", BAR]],
    ["Extension triceps vers le bas", ["pushdown", EL], ["cablepush", PO, "Deux bras"], ["cablepush1", PO, "Un bras"]],
    ["Planche", ["plank", PDC, "Complète"], ["kneeplank", PDC, "Sur les genoux"], ["sbplank", SB]],
    ["Mountain climber", ["climber", PDC, "Au sol"], ["inclclimb", PDC, "Mains surélevées"]],
    ["Marche du fermier", ["kbfarmer", KB], ["dbfarmer", DB]],
    ["Marche de la valise", ["kbsuitcase", KB], ["dbsuitcase", DB]],
    ["Curl au pupitre", ["barpreacher", BAR], ["bicepsm", MA]],
    ["Tractions pronation", ["pullup", PDC], ["bandpullup", EL], ["assistpull", MA]],
    ["Crunch", ["crunch", PDC], ["sbcrunch", SB], ["cablecrunch", PO]],
    ["Relevé de buste", ["situp", PDC], ["wbsitup", "Wall ball"]],
    ["Rotation russe", ["russian", PDC], ["kbrussian", KB], ["wbtwist", "Wall ball"]],
    ["Bûcheron", ["mbchop", "Medicine ball"], ["cablechop", PO]],
    ["Presse Pallof", ["pallof", EL], ["cablepallof", PO]],
    ["Curl", ["kbcurl", KB, "Un bras"], ["curl2", KB, "Deux mains"], ["dbcurl", DB], ["barcurl", BAR], ["bandcurl", EL], ["cablecurl", PO]],
    ["Curl marteau", ["hammer", DB], ["bandhammer", EL], ["cablehammer", PO]],
    ["Rowing buste penché", ["kbrow2", KB], ["dbrow", DB], ["barrow", BAR], ["bandrow2", EL], ["tbar", LA]],
    ["Rowing un bras", ["row", KB], ["dbonerow", DB], ["cableonerow", PO], ["lmrow", LA]],
    ["Tirage horizontal", ["bandrow", EL], ["cablerow", PO], ["rowmach", MA]],
    ["Tirage vertical", ["bandpulldown", EL], ["latpull", PO, "Prise large"], ["cableclose", PO, "Prise serrée"], ["latunder", PO, "Prise supination"], ["cablelat1", PO, "Un bras"], ["highrow", MA]],
    ["Shrugs", ["dbshrug", DB], ["barshrug", BAR]],
    ["Tirage menton", ["kbupright", KB], ["dbupright", DB], ["barupright", BAR], ["cableupright", PO]],
    ["Pull-over allongé", ["pullover", KB], ["dbpullover", DB], ["barpullover", BAR]],
    ["Face pull", ["facepull", EL], ["cablefacepull", PO]],
    ["Oiseau", ["dbrear", DB, "Debout"], ["dbchestfly", DB, "Sur banc"], ["bandrear", EL], ["cablerear", PO], ["reversepec", MA]]
  ].map(([name, ...list]) => ({ key: list[0][0], name, list: list.map(([id, gear, mode]) => ({ id, gear, mode })) }));
  Exercises.families.forEach(f => f.list.forEach(m => { from(m.id).family = f; }));
})();
