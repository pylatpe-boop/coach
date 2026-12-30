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
    "Accessoires": ["Corde à sauter", "Roue abdominale", "Swiss ball", "Medicine ball", "Wall ball", "Gilet lesté", "Box (caisson)", "Parallettes", "Rouleau de massage"],
    "Cardio": ["Vélo d'appartement", "Rameur", "Tapis de course", "Vélo elliptique", "Air bike"],
    "Machines de salle": ["Poulie", "Presse à cuisses", "Machine à quadriceps", "Machine à ischio-jambiers", "Machine à pectoraux", "Machine Smith (barre guidée)", "Hack squat", "Machine à épaules", "Machine à dos", "Machine à biceps", "Machine à mollets", "Machine abducteurs / adducteurs", "Machine à tractions assistées", "Banc à lombaires", "Pupitre à biceps", "Landmine"]
  };
  // Pictogrammes dessinés pour l'application (grille 48 × 48).
  const C = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const PLATE2 = "M9 14v20M14 17v14M34 17v14M39 14v20";
  const ICONS = {
    "Kettlebells": "M17 19c-4-16 18-16 14 0" + C(24, 30, 13),
    "Haltères (dumbbells) fixes": "M9 17v14M14 13v22M34 13v22M39 17v14M14 24h20",
    "Disques (poids libres)": C(24, 24, 18) + C(24, 24, 5),
    "Barre olympique": "M3 24h42" + PLATE2,
    "Barre droite standard": "M4 24h40M12 18v12M36 18v12",
    "Barre EZ (curl)": "M3 24h9l5-5 5 8 4 0 5-8 5 5h9M10 18v12M38 18v12",
    "Barre triceps": "M3 24h11M34 24h11M14 24l6-8h8l6 8-6 8h-8zM20 16v16M28 16v16",
    "Trap bar (hexagonale)": "M3 24h9M36 24h9M12 24l6-11h12l6 11-6 11H18z",
    "Haltères réglables": "M7 16v16M12 13v22M17 16v16M31 16v16M36 13v22M41 16v16M17 24h14",
    "Barre de traction": "M6 8v36M42 8v36M6 12h36M18 12v10M30 12v10",
    "Barres à dips": "M6 18h14M28 18h14M9 18v26M39 18v26M17 18v26M31 18v26",
    "Banc plat": "M5 22h38v5H5zM10 27v14M38 27v14",
    "Banc inclinable": "M6 12l16 18h20M22 30v11M40 30v11M14 21v20",
    "Rack ou cage à squat": "M10 6v38M38 6v38M4 44h40M4 18h40M10 6h28",
    "Sangles de suspension": "M24 4v8M24 12L13 32M24 12l11 20M8 32h10v7H8zM30 32h10v7H30z",
    "Anneaux": "M15 4v22M33 4v22" + C(15, 34, 8) + C(33, 34, 8),
    "Corde à sauter": "M10 8v12M38 8v12M10 20c-4 30 32 30 28 0",
    "Roue abdominale": C(24, 28, 13) + C(24, 28, 3) + "M5 28h16M27 28h16",
    "Swiss ball": C(24, 22, 17) + "M9 16c8 5 22 5 30 0M8 44h32",
    "Medicine ball": C(24, 25, 16) + "M13 14c7 7 7 15 0 22M35 14c-7 7-7 15 0 22",
    "Wall ball": C(17, 29, 13) + "M4 29h26M17 16v26M42 4v40M34 10l5 4-5 4",
    "Gilet lesté": "M14 6l5 6h10l5-6 6 8-4 6v22H12V20l-4-6zM12 27h24M12 34h24",
    "Box (caisson)": "M8 18h26v24H8zM8 18l8-9h26l-8 9M34 42l8-9V9",
    "Parallettes": "M4 26h18M26 30h18M7 26v14M19 26v14M29 30v12M41 30v12",
    "Rouleau de massage": "M12 16h24a5 9 0 0 1 0 18H12a5 9 0 0 1 0-18zM16 16v18M24 16v18M32 16v18",
    "Vélo d'appartement": C(31, 32, 10) + "M31 32L20 18M14 18h11M31 32L34 12h6M8 43h34M20 25l-7 18",
    "Rameur": "M4 38h40M8 38v5M40 38v5M17 33h10v5M36 38V18M36 22L20 26",
    "Tapis de course": "M5 34h34a4 4 0 0 1 0 8H5a4 4 0 0 1 0-8zM34 34l6-24h-8",
    "Vélo elliptique": C(14, 34, 8) + "M14 34l22 6M22 36L30 8M30 14l8-4M8 44h34",
    "Poulie": "M8 4v40M8 8h24M32 8v5" + C(32, 17, 4) + "M32 21v13M26 34h12M4 44h20",
    "Presse à cuisses": "M6 42h38M10 42l8-14M5 24l13 4M18 28l12-6M28 12l10 20",
    "Machine à quadriceps": "M10 10v20h18M18 30v12M28 30l12 6" + C(40, 38, 4),
    "Machine à ischio-jambiers": "M5 30h30M10 30v12M30 30v12M35 30l6-12" + C(41, 14, 4),
    "Machine à pectoraux": "M24 12v30M14 42h20M24 14H8v20M24 14h16v20M5 34h6M37 34h6",
    "Air bike": C(33, 32, 11) + C(33, 32, 3) + "M22 34L14 18M8 18h12M22 34h11M28 22L24 8M36 21L34 6M8 44h34",
    "Machine Smith (barre guidée)": "M10 4v40M38 4v40M4 44h12M32 44h12M10 6h28M2 22h44M7 16v12M41 16v12",
    "Hack squat": "M8 44h34M12 40L34 6M20 44L40 10M14 30l10-4M18 22l12 6",
    "Machine à épaules": "M24 14v28M14 42h20M16 28h16M8 10v10M40 10v10M8 12h8l8 6 8-6h8",
    "Machine à dos": "M30 6v38M22 44h20M22 14v14M22 20h8M30 10H10v8M14 32h10",
    "Machine à biceps": "M8 32h12M14 32v12M22 24l12 10M28 30v14M34 34L42 16" + C(42, 13, 3),
    "Machine à mollets": "M8 44h32M12 44v-6h12v6M30 4v40M14 10h16M20 16v14l-3 8",
    "Machine abducteurs / adducteurs": "M24 8v18M18 26h12M24 26v16M14 42h20M18 26L6 34M30 26l12 8M4 28v10M44 28v10",
    "Machine à tractions assistées": "M8 4v40M40 4v40M8 8h32M18 8v6M30 8v6M14 32h20M24 32v8M8 40h32",
    "Banc à lombaires": "M6 44h36M14 44L30 18M24 14l12 8M10 34l8 4M12 26v10",
    "Pupitre à biceps": "M8 32h12M14 32v12M22 20l14 14M30 28v16M22 44h16",
    "Landmine": "M4 44h12M10 44L40 12" + C(33, 19, 7) + "M36 8l8 8",
    "Élastiques": "M14 10c-14 6-6 34 10 32s24-28 8-34-10 8-2 10M14 10c8-4 12 0 8 6",
    "Handgrip": "M12 8c6 0 9 8 12 14 3-6 6-14 12-14M24 22l-9 20M24 22l9 20" + C(24, 22, 5),
    "Tapis": "M6 30h30v8H6zM36 34a6 6 0 1 0 0-12 6 6 0 0 0-6 6v2"
  };
  const icon = name => `<svg class="eq-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="${ICONS[name] || C(24, 24, 14)}"/></svg>`;
  const tile = (name, attr, on) => `<button class="eq-tile" ${attr} aria-pressed="${on}">${icon(name)}<span>${esc(name)}</span></button>`;
  const title = name => `<h2 class="eq-title">${icon(name)}<span>${name}</span></h2>`;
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
    const [label, weights] = LOADS[key], e = get();
    const owned = Object.entries(e[key]).filter(([, n]) => Number(n) > 0).sort((x, y) => Number(x[0]) - Number(y[0]));
    const total = owned.reduce((a, [w, n]) => a + Number(w) * Number(n), 0);
    return `${title(label)}
    ${owned.map(([w, n]) => `<div class="row"><span>${comma(esc(w))} kg × ${Number(n)}</span><button data-eq="drop" data-k="${key}" data-w="${esc(w)}" aria-label="Retirer ${comma(esc(w))} kg">✕</button></div>`).join("")}
    ${owned.length ? `<p class="muted">Total : ${comma(Math.round(total * 100) / 100)} kg</p>` : ""}
    <div class="row"><select id="${key}-w" aria-label="${label} : poids"><option value="">Poids</option>${weights.map(w => `<option value="${w}">${comma(w)} kg</option>`).join("")}</select>
    <select id="${key}-n" aria-label="${label} : quantité">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}" ${i === 1 ? "selected" : ""}>× ${i + 1}</option>`).join("")}</select>
    <button data-eq="load" data-k="${key}">Ajouter</button></div>`;
  }

  function html() {
    const e = get();
    return `${back()}<h1>Matériel</h1>
    ${Object.keys(LOADS).map(loads).join("")}
    ${Object.entries(GROUPS).map(([group, names]) => `<h2>${group}</h2><div class="eq-grid">${names.map(n => tile(n, `data-eq="item" data-name="${esc(n)}"`, e.items.includes(n))).join("")}</div>`).join("")}
    ${title("Élastiques")}<p class="muted">La résistance figure sur l'élastique ou son emballage. Laissez « Inconnue » si besoin.</p>
    ${e.bands.map((b, i) => `<div class="card">${select("Couleur", `band-${i}-color`, b.color, COLORS, esc)}${select("Résistance minimale", `band-${i}-min`, b.min, KG, kg)}${select("Résistance maximale", `band-${i}-max`, b.max, KG, kg)}<button class="link" data-eq="delband" data-i="${i}">Retirer cet élastique</button></div>`).join("")}
    <button data-eq="addband">Ajouter un élastique</button>
    <h2>Autres</h2>
    <div class="eq-grid">${tile("Handgrip", `data-eq="grip"`, !!e.grip)}${tile("Tapis", `data-eq="mat"`, !!e.mat)}</div>
    ${e.grip ? `<div class="card">${select("Handgrip : minimum", "grip-min", e.grip.min, KG, kg)}${select("Handgrip : maximum", "grip-max", e.grip.max, KG, kg)}</div>` : ""}
    ${e.other.map((n, i) => `<div class="row"><span>${esc(n)}</span><button data-eq="delother" data-i="${i}" aria-label="Retirer ${esc(n)}">✕</button></div>`).join("")}
    <label for="other-name">Autre accessoire</label><input type="text" id="other-name" maxlength="40">
    <button data-eq="addother">Ajouter</button>
    <button class="main" data-go="${D().tutorialSeen ? "profile" : "tutorial"}">${D().tutorialSeen ? "Terminé" : "Continuer"}</button>`;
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
