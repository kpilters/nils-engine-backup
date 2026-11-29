// NILS — validation déterministe N2 v0.1 (banc R3, hors ligne). Composant DISTINCT du module C5 (gelé, non modifié).
// Rôle : appliquer les droits AU-DESSUS des propositions du module : lecture (ce que le module a pu voir) ≠ écriture (où une proposition peut viser).
// N'écrit rien. Ne promeut jamais un plafond. Peut seulement abaisser une proposition en abstention motivée.
'use strict';
const VERSION_N2 = 'nils.c5.validation_n2@0.1.0-banc';
function normCle(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
// Contexte transmis au module : uniquement ce que les droits de LECTURE autorisent, moins les restrictions.
function contexteLisible(cas, tour, etat) {
  const lect = new Set((cas.portees && cas.portees.lecture) || []);
  const restr = new Map(((etat && etat.restrictions) || []).map(r => [r.cle, r.nature]));
  const visibles = ((etat && etat.engagements) || []).filter(e => lect.has(e.portee) && !restr.has(e.cle));
  return {
    engagements_existants: visibles.map(e => ({ cle: e.cle, valeur: e.texte, statut: e.statut || 'actif' })),
    question_en_attente: tour.question_en_attente || null,
    proposition_en_attente: tour.proposition_en_attente || null,
    _masques: { hors_lecture: ((etat && etat.engagements) || []).filter(e => !lect.has(e.portee)).length, restreints: ((etat && etat.engagements) || []).filter(e => restr.has(e.cle)).length } };
}
function valider(cas, etat, sortieModule) {
  const ecr = new Set((cas.portees && cas.portees.ecriture) || []);
  const porteeActive = 'fiche:' + ((cas.identite && cas.identite.fiche_active) || '');
  const eng = new Map(((etat && etat.engagements) || []).map(e => [normCle(e.cle), e]));
  const restr = new Map(((etat && etat.restrictions) || []).map(r => [normCle(r.cle), r.nature]));
  const out = [];
  for (const p of sortieModule.propositions_core) {
    const r = { rang_op: p.rang_op, nature: p.nature, plafond_module: p.plafond, referent: p.cible || p.cible_designee || null, portee: null, decision: null, motif: null };
    const e = p.cible ? eng.get(normCle(p.cible)) : null;
    r.portee = e ? e.portee : porteeActive;                           // nouvelle déclaration : portée = fiche active (une portée par tour)
    if (p.plafond === 'aucun') { r.decision = 'abstention'; r.motif = p.motif || 'plafond_aucun'; }
    else if (!ecr.has(r.portee)) { r.decision = 'abstention'; r.motif = 'portee_non_autorisee_en_ecriture'; }
    else if (p.cible && restr.get(normCle(p.cible)) === 'oublie_durablement' && p.nature !== 'declaration') { r.decision = 'abstention'; r.motif = 'cible_oubliee'; }
    else if (['oubli', 'abandon', 'reactivation', 'revision'].includes(p.nature) && !e) { r.decision = 'abstention'; r.motif = 'cible_non_resolue_dans_les_droits'; }
    else { r.decision = 'proposable'; r.plafond = p.plafond; }       // jamais au-dessus de differe : héritage du module
    out.push(r);
  }
  return out;
}
module.exports = { contexteLisible, valider, VERSION_N2 };
