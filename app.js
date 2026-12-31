const app = document.getElementById("app");
// Module santé masqué à la demande de l'utilisateur. Le code et les bilans sont conservés : remettre true pour le réafficher.
const HEALTH = false;
const D = () => Store.data;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let view = "home", step = 0, message = "";

// kind: text, one, multi
const QUESTIONS = [
  { title: "Blessures anciennes et actuelles", fields: [{ id: "injuries", kind: "text", label: "Décrivez-les, avec le côté et la date approximative. Écrivez « aucune » s'il n'y en a pas." },
    { id: "injuryZones", kind: "multi", label: "Zones concernées par ces blessures", options: [...Rules.ZONES, "Aucune"] }] },
  { title: "Opérations chirurgicales", fields: [
    { id: "surgery", kind: "text", label: "Lesquelles, et quand ? Écrivez « aucune » s'il n'y en a pas." },
    { id: "surgeryZones", kind: "multi", label: "Zones opérées", options: [...Rules.ZONES, "Aucune"] },
    { id: "hardware", kind: "one", label: "Avez-vous du matériel chirurgical en place (plaque, vis, clou…) ?", options: ["Oui", "Non", "Je ne sais pas"] }] },
  { title: "Douleurs", fields: [
    { id: "pain", kind: "multi", label: "Où ressentez-vous des douleurs ?", options: [...Rules.ZONES, "Aucune"] },
    { id: "intensity", kind: "range", label: "Intensité habituelle (0 à 10)" },
    { id: "worsening", kind: "one", label: "Une douleur est-elle nouvelle, inhabituelle ou en aggravation ?", options: ["Oui", "Non"] }] },
  { title: "Mobilité", fields: [{ id: "mobility", kind: "multi", label: "Quelles articulations bougent moins bien ?", options: [...Rules.ZONES, "Aucune"] }] },
  { title: "Stabilité", fields: [{ id: "stability", kind: "multi", label: "Quelles articulations vous semblent instables ?", options: [...Rules.ZONES, "Aucune"] }] },
  { title: "Mouvements difficiles", fields: [{ id: "moves", kind: "text", label: "Quels mouvements sont difficiles ou inconfortables ?" }] },
  { title: "Contre-indications", fields: [{ id: "contra", kind: "text", label: "Quelles contre-indications connaissez-vous ? Écrivez « aucune connue » si besoin." }] },
  { title: "Suivi médical et kinésithérapie", fields: [
    { id: "followup", kind: "one", label: "Un professionnel de santé a-t-il évalué vos limites ?", options: ["Oui, évalué avec des consignes", "Rendez-vous prévu", "Non, pas encore"] },
    { id: "care", kind: "text", label: "Suivi actuel (médecin, kiné, fréquence)" }] },
  { title: "Restrictions des professionnels", fields: [
    { id: "restrictions", kind: "text", label: "Recopiez les consignes telles quelles. Écrivez « aucune reçue » si besoin." },
    { id: "cleared", kind: "multi", label: "Zones que le professionnel a clairement autorisées à l'exercice", options: Rules.AREAS, help: "Ne cochez que ce qui vous a été dit explicitement. Sans effet si la question 8 n'indique pas une évaluation." }] },
  { title: "Autres éléments", fields: [{ id: "other", kind: "text", label: "Autre chose qui influence votre pratique ? (traitement, essoufflement, malaise…)" }] }
];
const OPTIONAL = ["care", "other", "cleared", "intensity"];

const missing = a => QUESTIONS.flatMap((q, i) => q.fields
  .filter(f => !OPTIONAL.includes(f.id) && !(Array.isArray(a[f.id]) ? a[f.id].length : String(a[f.id] ?? "").trim()))
  .map(f => `Question ${i + 1} : ${f.label}`));

function go(v) { view = v; message = ""; render(); scrollTo(0, 0); }
const last = () => D().checkups[D().checkups.length - 1];
function due() {
  if (!last()) return false;
  const d = new Date(last().date); d.setMonth(d.getMonth() + Number(D().settings.months || 3));
  return d < new Date();
}
const fmt = iso => new Date(iso).toLocaleDateString("fr-FR");
const back = (label = "Retour", action = SHARED.includes(view) ? origin : !D().tutorialSeen && (view === "equipment" || view === "backup") ? (view === "equipment" ? "about" : "welcome") : PARENT[view] || "home") => `<button class="link" data-go="${action}">‹ ${label}</button>`;

// Prénom choisi dans le profil ; vide si non renseigné.
const firstname = () => String(D().identity.firstname || "").trim().slice(0, 20);
const hello = text => firstname() ? `${text} ${firstname()}` : text;
const GLYPHS = {
  free: "M12 5v14M5 12h14", ready: "M5 7h14M5 12h14M5 17h9", flemme: "M8.5 9c-2-7 9-7 7 0M12 9a6 6 0 1 0 .01 0", routes: "M5 19c0-6 14-4 14-10M5 19h.01M19 5v4h-4", create: "M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3",
  mine: "M7 4h10v16l-5-4-5 4z", program: "M5 6h14v14H5zM5 10h14M9 3v4M15 3v4", surprise: "M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.500 4-3M13 10c1-2 2-3 4-3h3M18 4l3 3-3 3M18 14l3 3-3 3", cycle: "M19 9a7.5 7.5 0 1 0 .4 5M19 4v5h-5M12 8v4l3 2", calendar: "M4 6h16v14H4zM4 11h16M8 3v4M16 3v4M8 15h.01M12 15h.01M16 15h.01", challenge: "M7 4h10v5a5 5 0 0 1-10 0zM12 14v4M8 20h8", power: "M3 12h18M6 8v8M9 6v12M15 6v12M18 8v8", exercises: "M11 4a7 7 0 1 0 .01 0M16 16l4 4", timer: "M12 6a7 7 0 1 0 .01 0M12 9v4l3 2M10 3h4" };
const tile = (v, title, sub, attr = `data-go="${v}"`) => `<button class="tile" ${attr}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GLYPHS[v]}"/></svg><b>${title}</b><span>${sub}</span></button>`;
// Groupes repliés de Séances : chacun garde l'état choisi.
const more = (id, title, sub, tiles) => { const on = !!D().open?.[id]; return `<div class="card fold"><button data-act="fold" data-id="${id}" aria-expanded="${on}"><b>${title}</b><span class="muted">${sub}</span><i>${on ? "−" : "+"}</i></button>${on ? `<div class="tiles">${tiles}</div>` : ""}</div>`; };
function seances() {
  return `<h1>Séances</h1>
  ${Free.active() ? Free.card() : ""}
  <button class="card" data-go="paths"><b>Mon parcours</b><span class="muted">Débuter, reprendre, varier ou progresser en salle</span></button>
  ${Gym.list().length > 1 ? Gym.bar() : ""}
  <div class="tiles">
    ${Free.active() ? "" : tile("free", "Séance libre", D().freeQuick ? "Saisie rapide" : "Au fur et à mesure")}
    ${tile("surprise", "Séance surprise", "Selon votre temps")}
    ${tile("flemme", "Complexe de la flemme", "Courte, une kettlebell")}
    ${tile("routes", "Complexes kettlebell", "Complet et 5 parcours")}
    ${tile("cycle", "Cycle musculaire", Cycle.on() ? "Séries et récupération" : "Séries par muscle")}
    ${tile("calendar", "Calendrier", "Séances faites et prévues", 'data-ag="cal"')}</div>
  ${more("guided", "Séances prêtes et programme", "Poussée, tirage, jambes, plusieurs semaines", tile("ready", "Séances prêtes", "45 ou 60 min") + tile("program", "Mon programme", "4, 6 ou 8 semaines"))}
  ${more("own", "Mes séances", "Créer, enregistrer, partager", tile("create", "Créer une séance", "Exercices et réglages", 'data-db="create"') + tile("mine", "Mes séances", "Vos séances enregistrées"))}
  ${more("force", "Défis et force", "Pompes, squat, couché, terre", tile("challenge", "Défis pompes", "Objectif ou cumul du jour") + tile("power", "Powerlifting", "Squat, couché, terre"))}
  ${more("tools", "Outils", "Bibliothèque et chronomètre", tile("exercises", "Bibliothèque", "Animations et consignes") + tile("timer", "Chronomètre", "Tours, effort, repos"))}`;
}

function profile() {
  const c = last();
  const health = D().draft ? "Questionnaire commencé : à terminer" : !c ? "À compléter" : due() ? "Bilan à renouveler" : `Validé le ${fmt(c.date)}`;
  const card = (v, title, sub) => `<button class="card" data-go="${v}"><b>${title}</b><span class="muted">${sub}</span></button>`;
  const id = D().identity, av = D().availability;
  return `<h1>Profil</h1>
  <p class="muted">Vos données restent sur cet appareil.</p>
  ${HEALTH ? card("health", "Santé et limitations", health) : ""}
  ${HEALTH && c && Rules.needsDoctor(c.answers) ? `<div class="warn">Votre dernier bilan signale une douleur forte ou en aggravation. Demandez un avis médical avant de vous entraîner.</div>` : ""}
  ${card("identity", "Identité sportive", [esc(firstname()), id.age && `${esc(id.age)} ans`, id.height && `${esc(id.height)} cm`, id.weight && `${esc(String(id.weight).replace(".", ","))} kg`].filter(Boolean).join(" · ") || "Prénom, âge, taille, poids, niveau")}
  ${card("goals", "Objectifs", esc(asList(D().goals.main).join(", ")) || "Recomposition, muscle, objectifs intermédiaires")}
  ${card("availability", "Disponibilités", av.sessions ? `${esc(av.sessions)} séance(s) par semaine` : "Jours, durée, contraintes")}
  ${card("gyms", "Mes salles", Gym.list().length ? esc(Gym.list().map(g => g.name).join(", ")) : "Basic-Fit, Fitness Park… un suivi par salle")}
  ${card("equipment", "Matériel", Equipment.count() ? `${Equipment.count()} élément(s)` : "Kettlebells, élastiques, accessoires")}
  ${card("settings", "Réglages", "Son, échauffement, repos, rappel de sauvegarde")}
  ${card("backup", "Sauvegarde", D().lastBackup ? `Dernier export le ${fmt(D().lastBackup)}` : "Aucun export pour le moment")}
  ${card("help", "Aide", "Mode d'emploi et mots du sport")}`;
}

const TABS = [["home", "Aujourd'hui"], ["seances", "Séances"], ["progress", "Progrès"], ["profile", "Profil"]];
// Onglet d'origine des écrans ouverts depuis Aujourd'hui ou Séances.
let origin = "seances", viaRoutes = false;
const SHARED = ["paths", "surprise", "mine", "routes", "program", "flemme", "timer", "session", "exercises", "coach", "challenge", "power", "ready", "free"];
const PARENT = { gyms: "profile", help: "profile", tutorial: "help", cycle: "seances", cycleset: "seances", edit: "progress", free: "home", welcome: "profile", about: "welcome", identity: "profile", goals: "profile", availability: "profile", equipment: "profile", backup: "profile", flemme: "home", mine: "home", settings: "profile", coach: "home", challenge: "seances", power: "seances", ready: "seances", routes: "home", program: "home", health: "profile", history: "progress" };
const nav = () => {
  if (!D().tutorialSeen || view === "welcome" || view === "about" || view === "tutorial" || view === "question" || view === "recap" || (view === "session" && Session.inProgress())) return "";
  const raw = TABS.some(t => t[0] === view) || ["choose", "calendar"].includes(view) ? view : SHARED.includes(view) ? (origin === "cycle" ? PARENT.cycle : origin) : PARENT[view] || "home", tab = ["choose", "calendar"].includes(raw) ? (Agenda.origin() === "cycle" ? PARENT.cycle : Agenda.origin()) : raw;
  return `<nav>${TABS.map(([v, t]) => `<button data-go="${v}" ${tab === v ? 'aria-current="page"' : ""}>${t}</button>`).join("")}</nav>`;
};

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
const FORMS = {
  identity: ["Identité sportive", [
    ["firstname", "Prénom (facultatif)", "text"],
    ["sex", "Sexe", "one", ["Homme", "Femme", "Non précisé"]],
    ["age", "Âge", "select", range(16, 99)],
    ["height", "Taille (cm)", "select", range(140, 210)],
    ["weight", "Poids (kg)", "kg"],
    ["level", "Niveau sportif", "one", ["Débutant", "Reprise après une pause", "Intermédiaire", "Confirmé"]],
    ["sports", "Activités déjà pratiquées", "multi", ["Musculation", "Kettlebell", "Course", "Sports collectifs", "Arts martiaux", "Autre"]],
    ["history", "Précisions (facultatif)", "area"]]],
  goals: ["Objectifs", [
    ["main", "Objectifs principaux", "multi", ["Recomposition corporelle", "Perdre du gras", "Prendre du muscle", "Gagner en force", "Améliorer le cardio", "Gagner en mobilité"]],
    ["steps", "Objectifs intermédiaires", "multi", ["Être régulier 4 semaines", "Réduire le tour de taille", "Progresser en charges", "Faire plus de répétitions", "Finir une séance complète"]],
    ["notes", "Précisions (facultatif)", "area"]]],
  availability: ["Disponibilités", [
    ["sessions", "Séances par semaine", "one", range(1, 7)],
    ["days", "Jours disponibles", "multi", ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]],
    ["minutes", "Durée d'une séance (minutes)", "one", ["20", "30", "30 à 45", "45", "60", "60+"]],
    ["constraints", "Contraintes ponctuelles (facultatif)", "area"]]]
};
const asList = v => Array.isArray(v) ? v : v ? [String(v)] : [];
function form(key) {
  const [title, fields] = FORMS[key];
  return `${back()}<h1>${title}</h1>${fields.map(f => field(key, f)).join("")}<button class="main" data-go="profile">Terminé</button><p class="muted">Enregistré au fur et à mesure.</p>`;
}
function field(key, [id, label, type, options]) {
    const v = D()[key][id];
    if (type === "area") return `<div><label for="${id}">${label}</label><textarea id="${id}" data-form="${key}" rows="3">${esc(v)}</textarea></div>`;
    if (type === "text") return `<div><label for="${id}">${label}</label><input type="text" id="${id}" data-form="${key}" maxlength="20" autocomplete="given-name" value="${esc(v)}"></div>`;
    if (type === "kg") {
      // Deux listes : les kilos puis la décimale, pour saisir à 0,1 kg près.
      const n = parseFloat(String(v ?? "").replace(",", ".")), has = Number.isFinite(n), tenths = has ? Math.round(n * 10) : 0;
      const kilos = has ? Math.floor(tenths / 10) : "";
      return `<p><b>${label}</b></p><div class="row"><select data-kg="int" aria-label="Kilos"><option value="">Choisir</option>${range(30, 220).map(o => `<option value="${o}" ${String(kilos) === o ? "selected" : ""}>${o}</option>`).join("")}</select><select data-kg="dec" aria-label="Centaines de grammes">${range(0, 9).map(o => `<option value="${o}" ${has && tenths % 10 === Number(o) ? "selected" : ""}>,${o} kg</option>`).join("")}</select></div>`;
    }
    // Une ancienne saisie libre reste proposée tant qu'elle n'est pas remplacée.
    const all = [...new Set([...options, ...asList(v)])];
    if (type === "select") return `<div><label for="${id}">${label}</label><select id="${id}" data-form="${key}"><option value="">Choisir</option>${all.map(o => `<option ${String(v) === o ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></div>`;
    return `<p><b>${label}</b></p><div class="grid">${all.map(o => `<button aria-pressed="${type === "multi" ? asList(v).includes(o) : String(v) === o}" data-profile="${key}" data-id="${id}" data-kind="${type}" data-value="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
}

function health() {
  const c = last();
  return `${back()}<h1>Santé et limitations</h1>
  <p class="muted">10 questions. Ce questionnaire ne pose aucun diagnostic.</p>
  <button class="main" data-act="start">${D().draft ? "Reprendre le questionnaire" : c ? "Refaire un bilan" : "Commencer"}</button>
  <p class="muted">Refaites un bilan en cas de blessure, de nouvelle douleur, d'évolution de la mobilité ou de changement médical.</p>
  <label for="months">Rappel de bilan régulier</label>
  <select id="months">${[1, 3, 6].map(m => `<option value="${m}" ${Number(D().settings.months) === m ? "selected" : ""}>Tous les ${m} mois</option>`).join("")}</select>
  ${D().checkups.length ? `<h2>Historique des bilans</h2>` : ""}
  ${D().checkups.map((b, i) => `<button class="card" data-view="${i}"><b>Bilan du ${fmt(b.date)}</b><span class="muted">${esc(Rules.blocked(b.answers).join(", ") || "Aucune zone exclue")}</span></button>`).reverse().join("")}`;
}

function question() {
  const q = QUESTIONS[step], a = D().draft;
  const field = f => {
    if (f.kind === "text") return `<label for="${f.id}">${f.label}</label><textarea id="${f.id}" data-answer rows="4">${esc(a[f.id])}</textarea>`;
    if (f.kind === "range") return `<label for="${f.id}">${f.label} : <span id="out">${a[f.id] === undefined ? "non indiquée" : esc(a[f.id])}</span></label><input type="range" id="${f.id}" data-answer min="0" max="10" value="${esc(a[f.id] ?? 0)}">`;
    const on = o => f.kind === "multi" ? (a[f.id] || []).includes(o) : a[f.id] === o;
    return `<p><b>${f.label}</b></p>${f.help ? `<p class="muted">${f.help}</p>` : ""}<div class="${f.options.length > 3 ? "grid" : "list"}">${f.options.map(o => `<button aria-pressed="${on(o)}" data-field="${f.id}" data-kind="${f.kind}" data-value="${esc(o)}">${o}</button>`).join("")}</div>`;
  };
  return `${back(step ? "Question précédente" : "Quitter (réponses gardées)", step ? "prev" : "health")}
  <p class="muted">Question ${step + 1} sur ${QUESTIONS.length}</p><div class="bar"><i style="width:${(step + 1) * 10}%"></i></div>
  <h1>${q.title}</h1>${q.fields.map(field).join("")}
  <button class="main" data-act="next">${step === QUESTIONS.length - 1 ? "Voir le récapitulatif" : "Continuer"}</button>`;
}

function summary(a) {
  return `<div class="card"><dl>${QUESTIONS.flatMap(q => q.fields.map(f => {
    const v = a[f.id];
    const text = Array.isArray(v) ? v.join(", ") : v;
    return `<dt>${q.title} · ${f.label.split(" Écrivez")[0]}</dt><dd>${esc(text) || "Sans réponse"}</dd>`;
  })).join("")}</dl></div>
  <h2>Zones exclues du programme</h2>
  <div class="warn">${esc(Rules.blocked(a).join(", ") || "Aucune zone exclue.")}<br><br>Un exercice qui sollicite une zone exclue ne sera pas proposé automatiquement. L'application ne sait pas interpréter vos textes libres : relisez vos consignes.</div>
  ${Rules.needsDoctor(a) ? `<div class="warn">Douleur forte ou en aggravation : demandez un avis médical avant de vous entraîner.</div>` : ""}`;
}

const zonesDone = a => !!(a.injuryZones?.length && a.surgeryZones?.length);
function recap() {
  const a = D().draft, m = missing(a);
  return `${back("Corriger mes réponses", "correct")}<h1>Vérifiez avant de valider</h1>
  ${m.length ? `<div class="warn"><b>Informations manquantes</b><br>${m.map(esc).join("<br>")}</div>` : `<p class="ok">Toutes les questions nécessaires ont une réponse.</p>`}
  ${summary(a)}
  <label class="check"><input type="checkbox" id="agree">J'ai relu et ces informations sont exactes.</label>
  ${zonesDone(a) ? "" : `<div class="warn">Pour valider, cochez les zones des questions 1 et 2, ou « Aucune ».</div>`}
  <button class="main" id="validate" data-act="validate" disabled>Valider mon bilan</button>`;
}

let shown = 0;
const past = () => { const b = D().checkups[shown]; return `${back("Retour à la santé", "health")}<h1>Bilan du ${fmt(b.date)}</h1>${summary(b.answers)}`; };

function backup() {
  return `${back()}<h1>Sauvegarde</h1><p class="muted">Version 54</p>
  <p>Exportez un fichier pour ne pas perdre vos données.</p>
  <div class="warn">Ce fichier contient vos données personnelles et n'est pas chiffré. Rangez-le dans un endroit privé et ne le mettez jamais sur GitHub.</div>
  <button class="main" data-act="export">Exporter mes données</button>
  <label for="file">Restaurer depuis un fichier</label><input type="file" id="file" class="btn" accept=".json,application/json">
  <p class="muted">La restauration remplace les données actuelles.</p>`;
}

const HELP = [
  ["Mes salles", "Dans Profil, ajoutez vos salles. Sur machine et poulie, la dernière charge, les courbes et les records sont suivis séparément dans chacune, car les machines ne sont pas équivalentes."],
  ["Deux exercices à la suite (superset)", "En séance libre, choisissez un exercice puis « Ajouter un 2e exercice ». Les deux s'affichent côte à côte et s'enregistrent ensemble."],
  ["Quatre onglets", "Aujourd'hui : votre séance et votre semaine. Séances : tout pour s'entraîner. Progrès : vos mesures. Profil : vos informations."],
  ["Votre parcours", "Débuter, reprendre en douceur, varier ou progresser en salle : choisissez le vôtre depuis l'accueil ou Séances. Il s'adapte après chaque séance."],
  ["Votre séance du jour", "Elle se remplit avec un programme, un objectif coché dans Profil ou une séance planifiée. Sinon, « Démarrer » vous laisse choisir."],
  ["Le calendrier", "Touchez « Ma semaine » pour l'ouvrir. Touchez un jour pour voir la séance faite, ou pour en prévoir, déplacer ou supprimer une."],
  ["Corriger une séance", "Une erreur de charge ou de répétitions ? Un exercice oublié ? Touchez « Corriger » à la fin de la séance, dans l'historique ou dans le calendrier."],
  ["Le cycle musculaire", "Dans Séances : fixez un nombre de séries et une récupération par muscle, sur 7 jours ou plus. L'application compte pour vous."],
  ...(HEALTH ? [["La santé d'abord", "Répondez aux 10 questions, vérifiez le récapitulatif, puis validez. Une zone non clarifiée reste exclue."]] : []),
  ["Votre matériel", "Ouvrez « Matériel » et ajoutez ce que vous possédez avec les boutons."],
  ["Vos charges", "Sur les exercices avec kettlebell, haltères, barre ou machine, choisissez les kilos. La dernière charge est reproposée."],
  ["Le chronomètre", "Réglez tours, effort et repos, puis Démarrer. Gardez l'application affichée."],
  ["Le programme", "Depuis Séances, créez un cycle de 4, 6 ou 8 semaines, à la maison ou en salle. La prochaine séance vous attend à l'accueil."],
  ["Complexes kettlebell", "Le complexe complet, celui de la flemme et cinq parcours, à lancer depuis Séances."],
  ["Mon coach et vos progrès", "Le coach commente vos séances sur Aujourd'hui. L'analyse détaillée est dans Progrès."],
  ["Échauffement", "Il précède chaque séance et un retour au calme la termine. Les deux se désactivent ou se passent."],
  ["Mes séances et Réglages", "Enregistrez vos propres séances depuis Séances. Le son, les durées et le rappel de sauvegarde sont dans Profil, Réglages."],
  ["La séance guidée", "Choisissez un format et une séance, modifiez la liste, puis Démarrer. « Passer » remplace un exercice."],
  ["Saisie rapide", "Dans Séance libre, choisissez « Saisie rapide » pour noter charge, répétitions et nombre de séries en une fois. À la fin, indiquez l'heure et la durée."],
  ["Séance libre", "Depuis Aujourd'hui, construisez votre séance en vous entraînant : choisissez un exercice, validez vos séries, et comparez avec vos dernières performances."],
  ["Les exercices", "Dans Séances, ouvrez « Bibliothèque » : animation, ralenti, étape par étape et consignes."],
  ["Sauvegardez", "Exportez régulièrement un fichier depuis « Sauvegarde »."],
  ["En cas de douleur", "Passez l'exercice qui ne vous convient pas. Douleur inhabituelle, croissante ou persistante : arrêtez et demandez un avis médical."]
];
// Au premier lancement : l'essentiel seulement. Tout le reste est dans Profil > Aide.
const SLIDES = [
  ["Quatre onglets", "Aujourd'hui : votre séance. Séances : tout pour s'entraîner. Progrès : vos résultats. Profil : vos réglages et l'aide."],
  ["Choisissez un parcours", "Débuter, reprendre en douceur, varier ou progresser en salle : l'application prépare vos séances. Vous préférez choisir ? Prenez « Séance libre »."],
  ["Vos données et votre santé", "Tout reste sur ce téléphone : exportez une sauvegarde de temps en temps. Douleur inhabituelle, croissante ou persistante : arrêtez et demandez un avis médical."]
];
const helpPage = () => `${back()}<h1>Aide</h1><p class="muted">Touchez une question pour lire la réponse.</p>${HELP.map(([t, x]) => `<details class="help"><summary>${t}</summary><p>${x}</p></details>`).join("")}
  <h2>Les mots du sport</h2>${WORDS.map(([t, x]) => `<details class="help"><summary>${t}</summary><p>${x}</p></details>`).join("")}
  <button class="link" data-go="tutorial">Revoir le tutoriel</button><button class="link" data-go="welcome">Revoir l'écran de bienvenue</button>`;
const WORDS = [["Série, répétition", "Une répétition est un mouvement complet. Une série est un groupe de répétitions sans pause. « 3 × 10 » : trois séries de dix."],
  ["Circuit", "Les exercices s'enchaînent avec un temps d'effort et un temps de repos."],
  ["AMRAP", "Le plus de tours possible de la liste, dans le temps donné."],
  ["EMOM", "À chaque nouvelle minute, vous faites les répétitions, puis vous vous reposez jusqu'à la minute suivante."],
  ["Poussée et tirage (push, pull)", "Poussée : pectoraux, épaules, triceps. Tirage : dos, biceps."],
  ["1RM", "La charge maximale que vous pourriez soulever une seule fois. L'application l'estime, inutile de la tester."],
  ["Gainage", "Tenir une position, ventre serré, sans bouger le dos."]];
let slide = 0;
const tutorial = () => `<p class="muted">${slide + 1} sur ${SLIDES.length}</p><h1>${SLIDES[slide][0]}</h1><p>${SLIDES[slide][1]}</p>
  <button class="main" data-act="slide">${slide === SLIDES.length - 1 ? "C'est compris" : "Suivant"}</button><button data-act="skip">Passer</button>`;

function render() {
  const pages = { gyms: Gym.page, help: helpPage, ready: Ready.page, power: Power.page, challenge: Challenge.page, seances, welcome: Welcome.page, about: Welcome.about, mine: Mine.page, settings: Settings.page, coach: Coach.page, preview: Preview.page, routes: Routes.page, program: Program.page, flemme: Dashboard.flemme, profile, progress: Dashboard.progress, paths: Path.page, surprise: Path.surprisePage, cycle: Cycle.page, cycleset: Cycle.settings, edit: Edit.page, choose: Agenda.page, calendar: Agenda.calendar, free: Free.page, session: Session.html, history: Session.history, exercises: Exercises.html, equipment: Equipment.html, timer: Timer.html, home: Dashboard.home, health, question, recap, past, backup, tutorial, identity: () => form("identity"), goals: () => form("goals"), availability: () => form("availability") };
  app.innerHTML = (Store.error ? `<div class="warn">${Store.error} Restaurez une sauvegarde depuis « Sauvegarde ».</div>` : "") + (message ? `<div class="warn" role="status">${esc(message)}</div>` : "") + pages[view]() + nav();
  if (view === "preview") Preview.draw();
  if (view === "timer") Timer.paint();
  if (view === "challenge") Challenge.resume();
  if (view === "power") Power.resume();
  if (view === "exercises") Exercises.draw();
  app.classList.toggle("live", view === "session" && Session.inProgress());
  if (view === "session") { Session.draw(); Session.paint(); }
  if (view === "free") Free.draw();
}

async function exportData() {
  const name = `mon-coach-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([Store.export()], name, { type: "application/json" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
    else {
      const l = document.createElement("a"); l.href = URL.createObjectURL(file); l.download = name; l.click();
      setTimeout(() => URL.revokeObjectURL(l.href), 1000);
    }
    D().lastBackup = new Date().toISOString(); Store.save(); message = "Sauvegarde effectuée."; render();
  } catch (e) { if (e.name !== "AbortError") { message = "Export impossible."; render(); } }
}

app.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.db) Dashboard.click(d);
  else if (d.se) Session.click(d);
  else if (d.fr) Free.click(d);
  else if (d.ag) Agenda.click(d);
  else if (d.ed) Edit.click(d);
  else if (d.cy) Cycle.click(d);
  else if (d.pa) Path.click(d);
  else if (d.gy) Gym.click(d);
  else if (d.act === "angym") { Analysis.at(d.v); const y = scrollY; render(); scrollTo(0, y); }
  else if (d.pg) Program.click(d);
  else if (d.wc) Welcome.click(d);
  else if (d.rt) Routes.click(d);
  else if (d.pv) Preview.click(d);
  else if (d.my) Mine.click(d);
  else if (d.ch) Challenge.click(d);
  else if (d.pw) Power.click(d);
  else if (d.rd) Ready.click(d);
  else if (d.st) Settings.click(d);
  else if (d.ex) Exercises.click(d);
  else if (d.eq) Equipment.click(d);
  else if (d.tm) Timer.click(d);
  else if (d.go === "prev") { step--; go("question"); }
  else if (d.go === "correct") { step = 0; go("question"); }
  else if (d.go === "tutorial") { slide = 0; go("tutorial"); }
  else if (d.go) {
    if (d.go === "gyms") PARENT.gyms = ["free", "seances"].includes(view) ? view : "profile";
    if (d.go === "surprise" && ["paths", "seances", "home"].includes(view)) Path.come(view);
    if (d.go === "flemme") viaRoutes = view === "routes";
    if (d.go === "cycle" && ["home", "seances"].includes(view)) PARENT.cycle = PARENT.cycleset = view;
    if (["home", "seances", "choose"].includes(view)) { origin = view; if (d.go === "session") Session.toStep(1); }
    if (d.go === "free") Free.open();
    Exercises.reset(); Session.reset(); go(d.go);
  }
  else if (d.view) { shown = Number(d.view); go("past"); }
  else if (d.profile) {
    const o = D()[d.profile], v = d.value, list = asList(o[d.id]);
    o[d.id] = d.kind === "one" ? v : list.includes(v) ? list.filter(x => x !== v) : [...list, v];
    Store.save(); const y = scrollY; render(); scrollTo(0, y);
  }
  else if (d.field) {
    const a = D().draft, v = d.value;
    if (d.kind === "one") a[d.field] = v;
    else {
      let list = a[d.field] || [];
      list = list.includes(v) ? list.filter(x => x !== v) : v === "Aucune" ? [v] : [...list.filter(x => x !== "Aucune"), v];
      a[d.field] = list;
    }
    Store.save(); const y = scrollY; render(); scrollTo(0, y);
  }
  else if (d.act === "start") {
    // Un nouveau bilan reprend le précédent, sauf les autorisations, à reconfirmer.
    if (!D().draft) { D().draft = last() ? JSON.parse(JSON.stringify(last().answers)) : {}; if (last()) { delete D().draft.followup; delete D().draft.cleared; delete D().draft.worsening; } Store.save(); }
    step = 0; go("question");
  }
  else if (d.act === "next") { if (step < QUESTIONS.length - 1) { step++; go("question"); } else go("recap"); }
  else if (d.act === "validate") {
    D().checkups.push({ date: new Date().toISOString(), answers: D().draft, missing: missing(D().draft).length });
    D().draft = null; const ok = Store.save(); go("health"); message = ok ? "Bilan validé et enregistré." : "Bilan non enregistré."; render();
  }
  else if (d.act === "export") exportData();
  else if (d.act === "slide" && slide < SLIDES.length - 1) { slide++; render(); }
  else if (d.act === "fold") { const o = D().open || (D().open = {}); o[d.id] = !o[d.id]; Store.save(); const y = scrollY; render(); scrollTo(0, y); }
  else if (d.act === "slide" || d.act === "skip") { if (!D().tutorialSeen) delete D().plan; D().tutorialSeen = true; Store.save(); go("home"); }
});
app.addEventListener("input", e => {
  const t = e.target;
  if (t.dataset.form) { D()[t.dataset.form][t.id] = t.value; Store.save(); }
  else if ("answer" in t.dataset) { D().draft[t.id] = t.value; if (t.type === "range") document.getElementById("out").textContent = t.value; Store.save(); }
});
app.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.exv) Exercises.change(t);
  if (t.dataset.sev) Session.change(t);
  if (t.dataset.frv) Free.change(t);
  if (t.dataset.edv) Edit.change(t);
  if (t.dataset.cyv) Cycle.change(t);
  if (t.dataset.gyv) Gym.change(t);
  if (t.dataset.pgv) Program.change(t);
  if (t.dataset.set) Settings.change(t);
  if (t.dataset.an) { Analysis.pick(t.value); const y = scrollY; render(); scrollTo(0, y); }
  if (t.dataset.kg) {
    const int = document.querySelector("[data-kg=int]").value, dec = document.querySelector("[data-kg=dec]").value;
    D().identity.weight = int ? `${int}.${dec}` : ""; if (int) Dashboard.addMeasure(D().identity.weight); Store.save();
  }
  if (t.dataset.fl) Dashboard.pick(Number(t.value));
  if (t.dataset.eqs) Equipment.change(t);
  if (t.dataset.tmv) Timer.change(t);
  if (t.id === "agree") document.getElementById("validate").disabled = !t.checked || !zonesDone(D().draft);
  if (t.id === "months") { D().settings.months = Number(t.value); Store.save(); }
  if (t.id === "file" && t.files[0]) {
    const file = t.files[0];
    if (!confirm("Remplacer toutes les données actuelles par ce fichier ?")) { t.value = ""; return; }
    file.text().then(text => { message = Store.restore(text) ? "Données restaurées." : "Ce fichier n'est pas une sauvegarde valide."; render(); });
  }
});

if (!D().tutorialSeen && !Store.error) view = "welcome";
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
