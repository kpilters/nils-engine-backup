// NILS — conducteur v0.4.1-cand (RECETTE, inactif) — « Comprendre et sélectionner » (ENG-06, contrat v1.1). Prend le nom du nœud gelé, renommé « Comprendre et sélectionner (base) ».
// Sans extension v04, ou v04.v ≠ 2, ou drapeaux en erreur, ou selection_v04 éteint : rend ses entrées SANS AUCUNE modification (V-0).
// Drapeau allumé : applique, dans l'ordre, S-4, S-1, S-3, S-2 (module selection_v04.js). N'ajoute aucune clé au json ; ne change ni la compétence des appels, ni le thème, le sujet, le registre, lecture_code ou refuses.
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2 || D.erreurs.length || D.d.selection_v04 !== true) return items;
const r = __req('./selection_v04.js').corrigerSelection(items[0].json);
return r.corrections.length ? [{ json: r.json }] : items;
