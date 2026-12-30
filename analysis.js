// Analyse des progrès : évolution par exercice, équilibre, effort et douleur, bilan de cycle.
const Analysis = (() => {
  const EFFORT = ["Facile", "Modéré", "Soutenu", "Dur", "Maximal"], PAIN = ["Aucune", "Légère", "Modérée", "Forte"];
  let chosen = "";
  const sessions = () => D().sessions || [];
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const fr = n => String(Math.round(n * 10) / 10).replace(".", ",");
  const sum = a => a.reduce((t, n) => t + n, 0);

  function chart(points, unit) {
    if (points.length < 2) return `<p class="muted">La courbe apparaît après deux séances avec cet exercice.</p>`;
    const vs = points.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs) === lo ? lo + 1 : Math.max(...vs);
    const xy = points.map((p, i) => [40 + 250 * i / (points.length - 1), 115 - 100 * (p.v - lo) / (hi - lo)]);
    return `<svg viewBox="0 0 300 140" role="img" aria-label="Évolution en ${unit}"><g stroke="#2b323c"><path d="M40 15H290M40 115H290"/></g>
      <polyline fill="none" stroke="#c6f24e" stroke-width="3" points="${xy.map(a => a.map(n => n.toFixed(1)).join(",")).join(" ")}"/>${xy.map(a => `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="3.5" fill="#c6f24e"/>`).join("")}
      <g fill="#a3adb8" font-size="11"><text x="0" y="19">${fr(hi)}</text><text x="0" y="119">${fr(lo)}</text><text x="40" y="134">${fmt(points[0].date)}</text><text x="290" y="134" text-anchor="end">${fmt(points.at(-1).date)}</text></g></svg>`;
  }
  // Une valeur par séance pour l'exercice choisi.
  const series = (id, key, combine, side) => sessions().map(s => {
    const vs = (s.log || []).filter(x => x.id === id && (!side || x.side === side)).map(x => Number(x[key])).filter(n => n > 0);
    return vs.length ? { date: s.date, v: combine(vs) } : null;
  }).filter(Boolean).slice(-20);

  function byExercise() {
    const ids = [...new Set(sessions().flatMap(s => (s.log || []).map(x => x.id)))].filter(ex).sort((a, b) => ex(a).name.localeCompare(ex(b).name, "fr"));
    if (!ids.length) return `<p class="muted">Disponible après vos premières séries validées.</p>`;
    if (!ids.includes(chosen)) chosen = ids[0];
    const blocks = [["kg", "Charge la plus lourde (kg)", a => Math.max(...a)], ["reps", "Répétitions par séance", sum], ["seconds", "Temps d'effort par séance (s)", sum]]
      .flatMap(b => ex(chosen).uni ? [["D", "jambe droite"], ["G", "jambe gauche"]].map(([side, t]) => [b[0], `${b[1]} · ${t}`, b[2], side]) : [b]).map(([key, title, combine, side]) => { const p = series(chosen, key, combine, side); return p.length ? `<p><b>${title}</b></p>${chart(p, title)}<span class="muted">Dernière : ${fr(p.at(-1).v)}${p.length > 1 ? ` · départ : ${fr(p[0].v)}` : ""}</span>` : ""; }).join("");
    return `<select data-an="ex" aria-label="Exercice à analyser">${ids.map(id => `<option value="${id}" ${id === chosen ? "selected" : ""}>${ex(id).name}</option>`).join("")}</select>${blocks}`;
  }
  // Séries faites par famille de mouvements sur 28 jours.
  function balance() {
    const since = Date.now() - 28 * 864e5, by = {};
    sessions().filter(s => Date.parse(s.date) >= since).forEach(s => (s.log || []).forEach(x => { if (ex(x.id)) { const c = Exercises.catOf(ex(x.id)); by[c] = (by[c] || 0) + 1; } }));
    return by;
  }
  const bars = by => {
    const max = Math.max(...Object.values(by), 1);
    return Exercises.CATS.filter(c => by[c]).map(c => `<div class="an-bar"><span>${c}</span><i><b style="width:${100 * by[c] / max}%"></b></i><em>${by[c]}</em></div>`).join("") || `<p class="muted">Aucune série sur les 4 dernières semaines.</p>`;
  };
  function feelings() {
    const list = sessions().slice(-8);
    if (!list.length) return `<p class="muted">Disponible après votre première séance.</p>`;
    return list.map(s => `<p>${fmt(s.date)} <span class="muted">effort ${(EFFORT[s.effort] || "non noté").toLowerCase()} · douleur ${(PAIN[s.pain] || "non notée").toLowerCase()}</span></p>`).reverse().join("");
  }
  function html() {
    return `<details><summary>Comment lire ces analyses ? (30 secondes)</summary><p>Choisissez un exercice pour voir son évolution.</p><p>L'équilibre compte vos séries par famille de mouvements sur 4 semaines.</p><p>Les tours d'un AMRAP sont dans l'historique : ils ne comptent pas ici.</p></details>
      <h2>Par exercice</h2><div class="card">${byExercise()}</div>
      <h2>Équilibre sur 4 semaines</h2><div class="card">${bars(balance())}</div>
      <h2>Ressenti récent</h2><div class="card">${feelings()}</div>`;
  }
  // Bilan d'un cycle de programme.
  function cycle(p) {
    const list = sessions().filter(s => s.program && s.program.id === p.id && !s.interrupted);
    if (!list.length) return "";
    const logs = list.flatMap(s => s.log || []), reps = sum(logs.map(x => Number(x.reps) || 0)), loads = {};
    logs.filter(x => Number(x.kg)).forEach(x => (loads[x.id] = loads[x.id] || []).push(Number(x.kg)));
    const up = Object.entries(loads).filter(([id, v]) => ex(id) && v.at(-1) > v[0]).map(([id, v]) => `<p>${ex(id).name} : ${v[0]} → ${v.at(-1)} kg</p>`).join("");
    return `<div class="card hi"><b>Bilan du cycle</b><p>${list.length} séances · ${Math.round(sum(list.map(s => Number(s.minutes) || 0)))} min · ${reps} répétitions</p>
      <p>Séances avec douleur : ${list.filter(s => s.pain > 0).length}</p>${up || `<span class="muted">Charges stables sur ce cycle.</span>`}</div>`;
  }
  return { html, cycle, balance, pick: v => { chosen = v; } };
})();
