// Défis pompes : objectif progressif et cumul du jour. Tout reste sur l'appareil.
const Challenge = (() => {
  const GOALS = [20, 30, 40, 50, 60, 75, 100], DAILY = [30, 50, 75, 100, 150, 200];
  // Plan sur 6 semaines, 3 séances par semaine, test après les semaines 2, 4 et 6.
  // Les volumes sont calculés à partir de votre dernier test.
  const SHORT = [.45, .55, .4, .4, .5], LONG = [.35, .45, .35, .35, .3, .3, .45], RESTS = [60, 90, 120];
  let importing = false, note = "", manual = "", test = null, pick = { goal: 100, daily: 50 }, tick = null;
  const data = () => D().pompes || (D().pompes = {});
  const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return day(d); };
  const week = g => g.week || 1, sess = g => g.sess || 0, pause = g => g.rest || 60;
  const sets = g => (week(g) > 4 ? LONG : SHORT).map(p => Math.max(1, Math.round(g.tm * p * (week(g) % 2 ? 1 : 1.12) * [1, 1.07, 1.14][sess(g)])));
  const last = g => g.history.at(-1);
  // Total de pompes des défis pour un jour donné (calendrier).
  const total = k => (Number(D().pompes?.daily?.days?.[k]) || 0) + (D().pompes?.goal?.history || []).filter(h => h.date === k).reduce((t, h) => t + (Number(h.total) || 0), 0);
  const count = () => Number(data().daily?.days[day()]) || 0;
  function streak() {
    const c = data().daily; if (!c) return 0;
    let n = 0, i = (c.days[day()] || 0) >= c.target ? 0 : 1;
    while ((c.days[ago(i)] || 0) >= c.target) { n++; i++; }
    return n;
  }

  // Jamais de hausse avec une douleur ; on refait la séance ou la semaine si elle est trop dure.
  function apply(g, made, effort) {
    const ok = g.run.sets.every((r, i) => made[i] >= r);
    g.history.push({ date: day(), total: made.reduce((a, b) => a + b, 0) }); g.run = null;
    if (effort === "pain") { g.tm = Math.max(1, Math.floor(g.tm * .9)); note = "Volume allégé, même séance la prochaine fois. Douleur inhabituelle, croissante ou persistante : arrêtez et demandez un avis médical."; return; }
    if (!ok) {
      g.hard = (g.hard || 0) + 1; g.fails = (g.fails || 0) + 1;
      if (g.fails >= 2) { g.tm = Math.max(1, Math.floor(g.tm * .9)); g.fails = 0; note = "Deux séances incomplètes : on allège un peu."; } else note = "Séance incomplète : on la refait la prochaine fois.";
      return;
    }
    g.fails = 0; if (effort === "hard") g.hard = (g.hard || 0) + 1;
    g.week = week(g); g.sess = sess(g) + 1; note = "Bravo, séance validée.";
    if (g.sess < 3) return;
    g.sess = 0;
    if (g.hard >= 2) note = "Semaine difficile : on la refait une fois.";
    else { g.due = g.week % 2 === 0; g.week = g.week === 6 ? 1 : g.week + 1; note = g.due ? "Deux semaines terminées : place au test." : "Semaine terminée, bravo."; }
    g.hard = 0;
  }
  function curve(g) {
    const t = g.history.filter(h => h.test).map(h => Number(h.total));
    if (t.length < 2) return "";
    const top = Math.max(...t), low = Math.min(...t);
    return `<svg viewBox="0 0 130 46" width="100%" height="56" role="img" aria-label="Évolution de vos tests : ${t.join(", ")}"><polyline fill="none" stroke="#ff3a47" stroke-width="3" stroke-linecap="round" points="${t.map((v, i) => `${4 + 122 * i / (t.length - 1)},${40 - 32 * ((v - low) / (top - low || 1))}`).join(" ")}"/></svg><span class="muted">Tests : ${t.slice(-6).join(" → ")}</span>`;
  }

  const stepper = (k, v, label) => `<div class="row stepper"><button data-ch="adj" data-k="${k}" data-d="-1" aria-label="Une de moins">−</button><b>${v}<small> ${label}</small></b><button data-ch="adj" data-k="${k}" data-d="1" aria-label="Une de plus">+</button></div>`;
  const choose = (k, list) => `<div class="chips">${list.map(n => `<button data-ch="pick" data-k="${k}" data-v="${n}" aria-pressed="${pick[k] === n}">${n}</button>`).join("")}</div>`;

  function running(g) {
    const r = g.run, i = r.made.length, rest = r.restEnd && r.restEnd > Date.now();
    if (i >= r.sets.length) return `<h2>Comment c'était ?</h2><p class="muted">Total : ${r.made.reduce((a, b) => a + b, 0)} pompes.</p>
      <div class="grid"><button data-ch="effort" data-v="easy">Facile</button><button data-ch="effort" data-v="ok">Juste bien</button><button data-ch="effort" data-v="hard">Difficile</button><button data-ch="effort" data-v="pain">Douleur</button></div>`;
    return `<div class="card center"><p class="muted">Série ${i + 1} sur ${r.sets.length} · prévu : ${r.sets.join(" · ")}+</p>
      ${rest ? `<div class="phase rest">Repos</div><div id="ch-time" class="rest">${Math.ceil((r.restEnd - Date.now()) / 1000)} s</div><div class="grid"><button class="big" data-ch="more">+ 30 s</button><button class="main big" data-ch="skip">Passer le repos</button></div>`
        : `${i === r.sets.length - 1 ? `<p><b>Dernière série :</b> au moins ${r.sets[i]}, puis continuez tant que la forme reste propre.</p>` : ""}${stepper("reps", r.reps, "pompes")}<button class="main big" data-ch="set">Série faite</button>`}
      <p class="se-pain">Douleur inhabituelle ou croissante : arrêtez.</p><button data-ch="quit">Abandonner la séance</button></div>`;
  }

  function goalCard() {
    const g = data().goal;
    if (!g) return `<div class="card"><b>Objectif progressif</b><p class="muted">Pompes d'affilée à atteindre :</p>${choose("goal", GOALS)}<button class="main" data-ch="newgoal">Commencer ce défi</button></div>`;
    const head = `<div class="card"><b>Objectif : ${Number(g.target)} pompes d'affilée</b>
      ${g.best ? `<div class="bar"><i style="width:${Math.min(100, 100 * g.best / g.target)}%"></i></div><span class="muted">Meilleur max : ${Number(g.best)} · départ : ${Number(g.start)} · ${g.history.filter(h => !h.test).length} séance(s)</span>${curve(g)}` : ""}`;
    let body;
    if (test !== null || !g.best || (g.due && g.history.at(-1)?.date !== day())) {
      const v = test ?? 10;
      body = `<p><b>Test :</b> faites le maximum de pompes propres d'affilée, puis indiquez le nombre.</p>${stepper("test", v, "pompes")}<button class="main" data-ch="tested">Valider mon test</button>
        <p class="muted">Moins de 5 ? Faites-les avec les mains sur un support stable (table, plan de travail) et gardez ce support pour le défi.</p>`;
    } else if (g.best >= g.target) body = `<p class="ok">Objectif atteint, bravo !</p>`;
    else if (g.run) body = "";
    else {
      const done = last(g)?.date === day();
      body = done ? `<p class="ok">Fait pour aujourd'hui. Prochaine séance demain au plus tôt.</p>`
        : `<p><b>Semaine ${week(g)} sur 6 · séance ${sess(g) + 1} sur 3</b><br>Séries : <b>${sets(g).join(" · ")}+</b></p><p class="muted">Repos entre les séries (secondes) :</p><div class="chips">${RESTS.map(n => `<button data-ch="restset" data-v="${n}" aria-pressed="${pause(g) === n}">${n}</button>`).join("")}</div>${last(g)?.date === ago(1) ? `<p class="need">Un jour de repos entre deux séances est conseillé.</p>` : ""}<button class="main" data-ch="start">Démarrer</button>`;
    }
    return `${head}${body}</div>${g.run ? running(g) : `<div class="row"><button data-ch="send" data-v="goal">Envoyer le défi</button>${g.best ? `<button data-ch="result" data-v="goal">Envoyer mon résultat</button>` : ""}</div><button class="link" data-ch="drop" data-v="goal">Arrêter ce défi</button>`}`;
  }

  function dailyCard() {
    const c = data().daily;
    if (!c) return `<div class="card"><b>Cumul du jour</b><p class="muted">Total de pompes à répartir dans la journée :</p>${choose("daily", DAILY)}<button class="main" data-ch="newdaily">Commencer ce défi</button></div>`;
    const n = count(), s = streak();
    return `<div class="card center"><b>Cumul du jour</b><div class="rest"><b class="big-n">${n}</b> / ${Number(c.target)}</div>
      <div class="bar"><i style="width:${Math.min(100, 100 * n / c.target)}%"></i></div>
      ${n >= c.target ? `<p class="ok">Objectif du jour atteint !</p>` : `<p class="muted">Reste ${c.target - n}</p>`}
      <div class="grid">${[5, 10, 20].map(k => `<button class="main" data-ch="add" data-d="${k}">+ ${k}</button>`).join("")}<button data-ch="add" data-d="1">+ 1</button><button data-ch="add" data-d="-1">− 1</button></div>
      <p class="muted">Série de ${s} jour(s) réussi(s). Petites séries ; douleur ou grosses courbatures : arrêtez pour aujourd'hui.</p></div>
      <div class="row"><button data-ch="send" data-v="daily">Envoyer le défi</button><button data-ch="result" data-v="daily">Envoyer mon résultat</button></div><button class="link" data-ch="drop" data-v="daily">Arrêter ce défi</button>`;
  }

  function page() {
    const busy = data().goal?.run;
    return `${back()}<h1>Défis pompes</h1>
      <details><summary>Comment ça marche ? (30 secondes)</summary><p><b>Objectif progressif :</b> un test, puis 6 semaines de 3 séances. La dernière série se fait au maximum propre. Nouveau test après les semaines 2, 4 et 6 ; une semaine trop dure est refaite.</p><p><b>Cumul du jour :</b> ajoutez vos pompes au fil de la journée.</p><p><b>Avec un pote :</b> « Envoyer le défi », il le copie et touche « Importer un défi ».</p></details>
      ${note ? `<p class="ok">${note}</p>` : ""}${manual ? `<textarea rows="5" readonly aria-label="Message à envoyer">${esc(manual)}</textarea>` : ""}
      ${goalCard()}${busy ? "" : dailyCard()}
      ${busy ? "" : importing ? `<div class="card"><label for="ch-code">Collez ici le message reçu</label><textarea id="ch-code" rows="4" autocomplete="off"></textarea><div class="row"><button data-ch="cancel">Annuler</button><button class="main" data-ch="receive">Ajouter le défi</button></div></div>` : `<button data-ch="import">Importer un défi</button>`}`;
  }

  function send(text) {
    const fail = () => { manual = text; note = "Copiez ce message et envoyez-le."; render(); scrollTo(0, 0); };
    const copy = () => navigator.clipboard ? navigator.clipboard.writeText(text).then(() => { note = "Message copié : collez-le dans votre messagerie."; render(); scrollTo(0, 0); }, fail) : fail();
    if (navigator.share) navigator.share({ text }).catch(e => { if (e.name !== "AbortError") copy(); }); else copy();
  }
  const invite = k => `Défi pompes sur Mon coach : ${k === "goal" ? `arriver à ${data().goal.target} pompes d'affilée` : `${data().daily.target} pompes par jour`}. Copie ce message, puis : Séances > Défis pompes > Importer un défi.\n\nDEFI1:${k}:${data()[k].target}.`;
  function result(k) {
    const g = data().goal;
    return k === "goal" ? `Défi pompes (objectif ${g.target}) : mon max est ${g.best}, parti de ${g.start}, en ${g.history.length} séance(s). À toi !`
      : `Défi pompes : ${count()} / ${data().daily.target} aujourd'hui, série de ${streak()} jour(s). À toi !`;
  }
  const newGoal = target => data().goal = { target, start: 0, best: 0, tm: 0, week: 1, sess: 0, rest: 60, hard: 0, fails: 0, due: false, history: [], run: null };
  const newDaily = target => data().daily = { target, days: data().daily?.days || {} };
  function receive() {
    const m = document.getElementById("ch-code").value.match(/DEFI1:(goal|daily):(\d{1,3})\./), target = m && Number(m[2]);
    if (!m || target < 5 || target > 500) return alert("Code non reconnu. Copiez le message en entier puis réessayez.");
    if (data()[m[1]] && !confirm("Remplacer votre défi actuel de ce type ?")) return;
    (m[1] === "goal" ? newGoal : newDaily)(target); test = null; importing = false; note = "Défi ajouté."; Store.save(); render(); scrollTo(0, 0);
  }

  let beeped = 0;
  function countdown() {
    clearInterval(tick);
    tick = setInterval(() => {
      const r = data().goal?.run, el = document.getElementById("ch-time");
      if (!r || !el) return clearInterval(tick);
      const left = Math.ceil((r.restEnd - Date.now()) / 1000);
      if (left <= 0) { clearInterval(tick); r.restEnd = 0; Timer.beep(1100, 0.4); return render(); }
      const soon = Math.ceil((r.restEnd - Date.now()) / 1000);
      if (soon <= 3 && soon !== beeped) { beeped = soon; Timer.beep(); }
      el.textContent = `${left} s`;
    }, 250);
  }

  function click(d) {
    const c = data(), g = c.goal, a = d.ch; note = ""; manual = "";
    if (a === "pick") pick[d.k] = Number(d.v);
    else if (a === "newgoal") { newGoal(pick.goal); test = null; }
    else if (a === "newdaily") newDaily(pick.daily);
    else if (a === "test") test = g.best;
    else if (a === "adj" && d.k === "test") test = Math.min(300, Math.max(0, (test ?? 10) + Number(d.d)));
    else if (a === "adj") g.run.reps = Math.min(300, Math.max(0, g.run.reps + Number(d.d)));
    else if (a === "tested") {
      const v = test ?? 10; if (!v) { note = "Indiquez au moins 1 pompe."; return render(); }
      if (!g.start) g.start = v; g.best = Math.max(g.best, v); g.tm = v; g.fails = 0; g.hard = 0; g.due = false; g.history.push({ date: day(), total: v, test: true }); test = null;
    }
    else if (a === "start") { const s = sets(g); g.run = { sets: s, made: [], reps: s[0], restEnd: 0 }; Timer.audio(); }
    else if (a === "set") { const r = g.run; r.made.push(r.reps); if (r.made.length < r.sets.length) { r.reps = r.sets[r.made.length]; r.restEnd = Date.now() + pause(g) * 1000; } Timer.audio(); }
    else if (a === "skip") g.run.restEnd = 0;
    else if (a === "more") g.run.restEnd += 30000;
    else if (a === "restset") g.rest = Number(d.v);
    else if (a === "quit") { if (!confirm("Abandonner cette séance ? Rien ne sera compté.")) return; g.run = null; }
    else if (a === "effort") apply(g, g.run.made, d.v);
    else if (a === "add") c.daily.days[day()] = Math.min(2000, Math.max(0, count() + Number(d.d)));
    else if (a === "send") return send(invite(d.v));
    else if (a === "result") return send(result(d.v));
    else if (a === "drop") { if (!confirm("Arrêter ce défi ? Son suivi sera effacé.")) return; delete c[d.v]; test = null; }
    else if (a === "import" || a === "cancel") importing = a === "import";
    else if (a === "receive") return receive();
    Store.save(); const y = scrollY; render(); scrollTo(0, ["start", "effort", "tested"].includes(a) ? 0 : y);
    if (data().goal?.run?.restEnd > Date.now()) countdown();
  }
  // Rappel court sur Aujourd'hui, seulement si un défi est en cours.
  function card() {
    const g = D().pompes?.goal, c = D().pompes?.daily;
    const parts = [c && `${count()} / ${Number(c.target)} aujourd'hui`, g && `objectif ${Number(g.target)} · max ${Number(g.best) || "à tester"}`].filter(Boolean);
    return parts.length ? `<button class="card" data-go="challenge"><b>Défi pompes</b><span class="muted">${parts.join(" · ")}</span></button>` : "";
  }
  return { total, page, click, card, resume: () => { if (data().goal?.run?.restEnd > Date.now()) countdown(); } };
})();
