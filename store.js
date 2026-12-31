// Enregistrement des données : uniquement sur cet appareil.
const Store = (() => {
  const KEY = "coach.v1";
  const empty = () => ({ app: "mon-coach", version: 1, identity: {}, goals: {}, availability: {}, draft: null, checkups: [], settings: { months: 3 }, tutorialSeen: false, lastBackup: null });
  const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);
  function valid(d) {
    return isObj(d) && d.app === "mon-coach" && d.version === 1 && isObj(d.identity) && isObj(d.goals) &&
      isObj(d.availability) && isObj(d.settings) && Array.isArray(d.checkups) &&
      d.checkups.every(c => isObj(c) && typeof c.date === "string" && isObj(c.answers));
  }
  // Ancien nom, encore présent dans les séances déjà enregistrées.
  const tidy = d => { [d.sessions, d.custom, [d.live]].flat().forEach(s => { if (s && s.title === "Tour complet kettlebell") s.title = "Complexe complet kettlebell"; }); return d; };
  let data = empty(), error = "";
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (valid(parsed)) data = tidy(parsed);
      else error = "Les données enregistrées sont illisibles.";
    }
  } catch (e) { error = "Les données enregistrées sont illisibles."; }
  let locked = !!error; // ne jamais écraser des données illisibles
  return {
    get data() { return data; },
    get error() { return error; },
    save() {
      if (locked) return false;
      try { localStorage.setItem(KEY, JSON.stringify(data)); error = ""; return true; }
      catch (e) { error = "Enregistrement impossible sur cet appareil."; return false; }
    },
    export() { return JSON.stringify(data, null, 2); },
    restore(text) {
      let d;
      try { d = JSON.parse(text); } catch (e) { return false; }
      if (!valid(d)) return false;
      data = tidy(d); locked = false; error = "";
      return this.save();
    }
  };
})();
