// NILS — conducteur v0.4.2-cand — drapeaux (contrat v0.4 §2). Module pur, sans dépendance.
// Le champ d'extension « v04 » de l'appel porte { v: 2, drapeaux, qualification }. Absent, ou v04.v ≠ 2 : contrat v0.3.2 strict, aucun drapeau lu.
// L'enveloppe reste v = 1 : le nœud gelé « Lire l'appel » refuse v ≠ 1 et son code doit rester identique (V-0). Écart E-1 au contrat v0.4 §2, à arbitrer.
// AV-1 / ENG-02 : 8e drapeau « controle_contexte » (faux par défaut, non réservé au banc) : garde v0.4 sur le carnet servi.
// ENG-06 : 9e drapeau « selection_v04 » (faux par défaut, non réservé au banc) : corrections de sélection S-1 à S-4 (R-SEL-1, R-5.1), nœud « Comprendre et sélectionner ». VERSION_DRAPEAUX @3.
// ENG-08 : 10e drapeau « chiffres_v04 » (faux par défaut, RÉSERVÉ AU BANC) : trace traces.v04.chiffres (chiffres citables et leur source, M8), nœud « v0.4 Validation et restitution ». VERSION_DRAPEAUX @4 : version unique du candidat v0.4.2 (« debrief_v04 » d'ENG-05, ajouté ensuite, ne change pas la version : la liste fermée du candidat commun sera de 11).
// ENG-05 partie A (K-1 accordé, D-089) : 11e drapeau « debrief_v04 » (faux par défaut, NON réservé au banc) : sélection de « debrief » sur une demande explicite de débrief d'une partie, nœud « Comprendre et sélectionner » ; mode fixé dans le code (DEBRIEF_APPEL, livré « desactive »), trace traces.v04.debrief. VERSION_DRAPEAUX reste @4 (liste fermée de 11).
// Liste FERMÉE : un drapeau inconnu en v = 2 est une erreur d'appel (aucun comportement deviné).
'use strict';
const VERSION_DRAPEAUX = 'nils.v04.drapeaux@4';
const DRAPEAUX = ['qualification', 'index_memoire', 'propositions_memoire', 'conseil_decider', 'eos_ouvert', 'conserver_texte_synthetique', 'aiguillage_seul', 'controle_contexte', 'selection_v04', 'chiffres_v04', 'debrief_v04'];
// Drapeaux réservés au banc (chaine[0] === 'banc') : refusés hors banc.
const BANC_SEUL = ['aiguillage_seul', 'conserver_texte_synthetique', 'chiffres_v04'];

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
  return { v2: true, d, actifs: DRAPEAUX.filter(k => d[k]), erreurs, version: VERSION_DRAPEAUX };
}
module.exports = { lireDrapeaux, DRAPEAUX, BANC_SEUL, VERSION_DRAPEAUX };
