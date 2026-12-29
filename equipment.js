// Inventaire du matériel. Vide au départ : rien n'est imposé à l'utilisateur.
const Equipment = (() => {
  const WEIGHTS = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32];
  const COLORS = ["Jaune", "Rouge", "Noir", "Violet", "Vert", "Bleu", "Orange", "Gris", "Autre"];
  const KG = [null, 2, 5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 80, 90, 100, 120];
  const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);

  function get() {
    let e = D().equipment;
    if (!isObj(e)) e = D().equipment = {};
    if (!isObj(e.kettlebells)) e.kettlebells = {};
    if (!Array.isArray(e.bands)) e.bands = [];
    if (!Array.isArray(e.other)) e.other = [];
    return e;
  }
  const count = () => {
    const e = get();
    return Object.values(e.kettlebells).reduce((a, n) => a + Number(n), 0) + e.bands.length + e.other.length + (e.grip ? 1 : 0) + (e.mat ? 1 : 0);
  };
  const select = (label, id, value, options, text) => `<label for="${id}">${label}</label><select id="${id}" data-eqs="${id}">${options.map(o => `<option value="${o ?? ""}" ${String(value ?? "") === String(o ?? "") ? "selected" : ""}>${o === null ? "Inconnue" : text(o)}</option>`).join("")}</select>`;
  const kg = o => `${o} kg`;

  function html() {
    const e = get();
    const total = Object.entries(e.kettlebells).reduce((a, [w, n]) => a + Number(w) * Number(n), 0);
    return `${back()}<h1>Matériel</h1>
    <h2>Kettlebells</h2><p class="muted">Indiquez combien vous en avez pour chaque poids. Total : ${total} kg.</p>
    ${WEIGHTS.map(w => `<div class="row"><span>${w} kg</span><button data-eq="kb" data-w="${w}" data-d="-1" aria-label="Retirer une kettlebell de ${w} kg">−</button><b>${Number(e.kettlebells[w]) || 0}</b><button data-eq="kb" data-w="${w}" data-d="1" aria-label="Ajouter une kettlebell de ${w} kg">+</button></div>`).join("")}
    <h2>Élastiques</h2><p class="muted">La résistance figure sur l'élastique ou son emballage. Laissez « Inconnue » si besoin.</p>
    ${e.bands.map((b, i) => `<div class="card">${select("Couleur", `band-${i}-color`, b.color, COLORS, esc)}${select("Résistance minimale", `band-${i}-min`, b.min, KG, kg)}${select("Résistance maximale", `band-${i}-max`, b.max, KG, kg)}<button class="link" data-eq="delband" data-i="${i}">Retirer cet élastique</button></div>`).join("")}
    <button data-eq="addband">Ajouter un élastique</button>
    <h2>Accessoires</h2>
    <div class="grid"><button data-eq="grip" aria-pressed="${!!e.grip}">Handgrip</button><button data-eq="mat" aria-pressed="${!!e.mat}">Tapis</button></div>
    ${e.grip ? `<div class="card">${select("Handgrip : minimum", "grip-min", e.grip.min, KG, kg)}${select("Handgrip : maximum", "grip-max", e.grip.max, KG, kg)}</div>` : ""}
    ${e.other.map((n, i) => `<div class="row"><span>${esc(n)}</span><button data-eq="delother" data-i="${i}" aria-label="Retirer ${esc(n)}">✕</button></div>`).join("")}
    <label for="other-name">Autre accessoire</label><input type="text" id="other-name" maxlength="40">
    <button data-eq="addother">Ajouter</button>
    <button class="main" data-go="home">Terminé</button>`;
  }

  function click(d) {
    const e = get();
    if (d.eq === "kb") e.kettlebells[d.w] = Math.min(10, Math.max(0, (Number(e.kettlebells[d.w]) || 0) + Number(d.d)));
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
  return { html, click, change, count };
})();
