// « Séance libre » : la séance se construit pendant l'entraînement.
// Chaque série validée est enregistrée tout de suite ; la séance rejoint l'historique à la fin.
const Free = (() => {
  const EFFORT = ["Facile", "Modéré", "Soutenu", "Dur", "Maximal"], PAIN = ["Aucune", "Légère", "Modérée", "Forte"];
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const get = () => D().free || null;
  const active = () => !!get() && (get().log.length > 0 || !!get().doing);
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const SIDE = { D: "Jambe droite", G: "Jambe gauche" };
  let restOpen = false; const long = s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60}` : ""}`;
  let query = "", cat = "all", gear = "all", zone = "all", mus = "all", order = [], pos = -1, openedId = null, listY = 0, more = null, phase = 0, previous = null, lastSecond = -1, lock = null;

  // ---------- Performances précédentes (uniquement les vraies données) ----------
  const past = id => (D().sessions || []).filter(s => Gym.same(s, id)).map(s => ({ date: s.date, sets: (s.log || []).filter(x => x.id === id) })).filter(s => s.sets.length).sort((a, b) => a.date.localeCompare(b.date)).reverse();
  const value = x => x.seconds ? `${Number(x.seconds)} s` : `${Number(x.reps)} rép.`;
  const text = x => `${x.side ? `${x.side} : ` : ""}${x.kg ? `${Loads.fr(Number(x.kg))} kg × ` : ""}${value(x)}${x.band ? ` (élastique ${esc(x.band)})` : ""}`;
  // Meilleure série : la charge la plus lourde, puis le plus de répétitions ou de secondes.
  const top = sets => sets.reduce((b, x) => !b || (Number(x.kg) || 0) > (Number(b.kg) || 0) || ((Number(x.kg) || 0) === (Number(b.kg) || 0) && (Number(x.reps || x.seconds) || 0) > (Number(b.reps || b.seconds) || 0)) ? x : b, null);
  function history(id) {
    const list = past(id);
    if (!list.length) return Gym.first(id) || `<div class="card"><b>Vos performances</b><p class="muted">Première réalisation de cet exercice : créez votre référence.</p></div>`;
    const last = list[0], all = list.flatMap(s => s.sets), sides = ex(id).uni ? ["D", "G"] : [null];
    const best = sides.map(side => top(all.filter(x => !side || x.side === side))).filter(Boolean).map(text).join(" · ");
    const open = more === id;
    return `<div class="card"><b>Dernière fois · ${fmt(last.date)}</b><div class="recap flat">${Session.lines(last.sets)}</div>
      <span class="muted">${last.sets.length} série${last.sets.length > 1 ? "s" : ""}${best ? ` · Record : ${best}` : ""}</span>
      <button data-fr="more" data-id="${id}" aria-expanded="${open}">${open ? "Masquer" : "Voir les 5 dernières performances"}</button>
      ${open ? list.slice(0, 5).map(s => `<div class="recap flat"><b>${fmt(s.date)}</b>${Session.lines(s.sets)}</div>`).join("") : ""}</div>`;
  }

  // ---------- État ----------
  const create = () => D().free = { started: Date.now(), log: [], screen: "pick", id: null, side: null, kg: null, band: null, reps: 10, seconds: 30, doing: null, restEnd: 0, effort: null, pain: null };
  const bandColors = () => Equipment.get().bands.map(b => String(b.color || "Sans couleur"));
  // Pré-remplissage : la série précédente de cette séance, sinon la dernière fois.
  function preset(id, side) {
    const f = { side: null }, e = ex(id);
    const pick = list => list.filter(x => x.id === id && (!side || x.side === side)).at(-1) || list.filter(x => x.id === id).at(-1);
    const before = pick(get().log) || pick(past(id).slice().reverse().flatMap(s => s.sets));
    f.id = id; f.side = e.uni ? side || "D" : null;
    f.kg = Loads.has(e) ? (before?.kg ? Number(before.kg) : Loads.pick(e, null)) : null;
    f.band = e.band ? before?.band || bandColors()[0] || "Sans couleur" : null;
    f.reps = Number(before?.reps) || 10; f.seconds = Number(before?.seconds) || 30;
    const old = past(id)[0]?.sets || []; f.n = Math.min(8, Math.max(old.filter(x => x.side !== "G").length, old.filter(x => x.side === "G").length)) || 3;
    return f;
  }
  const fill = (id, side) => Object.assign(get(), preset(id, side), { doing: null, screen: "set", two: null, pairing: false });
  // Changement de salle : les repères de l'exercice affiché sont relus.
  function regym() { const f = get(); if (!f || f.screen !== "set" || f.doing) return; const two = f.two?.id; if (Gym.tied(ex(f.id))) Object.assign(f, preset(f.id, f.side)); if (two && Gym.tied(ex(two))) f.two = preset(two); Store.save(); }
  function choose(id) {
    const f = get() || create(), done = f.log.filter(x => x.id === id);
    fill(id, ex(id).uni && done.at(-1)?.side === "D" ? "G" : "D");
    more = null; Exercises.setView("q"); phase = 0;
  }
  const reset = () => { cat = gear = zone = mus = "all"; };
  const filtered = () => cat !== "all" || gear !== "all" || zone !== "all" || mus !== "all";
  // Ouverture depuis l'accueil ou Séances : sans série en cours, on repart de la liste complète.
  function open() { if (!active()) { D().free = null; query = ""; reset(); Store.save(); } }
  // Depuis « Mon cycle » : la liste s'ouvre sur les exercices du muscle choisi.
  function muscle(m) {
    origin = view === "cycle" ? "cycle" : "home"; open();
    if (m !== "all") { reset(); query = ""; mus = m; if (get()) { get().screen = "pick"; get().doing = null; Store.save(); } }
    go("free");
  }
  // Liste affichée, dans le même ordre à l'écran et pour « Précédent / Suivant ».
  // Le nom exact d'abord, puis les noms qui commencent par la recherche.
  const score = (g, query) => { const n = Exercises.plain(g.name), q = Exercises.plain(query.trim()); return !q ? 0 : n === q ? 3 : n.startsWith(q) ? 2 : n.includes(q) ? 1 : 0; };
  const pool = (query = "") => Exercises.groups(available().filter(e => (mus === "all" || Cycle.mains(e).includes(mus)) && Exercises.zoneRank(e, zone) && Exercises.hits(Exercises.hay(e), query) && (cat === "all" || Exercises.catOf(e) === cat) && (gear === "all" || Exercises.gearOf(e) === gear)), zone).sort((a, b) => b.zone - a.zone || score(b, query) - score(a, query));
  const recents = () => [...new Set([...(D().sessions || []).flatMap(s => s.log || []), ...(get()?.log || [])].map(x => x.id).reverse())].map(ex).filter(e => e && !e.complex).slice(0, 6);
  function place(id) {
    const list = pool(query), key = Exercises.famKey(ex(id));
    order = list.map(g => g.pick.id); pos = list.findIndex(g => g.key === key);
    if (pos < 0) { order = recents().map(e => e.id); pos = order.indexOf(id); }
    if (pos >= 0) order[pos] = id; // la version choisie est gardée en allant et venant
  }
  async function wake() {
    if (!navigator.wakeLock) return;
    try { const l = await navigator.wakeLock.request("screen"); release(); lock = l; } catch (e) {}
  }
  function release() { if (lock) lock.release().catch(() => {}); lock = null; }
  function startSet() {
    const f = get(), e = ex(f.id);
    Timer.audio(); wake(); lastSecond = -1; f.restEnd = 0;
    f.doing = { at: Date.now(), reps: f.reps, seconds: f.seconds, kg: f.kg };
    Timer.beep(1100, 0.4); Timer.say(e.hold && !f.two ? "Tenez" : "C'est parti");
  }
  // ---------- Saisie rapide : plusieurs séries d'un coup, sans chrono, pendant ou après la séance ----------
  const quick = () => !!D().freeQuick;
  function addAll() {
    const f = get(), e = ex(f.id), now = Date.now();
    if (f.two) log2(f.n); else for (let i = 0; i < f.n; i++) (e.uni ? ["D", "G"] : [undefined]).forEach(side => f.log.push({ id: f.id, kg: f.kg, band: f.band || undefined, side, ...(e.hold ? { seconds: f.seconds } : { reps: f.reps }), at: now, b: now }));
    // Durée proposée : celle de votre dernière séance notée en saisie rapide.
    const last = Number(D().quickLength); if (!f.quick && LENGTHS.includes(last)) f.length = last;
    f.quick = true; f.restEnd = 0; f.screen = "menu";
  }
  const modes = () => `<div class="grid"><button data-fr="quick" data-v="0" aria-pressed="${!quick()}">En direct</button><button data-fr="quick" data-v="1" aria-pressed="${quick()}">Saisie rapide</button></div><p class="muted">${quick() ? "Notez vos séries en une fois, sans chrono." : "Chrono et repos à chaque série."}</p>`;
  function quickScreen() {
    if (get().from !== "menu" && !order.length) place(get().id);
    const f = get(), e = ex(f.id), last = past(e.id)[0], none = Loads.has(e) && !f.kg;
    const load = Loads.has(e) ? `<div><span class="muted">Charge${Loads.text(e, 1).slice(1).replace("kg", "").trim() ? ` (${Loads.text(e, 1).slice(2)})` : " (kg)"}</span>${stepper("kg", "charge", f.kg ? Loads.fr(f.kg) : "–")}</div>`
      : e.band && bandColors().length ? `<div><span class="muted">Élastique</span><select data-frv="band" aria-label="Élastique">${bandColors().map(c => `<option value="${esc(c)}" ${c === f.band ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>` : "";
    const amount = e.hold ? `<div><span class="muted">Durée (s)</span>${stepper("seconds", "durée", f.seconds)}</div>` : `<div><span class="muted">Répétitions${e.uni || e.sides || Session.perSide(e) ? " par côté" : ""}</span>${stepper("reps", "répétitions", f.reps)}</div>`;
    return `<div class="fr-top"><button class="link" data-fr="back">‹ ${f.from === "menu" ? "Retour" : "Liste des exercices"}</button></div>
      <div class="center"><div class="phase work">Saisie rapide</div><h1 class="fr-name">${e.name}</h1></div>
      ${Exercises.variantBar(e, "fr", false, true)}
      ${f.log.some(x => x.id === e.id) ? `<p class="center muted">Déjà noté : <b class="inline">${Session.inline(f.log.filter(x => x.id === e.id))}</b></p>` : last ? "" : Gym.first(e.id)}
      ${Gym.note(e)}${Cycle.line(e)}
      <div class="fr-inputs ${load ? "two" : ""}">${load}${amount}</div>
      <p class="muted center">Nombre de séries${e.uni ? " (droite et gauche)" : ""}</p><div class="fr-n">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button data-fr="count" data-v="${n}" aria-pressed="${f.n === n}">${n}</button>`).join("")}</div>
      <p class="muted center">Charge ou répétitions différentes ? Ajoutez une première ligne, puis une autre.</p>
      ${pair}${last ? history(e.id) : ""}
      <div class="stick"><button class="main big" data-fr="addall" ${none ? "disabled" : ""}>${none ? "Choisissez la charge" : `Ajouter ${f.n} série${f.n > 1 ? "s" : ""}`}</button></div>`;
  }
  function quickMenu() {
    const f = get(), x = f.log.at(-1), lot = f.log.filter(y => y.b && y.b === x.b);
    return `<div class="fr-top">${back("Quitter (séance gardée)", "home")}</div>
      <div class="center"><p><span class="ok">Ajouté</span></p><h1 class="fr-name">${x.ss ? `${ex(mate(x).id).name} + ` : ""}${ex(x.id).name}</h1>${[...new Set((lot.length ? lot : [x]).map(y => y.id))].map(id => `<p class="muted">${x.ss ? `${ex(id).name} : ` : ""}${Session.inline((lot.length ? lot : [x]).filter(y => y.id === id))}</p>`).join("")}</div>${Cycle.line(ex(x.id))}
      <button class="main big" data-fr="screen" data-v="pick">Exercice suivant</button>
      <button class="big" data-fr="again">${x.ss ? "Encore ce superset" : `Encore ${esc(ex(x.id).name)}`}</button>
      <button class="big" data-fr="screen" data-v="end">Terminer la séance</button>
      <h2>Cette séance</h2><div class="card">${Session.stats(f.log)}${Session.progress(f.log)}</div>
      <button data-fr="undo">Effacer le dernier ajout</button>`;
  }
  // Une séance notée après coup : l'heure et la durée réelles se choisissent ici, la récupération part de cette heure.
  const local = t => { const d = new Date(t); return `${Agenda.key(t)}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const LENGTHS = [15, 20, 30, 45, 60, 75, 90, 120];
  const when = f => !f.quick ? "" : `<div class="card"><b>Quand était la séance ?</b><label for="fr-end">Fin de la séance</label><input type="datetime-local" id="fr-end" data-frv="end" value="${local(f.endAt || Date.now())}" max="${local(Date.now())}">
      <p class="muted">Durée</p><div class="chips">${LENGTHS.map(m => `<button data-fr="length" data-v="${m}" aria-pressed="${f.length === m}">${m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ""}`}</button>`).join("")}</div></div>`;
  // ---------- Superset : deux exercices côte à côte, enregistrés ensemble ----------
  const slots = f => [f, f.two];
  function log2(times) {
    const f = get(), now = Date.now();
    for (let i = 0; i < times; i++) slots(f).forEach(t => { const e = ex(t.id); (e.uni ? ["D", "G"] : [undefined]).forEach(side => f.log.push({ id: t.id, kg: t.kg, band: t.band || undefined, side, ...(e.hold ? { seconds: t.seconds } : { reps: t.reps }), at: now, ss: now, ...(times > 1 || quick() ? { b: now } : {}) })); });
  }
  function duoScreen() {
    const f = get(), doing = f.doing, fast = quick() && !doing, none = slots(f).some(t => Loads.has(ex(t.id)) && !t.kg), rest = !doing && !fast && slots(f).some(t => Cycle.blocks(ex(t.id)));
    const column = (t, w) => { const e = ex(t.id), last = past(e.id)[0], here = f.log.filter(x => x.id === e.id), at = `data-w="${w}"`;
      const step = (k, label, shown) => `<span class="muted">${label}</span><div class="row stepper"><button data-fr="adj" ${at} data-k="${k}" data-d="-1" aria-label="Diminuer : ${label}, ${e.name}">−</button><b>${shown}</b><button data-fr="adj" ${at} data-k="${k}" data-d="1" aria-label="Augmenter : ${label}, ${e.name}">+</button></div>`;
      return `<div class="duo-col"><b class="duo-name">${e.name}</b>
        ${Loads.has(e) ? step("kg", Loads.text(e, 1).includes("haltère") ? "kg par haltère" : "kg", t.kg ? Loads.fr(t.kg) : "–") : e.band && bandColors().length ? `<span class="muted">Élastique</span><select data-frv="band" ${at} aria-label="Élastique, ${e.name}">${bandColors().map(c => `<option value="${esc(c)}" ${c === t.band ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>` : `<span class="muted">Charge</span><div class="duo-none">Poids du corps</div>`}
        ${e.hold ? step("seconds", "secondes", t.seconds) : step("reps", e.uni || e.sides || Session.perSide(e) ? "rép. par côté" : "répétitions", t.reps)}
        <div class="duo-last muted">${here.length ? `Cette séance<br>${Session.inline(here)}` : last ? `Dernière fois<br>${Session.inline(last.sets)}` : Gym.elsewhere(e.id) ? "Première fois dans cette salle" : "Première fois"}</div>
        ${doing ? "" : `<button class="mini-link" data-fr="unpair" ${at}>Retirer</button>`}</div>`; };
    return `${doing || fast ? "" : restBar()}<div class="fr-top">${doing ? "<span></span>" : `<button class="link" data-fr="back">‹ Retour</button>`}${fast ? "" : totalTag()}</div>
      <div class="center"><div class="phase work">${doing ? "Superset en cours" : "Superset"}</div>${doing ? `<div id="fr-time"></div>` : ""}</div>
      ${slots(f).some(t => Gym.tied(ex(t.id))) ? Gym.note(ex(slots(f).find(t => Gym.tied(ex(t.id))).id)) : ""}
      ${doing ? "" : slots(f).map(t => Cycle.line(ex(t.id))).join("")}
      <div class="duo">${column(f, 1)}${column(f.two, 2)}</div>
      ${fast ? `<p class="muted center">Nombre de séries de chaque</p><div class="fr-n">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button data-fr="count" data-v="${n}" aria-pressed="${f.n === n}">${n}</button>`).join("")}</div>` : `<p class="muted center">Enchaînez les deux, puis validez une seule fois. Le repos démarre après.</p>`}
      ${slots(f).map(t => `<details><summary>Consignes : ${ex(t.id).name}</summary><ul>${ex(t.id).how.map(h => `<li>${h}</li>`).join("")}</ul></details>`).join("")}
      <p class="se-pain">Douleur inhabituelle ou croissante : arrêtez.</p>
      <div class="stick">${doing ? `<button class="main big" data-fr="valid">Valider les deux</button><button data-fr="cancel">Annuler la série</button>`
        : rest ? `<button class="big" data-fr="force">Travailler quand même</button>`
        : `<button class="main big" data-fr="${fast ? "addall" : "go"}" ${none ? "disabled" : ""}>${none ? "Choisissez les deux charges" : fast ? `Ajouter ${f.n} série${f.n > 1 ? "s" : ""} de chaque` : "Démarrer le superset"}</button>`}</div>`;
  }
  const pair = `<button data-fr="pair">+ Ajouter un 2e exercice (superset)</button>`;
  function validate() {
    const f = get(), e = ex(f.id);
    if (f.two) log2(1); else
    f.log.push({ id: f.id, kg: f.kg, band: f.band || undefined, side: f.side || undefined, ...(e.hold ? { seconds: f.seconds } : { reps: f.reps }), at: Date.now() });
    f.doing = null; f.screen = "menu"; f.restEnd = Date.now() + Path.rest() * 1000; lastSecond = -1;
    Timer.audio(); wake(); Timer.beep(520, 0.3); Timer.say("Repos");
  }
  function endRest() { get().restEnd = 0; if (!get().doing) release(); Store.save(); }
  // Durée réelle : une longue interruption (application fermée) compte pour 10 minutes au plus.
  function spent(f, until) {
    let total = 0, before = f.started;
    f.log.forEach(x => { total += Math.min(x.at - before, 600000); before = x.at; });
    return (total + (until ? Math.min(until - before, 600000) : 0)) / 1000;
  }
  const minutes = f => Math.max(1, Math.round(spent(f) / 60));
  const totalTag = () => `<b class="total" aria-label="Durée de la séance">⏱ <span id="fr-total">${clock(spent(get(), Date.now()))}</span></b>`;
  // Progrès par rapport à la dernière fois, seulement quand la comparaison a un sens.
  function badge(id, sets) {
    const last = past(id)[0];
    if (!last) return "<em>1re fois</em>";
    const gains = (ex(id).uni ? ["D", "G"] : [null]).map(side => {
      const now = top(sets.filter(x => !side || x.side === side)), then = top(last.sets.filter(x => !side || x.side === side));
      if (!now || !then) return "";
      const kg = (Number(now.kg) || 0) - (Number(then.kg) || 0), n = (Number(now.reps || now.seconds) || 0) - (Number(then.reps || then.seconds) || 0);
      return kg > 0 ? `+${Loads.fr(kg)} kg` : !kg && n > 0 ? `+${n} ${now.seconds ? "s" : "rép."}` : "";
    });
    const text = gains.length < 2 || gains[0] === gains[1] ? gains[0] : gains.map((g, i) => g && `${i ? "G" : "D"} ${g}`).filter(Boolean).join(" · ");
    return text ? `<em class="up">${text}</em>` : "";
  }
  function save() {
    const f = get(), end = f.quick ? Math.min(Date.now(), f.endAt || Date.now()) : 0, long_ = f.quick ? f.length || minutes(f) : 0;
    if (f.quick) D().quickLength = f.length;
    if (f.quick) f.started = end - long_ * 60000;
    const entry = { title: "Séance libre", free: true, program: null, flemme: false, date: new Date(f.started).toISOString(), format: "free", minutes: long_ || minutes(f), interrupted: false, gym: Gym.current(),
      log: f.log.map(({ b, ...x }) => ({ ...x, at: f.quick ? (b ? end : Math.min(x.at, end)) : x.at })), rounds: 0, extra: 0, items: [...new Set(f.log.map(x => x.id))].map(id => { const x = f.log.filter(y => y.id === id).at(-1); return { id, kg: x.kg, band: x.band || null }; }), effort: f.effort, pain: f.pain };
    (D().sessions = D().sessions || []).push(entry);
    if (f.quick) D().sessions.sort((a, b) => a.date.localeCompare(b.date)); // séance notée après une plus récente
    D().free = null; Store.save(); release();
    go("history"); message = "Séance libre enregistrée."; render();
  }

  // ---------- Écrans ----------
  const help = open => `<details ${open ? "open" : ""}><summary>Comment ça marche ? (30 secondes)</summary>
    <p>1. Choisissez un exercice : vos dernières performances s'affichent.</p><p>2. Réglez la charge et les répétitions, puis « Démarrer la série ».</p>
    <p>3. « Valider la série » l'enregistre et lance 15 s de repos, à prolonger si besoin.</p><p>4. Pendant le repos, choisissez la suite : même exercice, un autre, ou terminer.</p><p>Tout est enregistré au fur et à mesure : vous pouvez fermer l'application et reprendre.</p></details>`;
  const available = () => Exercises.LIST.filter(e => !e.complex && (D().allGear || Exercises.usable(e)));
  function rows() {
    const row = g => `<button class="card fr-row" data-fr="choose" data-key="${g.key}"><b>${g.name}</b><span class="muted">${g.pick.muscles}<br>${g.gears}${g.all.some(Exercises.usable) ? "" : " · hors matériel"}</span>${Cycle.tag(g.pick)}</button>`;
    const quick = e => `<button class="card fr-row fr-recent" data-fr="choose" data-id="${e.id}"><b>${e.name}</b><span class="muted">${e.muscles}</span>${Cycle.tag(e)}</button>`;
    const recent = filtered() || query.trim() ? [] : recents(), list = pool(query);
    return `${recent.length ? `<h2>Récents</h2>${recent.map(quick).join("")}<h2>Tous</h2>` : ""}${list.map((g, i) => (zone !== "all" && i && list[i - 1].zone > g.zone ? "<h2>Sollicitent aussi cette zone</h2>" : "") + row(g)).join("")}`;
  }
  function library() {
    const n = get()?.log.length || 0, count = pool(query).length;
    const chips = (key, label, value, options) => `<div class="fr-chips"><span class="muted">${label}</span><div class="fr-line">${[["all", "Tout"], ...options].map(([v, t]) => `<button data-fr="filter" data-k="${key}" data-v="${v}" aria-pressed="${value === v}">${t}</button>`).join("")}</div></div>`;
    return `${restBar()}${get()?.pairing ? `<button class="link" data-fr="back">‹ Retour</button><h1>2e exercice</h1><p class="muted">À enchaîner avec : ${ex(get().id).name}.</p>` : n ? `<button class="link" data-fr="back">‹ Retour</button><h1>Changer d'exercice</h1><p class="muted">Séance en cours : ${n} série${n > 1 ? "s" : ""}.</p>`
        : `${back()}<h1>Séance libre</h1><p class="muted">Créez votre séance au fur et à mesure de votre entraînement.</p>${help(false)}`}${get()?.pairing ? "" : modes() + Gym.bar()}
      <label for="fr-search">Choisir un exercice</label><div class="fr-find"><input type="text" id="fr-search" value="${esc(query)}" placeholder="Curl, dos, haltères…" autocomplete="off"><button id="fr-clear" data-fr="clear" aria-label="Effacer la recherche" ${query ? "" : "hidden"}>✕</button></div>
      <div class="grid"><button data-fr="gear" data-v="0" aria-pressed="${!D().allGear}">Mon matériel</button><button data-fr="gear" data-v="1" aria-pressed="${!!D().allGear}">Tous (salle, prêt)</button></div>
      ${Cycle.strip(mus)}${chips("gear", "Matériel", gear, Exercises.GEAR)}${mus === "all" ? chips("zone", "Zone du corps", zone, Exercises.ZONES) : ""}${chips("cat", "Type", cat, Exercises.CATS.map(c => [c, c]))}
      <div class="row"><span class="muted"><span id="fr-count">${count}</span> exercice(s)</span>${filtered() ? `<button class="link" data-fr="reset">Effacer les filtres</button>` : ""}</div>
      <div id="fr-list">${rows()}</div>
      <div id="fr-none" ${count ? "hidden" : ""}><p class="muted">Aucun exercice trouvé${D().allGear ? "" : " avec votre matériel"}.</p>${D().allGear ? "" : `<button data-fr="gear" data-v="1">Chercher aussi hors de mon matériel</button>`}</div>`;
  }
  const stepper = (k, label, shown) => `<div class="row stepper"><button data-fr="adj" data-k="${k}" data-d="-1" aria-label="Diminuer : ${label}">−</button><b>${shown}</b><button data-fr="adj" data-k="${k}" data-d="1" aria-label="Augmenter : ${label}">+</button></div>`;
  // Conseil de charge (parcours « Progresser en salle »), affiché avant la première série de l'exercice.
  function tip(e, f) {
    const a = f.log.some(x => x.id === e.id) ? null : Path.advice(e.id);
    return a ? `<div class="card pa-tip"><b>${a.kg ? `Conseil : ${Loads.fr(a.kg)} kg × ${a.reps}` : `Conseil : ${a.reps} répétitions`}</b><span class="muted">${a.why}</span>${f.kg === (a.kg ?? f.kg) && f.reps === a.reps ? "" : `<button data-fr="advice">Appliquer</button>`}</div>` : "";
  }
  function setScreen() {
    if (get().two) return duoScreen();
    if (quick() && !get().doing) return quickScreen();
    if (get().from !== "menu" && !order.length) place(get().id); // après un redémarrage
    const f = get(), e = ex(f.id), doing = f.doing, n = f.log.filter(x => x.id === f.id && (!f.side || x.side === f.side)).length + 1;
    const last = past(e.id)[0];
    const load = Loads.has(e) ? `<div><span class="muted">Charge${Loads.text(e, 1).slice(1).replace("kg", "").trim() ? ` (${Loads.text(e, 1).slice(2)})` : " (kg)"}</span>${stepper("kg", "charge", f.kg ? Loads.fr(f.kg) : "–")}</div>`
      : e.band && bandColors().length ? `<div><span class="muted">Élastique</span><select data-frv="band" aria-label="Élastique">${bandColors().map(c => `<option value="${esc(c)}" ${c === f.band ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>` : "";
    const amount = e.hold ? `<div><span class="muted">Durée (s)</span>${stepper("seconds", "durée", f.seconds)}</div>` : `<div><span class="muted">Répétitions${e.sides || Session.perSide(e) && !e.uni ? " par côté" : ""}</span>${stepper("reps", "répétitions", f.reps)}</div>`;
    const plan = doing ? `Prévu : ${e.hold ? `${doing.seconds} s` : `${doing.reps} rép.`}${doing.kg ? ` à ${Loads.fr(doing.kg)} kg` : ""}` : "";
    return `${doing ? "" : restBar()}<div class="fr-top">${doing ? "<span></span>" : `<button class="link" data-fr="back">‹ ${f.from === "menu" ? "Retour" : "Liste des exercices"}</button>`}${totalTag()}</div>
      ${doing || f.from === "menu" ? "" : `<div class="ex-nav"><button data-fr="move" data-v="-1" ${pos > 0 ? "" : "disabled"}>‹ Précédent</button><span class="muted">${pos + 1} / ${order.length}</span><button data-fr="move" data-v="1" ${pos < order.length - 1 ? "" : "disabled"}>Suivant ›</button></div>`}
      <div class="center"><div class="phase work">${doing ? "Série en cours" : `Série ${n}`}</div><h1 class="fr-name">${e.name}</h1>${doing ? `<div id="fr-time"></div><p class="muted">${plan}</p>` : ""}</div>
      ${Exercises.variantBar(e, "fr", !!doing, true)}
      ${e.uni ? `<div class="grid">${["D", "G"].map(v => `<button data-fr="side" data-v="${v}" aria-pressed="${f.side === v}" ${doing ? "disabled" : ""}>${SIDE[v]}</button>`).join("")}</div>` : ""}
      ${doing ? "" : f.log.some(x => x.id === e.id) ? `<p class="center muted">Cette séance : <b class="inline">${Session.inline(f.log.filter(x => x.id === e.id))}</b></p>` : last ? "" : Gym.first(e.id) || `<p class="center muted">Première réalisation : créez votre référence.</p>`}
      ${Gym.note(e)}${Cycle.line(e)}${doing ? "" : tip(e, f)}
      <div class="fr-inputs ${load ? "two" : ""}">${load}${amount}</div>
      <div class="fr-anim">${Exercises.viewButtons("fr", e)}${Exercises.stage(e, "fr", f.side)}<div id="fr-label" class="muted center"></div></div>
      ${doing ? "" : pair}${doing || !last ? "" : history(e.id)}
      <details><summary>Consignes</summary><ul>${e.how.map(h => `<li>${h}</li>`).join("")}</ul><p><b>Respiration :</b> ${e.breath}</p><p><b>Posture :</b> ${e.posture}</p></details>
      <p class="se-pain">Douleur inhabituelle ou croissante : arrêtez.</p>
      <div class="stick">${doing ? `<button class="main big" data-fr="valid">Valider la série</button><button data-fr="cancel">Annuler la série</button>` : `${!doing && Cycle.blocks(e) ? `<button class="big" data-fr="force">Travailler quand même</button>` : `<button class="main big" data-fr="go" ${Loads.has(e) && !f.kg ? "disabled" : ""}>${Loads.has(e) && !f.kg ? "Choisissez la charge" : "Démarrer la série"}</button>`}`}</div>`;
  }
  const left = () => Math.max(0, Math.ceil(((get()?.restEnd || 0) - Date.now()) / 1000));
  // Rappel du repos quand on prépare déjà la suite.
  const restBar = () => get()?.restEnd && left() ? `<div class="fr-bar" id="fr-bar"><span>Repos</span><b id="fr-rest">${clock(left())}</b></div>` : "";
  const mate = x => get().log.find(y => y.ss === x.ss && y.id !== x.id) || x;
  function menuScreen() {
    const f = get(), x = f.log.at(-1);
    if (!x) return library();
    if (quick()) return quickMenu();
    const e = ex(x.id), next = e.uni ? (x.side === "D" ? "G" : "D") : null;
    const resting = f.restEnd && left();
    return `<div class="fr-top">${back("Quitter (séance gardée)", "home")}${totalTag()}</div>
      <div class="center"><div class="phase rest">${resting ? "Repos" : "Repos terminé"}</div><div id="fr-time" class="rest">${clock(left())}</div>
      <p class="muted"><span class="ok">Série enregistrée</span> · ${x.ss ? `${ex(mate(x).id).name} + ${e.name}` : `${e.name} · ${text(x)}`}</p></div>${x.ss ? Cycle.line(ex(mate(x).id)) : ""}${Cycle.line(e)}
      <div class="fr-three"><button data-fr="add" data-v="15">+ 15 s</button><button data-fr="add" data-v="30">+ 30 s</button><button data-fr="skip" ${resting ? "" : "disabled"}>Passer</button></div>
      <details class="fr-rest" ${restOpen ? "open" : ""}><summary>Repos après chaque série : ${long(Path.rest())}</summary><div class="chips">${[15, 30, 45, 60, 90, 120, 180].map(v => `<button data-fr="restset" data-v="${v}" aria-pressed="${Path.rest() === v}">${long(v)}</button>`).join("")}</div></details>
      <h2>La suite</h2>
      <button class="main big" data-fr="again">${x.ss ? "Refaire le superset" : "Refaire le même exercice"}<small>${x.ss ? `${ex(mate(x).id).name} + ` : ""}${e.name}${next && !x.ss ? ` · ${SIDE[next].toLowerCase()}` : ""}</small></button>
      <button class="big" data-fr="screen" data-v="pick">Changer d'exercice</button>
      <button class="big" data-fr="screen" data-v="end">Terminer la séance</button>
      <h2>Cette séance</h2><div class="card">${Session.stats(f.log)}${Session.progress(f.log)}</div>
      <button data-fr="undo">Effacer la dernière série</button>`;
  }
  function endScreen() {
    const f = get();
    const choice = (key, list) => `<div class="grid">${list.map((t, i) => `<button data-fr="note" data-k="${key}" data-v="${i}" aria-pressed="${f[key] === i}">${t}</button>`).join("")}</div>`;
    return `<button class="link" data-fr="back">‹ Retour</button><h1>Bilan de la séance</h1>
      <div class="card">${Session.stats(f.log, f.quick ? "" : `${minutes(f)} min`)}</div>${when(f)}${Gym.list().length ? Gym.bar() : ""}
      <div class="card">${Session.summary(f.log, badge)}</div>
      <p class="muted">À droite : votre progrès par rapport à la dernière fois.</p>
      <p><b>Effort ressenti</b></p>${choice("effort", EFFORT)}
      <p><b>Douleur</b></p>${choice("pain", PAIN)}
      ${f.pain >= 2 ? `<div class="warn">Si la douleur est inhabituelle, augmente ou persiste, ne reprenez pas avant un avis médical.</div>` : ""}
      <button class="main big" data-fr="save" ${f.quick && !f.length ? "disabled" : ""}>${f.quick && !f.length ? "Choisissez la durée" : "Enregistrer la séance"}</button>
      <button data-fr="screen" data-v="menu">Continuer la séance</button>
      <button data-fr="discard">Ne pas enregistrer</button>`;
  }
  function page() {
    const f = get();
    if (!f || f.screen === "pick" || (!f.id && f.screen === "set")) return library();
    if (f.screen === "rest") f.screen = "menu"; // séance commencée avec la version 37
    if (f.restEnd && f.restEnd <= Date.now()) endRest();
    if ((f.screen === "menu" || f.screen === "end") && !f.log.length) { f.screen = "pick"; return library(); }
    return { set: setScreen, menu: menuScreen, end: endScreen }[f.screen]();
  }
  function card() {
    const n = get()?.log.length || 0;
    return active() ? `<button class="card hi" data-go="free"><b>Séance libre en cours</b><span class="muted">${n} série${n > 1 ? "s" : ""} enregistrée${n > 1 ? "s" : ""} · touchez pour reprendre</span></button>`
      : `<button class="card" data-go="free"><b>Séance libre</b><span class="muted">Créez votre séance au fur et à mesure de votre entraînement.</span></button>`;
  }

  // ---------- Actions ----------
  function click(d) {
    const a = d.fr, f = get(), y = scrollY;
    let top_ = false;
    if (a === "more") more = more === d.id ? null : d.id;
    else if (a === "filter") { if (d.k === "mus") { mus = d.v; zone = "all"; } else if (d.k === "gear") gear = d.v; else if (d.k === "zone") zone = d.v; else cat = d.v; }
    else if (a === "reset") reset();
    else if (a === "gear") D().allGear = d.v === "1";
    else if (a === "quick") { D().freeQuick = d.v === "1"; if (f && f.restEnd) endRest(); }
    else if (a === "clear") query = "";
    else if (a === "choose") { Timer.audio(); listY = y; const id = d.id || pool(query).find(g => g.key === d.key).pick.id; if (f?.pairing) { if (id !== f.id) f.two = preset(id); f.pairing = false; f.screen = "set"; f.from = "menu"; Store.save(); render(); return scrollTo(0, 0); } openedId = Exercises.famKey(ex(id)); choose(id); get().from = "pick"; place(id); top_ = true; }
    else if (!f) return;
    else if (a === "back") {
      if (f.pairing) { f.pairing = false; f.screen = "set"; Store.save(); render(); return scrollTo(0, 0); }
      if (f.two && !f.log.length) { f.two = null; f.from = "pick"; Store.save(); render(); return scrollTo(0, 0); }
      // Un écran en arrière : fiche → liste ou repos, liste → repos, bilan → repos.
      const list = f.screen === "set" && f.from !== "menu", id = Exercises.famKey(ex(f.id));
      f.doing = null; f.screen = list ? "pick" : "menu"; Store.save(); render();
      if (!list) return scrollTo(0, 0);
      // Même endroit de la liste, ou dernier exercice consulté.
      if (id === openedId) scrollTo(0, listY); else (document.querySelector(`.fr-row:not(.fr-recent):not([hidden])[data-key="${id}"]`) || document.body).scrollIntoView({ block: "center" });
      return;
    }
    else if (a === "move") { const id = order[pos + Number(d.v)]; if (id) { choose(id); pos += Number(d.v); } top_ = true; }
    else if (a === "screen") { if (d.v === "pick") query = ""; f.screen = d.v; f.doing = null; if (d.v === "end") endRest(); top_ = true; }
    else if (a === "variant") { choose(d.id); if (pos >= 0) order[pos] = d.id; }
    else if (a === "side") fill(f.id, d.v);
    else if (a === "view") Exercises.setView(d.v);
    else if (a === "adj") {
      const n = Number(d.d), t = d.w === "2" ? f.two : f, e = ex(t.id);
      if (d.k === "reps") t.reps = Math.min(100, Math.max(1, t.reps + n));
      else if (d.k === "seconds") t.seconds = Math.min(600, Math.max(5, t.seconds + 5 * n));
      else {
        const list = Loads.list(e, D().allGear);
        t.kg = !t.kg ? list[0] ?? null : (n > 0 ? list.find(w => w > t.kg) : list.filter(w => w < t.kg).at(-1)) ?? t.kg;
      }
    }
    else if (a === "restset") { const v = Number(d.v); if (f.restEnd && left()) f.restEnd += (v - Path.rest()) * 1000; D().freeRest = v; restOpen = false; Store.save(); const y = scrollY; render(); return scrollTo(0, y); }
    else if (a === "advice") { const x = Path.advice(f.id); if (x) { if (x.kg) f.kg = x.kg; f.reps = x.reps; } Store.save(); const y = scrollY; render(); return scrollTo(0, y); }
    else if (a === "force") { f.force = [...(f.force || []), ...slots(f).filter(Boolean).flatMap(t => Cycle.mains(ex(t.id)))]; Store.save(); const y = scrollY; render(); return scrollTo(0, y); }
    else if (a === "go") { startSet(); top_ = true; }
    else if (a === "cancel") { f.doing = null; release(); Timer.hush(); }
    else if (a === "valid") { validate(); top_ = true; }
    else if (a === "add") { f.restEnd = Math.max(f.restEnd, Date.now()) + Number(d.v) * 1000; lastSecond = -1; Timer.audio(); wake(); }
    else if (a === "skip") { endRest(); top_ = true; }
    else if (a === "again") { const x = f.log.at(-1); fill(x.id, ex(x.id).uni ? (x.side === "D" ? "G" : "D") : null); if (quick()) f.n = 1; { const other = x.ss && f.log.find(y => y.ss === x.ss && y.id !== x.id)?.id; if (other) { const n = f.n; fill(other); f.two = preset(x.id); f.n = n; } } f.from = "menu"; more = null; top_ = true; }
    else if (a === "undo") { const l_ = f.log.at(-1), b = l_?.b || l_?.ss; if (!confirm(b ? "Effacer le dernier ajout ?" : "Effacer la dernière série enregistrée ?")) return; if (b) f.log = f.log.filter(x => (x.b || x.ss) !== b); else f.log.pop(); endRest(); if (!f.log.length) f.screen = "pick"; }
    else if (a === "pair") { f.pairing = true; f.screen = "pick"; query = ""; top_ = true; }
    else if (a === "unpair") { if (d.w === "1") Object.assign(f, f.two); f.two = null; }
    else if (a === "count") f.n = Number(d.v);
    else if (a === "length") f.length = Number(d.v);
    else if (a === "addall") { addAll(); top_ = true; }
    else if (a === "note") f[d.k] = Number(d.v);
    else if (a === "save") return save();
    else if (a === "discard") { if (!confirm("Supprimer cette séance ?")) return; D().free = null; release(); Store.save(); return go("home"); }
    Store.save(); render(); scrollTo(0, top_ ? 0 : y);
  }
  function change(t) {
    if (get() && t.dataset.frv === "end") { const v = new Date(t.value).getTime(); if (v) get().endAt = Math.min(v, Date.now()); return Store.save(); }
    if (get() && t.dataset.frv === "band") { (t.dataset.w === "2" ? get().two : get()).band = t.value; Store.save(); }
  }
  document.addEventListener("input", e => {
    if (e.target.id !== "fr-search") return;
    query = e.target.value;
    document.getElementById("fr-list").innerHTML = rows();
    document.getElementById("fr-clear").hidden = !query;
    const n = pool(query).length;
    document.getElementById("fr-count").textContent = n; document.getElementById("fr-none").hidden = n > 0;
  });

  // ---------- Temps ----------
  function tick() {
    const f = get();
    if (!f) return;
    const el = document.getElementById("fr-time"), all = document.getElementById("fr-total");
    if (all) all.textContent = clock(spent(f, Date.now()));
    if (f.restEnd && !f.doing) {
      const n = Math.ceil((f.restEnd - Date.now()) / 1000), bar = document.getElementById("fr-rest");
      if (n <= 0) {
        Timer.beep(1100, 0.4); endRest();
        // On ne redessine que l'écran de repos : une recherche en cours n'est pas interrompue.
        if (view === "free" && f.screen === "menu") { const y = scrollY; render(); scrollTo(0, y); }
        else if (bar) document.getElementById("fr-bar").innerHTML = "<span>Repos terminé</span>";
        return;
      }
      if (n !== lastSecond) { lastSecond = n; if (n <= 3) Timer.beep(); }
      if (el && f.screen === "menu") el.textContent = clock(n);
      if (bar) bar.textContent = clock(n);
    } else if (f.doing) {
      const spent = (Date.now() - f.doing.at) / 1000;
      if (!ex(f.id).hold || f.two) { if (el) el.textContent = clock(spent); return; }
      // Maintien : 5 s pour se placer, puis décompte avec bips sur les 3 dernières secondes.
      const left = Math.ceil(f.seconds + 5 - spent);
      if (left !== lastSecond) {
        lastSecond = left;
        if (left > f.seconds && left - f.seconds <= 3) Timer.beep();
        else if (left === f.seconds) { Timer.beep(1100, 0.4); Timer.say("Tenez"); }
        else if (left > 0 && left <= 3) Timer.beep();
        else if (left === 0) { Timer.beep(1320, 0.6); Timer.say("Terminé, validez la série"); }
      }
      if (el) el.textContent = left > f.seconds ? `Prêt ${left - f.seconds}` : clock(Math.max(0, left));
    }
  }
  function draw() {
    document.querySelectorAll(".fr-line").forEach(l => { const b = l.querySelector("[aria-pressed=true]"); if (b) l.scrollLeft = b.offsetLeft - l.offsetLeft - (l.clientWidth - b.offsetWidth) / 2; });
    figure();
  }
  function figure() {
    const el = document.querySelector("#fr-svg,#fr-3d");
    if (el) Exercises.show(ex(el.dataset.ex), "fr", phase);
  }
  function loop(time) {
    requestAnimationFrame(loop); // d'abord : une erreur de dessin n'arrête pas la suite
    const dt = previous ? Math.min(100, time - previous) : 0;
    previous = time;
    const el = document.querySelector("#fr-svg,#fr-3d");
    if (el) { phase = (phase + dt / Exercises.cycle(ex(el.dataset.ex))) % 1; figure(); }
  }
  requestAnimationFrame(loop);
  document.addEventListener("cam", figure);
  setInterval(tick, 100);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && get() && (get().restEnd || get().doing)) { Timer.audio(); wake(); tick(); } });

  return { regym, muscle, badge, open, page, card, click, change, draw, history, active };
})();
