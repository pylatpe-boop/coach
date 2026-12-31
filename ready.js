// Séances prêtes : poussée, tirage, jambes et par zone, en 45 ou 60 minutes.
const Ready = (() => {
  const ex = id => Exercises.LIST.find(e => e.id === id);
  // [groupe, nom, format, exercices de 45 min, exercices ajoutés pour 60 min]
  const BASE = [
    ["ppl", "Poussée (push)", "series", ["benchpress", "dbincline", "dbseatpress", "cablefly", "dblateral", "cablepush"], ["chestmachine", "cableoverext"]],
    ["ppl", "Tirage (pull)", "series", ["latpull", "barrow", "cablerow", "cablefacepull", "barcurl", "hammer"], ["dbonerow", "cablestraight"]],
    ["ppl", "Jambes", "series", ["backsquat", "barrdl", "legpress", "legcurl", "legext", "barcalf"], ["barthrust", "dbsplit"]],
    ["zone", "Pectoraux", "series", ["benchpress", "dbincline", "chestmachine", "cablefly", "dbfly", "pushup"], ["cableflylow", "pecdeck"]],
    ["zone", "Dos", "series", ["latpull", "barrow", "cablerow", "dbonerow", "cablestraight", "sbextension"], ["cableclose", "dbshrug"]],
    ["zone", "Épaules", "series", ["ohp", "arnold", "dblateral", "cablefacepull", "dbfront", "reversepec"], ["cablelateral", "cableupright"]],
    ["zone", "Bras", "series", ["barcurl", "cablepush", "inclcurl", "barskull", "cablehammer", "dboverext"], ["concurl", "closebench"]],
    ["zone", "Abdos et cardio", "circuit", ["cablecrunch", "plank", "jacks", "deadbug", "cablepallof", "bike", "russian", "sideplank", "reversecrunch", "shadowbox"], ["cablechop"]]
  ];
  let minutes = 45;
  const list = () => BASE.map(([group, name, format, ids, more], n) => {
    const all = (minutes === 60 ? [...ids, ...more] : ids).filter(ex);
    const values = format === "series" ? { sets: 3, reps: 10, rest: 105, hold: 30, rounds: 3, work: 40, pause: 20, minutes: 12 }
      : { sets: 3, reps: 10, rest: 60, hold: 30, rounds: minutes === 60 ? 5 : 4, work: 40, pause: 20, minutes: 12 };
    return { n, group, name: `${name} · ${minutes} min`, format, values, items: all.map(id => ({ id, kg: Loads.fix(ex(id)), ...(Exercises.usable(ex(id)) ? {} : { extra: true }) })) };
  });
  const launch = s => ({ title: s.name, format: s.format, values: { ...s.values }, items: s.items.map(i => ({ ...i })) });

  let note = "";
  function page() {
    const card = s => { const away = s.items.filter(i => i.extra).length; return `<div class="card"><b>${s.name}</b>
      <span class="muted">${s.items.map(i => ex(i.id).name).join(" · ")}</span>
      ${away ? `<span class="need">${away} exercice(s) hors de votre matériel (salle)</span>` : ""}
      <div class="row"><button data-rd="look" data-n="${s.n}">Aperçu</button><button class="main" data-rd="start" data-n="${s.n}">Démarrer</button></div>
      <div class="row"><button data-rd="keep" data-n="${s.n}">Ajouter à Mes séances</button></div></div>`; };
    const all = list();
    return `${back()}<h1>Séances prêtes</h1>
      <details><summary>Comment ça marche ? (20 secondes)</summary><p>Choisissez la durée, puis « Démarrer ». Pour changer un exercice, ajoutez la séance à Mes séances et touchez « Modifier ».</p><p>La durée est approximative : elle dépend de vos repos et de l'échauffement.</p></details>
      ${note ? `<p class="ok">${esc(note)}</p>` : ""}
      <div class="chips">${[45, 60].map(m => `<button data-rd="minutes" data-v="${m}" aria-pressed="${minutes === m}">${m} min</button>`).join("")}</div>
      <h2>Poussée · Tirage · Jambes</h2>${all.filter(s => s.group === "ppl").map(card).join("")}
      <h2>Par zone</h2>${all.filter(s => s.group === "zone").map(card).join("")}`;
  }
  function click(d) {
    note = "";
    if (d.rd === "minutes") { minutes = Number(d.v); const y = scrollY; render(); return scrollTo(0, y); }
    const s = list()[Number(d.n)];
    if (d.rd === "look") return Preview.open(launch(s), s.name);
    if (d.rd === "start") { if (!Session.active()) Session.beginCustom(launch(s)); return go("session"); }
    const saved = D().custom || (D().custom = []);
    if (saved.some(x => x.name === s.name)) note = `« ${s.name} » est déjà dans Mes séances.`;
    else { saved.push({ id: String(Date.now()), name: s.name, format: s.format, values: { ...s.values }, items: s.items.map(i => ({ ...i })) }); Store.save(); note = `« ${s.name} » ajoutée à Mes séances.`; }
    render(); scrollTo(0, 0);
  }
  return { page, click, list, launch, set: m => { minutes = m; } };
})();
