// Chronomètre par intervalles. Le temps est calculé à partir de l'horloge de l'appareil.
const Timer = (() => {
  const DEFAULTS = { rounds: 3, work: 20, rest: 10, prep: 5, beeps: true, voice: true, volume: 0.8, mode: "transient" };
  const LIMITS = { rounds: [1, 50, 1], work: [5, 600, 5], rest: [0, 600, 5], prep: [0, 30, 5] };
  const LABELS = { rounds: "Nombre de tours", work: "Durée du tour", rest: "Temps de repos", prep: "Préparation" };
  let plan = null, start = 0, elapsed = 0, running = false, done = false, lastIndex = -1, lastSecond = -1, lock = null, ctx = null;

  function cfg() {
    const saved = D().timer && typeof D().timer === "object" ? D().timer : {};
    const c = { ...DEFAULTS, ...saved };
    Object.entries(LIMITS).forEach(([k, [min, max]]) => { const n = Number(c[k]); c[k] = Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : DEFAULTS[k]; });
    D().timer = c;
    return c;
  }
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const show = (k, v) => k === "rounds" ? v : clock(v);
  function build() {
    const c = cfg(), p = [];
    if (c.prep) p.push({ name: "Préparez-vous", d: c.prep, kind: "" });
    for (let r = 1; r <= c.rounds; r++) {
      p.push({ name: "Effort", d: c.work, kind: "work", round: r });
      if (c.rest && r < c.rounds) p.push({ name: "Repos", d: c.rest, kind: "rest", round: r });
    }
    return p;
  }
  const total = p => p.reduce((a, s) => a + s.d, 0);
  const now = () => elapsed + (running ? (Date.now() - start) / 1000 : 0);
  function position(t) {
    let i = 0;
    while (i < plan.length && t >= plan[i].d) t -= plan[i++].d;
    return { i, inside: t };
  }

  // Un seul système sonore pour toute l'application.
  // iOS peut suspendre ou couper l'audio (arrière-plan, appel, musique) : on le relance à chaque toucher,
  // et on le reconstruit après un passage en arrière-plan.
  let stale = false;
  function audio() {
    try { if (navigator.audioSession) navigator.audioSession.type = cfg().mode; } catch (e) {}
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    if (ctx && (stale || ctx.state === "closed")) { try { ctx.close().catch(() => {}); } catch (e) {} ctx = null; }
    stale = false;
    try {
      if (!ctx) {
        ctx = new A();
        // Un son muet, joué pendant le toucher, débloque l'audio sur iPhone.
        const src = ctx.createBufferSource(); src.buffer = ctx.createBuffer(1, 1, 22050); src.connect(ctx.destination); src.start(0);
      }
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    } catch (e) { ctx = null; }
  }
  function tone(freq, length, volume) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.frequency.value = freq;
    g.gain.setValueAtTime(volume, t); g.gain.setValueAtTime(volume, t + Math.max(0, length - .03)); g.gain.linearRampToValueAtTime(0, t + length);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + length);
  }
  function beep(freq = 880, length = 0.15) {
    const c = cfg();
    if (!c.beeps || !c.volume) return;
    if (!ctx || ctx.state === "closed") audio();
    if (!ctx) return;
    if (ctx.state === "running") return tone(freq, length, c.volume);
    const asked = Date.now();
    // Un bip en retard de plus d'une demi-seconde n'a plus de sens : on l'abandonne.
    ctx.resume().then(() => { if (Date.now() - asked < 500) tone(freq, length, c.volume); }).catch(() => {});
  }
  ["touchend", "click"].forEach(n => document.addEventListener(n, () => { if (stale || !ctx || ctx.state !== "running") audio(); }, true));
  document.addEventListener("visibilitychange", () => { if (document.hidden && ctx) stale = true; });
  const hush = () => { if (window.speechSynthesis) speechSynthesis.cancel(); };
  function say(text) {
    if (!cfg().voice || !window.speechSynthesis) return;
    hush();
    const u = new SpeechSynthesisUtterance(text); u.lang = "fr-FR";
    const v = speechSynthesis.getVoices().find(x => x.lang.startsWith("fr") && x.localService);
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  async function wake() {
    if (!navigator.wakeLock) return;
    try { const l = await navigator.wakeLock.request("screen"); if (running) { release(); lock = l; } else l.release(); } catch (e) {}
  }
  function release() { if (lock) lock.release().catch(() => {}); lock = null; }

  function paint() {
    const el = document.getElementById("tm-time");
    if (!el) return;
    const t = now(), { i, inside } = position(t), step = plan[Math.min(i, plan.length - 1)];
    const left = done ? 0 : Math.ceil(step.d - inside);
    el.textContent = clock(left);
    el.className = done ? "" : step.kind;
    document.getElementById("tm-phase").textContent = done ? "Terminé" : !running ? "Pause" : step.name;
    document.getElementById("tm-round").textContent = step.round ? `Tour ${step.round} sur ${cfg().rounds}` : "";
    document.getElementById("tm-total").textContent = `Écoulé ${clock(Math.min(t, total(plan)))} · Total ${clock(total(plan))}`;
  }
  function tick() {
    if (!running) return;
    const { i, inside } = position(now());
    if (i >= plan.length) {
      running = false; done = true; elapsed = total(plan); release();
      beep(1320, 0.6); say(hello("Séance terminée, bravo")); render(); return;
    }
    const step = plan[i], left = Math.ceil(step.d - inside);
    if (i !== lastIndex) {
      lastIndex = i; lastSecond = left;
      beep(step.kind === "rest" ? 520 : 1100, 0.4);
      say(step.name + (step.kind === "work" ? `, tour ${step.round}` : ""));
    } else if (left !== lastSecond) { lastSecond = left; if (left <= 3) beep(); }
    paint();
  }
  function resume() { audio(); start = Date.now(); running = true; lastIndex = -1; wake(); tick(); }
  function pause() { elapsed = now(); running = false; hush(); release(); }
  function stop() { running = false; plan = null; elapsed = 0; done = false; hush(); release(); }
  function jump(delta) {
    const { i, inside } = position(now());
    let target = i + delta;
    if (delta < 0 && inside > 2) target = i; // retour au début de l'étape en cours
    target = Math.min(plan.length, Math.max(0, target));
    elapsed = total(plan.slice(0, target));
    if (running) { start = Date.now(); lastIndex = -1; tick(); }
  }

  function html() {
    const c = cfg();
    if (plan) return `<h1>Chronomètre</h1>
      <div class="card center"><div id="tm-phase" class="phase"></div><div id="tm-time"></div><div id="tm-round"></div><div id="tm-total" class="muted"></div></div>
      ${done ? "" : `<button class="main" data-tm="toggle">${running ? "Pause" : "Reprendre"}</button>
      <div class="grid"><button data-tm="prev">Étape précédente</button><button data-tm="next">Étape suivante</button></div>`}
      <button data-tm="stop">${done ? "Nouveau réglage" : "Arrêter"}</button>
      <button data-tm="voice" aria-pressed="${!!c.voice}">Voix ${c.voice ? "activée" : "coupée"}</button>`;
    return `${back()}<h1>Chronomètre</h1>
      ${Object.keys(LIMITS).map(k => `<p><b>${LABELS[k]}</b></p><div class="row stepper"><button data-tm="set" data-k="${k}" data-d="-1" aria-label="Diminuer : ${LABELS[k]}">−</button><b>${show(k, c[k])}</b><button data-tm="set" data-k="${k}" data-d="1" aria-label="Augmenter : ${LABELS[k]}">+</button></div>`).join("")}
      <p class="muted">Durée totale : ${clock(total(build()))}</p>
      <button class="main" data-tm="start">Démarrer</button>
      <h2>Son</h2>
      <div class="grid"><button data-tm="beeps" aria-pressed="${!!c.beeps}">Bips</button><button data-tm="voice" aria-pressed="${!!c.voice}">Voix</button></div>
      <label for="tm-volume">Volume des bips</label><input type="range" id="tm-volume" data-tmv="volume" min="0" max="1" step="0.05" value="${c.volume}">
      <label for="tm-mode">Avec la musique</label><select id="tm-mode" data-tmv="mode">${[["transient", "Avec ma musique"], ["ambient", "Mélangé (suit le mode silencieux)"], ["playback", "Prioritaire (coupe la musique)"]].map(([v, t]) => `<option value="${v}" ${c.mode === v ? "selected" : ""}>${t}</option>`).join("")}</select>
      <p class="muted">Gardez l'application affichée pendant le chronomètre.</p>`;
  }

  function click(d) {
    const c = cfg();
    if (d.tm === "set") {
      const [min, max, inc] = LIMITS[d.k];
      c[d.k] = Math.min(max, Math.max(min, c[d.k] + inc * Number(d.d)));
    } else if (d.tm === "beeps") c.beeps = !c.beeps;
    else if (d.tm === "voice") { c.voice = !c.voice; if (!c.voice) hush(); }
    else if (d.tm === "start") { plan = build(); elapsed = 0; done = false; resume(); }
    else if (d.tm === "toggle") running ? pause() : resume();
    else if (d.tm === "prev") jump(-1);
    else if (d.tm === "next") jump(1);
    else if (d.tm === "stop") stop();
    Store.save();
    const y = scrollY; render(); scrollTo(0, y);
  }
  function change(t) {
    cfg()[t.dataset.tmv] = t.dataset.tmv === "volume" ? Number(t.value) : t.value;
    Store.save(); audio(); beep();
  }

  setInterval(tick, 100);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && running) { audio(); wake(); tick(); } });
  return { html, click, change, paint, cfg, audio, beep, say, hush };
})();
