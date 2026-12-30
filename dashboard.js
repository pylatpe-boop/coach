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
    const days = asList(D().availability.days), now = new Date().getDay();
    const planned = !days.length || days.includes(DAYS[now]);
    let next = "";
    for (let k = 1; k <= 7 && !next; k++) if (days.includes(DAYS[(now + k) % 7])) next = DAYS[(now + k) % 7];
    const done = sessions().some(s => new Date(s.date).toDateString() === new Date().toDateString());
    const p = Session.proposal(), last = sessions().at(-1), pain = last && last.pain >= 2;
    const head = done ? "Séance du jour faite" : planned ? "Ma séance du jour" : "Repos prévu aujourd'hui";
    return `<div class="card hi"><b>${head}</b>
      <span class="muted">${!planned && next ? `Prochaine séance : ${next.toLowerCase()}. ` : ""}${p.format} · environ ${p.minutes} min</span>
      <p class="muted">${p.names.join(" · ") || "Aucun exercice."}</p>
      ${pain ? `<div class="warn">Douleur ${PAIN[last.pain].toLowerCase()} à la dernière séance. Si elle persiste, augmente ou est inhabituelle, reposez-vous et demandez un avis médical.</div>` : ""}
      <button class="${planned && !done && !pain ? "main" : ""}" data-db="start" ${p.names.length ? "" : "disabled"}>${done || !planned ? "Faire une séance quand même" : "Démarrer"}</button>
      <button data-db="preview">Aperçu</button><button class="link" data-go="session">Modifier la séance ›</button></div>`;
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
    return `<svg viewBox="0 0 300 140" role="img" aria-label="Évolution (${unit})"><g stroke="#2b323c"><path d="M40 15H290M40 115H290"/></g>
      <polyline fill="none" stroke="#c6f24e" stroke-width="3" points="${xy.map(a => a.map(n => n.toFixed(1)).join(",")).join(" ")}"/>${xy.map(a => `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="3.5" fill="#c6f24e"/>`).join("")}
      <g fill="#a3adb8" font-size="11"><text x="0" y="19">${fr(hi)}</text><text x="0" y="119">${fr(lo)}</text><text x="40" y="134">${fmt(p[0].date)}</text><text x="290" y="134" text-anchor="end">${fmt(p.at(-1).date)}</text></g></svg>`;
  }

  // Séance de la flemme : 5 tours de 45 s / 15 s avec une seule kettlebell.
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
    const head = `${back()}<h1>Séance de la flemme</h1>`;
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
  const flemmeCard = () => `<button class="card" data-go="flemme"><b>Séance de la flemme</b><span class="muted">${kbs().length ? `5 min · kettlebell proposée : ${suggest().kg} kg` : "Ajoutez une kettlebell dans « Matériel »"}</span></button>`;

  // Tableau de bord : la semaine, la séance du jour, deux chiffres et six raccourcis.
  function home() {
    const n = Program.next(), done = inWeek(0), goal = target();
    const programmed = !Session.active() && n;
    const vols = sessions().map(volume).filter(v => v > 0).slice(-6);
    const spark = vols.length < 2 ? "" : (() => { const lo = Math.min(...vols), span = Math.max(...vols) - lo || 1;
      return `<svg viewBox="0 0 130 46" role="img" aria-label="Charge soulevée par séance"><polyline fill="none" stroke="#c6f24e" stroke-width="4" stroke-linecap="round" points="${vols.map((v, i) => `${4 + 122 * i / (vols.length - 1)},${40 - 32 * (v - lo) / span}`).join(" ")}"/></svg>`; })();
    const tile = (v, t) => `<button class="quick" data-go="${v}">${t}</button>`;
    return `<div class="title"><h1>Aujourd'hui</h1>${n && !n.finished ? `<span class="muted">Semaine ${n.week} sur ${n.p.weeks}</span>` : ""}</div>
      ${goal ? `<div class="segments" role="img" aria-label="${done} séance(s) sur ${goal} cette semaine">${Array.from({ length: goal }, (_, i) => `<i class="${i < done ? "on" : ""}"></i>`).join("")}</div>` : ""}
      ${Settings.reminder()}${Free.active() ? Free.card() : ""}${programmed ? Program.today() : today()}${Free.active() ? "" : Free.card()}
      <div class="grid">
        <button class="stat" data-go="${goal ? "progress" : "availability"}"><span>Cette semaine</span><b>${goal ? `${done} / ${goal}` : done}</b><span>${goal ? "séances faites" : "choisir un objectif"}</span></button>
        <button class="stat" data-go="progress"><span>Charge soulevée</span>${spark}<b>${vols.length ? `${fr(vols.at(-1))} kg` : "—"}</b><span>dernière séance chargée</span></button>
      </div>
      <div class="grid">${tile("flemme", "Séance flemme")}${tile("timer", "Chronomètre")}${tile("program", "Mon programme")}${tile("mine", "Mes séances")}${tile("routes", "Parcours kettlebell")}${tile("coach", "Mon coach")}</div>
      ${Challenge.card()}
      ${programmed ? `<button class="link" data-go="session">Ma séance sur mesure ›</button>` : ""}`;
  }

  function records() {
    const best = {};
    sessions().forEach(s => (s.log || []).forEach(x => {
      const b = (best[x.id] = best[x.id] || {});
      ["reps", "kg", "seconds"].forEach(k => { if (Number(x[k]) > (b[k] || 0)) b[k] = Number(x[k]); });
    }));
    const rows = Object.entries(best).map(([id, b]) => [Exercises.LIST.find(e => e.id === id), b]).filter(r => r[0])
      .sort((a, b) => a[0].name.localeCompare(b[0].name, "fr"));
    if (!rows.length) return `<p class="muted">Vos records apparaîtront après vos séances.</p>`;
    return `<div class="card">${rows.map(([e, b]) => `<p>${e.name}<br><span class="muted">${[b.kg ? `${fr(b.kg)} kg` : "", b.reps ? `${b.reps} rép.` : "", b.seconds ? `${b.seconds} s` : ""].filter(Boolean).join(" · ")}</span></p>`).join("")}</div>`;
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
    if (d.db === "create") { Session.load(null); origin = view; return go("session"); }
    if (d.db === "state") { state = Number(d.v); chosen = null; }
    else if (d.db === "counts") counts = d.v === "1";
    else if (d.db === "rounds") rounds = Math.min(10, Math.max(1, rounds + Number(d.v)));
    else if (d.db === "peek" || d.db === "flemme") {
      const kg = Number(document.getElementById("fl-kg").value);
      const n = Program.next(), program = counts && n && !n.finished ? { id: n.p.id, key: n.day.key, light: false } : null;
      const custom = ({ program, flemme: true, format: "circuit", values: { rounds, work: 45, pause: 15 }, items: [{ id: "flemme", kg }] });
      if (d.db === "peek") return Preview.open(custom, "Séance de la flemme");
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
  return { home, progress, flemme, click, addMeasure, pick: v => { chosen = v; } };
})();
