// Inventaire du matériel. Vide au départ : rien n'est imposé à l'utilisateur.
const Equipment = (() => {
  const WEIGHTS = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32];
  const COLORS = ["Jaune", "Rouge", "Noir", "Violet", "Vert", "Bleu", "Orange", "Gris", "Autre"];
  const KG = [null, 2, 5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 80, 90, 100, 120];
  const DUMBBELLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 12.5, 14, 15, 16, 17.5, 18, 20, 22.5, 24, 25, 27.5, 30, 32.5, 35, 40, 45, 50];
  const PLATES = [0.5, 1, 1.25, 2, 2.5, 5, 10, 15, 20, 25];
  // Charges que l'on possède en plusieurs exemplaires.
  const LOADS = { kettlebells: ["Kettlebells", WEIGHTS], dumbbells: ["Haltères (dumbbells) fixes", DUMBBELLS], plates: ["Disques (poids libres)", PLATES] };
  const GROUPS = {
    "Barres": ["Barre olympique", "Barre droite standard", "Barre EZ (curl)", "Barre triceps", "Trap bar (hexagonale)", "Haltères réglables"],
    "Structures": ["Barre de traction", "Barres à dips", "Banc plat", "Banc inclinable", "Rack ou cage à squat", "Sangles de suspension", "Anneaux"],
    "Accessoires": ["Corde à sauter", "Roue abdominale", "Swiss ball", "Medicine ball", "Gilet lesté", "Box (caisson)", "Parallettes", "Rouleau de massage"],
    "Cardio": ["Vélo d'appartement", "Rameur", "Tapis de course", "Vélo elliptique"],
    "Machines de salle": ["Poulie", "Presse à cuisses", "Machine à quadriceps", "Machine à ischio-jambiers", "Machine à pectoraux"]
  };
  const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);

  function get() {
    let e = D().equipment;
    if (!isObj(e)) e = D().equipment = {};
    Object.keys(LOADS).forEach(k => { if (!isObj(e[k])) e[k] = {}; });
    if (!Array.isArray(e.items)) e.items = [];
    if (!Array.isArray(e.bands)) e.bands = [];
    if (!Array.isArray(e.other)) e.other = [];
    return e;
  }
  const count = () => {
    const e = get();
    return Object.keys(LOADS).reduce((t, k) => t + Object.values(e[k]).reduce((a, n) => a + Number(n), 0), 0) + e.items.length + e.bands.length + e.other.length + (e.grip ? 1 : 0) + (e.mat ? 1 : 0);
  };
  const select = (label, id, value, options, text) => `<label for="${id}">${label}</label><select id="${id}" data-eqs="${id}">${options.map(o => `<option value="${o ?? ""}" ${String(value ?? "") === String(o ?? "") ? "selected" : ""}>${o === null ? "Inconnue" : text(o)}</option>`).join("")}</select>`;
  const kg = o => `${o} kg`;

  const comma = w => String(w).replace(".", ",");
  function loads(key) {
    const [title, weights] = LOADS[key], e = get();
    const owned = Object.entries(e[key]).filter(([, n]) => Number(n) > 0).sort((x, y) => Number(x[0]) - Number(y[0]));
    const total = owned.reduce((a, [w, n]) => a + Number(w) * Number(n), 0);
    return `<h2>${title}</h2>
    ${owned.map(([w, n]) => `<div class="row"><span>${comma(esc(w))} kg × ${Number(n)}</span><button data-eq="drop" data-k="${key}" data-w="${esc(w)}" aria-label="Retirer ${comma(esc(w))} kg">✕</button></div>`).join("")}
    ${owned.length ? `<p class="muted">Total : ${comma(Math.round(total * 100) / 100)} kg</p>` : ""}
    <div class="row"><select id="${key}-w" aria-label="${title} : poids"><option value="">Poids</option>${weights.map(w => `<option value="${w}">${comma(w)} kg</option>`).join("")}</select>
    <select id="${key}-n" aria-label="${title} : quantité">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}" ${i === 1 ? "selected" : ""}>× ${i + 1}</option>`).join("")}</select>
    <button data-eq="load" data-k="${key}">Ajouter</button></div>`;
  }

  function html() {
    const e = get();
    return `${back()}<h1>Matériel</h1>
    ${Object.keys(LOADS).map(loads).join("")}
    ${Object.entries(GROUPS).map(([title, names]) => `<h2>${title}</h2><div class="grid">${names.map(n => `<button data-eq="item" data-name="${esc(n)}" aria-pressed="${e.items.includes(n)}">${esc(n)}</button>`).join("")}</div>`).join("")}
    <h2>Élastiques</h2><p class="muted">La résistance figure sur l'élastique ou son emballage. Laissez « Inconnue » si besoin.</p>
    ${e.bands.map((b, i) => `<div class="card">${select("Couleur", `band-${i}-color`, b.color, COLORS, esc)}${select("Résistance minimale", `band-${i}-min`, b.min, KG, kg)}${select("Résistance maximale", `band-${i}-max`, b.max, KG, kg)}<button class="link" data-eq="delband" data-i="${i}">Retirer cet élastique</button></div>`).join("")}
    <button data-eq="addband">Ajouter un élastique</button>
    <h2>Autres</h2>
    <div class="grid"><button data-eq="grip" aria-pressed="${!!e.grip}">Handgrip</button><button data-eq="mat" aria-pressed="${!!e.mat}">Tapis</button></div>
    ${e.grip ? `<div class="card">${select("Handgrip : minimum", "grip-min", e.grip.min, KG, kg)}${select("Handgrip : maximum", "grip-max", e.grip.max, KG, kg)}</div>` : ""}
    ${e.other.map((n, i) => `<div class="row"><span>${esc(n)}</span><button data-eq="delother" data-i="${i}" aria-label="Retirer ${esc(n)}">✕</button></div>`).join("")}
    <label for="other-name">Autre accessoire</label><input type="text" id="other-name" maxlength="40">
    <button data-eq="addother">Ajouter</button>
    <button class="main" data-go="profile">Terminé</button>`;
  }

  function click(d) {
    const e = get();
    if (d.eq === "load") {
      const w = document.getElementById(`${d.k}-w`).value;
      if (!w) return;
      e[d.k][w] = Number(document.getElementById(`${d.k}-n`).value);
    } else if (d.eq === "drop") delete e[d.k][d.w];
    else if (d.eq === "item") e.items = e.items.includes(d.name) ? e.items.filter(n => n !== d.name) : [...e.items, d.name];
    else if (d.eq === "addband") e.bands.push({ color: "Autre", min: null, max: null });
    else if (d.eq === "delband") e.bands.splice(Number(d.i), 1);
    else if (d.eq === "grip") e.grip = e.grip ? null : { min: null, max: null };
    else if (d.eq === "mat") e.mat = !e.mat;
    else if (d.eq === "delother") e.other.splice(Number(d.i), 1);
    else if (d.eq === "addother") {
      const name = document.getElementById("other-name").value.trim();
      if (!name) return;
      e.other.push(name);
    }
    Store.save();
    const y = scrollY; render(); scrollTo(0, y);
  }

  function change(t) {
    const e = get(), [kind, a, b] = t.dataset.eqs.split("-");
    const target = kind === "band" ? e.bands[Number(a)] : e.grip;
    const key = kind === "band" ? b : a;
    target[key] = key === "color" ? t.value : t.value === "" ? null : Number(t.value);
    Store.save();
  }
  return { html, click, change, count, get };
})();
