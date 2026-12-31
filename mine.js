// « Mes séances » : vos séances nommées, enregistrées sur l'appareil.
const Mine = (() => {
  const FORMAT = { series: "Séries", circuit: "Circuit", amrap: "Le plus de tours (AMRAP)", emom: "À la minute (EMOM)", tours: "Tours enchaînés" };
  const list = () => D().custom || (D().custom = []);
  const ex = id => Exercises.LIST.find(e => e.id === id);
  const weights = () => Object.entries(Equipment.get().kettlebells).filter(([, n]) => Number(n) > 0).map(([w]) => Number(w)).sort((a, b) => a - b);
  // Seuls les exercices encore possibles avec le matériel actuel sont lancés.
  function launch(s) {
    const items = s.items.filter(i => ex(i.id) && (i.extra || Exercises.usable(ex(i.id)))).map(i => ({ ...i, kg: Loads.fix(ex(i.id), i.kg) })).map(Gym.mine);
    return { title: s.name, format: s.format, values: { ...s.values }, items };
  }
  // Partage : un code texte, sans serveur. Il contient la séance seule (nom, format, réglages, exercices),
  // jamais les charges ni les données personnelles.
  let importing = false, code = "", note = "";
  const clean = t => String(t || "").replace(/[<>&"]/g, "").trim().slice(0, 40);
  function encode(s) {
    const json = JSON.stringify({ n: s.name, f: s.format, v: s.values, i: s.items.map(i => i.id) });
    return "COACH1:" + btoa(String.fromCharCode(...new TextEncoder().encode(json))) + ".";
  }
  // Accepte le message entier : seul le code est lu. Tout ce qui arrive est vérifié.
  function decode(text) {
    const m = String(text).match(/COACH1:([A-Za-z0-9+\/=\s]+)\./);
    if (!m) return null;
    try {
      const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/\s/g, "")), c => c.charCodeAt(0))));
      if (!FORMAT.hasOwnProperty(d.f) || !Array.isArray(d.i)) return null;
      const values = {};
      Object.entries(Session.limits).forEach(([k, [, min, max, , start]]) => { const n = Math.round(Number(d.v?.[k])); values[k] = Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : start; });
      const ids = d.i.slice(0, 30), items = ids.filter(id => ex(id)).map(id => ({ id, kg: Loads.fix(ex(id)), ...(Exercises.usable(ex(id)) ? {} : { extra: true }) }));
      return items.length ? { name: clean(d.n) || "Séance reçue", format: d.f, values, items, unknown: ids.length - items.length } : null;
    } catch { return null; }
  }
  function share(s) {
    const text = `Séance « ${s.name} » pour Mon coach. Copie tout ce message, puis dans l'appli : Séances > Mes séances > Importer une séance.\n\n${encode(s)}`;
    const manual = () => { code = text; note = "Copiez ce message et envoyez-le."; render(); scrollTo(0, 0); };
    const copy = () => navigator.clipboard ? navigator.clipboard.writeText(text).then(() => { note = "Message copié : collez-le dans votre messagerie."; render(); scrollTo(0, 0); }, manual) : manual();
    if (navigator.share) navigator.share({ text }).catch(e => { if (e.name !== "AbortError") copy(); });
    else copy();
  }
  function receive() {
    const s = decode(document.getElementById("my-code").value);
    if (!s) { alert(/DEFI1:/.test(document.getElementById("my-code").value) ? "Ce message est un défi : ouvrez Séances > Défis pompes > Importer un défi." : "Code non reconnu. Copiez le message en entier puis réessayez."); return; }
    const { unknown, ...session } = s;
    list().push({ id: String(Date.now()), ...session }); Store.save();
    importing = false; note = `« ${s.name} » ajoutée.${unknown ? ` ${unknown} exercice(s) inconnu(s) : mettez votre appli à jour puis réimportez.` : ""}`;
    render(); scrollTo(0, 0);
  }
  // Bloc ajouté sous la préparation d'une séance libre.
  function saver(p) {
    if (!p.items.length) return "";
    const current = list().find(s => s.id === p.editing), name = current ? current.name : `Ma séance ${list().length + 1}`;
    return `<div class="card"><label for="my-name">Nom de la séance</label><input type="text" id="my-name" maxlength="40" value="${esc(name)}">
      <button data-my="save">${current ? "Enregistrer les modifications" : "Ajouter à Mes séances"}</button>
      ${current ? `<button data-my="copy">Enregistrer comme nouvelle séance</button>` : ""}</div>`;
  }
  function page() {
    return `${back()}<h1>Mes séances</h1>
      <details><summary>Comment ça marche ? (20 secondes)</summary><p>1. Touchez « Créer une séance », puis choisissez format, exercices et réglages.</p><p>2. Donnez-lui un nom et ajoutez-la à Mes séances.</p><p>3. Relancez-la ici en un toucher.</p><p>4. « Partager » envoie la séance à un ami. Il copie le message puis touche « Importer une séance ». Vos charges et données ne sont pas envoyées.</p></details>
      ${note ? `<p class="ok">${esc(note)}</p>` : ""}
      ${code ? `<div class="card"><textarea rows="6" readonly aria-label="Message à envoyer">${esc(code)}</textarea></div>` : ""}
      <button class="main" data-my="new">Créer une séance</button>
      ${importing ? `<div class="card"><label for="my-code">Collez ici le message reçu</label><textarea id="my-code" rows="5" autocomplete="off"></textarea>
        <div class="row"><button data-my="cancel">Annuler</button><button class="main" data-my="receive">Ajouter la séance</button></div></div>` : `<button data-my="import">Importer une séance</button>`}
      ${list().length ? "" : `<p class="muted">Aucune séance enregistrée.</p>`}
      ${list().map(s => { const c = launch(s), lost = s.items.length - c.items.length, away = c.items.filter(i => !Exercises.usable(ex(i.id))).map(i => ex(i.id).name); return `<div class="card"><b>${esc(s.name)}</b>
        <span class="muted">${FORMAT[s.format]}${c.items.length ? ` · ${Session.estimate(c)} min` : ""}<br>${c.items.map(i => ex(i.id).name).join(" · ")}</span>
        ${lost ? `<span class="need">${lost} exercice(s) indisponible(s) avec votre matériel</span>` : ""}
        ${away.length ? `<span class="need">Hors de votre matériel : ${away.join(", ")}. « Modifier » pour remplacer.</span>` : ""}
        <div class="row"><button data-my="look" data-id="${s.id}" ${c.items.length ? "" : "disabled"}>Aperçu</button><button class="main" data-my="start" data-id="${s.id}" ${c.items.length ? "" : "disabled"}>Démarrer</button></div>
        <div class="row"><button data-my="share" data-id="${s.id}">Partager</button><button data-my="edit" data-id="${s.id}">Modifier</button><button data-my="delete" data-id="${s.id}">Supprimer</button></div></div>`; }).join("")}`;
  }
  function click(d) {
    const s = list().find(x => x.id === d.id);
    note = ""; code = "";
    if (d.my === "share") return share(s);
    if (d.my === "import" || d.my === "cancel") { importing = d.my === "import"; return render(); }
    if (d.my === "receive") return receive();
    if (d.my === "new") { Session.load(null); return go("session"); }
    if (d.my === "edit") { Session.load(s); return go("session"); }
    if (d.my === "look") return Preview.open(launch(s), s.name);
    if (d.my === "start") { if (!Session.active()) Session.beginCustom(launch(s)); return go("session"); }
    if (d.my === "delete") {
      if (!confirm(`Supprimer « ${s.name} » ? L'historique est conservé.`)) return;
      D().custom = list().filter(x => x !== s); Store.save(); return render();
    }
    // Enregistrement depuis la préparation.
    const p = Session.current(), name = document.getElementById("my-name").value.trim() || `Ma séance ${list().length + 1}`;
    let target = d.my === "save" ? list().find(x => x.id === p.editing) : null;
    if (!target) list().push(target = { id: String(Date.now()) });
    Object.assign(target, { name, format: p.format, values: { ...p.values }, items: p.items.map(i => ({ ...i })) });
    p.editing = target.id; Store.save(); go("mine");
  }
  return { page, saver, click, launch };
})();
