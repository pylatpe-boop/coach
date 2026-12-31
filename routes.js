// Parcours kettlebell prêts à l'emploi, de 20 à 30 minutes.
const Routes = (() => {
  const FORMAT = { circuit: "Circuit", emom: "À la minute (EMOM)", amrap: "Le plus de tours (AMRAP)" };
  // Complexe complet : six mouvements à la suite, repos seulement à la fin du tour.
  const TOUR = ["curl2", "triceps", "pulloverstand", "kbupright", "kbpress2", "kbhalo"];
  let tours = 5, pauseRound = 150;
  const LIST = [
    ["Haut du corps", "circuit", ["press", "kbrow2", "floorpress", "curl2", "pulloverstand"], { rounds: 5, work: 40, pause: 20 }],
    ["Gainage et rotation", "circuit", ["kbhalo", "kbrussian", "plank", "deadbug", "pulloverstand", "sideplank"], { rounds: 4, work: 40, pause: 20 }],
    ["Force à la minute", "emom", ["press", "kbrow2", "floorpress", "overshoulder"], { minutes: 24, reps: 8 }],
    ["Bras et épaules", "amrap", ["curl2", "press", "row", "triceps", "kbhalo"], { minutes: 20, reps: 8 }],
    ["Corps complet", "circuit", ["swing", "goblet", "row", "press", "deadlift"], { rounds: 5, work: 40, pause: 20 }]
  ];
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const weights = () => Object.entries(Equipment.get().kettlebells).filter(([, n]) => Number(n) > 0).map(([w]) => Number(w)).sort((a, b) => a - b);
  // Reprend la dernière charge utilisée pour l'exercice, sinon la plus légère.
  function custom(k) {
    const [name, format, ids, v] = LIST[k], done = (D().sessions || []).flatMap(s => s.items || []).reverse();
    const items = ids.map(id => { const last = done.find(i => i.id === id)?.kg; return { id, kg: ex(id).kb ? (weights().includes(last) ? last : weights()[0]) : null, band: null }; });
    return { title: `Parcours ${name}`, format, items, values: { sets: 3, reps: 10, rest: 60, hold: 30, work: 40, pause: 20, rounds: 4, minutes: 20, ...v } };
  }
  function tour() {
    // Une seule charge pour tout le tour : celle du dernier complexe complet effectué.
    const w = weights(), last = (D().sessions || []).filter(s => s.format === "tours").flatMap(s => s.log || []).filter(x => ex(x.id)?.kb && x.kg).at(-1)?.kg;
    const kg = w.includes(Number(last)) ? Number(last) : w[0], items = TOUR.map(id => ({ id, kg, band: null }));
    return { title: "Complexe complet kettlebell", format: "tours", items, values: { sets: 3, reps: 10, rest: 60, hold: 30, work: 40, pause: 20, minutes: 20, rounds: tours, roundRest: pauseRound } };
  }
  function tourCard() {
    const p = tour(), chip = (k, v, now, t) => `<button data-rt="set" data-k="${k}" data-v="${v}" aria-pressed="${now === v}">${t}</button>`;
    return `<div class="card hi"><b>Complexe complet kettlebell</b><span class="muted">${Session.estimate(p)} min environ · 10 répétitions par exercice</span>
      <p class="muted">${TOUR.map(id => ex(id).name).join(" · ")} (halos : 5 dans chaque sens). Pas de repos entre les exercices.</p>
      <p><b>Nombre de tours</b></p><div class="grid">${chip("tours", 5, tours, "5 tours")}${chip("tours", 6, tours, "6 tours")}</div>
      <p><b>Récupération après chaque tour</b></p><div class="chips">${[[120, "2 min"], [150, "2 min 30"], [180, "3 min"]].map(([v, t]) => chip("rest", v, pauseRound, t)).join("")}</div>
      <div class="row"><button data-rt="tour" data-v="look">Aperçu</button><button class="main" data-rt="tour">Démarrer</button></div></div>`;
  }
  function page() {
    const head = `${back()}<h1>Complexes kettlebell</h1>`;
    if (!weights().length) return `${head}<p>Ajoutez d'abord une kettlebell à votre matériel.</p><button class="main" data-go="equipment">Ouvrir « Matériel »</button>`;
    return `${head}<details><summary>Comment ça marche ? (20 secondes)</summary><p>Choisissez un complexe ou un parcours et touchez « Démarrer ».</p><p>La charge se change pendant la séance. Commencez léger.</p><p>« Passer » remplace un exercice.</p></details>
      ${tourCard()}
      ${Dashboard.flemmeCard()}
      <div class="warn">L'échauffement kettlebell (halos et around the world) se lance avant chaque circuit. L'application ne filtre rien selon votre santé : passez ce qui ne vous convient pas.</div>
      <h2>Parcours</h2>
      ${LIST.map(([name, format, ids, v], k) => { const p = custom(k), legs = ids.some(id => ex(id).legs); return `<div class="card"><b>${name}</b><span class="muted">${FORMAT[format]} · ${Session.estimate(p)} min · ${legs ? "sollicite les jambes" : "sans exercice de jambes"}</span>
        <p class="muted">${ids.map(id => ex(id).name).join(" · ")}</p><div class="row"><button data-rt="${k}" data-v="look">Aperçu</button><button class="main" data-rt="${k}">Démarrer</button></div></div>`; }).join("")}`;
  }
  function click(d) {
    if (d.rt === "set") { if (d.k === "tours") tours = Number(d.v); else pauseRound = Number(d.v); const y = scrollY; render(); return scrollTo(0, y); }
    if (d.rt === "tour") { if (d.v === "look") return Preview.open(tour(), tour().title); if (Session.active()) return go("session"); Session.beginCustom(tour()); return go("session"); }
    if (d.v === "look") { const p = custom(Number(d.rt)); return Preview.open(p, p.title); }
    if (Session.active()) return go("session");
    Session.beginCustom(custom(Number(d.rt))); go("session");
  }
  return { page, click, custom, tour, names: LIST.map(x => x[0]), hasKb: () => weights().length > 0 };
})();
