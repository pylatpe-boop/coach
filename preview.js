// Aperçu d'une séance avant de la démarrer.
const Preview = (() => {
  const FORMAT = { series: "Séries", circuit: "Circuit", amrap: "Le plus de tours (AMRAP)", emom: "À la minute (EMOM)", tours: "Tours enchaînés" };
  const FLEMME = ["curl2", "overshoulder", "pulloverstand"];
  let current = null, from = "home", phase = 0, last = 0;
  const ex = id => Exercises.LIST.find(e => e.id === id);
  function open(custom, title) {
    if (!custom || !custom.items.length) return;
    current = { custom, title }; if (view !== "preview") from = view;
    go("preview");
  }
  function target(format, v, e) {
    const reps = `${v.reps} rép.${e.sides || Session.perSide(e) ? " par côté" : ""}`, what = e.hold ? `${v.hold} s` : reps;
    if (format === "series") return `${v.sets} séries · ${what} · repos ${v.rest} s`;
    if (format === "circuit") return `${v.work} s d'effort · ${v.pause} s de repos`;
    return what;
  }
  const rule = c => c.format === "tours" ? `${c.values.rounds} tours · pas de repos entre les exercices · ${c.values.roundRest} s après chaque tour` : c.format === "circuit" ? `${c.values.rounds} tours` : c.format === "amrap" ? `Le plus de tours en ${c.values.minutes} min` : c.format === "emom" ? `${c.values.minutes} min, un exercice à chaque minute` : "Une série après l'autre, avec repos";
  function page() {
    if (!current) return `${back("Retour", "home")}<p>Aucune séance à afficher.</p>`;
    const c = current.custom;
    const items = c.flemme ? FLEMME.map(id => ({ id, kg: c.items[0].kg })) : c.items;
    return `${back("Retour", from)}<h1>${esc(current.title)}</h1><p class="muted">${FORMAT[c.format]} · environ ${Session.estimate(c)} min<br>${rule(c)}</p>
      ${Session.toggles(!!c.flemme, Session.kbCircuit(c))}
      <button class="main" data-pv="start">Démarrer</button>
      ${items.map((i, k) => { const e = ex(i.id); return `<div class="card pv">${Body3D.has(e.id) ? `<canvas class="pv-3d" data-id="${e.id}" role="img" aria-label="Animation : ${e.name}"></canvas>` : `<svg class="pv-fig" data-id="${e.id}" viewBox="0 -16 240 248" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Animation : ${e.name}"></svg>`}
        <div><b>${k + 1}. ${e.name}</b><span class="muted">${c.flemme ? (e.id === "overshoulder" ? "Droite puis gauche" : "Dans l'enchaînement") : target(c.format, c.values, e)}${i.kg ? `<br>${Loads.text(e, i.kg)}` : ""}${i.band ? `<br>Élastique ${esc(i.band)}` : ""}${e.legs ? "<br>Sollicite les jambes" : ""}</span></div>
        <details><summary>Consignes</summary><ul>${e.how.map(h => `<li>${h}</li>`).join("")}</ul></details></div>`; }).join("")}
      <div class="warn">Douleur inhabituelle, croissante ou persistante : arrêtez et demandez un avis médical.</div>`;
  }
  function draw() {
    // Seuls les mannequins visibles à l'écran sont dessinés.
    document.querySelectorAll(".pv-3d").forEach(c => { const r = c.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) Body3D.snap(c, phase * 1.2); });
    document.querySelectorAll(".pv-fig").forEach(svg => { const e = ex(svg.dataset.id); Exercises.setView("q"); svg.innerHTML = Exercises.figure(e, Exercises.at(e, phase / e.frames.length).s); });
  }
  function loop(time) {
    requestAnimationFrame(loop);
    if (typeof view !== "undefined" && view === "preview" && time - last > 60) { phase = (phase + Math.min(200, time - last) / 1200) % 48; last = time; draw(); }
  }
  requestAnimationFrame(loop);
  function click() {
    if (Session.active()) return go("session");
    Session.beginCustom(current.custom); go("session");
  }
  return { FLEMME, open, page, click, draw };
})();
