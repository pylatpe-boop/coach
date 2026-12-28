// Règles de sécurité. Aucune ne pose de diagnostic.
const Rules = (() => {
  const ZONES = ["Cou", "Épaule droite", "Épaule gauche", "Coude ou poignet droit", "Coude ou poignet gauche", "Dos", "Hanche droite", "Hanche gauche", "Cuisse droite", "Cuisse gauche", "Genou droit", "Genou gauche", "Jambe droite", "Jambe gauche", "Cheville droite", "Cheville gauche"];
  const RIGHT_LEG = "Membre inférieur droit";
  const RIGHT_LEG_ZONES = ["Hanche droite", "Cuisse droite", "Genou droit", "Jambe droite", "Cheville droite"];
  const AREAS = [RIGHT_LEG, ...ZONES.filter(z => !RIGHT_LEG_ZONES.includes(z))];
  const toArea = z => RIGHT_LEG_ZONES.includes(z) ? RIGHT_LEG : z;

  // Zones exclues : signalées et non clarifiées par un professionnel.
  function blocked(a = {}) {
    const flagged = new Set();
    // Un bilan d'avant la version 3 garde l'ancienne exclusion du membre inférieur droit.
    if (a.injuryZones === undefined && a.surgeryZones === undefined) flagged.add(RIGHT_LEG);
    [a.injuryZones, a.surgeryZones, a.pain, a.mobility, a.stability].forEach(list => (list || []).forEach(z => { if (ZONES.includes(z)) flagged.add(toArea(z)); }));
    const cleared = a.followup === "Oui, évalué avec des consignes" ? (a.cleared || []) : [];
    return AREAS.filter(x => flagged.has(x) && !cleared.includes(x));
  }
  const needsDoctor = a => a.worsening === "Oui" || Number(a.intensity) >= 7;
  return { ZONES, AREAS, blocked, needsDoctor, toArea };
})();
