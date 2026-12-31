// Bibliothèque d'exercices et animations (silhouette 2D vue de profil).
const Exercises = (() => {
  // Pose : h = hanche, t = angle du buste, arm = [angle, portée] depuis l'épaule
  // ou hand = point fixe, f = pied. Les suffixes 2 désignent le côté éloigné.
  const stand = { h: [120, 121], t: -88, f: [120, 212] };
  const P = (base, more) => ({ ...base, ...more });
  const lying = { h: [130, 207], t: 180, f: [178, 212] };
  const bug = { h: [130, 205], t: 180, hand: [70, 145], f: [176, 159] };

  const LIST = [
    { id: "squat", name: "Squat", legs: true, muscles: "Cuisses, fessiers, gainage", track: "h",
      frames: [P(stand, { arm: [85, 61] }), P(stand, { h: [92, 170], t: -55, arm: [0, 61] })], labels: ["Debout", "Position basse"],
      how: ["Pieds largeur d'épaules, pointes légèrement ouvertes.", "Reculez les hanches puis pliez les genoux.", "Descendez aussi bas que vous le contrôlez, puis poussez dans le sol."],
      breath: "Inspirez en descendant, soufflez en remontant.", posture: "Dos neutre, talons au sol, genoux dans l'axe des pieds.", errors: ["Talons qui décollent", "Genoux qui rentrent", "Dos qui s'arrondit"], tip: "Une chaise derrière vous peut servir de repère de profondeur." },
    { id: "pushup", name: "Pompes", muscles: "Pectoraux, épaules, triceps, gainage", track: "s",
      frames: [{ h: [125, 176], t: -22, hand: [178, 212], f: [40, 212] }, { h: [131, 199], t: -7, hand: [178, 212], f: [40, 212] }], labels: ["Bras tendus", "Poitrine près du sol"],
      how: ["Mains sous les épaules, corps aligné.", "Pliez les coudes vers l'arrière.", "Repoussez le sol jusqu'à tendre les bras."],
      breath: "Inspirez en descendant, soufflez en poussant.", posture: "Ventre et fessiers serrés.", errors: ["Bassin qui tombe", "Coudes très écartés", "Amplitude trop courte"], tip: "Plus facile : mains sur un support surélevé et stable." },
    { id: "bridge", name: "Pont fessier", legs: true, muscles: "Fessiers, arrière des cuisses", track: "h",
      frames: [P(lying, { hand: [131, 213] }), P(lying, { h: [128, 178], t: 153, hand: [133, 213] })], labels: ["Bassin au sol", "Bassin levé"],
      how: ["Allongé, genoux pliés, pieds à plat.", "Poussez dans les talons pour lever le bassin.", "Marquez une pause, puis redescendez lentement."],
      breath: "Soufflez en montant.", posture: "Côtes basses, bas du dos sans cambrure.", errors: ["Cambrer pour monter plus haut", "Pousser sur la pointe des pieds"], tip: "Serrez les fessiers une seconde en haut." },
    { id: "lunge", name: "Fente arrière", legs: true, muscles: "Cuisses, fessiers, équilibre", track: "h",
      frames: [P(stand, { arm: [95, 60] }), P(stand, { h: [98, 168], t: -86, arm: [95, 60], f: [128, 212], f2: [45, 210] })], labels: ["Debout", "Genou arrière près du sol"],
      how: ["Debout, pieds largeur de hanches.", "Reculez un pied et descendez à la verticale.", "Poussez sur le pied avant pour revenir. Alternez."],
      breath: "Inspirez en descendant, soufflez en remontant.", posture: "Buste droit, pied avant entièrement posé.", errors: ["Pas trop court", "Genou avant qui rentre"], tip: "Tenez-vous à un mur si l'équilibre manque." },
    { id: "plank", name: "Planche", muscles: "Abdominaux, épaules, fessiers", track: null, hold: true,
      frames: [{ h: [130, 191], t: -11, hand: [220, 212], f: [40, 212] }, { h: [130, 189], t: -10, hand: [220, 212], f: [40, 212] }], labels: ["Tenez la position", "Respirez"],
      how: ["Avant-bras au sol, coudes sous les épaules.", "Alignez épaules, bassin et talons.", "Tenez sans bloquer la respiration."],
      breath: "Respiration calme et continue.", posture: "Regard vers le sol, ventre serré.", errors: ["Bassin trop haut ou trop bas", "Apnée"], tip: "Plus facile : genoux au sol." },
    { id: "deadbug", name: "Dead bug", muscles: "Abdominaux profonds, coordination", track: "w",
      frames: [bug, P(bug, { hand: [12, 196], f2: [220, 196], hand2: [70, 145] }), bug, P(bug, { hand2: [12, 196], f: [220, 196], f2: [176, 159], hand: [70, 145] })], labels: ["Départ", "Bras et jambe opposés tendus", "Retour", "Autre côté"],
      how: ["Sur le dos, bras au plafond, genoux au-dessus des hanches.", "Tendez lentement un bras et la jambe opposée.", "Revenez, puis changez de côté."],
      breath: "Soufflez en tendant.", posture: "Bas du dos en contact avec le sol.", errors: ["Aller trop vite", "Dos qui se décolle"], tip: "Réduisez l'amplitude si le dos se creuse." },
    { id: "swing", name: "Swing", kb: true, legs: true, muscles: "Fessiers, arrière des cuisses, dos, gainage", track: "w",
      frames: [P(stand, { h: [95, 140], t: -28, arm: [118, 61] }), P(stand, { arm: [55, 61] }), P(stand, { t: -92, arm: [0, 61] }), P(stand, { arm: [55, 61] })], labels: ["Charnière de hanche", "Extension explosive", "Hauteur de poitrine", "Retour contrôlé"],
      how: ["Tenez la kettlebell à deux mains, pieds plus larges que les hanches.", "Envoyez-la entre les jambes en reculant les hanches.", "Projetez les hanches vers l'avant : les bras suivent."],
      breath: "Soufflez à l'extension.", posture: "Dos neutre ; le mouvement vient des hanches, pas des bras.", errors: ["Faire un squat", "Tirer avec les épaules", "Se pencher en arrière en haut"], tip: "Apprenez d'abord la charnière avec le soulevé de terre." },
    { id: "goblet", name: "Goblet squat", kb: true, legs: true, muscles: "Cuisses, fessiers, gainage", track: "w",
      frames: [P(stand, { arm: [48, 30] }), P(stand, { h: [96, 171], t: -70, arm: [48, 30] })], labels: ["Debout", "Position basse"],
      how: ["Tenez la kettlebell contre la poitrine.", "Descendez entre les hanches, buste fier.", "Poussez dans le sol pour remonter."],
      breath: "Inspirez en descendant, soufflez en remontant.", posture: "Charge près du corps, talons au sol.", errors: ["Charge qui s'éloigne", "Genoux qui rentrent"], tip: "La charge devant aide à garder le buste droit." },
    { id: "deadlift", name: "Soulevé de terre", kb: true, legs: true, muscles: "Arrière des cuisses, fessiers, dos", track: "w",
      frames: [P(stand, { h: [95, 156], t: -30, hand: [146, 188] }), P(stand, { hand: [126, 122] })], labels: ["Charge au sol", "Debout"],
      how: ["Kettlebell entre les pieds.", "Reculez les hanches et saisissez la poignée.", "Poussez le sol et redressez-vous sans tirer avec les bras."],
      breath: "Inspirez et gainez en bas, soufflez en haut.", posture: "Dos neutre, épaules un peu devant la charge.", errors: ["Dos rond", "Charge loin du corps", "Cambrer en haut"], tip: "Imaginez fermer une porte avec les fesses." },
    { id: "row", name: "Rowing un bras", kb: true, muscles: "Dos, biceps, arrière des épaules", track: "w",
      frames: [P(stand, { h: [95, 135], t: -20, hand: [153, 172], hand2: [122, 152] }), P(stand, { h: [95, 135], t: -20, hand: [128, 134], hand2: [122, 152] })], labels: ["Bras tendu", "Coude vers la hanche"],
      how: ["Penchez le buste, main libre en appui sur la cuisse.", "Tirez le coude vers la hanche.", "Redescendez lentement. Changez de bras."],
      breath: "Soufflez en tirant.", posture: "Dos plat, épaules parallèles au sol.", errors: ["Buste qui tourne", "Épaule qui monte vers l'oreille"], tip: "Pause d'une seconde en haut." },
    { id: "press", name: "Développé épaule", kb: true, muscles: "Épaules, triceps, gainage", track: "w",
      frames: [P(stand, { hand: [141, 72] }), P(stand, { hand: [126, 0] })], labels: ["Charge à l'épaule", "Bras tendu"],
      how: ["Kettlebell à l'épaule, poignet droit.", "Poussez vers le plafond.", "Redescendez avec contrôle. Changez de bras."],
      breath: "Soufflez en poussant.", posture: "Fessiers et ventre serrés.", errors: ["Cambrer le dos", "Poignet cassé"], tip: "Commencez avec la charge la plus légère." },
    { id: "floorpress", name: "Développé au sol", kb: true, muscles: "Pectoraux, triceps, épaules", track: "w",
      frames: [P(lying, { hand: [93, 180] }), P(lying, { hand: [71, 147] })], labels: ["Coude au sol", "Bras tendu"],
      how: ["Allongé, genoux pliés, kettlebell tenue au-dessus du coude.", "Poussez jusqu'à tendre le bras.", "Redescendez jusqu'à poser doucement le coude."],
      breath: "Soufflez en poussant.", posture: "Épaule posée, poignet droit.", errors: ["Poser le coude brutalement", "Coude très écarté"], tip: "Installez la charge à deux mains, sur le côté." },
    { id: "superman", name: "Superman", muscles: "Bas du dos, fessiers, arrière des épaules", track: null,
      frames: [{ h: [110, 208], t: 0, arm: [0, 61], f: [18, 209] }, { h: [110, 208], t: -15, arm: [-14, 61], f: [21, 186] }], labels: ["Au sol", "Bras et jambes levés"],
      how: ["À plat ventre, bras tendus devant.", "Levez légèrement bras, poitrine et jambes.", "Tenez une seconde, puis reposez."], breath: "Soufflez en levant.", posture: "Regard vers le sol, nuque longue.", errors: ["Monter trop haut", "Casser la nuque"], tip: "Plus facile : levez seulement les bras." },
    { id: "hollow", name: "Gainage creux", muscles: "Abdominaux", track: null, hold: true,
      frames: [{ h: [120, 208], t: -160, arm: [195, 60], f: [208, 182] }, { h: [120, 208], t: -158, arm: [197, 60], f: [208, 180] }], labels: ["Tenez la position", "Respirez"],
      how: ["Sur le dos, bas du dos plaqué au sol.", "Décollez épaules et jambes.", "Tenez sans que le dos se creuse."], breath: "Respiration courte et régulière.", posture: "Menton légèrement rentré.", errors: ["Dos qui se décolle", "Apnée"], tip: "Plus facile : genoux pliés et bras le long du corps." },
    { id: "climber", name: "Mountain climber", legs: true, muscles: "Gainage, épaules, cuisses, cardio", track: null,
      frames: [{ h: [120, 172], t: -20, hand: [178, 212], f: [115, 205], f2: [40, 212] }, { h: [120, 172], t: -20, hand: [178, 212], f: [40, 212], f2: [115, 205] }], labels: ["Genou vers la poitrine", "Autre jambe"],
      how: ["Position de pompe, bras tendus.", "Ramenez un genou vers la poitrine.", "Alternez à un rythme contrôlé."], breath: "Respirez sans bloquer.", posture: "Bassin stable, épaules au-dessus des mains.", errors: ["Fesses trop hautes", "Rythme non contrôlé"], tip: "Plus facile : posez chaque pied lentement." },
    { id: "pike", name: "Pompes piquées", muscles: "Épaules, triceps", track: "s",
      frames: [{ h: [105, 124], t: 40, hand: [178, 212], f: [72, 212] }, { h: [110, 134], t: 60, hand: [178, 212], f: [72, 212] }], labels: ["Bras tendus", "Tête près du sol"],
      how: ["Mains au sol, bassin haut, en V inversé.", "Pliez les coudes pour approcher la tête du sol.", "Repoussez jusqu'à tendre les bras."], breath: "Inspirez en descendant, soufflez en poussant.", posture: "Ventre serré, coudes vers l'arrière.", errors: ["Coudes écartés", "Tête qui touche brutalement"], tip: "Commencez avec une petite amplitude." },
    { id: "kbcurl", name: "Curl", kb: true, muscles: "Biceps, avant-bras", track: "w",
      frames: [P(stand, { arm: [88, 61] }), P(stand, { arm: [25, 21] })], labels: ["Bras tendu", "Charge à l'épaule"],
      how: ["Debout, kettlebell en main.", "Pliez le coude sans le déplacer.", "Redescendez lentement. Changez de bras."], breath: "Soufflez en montant.", posture: "Coude collé au corps.", errors: ["Balancer le buste", "Avancer le coude"], tip: "À deux mains sur une seule charge si elle est lourde." },
    { id: "triceps", name: "Extension triceps", kb: true, muscles: "Triceps", track: "w",
      frames: [P(stand, { hand: [99, 48] }), P(stand, { hand: [124, -1] })], labels: ["Charge derrière la tête", "Bras tendus"],
      how: ["Kettlebell tenue à deux mains au-dessus de la tête.", "Descendez-la derrière la tête en pliant les coudes.", "Tendez les bras sans bouger les coudes."], breath: "Soufflez en tendant.", posture: "Côtes basses, coudes vers l'avant.", errors: ["Cambrer le dos", "Coudes qui s'écartent"], tip: "Commencez léger : la charge passe près de la tête." },
    { id: "pullover", name: "Pull-over au sol", kb: true, muscles: "Grand dorsal, pectoraux, gainage", track: "w",
      frames: [P(lying, { arm: [-90, 60] }), P(lying, { arm: [-168, 60] })], labels: ["Bras à la verticale", "Bras derrière la tête"],
      how: ["Allongé, genoux pliés, kettlebell à deux mains.", "Descendez-la derrière la tête, bras presque tendus.", "Ramenez-la au-dessus de la poitrine."], breath: "Inspirez en descendant, soufflez en remontant.", posture: "Bas du dos au sol.", errors: ["Dos qui se cambre", "Descendre trop bas"], tip: "Arrêtez-vous avant toute gêne à l'épaule." },
    { id: "bandrow", name: "Tirage élastique", band: true, anchor: [228, 72], muscles: "Dos, biceps", track: "w",
      frames: [P(stand, { hand: [182, 70] }), P(stand, { hand: [128, 86] })], labels: ["Bras tendus", "Coudes en arrière"],
      how: ["Fixez l'élastique à un point solide, à hauteur de poitrine.", "Tirez les coudes le long du corps.", "Revenez lentement."], breath: "Soufflez en tirant.", posture: "Buste droit, épaules basses.", errors: ["Se pencher en arrière", "Hausser les épaules"], tip: "Vérifiez que l'ancrage ne peut pas lâcher." },
    { id: "bandpress", name: "Développé poitrine élastique", band: true, anchor: [14, 72], muscles: "Pectoraux, triceps, épaules", track: "w",
      frames: [P(stand, { hand: [134, 75] }), P(stand, { hand: [182, 64] })], labels: ["Mains à la poitrine", "Bras tendus"],
      how: ["Élastique fixé derrière vous, à hauteur de poitrine.", "Poussez les mains droit devant.", "Revenez lentement."], breath: "Soufflez en poussant.", posture: "Ventre serré, dos droit.", errors: ["Cambrer", "Retour trop rapide"], tip: "Éloignez-vous de l'ancrage pour durcir." },
    { id: "bandcurl", name: "Curl élastique", band: true, anchor: [124, 218], muscles: "Biceps", track: "w",
      frames: [P(stand, { arm: [88, 61] }), P(stand, { arm: [25, 21] })], labels: ["Bras tendus", "Mains aux épaules"],
      how: ["Debout sur l'élastique.", "Pliez les coudes sans les déplacer.", "Redescendez lentement."], breath: "Soufflez en montant.", posture: "Coudes collés au corps.", errors: ["Balancer le buste", "Lâcher la tension"], tip: "Écartez les pieds pour durcir." },
    { id: "bandoverhead", name: "Développé épaule élastique", band: true, anchor: [120, 218], muscles: "Épaules, triceps", track: "w",
      frames: [P(stand, { hand: [141, 72] }), P(stand, { hand: [126, 0] })], labels: ["Mains aux épaules", "Bras tendus"],
      how: ["Debout sur l'élastique, mains aux épaules.", "Poussez vers le plafond.", "Redescendez avec contrôle."], breath: "Soufflez en poussant.", posture: "Fessiers et ventre serrés.", errors: ["Cambrer le dos", "Élastique mal tenu sous les pieds"], tip: "Vérifiez l'élastique avant de commencer." },
    { id: "pushdown", name: "Triceps à l'élastique", band: true, anchor: [176, -10], muscles: "Triceps", track: "w",
      frames: [P(stand, { arm: [33, 31] }), P(stand, { arm: [84, 61] })], labels: ["Coudes pliés", "Bras tendus"],
      how: ["Élastique fixé en hauteur, à un point solide.", "Coudes au corps, tendez les bras vers le bas.", "Remontez lentement."], breath: "Soufflez en poussant.", posture: "Buste droit, coudes immobiles.", errors: ["Coudes qui bougent", "S'aider du poids du corps"], tip: "Vérifiez que l'ancrage ne peut pas lâcher." }
  ];

  const rad = d => d * Math.PI / 180;
  const along = (p, a, l) => [p[0] + l * Math.cos(rad(a)), p[1] + l * Math.sin(rad(a))];
  const mix = (a, b, x) => a + (b - a) * x;
  const mixP = (a, b, x) => [mix(a[0], b[0], x), mix(a[1], b[1], x)];
  // Articulation intermédiaire (coude ou genou) d'un membre à deux segments.
  function joint(root, end, l1, l2, side) {
    const dx = end[0] - root[0], dy = end[1] - root[1];
    const d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, Math.hypot(dx, dy)));
    const a = Math.atan2(dy, dx), b = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
    const j = [root[0] + l1 * Math.cos(a + side * b), root[1] + l1 * Math.sin(a + side * b)];
    const e = [root[0] + d * Math.cos(a), root[1] + d * Math.sin(a)];
    return [j, e];
  }
  function solve(pose) {
    const hip = pose.h, sh = along(hip, pose.t, 60), head = along(sh, pose.t, 20);
    const hand = pose.hand || along(sh, pose.arm[0], pose.arm[1]);
    const limb = (root, end, l1, l2, side) => { const [j, e] = joint(root, end, l1, l2, side); return [root, j, e]; };
    return {
      hip, sh, head,
      arm: limb(sh, hand, 32, 30, 1), arm2: limb(sh, pose.hand2 || hand, 32, 30, 1),
      leg: limb(hip, pose.f, 46, 46, -1), leg2: limb(hip, pose.f2 || pose.f, 46, 46, -1)
    };
  }
  // Position à l'instant u (0 à 1) du cycle.
  function at(ex, u) {
    const n = ex.frames.length, pos = (u % 1) * n, i = Math.floor(pos);
    const raw = Math.min(1, (pos - i) / 0.8), x = raw * raw * (3 - 2 * raw); // courte pause à chaque étape
    const A = solve(ex.frames[i]), B = solve(ex.frames[(i + 1) % n]);
    const pa = ex.frames[i], pb = ex.frames[(i + 1) % n];
    const ends = p => { const s = solve(p); return { h: p.h, t: p.t, hand: s.arm[2], hand2: s.arm2[2], f: p.f, f2: p.f2 || p.f }; };
    let pose;
    if (pa.arm && pb.arm) { // balancier : on interpole l'angle pour garder l'arc
      pose = { h: mixP(pa.h, pb.h, x), t: mix(pa.t, pb.t, x), arm: mixP(pa.arm, pb.arm, x), f: mixP(pa.f, pb.f, x), f2: mixP(pa.f2 || pa.f, pb.f2 || pb.f, x) };
    } else {
      const a = ends(pa), b = ends(pb);
      pose = { h: mixP(a.h, b.h, x), t: mix(a.t, b.t, x), hand: mixP(a.hand, b.hand, x), hand2: mixP(a.hand2, b.hand2, x), f: mixP(a.f, b.f, x), f2: mixP(a.f2, b.f2, x) };
    }
    const s = solve(pose);
    if (ex.together) s.mx = mix(pa.mx || 0, pb.mx || 0, x);
    ["hx", "fx", "lean"].forEach(k => { const d = k === "hx" ? .23 : k === "fx" ? .13 : 0; s[k] = mix(pa[k] ?? d, pb[k] ?? d, x); });
    s.narrow = pa.narrow;
    if (pa.sw) s.sw = mixP(pa.sw, pb.sw || pa.sw, x);
    if (pa.ball || pb.ball) s.ball = mixP(pa.ball || solve(pa).arm[2], pb.ball || solve(pb).arm[2], x);
    return { s, index: raw < 0.5 ? i : (i + 1) % n };
  }

  const pts = l => l.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ");
  const VIEWS = { q: ["3/4", 0.95, 0.18], side: ["Profil", 1.5708, 0.05], front: ["Face", 0, 0.05], top: ["Dessus", 1.5708, 1.45] };
  const cam = { yaw: 0.95, pitch: 0.18, name: "q" };
  const setView = n => { Body3D.setView(n); cam.name = n; cam.yaw = VIEWS[n][1]; cam.pitch = VIEWS[n][2]; };
  // Le modèle 3D se tourne au doigt : les vues fixes ne servent qu'au dessin 2D de secours.
  const viewButtons = (attr, e) => Body3D.has(e.id) ? "" : `<div class="views">${Object.entries(VIEWS).map(([k, v]) => `<button data-${attr}="view" data-v="${k}" aria-pressed="${cam.name === k}">${v[0]}</button>`).join("")}</div>`;
  const vsub = (a, b) => a.map((v, i) => v - b[i]), vadd = (a, b) => a.map((v, i) => v + b[i]), vmul = (a, k) => a.map(v => v * k);
  const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], vnorm = a => vmul(a, 1 / (Math.hypot(...a) || 1));
  function ik3(root, end, l1, l2, pole) {
    const full = vsub(end, root), dist = Math.hypot(...full), u = vnorm(full), d = Math.min(l1 + l2 - .001, Math.max(.06, dist));
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const p = vnorm(vsub(pole, vmul(u, vdot(pole, u))));
    return [root, vadd(vadd(root, vmul(u, a)), vmul(p, h)), vadd(root, vmul(u, d))];
  }
  // Pixel du dessin de profil vers mètres : x latéral, y hauteur, z vers l'avant.
  const m3 = (p, x) => [x, (221 - p[1]) * .0092, (p[0] - 120) * .0092];

  function figure(ex, s) {
    const lean = s.lean || 0, narrow = s.narrow ? .25 : 1;
    const sh = m3(s.sh, lean), hip = m3(s.hip, 0), head = m3(s.head, lean * 1.45);
    const limbs = [-1, 1].map((side, i) => {
      const A = i ? s.arm2 : s.arm, G = i ? s.leg2 : s.leg;
      const hx = s.hx === undefined || s.hx === null ? .23 : s.hx, fx = s.fx === undefined || s.fx === null ? .13 : s.fx;
      // hx négatif : les deux mains se déplacent du même côté (rotations).
      const handX = hx < 0 || ex.id === "russian" || ex.id === "kbrussian" || ex.id === "shouldercross" ? hx + side * .03 : side * hx;
      const root = [sh[0] + side * .2 * narrow, sh[1], sh[2]], hipR = [side * .11 * narrow, hip[1], hip[2]];
      let hand = m3(A[2], (ex.together ? s.mx + side * .04 : handX) + lean), elbowRef = m3(A[1], side * .2);
      if (ex.one && i) { hand = [side * .28, sh[1] - .57, sh[2] + .04]; elbowRef = [side * .3, sh[1] - .3, sh[2] - .2]; }
      const mid = vmul(vadd(root, hand), .5), flare = Math.max(0, Math.abs(handX) - .2) * .6 + .12;
      const pole = [side * flare, elbowRef[1] - mid[1], elbowRef[2] - mid[2]];
      const foot = m3(G[2], side * fx), knee = m3(G[1], side * fx), kmid = vmul(vadd(hipR, foot), .5);
      return { arm: ik3(root, hand, .31, .29, pole), leg: ik3(hipR, foot, .43, .43, [side * fx * .6, knee[1] - kmid[1], knee[2] - kmid[2]]) };
    });

    const items = [];
    const seg = (a, b, r, color, flat) => items.push({ a, b, r, color, flat });
    const dot = (a, r, color) => seg(a, a, r, color);
    limbs.forEach(({ arm, leg }, i) => {
      const color = i ? "#ffffff" : "#ff3a47";
      seg(arm[0], arm[1], .085, color); seg(arm[1], arm[2], .07, color); dot(arm[2], .08, "#f4f4f5");
      seg(leg[0], leg[1], .13, color); seg(leg[1], leg[2], .1, color); seg(leg[2], vadd(leg[2], [0, 0, .11]), .075, "#f4f4f5");
    });
    for (let i = 0; i < 4; i++) seg(vadd(hip, vmul(vsub(sh, hip), i / 4)), vadd(hip, vmul(vsub(sh, hip), (i + 1) / 4)), (.2 + .025 * i) * (s.narrow ? .9 : 1), "#c9d0d8", true);
    seg(limbs[0].arm[0], limbs[1].arm[0], .12, "#c9d0d8"); seg(limbs[0].leg[0], limbs[1].leg[0], .14, "#aeb7c2");
    seg(sh, head, .09, "#c9d0d8"); dot(head, .22, "#f4f4f5");

    // Charges, élastiques et appareils.
    const hands = limbs.map(l => l.arm[2]), used = ex.one ? [hands[0]] : hands;
    const center = vmul(vadd(hands[0], hands[1]), .5), eq = ex.eq || (ex.kb ? "kb" : ex.band ? "band" : "body");
    const ball = p => { dot(vadd(p, [0, -.06, 0]), .09, "#ff9f43"); dot(vadd(p, [0, -.15, 0]), .17, "#ff9f43"); };
    if (eq === "kb") { if (ex.twoLoads) hands.forEach(ball); else ball(ex.one || ["row", "press", "kbcurl", "floorpress"].includes(ex.id) ? hands[0] : center); }
    if (s.sw) dot(m3(s.sw, 0), .62, "#7b6cd9");
    if (eq === "med") dot(center, .26, "#ff9f43");
    if (eq === "wall") dot(s.ball ? m3(s.ball, 0) : center, .34, "#ff9f43");
    if (ex.prop === "wall") [-.6, -.2, .2, .6].forEach(x => seg([x, 0, 1.15], [x, 2.3, 1.15], .03, "#404046", true));
    if (eq === "db") (ex.oneLoad ? [center] : ex.singleLoad ? [hands[0]] : used).forEach(p => { const a = vadd(p, [0, 0, -.09]), b = vadd(p, [0, 0, .09]); seg(a, b, .04, "#ff9f43"); dot(a, .12, "#ff9f43"); dot(b, .12, "#ff9f43"); });
    if (eq === "bar" || ex.oneBar) {
      const l = [center[0] - .72, center[1], center[2]], r = [center[0] + .72, center[1], center[2]];
      seg(l, r, .035, "#8f8f96"); if (eq === "bar") [l, r].forEach(p => dot(p, .28, "#ff9f43"));
    }
    if (ex.anchor) {
      if (ex.sideAnchor) seg(m3(ex.anchor, -1.1), center, .025, "#ff5c8a", true);
      else used.forEach((p, i) => seg(m3(ex.anchor, ex.oneBar ? 0 : (i ? .07 : -.07)), p, .025, "#ff5c8a", true));
    }
    if (ex.between) seg(hands[0], hands[1], .03, "#ff5c8a", true);
    if (ex.id === "rope") { const y = s.leg[2][1] > 206 ? .02 : 1.95; hands.forEach(p => seg(p, [p[0] * .6, y, .1], .015, "#ff5c8a", true)); seg([hands[0][0] * .6, y, .1], [hands[1][0] * .6, y, .1], .015, "#ff5c8a", true); }
    if (ex.id === "abwheel") dot(center, .22, "#ff9f43");
    const gray = "#606068";
    const slab = (z1, z2, y, w) => [-w, w].forEach(x => { seg([x, y, z1], [x, y, z2], .1, gray); seg([x, y, z1], [x, 0, z1], .05, gray); seg([x, y, z2], [x, 0, z2], .05, gray); });
    if (ex.prop === "bench") slab(-.75, .25, hip[1] - .13, .14);
    if (ex.prop === "box") { const p = ex.id === "stepup" ? m3([155, 190], 0) : m3([184, 172], 0); slab(p[2] - .18, p[2] + .18, p[1], .3); }
    if (ex.prop === "seat") { slab(hip[2] - .2, hip[2] + .15, hip[1] - .14, .16); seg([0, hip[1] - .14, hip[2] - .2], [0, hip[1] + .45, hip[2] - .28], .1, gray); }
    if (ex.prop === "bar") { const y = m3([121, 10], 0)[1], z = m3([121, 10], 0)[2]; seg([-.75, y, z], [.75, y, z], .05, "#8f8f96"); [-.75, .75].forEach(x => seg([x, y, z], [x, 0, z], .05, gray)); }
    if (ex.prop === "dips") [-.3, .3].forEach(x => { const y = m3([120, 140], 0)[1]; seg([x, y, -.35], [x, y, .35], .06, "#8f8f96"); seg([x, y, 0], [x, 0, 0], .05, gray); });
    if (ex.prop === "bike") { seg([0, hip[1] - .1, hip[2]], [0, .25, 0], .07, gray); seg([0, .25, 0], [0, 1.05, .52], .07, gray); seg([-.28, 1.06, .52], [.28, 1.06, .52], .06, gray); seg([0, .02, -.45], [0, .02, .6], .08, gray); }
    if (ex.prop === "rail") [-.32, .32].forEach(x => seg([x, .04, -.9], [x, .04, 1], .08, gray));

    const cy = .9, c = Math.cos(cam.yaw), n = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const lying = cam.pitch > 1;
    const view = v => { const x = v[0], y = v[1] - (lying ? .3 : cy), z = v[2], X = x * c + z * n, Z = -x * n + z * c; return [X, y * cp - Z * sp, y * sp + Z * cp]; };
    const proj = v => { const k = 6 / (6 - v[2]); return [120 + v[0] * 100 * k, 122 - v[1] * 100 * k, k]; };
    let floor = "";
    for (let i = -4; i <= 4; i++) {
      const t = i * .28;
      [[[t, 0, -1.12], [t, 0, 1.12]], [[-1.12, 0, t], [1.12, 0, t]]].forEach(l => { const a = proj(view(l[0])), b = proj(view(l[1])); floor += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; });
    }
    return `<path d="${floor}" stroke="#303036" stroke-width="1"/>` + items.map(it => ({ ...it, A: view(it.a), B: view(it.b) }))
      .sort((p, q) => (p.A[2] + p.B[2]) - (q.A[2] + q.B[2])).map(it => {
        const a = proj(it.A), b = proj(it.B), w = it.r * 100 * a[2], line = pts([a.slice(0, 2), [b[0] + .01, b[1]]]);
        return (it.flat ? "" : `<polyline points="${line}" stroke="#17171a" stroke-width="${(w + 1.6).toFixed(1)}"/>`) + `<polyline points="${line}" stroke="${it.color}" stroke-width="${w.toFixed(1)}"/>`;
      }).join("");
  }

  // Rotation au doigt sur le dessin.
  // Zone de dessin : mannequin 3D si l'exercice en a un, sinon l'ancienne silhouette.
  const moveOf = (e, side) => side === "G" && Body3D.has(`${e.id}_g`) ? `${e.id}_g` : e.id;
  const stage = (e, p, side) => Body3D.has(e.id) ? `<div class="b3d" id="${p}-3d" data-ex="${e.id}" data-id="${moveOf(e, side)}" role="img" aria-label="Animation : ${e.name}"></div>${D().turned || p === "ex" ? "" : `<span class="turn">Tournez avec le doigt</span>`}`
    : `<svg id="${p}-svg" viewBox="0 -16 240 248" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Animation : ${e.name}" data-ex="${e.id}" data-id="${e.id}"><g id="${p}-figure"></g></svg>`;
  // Durée d'un cycle complet, en millisecondes.
  const cycle = e => Body3D.has(e.id) ? Body3D.total(e.id) * 1000 : (e.hold ? 2500 : e.speed || (e.id === "swing" ? 550 : 1400)) * e.frames.length;
  function show(e, p, u) {
    const box = document.getElementById(`${p}-3d`), g = document.getElementById(`${p}-figure`), label = document.getElementById(`${p}-label`);
    let text;
    if (box) { const id = box.dataset.id, s = u * Body3D.total(id); Body3D.draw(box, s); text = Body3D.at(id, s).cue; }
    else if (g) { const { s, index } = at(e, u); g.innerHTML = figure(e, s); text = e.labels[index]; }
    if (label && text && label.textContent !== text) label.textContent = text;
  }
  document.addEventListener("body3d", () => { if ([...document.querySelectorAll("#ex-svg,#se-svg,.pv-fig,.b3d")].length) render(); });
  let drag = null;
  document.addEventListener("pointerdown", e => { const el = e.target.closest && e.target.closest("#ex-svg,#se-svg"); drag = el ? [e.clientX, e.clientY] : null; });
  document.addEventListener("pointermove", e => {
    if (!drag) return;
    cam.yaw += (e.clientX - drag[0]) * .012; cam.pitch = Math.min(1.45, Math.max(0, cam.pitch + (e.clientY - drag[1]) * .008)); cam.name = "";
    drag = [e.clientX, e.clientY];
    document.dispatchEvent(new Event("cam"));
  });
  ["pointerup", "pointercancel"].forEach(n => document.addEventListener(n, () => drag = null));

  let zone = "all", query = "", exSide = "D", order = [], openedId = null, listY = 0, avail = "mine", current = null, category = "all", filter = "all", playing = true, slow = false, phase = 0, previous = null;
  const hasKb = () => Object.values(Equipment.get().kettlebells).some(n => Number(n) > 0);
  const EQUIP = { body: "Poids du corps", kb: "Kettlebell", band: "Élastique", db: "Haltères", bar: "Barre", machine: "Machine", pullup: "Barre de traction", dips: "Barres à dips", wheel: "Roue abdominale", wall: "Wall ball", med: "Medicine ball", swiss: "Swiss ball", rope: "Corde à sauter" };
  const kind = e => e.eq || (e.kb ? "kb" : e.band ? "band" : "body");
  function usable(e) {
    const q = Equipment.get(), has = n => q.items.includes(n), k = kind(e);
    if (e.needs && !has(e.needs)) return false;
    if (e.equip && !has(e.equip)) return false;
    if (k === "kb") return hasKb();
    if (k === "band") return q.bands.length > 0;
    if (k === "db") return Object.values(q.dumbbells).some(n => Number(n) > 0) || has("Haltères réglables");
    if (e.equip === "Trap bar (hexagonale)") return true;
    if (k === "bar") return ["Barre olympique", "Barre droite standard", "Barre EZ (curl)"].some(has);
    return true;
  }
  const catOf = e => e.cat || (e.legs ? "Jambes" : ["pushup", "press", "floorpress", "pike", "triceps", "bandpress", "bandoverhead", "pushdown"].includes(e.id) ? "Poussée" : ["row", "kbcurl", "pullover", "bandrow", "bandcurl"].includes(e.id) ? "Tirage" : "Tronc");
  const tags = ex => [EQUIP[kind(ex)], ex.legs ? "sollicite les jambes" : ""].filter(Boolean).join(" · ");

  // Zones du corps, lues dans les muscles de chaque fiche. Le premier muscle cité est le principal.
  const ZONES = [["pec", "Pectoraux", /pectoraux|poitrine/], ["dos", "Dos", /^dos$|haut du dos|dorsal|trapèzes|colonne|nuque/], ["epaules", "Épaules", /épaules/], ["biceps", "Biceps", /biceps|^bras$/], ["triceps", "Triceps", /triceps|^bras$/],
    ["avantbras", "Avant-bras", /avant-bras|poigne/], ["abdos", "Abdos et gainage", /abdominaux|obliques|gainage|flancs/], ["lombaires", "Bas du dos", /bas du dos/], ["fessiers", "Fessiers et hanches", /fessiers|hanche/], ["adducteurs", "Adducteurs", /adducteurs/], ["abducteurs", "Abducteurs", /abducteurs/],
    ["cuisses", "Cuisses", /^cuisses|avant des cuisses|avant de la cuisse|jambes|adducteurs/], ["ischios", "Arrière des cuisses", /arrière des (cuisses|jambes)/], ["mollets", "Mollets", /mollets|cheville/], ["cardio", "Cardio, corps entier", /cardio|corps entier/]];
  // 2 : zone principale, 1 : zone aussi sollicitée, 0 : non concernée.
  function zoneRank(e, z) {
    if (z === "all") return 2;
    const test = ZONES.find(x => x[0] === z)[2], at = e.muscles.toLowerCase().split(/,\s*/).findIndex(m => test.test(m));
    return at < 0 ? 0 : at ? 1 : 2;
  }
  const GEAR = [["db", "Haltères"], ["kb", "Kettlebell"], ["machine", "Machine et poulie"], ["bar", "Barre"], ["body", "Poids du corps"], ["band", "Élastique"], ["other", "Autres"]];
  // Tractions et dips comptent comme du poids du corps.
  const gearOf = e => { const k = ["pullup", "dips"].includes(kind(e)) ? "body" : kind(e); return GEAR.some(g => g[0] === k) ? k : "other"; };
  // Recherche : nom, muscles et matériel, sans accents, tous les mots devant être présents.
  const plain = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const WORDS = { db: "dumbbell halteres", kb: "kettlebell kb", body: "pdc poids du corps", bar: "barbell barre", machine: "machine poulie", band: "elastique bande" };
  const hay = e => plain(`${e.family ? e.family.name : ""} ${e.name} ${e.muscles} ${EQUIP[kind(e)]} ${WORDS[gearOf(e)] || ""} ${e.equip || ""}`);
  const hits = (text, query) => { const words = plain(query).split(/\s+/).filter(Boolean); return text.split("|").some(t => words.every(w => t.includes(w))); };
  // Regroupement par famille. Version ouverte : la dernière pratiquée, sinon la première possible avec le matériel.
  const famKey = e => e.family ? e.family.key : e.id;
  function groups(list, z = "all") {
    const map = new Map(), done = {};
    (D().sessions || []).concat(D().free ? [{ log: D().free.log }] : []).forEach((s, n) => (s.log || []).forEach((x, i) => { done[x.id] = n * 1000 + i + 1; }));
    list.forEach(e => { const k = famKey(e); if (!map.has(k)) map.set(k, { key: k, name: e.family ? e.family.name : e.name, all: [] }); map.get(k).all.push(e); });
    const rank = e => e.family ? e.family.list.findIndex(m => m.id === e.id) : 0;
    return [...map.values()].map(g => {
      g.all.sort((a, b) => rank(a) - rank(b));
      g.zone = Math.max(...g.all.map(e => zoneRank(e, z)));
      g.pick = [...g.all].sort((a, b) => (done[b.id] || 0) - (done[a.id] || 0) || usable(b) - usable(a))[0];
      g.hay = g.all.map(hay).join("|");
      g.gears = [...new Set(g.all.map(e => e.family ? e.family.list.find(m => m.id === e.id).gear : GEAR.find(x => x[0] === gearOf(e))[1]))].join(", ");
      return g;
    }).sort((a, b) => b.zone - a.zone || a.name.localeCompare(b.name, "fr"));
  }
  // Choix du matériel, puis de l'exécution, sur la fiche.
  function variantBar(e, attr, off, line) {
    if (!e.family) return "";
    const list = e.family.list, me = list.find(m => m.id === e.id), away = id => usable(LIST.find(x => x.id === id)) ? "" : "away";
    const b = (id, on, t) => `<button class="${away(id)}" data-${attr}="variant" data-id="${id}" aria-pressed="${on}" ${off ? "disabled" : ""}>${t}</button>`;
    const gears = [...new Set(list.map(m => m.gear))], modes = list.filter(m => m.gear === me.gear);
    return `<div class="variants">${gears.length > 1 ? `<div class="${line ? "fr-line" : "chips"}">${gears.map(g => b((list.find(m => m.gear === g && m.mode === me.mode) || list.find(m => m.gear === g)).id, g === me.gear, g)).join("")}</div>` : ""}
      ${modes.length > 1 ? `<div class="grid">${modes.map(m => b(m.id, m === me, m.mode)).join("")}</div>` : ""}
      ${!line && list.some(m => away(m.id)) ? `<p class="muted small">En pointillés : hors de votre matériel.</p>` : ""}</div>`;
  }

  const CATS = ["Jambes", "Poussée", "Tirage", "Tronc", "Cardio", "Mobilité"];
  const need = e => e.needs || e.equip || EQUIP[kind(e)];
  const AVAIL = [["mine", "Avec mon matériel"], ["other", "Sans mon matériel"], ["all", "Tous les exercices"]];
  function visible() {
    return groups(LIST.filter(e => !e.complex && zoneRank(e, zone) &&  (avail === "all" || usable(e) === (avail === "mine")) && (filter === "all" || kind(e) === filter) && (category === "all" || catOf(e) === category) && hits(hay(e), query)), zone);
  }
  function list() {
    const kinds = [...new Set(LIST.filter(e => !e.complex).map(kind))], typed = query; query = ""; const all = visible(); query = typed; const shown = visible(), hidden = groups(LIST.filter(e => !e.complex)).filter(g => !g.all.some(usable)).length, keys = shown.map(g => g.key);
    const select = (key, value, label, options) => `<select data-exv="${key}" aria-label="${label}"><option value="all">${label} : tout</option>${options.map(([v, t]) => `<option value="${v}" ${value === v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
    return `${back()}<h1>Exercices</h1><p class="muted"><span id="ex-count">${shown.length}</span> sur ${groups(LIST.filter(e => !e.complex)).length}</p>
    <input type="text" id="ex-search" value="${esc(query)}" placeholder="Rechercher : curl, dos, haltères…" aria-label="Rechercher un exercice" autocomplete="off">
    <select data-exv="avail" aria-label="Disponibilité">${AVAIL.map(([v, t]) => `<option value="${v}" ${avail === v ? "selected" : ""}>${t}</option>`).join("")}</select>
    ${select("zone", zone, "Zone du corps", ZONES)}${select("cat", category, "Catégorie", CATS.map(c => [c, c]))}${select("eq", filter, "Matériel", kinds.map(k => [k, EQUIP[k]]))}
    ${all.map(g => `<button class="card ex-row" data-ex="open" data-key="${g.key}" data-hay="${esc(g.hay)}" ${keys.includes(g.key) ? "" : "hidden"}><b>${g.name}</b><span class="muted">${g.pick.muscles}<br>${g.gears}${Cycle.on() ? `<br>Compte pour : ${Cycle.names(Cycle.mains(g.pick)).toLowerCase() || "aucun muscle"}` : ""}</span>${g.all.some(usable) ? "" : `<span class="need">Il vous manque : ${need(g.pick)}</span>`}</button>`).join("")}
    <p class="muted" id="ex-none" ${shown.length ? "hidden" : ""}>Aucun exercice avec ces filtres.</p>
    ${avail === "mine" && hidden ? `<p class="muted">${hidden} exercices demandent un autre matériel : choisissez « Sans mon matériel » pour les voir.</p>` : ""}`;
  }
  // Deux touchers rapides : vue de départ. L'astuce disparaît dès que l'on a tourné le modèle.
  let down = null, tap = 0;
  document.addEventListener("pointerdown", e => { down = e.isPrimary && e.target.closest?.(".b3d") ? [e.clientX, e.clientY] : null; });
  document.addEventListener("pointerup", e => {
    if (!down || !e.isPrimary) return;
    const still = Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 10, now = Date.now();
    down = null;
    if (!still) { tap = 0; if (!D().turned) { D().turned = true; Store.save(); document.querySelectorAll(".turn").forEach(x => x.remove()); } return; }
    if (now - tap < 350) { tap = 0; setView("q"); document.dispatchEvent(new Event("cam")); } else tap = now;
  });
  document.addEventListener("input", e => {
    if (e.target.id !== "ex-search") return;
    query = e.target.value; let n = 0;
    document.querySelectorAll(".ex-row").forEach(el => { el.hidden = !hits(el.dataset.hay, query); if (!el.hidden) n++; });
    document.getElementById("ex-count").textContent = n; document.getElementById("ex-none").hidden = n > 0;
  });
  function detail() {
    const ex = current, ul = items => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
    return `<button class="link" data-ex="close">‹ Tous les exercices</button><div class="ex-nav"><button data-ex="move" data-v="-1" ${order.indexOf(famKey(ex)) > 0 ? "" : "disabled"}>‹ Précédent</button><span class="muted">${order.indexOf(famKey(ex)) + 1} / ${order.length}</span><button data-ex="move" data-v="1" ${order.indexOf(famKey(ex)) < order.length - 1 ? "" : "disabled"}>Suivant ›</button></div>
    <h1>${ex.name}</h1><p class="muted">${tags(ex)}</p>${usable(ex) ? "" : `<p class="need">Il vous manque : ${need(ex)}</p>`}
    ${variantBar(ex, "ex")}
    ${Cycle.picker(ex)}
    ${ex.uni ? `<div class="grid">${[["D", "Jambe droite"], ["G", "Jambe gauche"]].map(([v, t]) => `<button data-ex="side" data-v="${v}" aria-pressed="${exSide === v}">${t}</button>`).join("")}</div>` : ""}
    ${viewButtons("ex", ex)}
    <div class="card center">${stage(ex, "ex", exSide)}<div id="ex-label"></div>${Body3D.has(ex.id) ? `<p class="muted legend"><i class="on"></i>muscles principaux <i></i>en soutien<br>Un doigt pour tourner, deux pour zoomer, deux touchers pour recentrer.</p>` : `<p class="muted">Glissez le doigt pour tourner.</p>`}</div>
    <div class="grid"><button data-ex="play">${playing ? "Pause" : "Lecture"}</button><button data-ex="slow" aria-pressed="${slow}">Ralenti</button></div>
    <button data-ex="step">Étape suivante</button>
    <h2>Exécution</h2>${ul(ex.how)}
    <p><b>Muscles :</b> ${ex.muscles}</p>
    ${Free.history(ex.id)}
    <details><summary>Respiration, posture et erreurs</summary><p><b>Respiration :</b> ${ex.breath}</p><p><b>Posture :</b> ${ex.posture}</p><p><b>Erreurs fréquentes :</b></p>${ul(ex.errors)}<p><b>Conseil :</b> ${ex.tip}</p></details>
    <div class="warn">Douleur inhabituelle, croissante ou persistante : arrêtez l'exercice et demandez un avis médical.</div>`;
  }
  function draw() {
    if (current) show(current, "ex", phase);
  }
  function loop(time) {
    requestAnimationFrame(loop); // d'abord : une erreur de dessin n'arrête pas la suite
    const dt = previous ? Math.min(100, time - previous) : 0;
    previous = time;
    if (current && playing) {
      phase = (phase + dt / (cycle(current) * (slow ? 2.5 : 1))) % 1;
      draw();
    }
  }
  requestAnimationFrame(loop);
  document.addEventListener("cam", () => { if (current) draw(); });

  function click(d) {
    if (d.ex === "filter") filter = d.v;
    else if (d.ex === "open") { listY = scrollY; openedId = d.key; const shown = visible(); order = shown.map(g => g.key); current = shown.find(g => g.key === d.key).pick; phase = 0; playing = true; slow = false; setView("q"); }
    else if (d.ex === "move") { const key = order[order.indexOf(famKey(current)) + Number(d.v)], g = visible().find(x => x.key === key); if (g) { current = g.pick; phase = 0; playing = true; } }
    else if (d.ex === "view") setView(d.v);
    else if (d.ex === "side") exSide = d.v;
    else if (d.ex === "variant") { current = LIST.find(e => e.id === d.id); phase = 0; playing = true; }
    else if (d.ex === "close") {
      const id = famKey(current); current = null; render();
      // Retour au même endroit de la liste, ou sur le dernier exercice consulté.
      if (id === openedId) scrollTo(0, listY); else document.querySelector(`[data-ex=open][data-key="${id}"]`)?.scrollIntoView({ block: "center" });
      return;
    }
    else if (d.ex === "play") playing = !playing;
    else if (d.ex === "slow") slow = !slow;
    else if (d.ex === "step") { playing = false; const n = current.frames.length, T = Body3D.has(current.id) && Body3D.total(current.id); if (T) phase = Body3D.next(current.id, phase * T) / T; else phase = ((Math.floor(phase * n + 0.001) + 1) % n) / n; }
    const y = scrollY; render(); scrollTo(0, d.ex === "open" || d.ex === "move" ? 0 : y);
  }
  return { html: () => current ? detail() : list(), click, draw, reset: () => { current = null; query = ""; }, ZONES, GEAR, gearOf, zoneRank, hay, hits, groups, plain, famKey, variantBar, LIST, usable, kind, catOf, CATS, at, figure, stage, cycle, show, viewButtons, setView, change: t => { const k = t.dataset.exv; if (k === "cat") category = t.value; else if (k === "zone") zone = t.value; else if (k === "avail") avail = t.value; else filter = t.value; render(); } };

})();
