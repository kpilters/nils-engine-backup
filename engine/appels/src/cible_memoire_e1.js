// NILS — Appels, version suivante (INT-D3) · Cible mémoire (E1) : accès mémoire COUPÉ dans cette version (D-458).
// Aucune enveloppe, aucun CC-1, aucune lecture de l'état authentifié. Tout appel « memoire » sort « indisponible » par « Sauté ».
// Les autres appels passent inchangés.
return $input.all().map(it => {
  const j = it.json;
  if (j.competence !== 'memoire') return it;
  return { json: { ...j, workflow_id: null, cc1: null, bloque: 'non_isole_en_recette', personnelle: false, eos_fiches: false, ecrit_prod: false, sceau: null, fixture_cc2: null } };
});
