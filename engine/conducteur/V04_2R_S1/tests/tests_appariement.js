// NILS — HYB-S1, A-9 (R-13.4) : FORME de l'appariement rendu par mesure/sortie_s1.js, déclarée à la notice. Hors ligne, cas synthétiques ; aucune mesure, aucune notation.
// Usage : node tests_appariement.js   (écrit PREUVES_TESTS_APPARIEMENT.txt, sans date)
'use strict';
const fs = require('fs'), path = require('path');
const S1 = path.join(__dirname, '..');
const H = require('./harnais_multitours.js');
const E = require(path.join(S1, 'mesure', 'entree_cas.js'));
const O = require(path.join(S1, 'mesure', 'sortie_s1.js'));
const CAND = JSON.parse(fs.readFileSync(path.join(S1, 'candidat', 'workflow_conducteur_v0_4_2r_cand.json')));
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const res = [];
const t = (nom, f) => { try { res.push({ nom, ok: true, detail: f() }); } catch (e) { res.push({ nom, ok: false, detail: String(e && e.message || e).slice(0, 400) }); } };

const CLES = 'en_attente_avant,reponses_appariees,questions_ouvertes_apres,offre_en_session_apres';
const opt = { bras: 'T', passe: 1, drapeaux: { redaction_v04: true, comprehension_v04: true }, date_ref: '2026-12-01', garde_budget: H.appelBanc('x', {}).garde_budget };
const CTX = { echanges_precedents: [{ golfeur: 'mes putts courts ne rentrent pas', nils: 'De quel côté ?' }], question_en_attente: { texte: 'De quel côté ?', cle: 'eos_diagnostic', reponses: ['à droite', 'à gauche'], symptome: 'PUT-03', intention: 'sentrainer', secteur: 'putting' } };
const en = E.convertir({ id: 'syn-a1', message: 'Plutôt à droite.', contexte: CTX }, opt);
const sortie = H.executer(CAND, en.appel, { modele: (q, n) => H.reponseModele(H.argumentsRepondre({}), n), competences: H.competencesVides }).sortie;
const ligne = (entree, s) => O.extraire({ entree, sortie: s, candidat: 'c', origine: 'hors_ligne' }).question;
const avec = delta => Object.assign({}, sortie, { delta });

t('question appariée : clés exactes ; seules les réponses à une question en attente avant le tour sont appariées', () => {
  const q = ligne(en, avec([{ op: 'repondre', question_id: 'q-1', valeur: 'v' }, { op: 'repondre', question_id: 'autre', valeur: 'w' }, { op: 'question', id: 'q-2', texte: 't' }]));
  exige(Object.keys(q).join() === CLES && egal(q.en_attente_avant, ['q-1']) && egal(q.reponses_appariees, [{ question_id: 'q-1', valeur: 'v' }]) && egal(q.questions_ouvertes_apres, [{ id: 'q-2', texte: 't', cle: null }]) && q.offre_en_session_apres === 'non_mesure', JSON.stringify(q));
  exige(egal(ligne(en, avec([{ op: 'repondre', question_id: 'q-1' }])).reponses_appariees, [{ question_id: 'q-1', valeur: null }]), 'valeur absente : nulle');
  return CLES;
});
t('question non appariée : liste vide (constat), distincte de « non_mesure » ; la question reste ouverte', () => {
  const q = ligne(en, avec([]));
  exige(Object.keys(q).join() === CLES && egal(q.reponses_appariees, []) && egal(q.questions_ouvertes_apres, [{ id: 'q-1', texte: 'De quel côté ?', cle: 'eos_diagnostic' }]), JSON.stringify(q));
  return 'ok';
});
t('sans question en attente : trois listes vides', () => {
  const nu = E.convertir({ id: 'syn-a2', message: 'Bonjour' }, opt), q = ligne(nu, avec([]));
  exige(egal([q.en_attente_avant, q.reponses_appariees, q.questions_ouvertes_apres], [[], [], []]), JSON.stringify(q));
  return 'ok';
});
t('sortie sans delta, ou sortie absente : « non_mesure »', () => {
  const s = Object.assign({}, sortie); delete s.delta;
  exige(ligne(en, s) === 'non_mesure' && ligne(en, null) === 'non_mesure', 'non_mesure');
  return 'ok';
});

const ok = res.filter(r => r.ok).length;
const lignes = ['NILS HYB-S1 — forme de l\'appariement (DEVOS) — ' + ok + '/' + res.length + ' OK', ''].concat(res.map(r => (r.ok ? '[OK] ' : '[KO] ') + r.nom + '  — ' + r.detail));
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_APPARIEMENT.txt'), lignes.join('\n') + '\n');
console.log(lignes.join('\n'));
process.exit(ok === res.length ? 0 : 1);
