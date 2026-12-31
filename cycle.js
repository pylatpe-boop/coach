// Cycle musculaire : un nombre de séries à faire par muscle sur N jours, avec un temps de récupération.
// Tout est calculé depuis les vraies séances : corriger une séance corrige le cycle.
const Cycle = (() => {
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const M = [["biceps", "Biceps", /^biceps/], ["triceps", "Triceps", /^triceps/], ["pec", "Pectoraux", /pectoraux|poitrine/], ["epaules", "Épaules", /épaules/], ["dos", "Dos", /^dos$|haut du dos|dorsal|trapèzes/],
    ["quadri", "Quadriceps", /^cuisses|avant des cuisses|avant de la cuisse/], ["ischio", "Ischio-jambiers", /arrière des (cuisses|jambes)/], ["mollets", "Mollets", /mollets/],
    ["fessiers", "Fessiers", /fessiers|hanche/], ["adducteurs", "Adducteurs", /adducteurs/], ["abducteurs", "Abducteurs", /abducteurs/], ["abdos", "Abdominaux", /abdominaux|obliques|gainage/], ["avantbras", "Avant-bras", /avant-bras|poigne/],
    ["lombaires", "Lombaires", /bas du dos/]];
  // Muscles principaux, vérifiés exercice par exercice. Les fiches absentes de cette table n'en ont qu'un : le premier cité.
  // Les muscles de soutien (triceps au développé couché, biceps au rowing…) n'y figurent pas.
  const BASE = {}, put = (muscles, ids) => ids.split(" ").forEach(id => { BASE[id] = muscles ? muscles.split(" ") : []; });
  put("quadri fessiers", "squat goblet dbsquat backsquat bandsquat smithsquat lmsquat pausesquat pausebacksquat pulsesquat pistolbox jumpsquat hacksquat sitstand barbox lunge dblunge barlunge kblunge revlunge walklunge dbwalklunge jumplunge splitsquat barsplit stepup dbstepup bulgare kbbulgare dbsplit dbsplit1 smithbulg legpress legpressone skater trapdl");
  put("quadri", "wallsit legext legext1 frontsquat kbfrontsquat dbfrontsquat narrowsquat");
  put("quadri fessiers adducteurs", "sumosquat dbsumo");
  put("quadri adducteurs", "sidelunge dbsidelunge");
  put("fessiers quadri", "curtsy");
  put("quadri epaules", "thruster dbthruster wbshot");
  put("ischio fessiers", "dbrdl barrdl kbrdl cablerdl kbonerdl dbonerdl swing");
  put("ischio fessiers dos", "deadlift bardl");
  put("fessiers adducteurs", "kbsumodl barsumo");
  put("fessiers epaules", "kbsnatch");
  put("triceps pec", "dips dipslest pushdiamond closebench");
  put("dos biceps", "chinup");
  put("avantbras abdos", "kbfarmer dbfarmer dbsuitcase kbsuitcase");
  // Cardio et corps entier : aucun muscle principal.
  put("", "flemme burpee inchworm bearcrawl squatthrust mbslam jacks highknees buttkicks shadowbox bike treadmill seatjacks elliptical airbike walk marchplace rower rope armpunch");
  const HOUR = 3600000;
  const name = m => M.find(x => x[0] === m)?.[1] || "";
  const defaults = () => ({ on: false, start: Agenda.key(Date.now()), days: 7, block: true, second: 0, map: {}, past: [], goals: Object.fromEntries(M.map(([m], i) => [m, { sets: i < 8 ? 12 : 0, rest: 48 }])) });
  const day = (k, n = 0) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d + n); }; // minuit, heure locale
  function conf() {
    const c = D().muscle = { ...defaults(), ...(D().muscle || {}) };
    c.goals = { ...defaults().goals, ...c.goals };
    // Fin de cycle : le suivant commence tout seul, l'ancien rejoint l'historique.
    let guard = 0;
    while (c.on && Date.now() >= day(c.start, c.days).getTime() && guard++ < 400) { archive(c, Agenda.key(day(c.start, c.days))); }
    if (guard) Store.save();
    return c;
  }
  function archive(c, end) {
    if (end > c.start) c.past = [...c.past, { start: c.start, end, goals: JSON.parse(JSON.stringify(c.goals)) }].slice(-12);
    c.start = end;
  }
  const on = () => !!D().muscle?.on;

  // Muscles comptés pour un exercice : le choix personnel, sinon la base. Les étirements ne comptent pas.
  function base(e) {
    if (e.cat === "Mobilité") return [];
    if (BASE[e.id]) return BASE[e.id];
    const first = e.muscles.toLowerCase().split(/,\s*/)[0], m = M.find(x => x[2].test(first));
    return m ? [m[0]] : [];
  }
  function mains(e) {
    const own = D().muscle?.map?.[e.id];
    return own === undefined ? base(e) : Array.isArray(own) ? own : own ? [own] : []; // un seul muscle possible jusqu'à la version 48
  }
  const names = list => M.filter(([m]) => list.includes(m)).map(x => x[1]).join(", ");
  const others = e => e.cat === "Mobilité" ? [] : M.filter(x => !mains(e).includes(x[0]) && e.muscles.toLowerCase().split(/,\s*/).some(t => x[2].test(t))).map(x => x[0]);

  // Travail effectué : [{ m, sets, main, time }]. Droite + gauche = une série.
  function work(log, start, end) {
    const by = new Map();
    // Le complexe de la flemme : un tour = une série de chacun de ses mouvements.
    log.flat().flatMap(x => x && ex(x.id)?.complex ? Preview.FLEMME.map(id => ({ ...x, id })) : [x]).filter(x => x && ex(x.id)).forEach(x => { if (!by.has(x.id)) by.set(x.id, []); by.get(x.id).push(x); });
    return [...by].flatMap(([id, v]) => add(id, Math.max(v.filter(x => x.side !== "G").length, v.filter(x => x.side === "G").length), start, Math.max(...v.map(x => Number(x.at) || end))));
  }
  function add(id, sets, start, time) {
    const e = ex(id), second = Number(D().muscle?.second) || 0;
    if (!e || !sets) return [];
    return [...mains(e).map(m => ({ m, sets, main: true, start, time })), ...(second ? others(e).map(m => ({ m, sets: sets * second, main: false, start, time })) : [])];
  }
  const saved = () => (D().sessions || []).flatMap(s => {
    const t = new Date(s.date).getTime(), end = t + (Number(s.minutes) || 0) * 60000;
    return s.format === "amrap" ? (s.items || []).flatMap(i => add(i.id, Number(s.rounds) || 0, t, end)) : work(s.log || [], t, end);
  });
  const current = () => [D().free, D().live].filter(Boolean).flatMap(s => work(s.log || [], Number(s.started) || Date.now(), Date.now()));
  const total = (list, from, to) => { const out = {}; list.filter(w => w.start >= from && w.start < to).forEach(w => { out[w.m] = (out[w.m] || 0) + w.sets; }); return out; };

  // État de chaque muscle suivi. La séance en cours compte dans les séries, mais ne bloque pas son propre muscle.
  function state() {
    const c = conf(), list = saved(), now = current(), from = day(c.start).getTime(), to = day(c.start, c.days).getTime(), done = total([...list, ...now], from, to);
    return M.map(([m, label]) => {
      const g = c.goals[m] || { sets: 0, rest: 0 }, last = list.filter(w => w.m === m && w.main).reduce((t, w) => Math.max(t, w.time), 0), until = last ? last + g.rest * HOUR : 0;
      return { m, label, goal: g.sets, done: done[m] || 0, until, resting: until > Date.now(), today: now.some(w => w.m === m) };
    }).filter(x => x.goal > 0);
  }
  const of = e => { if (!on()) return []; const list = mains(e); return list.length ? state().filter(x => list.includes(x.m)) : []; };
  const tired = e => of(e).filter(s => s.resting && !s.today);
  const n = v => Loads.fr(v);
  function hour(t) {
    const d = new Date(t), k = Agenda.key(t), h = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    return `${k === Agenda.key(Date.now()) ? "aujourd'hui" : k === Agenda.key(day(Agenda.key(Date.now()), 1)) ? "demain" : d.toLocaleDateString("fr-FR", { weekday: "long" }) + (t - Date.now() > 6 * 24 * HOUR ? ` ${d.getDate()}` : "")} à ${h}`;
  }
  const status = s => s.resting ? `Récupération jusqu'à ${hour(s.until)}` : s.done >= s.goal ? "Objectif du cycle atteint" : `Prêt · encore ${n(s.goal - s.done)} série${s.goal - s.done > 1 ? "s" : ""}`;
  const sums = list => [list.reduce((t, s) => t + Math.min(s.done, s.goal), 0), list.reduce((t, s) => t + s.goal, 0)];
  const dayNo = c => Math.round((day(Agenda.key(Date.now())) - day(c.start)) / (24 * HOUR)) + 1;
  const bar = (a, b) => `<div class="bar"><i style="width:${Math.min(100, b ? 100 * a / b : 0)}%"></i></div>`;
  const short = k => day(k).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

  // ---------- Séance libre ----------
  const blocks = e => conf().block && tired(e).some(s => !D().free?.force?.includes(s.m));
  const tag = e => of(e).filter(s => s.resting).map(s => `<span class="need">${s.label} : récupération jusqu'à ${hour(s.until)}</span>`).join("");
  const line = e => {
    const bad = tired(e), ok = of(e).filter(s => !bad.some(x => x.m === s.m));
    return `${bad.length ? `<div class="warn">${bad.map(s => `<b>${s.label} en récupération jusqu'à ${hour(s.until)}.</b>`).join("<br>")} Un autre muscle serait préférable, mais vous restez libre.</div>` : ""}${ok.length ? `<p class="center muted">${ok.map(s => `${s.label} : <b class="inline">${n(s.done)} / ${n(s.goal)}</b>`).join(" · ")} séries dans ce cycle</p>` : ""}`;
  };
  const strip = value => !on() ? "" : `<div class="fr-chips"><span class="muted">Mon cycle</span><div class="fr-line"><button data-fr="filter" data-k="mus" data-v="all" aria-pressed="${value === "all"}">Tout</button>${state().map(s => `<button class="${s.resting && !s.today ? "away" : ""}" data-fr="filter" data-k="mus" data-v="${s.m}" aria-pressed="${value === s.m}">${s.label} ${n(s.done)}/${n(s.goal)}</button>`).join("")}</div></div>`;

  // ---------- Accueil ----------
  // Le cycle s'utilise directement ici : un muscle ouvre ses exercices. « lead » : aucune autre séance n'est prévue aujourd'hui.
  function card({ lead = false, done = false, pain = "" } = {}) {
    if (!on()) return "";
    const c = conf(), list = state(), [a, b] = sums(list), open = Free.active();
    const when = s => s.today ? "En cours" : s.resting ? `Repos : ${hour(s.until).replace(/^(\S{3})\S*di/, "$1.").replace("dimanche", "dim.").replace("aujourd'hui à ", "").replace(" à ", " ")}` : s.done >= s.goal ? "Objectif atteint" : `Encore ${n(s.goal - s.done)}`;
    return `<div class="card cy-home ${lead ? "hi" : ""}"><button class="cy-head" data-go="cycle"><b>Mon cycle</b><em>Jour ${dayNo(c)} sur ${c.days} ›</em></button>
      ${bar(a, b)}<span class="muted">${done ? "Séance du jour faite · " : ""}${n(a)} séries sur ${n(b)}</span>${pain}
      <div class="cy-grid">${list.map(s => `<button class="${s.resting && !s.today ? "rest-on" : s.done >= s.goal ? "full" : ""}" data-cy="go" data-m="${s.m}"><b>${s.label.replace("Ischio-jambiers", "Ischios")}</b><strong>${n(s.done)}/${n(s.goal)}</strong>${bar(s.done, s.goal)}<span>${when(s)}</span></button>`).join("")}</div>
      ${open ? "" : `<button class="${lead && !done ? "main" : ""} big" data-cy="go" data-m="all">${done ? "Faire une autre séance libre" : "Démarrer une séance libre"}</button>`}
      ${lead ? `<div class="row"><button data-ag="menu">Autre séance</button><button data-ag="plan">Planifier</button></div>` : ""}</div>`;
  }

  // ---------- Calendrier ----------
  // Cycle auquel appartient un jour : passé, en cours, ou à venir (les cycles s'enchaînent).
  function at(k) {
    if (!on()) return null;
    const c = conf(), gap = (a, b) => Math.round((day(b) - day(a)) / (24 * HOUR));
    if (k >= c.start) { const n = gap(c.start, k); return { no: n % c.days + 1, days: c.days, now: n < c.days }; }
    const p = c.past.findLast(p => p.start <= k && k < p.end);
    return p ? { no: gap(p.start, k) + 1, days: gap(p.start, p.end), now: false } : null;
  }
  function calInfo() {
    if (!on()) return "";
    const c = conf(), end = Agenda.key(day(c.start, c.days - 1));
    return `<button class="link" data-go="cycle">Mon cycle : du ${short(c.start)} au ${short(end)} ›</button>`;
  }
  // Détail d'un jour : ce qui a été travaillé, puis ce qui est disponible (aujourd'hui et après).
  function dayCard(k, plan) {
    if (!on()) return "";
    const a = at(k), from = day(k).getTime(), to = day(k, 1).getTime(), now = Agenda.key(Date.now());
    const done = total([...saved(), ...current()], from, to), worked = M.filter(([m]) => done[m]).map(([m, label]) => `${label} ${n(done[m])}`);
    const list = k >= now ? state() : [], t = Math.max(from, Date.now()), busy = list.filter(s => s.until > t), free = list.filter(s => s.until <= t);
    const hit = plan ? [...new Set(plan.items.flatMap(i => ex(i.id)?.complex ? Preview.FLEMME : [i.id]).flatMap(id => ex(id) ? mains(ex(id)) : []))].map(m => busy.find(s => s.m === m)).filter(Boolean) : [];
    if (!a && !worked.length && !list.length) return "";
    return `<div class="card"><b>${a ? `Jour ${a.no} sur ${a.days} du cycle` : "Hors cycle"}</b>
      ${worked.length ? `<p><b class="inline">Séries faites :</b> ${worked.join(" · ")}</p>` : ""}
      ${free.length ? `<p><b class="inline">Muscles prêts :</b> ${free.map(s => s.label + (a?.now && s.done < s.goal ? ` (${n(s.goal - s.done)})` : "")).join(", ")}</p>` : ""}
      ${busy.length ? `<p class="muted">En récupération : ${busy.map(s => `${s.label} (jusqu'à ${hour(s.until)})`).join(", ")}</p>` : ""}
      ${hit.length ? `<p class="need">La séance prévue travaille un muscle en récupération : ${hit.map(s => s.label).join(", ")}. Vous pouvez la garder ou la déplacer.</p>` : ""}</div>`;
  }

  // ---------- Écrans ----------
  const intro = `<details><summary>Comment ça marche ? (30 secondes)</summary><p>1. Réglez la durée du cycle, puis les séries et la récupération de chaque muscle.</p><p>2. Entraînez-vous en séance libre : chaque série validée compte pour le ou les muscles principaux de l'exercice. Vous pouvez les changer dans sa fiche, dans la bibliothèque.</p><p>3. Un muscle travaillé se repose le temps choisi. L'application vous prévient, mais vous pouvez le travailler quand même.</p><p>4. À la fin du cycle, les compteurs de séries repartent à zéro. Les récupérations en cours continuent, et l'ancien cycle reste consultable.</p></details>`;
  function page() {
    const c = conf();
    if (!c.on) return `${back()}<h1>Cycle musculaire</h1><p class="muted">Un nombre de séries par muscle, sur 7 jours, 10 jours ou plus. Sans programme ni planning.</p>${intro}<button class="main big" data-go="cycleset">Régler mon cycle</button>`;
    const list = state(), [a, b] = sums(list), end = Agenda.key(day(c.start, c.days - 1));
    return `${back()}<h1>Mon cycle</h1>
      <div class="card"><div class="stats">${[[`${dayNo(c)} / ${c.days}`, "jour"], [`${n(a)} / ${n(b)}`, "séries"], [short(end), "dernier jour"]].map(([x, t]) => `<div><b>${x}</b><span>${t}</span></div>`).join("")}</div></div>
      <p class="muted">Touchez un muscle pour voir ses exercices.</p>
      <div class="cy-list">${list.map(s => `<button class="cy-row ${s.resting ? "rest-on" : ""}" data-cy="go" data-m="${s.m}"><b>${s.label}</b><strong>${n(s.done)} / ${n(s.goal)}</strong>${bar(s.done, s.goal)}<span>${s.today ? "Séance en cours" : status(s)}</span></button>`).join("") || `<p class="muted">Aucun muscle suivi. Ajoutez des séries dans les réglages.</p>`}</div>
      <button class="main big" data-cy="go" data-m="all">${Free.active() ? "Reprendre la séance libre" : "Démarrer une séance libre"}</button>
      <div class="row"><button data-ag="cal">Calendrier</button><button data-go="cycleset">Régler le cycle</button></div>
      ${c.past.length ? `<h2>Cycles précédents</h2>${pastCards(c)}` : ""}${intro}`;
  }
  function pastCards(c) {
    const all = [...saved()];
    return c.past.slice().reverse().map(p => {
      const done = total(all, day(p.start).getTime(), day(p.end).getTime()), list = M.filter(([m]) => p.goals[m]?.sets > 0).map(([m, label]) => ({ label, done: done[m] || 0, goal: p.goals[m].sets })), [a, b] = sums(list);
      return `<div class="card"><details><summary>${short(p.start)} – ${short(Agenda.key(day(p.end, -1)))} · ${n(a)} / ${n(b)} séries</summary>${list.map(s => `<p class="cy-old"><span>${s.label}</span><b>${n(s.done)} / ${n(s.goal)}</b></p>`).join("")}</details></div>`; }).join("");
  }
  function settings() {
    const c = conf(), b = (k, v, now, t) => `<button data-cy="set" data-k="${k}" data-v="${v}" aria-pressed="${now === v}">${t}</button>`;
    const field = (m, k, v, label, max) => `<input type="number" inputmode="numeric" min="0" max="${max}" data-cyv="${k}" data-m="${m}" value="${v}" ${m === "all" ? 'placeholder="…"' : ""} aria-label="${label}">`;
    // Repos : un menu, par tranche de 12 h. Une ancienne valeur différente reste affichée.
    const rest = (m, label) => { const now = m === "all" ? null : c.goals[m].rest, list = [...new Set([...Array.from({ length: 15 }, (_, i) => i * 12), ...(now === null ? [] : [now])])].sort((a, b) => a - b);
      return `<select data-cyv="rest" data-m="${m}" aria-label="Repos : ${label}">${now === null ? `<option value="">…</option>` : ""}${list.map(h => `<option value="${h}" ${h === now ? "selected" : ""}>${h} h</option>`).join("")}</select>`; };
    return `<button class="link" data-go="cycle">‹ Retour</button><h1>Régler le cycle</h1>
      <h2>Durée</h2><div class="fr-three">${[7, 10, 14].map(d => b("days", d, c.days, `${d} jours`)).join("")}</div>
      <div class="card ed-round"><b>Autre durée</b><div class="row stepper"><button data-cy="days" data-d="-1" aria-label="Un jour de moins">−</button><b>${c.days} jours</b><button data-cy="days" data-d="1" aria-label="Un jour de plus">+</button></div></div>
      <label for="cy-start">Premier jour du cycle</label><input type="date" id="cy-start" data-cyv="start" value="${c.start}" max="${Agenda.key(Date.now())}">
      <h2>Objectif et récupération par muscle</h2><p class="muted">Séries à faire dans le cycle, et repos avant de retravailler le muscle, par tranche de 12 h. 0 série : muscle non suivi.</p>
      <div class="cy-table"><span>Muscle</span><span>Séries</span><span>Repos</span>
        <b>Tous</b>${field("all", "sets", "", "Séries pour tous les muscles suivis", 99)}${rest("all", "tous les muscles")}
        ${M.map(([m, label]) => `<b>${label}</b>${field(m, "sets", c.goals[m].sets, `Séries : ${label}`, 99)}${rest(m, label)}`).join("")}</div>
      <h2>Muscle encore en récupération</h2><p class="muted">Vous pouvez toujours le travailler : son repos repart alors de la nouvelle série.</p><div class="grid">${b("block", true, c.block, "Demander confirmation")}${b("block", false, c.block, "Avertir seulement")}</div>
      <h2>Muscles de soutien</h2><p class="muted">Exemple : les triceps au développé couché. Ils ne comptent pas, sauf si vous les ajoutez dans la fiche d'un exercice, ou pour tous les exercices ici.</p><div class="fr-three">${b("second", 0, c.second, "Non compté")}${b("second", .5, c.second, "½ série")}${b("second", 1, c.second, "1 série")}</div>
      <p class="muted">La récupération ne dépend que des muscles comptés dans la fiche de l'exercice.</p>
      ${c.on ? `<button class="main big" data-go="cycle">Terminé</button><button data-cy="restart">Commencer un nouveau cycle aujourd'hui</button><button class="stop" data-cy="off">Désactiver le cycle</button>` : `<button class="main big" data-cy="on">Activer le cycle</button>`}`;
  }
  // Fiche d'exercice : choix multiple des muscles comptés, commun à toutes les versions de la fiche.
  let opened = null;
  const family = e => Exercises.LIST.filter(x => Exercises.famKey(x) === Exercises.famKey(e));
  function picker(e) {
    const list = mains(e), own = D().muscle?.map?.[e.id] !== undefined, help = others(e);
    return `<details class="cy-pick" ${opened === Exercises.famKey(e) ? "open" : ""}><summary>Compte pour : <b class="inline">${names(list) || "aucun muscle"}</b></summary>
      <p class="muted">Touchez un ou plusieurs muscles. Chaque série comptera une fois pour chacun dans le cycle.</p>
      <div class="chips">${M.map(([m, label]) => `<button data-cy="mus" data-id="${e.id}" data-m="${m}" aria-pressed="${list.includes(m)}">${label}</button>`).join("")}</div>
      ${help.length ? `<p class="muted">En soutien, non comptés : ${names(help).toLowerCase()}.</p>` : ""}
      ${family(e).length > 1 ? `<p class="muted">Votre choix s'applique à toutes les versions de cette fiche.</p>` : ""}
      ${own ? `<button data-cy="musreset" data-id="${e.id}">Revenir au choix de l'application</button>` : ""}</details>`;
  }

  function click(d) {
    const a = d.cy, c = conf(), y = scrollY;
    if (a === "go") return Free.muscle(d.m);
    if (a === "mus" || a === "musreset") {
      const e = ex(d.id), now = mains(e), next = now.includes(d.m) ? now.filter(m => m !== d.m) : [...now, d.m];
      c.map = { ...c.map }; opened = Exercises.famKey(e);
      family(e).forEach(x => { if (a === "mus") c.map[x.id] = next; else delete c.map[x.id]; });
    }
    else if (a === "set") c[d.k] = d.k === "block" ? d.v === "true" : Number(d.v);
    else if (a === "days") c.days = Math.min(60, Math.max(2, c.days + Number(d.d)));
    else if (a === "on") { c.on = true; if (Date.now() >= day(c.start, c.days).getTime()) c.start = Agenda.key(Date.now()); Store.save(); go("cycle"); return; }
    else if (a === "off") { if (!confirm("Désactiver le cycle ? Vos réglages et vos séances sont conservés.")) return; c.on = false; Store.save(); go("cycle"); return; }
    else if (a === "restart") { if (!confirm("Terminer le cycle en cours et en commencer un nouveau aujourd'hui ? Les séries déjà faites aujourd'hui compteront dans le nouveau. Les récupérations en cours continuent.")) return; archive(c, Agenda.key(Date.now())); Store.save(); go("cycle"); return; }
    Store.save(); render(); scrollTo(0, y);
  }
  function change(t) {
    const c = conf(), k = t.dataset.cyv, m = t.dataset.m, y = scrollY;
    if (k === "start") { if (t.value && t.value <= Agenda.key(Date.now())) c.start = t.value; }
    else {
      const v = Math.min(k === "sets" ? 99 : 336, Math.max(0, Math.round(Number(t.value) || 0)));
      if (m !== "all") c.goals[m] = { ...c.goals[m], [k]: v };
      else if (t.value !== "") M.forEach(([x]) => { if (k === "rest" || c.goals[x].sets > 0) c.goals[x] = { ...c.goals[x], [k]: v }; });
      if (m !== "all") { t.value = v; return Store.save(); } // pas de nouvel affichage : on garde le clavier et la case suivante
    }
    Store.save(); render(); scrollTo(0, y);
  }
  return { on, page, settings, card, strip, tag, line, blocks, base, mains, names, picker, click, change, state, at, calInfo, dayCard };
})();
