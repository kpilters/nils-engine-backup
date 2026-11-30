// NILS — conducteur v0.4.2-r-cand — lot P (ENG-09 CONTRAT v1 §4 ; AV-1 v1.3 L-3, K3-3 accordé) : provenance du fond de la réponse (C1-c, transitoire). Module pur.
// La provenance DÉCLARÉE est celle du modèle (propriété facultative « provenance » de l'outil « repondre ») ; le code calcule seulement la couverture EOS et la cohérence. Il ne juge PAS le statut « établi » ou « hypothèse » (annotation de QUALYS, Q-14).
'use strict';
const { FONDS, STATUTS } = require('./redaction_v04.js');
const VERSION_PROVENANCE = 'nils.v04.provenance@1';
const COUVERTURES = ['couvert', 'non_couvert', 'non_sollicite'];
const COHERENCES = ['ok', 'eos_sans_passage', 'eos_ignore', 'non_declaree'];
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// Lecture des résultats EOS d'un tour (mêmes sources que « Préparer la rédaction (base) » : cc2.resultat.passages / cc2.explications, prescriptions, action question | exercice).
function lireEos(resultats) {
  const eos = (Array.isArray(resultats) ? resultats : []).filter(r => isObj(r) && r.competence === 'eos' && isObj(r.cc2));
  let presents = 0, passages = 0, utile = 0, question = false;
  for (const r of eos) {
    const c = r.cc2, res = isObj(c.resultat) ? c.resultat : {};
    const liste = Array.isArray(res.passages) ? res.passages : (Array.isArray(c.explications) ? c.explications : []);
    const presc = Array.isArray(c.prescriptions) ? c.prescriptions.length : 0;
    const action = res.action === 'question' && res.libelle ? 'question' : (res.action === 'exercice' ? 'exercice' : null);
    if (c.statut === 'ok' || c.statut === 'partiel') presents++;
    passages += liste.length;
    if (liste.length || presc || action) utile++;
    if (action === 'question') question = true;
  }
  return { appels: eos.length, presents, passages_disponibles: passages, utile, question };
}

// entree : { declaree (objet outil.provenance ou autre), resultats (initial + complément), passages_utilises (tableau d'entiers de l'outil), question_diagnostic (bool, « Préparer la rédaction »), secteur_hors_eos (bool, lecture v0.4 : lot C, null à l'étape 1) }
function tracerProvenance(entree) {
  const e = entree || {};
  const d = isObj(e.declaree) && FONDS.includes(e.declaree.fond) && STATUTS.includes(e.declaree.statut) ? { fond: e.declaree.fond, statut: e.declaree.statut } : null;
  const eos = lireEos(e.resultats);
  const utilises = Array.isArray(e.passages_utilises) ? new Set(e.passages_utilises.filter(n => Number.isInteger(n))).size : 0;
  const question = e.question_diagnostic === true || eos.question;
  // couverture : « couvert » si un résultat EOS est présent ; « non_couvert » si la lecture v0.4 établit un secteur hors EOS (grand jeu) ou si EOS a été sollicité sans rien rendre d'utile ; « non_sollicite » sinon.
  const couverture_eos = eos.presents > 0 ? 'couvert' : (e.secteur_hors_eos === true || (eos.appels > 0 && eos.utile === 0) ? 'non_couvert' : 'non_sollicite');
  let coherence = 'ok';
  if (!d) coherence = 'non_declaree';
  else if ((d.fond === 'eos' || d.fond === 'mixte') && utilises === 0 && !question) coherence = 'eos_sans_passage';
  else if (d.fond === 'savoir_modele' && eos.passages_disponibles > 0) coherence = 'eos_ignore';
  return { version: VERSION_PROVENANCE, declaree: d, couverture_eos, eos: { resultats: eos.presents, passages_utilises: utilises, question_diagnostic: question }, coherence };
}
module.exports = { VERSION_PROVENANCE, COUVERTURES, COHERENCES, tracerProvenance, lireEos };
