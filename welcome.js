// Premier lancement : avertissement et contenu, informations facultatives, puis matériel.
const Welcome = (() => {
  let read = false;
  const CONTENT = [["upper", "Haut du corps et gainage"], ["full", "Corps complet"]];
  const ready = () => (read || D().welcomed) && D().content;
  function page() {
    return `<h1>Bienvenue</h1>
    <div class="card"><p><b>Avant de commencer</b></p>
    <p>Cette application est une version d'essai. Elle ne donne pas d'avis médical, et les exercices n'ont pas été relus par un coach diplômé.</p>
    <p>En cas de blessure, de maladie ou de doute, demandez d'abord un avis médical. Douleur inhabituelle, croissante ou malaise : arrêtez.</p>
    <p>L'application ne filtre rien selon votre santé. Vos données restent sur ce téléphone.</p></div>
    ${D().welcomed ? "" : `<label class="check"><input type="checkbox" data-wcread ${read ? "checked" : ""}>J'ai lu et compris.</label>`}
    <p><b>Que voulez-vous travailler ?</b></p>
    <div class="grid">${CONTENT.map(([v, t]) => `<button data-wc="content" data-v="${v}" aria-pressed="${D().content === v}">${t}</button>`).join("")}</div>
    <button class="main" data-wc="next" ${ready() ? "" : "disabled"}>Continuer</button>
    ${D().tutorialSeen ? "" : `<button class="link" data-go="backup">J'ai déjà une sauvegarde ›</button>`}`;
  }
  // Les mêmes champs que dans Profil : rien n'est obligatoire.
  const ASK = { identity: ["firstname", "sex", "age", "height", "weight", "level"], goals: ["main"], availability: ["sessions", "minutes"] };
  const about = () => `${back("Retour", "welcome")}<h1>Vos informations</h1>
    <p class="muted">Tout est facultatif et reste sur ce téléphone. Vous pourrez les mettre à jour dans Profil.</p>
    ${Object.entries(ASK).map(([key, ids]) => ids.map(id => field(key, FORMS[key][1].find(f => f[0] === id))).join("")).join("")}
    <button class="main" data-wc="done">${D().tutorialSeen ? "Terminé" : "Continuer : mon matériel"}</button>`;
  function click(d) {
    if (d.wc === "done") return go(D().tutorialSeen ? "profile" : "equipment");
    if (d.wc === "content") { D().content = d.v; Session.useTemplate(d.v); Store.save(); return render(); }
    if (!ready()) return;
    D().welcomed = true; Store.save();
    go("about");
  }
  document.addEventListener("change", e => { if ("wcread" in e.target.dataset) { read = e.target.checked; render(); } });
  return { page, about, click };
})();
