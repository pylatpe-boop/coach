// Onglets « Aujourd'hui » et « Progrès ».
const Dashboard = (() => {
  const DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const EFFORT = ["Facile", "Modéré", "Soutenu", "Dur", "Maximal"], PAIN = ["Aucune", "Légère", "Modérée", "Forte"];
  const sessions = () => D().sessions || [];
  const body = () => D().body || [];
  const num = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return Number.isFinite(n) ? n : null; };
  const fr = n => String(Math.round(n * 10) / 10).replace(".", ",");
  const signed = n => `${n > 0 ? "+" : ""}${fr(n)}`;
  const monday = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
  const weeksAgo = k => { const d = monday(new Date()); d.setDate(d.getDate() - 7 * k); return d; };
  const inWeek = k => sessions().filter(s => monday(s.date).getTime() === weeksAgo(k).getTime()).length;
  const target = () => Number(D().availability.sessions) || 0;
  // Semaines consécutives où l'objectif est atteint (la semaine en cours compte dès qu'il l'est).
  function streak() {
    let n = 0;
    for (let k = inWeek(0) >= target() ? 0 : 1; k < 104 && inWeek(k) >= target(); k++) n++;
    return n;
  }

  function addMeasure(weight, waist) {
    const list = (D().body = body()), day = new Date().toDateString();
    let row = list.find(m => new Date(m.date).toDateString() === day);
    if (!row) list.push(row = { date: new Date().toISOString() });
    if (weight) row.weight = weight;
    if (waist) row.waist = waist;
  }

  function week() {
    if (!target()) return `<button class="card" data-go="availability"><b>Objectif de la semaine</b><span class="muted">Choisissez vos jours et le nombre de séances</span></button>`;
    const done = inWeek(0), s = streak();
    return `<div class="card"><b>Cette semaine : ${done} sur ${target()}</b><div class="bar"><i style="width:${Math.min(100, 100 * done / target())}%"></i></div>
      <span class="muted">${done >= target() ? "Objectif atteint." : `Encore ${target() - done} séance(s).`}${s ? ` ${s} semaine(s) d'affilée.` : ""}</span></div>`;
  }

  function today() {
    if (Session.inProgress() || Session.active()) return `<div class="card hi"><b>Séance en cours</b><button class="main" data-go="session">${Session.inProgress() ? "Reprendre" : "Terminer le bilan"}</button></div>`;
    const done = sessions().some(s => new Date(s.date).toDateString() === new Date().toDateString()), plan = Agenda.planned();
    const last = sessions().at(-1), pain = last && last.pain >= 2 ? `<div class="warn">Douleur ${PAIN[last.pain].toLowerCase()} à la dernière séance. Si elle persiste, augmente ou est inhabituelle, reposez-vous et demandez un avis médical.</div>` : "";
    const other = `<button class="link" data-ag="menu">Choisir une autre séance ›</button>`;
    const empty = (title, text, strong = true) => `<div class="card hi"><b>${title}</b><span class="muted">${text}</span>${pain}<button class="${strong ? "main" : ""} big" data-ag="menu">${done ? "Faire une autre séance" : "Démarrer"}</button><button data-ag="plan">Planifier une séance</button></div>`;
    if (done && Path.active()) return Path.card(true, pain);
    if (done && Cycle.on()) return Cycle.card({ lead: true, done, pain });
    if (done) return empty("Séance du jour faite", "Bravo. Le repos fait aussi partie de l'entraînement.", false);
    // 1. Une séance planifiée pour aujourd'hui.
    if (plan) { const r = Agenda.resolve(plan.ref); return `<div class="card hi"><b>Ma séance du jour</b><p>${esc(r.title)}</p><span class="muted">${esc(r.sub)}</span>${pain}
      <button class="main big" data-ag="go">Démarrer</button><div class="row"><button data-ag="look">Aperçu</button><button data-ag="drop" data-v="${plan.date}">Annuler</button></div>${other}</div>`; }
    // 2. Un parcours choisi, puis un programme en cours.
    if (Path.active()) return Path.card(false, pain);
    if (Program.next()) return Program.today() + other;
    // 3. Le cycle musculaire, s'il est activé, puis un objectif principal coché dans Profil > Objectifs. Le nombre de séances par semaine ne suffit pas.
    if (Cycle.on()) return Cycle.card({ lead: true, pain });
    // Rien de choisi et aucune séance faite : on guide au lieu de proposer une séance au hasard.
    if (!sessions().length) return Path.invite();
    if (!asList(D().goals.main).length) return empty("Prêt à vous entraîner ?", "Choisissez votre séance au moment de commencer, ou planifiez-la.");
    const days = asList(D().availability.days), now = new Date().getDay();
    if (days.length && !days.includes(DAYS[now])) {
      let next = ""; for (let k = 1; k <= 7 && !next; k++) if (days.includes(DAYS[(now + k) % 7])) next = DAYS[(now + k) % 7];
      return empty("Repos prévu aujourd'hui", `Prochaine séance : ${next.toLowerCase()}.`, false);
    }
    const p = Session.proposal();
    if (!p.names.length) return empty("Prêt à vous entraîner ?", "Choisissez votre séance.");
    return `<div class="card hi"><b>Ma séance du jour</b><span class="muted">${p.format} · environ ${p.minutes} min</span><p class="muted">${p.names.join(" · ")}</p>${pain}
      <button class="main big" data-db="start">Démarrer</button><div class="row"><button data-db="preview">Aperçu</button><button data-go="session">Modifier</button></div>${other}</div>`;
  }

  const total = s => (s.log || []).reduce((t, x) => t + (Number(x.reps) || 0), 0);
  const volume = s => (s.log || []).reduce((t, x) => t + (Number(x.reps) || 0) * (Number(x.kg) || 0), 0);
  function lastCard() {
    const list = sessions(), s = list.at(-1);
    if (!s) return `<div class="card"><b>Dernière séance</b><span class="muted">Votre bilan apparaîtra après la première séance.</span></div>`;
    const prev = list.slice(0, -1).reverse().find(x => x.format === s.format);
    const compare = (label, f, unit) => f(s) ? `<p>${label} : <b class="inline">${fr(f(s))}${unit}</b>${prev && f(prev) ? ` <span class="muted">(${signed(f(s) - f(prev))})</span>` : ""}</p>` : "";
    return `<div class="card"><b>Dernière séance · ${fmt(s.date)}</b><span class="muted">${Number(s.minutes)} min · Effort : ${EFFORT[s.effort] || "non noté"} · Douleur : ${PAIN[s.pain] || "non notée"}</span>
      ${s.format === "amrap" ? `<p>${Number(s.rounds)} tours + ${Number(s.extra)} répétitions</p>` : compare("Répétitions", total, "") + compare("Charge totale soulevée", volume, " kg")}
      ${prev ? `<span class="muted">Écart avec la séance précédente du même format.</span>` : ""}</div>`;
  }

  const points = key => body().filter(m => num(m[key]) !== null).map(m => ({ date: m.date, v: num(m[key]) }));
  function change(key, unit) {
    const p = points(key);
    if (!p.length) return "non renseigné";
    return `${fr(p.at(-1).v)} ${unit}${p.length > 1 ? ` (${signed(p.at(-1).v - p[0].v)} depuis le ${fmt(p[0].date)})` : ""}`;
  }
  function chart(key, unit) {
    const p = points(key).slice(-30);
    if (p.length < 2) return `<p class="muted">La courbe apparaît à partir de deux mesures, à des jours différents.</p>`;
    const vs = p.map(x => x.v), lo = Math.min(...vs) - .5, hi = Math.max(...vs) + .5;
    const t0 = Date.parse(p[0].date), span = Date.parse(p.at(-1).date) - t0 || 1;
    const xy = p.map(x => [40 + 250 * (Date.parse(x.date) - t0) / span, 15 + 100 * (hi - x.v) / (hi - lo)]);
    return `<svg viewBox="0 0 300 140" role="img" aria-label="Évolution (${unit})"><g stroke="#303036"><path d="M40 15H290M40 115H290"/></g>
      <polyline fill="none" stroke="#ff3a47" stroke-width="3" points="${xy.map(a => a.map(n => n.toFixed(1)).join(",")).join(" ")}"/>${xy.map(a => `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="3.5" fill="#ff3a47"/>`).join("")}
      <g fill="#aaaab0" font-size="11"><text x="0" y="19">${fr(hi)}</text><text x="0" y="119">${fr(lo)}</text><text x="40" y="134">${fmt(p[0].date)}</text><text x="290" y="134" text-anchor="end">${fmt(p.at(-1).date)}</text></g></svg>`;
  }

  // Complexe de la flemme : 5 tours de 45 s / 15 s avec une seule kettlebell.
  const STATES = ["En forme", "Normal", "Fatigué", "Douleur"];
  let state = 1, chosen = null, rounds = 5, counts = true;
  const kbs = () => Object.entries(Equipment.get().kettlebells).filter(([, n]) => Number(n) > 0).map(([w]) => Number(w)).sort((a, b) => a - b);
  const flemmes = () => sessions().filter(s => s.flemme);
  const kgOf = s => Number(s.log?.[0]?.kg || s.items?.[0]?.kg) || null;
  // Proposition : plus lourd après 2 séances faciles sans douleur ; plus léger si douleur, effort maximal ou fatigue.
  function suggest() {
    const list = kbs(), done = flemmes(), last = done.at(-1), prev = done.at(-2);
    const near = w => { let i = list.findIndex(x => x >= w); return i < 0 ? list.length - 1 : i; };
    let i = last && kgOf(last) ? near(kgOf(last)) : 0, why = last ? "Même charge que la dernière fois." : "Première séance : choisissez votre kettlebell.";
    const easy = s => s && s.effort === 0 && s.pain === 0 && !s.interrupted;
    if (last && last.pain >= 2) { i--; why = "Plus léger : douleur à la dernière séance."; }
    else if (last && last.effort === 4) { i--; why = "Plus léger : dernier effort maximal."; }
    else if (easy(last) && easy(prev) && kgOf(last) === kgOf(prev) && i < list.length - 1) { i++; why = "Plus lourd : deux séances faciles sans douleur."; }
    if (state >= 2) { const cap = last && kgOf(last) ? near(kgOf(last)) - 1 : 0; i = Math.min(i, cap); why = state === 3 ? "Charge allégée à cause de la douleur." : "Charge allégée : vous êtes fatigué."; }
    return { kg: list[Math.max(0, i)], why };
  }
  function flemme() {
    const head = `${viaRoutes ? back("Retour", "routes") : back()}<h1>Complexe de la flemme</h1>`;
    if (Session.active()) return `${head}<p>Une séance est déjà en cours.</p><button class="main" data-go="session">La reprendre</button>`;
    if (!kbs().length) return `${head}<p>Ajoutez d'abord une kettlebell à votre matériel.</p><button class="main" data-go="equipment">Ouvrir « Matériel »</button>`;
    const s = suggest(), kg = kbs().includes(chosen) ? chosen : s.kg, n = Program.next();
    const link = n && !n.finished ? `<p><b>Programme</b></p><div class="grid"><button data-db="counts" data-v="1" aria-pressed="${counts}">Remplace la séance ${n.day.key}</button><button data-db="counts" data-v="0" aria-pressed="${!counts}">En bonus</button></div>` : "";
    return `${head}<p class="muted">45 s d'effort, 15 s de repos. En boucle : curl à deux mains, overshoulder droite, overshoulder gauche, pull-over.</p>
      <p><b>Comment vous sentez-vous ?</b></p><div class="grid">${STATES.map((t, i) => `<button data-db="state" data-v="${i}" aria-pressed="${state === i}">${t}</button>`).join("")}</div>
      ${state === 3 ? `<div class="warn">Si la douleur est inhabituelle, augmente ou persiste, ne faites pas la séance et demandez un avis médical.</div>` : ""}
      <p><b>Kettlebell</b></p><select id="fl-kg" data-fl="kg" aria-label="Kettlebell">${kbs().map(w => `<option value="${w}" ${w === kg ? "selected" : ""}>${w} kg${w === s.kg ? " (proposée)" : ""}</option>`).join("")}</select>
      <p class="muted">${s.why}</p>
      <p><b>Nombre de tours</b></p><div class="row stepper"><button data-db="rounds" data-v="-1" aria-label="Un tour de moins">−</button><b>${rounds}</b><button data-db="rounds" data-v="1" aria-label="Un tour de plus">+</button></div>
      ${link}
      ${Session.toggles(true)}
      <button data-db="peek">Aperçu de la séance</button>
      <button class="main" data-db="flemme">Démarrer (${rounds} min)</button>`;
  }
  const flemmeCard = () => `<button class="card" data-go="flemme"><b>Complexe de la flemme</b><span class="muted">${kbs().length ? `5 min · kettlebell proposée : ${suggest().kg} kg` : "Ajoutez une kettlebell dans « Matériel »"}</span></button>`;

  // La semaine : un rond par jour, plein si une séance a été faite.
  function weekCard() {
    const goal = target(), done = inWeek(0), start = monday(new Date()).getTime(), today = (new Date().getDay() + 6) % 7, s = streak();
    const last = sessions().map(volume).filter(v => v > 0).at(-1);
    const start_ = new Date(start), plans = Agenda.days(), at = i => { const x = new Date(start_); x.setDate(x.getDate() + i); return Agenda.key(x); };
    return `<button class="card weekly" data-ag="cal"><b>Ma semaine<em>Calendrier ›</em></b><span class="days">${["L", "M", "M", "J", "V", "S", "D"].map((t, i) => `<i class="${Agenda.kind(at(i))} ${i === today ? "now" : ""} ${plans.includes(at(i)) && !Agenda.kind(at(i)) ? "plan" : ""}">${t}</i>`).join("")}</span>
      <span class="muted">${goal ? `${done} séance${done > 1 ? "s" : ""} sur ${goal}${done >= goal ? " · objectif atteint" : ""}` : `${done} séance${done > 1 ? "s" : ""} cette semaine`}${goal && s > 1 ? ` · ${s} semaines d'affilée` : ""}${last ? `<br>Dernière séance chargée : ${fr(last)} kg soulevés` : ""}</span></button>
      ${goal ? "" : `<button class="link" data-go="availability">Choisir un objectif par semaine ›</button>`}`;
  }
  const askName = () => firstname() || D().noName ? "" : `<div class="card"><label for="home-name"><b>Comment vous appelez-vous ?</b></label><input type="text" id="home-name" maxlength="20" autocomplete="given-name" placeholder="Prénom">
    <div class="row"><button data-db="noname">Non merci</button><button class="main" data-db="name">Enregistrer</button></div></div>`;

  // Accueil : le mot du coach, la séance du jour, la semaine.
  function home() {
    const main = today();
    return `${Coach.greeting()}
      ${askName()}
      ${Free.active() ? Free.card() : ""}${main}
      ${main.includes("cy-home") ? "" : Cycle.card()}
      ${Agenda.upcoming()}
      ${weekCard()}
      ${Challenge.card()}${Settings.reminder()}`;
  }

  function records() {
    const best = {};
    sessions().forEach(s => (s.log || []).forEach(x => {
      const key = Gym.list().length && Gym.tied(Exercises.LIST.find(e => e.id === x.id)) ? `${x.id}|${Gym.place(s) || ""}` : x.id, b = (best[key] = best[key] || {});
      ["reps", "kg", "seconds"].forEach(k => { if (Number(x[k]) > (b[k] || 0)) b[k] = Number(x[k]); });
    }));
    const rows = Object.entries(best).map(([key, b]) => { const [id, gym] = key.split("|"); return [Exercises.LIST.find(e => e.id === id), b, gym === undefined ? "" : ` · ${esc(Gym.label(gym))}`]; }).filter(r => r[0])
      .sort((a, b) => a[0].name.localeCompare(b[0].name, "fr"));
    if (!rows.length) return `<p class="muted">Vos records apparaîtront après vos séances.</p>`;
    return `<div class="card">${rows.map(([e, b, g]) => `<p>${e.name}${g}<br><span class="muted">${[b.kg ? `${fr(b.kg)} kg` : "", b.reps ? `${b.reps} rép.` : "", b.seconds ? `${b.seconds} s` : ""].filter(Boolean).join(" · ")}</span></p>`).join("")}</div>`;
  }

  function progress() {
    const counts = Array.from({ length: 8 }, (_, i) => inWeek(7 - i)), max = Math.max(target(), ...counts, 1);
    const last = key => points(key).at(-1)?.v ?? (key === "weight" ? num(D().identity.weight) : null);
    const w = last("weight"), tenths = w === null ? null : Math.round(w * 10), waist = last("waist");
    const opts = (from, to, sel, text = v => v) => `<option value="">Choisir</option>` + Array.from({ length: to - from + 1 }, (_, i) => from + i).map(v => `<option value="${v}" ${v === sel ? "selected" : ""}>${text(v)}</option>`).join("");
    return `<h1>Progrès</h1>
      <h2>Nouvelle mesure</h2>
      <div class="card"><p><b>Poids</b></p><div class="row"><select id="m-int" aria-label="Kilos">${opts(30, 220, tenths === null ? null : Math.floor(tenths / 10))}</select><select id="m-dec" aria-label="Centaines de grammes">${opts(0, 9, tenths === null ? 0 : tenths % 10, v => `,${v} kg`)}</select></div>
      <p><b>Tour de taille (facultatif)</b></p><select id="m-waist" aria-label="Tour de taille">${opts(50, 180, waist === null ? null : Math.round(waist), v => `${v} cm`)}</select>
      <button class="main" data-db="measure">Enregistrer la mesure</button></div>
      <h2>Poids</h2><div class="card">${chart("weight", "kg")}<span class="muted">${change("weight", "kg")}</span></div>
      <h2>Tour de taille</h2><div class="card">${chart("waist", "cm")}<span class="muted">${change("waist", "cm")}</span></div>
      <h2>Séances sur 8 semaines</h2><div class="card"><div class="weeks">${counts.map((c, i) => `<div><span>${c}</span><i style="height:${Math.round(60 * c / max) + 2}px"></i><small>${weeksAgo(7 - i).getDate()}/${weeksAgo(7 - i).getMonth() + 1}</small></div>`).join("")}</div></div>
      <h2>Records</h2>${records()}
      <h2>Analyse</h2>${Analysis.html()}
      <button class="card" data-go="history"><b>Historique complet</b><span class="muted">${sessions().length} séance(s)</span></button>`;
  }

  function click(d) {
    if (d.db === "noname") { D().noName = true; Store.save(); return render(); }
    if (d.db === "name") { const v = document.getElementById("home-name").value.trim(); if (!v) return; D().identity.firstname = v; Store.save(); render(); return scrollTo(0, 0); }
    if (d.db === "create") { Session.load(null); origin = view; return go("session"); }
    if (d.db === "state") { state = Number(d.v); chosen = null; }
    else if (d.db === "counts") counts = d.v === "1";
    else if (d.db === "rounds") rounds = Math.min(10, Math.max(1, rounds + Number(d.v)));
    else if (d.db === "peek" || d.db === "flemme") {
      const kg = Number(document.getElementById("fl-kg").value);
      const n = Program.next(), program = counts && n && !n.finished ? { id: n.p.id, key: n.day.key, light: false } : null;
      const custom = ({ program, flemme: true, format: "circuit", values: { rounds, work: 45, pause: 15 }, items: [{ id: "flemme", kg }] });
      if (d.db === "peek") return Preview.open(custom, "Complexe de la flemme");
      Session.beginCustom(custom);
      chosen = null; state = 1; counts = true; return go("session");
    }
    else if (d.db === "preview") return Session.preview();
    else if (d.db === "template") Session.useTemplate(d.v);
    else if (d.db === "start") { Session.begin(); return go("session"); }
    else if (d.db === "measure") {
      const i = document.getElementById("m-int").value, dec = document.getElementById("m-dec").value, waist = document.getElementById("m-waist").value;
      if (!i && !waist) { message = "Choisissez un poids ou un tour de taille."; return render(); }
      const weight = i ? `${i}.${dec || 0}` : "";
      addMeasure(weight, waist); if (weight) D().identity.weight = weight;
      Store.save(); message = "Mesure enregistrée."; return render();
    }
    Store.save(); const y = scrollY; render(); scrollTo(0, y);
  }
  return { home, progress, flemme, flemmeCard, click, addMeasure, pick: v => { chosen = v; } };
})();
