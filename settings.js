// Réglages réunis au même endroit, et rappel de sauvegarde.
const Settings = (() => {
  const DAY = 864e5;
  const conf = () => D().routine || (D().routine = { warm: true, cool: true, flemme: false });
  const pick = (key, label, value, options) => `<label for="set-${key}">${label}</label><select id="set-${key}" data-set="${key}">${options.map(([v, t]) => `<option value="${v}" ${Number(value) === v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
  function page() {
    const r = conf(), c = Timer.cfg();
    return `${back()}<h1>Réglages</h1>
      <details><summary>Comment ça marche ? (20 secondes)</summary><p>Tout est enregistré dès que vous le changez et s'applique aux prochaines séances.</p></details>
      <h2>Son</h2><div class="card"><div class="grid"><button data-tm="beeps" aria-pressed="${!!c.beeps}">Bips</button><button data-tm="voice" aria-pressed="${!!c.voice}">Voix</button></div>
      <label for="tm-volume">Volume des bips</label><input type="range" id="tm-volume" data-tmv="volume" min="0" max="1" step="0.05" value="${c.volume}">
      <label for="tm-mode">Avec la musique</label><select id="tm-mode" data-tmv="mode">${[["transient", "Avec ma musique"], ["ambient", "Mélangé (suit le mode silencieux)"], ["playback", "Prioritaire (coupe la musique)"]].map(([v, t]) => `<option value="${v}" ${c.mode === v ? "selected" : ""}>${t}</option>`).join("")}</select>
      <button data-st="test">Tester le son</button></div>
      <h2>Échauffement et retour au calme</h2><div class="card">${Session.toggles(false)}<p class="muted">Pour le complexe de la flemme :</p>${Session.toggles(true)}
      ${pick("warmSec", "Durée par mouvement d'échauffement", r.warmSec || 35, [[20, "20 s"], [35, "35 s"], [45, "45 s"]])}
      ${pick("coolSec", "Durée par étirement", r.coolSec || 30, [[20, "20 s"], [30, "30 s"], [45, "45 s"]])}</div>
      <h2>Repos</h2><div class="card">${pick("rest", "Entre les séries", r.rest || 0, [[0, "Comme prévu dans la séance"], [30, "30 s"], [45, "45 s"], [60, "60 s"], [90, "90 s"], [120, "2 min"]])}</div>
      <h2>Sauvegarde</h2><div class="card">${pick("backupDays", "Me rappeler d'exporter", r.backupDays ?? 14, [[7, "Tous les 7 jours"], [14, "Tous les 14 jours"], [30, "Tous les 30 jours"], [0, "Jamais"]])}
      <p class="muted">${D().lastBackup ? `Dernier export le ${fmt(D().lastBackup)}.` : "Aucun export pour le moment."}</p><button data-go="backup">Ouvrir la sauvegarde</button></div>`;
  }
  // Rappel : de nouvelles séances non exportées, et le délai choisi dépassé.
  function due() {
    const r = D().routine || {}, every = r.backupDays ?? 14, list = D().sessions || [], last = D().lastBackup;
    if (!every || (r.snooze && Date.now() < r.snooze) || !list.some(s => !last || s.date > last)) return false;
    return last ? Date.now() - Date.parse(last) > every * DAY : list.length >= 3;
  }
  const reminder = () => due() ? `<div class="card hi"><b>Pensez à sauvegarder</b><span class="muted">${D().lastBackup ? `Dernier export le ${fmt(D().lastBackup)}.` : "Vos séances n'ont jamais été exportées."} Sans fichier, elles sont perdues si l'application est effacée.</span>
    <div class="row"><button data-st="later">Plus tard</button><button class="main" data-act="export">Sauvegarder</button></div></div>` : "";
  // Ouvre directement le menu d'enregistrement du téléphone.
  const button = () => `<button data-act="export">Sauvegarder mes données</button><p class="muted center">${D().lastBackup ? `Dernière sauvegarde le ${fmt(D().lastBackup)}` : "Aucune sauvegarde pour le moment"}</p>`;
  function click(d) {
    if (d.st === "test") { Timer.audio(); Timer.beep(1100, 0.4); return Timer.say("Test du son"); }
    conf().snooze = Date.now() + 3 * DAY; Store.save(); render();
  }
  function change(t) { conf()[t.dataset.set] = Number(t.value); Store.save(); render(); }
  return { button, page, reminder, click, change };
})();
