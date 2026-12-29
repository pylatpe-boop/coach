// Parcours kettlebell prêts à l'emploi, de 20 à 30 minutes.
const Routes = (() => {
  const FORMAT = { circuit: "Circuit", emom: "EMOM", amrap: "AMRAP" };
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
  function page() {
    const head = `${back()}<h1>Parcours kettlebell</h1>`;
    if (!weights().length) return `${head}<p>Ajoutez d'abord une kettlebell à votre matériel.</p><button class="main" data-go="equipment">Ouvrir « Matériel »</button>`;
    return `${head}<details><summary>Comment ça marche ? (20 secondes)</summary><p>Choisissez un parcours et touchez « Démarrer ».</p><p>La charge se change pendant la séance. Commencez léger.</p><p>« Passer » remplace un exercice.</p></details>
      <div class="warn">Échauffez-vous avant. L'application ne filtre rien selon votre santé : passez ce qui ne vous convient pas.</div>
      ${LIST.map(([name, format, ids, v], k) => { const p = custom(k), legs = ids.some(id => ex(id).legs); return `<div class="card"><b>${name}</b><span class="muted">${FORMAT[format]} · ${Session.estimate(p)} min · ${legs ? "sollicite les jambes" : "sans exercice de jambes"}</span>
        <p class="muted">${ids.map(id => ex(id).name).join(" · ")}</p><div class="row"><button data-rt="${k}" data-v="look">Aperçu</button><button class="main" data-rt="${k}">Démarrer</button></div></div>`; }).join("")}`;
  }
  function click(d) {
    if (d.v === "look") { const p = custom(Number(d.rt)); return Preview.open(p, p.title); }
    if (Session.active()) return go("session");
    Session.beginCustom(custom(Number(d.rt))); go("session");
  }
  return { page, click };
})();
