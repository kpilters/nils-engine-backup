// NILS — conducteur v0.4.2-r-rac (RECETTE, hors ligne, non chargé) — « Comprendre et sélectionner ». Reprend V04_2R/src/noeuds/n_selection.js (ENG-06, ENG-05 partie A, inchangés)
// et ajoute APRÈS eux les règles du raccordement (module raccord_v04.js : pluriel du Calendrier, suite elliptique, boutons du Calendrier, Mérite « soi seul »), chacune sous sa constante livrée 'desactive'.
// Sans extension v04, ou v04.v ≠ 2, ou drapeaux en erreur : entrées rendues SANS AUCUNE modification (V-0). Toutes constantes éteintes : sortie identique à la base.
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2 || D.erreurs.length) return items;
let sortie = items;
if (D.d.selection_v04 === true) {
  const r = __req('./selection_v04.js').corrigerSelection(items[0].json);
  if (r.corrections.length) sortie = [{ json: r.json }];
}
if (D.d.comprehension_v04 === true) {
  try { const r = __req('./comprehension_v04.js').comprendre(sortie[0].json); if (r.json !== sortie[0].json) sortie = [{ json: r.json }]; } catch (e) { /* comprehension_indisponible : aucun appel ajouté */ }
}
if (D.d.debrief_v04 === true) {
  try {
    const DB = __req('./debrief_v04.js');
    const r = DB.selectionnerDebrief(sortie[0].json, { mode: DB.DEBRIEF_APPEL, auj: DB.aujDepuis(sortie[0].json.t0) });
    if (r.json !== sortie[0].json) sortie = [{ json: r.json }];
  } catch (e) { /* debrief_indisponible : la sortie d'ENG-06 (ou l'entrée) est rendue inchangée */ }
}
try {
  const RAC = __req('./raccord_v04.js');
  const r = RAC.selectionner(sortie[0].json, RAC.MODES);
  if (r.json !== sortie[0].json) sortie = [{ json: r.json }];
} catch (e) { /* raccord indisponible : entrée rendue inchangée */ }
if (D.d.qualification === true && a.v04 && a.v04.qualification) {
  try {
    const RAC = __req('./raccord_v04.js');
    const r = RAC.selectionnerJev(sortie[0].json, a.v04.qualification);
    if (r.json !== sortie[0].json) sortie = [{ json: r.json }];
  } catch (e) { /* qualification JEV indisponible : repli code déterministe */ }
}
return sortie;
