// Corriger une séance : à la fin, ou plus tard depuis l'historique et le calendrier.
const Edit = (() => {
  const ex = id => Exercises.LIST.find(e => e.id === id);
  let target = null, draft = null, from = "history", open = "";
  const session = () => target === "live" ? D().live : (D().sessions || [])[target];
  // Numéro de tour ou de série : celui enregistré, sinon le rang de l'exercice dans la séance.
  function numbered(log) {
    const seen = {};
    return log.map(x => { const k = x.id + (x.side || ""); seen[k] = (seen[k] || 0) + 1; return { ...x, n: x.round || seen[k] }; });
  }
  const isKb = x => ex(x.id)?.kb && Number(x.kg) > 0;
  const kbList = kg => { const e = Exercises.LIST.find(x => x.id === "goblet"); return [...new Set([...Loads.list(e, D().allGear), ...kg])].sort((a, b) => a - b); };
  const tours = () => draft.format === "tours";
  const rounds = () => [...new Set(draft.log.map(x => x.n))].sort((a, b) => a - b);

  function page() {
    if (!draft) return `${back()}<h1>Corriger la séance</h1><p class="muted">Aucune séance ouverte.</p>`;
    const word = tours() ? "Tour" : "Série", ids = [...new Set(draft.log.map(x => x.id))].filter(ex);
    const step = (k, v, attr, label) => `<div class="row stepper"><button data-ed="${k}" data-d="-1" ${attr} aria-label="Diminuer : ${label}">−</button><b>${v}</b><button data-ed="${k}" data-d="1" ${attr} aria-label="Augmenter : ${label}">+</button></div>`;
    const quick = tours() && draft.log.some(isKb) ? `<h2>Charge par tour</h2><p class="muted">Change la charge de tous les exercices kettlebell du tour.</p>${rounds().map(n => {
      const kg = [...new Set(draft.log.filter(x => x.n === n && isKb(x)).map(x => Number(x.kg)))].sort((a, b) => a - b);
      return kg.length ? `<div class="card ed-round"><b>Tour ${n}</b>${step("round", `${kg.map(Loads.fr).join(" et ")} kg`, `data-n="${n}"`, `charge du tour ${n}`)}</div>` : ""; }).join("")}` : "";
    const line = (x, i) => { const e = ex(x.id), hold = x.seconds !== undefined, values = Loads.has(e) || x.kg ? [...new Set([...Loads.list(e, D().allGear), ...(x.kg ? [Number(x.kg)] : [])])].sort((a, b) => a - b) : null;
      return `<div class="ed-line"><span class="muted">${word} ${x.n}${x.side ? ` · ${x.side === "D" ? "droite" : "gauche"}` : ""}</span><button class="mini" data-ed="remove" data-i="${i}" aria-label="Supprimer ${word.toLowerCase()} ${x.n}">✕</button>
        ${step("value", hold ? `${Number(x.seconds)} s` : `${Number(x.reps)} rép.`, `data-i="${i}"`, "quantité")}
        ${values ? `<select data-edv="kg" data-i="${i}" aria-label="Charge"><option value="">Sans charge</option>${values.map(w => `<option value="${w}" ${w === Number(x.kg) ? "selected" : ""}>${Loads.fr(w)} kg</option>`).join("")}</select>` : ""}</div>`; };
    const detail = ids.map(id => { const lines = draft.log.map((x, i) => [x, i]).filter(([x]) => x.id === id), show = open === id || (!tours() && ids.length === 1);
      return `<div class="card fold"><button data-ed="fold" data-id="${id}" aria-expanded="${show}"><b>${ex(id).name}</b><span class="muted">${lines.length} ${word.toLowerCase()}${lines.length > 1 ? "s" : ""}</span><i>${show ? "−" : "+"}</i></button>${show ? `<div class="folded">${lines.map(([x, i]) => line(x, i)).join("")}</div>` : ""}</div>`; }).join("");
    return `<button class="link" data-ed="cancel">‹ Retour</button><h1>Corriger la séance</h1><p class="muted">${fmt(new Date(draft.date).toISOString())}. Rien n'est modifié tant que vous n'enregistrez pas.</p>
      ${target === "live" ? "" : `<div class="card ed-round"><b>Durée</b><div class="row stepper"><button data-ed="total" data-k="minutes" data-d="-1" data-by="5" aria-label="5 minutes de moins">−5</button><button data-ed="total" data-k="minutes" data-d="-1" aria-label="Une minute de moins">−</button><b>${draft.minutes} min</b><button data-ed="total" data-k="minutes" data-d="1" aria-label="Une minute de plus">+</button><button data-ed="total" data-k="minutes" data-d="1" data-by="5" aria-label="5 minutes de plus">+5</button></div></div>`}
      ${draft.format === "amrap" ? `<div class="card"><p><b>Tours complets</b></p>${step("total", draft.rounds, 'data-k="rounds"', "tours")}<p><b>Répétitions en plus</b></p>${step("total", draft.extra, 'data-k="extra"', "répétitions")}</div>` : ""}
      ${quick}${ids.length ? `<h2>${quick ? "Détail par exercice" : "Exercices"}</h2>${detail}` : draft.format === "amrap" ? "" : `<p class="muted">Aucune série dans cette séance.</p>`}
      <div class="stick"><button class="main big" data-ed="save">Enregistrer les corrections</button></div>
      ${target === "live" ? "" : `<button class="stop" data-ed="delete">Supprimer cette séance</button>`}`;
  }
  function start(n) {
    target = n === "live" ? "live" : Number(n); from = view; open = "";
    const s = session();
    if (!s) return;
    draft = { date: s.date || s.started, format: s.format, minutes: Number(s.minutes) || 1, rounds: Number(s.rounds) || 0, extra: Number(s.extra) || 0, log: numbered((s.log || []).flat().filter(Boolean)) };
    go("edit");
  }
  function save() {
    const s = session();
    s.log = draft.log.map(({ n, ...x }) => x);
    if (target !== "live") s.minutes = draft.minutes;
    if (s.format === "amrap") { s.rounds = draft.rounds; s.extra = draft.extra; }
    // La dernière charge réelle sert de départ à la prochaine séance.
    (s.items || []).forEach(i => { const x = s.log.filter(y => y.id === i.id && y.kg).at(-1); if (x) i.kg = Number(x.kg); });
    draft = null; Store.save(); go(from); message = "Séance corrigée."; render();
  }
  function click(d) {
    const a = d.ed, y = scrollY, n = Number(d.d);
    if (a === "open") return start(d.n);
    if (!draft) return go("history");
    if (a === "cancel") { draft = null; return go(from); }
    if (a === "save") return save();
    if (a === "delete") { if (!confirm("Supprimer définitivement cette séance de l'historique ?")) return; D().sessions.splice(target, 1); draft = null; Store.save(); go(from); message = "Séance supprimée."; return render(); }
    if (a === "fold") open = open === d.id ? "" : d.id;
    else if (a === "total") draft[d.k] = Math.max(d.k === "minutes" ? 1 : 0, draft[d.k] + n * (Number(d.by) || 1));
    else if (a === "remove") draft.log.splice(Number(d.i), 1);
    else if (a === "value") { const x = draft.log[Number(d.i)]; if (x.seconds !== undefined) x.seconds = Math.max(5, Number(x.seconds) + 5 * n); else x.reps = Math.min(200, Math.max(0, Number(x.reps) + n)); }
    else if (a === "round") {
      const list = draft.log.filter(x => x.n === Number(d.n) && isKb(x)), kg = list.map(x => Number(x.kg)), all = kbList(kg), mixed = new Set(kg).size > 1;
      // Charges mélangées : le premier appui aligne tout le tour, vers le bas ou vers le haut.
      const next = mixed ? (n > 0 ? Math.max(...kg) : Math.min(...kg)) : (n > 0 ? all.find(w => w > kg[0]) : all.filter(w => w < kg[0]).at(-1)) ?? kg[0];
      list.forEach(x => { x.kg = next; });
    }
    render(); scrollTo(0, y);
  }
  function change(t) { if (draft) { draft.log[Number(t.dataset.i)].kg = t.value ? Number(t.value) : null; const y = scrollY; render(); scrollTo(0, y); } }
  return { page, click, change };
})();
