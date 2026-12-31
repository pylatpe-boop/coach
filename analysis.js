// Analyse des progrès : évolution par exercice, équilibre, effort et douleur, bilan de cycle.
const Analysis = (() => {
  const EFFORT = ["Facile", "Modéré", "Soutenu", "Dur", "Maximal"], PAIN = ["Aucune", "Légère", "Modérée", "Forte"];
  let chosen = "", place = null;
  const sessions = () => D().sessions || [];
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const fr = n => String(Math.round(n * 10) / 10).replace(".", ",");
  const sum = a => a.reduce((t, n) => t + n, 0);

  function chart(points, unit) {
    if (points.length < 2) return `<p class="muted">La courbe apparaît après deux séances avec cet exercice.</p>`;
    const vs = points.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs) === lo ? lo + 1 : Math.max(...vs);
    const xy = points.map((p, i) => [40 + 250 * i / (points.length - 1), 115 - 100 * (p.v - lo) / (hi - lo)]);
    return `<svg viewBox="0 0 300 140" role="img" aria-label="Évolution en ${unit}"><g stroke="#303036"><path d="M40 15H290M40 115H290"/></g>
      <polyline fill="none" stroke="#ff3a47" stroke-width="3" points="${xy.map(a => a.map(n => n.toFixed(1)).join(",")).join(" ")}"/>${xy.map(a => `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="3.5" fill="#ff3a47"/>`).join("")}
      <g fill="#aaaab0" font-size="11"><text x="0" y="19">${fr(hi)}</text><text x="0" y="119">${fr(lo)}</text><text x="40" y="134">${fmt(points[0].date)}</text><text x="290" y="134" text-anchor="end">${fmt(points.at(-1).date)}</text></g></svg>`;
  }
  // « Toutes » : une courbe par salle. Couleur, trait et nom restent attachés à la salle, quel que soit l'affichage.
  const STYLE = [["#e8323f", ""], ["#c98a12", "7 4"], ["#b25a92", "2 4"], ["#e8323f", "10 3 2 3"], ["#c98a12", "2 3"], ["#b25a92", "9 4"]], OTHER = ["#aaaab0", "4 4"];
  const styleOf = gym => { const i = Gym.list().findIndex(g => g.id === gym); return i < 0 ? OTHER : STYLE[i % STYLE.length]; };
  function multi(lines, title) {
    const all = lines.flatMap(l => l.points), t = all.map(p => Date.parse(p.date)), v = all.map(p => p.v), a = Math.min(...t), b = Math.max(...t), lo = Math.min(...v), hi = Math.max(...v);
    const X = d => 34 + (b === a ? 88 : 176 * (Date.parse(d) - a) / (b - a)), Y = n => hi === lo ? 75 : 135 - 120 * (n - lo) / (hi - lo), short = s => s.length > 12 ? `${s.slice(0, 11)}…` : s;
    // Nom au bout de chaque courbe, écartés pour ne pas se chevaucher.
    const ends = lines.map(l => ({ l, x: X(l.points.at(-1).date), y: Y(l.points.at(-1).v) + 4 })).sort((p, q) => p.y - q.y);
    ends.forEach((e, i) => { if (i && e.y - ends[i - 1].y < 13) e.y = ends[i - 1].y + 13; });
    const over = Math.max(0, (ends.at(-1)?.y || 0) - 141); if (over) ends.slice().reverse().forEach((e, i, r) => { e.y = i ? Math.min(e.y, r[i - 1].y - 13) : e.y - over; });
    return `<svg viewBox="0 0 300 162" role="img" aria-label="${title}, toutes les salles"><g stroke="#303036"><path d="${hi === lo ? "M34 75H214" : "M34 15H214M34 135H214"}"/></g>
      ${lines.map(l => { const [color, dash] = styleOf(l.gym), xy = l.points.map(p => [X(p.date).toFixed(1), Y(p.v).toFixed(1)]);
        return `${xy.length > 1 ? `<polyline fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ""} points="${xy.map(p => p.join(",")).join(" ")}"/>` : ""}${xy.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${color}" stroke="#17171a" stroke-width="1.5"><title>${esc(Gym.label(l.gym))}, ${fmt(l.points[i].date)} : ${fr(l.points[i].v)}</title></circle>`).join("")}`; }).join("")}
      ${ends.map(e => `<circle cx="222" cy="${(e.y - 3.5).toFixed(1)}" r="3" fill="${styleOf(e.l.gym)[0]}"/>`).join("")}<g fill="#e4e4e8" font-size="10.5">${ends.map(e => `<text x="229" y="${e.y.toFixed(1)}">${esc(short(Gym.label(e.l.gym)))}</text>`).join("")}</g>
      <g fill="#aaaab0" font-size="11"><text x="0" y="${hi === lo ? 79 : 19}">${fr(hi)}</text>${hi === lo ? "" : `<text x="0" y="139">${fr(lo)}</text>`}<text x="34" y="156">${fmt(new Date(a).toISOString())}</text>${b === a ? "" : `<text x="214" y="156" text-anchor="end">${fmt(new Date(b).toISOString())}</text>`}</g></svg>
      <div class="an-gyms">${lines.map(l => { const [color, dash] = styleOf(l.gym), p = l.points; return `<div><svg viewBox="0 0 26 10" width="26" height="10" aria-hidden="true"><path d="M1 5H25" stroke="${color}" stroke-width="2.5" ${dash ? `stroke-dasharray="${dash}"` : ""}/></svg><b>${esc(Gym.label(l.gym))}</b><span class="muted">${p.length > 1 ? `départ ${fr(p[0].v)} · ` : ""}dernière ${fr(p.at(-1).v)} · record ${fr(Math.max(...p.map(x => x.v)))}</span></div>`; }).join("")}</div>`;
  }
  // Salles où cet exercice a été fait, dans l'ordre de la liste, « Autre salle » en dernier.
  const spots = id => [...Gym.list().map(g => g.id), null].filter(g => sessions().some(s => Gym.place(s) === g && (s.log || []).some(x => x.id === id)));
  // Une valeur par séance pour l'exercice choisi. Sur machine : une seule salle à la fois, ou une courbe par salle.
  let where = null;
  const series = (id, key, combine, side, gym = where) => sessions().filter(s => Gym.same(s, id, gym)).map(s => {
    const vs = (s.log || []).filter(x => x.id === id && (!side || x.side === side)).map(x => Number(x[key])).filter(n => n > 0);
    return vs.length ? { date: s.date, v: combine(vs) } : null;
  }).filter(Boolean).slice(-20);

  function byExercise() {
    const ids = [...new Set(sessions().flatMap(s => (s.log || []).map(x => x.id)))].filter(ex).sort((a, b) => ex(a).name.localeCompare(ex(b).name, "fr"));
    if (!ids.length) return `<p class="muted">Disponible après vos premières séries validées.</p>`;
    if (!ids.includes(chosen)) chosen = ids[0];
    const split = Gym.tied(ex(chosen)) && Gym.list().length, places = split ? spots(chosen) : [], all = split && (place === "all" || (place === null && places.length > 1));
    where = place === null || place === "all" ? Gym.current() : place || null;
    const blocks = [["kg", "Charge la plus lourde (kg)", a => Math.max(...a)], ["reps", "Répétitions par séance", sum], ["seconds", "Temps d'effort par séance (s)", sum]]
      .flatMap(b => ex(chosen).uni ? [["D", "jambe droite"], ["G", "jambe gauche"]].map(([side, t]) => [b[0], `${b[1]} · ${t}`, b[2], side]) : [b]).map(([key, title, combine, side]) => {
        if (all) { const lines = places.map(gym => ({ gym, points: series(chosen, key, combine, side, gym) })).filter(l => l.points.length); return lines.length ? `<p><b>${title}</b></p>${multi(lines, title)}` : ""; }
        const p = series(chosen, key, combine, side); return p.length ? `<p><b>${title}</b></p>${chart(p, title)}<span class="muted">Dernière : ${fr(p.at(-1).v)}${p.length > 1 ? ` · départ : ${fr(p[0].v)}` : ""}</span>` : ""; }).join("");
    return `<select data-an="ex" aria-label="Exercice à analyser">${ids.map(id => `<option value="${id}" ${id === chosen ? "selected" : ""}>${ex(id).name}</option>`).join("")}</select>${split ? `<div class="fr-chips">${Gym.chips(all ? "all" : where, 'data-act="angym"', [["all", "Toutes"]])}</div>${all && places.length > 1 ? `<p class="muted">Comparez la progression de chaque courbe, pas leur hauteur : les machines ne sont pas équivalentes.</p>` : ""}${blocks ? "" : `<p class="muted">Rien dans cette salle pour le moment.</p>`}` : ""}${blocks}`;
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
  return { at: v => { place = v; }, html, cycle, balance, pick: v => { chosen = v; } };
})();
