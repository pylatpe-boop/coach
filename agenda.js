// Menu « Choisir ma séance » et planning : une séance choisie pour un jour donné.
const Agenda = (() => {
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const key = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
  const today = () => key(Date.now());
  const day = k => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + k); return d; };
  const label = k => { if (k === today()) return "Aujourd'hui"; if (k === key(day(1))) return "Demain"; const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d, 12).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }); };
  let when = "now", from = "home", minutes = 45, open = "";
  let month = null, sel = null, moving = null, calFrom = "home"; // calendrier

  // Les jours passés s'effacent d'eux-mêmes.
  const list = () => (D().agenda = (Array.isArray(D().agenda) ? D().agenda : []).filter(a => a && a.date >= today() && resolve(a.ref)).sort((a, b) => a.date.localeCompare(b.date)));
  const planned = k => list().find(a => a.date === k) || null;

  // Référence enregistrée → séance prête à lancer. Une séance supprimée de « Mes séances » disparaît du planning.
  function resolve(ref) {
    if (!ref) return null;
    if (ref.t === "free") return { title: "Séance libre", sub: "À construire au fur et à mesure" };
    if (ref.t === "flemme") return { title: "Complexe de la flemme", sub: "Courte, une kettlebell" };
    let c = null;
    if (ref.t === "ready") { Ready.set(ref.m === 60 ? 60 : 45); const s = Ready.list()[ref.n]; c = s && Ready.launch(s); }
    else if (ref.t === "route") c = Routes.hasKb() && Routes.names[ref.k] ? Routes.custom(ref.k) : null;
    else if (ref.t === "tour") c = Routes.hasKb() ? Routes.tour() : null;
    else if (ref.t === "mine") { const s = (D().custom || []).find(x => x.id === ref.id); c = s && Mine.launch(s); }
    return c && c.items.length ? { title: c.title, sub: `environ ${Session.estimate(c)} min · ${c.items.map(i => ex(i.id).name).join(" · ")}`, custom: c } : null;
  }
  function launch(ref) {
    origin = view; // « Retour » ramène à l'écran d'où l'on vient
    if (Session.active()) return go("session");
    if (ref.t === "free") { Free.open(); return go("free"); }
    if (ref.t === "flemme") return go("flemme");
    Session.beginCustom(resolve(ref).custom); go("session");
  }

  function page() {
    const now = when === "now", row = (ref, r = resolve(ref)) => r ? `<button class="card pickrow" data-ag="pick" data-ref="${esc(JSON.stringify(ref))}"><b>${esc(r.title)}</b><span class="muted">${esc(r.sub)}</span></button>` : "";
    const fold = (id, title, sub, body) => `<div class="card fold"><button data-ag="fold" data-v="${id}" aria-expanded="${open === id}"><b>${title}</b><span class="muted">${sub}</span><i>${open === id ? "−" : "+"}</i></button>${open === id ? `<div class="folded">${body()}</div>` : ""}</div>`;
    const mine = D().custom || [];
    return `<button class="link" data-ag="back">‹ Retour</button><h1>${now ? "Choisir ma séance" : "Planifier une séance"}</h1>
      <div class="fr-line ag-days"><button data-ag="when" data-v="now" aria-pressed="${now}">Maintenant</button>${[...new Set([...Array.from({ length: 14 }, (_, i) => key(day(i))), ...(now ? [] : [when])])].map(k => `<button data-ag="when" data-v="${k}" aria-pressed="${when === k}">${label(k)}${planned(k) ? " •" : ""}</button>`).join("")}</div>
      <p class="muted">${now ? "Touchez une séance pour la lancer, ou choisissez un jour pour la planifier." : `Touchez la séance à prévoir : ${label(when).toLowerCase()}.${planned(when) ? ` Elle remplacera « ${esc(resolve(planned(when).ref).title)} ».` : ""}`}</p>
      ${row({ t: "free" })}
      ${fold("kb", "Complexes kettlebell", "Complet, flemme et cinq parcours", () => Routes.hasKb() ? row({ t: "tour" }) + row({ t: "flemme" }) + Routes.names.map((_, k) => row({ t: "route", k })).join("") : `<p class="muted">Ajoutez d'abord une kettlebell à votre matériel.</p><button data-go="equipment">Ouvrir « Matériel »</button>`)}
      ${fold("ready", "Séances prêtes", "Poussée, tirage, jambes et par zone", () => `<div class="grid">${[45, 60].map(m => `<button data-ag="minutes" data-v="${m}" aria-pressed="${minutes === m}">${m} min</button>`).join("")}</div>${(Ready.set(minutes), Ready.list()).map(s => row({ t: "ready", n: s.n, m: minutes })).join("")}`)}
      ${fold("mine", "Mes séances", mine.length ? `${mine.length} enregistrée${mine.length > 1 ? "s" : ""}` : "Aucune pour le moment", () => mine.map(s => row({ t: "mine", id: s.id })).join("") + `<button data-db="create">Créer une séance</button>`)}
      ${now ? `<div class="grid"><button data-go="challenge">Défis pompes</button><button data-go="power">Powerlifting</button></div>` : `<p class="muted">L'application n'envoie pas de notification : la séance vous attendra sur l'accueil.</p>`}`;
  }
  // Séances prévues les prochains jours, sur l'accueil.
  function upcoming() {
    const next = list().filter(a => a.date > today()).slice(0, 5);
    return next.length ? `<div class="card"><b>Prochaines séances</b>${next.map(a => `<button class="next" data-ag="cal" data-v="${a.date}"><b>${label(a.date)}</b><span class="muted">${esc(resolve(a.ref).title)}</span><i>›</i></button>`).join("")}</div>` : "";
  }
  // ---------- Calendrier : séances faites et prévues, mois par mois ----------
  const parse = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d, 12); };
  const long = k => parse(k).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const doneOn = k => (D().sessions || []).filter(s => key(s.date) === k);
  const name = s => s.flemme ? "Complexe de la flemme" : s.title || (s.program ? `Programme · séance ${s.program.key}` : "Séance personnelle");
  // Couleur d'un jour : rouge = séance, orange = flemme ou défi pompes, moitié-moitié = les deux, gris = repos.
  const firstDay = () => [...(D().sessions || []).map(s => key(s.date)), ...Object.keys(D().pompes?.daily?.days || {}).filter(k => Challenge.total(k)), ...(D().pompes?.goal?.history || []).map(h => h.date)].sort()[0];
  function kind(k, first = firstDay()) {
    const made = doneOn(k), full = made.some(s => !s.flemme), light = made.some(s => s.flemme) || Challenge.total(k) > 0;
    return full && light ? "both" : full ? "train" : light ? "light" : first && k > first && k < today() ? "rest" : "";
  }
  const KIND = { train: "séance faite", light: "flemme ou pompes", both: "séance, et flemme ou pompes", rest: "repos" };
  function show(k) { sel = k; const d = parse(k); month = [d.getFullYear(), d.getMonth()]; }
  function calendar() {
    if (!sel) show(today());
    const [y, m] = month, first = new Date(y, m, 1, 12), shift = (first.getDay() + 6) % 7, count = new Date(y, m + 1, 0).getDate(), plans = {}, begin = firstDay();
    list().forEach(a => plans[a.date] = a);
    const cells = Array.from({ length: count }, (_, i) => { const k = key(new Date(y, m, i + 1, 12)), n = kind(k, begin), off = moving && (k < today() || k === moving), cy = Cycle.at(k);
      return `<button data-ag="day" data-v="${k}" class="${n} ${plans[k] ? "plan" : ""} ${k === today() ? "now" : ""} ${cy ? `cyc ${cy.now ? "cyc-now" : ""} ${cy.no === 1 ? "cyc-first" : ""} ${cy.no === cy.days ? "cyc-last" : ""}` : ""}" aria-pressed="${k === sel}" aria-label="${long(k)}${n ? `, ${KIND[n]}` : ""}${plans[k] ? ", séance prévue" : ""}${cy ? `, jour ${cy.no} du cycle` : ""}" ${off ? "disabled" : ""}>${i + 1}</button>`; }).join("");
    const all = (D().sessions || []).filter(s => { const d = new Date(s.date); return d.getFullYear() === y && d.getMonth() === m; }).length;
    return `<button class="link" data-ag="calback">‹ Retour</button><h1>Calendrier</h1>
      <div class="card"><div class="cal-head"><button data-ag="month" data-v="-1" aria-label="Mois précédent">‹</button><b>${first.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</b><button data-ag="month" data-v="1" aria-label="Mois suivant">›</button></div>
      <div class="cal">${["L", "M", "M", "J", "V", "S", "D"].map(t => `<span>${t}</span>`).join("")}${"<i></i>".repeat(shift)}${cells}</div>
      <details class="cal-help"><summary>Légende</summary><p class="muted cal-key"><i class="train"></i>séance <i class="light"></i>flemme ou pompes <i class="both"></i>les deux <i class="rest"></i>repos <i class="plan"></i>prévue${Cycle.on() ? `<i class="cyc"></i>cycle en cours` : ""}</p></details>${all ? `<p class="muted">${all} séance${all > 1 ? "s" : ""} ce mois-ci</p>` : ""}
      ${key(first).slice(0, 7) === today().slice(0, 7) ? "" : `<button data-ag="now">Revenir à aujourd'hui</button>`}${Cycle.calInfo()}</div>
      ${moving ? `<div class="card hi"><b>Déplacer « ${esc(resolve(planned(moving).ref).title)} »</b><p>Touchez le nouveau jour dans le calendrier. Si une séance y est déjà prévue, les deux jours sont échangés.</p><button data-ag="move">Annuler</button></div>` : detail(plans[sel])}`;
  }
  function detail(plan) {
    const made = doneOn(sel), future = sel >= today(), r = plan && resolve(plan.ref);
    return `<h2 class="cal-day">${long(sel)}</h2>
      ${Cycle.dayCard(sel, plan && (plan.ref.t === "flemme" ? { items: [{ id: "flemme" }] } : r.custom))}
      ${made.map(s => `<div class="card"><b>${esc(name(s))} · faite</b><span class="muted">${Number(s.minutes)} min${Gym.tag(s)}</span>${s.format === "amrap" ? `<p class="muted">${Number(s.rounds)} tours + ${Number(s.extra)} rép.</p>` : (s.log || []).length ? Session.summary(s.log) : ""}<button data-ed="open" data-n="${D().sessions.indexOf(s)}">Corriger</button></div>`).join("")}
      ${Challenge.total(sel) ? `<div class="card"><b>Défi pompes</b><p>${Challenge.total(sel)} pompes ce jour-là</p></div>` : ""}
      ${plan ? `<div class="card hi"><b>${esc(r.title)} · prévue</b><span class="muted">${esc(r.sub)}</span>
        ${sel === today() ? `<button class="main" data-ag="go">Démarrer</button>` : ""}
        <div class="row"><button data-ag="move">Déplacer</button><button data-ag="planday">Remplacer</button></div><button data-ag="calDrop">Supprimer du calendrier</button></div>`
      : future ? `<button class="${made.length ? "" : "main"}" data-ag="planday">Prévoir une séance ce jour</button>` : made.length || Challenge.total(sel) ? "" : `<p class="muted">${kind(sel) ? "Jour de repos." : "Aucune séance ce jour-là."}</p>`}`;
  }
  const start = (mode, back) => { when = mode; from = back; open = ""; go("choose"); };

  function click(d) {
    const a = d.ag, y = scrollY;
    if (a === "menu") return start("now", view);
    if (a === "plan") return start(today(), view);
    if (a === "back") return go(from);
    if (a === "cal") { calFrom = view; moving = null; show(d.v || today()); return go("calendar"); }
    if (a === "calback") { moving = null; return go(calFrom); }
    if (a === "planday") return start(sel, "calendar");
    if (a === "go") return launch(planned(today()).ref);
    if (a === "look") { const r = resolve(planned(today()).ref); return r.custom ? Preview.open(r.custom, r.title) : launch(planned(today()).ref); }
    if (a === "month") { const x = new Date(month[0], month[1] + Number(d.v), 1, 12); month = [x.getFullYear(), x.getMonth()]; }
    else if (a === "now") show(today());
    else if (a === "move") moving = moving ? null : sel;
    else if (a === "calDrop") { if (!confirm("Supprimer cette séance du calendrier ?")) return; D().agenda = list().filter(x => x.date !== sel); Store.save(); }
    else if (a === "day") {
      if (moving) {
        // Déplacement ; un jour déjà occupé est échangé, rien n'est perdu.
        const items = list(), one = items.find(x => x.date === moving), two = items.find(x => x.date === d.v);
        if (two) two.date = moving;
        one.date = d.v; moving = null; Store.save();
      }
      sel = d.v;
    }
    else if (a === "when") when = d.v;
    else if (a === "fold") open = open === d.v ? "" : d.v;
    else if (a === "minutes") minutes = Number(d.v);
    else if (a === "drop") { D().agenda = list().filter(x => x.date !== d.v); Store.save(); }
    else if (a === "pick") {
      const ref = JSON.parse(d.ref), r = resolve(ref);
      if (when === "now") return r.custom ? Preview.open(r.custom, r.title) : launch(ref);
      D().agenda = [...list().filter(x => x.date !== when), { date: when, ref }]; Store.save();
      const text = `« ${r.title} » prévue : ${label(when).toLowerCase().replace(/\.$/, "")}.`;
      if (from === "calendar") show(when);
      go(from === "calendar" ? "calendar" : "home"); message = text; return render();
    }
    render(); scrollTo(0, y);
    document.querySelector(".ag-days [aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }
  return { kind, page, calendar, click, planned: () => planned(today()), days: () => list().map(a => a.date), key, resolve, upcoming, origin: () => view === "calendar" || from === "calendar" ? calFrom : from };
})();
