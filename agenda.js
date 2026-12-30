// Menu « Choisir ma séance » et planning : une séance choisie pour un jour donné.
const Agenda = (() => {
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const key = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
  const today = () => key(Date.now());
  const day = k => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + k); return d; };
  const label = k => { if (k === today()) return "Aujourd'hui"; if (k === key(day(1))) return "Demain"; const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d, 12).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }); };
  let when = "now", from = "home", minutes = 45, open = "";

  // Les jours passés s'effacent d'eux-mêmes.
  const list = () => (D().agenda = (Array.isArray(D().agenda) ? D().agenda : []).filter(a => a && a.date >= today() && resolve(a.ref)).sort((a, b) => a.date.localeCompare(b.date)));
  const planned = k => list().find(a => a.date === k) || null;

  // Référence enregistrée → séance prête à lancer. Une séance supprimée de « Mes séances » disparaît du planning.
  function resolve(ref) {
    if (!ref) return null;
    if (ref.t === "free") return { title: "Séance libre", sub: "À construire au fur et à mesure" };
    if (ref.t === "flemme") return { title: "Séance de la flemme", sub: "Courte, une kettlebell" };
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
      <div class="fr-line ag-days"><button data-ag="when" data-v="now" aria-pressed="${now}">Maintenant</button>${Array.from({ length: 14 }, (_, i) => key(day(i))).map(k => `<button data-ag="when" data-v="${k}" aria-pressed="${when === k}">${label(k)}${planned(k) ? " •" : ""}</button>`).join("")}</div>
      <p class="muted">${now ? "Touchez une séance pour la lancer, ou choisissez un jour pour la planifier." : `Touchez la séance à prévoir : ${label(when).toLowerCase()}.${planned(when) ? ` Elle remplacera « ${esc(resolve(planned(when).ref).title)} ».` : ""}`}</p>
      ${row({ t: "free" })}${row({ t: "flemme" })}
      ${fold("kb", "Kettlebell", "Tour complet et cinq parcours", () => Routes.hasKb() ? row({ t: "tour" }) + Routes.names.map((_, k) => row({ t: "route", k })).join("") : `<p class="muted">Ajoutez d'abord une kettlebell à votre matériel.</p><button data-go="equipment">Ouvrir « Matériel »</button>`)}
      ${fold("ready", "Séances prêtes", "Push, pull, jambes et par zone", () => `<div class="grid">${[45, 60].map(m => `<button data-ag="minutes" data-v="${m}" aria-pressed="${minutes === m}">${m} min</button>`).join("")}</div>${(Ready.set(minutes), Ready.list()).map(s => row({ t: "ready", n: s.n, m: minutes })).join("")}`)}
      ${fold("mine", "Mes séances", mine.length ? `${mine.length} enregistrée${mine.length > 1 ? "s" : ""}` : "Aucune pour le moment", () => mine.map(s => row({ t: "mine", id: s.id })).join("") + `<button data-db="create">Créer une séance</button>`)}
      ${now ? `<div class="grid"><button data-go="challenge">Défis pompes</button><button data-go="power">Powerlifting</button></div>` : `<p class="muted">L'application n'envoie pas de notification : la séance vous attendra sur l'accueil.</p>`}`;
  }
  // Séances prévues les prochains jours, sur l'accueil.
  function upcoming() {
    const next = list().filter(a => a.date > today()).slice(0, 5);
    return next.length ? `<div class="card"><b>Prochaines séances</b>${next.map(a => `<div class="row"><span><b class="inline">${label(a.date)}</b><br><span class="muted">${esc(resolve(a.ref).title)}</span></span><button class="mini" data-ag="drop" data-v="${a.date}" aria-label="Retirer du planning">✕</button></div>`).join("")}</div>` : "";
  }
  const start = (mode, back) => { when = mode; from = back; open = ""; go("choose"); };

  function click(d) {
    const a = d.ag, y = scrollY;
    if (a === "menu") return start("now", view);
    if (a === "plan") return start(today(), view);
    if (a === "back") return go(from);
    if (a === "go") return launch(planned(today()).ref);
    if (a === "look") { const r = resolve(planned(today()).ref); return r.custom ? Preview.open(r.custom, r.title) : launch(planned(today()).ref); }
    if (a === "when") when = d.v;
    else if (a === "fold") open = open === d.v ? "" : d.v;
    else if (a === "minutes") minutes = Number(d.v);
    else if (a === "drop") { D().agenda = list().filter(x => x.date !== d.v); Store.save(); }
    else if (a === "pick") {
      const ref = JSON.parse(d.ref), r = resolve(ref);
      if (when === "now") return r.custom ? Preview.open(r.custom, r.title) : launch(ref);
      D().agenda = [...list().filter(x => x.date !== when), { date: when, ref }]; Store.save();
      const text = `« ${r.title} » prévue : ${label(when).toLowerCase()}.`;
      go("home"); message = text; return render();
    }
    render(); scrollTo(0, y);
    document.querySelector(".ag-days [aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }
  return { page, click, planned: () => planned(today()), days: () => list().map(a => a.date), key, resolve, upcoming, origin: () => from };
})();
