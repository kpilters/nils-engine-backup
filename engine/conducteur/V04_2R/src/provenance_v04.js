// NILS — conducteur v0.4.2-r-cand — lot P (ENG-09 CONTRAT v1 §4 ; AV-1 v1.3 L-3, K3-3 accordé) : provenance du fond de la réponse (C1-c, transitoire). Module pur.
// La provenance DÉCLARÉE est celle du modèle (propriété facultative « provenance » de l'outil « repondre ») ; le code calcule seulement la couverture EOS et la cohérence. Il ne juge PAS le statut « établi » ou « hypothèse » (annotation de QUALYS, Q-14).
'use strict';
const { FONDS, STATUTS } = require('./redaction_v04.js');
const VERSION_PROVENANCE = 'nils.v04.provenance@2';
const COUVERTURES = ['couvert', 'non_couvert', 'non_sollicite'];
const COHERENCES = ['ok', 'eos_sans_passage', 'eos_ignore', 'non_declaree'];
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// Lecture des résultats EOS d'un tour (mêmes sources que « Préparer la rédaction (base) » : cc2.resultat.passages / cc2.explications, cc2.prescriptions, question avec libellé).
// ENG-09 v1.3 : « contenu utile » = au moins un passage, une prescription ou une question avec libellé (§3) ; une action « exercice » sans prescription n'est pas utile.
// retenus : rangs (dans la liste reçue) des résultats retenus par RK-9 (v1.2 §4) : leurs prescriptions ne sont pas « servies » ; leur couverture reste évaluée AVANT la retenue (v1.3 §3).
function lireEos(resultats, retenus) {
  const R = new Set(Array.isArray(retenus) ? retenus : []);
  let appels = 0, presents = 0, passages = 0, couverts = 0, servies = 0, question = false;
  (Array.isArray(resultats) ? resultats : []).forEach((r, rang) => {
    if (!isObj(r) || r.competence !== 'eos' || !isObj(r.cc2)) return;
    appels++;
    const c = r.cc2, res = isObj(c.resultat) ? c.resultat : {};
    const liste = Array.isArray(res.passages) ? res.passages : (Array.isArray(c.explications) ? c.explications : []);
    const presc = Array.isArray(c.prescriptions) ? c.prescriptions.length : 0;
    const q = res.action === 'question' && !!res.libelle;
    const present = c.statut === 'ok' || c.statut === 'partiel';
    passages += liste.length;
    if (q) question = true;
    if (!present) return;
    presents++;
    if (liste.length || presc || q) couverts++;
    if (!R.has(rang)) servies += presc;   // v1.3 §1.1 : prescription servie = résultat ok ou partiel, non retenu par RK-9
  });
  return { appels, presents, passages_disponibles: passages, couverts, prescriptions_servies: servies, question };
}
// v1.3 §3 : « couvert » ; sinon « non_couvert » (secteur hors EOS établi par la lecture v0.4, ou EOS sollicité sans résultat couvert) ; sinon « non_sollicite ».
const couvertureDe = (eos, secteur_hors_eos) => (eos.couverts > 0 ? 'couvert' : (secteur_hors_eos === true || eos.appels > 0 ? 'non_couvert' : 'non_sollicite'));

// entree : { declaree (objet outil.provenance ou autre), resultats (initial + complément), passages_utilises (tableau d'entiers de l'outil), question_diagnostic (bool, « Préparer la rédaction »), secteur_hors_eos (bool, lecture v0.4 : lot C, null si comprehension_v04 est éteint), retenus (rangs des résultats retenus par RK-9) }
function tracerProvenance(entree) {
  const e = entree || {};
  const d = isObj(e.declaree) && FONDS.includes(e.declaree.fond) && STATUTS.includes(e.declaree.statut) ? { fond: e.declaree.fond, statut: e.declaree.statut } : null;
  const eos = lireEos(e.resultats, e.retenus);
  const utilises = Array.isArray(e.passages_utilises) ? new Set(e.passages_utilises.filter(n => Number.isInteger(n))).size : 0;
  const question = e.question_diagnostic === true || eos.question;
  const couverture_eos = couvertureDe(eos, e.secteur_hors_eos);
  let coherence = 'ok';
  if (!d) coherence = 'non_declaree';
  else if ((d.fond === 'eos' || d.fond === 'mixte') && utilises === 0 && !question && eos.prescriptions_servies === 0) coherence = 'eos_sans_passage';   // v1.3 §1.1 (RV-1, option a)
  else if (d.fond === 'savoir_modele' && eos.passages_disponibles > 0) coherence = 'eos_ignore';
  return { version: VERSION_PROVENANCE, declaree: d, couverture_eos, eos: { resultats: eos.presents, passages_utilises: utilises, question_diagnostic: question, prescriptions_servies: eos.prescriptions_servies }, coherence };
}
module.exports = { VERSION_PROVENANCE, COUVERTURES, COHERENCES, tracerProvenance, lireEos, couvertureDe };
