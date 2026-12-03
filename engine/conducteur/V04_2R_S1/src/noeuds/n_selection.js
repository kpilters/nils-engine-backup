// NILS — conducteur v0.4.2-cand (RECETTE, inactif) — « Comprendre et sélectionner » (ENG-06, contrat v1.1 ; ENG-05 partie A, contrat v1.1). Prend le nom du nœud gelé, renommé « Comprendre et sélectionner (base) ».
// Sans extension v04, ou v04.v ≠ 2, ou drapeaux en erreur, ou ni selection_v04 ni debrief_v04 allumé : rend ses entrées SANS AUCUNE modification (V-0).
// selection_v04 allumé : applique, dans l'ordre, S-4, S-1, S-3, S-2 (module selection_v04.js). N'ajoute aucune clé au json ; ne change ni la compétence des appels, ni le thème, le sujet, le registre, lecture_code ou refuses.
// debrief_v04 allumé (APRÈS ENG-06) : décision D-1 / D-2 de « debrief » (module debrief_v04.js). Mode « desactive » (constante de code, livrée) : AUCUN appel « debrief.* », entrée rendue sans modification.
// Mode « reel » : ajoute « debrief » (et « data.analyse_carte » avant lui si absente), recalcule registre, thème, demande_simple, sujet_id et les opérations de sujet ; ajoute à « refuses » en cas d'identité non autorisée. Rien d'autre.
// Toute exception du module debrief : l'entrée (déjà corrigée par ENG-06) est rendue telle quelle.
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2 || D.erreurs.length || (D.d.selection_v04 !== true && D.d.debrief_v04 !== true && D.d.comprehension_v04 !== true)) return items;
let sortie = items;
if (D.d.selection_v04 === true) {
  const r = __req('./selection_v04.js').corrigerSelection(items[0].json);
  if (r.corrections.length) sortie = [{ json: r.json }];
}
// ENG-09 lot C (étape 2) : comprehension_v04 allumé (APRÈS ENG-06, AVANT debrief) : S-5 et S-6 (module comprehension_v04.js), qui n'ajoutent que des appels. Toute exception : l'entrée (déjà corrigée par ENG-06) est rendue telle quelle.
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
return sortie;
