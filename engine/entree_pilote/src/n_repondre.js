// INT-D7 — Réponse au panneau de conversation. La réponse n'est servie que si la base a validé le tour ; aucun rejeu.
// Aucun texte d'erreur de base ni de conducteur n'est recopié.
//@@MODULE_ETAT@@
const lire = nom => { try { return $(nom).all().map(i => i.json); } catch (e) { return null; } };
const rendre = (texte, motif, applique) => [{ json: { output: texte, nils: { motif, applique } } }];
const validation = lire('Valider le tour');
if (validation) {
  const v = ETAT.interpreterValidation(validation, $('Lire la réservation').first().json.reservation);
  return v.applique ? rendre($('Préparer la clôture').first().json.reponse, null, true) : rendre(v.message_joueur, v.motif, false);
}
if (lire('Libérer le tour')) {
  const c = lire('Préparer la clôture') || lire('Construire l\'appel');
  return rendre(ETAT.MESSAGES.non_traite, (c && c[0].motif) || 'tour_libere', false);
}
if (lire('Abandonner le tour')) return rendre(ETAT.MESSAGES.occupe, 'occupe', false);
const fin = ($input.first().json || {}).fin || {};
return rendre(fin.texte || ETAT.MESSAGES.non_traite, fin.motif || 'non_traite', false);
