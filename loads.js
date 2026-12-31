// Charges : kettlebells, haltères, barre et machines.
const Loads = (() => {
  const range = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);
  const DUMBBELLS = [...range(1, 10, 1), 12, 12.5, 14, 15, 16, 17.5, 18, 20, 22.5, 24, 25, 27.5, 30, 32.5, 35, 40, 45, 50];
  const fr = n => String(n).replace(".", ",");
  const kind = e => e.eq || (e.kb ? "kb" : e.band ? "band" : "body");
  const has = e => e.lest || !e.noload && ["kb", "db", "bar", "machine"].includes(kind(e)) && e.cat !== "Cardio";
  const adjustable = () => Equipment.get().items.includes("Haltères réglables");
  const owned = key => Object.entries(Equipment.get()[key]).filter(([, n]) => Number(n) > 0).map(([w]) => Number(w)).sort((a, b) => a - b);
  // all : toutes les charges d'une salle, sinon celles que l'on possède.
  function list(e, all) {
    if (!has(e)) return [];
    if (e.lest) return [1.25, ...range(2.5, 100, 2.5)];
    const k = kind(e);
    const any = all || !Exercises.usable(e);
    if (k === "kb") return any ? [...new Set([4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, ...owned("kettlebells")])].sort((a, b) => a - b) : owned("kettlebells");
    if (k === "db") return any || adjustable() ? [...new Set([...DUMBBELLS, ...owned("dumbbells")])].sort((a, b) => a - b) : owned("dumbbells");
    return k === "bar" ? range(5, 250, 2.5) : range(2.5, 200, 2.5);
  }
  // Dernière charge réellement utilisée pour cet exercice.
  const last = id => Gym.lastKg(id);
  // Barre, machine, haltères réglables : rien n'est imposé, la première charge se choisit.
  function pick(e, kg) {
    if (list(e, D().allGear).includes(kg)) return kg;
    const l = list(e), mine = Exercises.usable(e);
    const before = last(e.id);
    if (l.includes(before)) return before;
    if (!mine) return null;
    if (kind(e) === "kb") return l.filter(w => w <= kg).at(-1) ?? l[0] ?? null;
    return kind(e) === "db" && !adjustable() ? l[0] ?? null : null;
  }
  // Une charge vide reste vide, sauf pour les kettlebells.
  const fix = (e, kg) => kg || kind(e) === "kb" ? pick(e, kg) : null;
  const up = (e, kg) => list(e).find(w => w > kg) ?? null;
  function down(e, kg) {
    if (["bar", "machine"].includes(kind(e))) return Math.max(list(e)[0], Math.round(kg * .9 / 2.5) * 2.5);
    return list(e).filter(w => w < kg).at(-1) ?? kg;
  }
  const unit = e => e.lest ? "kg de lest" : kind(e) === "db" ? "kg par haltère" : kind(e) === "bar" ? "kg, barre comprise" : "kg";
  const text = (e, kg) => `${fr(kg)} ${unit(e)}`;
  function select(attr, e, kg) {
    const k = kind(e), empty = !kg || e.lest || k === "bar" || k === "machine" || (k === "db" && adjustable());
    return `<select ${attr} aria-label="Charge">${empty ? `<option value="">Charge (kg)</option>` : ""}${list(e, D().allGear).map(w => `<option value="${w}" ${w === kg ? "selected" : ""}>${text(e, w)}</option>`).join("")}</select>`;
  }
  return { has, list, pick, fix, up, down, text, select, fr };
})();
