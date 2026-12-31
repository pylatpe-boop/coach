// « Mon coach » : des messages tirés de vos séances, par des règles simples. Exigeant, jamais contre la douleur.
const Coach = (() => {
  const DAY = 864e5;
  const sessions = () => D().sessions || [];
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const monday = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.getTime(); };
  const midnight = d => new Date(d).setHours(0, 0, 0, 0);

  // Records battus lors de la dernière séance.
  function records() {
    const last = sessions().at(-1), before = {}, out = [];
    if (!last) return out;
    sessions().slice(0, -1).forEach(s => (s.log || []).filter(x => Gym.same(s, x.id, Gym.place(last))).forEach(x => ["kg", "reps"].forEach(k => { const key = x.id + k; before[key] = Math.max(before[key] || 0, Number(x[k]) || 0); })));
    (last.log || []).forEach(x => ["kg", "reps"].forEach(k => {
      const key = x.id + k, v = Number(x[k]) || 0;
      if (ex(x.id) && before[key] && v > before[key]) { before[key] = v; out.push(`${ex(x.id).name} : ${v} ${k === "kg" ? "kg" : "répétitions"}`); }
    }));
    return out;
  }
  // Par ordre d'importance : [titre, message].
  function messages() {
    const list = sessions(), last = list.at(-1), out = [];
    if (!last) return [["On commence", "La première séance compte plus que la séance parfaite. Choisissez court et finissez-la."]];
    const recent = list.slice(-2), away = Math.round((midnight(new Date()) - midnight(last.date)) / DAY);
    const hurt = last.pain >= 2, sore = last.pain === 1, worn = recent.length === 2 && recent.every(s => s.effort >= 3);
    if (hurt) out.push(["La douleur d'abord", "Vous avez noté une douleur marquée. Pas de défi aujourd'hui. Si elle persiste, augmente ou est inhabituelle, reposez-vous et demandez un avis médical."]);
    else if (sore) out.push(["Restez attentif", "Légère douleur à la dernière séance : gardez la même charge et passez ce qui la réveille."]);
    if (!hurt && worn) out.push(["Levez le pied", "Deux séances très dures d'affilée. Allégez la prochaine : progresser demande aussi de récupérer."]);
    if (!hurt && away >= 7) out.push(["Content de vous revoir", `${away} jours sans séance. Reprenez plus léger, mais reprenez aujourd'hui.`]);
    const target = Number(D().availability.sessions) || 0, done = list.filter(s => monday(s.date) === monday(new Date())).length;
    const daysLeft = 7 - (new Date().getDay() + 6) % 7 - (away === 0 ? 1 : 0);
    if (target && done >= target) out.push(["Objectif tenu", `${done} séance(s) cette semaine. Contrat rempli, profitez du repos.`]);
    else if (target && !hurt && away < 7) {
      const left = target - done;
      if (left > daysLeft) out.push(["Semaine serrée", `Il reste ${left} séances pour ${daysLeft} jour(s). Faites-en une de qualité plutôt que de tout entasser.`]);
      else if (left === daysLeft) out.push(["Plus de joker", `${left} séance(s) à faire en ${daysLeft} jour(s). C'est maintenant.`]);
      else out.push(["Objectif en vue", `Encore ${left} séance(s) cette semaine. Fixez le jour de la prochaine.`]);
    }
    const best = records();
    if (best.length) out.push(["Record battu", `${best.slice(0, 3).join(" · ")}. Bien joué.${hurt || sore ? "" : " Gardez une exécution propre avant d'en demander plus."}`]);
    if (last.interrupted) out.push(["Séance écourtée", "La dernière séance s'est arrêtée avant la fin. Si elle était trop longue, choisissez plus court."]);
    const b = Analysis.balance(), push = b["Poussée"] || 0, pull = b["Tirage"] || 0;
    if (push >= 8 && push > pull * 1.6) out.push(["Équilibre", `Sur 4 semaines : ${push} séries de poussée pour ${pull} de tirage. Ajoutez du rowing.`]);
    if (list.filter(s => s.effort === null || s.pain === null).length >= 3) out.push(["Notez vos ressentis", "Sans effort ni douleur notés, je ne peux pas vous proposer de progresser."]);
    if (!out.length) out.push(["Continuez", "La régularité fait le travail. Prochaine séance au jour prévu."]);
    return out;
  }
  const card = () => { const [title, text] = messages()[0]; return `<button class="card coach" data-go="coach"><b>Mon coach · ${title}</b><span class="muted">${text}</span></button>`; };
  const page = () => `${back()}<h1>Mon coach</h1>${firstname() ? `<p class="muted">Pour vous, ${esc(firstname())}.</p>` : ""}${messages().map(([t, m]) => `<div class="card"><b>${t}</b><p>${m}</p></div>`).join("")}
    <details><summary>D'où viennent ces messages ? (20 secondes)</summary><p>De règles simples appliquées à vos séances : régularité, effort, douleur, records et équilibre.</p><p>Ce n'est ni une intelligence artificielle ni un avis médical, et rien ne sort de votre téléphone.</p></details>`;
  // Phrase d'accueil : le bonjour, puis le message du moment.
  const greeting = () => { const [title, text] = messages()[0], h = new Date().getHours();
    return `<h1 class="hello">${h >= 18 || h < 4 ? "Bonsoir" : "Bonjour"}${firstname() ? ` ${esc(firstname())}` : ""}</h1><button class="say" data-go="coach"><b>${title}.</b> ${text} <span>›</span></button>`; };
  const after = () => { const [title, text] = messages()[0]; return `<div class="card coach"><b>Le mot du coach · ${title}</b><p>${firstname() ? `${esc(firstname())}, ${text[0].toLowerCase()}${text.slice(1)}` : text}</p></div>`; };
  return { greeting, card, page, after, messages };
})();
