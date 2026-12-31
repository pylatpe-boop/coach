// Séance guidée : préparation, déroulement, bilan et historique.
const Session = (() => {
  const FORMATS = { series: "Séries", circuit: "Circuit", amrap: "Le plus de tours (AMRAP)", emom: "À la minute (EMOM)", tours: "Tours enchaînés" };
  const ABOUT = {
    series: "Vous validez chaque série, puis le repos démarre tout seul.",
    circuit: "Effort et repos chronométrés s'enchaînent.",
    amrap: "Le plus de tours possible de la liste dans le temps donné.",
    emom: "Au début de chaque minute, faites les répétitions, puis reposez-vous jusqu'à la suivante.",
    tours: "Tous les exercices à la suite sans repos, puis un repos à la fin du tour."
  };
  // [libellé, minimum, maximum, pas, valeur de départ]
  const PARAMS = {
    sets: ["Séries par exercice", 1, 8, 1, 3], reps: ["Répétitions", 1, 50, 1, 10], rest: ["Repos (secondes)", 0, 300, 15, 60],
    hold: ["Durée des maintiens (secondes)", 10, 180, 5, 30], rounds: ["Nombre de tours", 1, 10, 1, 3], work: ["Effort (secondes)", 10, 180, 5, 30],
    pause: ["Repos (secondes)", 0, 180, 5, 15], roundRest: ["Repos après chaque tour (secondes)", 60, 240, 30, 150], minutes: ["Durée (minutes)", 4, 45, 1, 12]
  };
  const USED = { series: ["sets", "reps", "rest", "hold"], circuit: ["rounds", "work", "pause"], amrap: ["minutes", "reps", "hold"], emom: ["minutes", "reps", "hold"], tours: ["rounds", "reps", "roundRest"] };
  const SIDES = ["lunge", "row", "press", "floorpress", "deadbug", "kbcurl", "splitsquat", "revlunge", "sidelunge", "stepup", "singlebridge", "kbpushpress", "dblunge", "barlunge", "kblunge", "birddog", "shouldertap", "cablelateral", "cableonerow", "cablechop", "cablepallof", "cablekick", "legpressone", "kbonerdl", "kbwindmill", "dbrenegade"];
  const TEMPLATES = {
    upper: ["Haut du corps et tronc", ["pushup", "deadbug", "plank"], ["pushup", "row", "press", "floorpress", "deadbug", "plank"]],
    full: ["Corps entier", ["squat", "pushup", "bridge", "deadbug", "plank"], ["goblet", "pushup", "deadlift", "row", "press", "plank"]]
  };
  const EFFORT = ["Facile", "Modéré", "Soutenu", "Dur", "Maximal"], PAIN = ["Aucune", "Légère", "Modérée", "Forte"];

  const ex = id => Exercises.LIST.find(e => e.id === id);
  const weights = () => Object.entries(Equipment.get().kettlebells).filter(([, n]) => Number(n) > 0).map(([w]) => Number(w)).sort((a, b) => a - b);
  // « Tous » : salle ou matériel prêté. L'exercice ajouté hors matériel est marqué pour être conservé.
  const available = () => Exercises.LIST.filter(e => !e.complex && (D().allGear || Exercises.usable(e)));
  const gear = () => `<p><b>Exercices proposés</b></p><div class="grid"><button data-se="gear" data-v="0" aria-pressed="${!D().allGear}">Mon matériel</button><button data-se="gear" data-v="1" aria-pressed="${!!D().allGear}">Tous (salle, prêt)</button></div>`;
  const perSide = e => e.sides || SIDES.includes(e.id);
  const unit = e => perSide(e) ? "répétitions par côté" : "répétitions";
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const live = () => D().live || null;
  let swapping = false, menu = false, phase = 0, previous = null, lastSecond = -1, lock = null, saved = false;

  const item = id => ({ id, extra: !Exercises.usable(ex(id)) || undefined, kg: Loads.pick(ex(id), null), band: ex(id).band ? String(Equipment.get().bands[0]?.color || "Sans couleur") : null });
  function template(name) { return TEMPLATES[name][weights().length ? 2 : 1].map(item); }
  function plan() {
    let p = D().plan;
    const wanted = D().content || "upper";
    if (!p || !FORMATS[p.format] || !Array.isArray(p.items)) p = D().plan = { format: "series", template: wanted, items: template(wanted), values: {} };
    p.items = p.items.filter(i => ex(i.id) && (i.extra || Exercises.usable(ex(i.id))));
    p.items.forEach(i => { if (ex(i.id).band && bandColors().length && !bandColors().includes(i.band)) i.band = bandColors()[0]; });
    p.items.forEach(i => { i.kg = Loads.fix(ex(i.id), i.kg); });
    Object.entries(PARAMS).forEach(([k, [, min, max, , def]]) => { const n = Number(p.values[k]); p.values[k] = Number.isFinite(n) && p.values[k] !== undefined ? Math.min(max, Math.max(min, Math.round(n))) : def; });
    return p;
  }

  // Un exercice à une jambe se fait en deux temps : droite, puis gauche.
  const sidesOf = id => ex(id).uni ? ["D", "G"] : [undefined];
  const SIDE = { D: "jambe droite", G: "jambe gauche" };
  const kgOf = (it, side) => side === "G" && it.kgG !== undefined ? it.kgG : it.kg;
  // Étapes : set (série), rest, work (circuit), minute (EMOM), amrap, prep.
  function steps(p) {
    const v = p.values, n = p.items.length, out = [];
    if (p.format === "series") {
      p.items.forEach((it, k) => { for (let s = 1; s <= v.sets; s++) { sidesOf(it.id).forEach(side => out.push({ type: "set", k, n: s, side })); out.push({ type: "rest", d: v.rest }); } });
      out.pop();
      return out.filter(s => s.type !== "rest" || s.d);
    }
    // Un tour = un seul écran. Avec un maintien chronométré, on garde le déroulé exercice par exercice.
    if (p.format === "tours" && !p.items.some(it => ex(it.id).hold)) {
      for (let r = 1; r <= v.rounds; r++) out.push({ type: "tour", n: r }, { type: "rest", d: v.roundRest || 150, round: r });
      out.pop();
      return out;
    }
    if (p.format === "tours") {
      for (let r = 1; r <= v.rounds; r++) { p.items.forEach((it, k) => sidesOf(it.id).forEach(side => out.push({ type: "set", k, n: r, side }))); out.push({ type: "rest", d: v.roundRest || 150, round: r }); }
      out.pop();
      return out;
    }
    out.push({ type: "prep", d: 10 });
    if (p.format === "circuit") {
      for (let r = 1; r <= v.rounds; r++) p.items.forEach((it, k) => sidesOf(it.id).forEach(side => out.push({ type: "work", k, n: r, d: v.work, side }, { type: "rest", d: v.pause })));
      out.pop();
      return out.filter(s => s.type !== "rest" || s.d);
    }
    if (p.format === "emom") for (let m = 0; m < v.minutes; m++) out.push({ type: "minute", k: m % n, n: m + 1, d: 60 });
    else out.push({ type: "amrap", d: v.minutes * 60 });
    return out;
  }
  // Durée approximative d'une étape, pour les estimations.
  const cost = (p, s) => s.d || (s.type === "kwpick" ? 150 : s.type === "tour" ? p.items.reduce((t, it) => t + p.values.reps * 3 * sidesOf(it.id).length, 0) : s.k === undefined ? 0 : ex(p.items[s.k].id).hold ? p.values.hold + 5 : p.values.reps * 3);

  // Échauffement et retour au calme : des mouvements debout ou au sol, sans appui à genoux.
  const WARM = ["neckflex", "armcircle", "armswing", "sidebend", "wallpush", "armpunch"], COOL = ["chestopen", "shouldercross", "tristretch", "cobra"];
  // Avec un élastique dans le matériel, l'échauffement l'utilise (mouvements sans point d'ancrage).
  const BANDED = ["armcircle", "bandpull", "bandfront", "bandlateral", "bandoverhead", "bandcurl"];
  const lightBand = () => [...Equipment.get().bands].sort((a, b) => (a.max ?? a.min ?? 999) - (b.max ?? b.min ?? 999))[0];
  const warmIds = () => lightBand() ? BANDED : WARM;
  const extraStep = s => s.type === "warm" || s.type === "cool";
  // Circuits à la kettlebell et complexe de la flemme : halos et around the world avant de commencer.
  function kbCircuit(p) {
    if (p.flemme) return true;
    const n = p.items.filter(i => ex(i.id)?.kb).length;
    return ["circuit", "tours", "amrap", "emom"].includes(p.format) && n > 0 && n * 2 >= p.items.length;
  }
  const kwStep = s => s.type === "kw" || s.type === "kwpick";
  function routine(p) {
    const r = D().routine || (D().routine = { warm: true, cool: true, flemme: false });
    return p.flemme ? { warm: r.flemme, cool: r.flemme } : { warm: r.warm, cool: r.cool };
  }
  // Le repos choisi dans les Réglages remplace celui des séances en séries.
  const tuned = p => D().routine?.rest && p.format === "series" ? { ...p, values: { ...p.values, rest: D().routine.rest } } : p;
  const around = p => { const r = routine(p); return { warm: kbCircuit(p) ? [{ type: "kwpick" }] : r.warm ? warmIds().map(id => ({ type: "warm", id, d: D().routine.warmSec || 35 })) : [], cool: r.cool ? COOL.filter(id => !p.stand || id !== "cobra").map(id => ({ type: "cool", id, d: D().routine.coolSec || 30 })) : [] }; };
  function toggles(flemme, kb) {
    routine({});
    const r = D().routine, b = (k, t) => `<button data-se="routine" data-k="${k}" aria-pressed="${!!r[k]}">${t}</button>`;
    const auto = `<p class="muted">Échauffement kettlebell automatique : halos et around the world, 2 ou 3 tours.</p>`;
    if (flemme) return `${auto}<div class="grid">${b("flemme", r.flemme ? "Retour au calme : oui" : "Retour au calme : non")}</div>`;
    const warm = b("warm", `${lightBand() ? "Échauffement à l'élastique" : "Échauffement"} (${Math.round(6 * (r.warmSec || 35) / 60)} min)`);
    const cool = b("cool", `Retour au calme (${Math.round(4 * (r.coolSec || 30) / 60)} min)`);
    return kb ? `${auto}<div class="grid">${cool}</div>` : `<div class="grid">${warm}${cool}</div>`;
  }

  const step = () => live().steps[live().i];
  const isHold = s => s.type === "set" && ex(live().items[s.k].id).hold;
  const duration = s => isHold(s) ? live().values.hold + 5 : s.d || 0; // 5 s pour se placer
  // Temps total de la séance, échauffement et récupérations compris, pauses exclues.
  const long = t => t >= 3600 ? `${Math.floor(t / 3600)}:${String(Math.floor(t % 3600 / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}` : clock(t);
  const total = () => { const l = live(); return (l.total || 0) + (l.since ? (Date.now() - l.since) / 1000 : 0); };
  const bank = () => { const l = live(); if (l.since) l.total = total(); };
  const totalTag = () => `<b class="total" aria-label="Durée de la séance">⏱ <span id="se-total">${long(total())}</span></b>`;
  const elapsed = () => live().elapsed + (live().since ? (Date.now() - live().since) / 1000 : 0);

  function sound(type) {
    const s = step(), e = s.k === undefined ? null : ex(live().items[s.k].id);
    Timer.beep(type === "rest" ? 520 : 1100, 0.4);
    if (extraStep(s)) return Timer.say(ex(s.id).name);
    if (s.type === "kwpick") return Timer.say("Échauffement kettlebell");
    if (s.type === "kw") return Timer.say(`Échauffement, tour ${s.n}`);
    if (s.type === "tour") { const kg = tourKg(); return Timer.say(`Tour ${s.n}${kg.length === 1 ? `, ${Loads.fr(kg[0])} kilos` : ""}`); }
    if (s.type === "rest") { const next = live().steps[live().i + 1]; if (next?.type === "tour") return Timer.say(`Repos. Ensuite, tour ${next.n}`); Timer.say(`Repos. Ensuite, ${ex(live().items[next.k].id).name}`); }
    else if (s.side) Timer.say(`${e.name}, ${SIDE[s.side]}`);
    else if (s.type === "prep") Timer.say("Préparez-vous");
    else if (s.type === "amrap") Timer.say("C'est parti");
    else Timer.say(e.name);
  }
  function enter(i, carry = 0) {
    const l = live();
    bank(); l.i = i; l.elapsed = carry; lastSecond = -1; swapping = false; menu = false;
    if (l.since) l.since = Date.now();
    if (i >= l.steps.length) return finish(false);
    l.reps = l.items[l.steps[l.i]?.k]?.reps ?? l.values.reps;
    if (step().type === "tour") { l.shown = 0; l.done = {}; }
    Store.save(); sound(step().type);
  }
  function finish(interrupted) {
    const l = live();
    interrupted = interrupted && l.steps.slice(l.i).some(s => s.type !== "cool");
    bank(); l.log = l.log.flat().filter(Boolean);
    l.ended = Date.now(); l.since = null; l.interrupted = interrupted; release();
    if (!interrupted) { Timer.beep(1320, 0.6); Timer.say(hello("Séance terminée, bravo")); } else Timer.hush();
    Store.save();
  }
  function record(extra) {
    const s = step(), it = live().items[s.k];
    live().log[live().i] = { id: it.id, kg: kgOf(it, s.side), band: it.band, side: s.side, ...extra };
  }

  // Complexe complet : toutes les kettlebells du tour ont la même charge.
  const kbItems = () => live().items.filter(i => ex(i.id).kb && Loads.has(ex(i.id)));
  const tourKg = () => [...new Set(kbItems().map(i => i.kg).filter(Boolean))].sort((a, b) => a - b);
  function setTour(kg) { kbItems().forEach(i => { i.kg = kg; delete i.kgG; }); }
  function recordTour() {
    const l = live(), n = step().n;
    l.log[l.i] = l.items.flatMap((it, k) => sidesOf(it.id).map(side => ({ id: it.id, kg: kgOf(it, side), band: it.band, side, reps: l.done?.[k] ?? l.values.reps, round: n })));
  }
  const tourLoad = text => { const kg = tourKg(); return kbItems().length ? `<div class="tour-load"><span>${text}</span><div class="row stepper"><button data-se="tourkg" data-d="-1" aria-label="Kettlebell plus légère">−</button><b>${kg.length ? `${kg.map(Loads.fr).join(" et ")} kg` : "–"}</b><button data-se="tourkg" data-d="1" aria-label="Kettlebell plus lourde">+</button></div></div>` : ""; };

  async function wake() {
    if (!navigator.wakeLock) return;
    try { const l = await navigator.wakeLock.request("screen"); release(); if (live() && live().since) lock = l; else l.release(); } catch (e) {}
  }
  function release() { if (lock) lock.release().catch(() => {}); lock = null; }
  function run() { Timer.audio(); live().since = Date.now(); wake(); }
  function pause() { bank(); live().elapsed = elapsed(); live().since = null; Timer.hush(); release(); Store.save(); }

  function tick() {
    const l = live();
    if (!l || l.ended || !l.since) return;
    let s = step(), d = duration(s), t = elapsed(), changed = false;
    // Après un passage en arrière-plan, les étapes chronométrées écoulées sont rattrapées.
    while (d && t >= d) {
      if (s.type === "work" || s.type === "set") record(s.type === "work" ? { seconds: s.d } : { seconds: l.values.hold });
      t -= d; changed = true;
      enter(l.i + 1, t);
      if (l.ended) break;
      s = step(); d = duration(s);
    }
    if (changed) { if (view === "session") render(); return; }
    const left = Math.ceil(d - t);
    if (d && left !== lastSecond) {
      lastSecond = left;
      if (left <= 3) Timer.beep();
      else if (isHold(s) && left === l.values.hold) { Timer.beep(1100, 0.4); Timer.say("Tenez"); }
    }
    paint();
  }
  function paint() {
    const el = document.getElementById("se-time"), l = live(), all = document.getElementById("se-total");
    if (all && l && !l.ended) { const t = long(total()); if (all.textContent !== t) all.textContent = t; }
    if (!el || !l || l.ended) return;
    const s = step(), d = duration(s), left = d ? Math.ceil(d - elapsed()) : 0;
    if (s.type === "tour") { el.textContent = clock(elapsed()); return; }
    el.textContent = isHold(s) && left > l.values.hold ? `Prêt ${left - l.values.hold}` : clock(left);
  }

  const stepper = (key, value, label) => `<p><b>${label}</b></p><div class="row stepper"><button data-se="adj" data-k="${key}" data-d="-1" aria-label="Diminuer : ${label}">−</button><b>${value}</b><button data-se="adj" data-k="${key}" data-d="1" aria-label="Augmenter : ${label}">+</button></div>`;
  const legsTag = e => e.legs ? "sollicite les jambes" : "";
  const options = (skip, placeholder) => `<option value="">${placeholder}</option>` + Exercises.CATS.map(c => `<optgroup label="${c}">${available().filter(e => e.id !== skip && Exercises.catOf(e) === c).sort((a, b) => a.name.localeCompare(b.name, "fr")).map(e => `<option value="${e.id}">${e.name}${e.legs ? " (jambes)" : ""}${Exercises.usable(e) ? "" : " · hors matériel"}</option>`).join("")}</optgroup>`).join("");

  // Création en trois étapes : exercices, réglages, démarrage.
  let wstep = 1, query = "", cat = "all";
  const CHECK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5L10 17.5L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const PLUS = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V19M5 12H19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;
  const seconds = p => (p.items.length ? steps(p) : []).reduce((t, s) => t + cost(p, s), 0);
  const minutes = p => Math.max(1, Math.round(seconds(p) / 60));

  function chooser(p) {
    const chosen = p.items.map(i => i.id);
    // ordre stable : une ligne cochée ne change pas de place
    const pool = Exercises.groups([...new Set([...available(), ...chosen.map(ex)])].filter(e => cat === "all" || Exercises.catOf(e) === cat));
    const row = g => { const on = g.all.filter(e => chosen.includes(e.id));
      return `<div class="pickw" data-name="${esc(g.hay)}" ${Exercises.hits(g.hay, query) ? "" : "hidden"}><div class="pick"><div><b>${g.name}</b><span class="muted">${g.pick.muscles}${g.all.some(Exercises.usable) ? "" : " · hors matériel"}</span></div>
        <button class="tick" data-se="${on.length ? "unpick" : "pick"}" data-id="${g.pick.id}" data-key="${g.key}" aria-pressed="${!!on.length}" aria-label="${on.length ? "Retirer" : "Ajouter"} ${esc(g.name)}">${on.length ? CHECK : PLUS}</button></div>
        ${on.length && g.all.length > 1 ? `<div class="chips">${g.all.map(e => { const m = e.family.list.find(x => x.id === e.id); return `<button data-se="pick" data-id="${e.id}" aria-pressed="${chosen.includes(e.id)}">${m.gear}${m.mode ? ` · ${m.mode.toLowerCase()}` : ""}</button>`; }).join("")}</div><p class="muted small">Une ou plusieurs versions.</p>` : ""}</div>`; };
    return `<details><summary>Comment ça marche ? (30 secondes)</summary><p>1. Cochez vos exercices et choisissez le matériel, ou partez d'une séance prête.</p><p>2. Réglez le format, les séries et les charges.</p><p>3. Démarrez, ou gardez la séance dans « Mes séances ».</p></details>
      <details><summary>Partir d'une séance prête</summary><div class="grid">${Object.entries(TEMPLATES).map(([k, t]) => `<button data-se="template" data-v="${k}" aria-pressed="${p.template === k}">${t[0]}</button>`).join("")}</div></details>
      <label for="se-search">Rechercher un exercice</label><input type="text" id="se-search" value="${esc(query)}" placeholder="Développé, curl…" autocomplete="off">
      ${gear()}
      <div class="chips">${["all", ...Exercises.CATS].map(c => `<button data-se="cat" data-v="${c}" aria-pressed="${cat === c}">${c === "all" ? "Tout" : c}</button>`).join("")}</div>
      ${pool.map(row).join("")}
      <div class="stick"><button class="main" data-se="wstep" data-v="2" ${chosen.length ? "" : "disabled"}>Suivant · ${chosen.length} exercice${chosen.length > 1 ? "s" : ""}</button></div>`;
  }
  // L'ordre d'abord : c'est la première chose que l'on ajuste.
  const settings = p => `<h2>Ordre des exercices</h2><p class="muted">Déplacez avec ↑ et ↓.</p>
    ${p.items.map((i, k) => `<div class="card"><b>${k + 1}. ${ex(i.id).name}</b><span class="muted">${legsTag(ex(i.id))}</span>
      <div class="row">${loadSelect(ex(i.id), i, `data-sev="load" data-k="${k}"`) || "<span></span>"}<button data-se="up" data-k="${k}" aria-label="Monter ${ex(i.id).name}" ${k ? "" : "disabled"}>↑</button><button data-se="down" data-k="${k}" aria-label="Descendre ${ex(i.id).name}" ${k < p.items.length - 1 ? "" : "disabled"}>↓</button><button data-se="remove" data-k="${k}" aria-label="Retirer ${ex(i.id).name}">✕</button></div></div>`).join("")}
    <p><b>Format</b></p><div class="grid">${Object.entries(FORMATS).map(([k, t]) => `<button data-se="format" data-v="${k}" aria-pressed="${p.format === k}">${t}</button>`).join("")}</div>
    <p class="muted">${ABOUT[p.format]}</p>
    ${USED[p.format].map(k => stepper(k, p.values[k], PARAMS[k][0])).join("")}
    <div class="stick"><button class="main" data-se="wstep" data-v="3" ${p.items.length ? "" : "disabled"}>Suivant</button></div>`;
  const launch = p => `<div class="card"><b>${FORMATS[p.format]} · environ ${minutes(p)} min</b><span class="muted">${p.items.map(i => ex(i.id).name).join(" · ")}<br>Durée hors échauffement.</span></div>
    <div class="warn">L'application ne filtre rien selon votre santé : relisez la liste avant de démarrer.</div>
    ${toggles(false, kbCircuit(p))}<button data-se="preview" ${p.items.length ? "" : "disabled"}>Aperçu de la séance</button><button class="main big" data-se="start" ${p.items.length ? "" : "disabled"}>Démarrer</button>
    ${Mine.saver(p)}`;

  function prepare() {
    const p = plan();
    if (!p.items.length) wstep = 1;
    const tabs = ["Exercices", "Réglages", "Démarrer"].map((t, i) => `<button data-se="wstep" data-v="${i + 1}" class="${i < wstep ? "on" : ""}" ${i && !p.items.length ? "disabled" : ""} ${wstep === i + 1 ? 'aria-current="step"' : ""}>${i + 1} ${t}</button>`).join("");
    return `${back()}<h1>${p.editing ? "Ma séance" : "Nouvelle séance"}</h1><div class="wsteps">${tabs}</div>${[chooser, settings, launch][wstep - 1](p)}`;
  }
  document.addEventListener("input", e => {
    if (e.target.id !== "se-search") return;
    query = e.target.value;
    document.querySelectorAll(".pickw").forEach(el => el.hidden = !Exercises.hits(el.dataset.name, query));
  });

  const bandColors = () => Equipment.get().bands.map(b => String(b.color || "Sans couleur"));
  const bandSelect = (attr, value) => !bandColors().length ? "" : `<select ${attr} aria-label="Élastique">${bandColors().map(c => `<option value="${esc(c)}" ${c === value ? "selected" : ""}>Élastique ${esc(c)}</option>`).join("")}</select>`;
  const loadSelect = (e, it, attr) => Loads.has(e) ? Loads.select(attr, e, it.kg) : e.band ? bandSelect(attr, it.band) : "";

  const ICON = { pause: "M7 4h3.5v16H7zM13.5 4H17v16h-3.5z", play: "M7 4l13 8-13 8z", skip: "M5 5l10 7-10 7zM16 5h3v14h-3z", stop: "M5 5h14v14H5z" };
  const control = (act, icon, label, extra = "") => `<button class="ctl ${icon}" data-se="${act}" aria-label="${label}" ${extra}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[icon]}" fill="currentColor"/></svg></button>`;
  const controls = (skip, paused, extra) => `<div class="se-bar">${control("toggle", paused ? "play" : "pause", paused ? "Reprendre" : "Pause")}${control(skip, "skip", "Passer", extra)}${control("stop", "stop", "Arrêter la séance")}</div>`;
  const animation = (e, side) => `<div class="se-anim">${Exercises.viewButtons("se", e)}${Exercises.stage(e, "se", side)}
      <div id="se-label" class="muted"></div></div>`;
  function gentle(l, s) {
    const e = ex(s.id), paused = !l.since, warm = s.type === "warm";
    return `<div class="se">
    <div class="se-top"><button class="link" data-se="leave">‹ Accueil</button><span class="muted">Étape ${l.i + 1}/${l.steps.length}</span>${totalTag()}</div>
    <div class="bar"><i style="width:${100 * l.i / l.steps.length}%"></i></div>
    <div class="center"><div class="phase rest">${paused ? "En pause" : warm ? "Échauffement" : "Retour au calme"}</div><h1>${e.name}</h1><div id="se-time" class="rest"></div></div>
    ${animation(e)}<p class="muted center">${e.band && lightBand() ? `Élastique léger : ${esc(lightBand().color || "sans couleur")}. ` : ""}${e.how[0]}</p>
    <p class="se-pain">Allez doucement. Douleur inhabituelle : arrêtez.</p>
    <button class="main big" data-se="skipall">${warm ? "Passer l'échauffement" : "Terminer sans retour au calme"}</button>
    ${controls("next", paused, "")}</div>`;
  }

  function kettle(l, s) {
    const paused = !l.since, top = `<div class="se-top"><button class="link" data-se="leave">‹ Accueil</button><span class="muted">${s.type === "kwpick" ? "Avant la séance" : `Tour ${s.n} sur ${s.of}`}</span>${totalTag()}</div>`;
    if (s.type === "kwpick") return `<div class="se">${top}
      <div class="center"><div class="phase rest">Échauffement kettlebell</div><h1>Combien de tours ?</h1></div>
      <div class="card"><p>Un tour : <b class="inline">10 halos</b> (5 dans chaque sens), puis <b class="inline">10 around the world</b> (5 dans chaque sens).</p><p class="muted">Charge légère. Récupération libre : vous lancez chaque tour vous-même.</p></div>
      <div class="grid"><button class="main big" data-se="kwpick" data-v="2">2 tours</button><button class="main big" data-se="kwpick" data-v="3">3 tours</button></div>
      <div class="grid"><button data-se="kwskip">Passer l'échauffement</button><button class="stop" data-se="stop">Arrêter</button></div></div>`;
    const id = l.warmShow || "kbhalo", e = ex(id), last = s.n === s.of;
    return `<div class="se">${top}
      <div class="bar"><i style="width:${100 * s.n / s.of}%"></i></div>
      <div class="grid"><button data-se="kwshow" data-v="kbhalo" aria-pressed="${id === "kbhalo"}">1. 10 halos</button><button data-se="kwshow" data-v="kbaround" aria-pressed="${id === "kbaround"}">2. 10 around the world</button></div>
      ${animation(e)}<p class="muted center">5 dans chaque sens. ${e.how[0]} ${e.how[1]}</p>
      <p class="se-pain">Allez doucement. Douleur inhabituelle : arrêtez.</p>
      <button class="main big" data-se="kwnext">${last ? "Commencer la séance" : "Tour suivant"}</button>
      <div class="grid"><button data-se="kwskip">Passer l'échauffement</button><button class="stop" data-se="stop">Arrêter</button></div></div>`;
  }

  // Écran compact : tout tient sans défiler, les actions restent en bas.
  function running() {
    const l = live(), s = step(), paused = !l.since;
    if (extraStep(s)) return gentle(l, s);
    if (kwStep(s)) return kettle(l, s);
    const resting = s.type === "rest" || s.type === "prep";
    const tour = s.type === "tour", toTour = resting && l.steps[l.i + 1]?.type === "tour";
    const k = s.type === "amrap" || tour ? l.shown % l.items.length : resting ? l.steps[l.i + 1]?.k ?? 0 : s.k;
    const it = l.items[l.steps[l.i + 1]?.type === "amrap" && resting ? 0 : k], e = ex(it.id);
    const hold = isHold(s), reps = s.type === "set" && !hold, tours = l.format === "tours";
    const side = resting ? l.steps[l.i + 1]?.side : s.side;
    const title = s.type === "prep" ? "Préparez-vous" : s.type === "rest" ? (s.round ? `Fin du tour ${s.round} · récupération` : "Repos") : s.type === "amrap" ? "Le plus de tours possible" : s.type === "minute" ? `Minute ${s.n}/${l.values.minutes}` : s.type === "work" ? `Effort · tour ${s.n}/${l.values.rounds}` : tours || tour ? `Tour ${s.n}/${l.values.rounds}` : `Série ${s.n}/${l.values.sets}`;
    const sel = loadSelect(e, { ...it, kg: kgOf(it, side) }, `data-sev="liveload" data-k="${l.items.indexOf(it)}" data-side="${side || ""}"`);
    const target = e.hold ? `${l.values.hold} s` : `${l.items[currentK()]?.reps ?? l.values.reps} ${unit(e)}`;
    let extra = sel, main = "";
    if (reps) {
      extra = `<div class="row stepper"><button data-se="adj" data-k="done" data-d="-1" aria-label="Une répétition de moins">−</button><b>${l.reps}<small> ${perSide(e) ? "rép./côté" : "rép."}</small></b><button data-se="adj" data-k="done" data-d="1" aria-label="Une répétition de plus">+</button></div>${sel}`;
      main = `<button class="main big" data-se="valid">${tours ? "Fait, exercice suivant" : "Série faite"}</button>`;
      if (e.id === "kbhalo" || e.id === "kbaround") extra = `<p class="center">5 dans chaque sens</p>` + extra;
    } else if (tour) {
      // Mains occupées : tout le tour sur un écran, un seul appui à la fin.
      extra = `${tourLoad("Charge du tour")}<div class="se-list two">${l.items.map((i, n) => `<button data-se="show" data-k="${n}" aria-pressed="${n === k}">${n + 1}. ${ex(i.id).name} · ${l.done?.[n] ?? l.values.reps}${perSide(ex(i.id)) || ex(i.id).uni ? "/côté" : ["kbhalo", "kbaround"].includes(i.id) ? (l.values.reps === 10 && (l.done?.[n] ?? 10) === 10 ? " (5 + 5)" : " (2 sens)") : ""}${ex(i.id).kb || !i.kg ? "" : ` · ${Loads.fr(i.kg)} kg`}</button>`).join("")}</div>
        <div class="row stepper tour-reps"><button data-se="adj" data-k="done" data-d="-1" aria-label="Une répétition de moins">−</button><b>${l.done?.[k] ?? l.values.reps}<small> rép. · ${e.name}</small></b><button data-se="adj" data-k="done" data-d="1" aria-label="Une répétition de plus">+</button></div>
        ${!e.kb || tourKg().length > 1 ? sel : ""}`;
      main = `<button class="main big" data-se="tourdone">Tour terminé</button>`;
    } else if (s.type === "minute") {
      extra = `<p class="center">${target}</p>${sel}`;
      main = `<button class="main big" data-se="minute" ${l.log[l.i] ? "disabled" : ""}>${l.log[l.i] ? "Minute validée" : "Fait"}</button>`;
    } else if (s.type === "amrap") {
      extra = `<div class="se-list">${l.items.map((i, n) => `<button data-se="show" data-k="${n}" aria-pressed="${n === k}">${ex(i.id).name} · ${ex(i.id).hold ? `${l.values.hold} s` : `${l.values.reps}${perSide(ex(i.id)) ? "/côté" : ""}`}${i.kg ? ` · ${Loads.fr(i.kg)} kg` : ""}</button>`).join("")}</div>`;
      main = `<button class="main big" data-se="round">Tour terminé (${l.rounds})</button>`;
    } else if (s.type === "rest") main = `<div class="grid"><button class="big" data-se="more">+ 15 s</button><button class="big" data-se="more30">+ 30 s</button></div><button class="main big" data-se="rest">Passer le repos</button>`;
    else if (s.type === "prep") main = `<button class="main big" data-se="next">Commencer maintenant</button>`;

    if (toTour) {
      const kg = [...new Set((l.log[l.i - 1] || []).filter(x => ex(x.id).kb && x.kg).map(x => x.kg))];
      extra = `${kg.length ? `<p class="center muted">Tour ${s.round} noté à ${kg.map(Loads.fr).join(" et ")} kg</p>` : ""}${tourLoad("Charge du prochain tour")}`;
    }
    let middle = animation(e, side) + extra;
    if (swapping) middle = `<div class="se-panel"><p><b>Passer « ${e.name} »</b></p>${gear()}<select data-sev="swap" aria-label="Remplacer par">${options(e.id, "Remplacer par…")}</select><button data-se="skip">Passer sans remplacer</button><button data-se="cancel">Annuler</button></div>`;
    else if (menu) middle = `<div class="se-panel">
      <div class="grid"><button data-se="prev" ${l.i ? "" : "disabled"}>Précédent</button><button data-se="next">Suivant</button>
      <button data-se="beeps" aria-pressed="${!!D().timer?.beeps}">Bips</button><button data-se="voice" aria-pressed="${!!D().timer?.voice}">Voix</button></div>
      <p><b>Consignes</b></p><ul>${e.how.map(h => `<li>${h}</li>`).join("")}</ul><p><b>Respiration :</b> ${e.breath}</p><p><b>Posture :</b> ${e.posture}</p><p><b>Erreurs :</b> ${e.errors.join(", ")}.</p></div>`;
    return `<div class="se">
    <div class="se-top"><button class="link" data-se="leave">‹ Accueil</button><span class="muted">${tour || toTour ? `${l.items.length} exercices` : `Exercice ${k + 1} sur ${l.items.length}`}</span>${totalTag()}<button class="link" data-se="menu" aria-pressed="${menu}">${menu ? "Fermer" : "Plus"}</button></div>
    <div class="bar"><i style="width:${100 * l.i / l.steps.length}%"></i></div>
    <div class="center"><div class="phase ${s.type === "rest" ? "rest" : "work"}">${paused ? "En pause" : title}</div><h1>${toTour ? `Ensuite : tour ${l.steps[l.i + 1].n}` : `${resting ? "Ensuite : " : ""}${e.name}`}${side ? ` <small>${SIDE[side]}</small>` : ""}</h1>${duration(s) || tour ? `<div id="se-time" class="${s.type === "rest" ? "rest" : ""}"></div>` : ""}</div>
    ${middle}
    <p class="se-pain">Douleur inhabituelle ou croissante : arrêtez.</p>
    ${main}
    ${controls(s.type === "rest" ? "rest" : "swap", paused, s.type === "prep" ? "disabled" : "")}</div>`;
  }

  // Regroupe les séries enregistrées par exercice.
  // Bilan lisible : par exercice, une ligne par charge, gauche et droite réunies si elles sont identiques.
  function setLines(list) {
    const by = new Map();
    list.forEach(x => { const k = `${Number(x.kg) || 0}|${x.band || ""}`; if (!by.has(k)) by.set(k, []); by.get(k).push(x); });
    return [...by.values()].map(v => {
      const x = v[0], n = v.map(y => Number(y.seconds !== undefined ? y.seconds : y.reps)), u = x.seconds !== undefined ? "s" : "rép.";
      return [`${n.every(y => y === n[0]) ? `${n.length} × ${n[0]}` : n.join(" / ")} ${u}`, x.kg ? `${Loads.fr(Number(x.kg))} kg` : x.band ? `Élastique ${esc(x.band)}` : ""];
    });
  }
  const setCount = v => Math.max(v.filter(x => x.side !== "G").length, v.filter(x => x.side === "G").length);
  const grouped = entries => { const by = new Map(); entries.filter(x => x && ex(x.id)).forEach(x => { if (!by.has(x.id)) by.set(x.id, []); by.get(x.id).push(x); }); return by; };
  // badge(id, séries) : progrès à afficher à droite du nom, pour une séance qui vient de se terminer.
  // Séries identiques regroupées, une ligne par charge : « 4 × 12 rép. — 18 kg ».
  function rows(v) {
    const right = setLines(v.filter(x => x.side === "D")), left = setLines(v.filter(x => x.side === "G")), both = setLines(v.filter(x => !x.side));
    return [...both.map(x => [...x, ""]), ...(String(right) === String(left) ? right.map(x => [...x, " par jambe"]) : [...right.map(x => [...x, " · droite"]), ...left.map(x => [...x, " · gauche"])])];
  }
  const lines = v => rows(v).map(([a, b, who]) => `<p><span>${a}${who}</span><strong>${b}</strong></p>`).join("");
  const inline = v => rows(v).map(([a, b, who]) => `${a}${who}${b ? ` à ${b}` : ""}`.replace("à Élastique", "· élastique").replaceAll(" ", "\u00a0")).join(", ");
  // Pendant la séance : une ligne par exercice, le dernier en premier et déplié.
  function progress(entries) {
    return `<div class="recap live">${[...grouped(entries.filter(Boolean).slice().reverse())].map(([id, v], i) => { const n = setCount(v);
      return `<details ${i ? "" : "open"}><summary><b>${ex(id).name}${v.some(x => x.ss) ? `<i class="ss">superset</i>` : ""}</b><em>${n} série${n > 1 ? "s" : ""}</em></summary>${lines(v.slice().reverse())}</details>`; }).join("")}</div>`;
  }
  function summary(entries, badge) {
    return `<div class="recap">${[...grouped(entries)].map(([id, v]) => {
      return `<section><header><b>${ex(id).name}${v.some(x => x.ss) ? `<i class="ss">superset</i>` : ""}</b>${badge ? badge(id, v) : ""}</header>${lines(v)}</section>`; }).join("") || `<p class="muted">Aucune série validée.</p>`}</div>`;
  }
  // Les chiffres clés, en tête du bilan. Une série droite + gauche compte pour une.
  function stats(entries, time) {
    const by = grouped(entries), sets = [...by.values()].reduce((t, v) => t + setCount(v), 0), kg = entries.filter(Boolean).reduce((t, x) => t + (Number(x.reps) || 0) * (Number(x.kg) || 0), 0);
    return `<div class="stats">${[...(time ? [[time, "durée"]] : []), [by.size, `exercice${by.size > 1 ? "s" : ""}`], [sets, `série${sets > 1 ? "s" : ""}`], ...(kg ? [[Math.round(kg).toLocaleString("fr-FR"), "kg soulevés"]] : [])].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div>`;
  }
  const choice = (key, list, value) => `<div class="grid">${list.map((t, i) => `<button data-se="note" data-k="${key}" data-v="${i}" aria-pressed="${value === i}">${t}</button>`).join("")}</div>`;
  // Séance commencée avant la version 43 : durée entre le début et la fin.
  const spent = l => l.total === undefined ? (l.ended - l.started) / 1000 : l.total;
  function ending() {
    const l = live(), amrap = l.format === "amrap";
    return `<h1>${l.interrupted ? "Séance arrêtée" : "Séance terminée"}</h1><div class="card">${amrap ? `<p><b>Durée totale</b> <span class="muted">${long(spent(l))}</span></p><p>${l.rounds} tours complets</p>` : stats(l.log, long(spent(l)))}</div>${amrap ? "" : `<div class="card">${summary(l.log, Free.badge)}</div>`}
    ${amrap ? stepper("rounds", l.rounds, "Tours complets") + stepper("extra", l.extra, "Répétitions en plus") : ""}
    ${Gym.list().length ? Gym.bar() : ""}
    ${amrap || !l.log.length ? "" : `<button data-ed="open" data-n="live">Corriger une charge ou des répétitions</button>`}
    <p><b>Effort ressenti</b></p>${choice("effort", EFFORT, l.effort)}
    <p><b>Douleur</b></p>${choice("pain", PAIN, l.pain)}
    ${l.pain >= 2 ? `<div class="warn">Si la douleur est inhabituelle, augmente ou persiste, ne reprenez pas avant un avis médical.</div>` : ""}
    <button class="main" data-se="save">Enregistrer la séance</button><button data-se="discard">Ne pas enregistrer</button>`;
  }

  const brief = log => { const by = grouped(log), n = [...by.values()].reduce((t, v) => t + setCount(v), 0); return `${by.size} exercice${by.size > 1 ? "s" : ""} · ${n} série${n > 1 ? "s" : ""}`; };
  function history() {
    const list = D().sessions || [];
    return `${back()}<h1>Historique</h1>${saved ? `<p class="ok">Séance enregistrée.</p>${Coach.after()}${Settings.button()}` : ""}${list.length ? "" : `<p class="muted">Aucune séance enregistrée.</p>`}
    ${list.map((s, n) => `<div class="card"><b>${fmt(s.date)} · ${s.flemme ? "Complexe de la flemme" : esc(s.title || FORMATS[s.format] || "")}${s.program ? ` · programme ${esc(s.program.key)}` : ""}</b><span class="muted">${Number(s.minutes)} min${Gym.tag(s)}${s.interrupted ? " · arrêtée avant la fin" : ""}${s.format === "amrap" ? ` · ${Number(s.rounds)} tours + ${Number(s.extra)} rép.` : ""}<br>Effort : ${EFFORT[s.effort] || "non noté"} · Douleur : ${PAIN[s.pain] || "non notée"}</span>${(s.log || []).length ? `<details><summary>${brief(s.log)}</summary>${summary(s.log)}</details>` : ""}<button data-ed="open" data-n="${n}">Corriger</button></div>`).reverse().join("")}`;
  }

  function start(custom) {
    const p = tuned(custom || plan());
    D().live = { title: p.title || "", flemme: !!p.flemme, program: p.program || null, path: p.path || null, format: p.format, values: { ...p.values }, items: p.items.map(i => ({ ...i })), steps: [...around(p).warm, ...steps(p), ...around(p).cool], i: 0, elapsed: 0, since: null, started: Date.now(), ended: null, log: [], total: 0, rounds: 0, extra: 0, shown: 0, effort: null, pain: null };
    Timer.cfg(); Exercises.setView("q"); run(); enter(0);
  }
  function estimate(source) {
    const p = tuned(source);
    const extra = around(p), seconds = [...extra.warm, ...steps(p), ...extra.cool].reduce((t, s) => t + cost(p, s), 0);
    return Math.max(1, Math.round(seconds / 60));
  }
  function proposal() {
    // Un brouillon ouvert depuis « Mes séances » ne remplace pas la séance du jour.
    if (D().planDaily) { D().plan = D().planDaily; delete D().planDaily; Store.save(); }
    const p = plan(), list = p.items.length ? steps(p) : [];
    const seconds = list.reduce((t, s) => t + cost(p, s), 0);
    return { format: FORMATS[p.format], template: p.template, templates: Object.entries(TEMPLATES).map(([k, t]) => [k, t[0]]), names: p.items.map(i => ex(i.id).name), minutes: Math.max(1, Math.round(seconds / 60)) };
  }
  function useTemplate(name) { const p = plan(); if (p.template !== name) { p.template = name; p.items = template(name); } }
  function drop(k) {
    const l = live(), rest = l.steps.slice(l.i).filter(s => s.k !== k);
    // Retire les repos en trop après suppression des séries de l'exercice.
    const clean = rest.filter((s, n) => s.type !== "rest" || (rest[n + 1] && rest[n + 1].type !== "rest" && (n > 0 || (l.i > 0 && l.steps[l.i - 1].type !== "rest"))));
    l.steps = [...l.steps.slice(0, l.i), ...clean];
  }
  function save() {
    const l = live();
    const entry = { title: l.title, program: l.program, ...(l.path ? { path: l.path } : {}), flemme: l.flemme, gym: Gym.current(), date: new Date(l.started).toISOString(), format: l.format, minutes: Math.max(1, Math.round(spent(l) / 60)), interrupted: l.interrupted, log: l.log.flat().filter(Boolean), rounds: l.rounds, extra: l.extra, items: l.items, effort: l.effort, pain: l.pain };
    (D().sessions = D().sessions || []).push(entry);
    Program.saved(entry); Path.saved(entry);
    D().live = null; Store.save(); saved = true; go("history");
  }

  function click(d) {
    const a = d.se, l = live(), y = scrollY;
    let top = false;
    if (a === "preview") return Session.preview();
    if (a === "wstep") { wstep = Number(d.v); render(); return scrollTo(0, 0); }
    if (a === "cat") { cat = d.v; return render(); }
    if (a === "pick") { const list = plan().items, at = list.findIndex(i => i.id === d.id); if (at < 0) list.push(item(d.id)); else list.splice(at, 1); }
    else if (a === "unpick") plan().items = plan().items.filter(i => Exercises.famKey(ex(i.id)) !== d.key);
    else if (a === "format") plan().format = d.v;
    else if (a === "template") { const p = plan(); delete p.editing; p.template = d.v; p.items = template(d.v); }
    else if (a === "remove") plan().items.splice(Number(d.k), 1);
    else if (a === "up") { const list = plan().items, k = Number(d.k); [list[k - 1], list[k]] = [list[k], list[k - 1]]; }
    else if (a === "down") { const list = plan().items, k = Number(d.k); if (k < list.length - 1) [list[k], list[k + 1]] = [list[k + 1], list[k]]; }
    else if (a === "start") { start(); top = true; }
    else if (a === "adj") {
      const n = Number(d.d);
      if (d.k === "done" && step().type === "tour") { const k = l.shown % l.items.length; l.done = { ...l.done, [k]: Math.min(100, Math.max(0, (l.done?.[k] ?? l.values.reps) + n)) }; }
      else if (d.k === "done") l.reps = Math.min(100, Math.max(0, l.reps + n));
      else if (d.k === "rounds" || d.k === "extra") l[d.k] = Math.max(0, l[d.k] + n);
      else { const p = plan(), [, min, max, inc] = PARAMS[d.k]; p.values[d.k] = Math.min(max, Math.max(min, p.values[d.k] + inc * n)); }
    }
    else if (a === "gear") D().allGear = d.v === "1";
    else if (a === "routine") { const r = D().routine; r[d.k] = !r[d.k]; }
    else if (!l) return;
    else if (a === "skipall") { const i = l.steps.findIndex((s, n) => n > l.i && s.type !== step().type); if (step().type === "cool" || i < 0) finish(false); else enter(i); top = true; }
    else if (a === "leave") { if (l.since) pause(); return go("home"); }
    else if (a === "kwpick") { const n = Number(d.v); l.steps.splice(l.i + 1, 0, ...Array.from({ length: n }, (_, r) => ({ type: "kw", n: r + 1, of: n }))); if (!l.since) run(); enter(l.i + 1); top = true; }
    else if (a === "kwshow") l.warmShow = d.v;
    else if (a === "kwnext") { l.warmShow = "kbhalo"; if (!l.since) run(); enter(l.i + 1); top = true; }
    else if (a === "kwskip") { const i = l.steps.findIndex((s, n) => n > l.i && !kwStep(s)); if (!l.since) run(); enter(i < 0 ? l.steps.length : i); top = true; }
    else if (a === "valid") { record({ reps: l.reps }); if (!l.since) run(); enter(l.i + 1); top = true; }
    else if (a === "tourdone") { recordTour(); if (!l.since) run(); enter(l.i + 1); top = true; }
    else if (a === "tourkg") {
      const kg = tourKg(), all = Loads.list(ex(kbItems()[0].id), D().allGear), n = Number(d.d);
      setTour(!kg.length ? all[0] : kg.length > 1 ? (n > 0 ? kg.at(-1) : kg[0]) : (n > 0 ? all.find(w => w > kg[0]) : all.filter(w => w < kg[0]).at(-1)) ?? kg[0]);
    }
    else if (a === "minute") { record(ex(l.items[step().k].id).hold ? { seconds: l.values.hold } : { reps: l.values.reps }); }
    else if (a === "round") { l.rounds++; Timer.beep(); }
    else if (a === "show") { l.shown = Number(d.k); }
    else if (a === "more") step().d += 15;
    else if (a === "more30") step().d += 30;
    else if (a === "view") Exercises.setView(d.v);
    else if (a === "swap") { swapping = true; menu = false; }
    else if (a === "menu") { menu = !menu; swapping = false; }
    else if (a === "cancel") swapping = false;
    else if (a === "skip") { skip(); top = true; }
    else if (a === "toggle") l.since ? pause() : run();
    else if (a === "prev") { enter(l.i - 1); top = true; }
    else if (a === "next") { enter(l.i + 1); top = true; }
    else if (a === "rest") { if (!l.since) run(); enter(l.i + 1); top = true; }
    else if (a === "beeps" || a === "voice") { const c = Timer.cfg(); c[a] = !c[a]; if (a === "voice" && !c.voice) Timer.hush(); }
    else if (a === "stop") { if (!confirm("Arrêter la séance ? Les séries validées sont gardées.")) return; finish(true); top = true; }
    else if (a === "note") l[d.k] = Number(d.v);
    else if (a === "save") return save();
    else if (a === "discard") { if (!confirm("Supprimer cette séance ?")) return; D().live = null; top = true; }
    Store.save(); render(); scrollTo(0, top ? 0 : y);
  }
  function currentK() {
    const l = live(), s = step();
    return s.type === "amrap" || s.type === "tour" || l.steps[l.i + 1]?.type === "tour" ? l.shown % l.items.length : s.k ?? l.steps[l.i + 1]?.k ?? 0;
  }
  function skip() {
    const l = live(), s = step(), k = currentK();
    swapping = false;
    if (s.type === "amrap" || s.type === "tour") {
      l.items.splice(k, 1); l.shown = 0; l.done = {};
      if (!l.items.length) finish(true);
    } else {
      drop(k);
      if (l.i >= l.steps.length) finish(false); else enter(l.i);
    }
  }
  function change(t) {
    const what = t.dataset.sev, k = Number(t.dataset.k);
    const set = i => { if (Loads.has(ex(i.id))) { const v = t.value ? Number(t.value) : null; if (t.dataset.side === "G") i.kgG = v; else { if (t.dataset.side === "D" && i.kgG === undefined) i.kgG = i.kg; i.kg = v; } } else i.band = t.value; };
    if (what === "load") set(plan().items[k]);
    else if (what === "add" && t.value) plan().items.push(item(t.value));
    else if (what === "liveload") { set(live().items[k]); if (live().format === "tours" && step().type !== "tour" && ex(live().items[k].id).kb) setTour(live().items[k].kg); }
    else if (what === "swap" && t.value) {
      const l = live(), j = currentK(), fresh = item(t.value), kg = tourKg();
      if (step().type === "tour") { l.done = {}; if (ex(fresh.id).kb && kg.length === 1) fresh.kg = kg[0]; }
      // Les séries déjà faites gardent leur exercice : le journal mémorise son nom.
      l.items[j] = fresh; swapping = false; if (step().type !== "tour") { bank(); l.elapsed = 0; } if (l.since && step().type !== "tour") l.since = Date.now(); Timer.say(ex(t.value).name);
    }
    Store.save(); const y = scrollY; render(); scrollTo(0, y);
  }

  function draw() {
    const el = document.querySelector("#se-svg,#se-3d");
    if (el) Exercises.show(ex(el.dataset.ex), "se", phase);
  }
  function loop(time) {
    requestAnimationFrame(loop); // d'abord : une erreur de dessin n'arrête pas la suite
    const dt = previous ? Math.min(100, time - previous) : 0;
    previous = time;
    const svg = document.querySelector("#se-svg,#se-3d");
    if (svg && live() && live().since) {
      phase = (phase + dt / Exercises.cycle(ex(svg.dataset.ex))) % 1;
      draw();
    }
  }
  requestAnimationFrame(loop);
  document.addEventListener("cam", draw);
  setInterval(tick, 100);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && live() && live().since) { Timer.audio(); wake(); tick(); } });
  // Après fermeture de l'application, la séance reprend en pause.
  if (Store.data.live) Store.data.live.since = null;

  const html = () => !live() ? prepare() : live().ended ? ending() : running();
  return { kbCircuit, lines, inline, progress, summary, stats, brief, limits: PARAMS, used: USED, toStep: n => { wstep = n; query = ""; cat = "all"; }, current: plan, load: s => {
    wstep = 1; query = ""; cat = "all";
    const p = plan();
    if (!D().planDaily) D().planDaily = p;
    D().plan = s ? { format: s.format, template: "", editing: s.id, values: { ...s.values }, items: s.items.map(i => ({ ...i })) } : { format: p.format, template: "", values: { ...p.values }, items: [] };
    Store.save(); }, toggles, perSide, preview: () => { const p = plan(); Preview.open({ format: p.format, values: { ...p.values }, items: p.items.map(i => ({ ...i })) }, "Ma séance"); }, estimate, html, history, click, change, draw, paint, reset: () => { saved = false; swapping = false; menu = false; }, inProgress: () => !!live() && !live().ended, active: () => !!live(), proposal, useTemplate, begin: () => start(), beginCustom: start };
})();
