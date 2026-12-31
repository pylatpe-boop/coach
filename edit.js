// Corriger une séance : à la fin, ou plus tard depuis l'historique et le calendrier.
const Edit = (() => {
  const ex = id => Exercises.LIST.find(e => e.id === id);
  let target = null, draft = null, from = "history", open = "", adding = false;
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

  // Ajouter un exercice oublié : recherche, puis trois séries préremplies d'après la dernière fois.
  const found = q => Exercises.groups(Exercises.LIST.filter(e => !e.complex && Exercises.hits(Exercises.hay(e), q))).flatMap(g => g.all).sort((a, b) => Exercises.usable(b) - Exercises.usable(a)).slice(0, 15);
  const results = q => !q.trim() ? `<p class="muted">Tapez un nom, un muscle ou un matériel.</p>` : found(q).map(e => `<button class="card pickrow" data-ed="add" data-id="${e.id}"><b>${e.name}</b><span class="muted">${e.muscles}</span></button>`).join("") || `<p class="muted">Aucun exercice trouvé.</p>`;
  const finder = () => `<button class="link" data-ed="find">‹ Retour à la correction</button><h1>Ajouter un exercice</h1><div class="fr-find"><input type="text" id="ed-search" placeholder="Curl, dos, haltères…" autocomplete="off" aria-label="Chercher un exercice"></div><div id="ed-list">${results("")}</div>`;
  document.addEventListener("input", e => { if (e.target.id === "ed-search") document.getElementById("ed-list").innerHTML = results(e.target.value); });
  function add(id) {
    const e = ex(id), here = draft.log.filter(x => x.id === id), last = here.at(-1) || (D().sessions || []).filter(s => Gym.same(s, id, draft.gym)).flatMap(s => s.log || []).filter(x => x.id === id).at(-1);
    const count = here.length ? 1 : tours() ? Math.max(1, rounds().length) : 3, first = Math.max(0, ...here.map(x => x.n));
    const make = n => (e.uni ? ["D", "G"] : [undefined]).map(side => ({ id, kg: Number(last?.kg) || null, band: last?.band || undefined, side, ...(e.hold ? { seconds: Number(last?.seconds) || 30 } : { reps: Number(last?.reps) || 10 }), ...(tours() ? { round: n } : {}), n }));
    const fresh = Array.from({ length: count }, (_, i) => make(first + i + 1)).flat(), at = draft.log.findLastIndex(x => x.id === id);
    if (at < 0) draft.log.push(...fresh); else draft.log.splice(at + 1, 0, ...fresh);
    open = id; adding = false;
  }
  function page() {
    if (draft && adding) return finder();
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
      return `<div class="card fold"><button data-ed="fold" data-id="${id}" aria-expanded="${show}"><b>${ex(id).name}</b><span class="muted">${lines.length} ${word.toLowerCase()}${lines.length > 1 ? "s" : ""}</span><i>${show ? "−" : "+"}</i></button>${show ? `<div class="folded">${lines.map(([x, i]) => line(x, i)).join("")}<button data-ed="more" data-id="${id}">+ Ajouter ${tours() ? "un tour" : "une série"}</button></div>` : ""}</div>`; }).join("");
    return `<button class="link" data-ed="cancel">‹ Retour</button><h1>Corriger la séance</h1><p class="muted">${fmt(new Date(draft.date).toISOString())}. Rien n'est modifié tant que vous n'enregistrez pas.</p>
      ${target === "live" ? "" : `<div class="card ed-round"><b>Durée</b><div class="row stepper"><button data-ed="total" data-k="minutes" data-d="-1" data-by="5" aria-label="5 minutes de moins">−5</button><button data-ed="total" data-k="minutes" data-d="-1" aria-label="Une minute de moins">−</button><b>${draft.minutes} min</b><button data-ed="total" data-k="minutes" data-d="1" aria-label="Une minute de plus">+</button><button data-ed="total" data-k="minutes" data-d="1" data-by="5" aria-label="5 minutes de plus">+5</button></div></div>`}
      ${target === "live" || !Gym.list().length ? "" : `<div class="fr-chips"><span class="muted">Salle</span>${Gym.chips(draft.gym, 'data-ed="gym"')}</div>`}
      ${draft.format === "amrap" ? `<div class="card"><p><b>Tours complets</b></p>${step("total", draft.rounds, 'data-k="rounds"', "tours")}<p><b>Répétitions en plus</b></p>${step("total", draft.extra, 'data-k="extra"', "répétitions")}</div>` : ""}
      ${quick}${ids.length ? `<h2>${quick ? "Détail par exercice" : "Exercices"}</h2>${detail}` : draft.format === "amrap" ? "" : `<p class="muted">Aucune série dans cette séance.</p>`}
      ${draft.format === "amrap" ? "" : `<button data-ed="find">+ Ajouter un exercice</button>`}
      <div class="stick"><button class="main big" data-ed="save">Enregistrer les corrections</button></div>
      ${target === "live" ? "" : `<button class="stop" data-ed="delete">Supprimer cette séance</button>`}`;
  }
  function start(n) {
    target = n === "live" ? "live" : Number(n); from = view; open = ""; adding = false;
    const s = session();
    if (!s) return;
    draft = { date: s.date || s.started, format: s.format, minutes: Number(s.minutes) || 1, rounds: Number(s.rounds) || 0, extra: Number(s.extra) || 0, gym: s.gym || null, log: numbered((s.log || []).flat().filter(Boolean)) };
    go("edit");
  }
  function save() {
    const s = session();
    s.log = draft.log.map(({ n, ...x }) => x);
    if (target !== "live") { s.minutes = draft.minutes; s.gym = draft.gym; }
    if (s.format === "amrap") { s.rounds = draft.rounds; s.extra = draft.extra; }
    // Un exercice ajouté rejoint la liste de la séance.
    [...new Set(s.log.map(x => x.id))].filter(id => !(s.items || []).some(i => i.id === id)).forEach(id => { const x = s.log.find(y => y.id === id); (s.items = s.items || []).push({ id, kg: x.kg || null, band: x.band || null }); });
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
    if (a === "find") { adding = !adding; render(); scrollTo(0, 0); if (adding) document.getElementById("ed-search").focus(); return; }
    if (a === "add" || a === "more") { add(d.id); render(); if (a === "add") document.querySelector(`[data-ed=fold][data-id="${d.id}"]`)?.scrollIntoView({ block: "center" }); else scrollTo(0, y); return; }
    if (a === "gym") draft.gym = d.v || null;
    else if (a === "fold") open = open === d.id ? "" : d.id;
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
