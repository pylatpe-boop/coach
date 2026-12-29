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
      breath: "Soufflez en poussant.", posture: "Épaule posée, poignet droit.", errors: ["Poser le coude brutalement", "Coude très écarté"], tip: "Installez la charge à deux mains, sur le côté." }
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
    return { s: solve(pose), index: raw < 0.5 ? i : (i + 1) % n };
  }

  const pts = l => l.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ");
  function figure(ex, s) {
    const line = (l, w, color) => `<polyline points="${pts(l)}" stroke="${color}" stroke-width="${w}"/>`;
    const bell = p => `<g stroke="#c6f24e" stroke-width="3"><circle cx="${p[0]}" cy="${p[1] + 3}" r="5" fill="none"/><circle cx="${p[0]}" cy="${p[1] + 13}" r="8" fill="#c6f24e"/></g>`;
    return line(s.leg2, 13, "#5b6470") + line(s.arm2, 9, "#5b6470") + line([s.hip, s.sh], 24, "#c9d0d8") + line(s.leg, 14, "#eef1f4") +
      `<circle cx="${s.head[0]}" cy="${s.head[1]}" r="13" fill="#eef1f4"/>` + line(s.arm, 10, "#9fb0c3") + (ex.kb ? bell(s.arm[2]) : "");
  }
  function trail(ex) {
    if (!ex.track) return "";
    const points = [];
    for (let k = 0; k <= 60; k++) {
      const { s } = at(ex, k / 60.001);
      points.push(ex.track === "h" ? s.hip : ex.track === "s" ? s.sh : [s.arm[2][0], s.arm[2][1] + (ex.kb ? 13 : 0)]);
    }
    return `<polyline points="${pts(points)}" stroke="#c6f24e" stroke-width="2" stroke-dasharray="3 6" opacity=".7"/>`;
  }

  // Deuxième point de vue, calculé à partir de la vue de profil pour rester synchronisé.
  const VIEWS = {
    squat: { name: "Face", cue: "Les genoux suivent la direction des pointes de pieds." },
    goblet: { name: "Face", cue: "Genoux dans l'axe des pieds, coudes vers l'intérieur des genoux en bas." },
    lunge: { name: "Face", cue: "Pieds à la largeur des hanches, genou avant au-dessus du pied." },
    swing: { name: "Face", cue: "Pieds larges : la kettlebell passe entre les jambes." },
    press: { name: "Face", cue: "Le bras monte à la verticale sans pencher le buste." },
    pushup: { name: "Dessus", cue: "Coudes à environ 45 degrés du buste, pas écartés en croix." },
    deadbug: { name: "Dessus", cue: "Bras et jambe opposés s'allongent, le buste ne bouge pas." }
  };
  const clamp = v => Math.min(1, Math.max(0, v));
  const stroke = (l, w, color) => `<polyline points="${pts(l)}" stroke="${color}" stroke-width="${w}"/>`;
  const weight = (x, y) => `<g stroke="#c6f24e" stroke-width="3"><circle cx="${x}" cy="${y + 3}" r="5" fill="none"/><circle cx="${x}" cy="${y + 13}" r="8" fill="#c6f24e"/></g>`;
  const ball = p => `<circle cx="${p[0]}" cy="${p[1]}" r="13" fill="#eef1f4"/>`;

  function front(ex, s) {
    const [shy, hipy, handy] = [s.sh[1], s.hip[1], s.arm[2][1]];
    const deep = clamp((hipy - 121) / 50);
    const lunge = ex.id === "lunge", wide = ex.id === "swing" ? 18 : lunge ? -16 : 8;
    const leg = (side, l, color) => stroke([[120 + side * 13, hipy], [120 + side * (lunge ? 14 : 14 + wide / 2 + deep * (ex.id === "swing" ? 12 : 24)), l[1][1]], [120 + side * (14 + wide), l[2][1]]], 14, color);
    const legs = lunge ? leg(-1, s.leg2, "#5b6470") + leg(1, s.leg, "#eef1f4") : leg(-1, s.leg, "#eef1f4") + leg(1, s.leg, "#eef1f4");
    const torso = stroke([[120, shy + 4], [120, hipy]], 30, "#c9d0d8") + stroke([[98, shy + 4], [142, shy + 4]], 12, "#c9d0d8") + stroke([[108, hipy], [132, hipy]], 14, "#c9d0d8");
    const arm = (side, elbow, hand) => stroke([[120 + side * 23, shy + 4], elbow, hand], 10, "#9fb0c3");
    let arms = "", load = "";
    if (ex.id === "swing" || ex.id === "goblet") {
      const spread = ex.id === "goblet" ? 30 : 16;
      arms = [-1, 1].map(k => arm(k, [120 + k * spread, (shy + handy) / 2 + (ex.id === "goblet" ? 16 : 0)], [120 + k * 4, handy])).join("");
      load = weight(120, handy);
    } else if (ex.id === "press") {
      const up = clamp((shy - handy + 10) / 71);
      const hand = [150 - up * 4, handy];
      arms = arm(-1, [92, shy + 34], [90, shy + 62]) + arm(1, [158 - up * 10, shy + 36 - up * 64], hand);
      load = weight(hand[0], hand[1]);
    } else {
      arms = [-1, 1].map(k => arm(k, [120 + k * (31 - deep * 3), (shy + handy) / 2 + deep * 14], [120 + k * (32 - deep * 22), handy])).join("");
    }
    return legs + torso + ball([120, s.head[1]]) + arms + load;
  }

  function top(ex, s) {
    const y = 110, push = ex.id === "pushup";
    const depth = push ? clamp((s.sh[1] - 153) / 39) : 0;
    const limbArm = (side, l, color) => stroke([[s.sh[0], y + side * 22], [l[1][0], y + side * (push ? 30 + depth * 20 : 26)], [l[2][0], y + side * (push ? 34 : 26)]], 10, color);
    const limbLeg = (side, l, color) => stroke([[s.hip[0], y + side * 11], [l[1][0], y + side * 14], [l[2][0], y + side * 15]], 13, color);
    const torso = stroke([[s.sh[0], y], [s.hip[0], y]], 32, "#c9d0d8") + stroke([[s.sh[0], y - 20], [s.sh[0], y + 20]], 13, "#c9d0d8");
    const body = limbLeg(-1, s.leg2, "#7d8896") + limbLeg(1, s.leg, "#eef1f4");
    const arms = limbArm(-1, s.arm2, "#7d8896") + limbArm(1, s.arm, "#9fb0c3");
    // En pompes les bras sont sous le buste ; en dead bug ils sont au-dessus.
    return body + (push ? arms + torso : torso + arms) + ball([s.head[0], y]);
  }
  const altFigure = (ex, s) => VIEWS[ex.id].name === "Face" ? front(ex, s) : top(ex, s);

  let current = null, alt = false, filter = "all", playing = true, slow = false, phase = 0, previous = null;
  const hasKb = () => Object.values(Equipment.get().kettlebells).some(n => Number(n) > 0);
  const tags = ex => [ex.kb ? "Kettlebell" : "Poids du corps", ex.legs ? "sollicite les jambes" : ""].filter(Boolean).join(" · ");

  function list() {
    const available = LIST.filter(e => !e.kb || hasKb()), hidden = LIST.length - available.length;
    return `${back()}<h1>Exercices</h1>
    <div class="grid">${[["all", "Tous"], ["body", "Poids du corps"], ["kb", "Kettlebell"]].map(([v, t]) => `<button data-ex="filter" data-v="${v}" aria-pressed="${filter === v}">${t}</button>`).join("")}</div>
    ${available.filter(e => filter === "all" || (filter === "kb") === !!e.kb).map(e => `<button class="card" data-ex="open" data-id="${e.id}"><b>${e.name}</b><span class="muted">${tags(e)}</span></button>`).join("")}
    ${hidden ? `<p class="muted">${hidden} exercices masqués : ajoutez une kettlebell dans « Matériel ».</p>` : ""}`;
  }
  function detail() {
    const ex = current, ul = items => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
    return `<button class="link" data-ex="close">‹ Tous les exercices</button><h1>${ex.name}</h1><p class="muted">${tags(ex)}</p>
    ${VIEWS[ex.id] ? `<div class="grid"><button data-ex="view" data-v="side" aria-pressed="${!alt}">Profil</button><button data-ex="view" data-v="alt" aria-pressed="${alt}">${VIEWS[ex.id].name}</button></div>` : ""}
    <div class="card center"><svg id="ex-svg" viewBox="0 -16 240 248" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Animation : ${ex.name}">${alt && VIEWS[ex.id].name === "Dessus" ? "" : `<path d="M10 221H230" stroke="#3a424d" stroke-width="3"/>`}${alt ? "" : trail(ex)}<g id="ex-figure"></g></svg><div id="ex-label"></div>${alt ? `<p class="muted">${VIEWS[ex.id].cue}</p>` : ""}</div>
    <div class="grid"><button data-ex="play">${playing ? "Pause" : "Lecture"}</button><button data-ex="slow" aria-pressed="${slow}">Ralenti</button></div>
    <button data-ex="step">Étape suivante</button>
    <h2>Exécution</h2>${ul(ex.how)}
    <p><b>Muscles :</b> ${ex.muscles}</p>
    <details><summary>Respiration, posture et erreurs</summary><p><b>Respiration :</b> ${ex.breath}</p><p><b>Posture :</b> ${ex.posture}</p><p><b>Erreurs fréquentes :</b></p>${ul(ex.errors)}<p><b>Conseil :</b> ${ex.tip}</p></details>
    <div class="warn">Douleur inhabituelle, croissante ou persistante : arrêtez l'exercice et demandez un avis médical.</div>`;
  }
  function draw() {
    const g = document.getElementById("ex-figure");
    if (!g || !current) return;
    const { s, index } = at(current, phase);
    g.innerHTML = alt ? altFigure(current, s) : figure(current, s);
    document.getElementById("ex-label").textContent = current.labels[index];
  }
  function loop(time) {
    const dt = previous ? Math.min(100, time - previous) : 0;
    previous = time;
    if (current && playing) {
      const perFrame = current.hold ? 2500 : current.id === "swing" ? 550 : 1400;
      phase = (phase + dt / (perFrame * current.frames.length * (slow ? 2.5 : 1))) % 1;
      draw();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  function click(d) {
    if (d.ex === "filter") filter = d.v;
    else if (d.ex === "open") { current = LIST.find(e => e.id === d.id); phase = 0; playing = true; slow = false; alt = false; }
    else if (d.ex === "view") alt = d.v === "alt";
    else if (d.ex === "close") current = null;
    else if (d.ex === "play") playing = !playing;
    else if (d.ex === "slow") slow = !slow;
    else if (d.ex === "step") { playing = false; const n = current.frames.length; phase = ((Math.floor(phase * n + 0.001) + 1) % n) / n; }
    const y = scrollY; render(); scrollTo(0, d.ex === "open" || d.ex === "close" ? 0 : y);
  }
  return { html: () => current ? detail() : list(), click, draw, reset: () => { current = null; }, LIST, at, figure, trail, VIEWS, altFigure };
})();
