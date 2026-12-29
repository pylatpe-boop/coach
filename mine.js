// « Mes séances » : vos séances nommées, enregistrées sur l'appareil.
const Mine = (() => {
  const FORMAT = { series: "Séries", circuit: "Circuit", amrap: "AMRAP", emom: "EMOM" };
  const list = () => D().custom || (D().custom = []);
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const weights = () => Object.entries(Equipment.get().kettlebells).filter(([, n]) => Number(n) > 0).map(([w]) => Number(w)).sort((a, b) => a - b);
  // Seuls les exercices encore possibles avec le matériel actuel sont lancés.
  function launch(s) {
    const items = s.items.filter(i => ex(i.id) && Exercises.usable(ex(i.id))).map(i => ({ ...i, kg: ex(i.id).kb ? (weights().includes(i.kg) ? i.kg : weights()[0]) : null }));
    return { title: s.name, format: s.format, values: { ...s.values }, items };
  }
  // Bloc ajouté sous la préparation d'une séance libre.
  function saver(p) {
    if (!p.items.length) return "";
    const current = list().find(s => s.id === p.editing), name = current ? current.name : `Ma séance ${list().length + 1}`;
    return `<div class="card"><label for="my-name">Nom de la séance</label><input type="text" id="my-name" maxlength="40" value="${esc(name)}">
      <button data-my="save">${current ? "Enregistrer les modifications" : "Ajouter à Mes séances"}</button>
      ${current ? `<button data-my="copy">Enregistrer comme nouvelle séance</button>` : ""}</div>`;
  }
  function page() {
    return `${back()}<h1>Mes séances</h1>
      <details><summary>Comment ça marche ? (20 secondes)</summary><p>1. Touchez « Créer une séance », puis choisissez format, exercices et réglages.</p><p>2. Donnez-lui un nom et ajoutez-la à Mes séances.</p><p>3. Relancez-la ici en un toucher.</p></details>
      <button class="main" data-my="new">Créer une séance</button>
      ${list().length ? "" : `<p class="muted">Aucune séance enregistrée.</p>`}
      ${list().map(s => { const c = launch(s), lost = s.items.length - c.items.length; return `<div class="card"><b>${esc(s.name)}</b>
        <span class="muted">${FORMAT[s.format]}${c.items.length ? ` · ${Session.estimate(c)} min` : ""}<br>${c.items.map(i => ex(i.id).name).join(" · ")}</span>
        ${lost ? `<span class="need">${lost} exercice(s) indisponible(s) avec votre matériel</span>` : ""}
        <div class="row"><button data-my="look" data-id="${s.id}" ${c.items.length ? "" : "disabled"}>Aperçu</button><button class="main" data-my="start" data-id="${s.id}" ${c.items.length ? "" : "disabled"}>Démarrer</button></div>
        <div class="row"><button data-my="edit" data-id="${s.id}">Modifier</button><button data-my="delete" data-id="${s.id}">Supprimer</button></div></div>`; }).join("")}`;
  }
  function click(d) {
    const s = list().find(x => x.id === d.id);
    if (d.my === "new") { Session.load(null); return go("session"); }
    if (d.my === "edit") { Session.load(s); return go("session"); }
    if (d.my === "look") return Preview.open(launch(s), s.name);
    if (d.my === "start") { if (!Session.active()) Session.beginCustom(launch(s)); return go("session"); }
    if (d.my === "delete") {
      if (!confirm(`Supprimer « ${s.name} » ? L'historique est conservé.`)) return;
      D().custom = list().filter(x => x !== s); Store.save(); return render();
    }
    // Enregistrement depuis la préparation.
    const p = Session.current(), name = document.getElementById("my-name").value.trim() || `Ma séance ${list().length + 1}`;
    let target = d.my === "save" ? list().find(x => x.id === p.editing) : null;
    if (!target) list().push(target = { id: String(Date.now()) });
    Object.assign(target, { name, format: p.format, values: { ...p.values }, items: p.items.map(i => ({ ...i })) });
    p.editing = target.id; Store.save(); go("mine");
  }
  return { page, saver, click };
})();
