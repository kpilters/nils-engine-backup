// FIXTURES SYNTHÉTIQUES (ENG-05 v1.2 §B16, famille TA ; lot L2). Aucune donnée réelle, aucun contenu de golf :
// les « réponses attendues » sont des noms d'animaux, les identifiants commencent par « Q-SYN- », les causes par « C-SYN- ».
// Les seuls mots français « utiles » sont ceux des motifs et des secteurs écrits au contrat (§B6.1, ENG-09).
'use strict';
const ETIQUETTE = 'SYNTHETIQUE';

const reponses = () => [{ reponse: 'variante zèbre', causes: ['C-SYN-ZEBRE'] }, { reponse: 'variante girafe', causes: ['C-SYN-GIRAFE'] }];
// Question telle que la compétence la rend (forme lue par « Sortie » : question_id, libelle, reponses)
const questionRendue = (id, rep) => ({ id, libelle: 'Libellé synthétique ' + id + ' ?', reponses: rep || reponses() });
const autres = (a, b) => [{ reponse: 'option ' + a, causes: ['C-SYN-' + a] }, { reponse: 'option ' + b, causes: ['C-SYN-' + b] }];
// Question EOS telle qu'elle vit dans session.questions[] (forme écrite par « Sortie »)
const questionEos = (id, plus) => Object.assign({ id, cle: 'eos_diagnostic', texte: 'Libellé synthétique ' + id + ' ?', reponses: reponses(), symptome: 'PUT-SYN', intention: 'sentrainer', posees: [], causes_precedentes: null, secteur: 'putting' }, plus || {});
// Question de débrief : interface [H-P1], contrat v1.1 §B3.1
const questionDebrief = (id, tour, plus) => Object.assign({ id, cle: 'debrief_entonnoir', texte: 'Libellé synthétique ' + id + ' ?', reponses: [{ reponse: 'variante zèbre', code: 'ZEB' }, { reponse: 'variante girafe', code: 'GIR' }], type_reponse: 'choix', question_ref: 'QR-' + id, posees: [], fil: [], prec: null, cible: { date: null }, tour, relances: 0 }, plus || {});
const appelOuverture = () => ({ competence: 'eos', capacite: 'eos.consulter', parametres: { intention: 'sentrainer', symptome: 'PUT-SYN', index: null }, justification: 'fixture synthétique' });
const entree = (message, session, plus) => Object.assign({ message, tour_id: 9, session: session || {}, historique: [], lecture_code: { L: { cloture: false } }, appels: [], ops_code: [] }, plus || {});

module.exports = { ETIQUETTE, reponses, autres, questionRendue, questionEos, questionDebrief, appelOuverture, entree };
