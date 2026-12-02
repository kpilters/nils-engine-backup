// NILS — conducteur v0.4.2-r-cand — lot B (ENG-09 CONTRAT v1 §7, voie G1 ; AV-1 v1.3 L-6, K3-6), drapeau « effort_bas_banc » (RÉSERVÉ AU BANC). Module pur.
// Remplace seulement « reasoning.effort » (medium → low) dans la requête que la garde budgétaire GELÉE vient de valider. Aucun autre changement ; le budget reste réservé sur max_output_tokens = 4000.
// Écart à I-4 accordé pour le banc (K3-6) : la garde a validé « medium », l'appel part en « low » ; l'écart est porté par « effort_banc » et tracé par « v0.4 Validation et restitution ».
'use strict';
const VERSION_EFFORT = 'nils.v04.effort_banc@1';
const stop = () => { throw new Error('CONFIG : requête différente de celle validée par la garde budgétaire — aucun appel lancé'); };
// j : sortie de « Garde budget (…) ». « Exactement celle que la garde a validée » : configuration de recette et taille estimée par la garde.
function appliquerEffort(j) {
  const req = j && j.requete_openai, g = j && j.garde_budget_resultat;
  if (!req || typeof req !== 'object' || req.model !== 'gpt-6.2-sol' || !req.reasoning || req.reasoning.effort !== 'medium' || req.max_output_tokens !== 4000 || req.store !== false) stop();
  if (!g || g.ok !== true || !g.config || g.config.modele !== req.model || g.config.effort !== 'medium' || g.config.max_output_tokens !== 4000 || g.entree_estimee_jetons !== Math.ceil(JSON.stringify(req).length / 2)) stop();
  return Object.assign({}, j, { requete_openai: Object.assign({}, req, { reasoning: Object.assign({}, req.reasoning, { effort: 'low' }) }), effort_banc: { version: VERSION_EFFORT, applique: true, garde_config: 'medium', effort_effectif: 'low' } });
}
module.exports = { VERSION_EFFORT, appliquerEffort };
