// Powerlifting : squat, développé couché, soulevé de terre. Tout reste sur l'appareil.
const Power = (() => {
  const LIFTS = { squat: ["Squat", 5, "Dans un rack, barres de sécurité réglées."], bench: ["Développé couché", 2.5, "Avec un pareur ou des barres de sécurité."], dead: ["Soulevé de terre", 5, "Dos neutre, barre près du corps."] };
  // Cycle de 4 semaines : [séries, répétitions, part du 1RM de référence, nom]
  const WEEKS = [[4, 6, .72, "Volume"], [5, 5, .77, "Intensité"], [5, 3, .83, "Force"], [3, 5, .65, "Récupération"]];
  const BAR = 20, RESTS = [120, 180, 240], EFFORTS = [["easy", "Facile"], ["ok", "Juste bien"], ["hard", "Difficile"], ["pain", "Douleur"]];
  let lift = "squat", note = "", manual = "", tick = null;
  const data = () => D().power || (D().power = { lifts: {}, run: null, rest: 180 });
  const of = k => data().lifts[k] || (data().lifts[k] = { sets: [], ref: 0, week: 1, cycle: 1, dirty: false, lastDone: "" });
  const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const short = s => s.split("-").reverse().slice(0, 2).join("/");
  const kg = n => String(Math.round(n * 10) / 10).replace(".", ",");
  const round = n => Math.max(BAR, Math.round(n / 2.5) * 2.5);
  // Formule d'Epley, fiable seulement jusqu'à 10 répétitions.
  const e1rm = s => s.reps > 10 ? 0 : s.reps === 1 ? s.kg : s.kg * (1 + s.reps / 30);
  const best = k => Math.max(0, ...of(k).sets.map(e1rm));
  const heaviest = k => of(k).sets.reduce((a, s) => !a || s.kg > a.kg || (s.kg === a.kg && s.reps > a.reps) ? s : a, null);
  const warmup = w => [[BAR, 8], [round(w * .55), 5], [round(w * .8), 3]].filter(([v], i) => i === 0 || (v > BAR && v < w));

  function curve(k) {
    const by = {}; of(k).sets.forEach(s => { by[s.date] = Math.max(by[s.date] || 0, e1rm(s)); });
    const v = Object.keys(by).sort().map(d => by[d]).filter(Boolean).slice(-20);
    if (v.length < 2) return `<p class="muted">La courbe apparaît après deux jours d'entraînement.</p>`;
    const top = Math.max(...v), low = Math.min(...v);
    return `<svg viewBox="0 0 130 46" width="100%" height="70" role="img" aria-label="1RM estimé, de ${kg(v[0])} à ${kg(v.at(-1))} kg"><polyline fill="none" stroke="#ff3a47" stroke-width="3" stroke-linecap="round" points="${v.map((x, i) => `${4 + 122 * i / (v.length - 1)},${40 - 32 * ((x - low) / (top - low || 1))}`).join(" ")}"/></svg><span class="muted">1RM estimé par jour : ${kg(v[0])} → ${kg(v.at(-1))} kg</span>`;
  }

  // « 70 kg × 6 (4 séries) » plutôt que quatre fois la même ligne.
  const grouped = sets => sets.reduce((out, s) => { const t = `${kg(s.kg)} kg × ${s.reps}`, p = out.at(-1); if (p?.[0] === t) p[1]++; else out.push([t, 1]); return out; }, []).map(([t, n]) => n > 1 ? `${t} (${n} séries)` : t).join(" · ");

  function running() {
    const r = data().run, [name, , tip] = LIFTS[r.lift], i = r.made.length, rest = r.restEnd > Date.now();
    if (i >= r.sets) return `<h2>${name} : comment c'était ?</h2><div class="grid">${EFFORTS.map(([v, t]) => `<button data-pw="effort" data-v="${v}">${t}</button>`).join("")}</div>`;
    return `<div class="card center"><b>${name}</b><p class="muted">Semaine ${r.week} · série ${i + 1} sur ${r.sets}</p>
      <p class="muted">Échauffement : ${warmup(r.kg).map(([v, n]) => `${kg(v)} kg × ${n}`).join(" · ")}</p>
      ${rest ? `<div class="phase rest">Repos</div><div id="pw-time" class="rest">${clock((r.restEnd - Date.now()) / 1000)}</div><div class="grid"><button class="big" data-pw="more">+ 30 s</button><button class="main big" data-pw="skip">Passer le repos</button></div>`
        : `<div class="row stepper"><button data-pw="load" data-d="-2.5" aria-label="2,5 kg de moins">−</button><b>${kg(r.now)}<small> kg</small></b><button data-pw="load" data-d="2.5" aria-label="2,5 kg de plus">+</button></div>
        <div class="row stepper"><button data-pw="reps" data-d="-1" aria-label="Une répétition de moins">−</button><b>${r.done}<small> rép.</small></b><button data-pw="reps" data-d="1" aria-label="Une répétition de plus">+</button></div>
        <button class="main big" data-pw="set">Série faite</button>`}
      <p class="muted">${tip}</p><p class="se-pain">Douleur inhabituelle ou croissante : arrêtez.</p><button data-pw="quit">Arrêter</button></div>`;
  }
  const clock = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

  function programme(k) {
    const l = of(k), rec = best(k);
    if (!rec) return `<div class="card"><b>Programme</b><p class="muted">Notez d'abord une série de 3 à 10 répétitions, sans forcer au maximum : l'appli en déduit vos charges.</p></div>`;
    const ref = l.ref || Math.round(rec), [n, reps, part, label] = WEEKS[l.week - 1], w = round(ref * part);
    return `<div class="card"><b>Programme · cycle ${l.cycle}, semaine ${l.week} sur 4</b>
      <p>${label} : <b>${n} × ${reps} à ${kg(w)} kg</b><br><span class="muted">Référence : ${kg(ref)} kg · une séance par semaine et par mouvement</span></p>
      ${ref * part < BAR ? `<p class="need">La charge calculée est sous la barre seule (20 kg) : utilisez une barre plus légère ou des haltères si besoin.</p>` : ""}
      <p class="muted">Repos entre les séries :</p><div class="chips">${RESTS.map(s => `<button data-pw="rest" data-v="${s}" aria-pressed="${data().rest === s}">${s / 60} min</button>`).join("")}</div>
      ${l.lastDone === day() ? `<p class="ok">Séance faite aujourd'hui.</p>` : `<button class="main" data-pw="start">Démarrer la séance</button>`}</div>`;
  }

  function page() {
    if (data().run) return `${back()}<h1>Powerlifting</h1>${running()}`;
    const k = lift, [name] = LIFTS[k], l = of(k), rec = best(k), top = heaviest(k), prev = l.sets.at(-1);
    const all = Object.keys(LIFTS).map(best), days = [...new Set(l.sets.map(s => s.date))].sort().reverse().slice(0, 8);
    return `${back()}<h1>Powerlifting</h1>
      <details><summary>Comment ça marche ? (30 secondes)</summary><p>1. Choisissez un mouvement et notez vos séries.</p><p>2. L'appli estime votre <b>1RM</b> (charge maximale sur une répétition) sans avoir à la tester.</p><p>3. Le programme propose les charges sur 4 semaines, dont une légère. Il monte la référence seulement si tout s'est bien passé.</p></details>
      ${note ? `<p class="ok">${note}</p>` : ""}${manual ? `<textarea rows="5" readonly aria-label="Message à envoyer">${esc(manual)}</textarea>` : ""}
      <div class="card center"><span class="muted">Total estimé (3 mouvements)</span><div class="rest">${all.every(Boolean) ? `${kg(all.reduce((a, b) => a + b, 0))} kg` : "—"}</div>${all.every(Boolean) ? "" : `<span class="muted">Notez une série de 1 à 10 répétitions sur chacun.</span>`}</div>
      <div class="chips">${Object.entries(LIFTS).map(([id, [t]]) => `<button data-pw="lift" data-v="${id}" aria-pressed="${k === id}">${t}</button>`).join("")}</div>
      <div class="card"><b>Records · ${name}</b>${top ? `<p>Charge la plus lourde : <b>${kg(top.kg)} kg × ${top.reps}</b><br>Maximum estimé (1RM) : <b>${rec ? `${kg(rec)} kg` : "—"}</b></p>${curve(k)}` : `<p class="muted">Aucune série notée.</p>`}</div>
      ${programme(k)}
      <div class="card"><b>Noter une série</b><div class="grid"><label>Charge (kg, barre comprise)<input type="text" inputmode="decimal" id="pw-kg" value="${prev ? kg(prev.kg) : ""}"></label><label>Répétitions<input type="text" inputmode="numeric" id="pw-reps" value="${prev ? prev.reps : ""}"></label></div><button class="main" data-pw="add">Ajouter la série</button></div>
      ${days.length ? `<div class="card"><b>Historique</b>${days.map(d => `<p>${short(d)} <span class="muted">${grouped(l.sets.filter(s => s.date === d))}</span></p>`).join("")}<button data-pw="undo">Supprimer la dernière série</button></div>` : ""}
      ${all.some(Boolean) ? `<button data-pw="send">Envoyer mes records</button>` : ""}`;
  }

  function send() {
    const text = `Mes records powerlifting (1RM estimé) : ${Object.entries(LIFTS).map(([k, [t]]) => `${t} ${best(k) ? `${kg(best(k))} kg` : "—"}`).join(" · ")}. À toi !`;
    const fail = () => { manual = text; note = "Copiez ce message et envoyez-le."; render(); scrollTo(0, 0); };
    const copy = () => navigator.clipboard ? navigator.clipboard.writeText(text).then(() => { note = "Message copié : collez-le dans votre messagerie."; render(); scrollTo(0, 0); }, fail) : fail();
    if (navigator.share) navigator.share({ text }).catch(e => { if (e.name !== "AbortError") copy(); }); else copy();
  }

  // Jamais de hausse avec une douleur, une séance difficile ou incomplète.
  function finish(effort) {
    const r = data().run, l = of(r.lift), ok = r.made.length >= r.sets && r.made.every(s => s.reps >= r.target && s.kg >= r.kg);
    if (effort === "pain") { l.ref = Math.round(l.ref * .9); l.dirty = true; note = "Charges allégées de 10 %. Douleur inhabituelle, croissante ou persistante : arrêtez et demandez un avis médical."; }
    else { if (effort === "hard" || !ok) l.dirty = true; note = ok ? "Séance enregistrée, bravo." : "Séance incomplète enregistrée : la référence ne montera pas ce cycle."; }
    l.lastDone = day();
    if (effort !== "pain" && l.week === 4) { if (!l.dirty) { l.ref += LIFTS[r.lift][1]; note = `Cycle réussi : référence + ${kg(LIFTS[r.lift][1])} kg.`; } l.week = 1; l.cycle++; l.dirty = false; }
    else if (effort !== "pain") l.week++;
    data().run = null;
  }

  let beeped = 0;
  function countdown() {
    clearInterval(tick);
    tick = setInterval(() => {
      const r = D().power?.run, el = document.getElementById("pw-time");
      if (!r || !el) return clearInterval(tick);
      if (r.restEnd <= Date.now()) { clearInterval(tick); r.restEnd = 0; Timer.beep(1100, 0.4); return render(); }
      const soon = Math.ceil((r.restEnd - Date.now()) / 1000);
      if (soon <= 3 && soon !== beeped) { beeped = soon; Timer.beep(); }
      el.textContent = clock((r.restEnd - Date.now()) / 1000);
    }, 250);
  }

  function click(d) {
    const p = data(), r = p.run, a = d.pw; note = ""; manual = "";
    if (a === "lift") lift = d.v;
    else if (a === "add") {
      const w = Number(document.getElementById("pw-kg").value.replace(",", ".")), n = Number(document.getElementById("pw-reps").value);
      if (!(w >= 1 && w <= 500 && Number.isInteger(n) && n >= 1 && n <= 30)) return alert("Indiquez une charge de 1 à 500 kg et de 1 à 30 répétitions.");
      of(lift).sets.push({ date: day(), kg: w, reps: n }); note = "Série ajoutée.";
    }
    else if (a === "undo") { if (!confirm("Supprimer la dernière série notée ?")) return; of(lift).sets.pop(); }
    else if (a === "rest") p.rest = Number(d.v);
    else if (a === "start") {
      const l = of(lift); if (!l.ref) l.ref = Math.round(best(lift));
      const [sets, reps, part] = WEEKS[l.week - 1], w = round(l.ref * part);
      p.run = { lift, week: l.week, sets, target: reps, kg: w, now: w, done: reps, made: [], restEnd: 0 }; Timer.audio();
    }
    else if (a === "load") r.now = Math.min(500, Math.max(1, r.now + Number(d.d)));
    else if (a === "reps") r.done = Math.min(30, Math.max(0, r.done + Number(d.d)));
    else if (a === "set") {
      r.made.push({ kg: r.now, reps: r.done }); if (r.done) of(r.lift).sets.push({ date: day(), kg: r.now, reps: r.done });
      r.done = r.target; if (r.made.length < r.sets) r.restEnd = Date.now() + p.rest * 1000; Timer.audio();
    }
    else if (a === "skip") r.restEnd = 0;
    else if (a === "more") r.restEnd += 30000;
    else if (a === "quit") { if (!confirm("Arrêter la séance ? Les séries faites restent notées, la semaine ne change pas.")) return; p.run = null; }
    else if (a === "effort") finish(d.v);
    else if (a === "send") return send();
    Store.save(); const y = scrollY; render(); scrollTo(0, ["start", "effort", "add"].includes(a) ? 0 : y);
    if (D().power.run?.restEnd > Date.now()) countdown();
  }
  return { page, click, resume: () => { if (D().power?.run?.restEnd > Date.now()) countdown(); } };
})();
