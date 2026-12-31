// Programme sur plusieurs semaines : création, séance suivante, progression proposée.
// L'avancement est déduit de l'historique : une séance manquée reste simplement la prochaine.
const Program = (() => {
  const KEYS = ["A", "B", "C", "D"];
  // Chaque emplacement liste un exercice puis ses solutions de repli selon le matériel.
  const PUSH = ["pushup", "wallpush"], ROW = ["row", "dbonerow", "bandrow", "revsnow"];
  const A = ["Force haut", "series", [PUSH, ROW, ["press", "dbpress", "bandoverhead", "pike"], ["curl2", "dbcurl", "bandcurl", "prony"], ["deadbug", "crunch"]]];
  const EMOM = [["press", "dbpress", "bandoverhead", "pushup"], ["kbrow2", "dbrow", "bandrow", "revsnow"], ["floorpress", "dbfloor", "bandpress", "wallpush"], ["curl2", "dbcurl", "bandcurl", "superman"]];
  const PLANS = {
    upper: ["Haut du corps et gainage", [A,
      ["Circuit gainage", "circuit", [["deadbug"], ["plank"], ["sideplank"], ["superman"], ["crunch"]]],
      ["Kettlebell à la minute", "emom", EMOM],
      ["Pousser et tirer, le plus de tours", "amrap", [PUSH, ["kbhighpull", "dbrow", "bandpull", "prony"], ["pulloverstand", "bandfront", "shouldertap"], ["kbhalo", "pallof", "heeltap"]]]]],
    full: ["Corps complet", [A,
      ["Jambes et gainage", "circuit", [["goblet", "squat"], ["bridge"], ["deadlift", "goodmorning"], ["plank"], ["deadbug"]]],
      ["Haut du corps à la minute", "emom", EMOM],
      ["Circuit complet", "circuit", [["swing", "goodmorning"], PUSH, ["squat"], ROW, ["plank"]]]]]
  };
  // Programmes « Salle » : barre et machines d'abord, haltères ou poids du corps en repli.
  const PRESS = ["Pousser", "series", [["benchpress", "dbbench", "chestmachine", "dbfloor", "pushup"], ["ohp", "dbpress", "press", "pike"], ["pecdeck", "dbfly", "pushwide"], ["cablepush", "dbskull", "dboverext", "triceps", "pushdiamond"], ["crunch", "deadbug"]]];
  const PULL = ["Tirer", "series", [["latpull", "pullup", "dbonerow", "bandpulldown", "revsnow"], ["cablerow", "barrow", "dbrow", "row", "prony"], ["dbrear", "facepull", "bandpull", "superman"], ["barcurl", "cablecurl", "dbcurl", "curl2"], ["plank"]]];
  PLANS.gymupper = ["Salle : haut du corps", [PRESS, PULL,
    ["Force haut", "series", [["closebench", "dbincline", "chestmachine", "pushup"], ["barrow", "dbrow", "cablerow", "row"], ["dblateral", "bandlateral", "press"], ["barshrug", "dbshrug", "prony"], ["deadbug"]]],
    ["Bras et gainage", "series", [["dbpress", "ohp", "press", "pike"], ["chinup", "latpull", "bandpulldown", "revsnow"], ["hammer", "bandhammer", "curl2"], ["dbkick", "cablepush", "triceps", "pushdiamond"], ["reversecrunch", "crunch"]]]]];
  PLANS.gymfull = ["Salle : corps complet", [
    ["Jambes", "series", [["backsquat", "legpress", "dbsquat", "goblet", "squat"], ["barrdl", "dbrdl", "deadlift", "goodmorning"], ["legext", "dblunge", "splitsquat"], ["legcurl", "singlebridge", "bridge"], ["plank"]]],
    PRESS, PULL,
    ["Corps complet", "series", [["legpress", "frontsquat", "dbsquat", "goblet", "squat"], ["dbbench", "chestmachine", "pushup"], ["cablerow", "barrow", "dbrow", "row"], ["barthrust", "bridge"], ["deadbug"]]]]];
  const isGym = c => c.startsWith("gym");
  const hasGym = () => Exercises.LIST.some(e => ["bar", "machine"].includes(e.eq) && e.cat !== "Cardio" && Exercises.usable(e));
  const wanted = () => draft.content || D().content || null;
  const FORMAT = { series: "Séries", circuit: "Circuit", emom: "À la minute (EMOM)", amrap: "Le plus de tours (AMRAP)" };
  let draft = { weeks: 6, content: null };

  const ex = id => Exercises.LIST.find(e => e.id === id);
  const get = () => D().program || null;
  const weights = () => Object.entries(Equipment.get().kettlebells).filter(([, n]) => Number(n) > 0).map(([w]) => Number(w)).sort((a, b) => a - b);
  const sessions = () => D().sessions || [];
  const done = p => sessions().filter(s => s.program && s.program.id === p.id && !s.interrupted);
  const total = p => p.weeks * p.perWeek;
  // « 60+ » : on compte 75 minutes.
  const profileMinutes = () => { if (D().availability.minutes === "60+") return 75; const n = String(D().availability.minutes || "30").match(/\d+/g).map(Number); return Math.round(n.reduce((a, b) => a + b, 0) / n.length); };
  const profileDays = () => Math.min(7, Math.max(1, Number(D().availability.sessions) || 4));

  function values(format, minutes, n, gym) {
    const v = { sets: minutes <= 22 ? 2 : minutes <= 40 ? 3 : 4, reps: format === "emom" ? 8 : format === "amrap" ? 8 : 10, rest: 75, hold: 30, work: 30, pause: 20, rounds: 3, minutes: minutes <= 22 ? 12 : minutes <= 40 ? 16 : 20 };
    if (gym) { v.reps = 8; v.rest = 90; }
    if (format === "circuit") v.rounds = Math.min(6, Math.max(2, Math.round(minutes * 60 * .7 / (n * (v.work + v.pause)))));
    return v;
  }
  const lastUsed = id => sessions().flatMap(s => s.items || []).reverse().find(i => i.id === id);
  function fit(item) {
    const e = ex(item.id), bands = Equipment.get().bands.map(b => String(b.color || "Sans couleur"));
    item.kg = Loads.pick(e, item.kg);
    item.band = e.band ? (bands.includes(item.band) ? item.band : bands[0] ?? null) : null;
    return item;
  }
  function build(slots) {
    const used = [];
    return slots.map(pool => {
      const id = pool.find(x => !used.includes(x) && ex(x) && Exercises.usable(ex(x)));
      if (!id) return null;
      used.push(id);
      const last = lastUsed(id);
      return fit({ id, kg: last?.kg ?? null, band: last?.band ?? null, pool });
    }).filter(Boolean);
  }
  // Une heure et plus : exercices ajoutés dans les mêmes familles, puis volume ajusté pour atteindre la durée choisie.
  function stretch(format, items, v, minutes) {
    if (minutes < 60 || !items.length) return v;
    const [k, max] = { series: ["sets", 6], circuit: ["rounds", 8], emom: ["minutes", 30], amrap: ["minutes", 30] }[format];
    while (v[k] < max && Session.estimate({ format, items, values: { ...v, [k]: v[k] + 1 } }) <= minutes) v[k]++;
    while (v[k] > 2 && Session.estimate({ format, items, values: v }) > minutes + 5) v[k]--;
    return v;
  }
  function create() {
    const minutes = profileMinutes(), content = wanted();
    if (!content || (isGym(content) && !hasGym())) return;
    D().program = { id: String(Date.now()), created: new Date().toISOString(), weeks: draft.weeks, content, perWeek: profileDays(),
      days: PLANS[content][1].map(([name, format, slots], i) => { const items = build(minutes >= 60 && format !== "emom" && format !== "amrap" ? [...slots, ...slots.slice(0, 3)] : slots), v = stretch(format, items, values(format, minutes, items.length, isGym(content)), minutes); return { key: KEYS[i], name, format, items, values: v, base: { ...v }, gym: isGym(content), since: "" }; }) };
    Store.save();
  }
  // Après un changement de matériel, un exercice devenu impossible est remplacé.
  function repair(day) {
    day.items = day.items.map(i => {
      if (ex(i.id) && Exercises.usable(ex(i.id))) return fit(i);
      const id = (i.pool || []).find(x => ex(x) && Exercises.usable(ex(x)) && !day.items.some(o => o.id === x));
      return id ? fit({ id, kg: null, band: null, pool: i.pool }) : null;
    }).filter(Boolean);
    return day;
  }
  // Séance suivante du programme.
  function next() {
    const p = get();
    if (!p) return null;
    const i = done(p).length;
    if (i >= total(p)) return { p, finished: true };
    const day = repair(p.days[i % 4]), week = Math.floor(i / p.perWeek) + 1;
    const own = done(p).filter(s => s.program.key === day.key && !s.flemme).at(-1), last = sessions().at(-1);
    const why = week === p.weeks ? "Dernière semaine : volume allégé pour récupérer." :
      last && last.pain >= 2 ? "Allégée : douleur à la dernière séance." :
      own && own.effort === 4 ? "Allégée : effort maximal la dernière fois." : "";
    return { p, day, week, index: i, why };
  }
  function lighter(day) {
    const v = { ...day.values };
    if (day.format === "series") { v.sets = Math.max(1, v.sets - 1); v.reps = Math.max(5, v.reps - 2); }
    else if (day.format === "circuit") v.rounds = Math.max(1, v.rounds - 1);
    else { v.minutes = Math.max(6, Math.round(v.minutes * .7)); v.reps = Math.max(4, v.reps - 2); }
    return { values: v, items: day.items.map(i => ({ ...i, kg: i.kg ? Loads.down(ex(i.id), i.kg) : null })) };
  }
  // Données de lancement : light vaut true pour la version allégée.
  function custom(n, light) {
    const base = light ? lighter(n.day) : n.day;
    return { format: n.day.format, values: { ...base.values }, items: base.items.map(({ id, kg, band }) => Gym.adapt({ id, kg, band })), program: { id: n.p.id, key: n.day.key, light } };
  }

  // Une hausse est proposée après deux réussites notées : effort « Soutenu » au plus, aucune douleur.
  function step(day) {
    const v = { ...day.values }, items = day.items.map(i => ({ ...i })), name = `Séance ${day.key}`;
    const heavier = () => {
      const c = items.filter(i => i.kg && Loads.up(ex(i.id), i.kg)).sort((a, b) => a.kg - b.kg)[0];
      if (!c) return "";
      const from = c.kg; c.kg = Loads.up(ex(c.id), from);
      return `${ex(c.id).name} : ${Loads.fr(from)} → ${Loads.fr(c.kg)} kg`;
    };
    let text = "";
    if (day.format === "circuit") {
      if (v.rounds < Math.min(8, day.base.rounds + 2)) { text = `${v.rounds} → ${v.rounds + 1} tours`; v.rounds++; }
      else if ((text = heavier())) v.rounds = day.base.rounds;
      else if (v.work < 45) { text = `effort ${v.work} → ${v.work + 5} s`; v.work += 5; }
    } else {
      const top = day.format === "series" && !day.gym ? 14 : 12, add = day.format === "series" ? 2 : 1;
      if (v.reps < top) { text = `${v.reps} → ${v.reps + add} répétitions`; v.reps += add; }
      else if ((text = heavier())) v.reps = day.base.reps;
      else if (day.format === "series" && v.sets < 5) { text = `${v.sets} → ${v.sets + 1} séries`; v.sets++; v.reps = day.base.reps; }
    }
    return text ? { key: day.key, text: `${name} · ${text}`, values: v, items } : null;
  }
  function proposals() {
    const p = get();
    if (!p || done(p).length >= total(p)) return [];
    return p.days.map(day => {
      const two = done(p).filter(s => s.program.key === day.key && !s.flemme && !s.program.light && s.date > day.since).slice(-2);
      const latest = sessions().at(-1);
      if (two.length < 2 || latest?.pain || two.some(s => s.effort === null || s.effort > 2 || s.pain !== 0)) return null;
      return step(day);
    }).filter(Boolean);
  }
  const proposalCards = key => proposals().filter(x => !key || x.key === key).map(x => `<div class="card hi"><b>Progression proposée</b><p>${x.text}</p><span class="muted">Deux réussites sans douleur.</span>
    <div class="row"><button data-pg="accept" data-k="${x.key}">Accepter</button><button data-pg="decline" data-k="${x.key}">Pas maintenant</button></div></div>`).join("");

  // Mémorise les charges réellement utilisées.
  function saved(s) {
    const p = get();
    if (!p || !s.program || s.program.id !== p.id || s.program.light || s.flemme || s.interrupted) return;
    const day = p.days.find(d => d.key === s.program.key);
    day.items.forEach(i => { const used = (s.items || []).find(x => x.id === i.id); if (used) { i.kg = used.kg; i.band = used.band; } });
  }

  const summaryLine = day => {
    const v = day.values;
    return day.format === "series" ? `${v.sets} séries de ${v.reps} · repos ${v.rest} s` : day.format === "circuit" ? `${v.rounds} tours · ${v.work} s / ${v.pause} s` : `${v.minutes} min · ${v.reps} rép. par exercice`;
  };
  const minutes = n => Session.estimate(custom(n, !!n.why));

  function today() {
    const n = next();
    if (!n) return "";
    if (n.finished) return `<div class="card hi"><b>Programme terminé</b><span class="muted">${total(n.p)} séances faites. Bravo.</span><button class="main" data-go="program">Voir et recommencer</button></div>`;
    const light = !!n.why;
    return `<div class="card hi"><b>Semaine ${n.week}/${n.p.weeks} · Séance ${n.day.key}</b><p>${n.day.name}</p>
      <span class="muted">${FORMAT[n.day.format]} · environ ${minutes(n)} min<br>${n.day.items.map(i => ex(i.id).name).join(" · ")}</span>
      ${light ? `<div class="warn">${n.why}${n.why.includes("douleur") ? " Si elle persiste, augmente ou est inhabituelle, reposez-vous et demandez un avis médical." : ""}</div>` : ""}
      <button class="main" data-pg="start" data-v="${light ? 1 : 0}">${light ? "Démarrer en version allégée" : "Démarrer"}</button>
      ${light ? `<button data-pg="start" data-v="0">Faire la version normale</button>` : ""}
      <div class="row"><button data-pg="preview" data-v="${light ? 1 : 0}">Aperçu</button><button data-go="program">Programme</button></div></div>${proposalCards(n.day.key)}`;
  }

  const tutorial = open => `<details ${open ? "open" : ""}><summary>Comment marche le programme ? (30 secondes)</summary>
    <p>1. Vos séances A, B, C et D se suivent dans l'ordre.</p><p>2. Une séance manquée reste la prochaine : rien à rattraper.</p>
    <p>3. Après deux réussites sans douleur, une progression est proposée. Vous décidez.</p><p>4. Le complexe de la flemme peut remplacer n'importe laquelle.</p><p>5. La dernière semaine est plus légère.</p></details>`;
  const choices = (key, list) => `<div class="grid">${list.map(([v, t]) => `<button data-pg="${key}" data-v="${v}" aria-pressed="${String(draft[key]) === String(v)}">${t}</button>`).join("")}</div>`;
  function creation() {
    return `${tutorial(true)}<p><b>Durée du cycle</b></p>${choices("weeks", [[4, "4 semaines"], [6, "6 semaines"], [8, "8 semaines"]])}
      <p><b>Contenu</b></p><div class="grid">${Object.entries(PLANS).map(([k, v]) => `<button data-pg="content" data-v="${k}" aria-pressed="${wanted() === k}" ${isGym(k) && !hasGym() ? "disabled" : ""}>${v[0]}</button>`).join("")}</div>
      ${hasGym() ? "" : `<p class="muted">Les programmes « Salle » demandent une barre ou des machines.</p><button class="link" data-go="equipment">Ouvrir « Matériel » ›</button>`}
      <p class="muted">${profileDays()} séance(s) par semaine ${profileMinutes() > 60 ? "de plus de 60 min" : `d'environ ${profileMinutes()} min`}, d'après votre profil. Seul votre matériel est utilisé.</p>${profileDays() === 7 ? `<p class="muted">Sept jours sur sept, aucun jour de repos n'est prévu : gardez au moins une séance légère par semaine.</p>` : ""}
      <button class="link" data-go="availability">Changer mes disponibilités ›</button>
      <div class="warn">L'application ne filtre rien selon votre santé. Même sans exercice de jambes, les pompes et le gainage prennent appui sur les jambes : passez ce qui ne vous convient pas.</div>
      <button class="main" data-pg="create" ${wanted() && (!isGym(wanted()) || hasGym()) ? "" : "disabled"}>Créer mon programme</button>`;
  }
  const swap = (day, i, k) => `<select data-pgv="swap" data-k="${day.key}" data-i="${k}" aria-label="Exercice ${k + 1} de la séance ${day.key}">${Exercises.CATS.map(c => {
    const list = Exercises.LIST.filter(e => !e.complex && Exercises.usable(e) && Exercises.catOf(e) === c && (e.id === i.id || get().content.endsWith("full") || !["Jambes", "Cardio"].includes(c))).sort((a, b) => a.name.localeCompare(b.name, "fr"));
    return list.length ? `<optgroup label="${c}">${list.map(e => `<option value="${e.id}" ${e.id === i.id ? "selected" : ""}>${e.name}</option>`).join("")}</optgroup>` : "";
  }).join("")}</select>`;
  function page() {
    const head = `${back()}<h1>Mon programme</h1>`, p = get(), n = next();
    if (!p) return head + creation();
    const past = done(p), count = Math.min(past.length, total(p));
    const weeks = Array.from({ length: p.weeks }, (_, w) => `<div class="pg-week"><span>Sem. ${w + 1}${w === p.weeks - 1 ? "<small>allégée</small>" : ""}</span>${Array.from({ length: p.perWeek }, (_, j) => {
      const i = w * p.perWeek + j;
      return `<i class="${i < count ? "done" : i === count ? "now" : ""}">${KEYS[i % 4]}${i < count ? (past[i].flemme ? " ☕" : " ✓") : ""}</i>`;
    }).join("")}</div>`).join("");
    return `${head}<p class="muted">${PLANS[p.content][0]} · ${count} séance(s) sur ${total(p)}</p><div class="bar"><i style="width:${100 * count / total(p)}%"></i></div>
      ${n.finished ? `<p class="ok">Programme terminé.</p>${Analysis.cycle(p)}<button class="main" data-pg="stop">Préparer un nouveau programme</button>` : proposalCards()}
      <div class="card">${weeks}</div>
      <h2>Les séances</h2>${p.days.map(day => { repair(day); return `<details ${n.day?.key === day.key ? "open" : ""}><summary>${day.key} · ${day.name}</summary><p class="muted">${FORMAT[day.format]} · ${summaryLine(day)}</p><button data-pg="look" data-k="${day.key}">Aperçu de la séance ${day.key}</button>
        ${day.items.map((i, k) => `${swap(day, i, k)}${i.kg ? `<p class="muted">Charge : ${Loads.text(ex(i.id), i.kg)}</p>` : ""}`).join("")}</details>`; }).join("")}
      ${tutorial(false)}
      ${n.finished ? "" : `<button data-pg="stop">Arrêter ce programme</button>`}`;
  }

  function click(d) {
    const p = get(), y = scrollY;
    if (d.pg === "weeks") draft.weeks = Number(d.v);
    else if (d.pg === "content") draft.content = d.v;
    else if (d.pg === "create") { create(); render(); return scrollTo(0, 0); }
    else if (d.pg === "start") { const n = next(); if (!n || n.finished || Session.active()) return; Session.beginCustom(custom(n, d.v === "1")); return go("session"); }
    else if (d.pg === "preview") { const n = next(); return Preview.open(custom(n, d.v === "1"), `Séance ${n.day.key} · ${n.day.name}`); }
    else if (d.pg === "look") { const n = next(), day = p.days.find(x => x.key === d.k), now = !n.finished && n.day.key === day.key;
      // Seule la séance suivante peut compter dans le programme.
      const c = custom({ p, day }, now && !!n.why); if (!now) c.program = null;
      return Preview.open(c, `Séance ${day.key} · ${day.name}`); }
    else if (d.pg === "stop") { if (!next().finished && !confirm("Arrêter ce programme ? Votre historique est conservé.")) return; D().program = null; }
    else {
      const day = p.days.find(x => x.key === d.k), x = proposals().find(x => x.key === d.k);
      if (d.pg === "accept" && x) { day.values = x.values; day.items = x.items; }
      day.since = new Date().toISOString();
    }
    Store.save(); render(); scrollTo(0, y);
  }
  function change(t) {
    const day = get().days.find(x => x.key === t.dataset.k), old = day.items[Number(t.dataset.i)], last = lastUsed(t.value);
    day.items[Number(t.dataset.i)] = fit({ id: t.value, kg: last?.kg ?? null, band: last?.band ?? null, pool: [t.value, ...(old.pool || [])] });
    Store.save(); const y = scrollY; render(); scrollTo(0, y);
  }
  return { page, today, next, click, change, saved };
})();
