// NILS — conducteur v0.4.2-r-cand — drapeaux (contrat v0.4 §2). Module pur, sans dépendance.
// Le champ d'extension « v04 » de l'appel porte { v: 2, drapeaux, qualification }. Absent, ou v04.v ≠ 2 : contrat v0.3.2 strict, aucun drapeau lu.
// L'enveloppe reste v = 1 : le nœud gelé « Lire l'appel » refuse v ≠ 1 et son code doit rester identique (V-0). Écart E-1 au contrat v0.4 §2, à arbitrer.
// AV-1 / ENG-02 : 8e drapeau « controle_contexte » (faux par défaut, non réservé au banc) : garde v0.4 sur le carnet servi.
// ENG-06 : 9e drapeau « selection_v04 » (faux par défaut, non réservé au banc) : corrections de sélection S-1 à S-4 (R-SEL-1, R-5.1), nœud « Comprendre et sélectionner ».
// ENG-08 : 10e drapeau « chiffres_v04 » (faux par défaut, RÉSERVÉ AU BANC) : trace traces.v04.chiffres (chiffres citables et leur source, M8), nœud « v0.4 Validation et restitution ».
// ENG-05 partie A (K-1 accordé, D-089) : 11e drapeau « debrief_v04 » (faux par défaut, NON réservé au banc) : sélection de « debrief » sur une demande explicite de débrief d'une partie ; mode fixé dans le code (DEBRIEF_APPEL, livré « desactive »).
// ENG-09 (AV-1 v1.3, L-1, D-103 K3 accordé) : VERSION_DRAPEAUX @5, liste fermée de 16 (les 11 de @4 puis, dans l'ordre de L-1, les cinq nouveaux).
//   ÉTAPE 1 (lots L, R, P) : « redaction_v04 » (R, non réservé au banc), « savoir_modele_v04 » (P, non réservé au banc, EXIGE redaction_v04), « mesures_latence_v04 » (L, non réservé au banc).
//   ÉTAPE 2 (lots C, B), livrés : « comprehension_v04 » (C, non réservé au banc), « effort_bas_banc » (B, RÉSERVÉ AU BANC).
// HYB-S1 (D-291, D-293) : VERSION_DRAPEAUX @6, 17e drapeau « releve_v04 » (relevé de situation, RÉSERVÉ AU BANC, EXIGE redaction_v04 ET comprehension_v04).
// Liste FERMÉE : un drapeau inconnu en v = 2 est une erreur d'appel (aucun comportement deviné).
'use strict';
const VERSION_DRAPEAUX = 'nils.v04.drapeaux@6';
const DRAPEAUX = ['qualification', 'index_memoire', 'propositions_memoire', 'conseil_decider', 'eos_ouvert', 'conserver_texte_synthetique', 'aiguillage_seul', 'controle_contexte', 'selection_v04', 'chiffres_v04', 'debrief_v04',
  'redaction_v04', 'savoir_modele_v04', 'comprehension_v04', 'mesures_latence_v04', 'effort_bas_banc', 'releve_v04'];
// Drapeaux réservés au banc (chaine[0] === 'banc') : refusés hors banc.
const BANC_SEUL = ['aiguillage_seul', 'conserver_texte_synthetique', 'chiffres_v04', 'effort_bas_banc', 'releve_v04'];
// Drapeaux nommés par le contrat mais non livrés : allumés, l'appel est refusé. Étape 2 : tous livrés, liste vide (« effort_bas_banc » reste réservé au banc).
const NON_LIVRES = [];
// Prérequis : drapeau → drapeau exigé (AV-1 v1.3, L-1), ou liste de drapeaux tous exigés (HYB-S1 §A.3).
const PREREQUIS = { savoir_modele_v04: 'redaction_v04', releve_v04: ['redaction_v04', 'comprehension_v04'] };

function lireDrapeaux(appel) {
  const a = appel || {};
  const ext = a.v04 && typeof a.v04 === 'object' && !Array.isArray(a.v04) ? a.v04 : null;
  const v2 = !!ext && ext.v === 2;
  const d = {}; DRAPEAUX.forEach(k => { d[k] = false; });
  const erreurs = [];
  if (!v2) return { v2: false, d, actifs: [], erreurs, version: VERSION_DRAPEAUX };
  const src = ext.drapeaux === undefined ? {} : ext.drapeaux;
  if (src === null || typeof src !== 'object' || Array.isArray(src)) erreurs.push('drapeaux_non_objet');
  else for (const [k, val] of Object.entries(src)) {
    if (!DRAPEAUX.includes(k)) { erreurs.push('drapeau_inconnu:' + String(k).slice(0, 40)); continue; }
    if (typeof val !== 'boolean') { erreurs.push('drapeau_non_booleen:' + k); continue; }
    d[k] = val;
  }
  const banc = Array.isArray(a.chaine) && a.chaine[0] === 'banc';
  for (const k of BANC_SEUL) if (d[k] && !banc) { erreurs.push('drapeau_banc_seul:' + k); d[k] = false; }
  for (const k of NON_LIVRES) if (d[k]) { erreurs.push('drapeau_non_livre:' + k); d[k] = false; }
  for (const [k, pre] of Object.entries(PREREQUIS)) if (d[k] && ![].concat(pre).every(p => d[p])) { erreurs.push('drapeau_sans_prerequis:' + k); d[k] = false; }
  return { v2: true, d, actifs: DRAPEAUX.filter(k => d[k]), erreurs, version: VERSION_DRAPEAUX };
}
module.exports = { lireDrapeaux, DRAPEAUX, BANC_SEUL, NON_LIVRES, PREREQUIS, VERSION_DRAPEAUX };
