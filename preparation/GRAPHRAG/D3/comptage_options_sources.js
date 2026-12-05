// GR-D3, option A (D-273) : comptage SANS TEXTE des options de reponse de 8 mots ou plus, sur les sources du graphe.
// Usage : node comptage_options_sources.js <dossier graphes_valides_eos>
// Lit kg_noeud.json et kg_lien.json (empreintes imposees, QUAL-GR §2). N'ecrit aucun fichier. Ne rend que des codes et des comptes.
// Les options sont celles que kg_consulter peut composer (GR_A_install.sql) : liens "departage" valides groupes par condition.reponse,
// plus attributs.reponses_sans_cause. Un appel filtre par causes n'en rend qu'un sous-ensemble : les comptes ici sont des majorants par question.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { mots, SEUIL } = require(path.join(__dirname, '..', '..', '..', 'engine', 'conducteur', 'V04_2R_RC', 'src', 'recopie_v04.js'));
const ATTENDUS = {
  'kg_noeud.json': 'b177d6d3bda43d644af603958c0619c96a84109ac4662f6534183a753c82cbe9',
  'kg_lien.json': '9fec50015699ac9b0344e7dfd097df93620f875d350cc9f1a1e4dfd9d9044134',
};
const ID = /^[A-Z]{1,3}(-[A-Z0-9]{2,12}){1,3}$/;
const code = v => (typeof v === 'string' && ID.test(v) ? v : 'non_conforme');
const ENTREES_CITEES = ['PUT-00', 'PUT-03', 'PJ-00'];   // symptomes nommes par GR-06 §7 et QUAL-GR §6

function lire(dossier, nom) {
  const b = fs.readFileSync(path.join(dossier, nom));
  if (crypto.createHash('sha256').update(b).digest('hex') !== ATTENDUS[nom]) throw new Error('empreinte inattendue : ' + nom);
  return JSON.parse(b.toString('utf8').replace(/^﻿/, ''));
}

function compter(noeuds, liens) {
  const parId = new Map(noeuds.map(n => [n.id, n]));
  const questions = noeuds.filter(n => n.type === 'question' && n.statut === 'valide').map(q => {
    const liees = new Set(liens.filter(l => l.source === q.id && l.type === 'departage' && l.statut === 'valide').map(l => (l.condition || {}).reponse));
    if ([...liees].some(r => typeof r !== 'string')) throw new Error('option non textuelle');
    const sans = (q.attributs || {}).reponses_sans_cause || [];
    const options = [...liees, ...sans];
    const longues = l => l.filter(r => mots(r).length >= SEUIL).length;
    return { question_id: code(q.id), options: options.length, options_8_mots_ou_plus: longues(options), dont_avec_cause: longues([...liees]), dont_sans_cause: longues(sans), plus_de_six_options: options.length > 6, libelle_8_mots_ou_plus: mots(q.libelle).length >= SEUIL };
  }).sort((a, b) => (a.question_id < b.question_id ? -1 : 1));
  const entrees = ENTREES_CITEES.map(s => ({ symptome: s, question_entree: code(((parId.get(s) || {}).attributs || {}).question_entree) }));
  const symptomes = noeuds.filter(n => n.type === 'symptome' && n.statut === 'valide');
  const longue = new Set(questions.filter(q => q.options_8_mots_ou_plus).map(q => q.question_id));
  return {
    seuil: SEUIL,
    total: {
      questions: questions.length,
      options: questions.reduce((s, q) => s + q.options, 0),
      options_8_mots_ou_plus: questions.reduce((s, q) => s + q.options_8_mots_ou_plus, 0),
      questions_avec_option_longue: longue.size,
      questions_a_plus_de_six_options: questions.filter(q => q.plus_de_six_options).length,
      libelles_8_mots_ou_plus: questions.filter(q => q.libelle_8_mots_ou_plus).length,
      symptomes: symptomes.length,
      symptomes_dont_la_question_d_entree_a_une_option_longue: symptomes.filter(s => longue.has((s.attributs || {}).question_entree)).length,
    },
    entrees_citees: entrees,
    symptomes_a_option_longue_des_l_entree: symptomes.filter(s => longue.has((s.attributs || {}).question_entree)).map(s => ({ symptome: code(s.id), question_entree: code(s.attributs.question_entree) })),
    questions_avec_option_longue: questions.filter(q => q.options_8_mots_ou_plus),
    questions,
  };
}

if (require.main === module) {
  const dossier = process.argv[2];
  if (!dossier) throw new Error('dossier des sources requis');
  console.log(JSON.stringify(compter(lire(dossier, 'kg_noeud.json'), lire(dossier, 'kg_lien.json')), null, 1));
}
module.exports = { compter };
