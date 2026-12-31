// Parcours : quatre points de départ selon le profil. Un seul parcours suivi à la fois ; la séance surprise est un outil.
const Path = (() => {
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const get = () => D().path || null, active = () => !!get();
  const PAIN = 2; // à partir de « Modérée »

  // ---------- Débuter et reprendre : des circuits chronométrés, sans répétitions à compter ----------
  // [tours, effort, repos, exercices faciles (0) ou étape suivante (1)]
  const STEPS = [[2, 20, 40, 0], [2, 30, 30, 0], [3, 30, 30, 0], [2, 30, 30, 1], [3, 30, 30, 1], [3, 40, 20, 1]];
  const PLANS = {
    start: { name: "Premiers pas", total: 12, who: "Vous n'avez jamais fait de sport.", promise: "10 à 20 min, trois fois par semaine, pendant 4 semaines. Sans matériel, juste une chaise et un mur.",
      days: [[["marchplace"], ["sitstand", "squat"], ["wallpush", "pushincline"], ["calf", "bridge"]],
        [["armpunch"], ["bridge", "marchbridge"], ["wallpush", "pushknee"], ["birddog", "deadbug"]],
        [["marchplace"], ["sitstand", "lunge"], ["superman", "revsnow"], ["kneeplank", "plank"]]] },
    restart: { name: "Reprise en douceur", total: 18, stand: true, who: "Vous reprenez après une longue pause, ou vous voulez ménager vos articulations.", promise: "15 à 20 min, trois fois par semaine, pendant 6 semaines. Aucun saut, rien au sol : tout se fait debout ou assis.",
      days: [[["marchplace"], ["sitstand"], ["wallpush", "pushincline"], ["calf"], ["armpunch"]],
        [["marchplace"], ["sidelegraise"], ["armpunch"], ["backkick"], ["seatjacks"]],
        [["marchplace"], ["sitstand", "squat"], ["wallpush", "pushincline"], ["sidelegraise"], ["seatjacks"]]] }
  };
  const ONE_LEG = ["sidelegraise", "backkick"];
  const guided = () => PLANS[get()?.id] || null;
  const mine = () => { const p = get(); return p ? (D().sessions || []).filter(s => s.path?.key === p.key && !s.interrupted) : []; };
  function easySession() {
    const p = get(), g = guided(), n = mine().length, [rounds, work, pause, tier] = STEPS[p.level];
    const items = g.days[n % g.days.length].map(slot => ({ id: slot[Math.min(tier, slot.length - 1)], kg: null, band: null }));
    return { title: `${g.name} · séance ${n + 1}`, path: { id: p.id, key: p.key }, stand: !!g.stand, format: "circuit", values: { sets: 3, reps: 10, rest: 60, hold: 30, minutes: 12, rounds, work, pause }, items };
  }

  // ---------- Progresser en salle ----------
  const GOALS = {
    force: { name: "Force", reps: 5, max: 6, sets: 4, rest: 180, text: "peu de répétitions, lourd, longs repos" },
    muscle: { name: "Muscle", reps: 8, max: 12, sets: 3, rest: 90, text: "8 à 12 répétitions, repos moyen" },
    endurance: { name: "Endurance", reps: 15, max: 20, sets: 3, rest: 45, text: "léger, longues séries, repos courts" }
  };
  const gym = () => get()?.id === "gym" ? GOALS[get().goal] : null;
  // Conseil de charge : uniquement d'après les vraies séries de la dernière fois. Jamais de hausse avec une douleur.
  function advice(id) {
    const g = gym(), e = ex(id);
    if (!g || !e || !Loads.has(e)) return null;
    const last = (D().sessions || []).filter(s => Gym.same(s, id) && (s.log || []).some(x => x.id === id && x.kg && x.reps)).at(-1);
    if (!last) return { kg: null, reps: g.reps, why: "Première fois : choisissez une charge que vous pourriez soulever 2 ou 3 fois de plus." };
    const sets = last.log.filter(x => x.id === id && x.kg && x.reps), kg = Math.max(...sets.map(x => Number(x.kg))), top = sets.filter(x => Number(x.kg) === kg), low = Math.min(...top.map(x => Number(x.reps)));
    if (last.pain >= PAIN) return { kg: Loads.down(e, kg), reps: g.reps, why: "Plus léger, car vous aviez noté une douleur." };
    if (low >= g.max && top.length >= 2 && !(last.effort >= 4) && Loads.up(e, kg)) return { kg: Loads.up(e, kg), reps: g.reps, up: true, why: "Toutes les séries sont réussies : on monte." };
    if (low < g.reps * .6) return { kg: Loads.down(e, kg), reps: g.reps, why: "Un peu trop lourd : on redescend." };
    return { kg, reps: Math.max(g.reps, Math.min(g.max, low + 1)), why: low < g.reps ? `Même charge, en visant ${g.reps} répétitions.` : `Même charge, une répétition de plus.` };
  }
  function gymSession() {
    const p = get(), g = gym(), n = mine().length;
    Ready.set(p.minutes);
    const s = Ready.list().filter(x => x.group === "ppl")[n % 3];
    return { title: s.name.split(" · ")[0], path: { id: p.id, key: p.key }, format: "series", values: { ...s.values, sets: g.sets, reps: g.reps, rest: g.rest },
      items: s.items.map(i => { const a = advice(i.id); return { ...i, kg: a?.kg ?? i.kg, reps: a?.reps ?? g.reps }; }) };
  }
  const session = () => get()?.id === "gym" ? gymSession() : easySession();
  const finished = () => !!guided() && mine().length >= guided().total;

  // Après chaque séance : plus difficile après deux séances faciles, plus facile si c'était dur ou douloureux.
  function saved(entry) {
    const p = get();
    if (!p || entry.path?.key !== p.key || !guided()) return;
    const floor = !p.level; // déjà au plus doux : ne pas annoncer un allègement qui n'existe pas
    p.note = "";
    if (entry.pain >= PAIN) { p.level = Math.max(0, p.level - 1); p.good = 0; p.note = floor ? "Vous avez noté une douleur : ne reprenez que si elle a disparu. Si elle persiste, augmente ou est inhabituelle, reposez-vous et demandez un avis médical." : "Séance allégée, car vous avez noté une douleur. Si elle persiste, augmente ou est inhabituelle, reposez-vous et demandez un avis médical."; }
    else if (entry.effort >= 3 || entry.interrupted) { p.level = Math.max(0, p.level - 1); p.good = 0; p.note = floor ? "La dernière était difficile : on reste au niveau le plus doux. Passez un exercice si besoin." : "La dernière était difficile : celle-ci est plus légère. C'est normal, on avance à votre rythme."; }
    else if (entry.effort === 0 || entry.effort === 1) {
      p.good = (p.good || 0) + 1;
      if (p.good >= 2 && p.level < STEPS.length - 1) { p.level++; p.good = 0; p.note = "Deux séances bien passées : celle-ci monte d'un petit cran."; }
    }
  }

  // ---------- Accueil ----------
  function card(done, pain) {
    const p = get(), n = mine().length;
    if (finished()) return `<div class="card hi"><b>${guided().name} : terminé</b><p>${guided().total} séances faites. Bravo, c'est une vraie habitude maintenant.</p><button class="main big" data-go="paths">Choisir la suite</button><button data-pa="again">Refaire ce parcours</button></div>`;
    const s = session(), names = s.items.map(i => ex(i.id).name).join(" · "), g = guided();
    const link = `<button class="link" data-go="paths">Mon parcours ›</button>`;
    if (done) return `<div class="card hi"><b>Séance du jour faite</b><span class="muted">${g ? `${g.name} : ${n} séance${n > 1 ? "s" : ""} sur ${g.total}. ` : ""}Bravo. Le repos fait aussi partie de l'entraînement.</span>${pain}<button class="big" data-ag="menu">Faire une autre séance</button>${link}</div>`;
    const last = mine().at(-1), fresh = g && last && Date.now() - new Date(last.date) < 36 * 3600000 && !p.anyway;
    if (fresh) return `<div class="card hi"><b>Repos aujourd'hui</b><p>Vous avez bougé hier : laissez votre corps récupérer. Une petite marche est parfaite.</p>${pain}<button class="big" data-pa="anyway">Faire la séance quand même</button>${link}</div>`;
    return `<div class="card hi"><b>${g ? g.name : "Progresser en salle"}<em class="side">${g ? `Séance ${n + 1} sur ${g.total}` : gym().name}</em></b>
      ${g ? `<div class="bar"><i style="width:${100 * n / g.total}%"></i></div>` : `<p>${esc(s.title)}</p>`}
      <span class="muted">environ ${Session.estimate(s)} min · ${names}</span>${g ? `<p class="muted">Niveau ${p.level + 1} sur ${STEPS.length} : ${ABOUT.circuit(s.values)}</p>` : ""}${s.items.some(i => ONE_LEG.includes(i.id)) ? `<p class="muted">Jambe levée : changez de côté à la moitié du temps.</p>` : ""}${p.note ? `<p class="need">${p.note}</p>` : ""}${pain}
      <button class="main big" data-pa="go">C'est parti</button>
      ${g ? `<div class="row"><button data-pa="level" data-d="-1" ${p.level ? "" : "disabled"}>Plus facile</button><button data-pa="level" data-d="1" ${p.level < STEPS.length - 1 ? "" : "disabled"}>Plus difficile</button></div>` : ""}
      <div class="row"><button data-pa="look">Aperçu</button><button data-ag="menu">Autre séance</button></div>${link}</div>`;
  }
  const invite = () => `<div class="card hi"><b>Par où commencer ?</b><span class="muted">Dites-nous où vous en êtes : l'application s'occupe du reste.</span><button class="main big" data-go="paths">Trouver mon parcours</button><div class="row"><button data-ag="menu">Choisir une séance</button><button data-ag="plan">Planifier</button></div></div>`;

  // ---------- Choix du parcours ----------
  function page() {
    const p = get(), offer = (id, title, who, text, action) => `<div class="card pa-offer ${p?.id === id ? "hi" : ""}"><b>${title}</b><p>${who}</p><span class="muted">${text}</span>${action}</div>`;
    const pick = id => p?.id === id ? `<p class="ok">Votre parcours actuel${PLANS[id] ? ` · ${Math.min(mine().length, PLANS[id].total)} séance(s) sur ${PLANS[id].total}` : ""}</p><button data-pa="stop">Arrêter ce parcours</button>` : `<button class="main" data-pa="pick" data-v="${id}">Choisir ce parcours</button>`;
    return `${back()}<h1>Où en êtes-vous ?</h1><p class="muted">Choisissez la phrase qui vous ressemble. Vous pourrez changer à tout moment.</p>
      ${offer("start", PLANS.start.name, PLANS.start.who, PLANS.start.promise, pick("start"))}
      ${offer("restart", PLANS.restart.name, PLANS.restart.who, PLANS.restart.promise, pick("restart"))}
      ${offer("gym", "Progresser en salle", "Vous allez à la salle et voulez optimiser vos séances.", "Pousser, tirer, jambes à tour de rôle. Charge conseillée d'après votre dernière séance, et repos adapté à votre but.", `
        <div class="fr-three">${Object.entries(GOALS).map(([k, g]) => `<button data-pa="goal" data-v="${k}" aria-pressed="${goal() === k}">${g.name}</button>`).join("")}</div><p class="muted">${GOALS[goal()].name} : ${GOALS[goal()].text}.</p>
        <div class="grid">${[45, 60].map(m => `<button data-pa="minutes" data-v="${m}" aria-pressed="${minutes() === m}">${m} min</button>`).join("")}</div>${pick("gym")}`)}
      ${offer("surprise", "Séance surprise", "Vous êtes en forme et voulez varier.", "Une séance différente à chaque fois, selon votre temps, la zone et votre matériel.", `<button class="main" data-go="surprise">Créer une surprise</button>`)}
      <div class="warn">En cas de maladie, de traitement ou de longue inactivité, demandez d'abord un avis médical. Pendant l'effort, vous devez pouvoir parler. Douleur dans la poitrine, malaise ou essoufflement inhabituel : arrêtez et appelez les secours.</div>`;
  }
  let choice = { goal: "muscle", minutes: 45 };
  const goal = () => get()?.id === "gym" ? get().goal : choice.goal, minutes = () => get()?.id === "gym" ? get().minutes : choice.minutes;

  // ---------- Séance surprise ----------
  const ZONES = { all: ["Tout le corps", ["push", "legs", "pull", "core", "cardio", "legs"]], up: ["Haut du corps", ["push", "pull", "push", "pull", "core", "push"]], low: ["Jambes et fessiers", ["legs", "legs", "legs", "core", "legs", "legs"]], core: ["Abdos et gainage", ["core", "core", "core", "core", "core", "core"]], cardio: ["Cardio", ["cardio", "legs", "cardio", "core", "cardio", "push"]] };
  const GROUP = { push: ["pec", "epaules", "triceps"], pull: ["dos", "biceps"], legs: ["quadri", "fessiers", "ischio", "mollets", "adducteurs", "abducteurs"], core: ["abdos", "lombaires"] };
  const HARD = "pistolbox jumplunge jumpsquat burpee archerpush pullup bandpullup chinup negpull hangleg hangknee abwheel dips dipslest squatthrust kbsnatch kbclean pike vsit pushdecline pushdiamond pushup pushwide pushpause kbwindmill benchdips skater dbrenegade hollow bulgare plankjack highknees jacks rope toetouch crossclimb climber".split(" ");
  let want = { minutes: 20, zone: "all" }, deal = null, from = "paths";
  const novice = () => ["Débutant", "Reprise après une pause"].includes([D().identity.level].flat()[0]);
  const fits = (e, type) => !e.complex && e.cat !== "Mobilité" && Exercises.usable(e) && !(novice() && HARD.includes(e.id)) && (type === "cardio" ? e.cat === "Cardio" : e.cat !== "Cardio" && Cycle.base(e).some(m => GROUP[type].includes(m)));
  function draw1(type, taken) {
    const recent = new Set((D().sessions || []).slice(-3).flatMap(s => (s.items || []).map(i => i.id))), all = Exercises.LIST.filter(e => fits(e, type) && !taken.some(id => Exercises.famKey(ex(id)) === Exercises.famKey(e)));
    const fresh = all.filter(e => !recent.has(e.id)), from = fresh.length ? fresh : all;
    // Une fiche au hasard, puis une de ses versions : les familles nombreuses ne sont pas favorisées.
    const keys = [...new Set(from.map(Exercises.famKey))], key = keys[Math.floor(Math.random() * keys.length)], versions = from.filter(e => Exercises.famKey(e) === key), e = versions[Math.floor(Math.random() * versions.length)];
    return e ? { id: e.id, type, kg: Loads.pick(e, null), band: e.band ? String(Equipment.get().bands[0]?.color || "Sans couleur") : null } : null;
  }
  function surprise() {
    const n = { 10: 3, 20: 4, 30: 5, 45: 6 }[want.minutes], items = [];
    ZONES[want.zone][1].slice(0, n).forEach(t => { const i = draw1(t, items.map(x => x.id)); if (i) items.push(i); });
    const format = want.minutes <= 20 || want.zone === "cardio" ? "circuit" : ["circuit", "series", "tours"][Math.floor(Math.random() * 3)];
    deal = { format, items, values: { sets: 3, reps: 10, rest: 60, hold: 30, work: novice() ? 30 : 40, pause: novice() ? 30 : 20, rounds: 3, minutes: 12, roundRest: 90 } };
    size();
  }
  // Nombre de tours ou de séries le plus proche de la durée demandée, échauffement compris.
  function size() {
    const k = deal.format === "series" ? "sets" : "rounds", gap = v => Math.abs(Session.estimate({ ...deal, values: { ...deal.values, [k]: v } }) - want.minutes);
    deal.values[k] = [1, 2, 3, 4, 5, 6, 7, 8].reduce((a, b) => gap(b) < gap(a) ? b : a);
  }
  const ABOUT = { circuit: v => `${v.rounds} tours · ${v.work} s d'effort, ${v.pause} s de repos`, series: v => `${v.sets} séries de ${v.reps} par exercice · repos ${v.rest} s`, tours: v => `${v.rounds} tours · ${v.reps} répétitions par exercice, repos à la fin du tour` };
  function surprisePage() {
    if (!deal) surprise();
    const title = `Surprise · ${ZONES[want.zone][0].toLowerCase()}`;
    return `${back("Retour", from)}<h1>Séance surprise</h1>
      <h2>Temps disponible</h2><div class="pa-four">${[10, 20, 30, 45].map(m => `<button data-pa="time" data-v="${m}" aria-pressed="${want.minutes === m}">${m} min</button>`).join("")}</div>
      <h2>Zone</h2><div class="chips">${Object.entries(ZONES).map(([k, [t]]) => `<button data-pa="zone" data-v="${k}" aria-pressed="${want.zone === k}">${t}</button>`).join("")}</div>
      <div class="card hi"><b>${title}</b><span class="muted">environ ${Session.estimate(deal)} min · ${ABOUT[deal.format](deal.values)}</span>
        ${deal.items.map((i, k) => `<div class="pa-item"><span><b>${ex(i.id).name}</b><small>${ex(i.id).muscles}</small></span><button data-pa="swap" data-k="${k}" aria-label="Changer ${ex(i.id).name}">Changer</button></div>`).join("") || `<p class="muted">Aucun exercice possible avec ce matériel.</p>`}
        ${deal.items.length ? `<button class="main big" data-pa="play">Démarrer</button>` : ""}<div class="row"><button data-pa="reroll">Une autre</button><button data-pa="peek">Aperçu</button></div><button data-pa="keep">Garder dans « Mes séances »</button></div>`;
  }
  const deals = () => ({ title: `Surprise · ${ZONES[want.zone][0].toLowerCase()}`, format: deal.format, values: { ...deal.values }, items: deal.items.map(({ type, ...i }) => ({ ...i })) });

  function launch(c) { if (Session.active()) return go("session"); Session.beginCustom(c); go("session"); }
  function click(d) {
    const a = d.pa, p = get(), y = scrollY;
    if (a === "pick") {
      if (p && !confirm("Remplacer votre parcours actuel ? Vos séances restent enregistrées.")) return;
      D().path = { id: d.v, key: String(Date.now()), level: 0, good: 0, note: "", ...(d.v === "gym" ? choice : {}) };
      Store.save(); origin = "home"; return go("home");
    }
    if (a === "stop") { if (!confirm("Arrêter ce parcours ? Vos séances restent enregistrées.")) return; D().path = null; }
    else if (a === "again") D().path = { ...p, key: String(Date.now()), note: "" };
    else if (a === "go") { delete p.anyway; return launch(session()); }
    else if (a === "look") { const s = session(); return Preview.open(s, s.title); }
    else if (a === "level") { p.level = Math.min(STEPS.length - 1, Math.max(0, p.level + Number(d.d))); p.good = 0; p.note = Number(d.d) > 0 ? "Séance rendue un peu plus difficile." : "Séance rendue plus facile."; }
    else if (a === "anyway") p.anyway = true;
    else if (a === "goal" || a === "minutes") { const v = a === "goal" ? d.v : Number(d.v); choice[a] = v; if (p?.id === "gym") p[a] = v; }
    else if (a === "time") { want.minutes = Number(d.v); surprise(); }
    else if (a === "zone") { want.zone = d.v; surprise(); }
    else if (a === "reroll") surprise();
    else if (a === "swap") { const k = Number(d.k), i = draw1(deal.items[k].type, deal.items.map(x => x.id)); if (i) { deal.items[k] = i; size(); } }
    else if (a === "play") return launch(deals());
    else if (a === "peek") return Preview.open(deals(), deals().title);
    else if (a === "keep") { const s = deals(); (D().custom = D().custom || []).push({ id: String(Date.now()), name: s.title, format: s.format, values: s.values, items: s.items }); Store.save(); message = "Séance ajoutée à « Mes séances »."; }
    Store.save(); render(); scrollTo(0, y);
  }
  // Séance libre : repos réglable, et conseil de charge pour le parcours salle.
  const rest = () => Number(D().freeRest) || gym()?.rest || 15;
  return { active, card, invite, page, surprisePage, saved, advice, rest, session, click, come: v => { from = v; } };
})();
