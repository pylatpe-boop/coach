// Salles : d'une marque de machine à l'autre, le même chiffre ne représente pas la même charge.
// Machines et poulies sont donc suivies salle par salle ; haltères, barres et kettlebells restent communs.
const Gym = (() => {
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const list = () => D().gyms || [];
  const current = () => list().some(g => g.id === D().gym) ? D().gym : null;
  const name = id => list().find(g => g.id === id)?.name || "";
  const label = id => name(id) || "Autre salle";
  const tied = e => !!e && e.eq === "machine" && e.cat !== "Cardio";
  const place = s => list().some(g => g.id === s.gym) ? s.gym : null;
  // Cette séance est-elle comparable à la salle demandée, pour cet exercice ?
  const same = (s, id, gym = current()) => !list().length || !tied(ex(id)) || place(s) === gym;
  const has = (s, id) => (s.log || []).some(x => x.id === id && x.kg);
  const lastKg = id => (D().sessions || []).filter(s => same(s, id)).flatMap(s => s.log || []).reverse().find(x => x.id === id && x.kg)?.kg;
  // Dernier repère dans une autre salle, seulement pour information.
  const elsewhere = id => !list().length || !tied(ex(id)) ? null : (D().sessions || []).filter(s => has(s, id) && !same(s, id)).sort((a, b) => a.date.localeCompare(b.date)).at(-1) || null;
  // Charge enregistrée dans une séance ou un programme : écartée si elle vient d'une autre salle.
  const adapt = i => { if (!list().length || !tied(ex(i.id))) return i; const kg = lastKg(i.id); return kg ? i : elsewhere(i.id) ? { ...i, kg: null } : i; };
  const mine = i => { const kg = list().length && tied(ex(i.id)) ? lastKg(i.id) : null; return kg ? { ...i, kg } : adapt(i); };
  const orphans = () => (D().sessions || []).filter(s => !place(s) && (s.log || []).some(x => tied(ex(x.id))));

  const chips = (id, attr, first = []) => `<div class="fr-line">${[...first, ...list().map(g => [g.id, g.name]), ["", "Autre"]].map(([v, t]) => `<button ${attr} data-v="${v}" aria-pressed="${(id || "") === v}">${esc(t)}</button>`).join("")}</div>`;
  const bar = () => list().length ? `<div class="fr-chips"><span class="muted">Salle <button class="mini-link" data-go="gyms">Modifier</button></span>${chips(current(), 'data-gy="use"')}</div>` : `<button class="link" data-go="gyms">Ajouter ma salle de sport ›</button>`;
  // Sous le nom d'un exercice sur machine : quels repères sont affichés.
  const note = e => !tied(e) ? "" : list().length ? `<p class="center muted">Repères : <b class="inline">${esc(label(current()))}</b></p>` : "";
  function first(id) {
    const s = elsewhere(id);
    return s ? `<div class="card"><b>Première fois ici sur cette machine</b><p class="muted">Repère à ${esc(label(place(s)))} : ${Session.inline(s.log.filter(x => x.id === id))}. Les machines ne sont pas équivalentes : commencez plus léger et ajustez.</p></div>` : "";
  }
  const tag = s => list().length && place(s) ? ` · ${esc(name(s.gym))}` : "";

  let note_ = "";
  function page() {
    const old = orphans().length;
    return `${back()}<h1>Mes salles</h1><p class="muted">Pour les machines et les poulies, vos charges, vos progrès et vos records sont suivis séparément dans chaque salle. Haltères, barres et kettlebells restent communs.</p>
      ${note_ ? `<p class="ok">${esc(note_)}</p>` : ""}
      ${list().map(g => `<div class="card gym"><label for="gy-${g.id}">Nom de la salle</label><input type="text" id="gy-${g.id}" data-gyv="name" data-id="${g.id}" maxlength="30" value="${esc(g.name)}">
        <div class="row"><button data-gy="use" data-v="${g.id}" aria-pressed="${current() === g.id}">${current() === g.id ? "Salle actuelle" : "Choisir"}</button><button data-gy="remove" data-id="${g.id}">Supprimer</button></div></div>`).join("")}
      <h2>Ajouter une salle</h2><div class="fr-find"><input type="text" id="gy-new" maxlength="30" placeholder="Basic-Fit, Fitness Park, maison…" aria-label="Nom de la nouvelle salle"></div><button class="main" data-gy="add">Ajouter</button>
      ${list().length && old ? `<div class="card hi"><b>${old} ancienne${old > 1 ? "s" : ""} séance${old > 1 ? "s" : ""} sans salle</b><span class="muted">Elles contiennent des machines. Où étaient-elles ? Une séance se change aussi une par une avec « Corriger ».</span>${list().map(g => `<button data-gy="attach" data-id="${g.id}">Toutes à ${esc(g.name)}</button>`).join("")}</div>` : ""}`;
  }
  function click(d) {
    const a = d.gy, y = scrollY; note_ = "";
    if (a === "use") D().gym = d.v || null;
    else if (a === "add") {
      const v = document.getElementById("gy-new").value.trim().slice(0, 30);
      if (!v) return;
      if (list().some(g => g.name.toLowerCase() === v.toLowerCase())) { note_ = "Cette salle existe déjà."; return render(); }
      const g = { id: `g${Date.now()}`, name: v }; D().gyms = [...list(), g]; D().gym = g.id; note_ = `${v} ajoutée : c'est votre salle actuelle.`;
    }
    else if (a === "remove") { if (!confirm(`Supprimer ${name(d.id)} ? Ses séances sont gardées, mais sans salle.`)) return; D().gyms = list().filter(g => g.id !== d.id); if (D().gym === d.id) D().gym = null; }
    else if (a === "attach") { const o = orphans(); o.forEach(s => { s.gym = d.id; }); note_ = `${o.length} séance${o.length > 1 ? "s" : ""} rattachée${o.length > 1 ? "s" : ""} à ${name(d.id)}.`; }
    Store.save();
    if (a === "use" && view === "free") Free.regym();
    render(); scrollTo(0, y);
  }
  function change(t) { if (t.dataset.gyv === "name") { const g = list().find(x => x.id === t.dataset.id), v = t.value.trim().slice(0, 30); if (g && v) { g.name = v; Store.save(); } } }
  return { list, current, label, place, tied, same, lastKg, elsewhere, adapt, mine, bar, chips, note, first, tag, page, click, change };
})();
