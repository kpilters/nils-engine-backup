// NILS — conducteur v0.4.3 : tests HORS LIGNE des lots L1 (module approfondir_v04) et L2 (harnais multitours).
// Critères (PLAN_V043_v1 §3 ; CONTRAT_DEBRIEF_v1_3 §5.1 ; v1.4 §4) : TA-01 à TA-07, TA-09 à TA-11, TA-16 à TA-19, TA-23, TA-25 à TA-46 : 0 échec, 0 ignoré. Fixtures SYNTHÉTIQUES. Aucun réseau, aucun modèle, aucune base.
// Les motifs interdits du recomptage EX-3 sont composés par fragments : ce fichier ne les contient pas en clair.
// Usage : node tests_l1_l2.js            (écrit PREUVES_TESTS_HORS_LIGNE_L1_L2.txt et .json, sans horodatage)
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');
const R = path.join(__dirname, '..'), COND = path.join(R, '..'), DEPOT = path.join(COND, '..', '..');
const FICHIER_MODULE = path.join(R, 'src', 'approfondir_v04.js');
const P = require(FICHIER_MODULE), H = require('./harnais_multitours.js'), F = require('./fixtures_synthetiques_ta.js');
const lire = f => fs.readFileSync(f, 'utf8');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const F_CS = path.join(DEPOT, 'docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js');
const F_T3 = path.join(DEPOT, 'preparation/K2/campagnes/noeuds/mesurer.js');
const F_E5 = path.join(DEPOT, 'preparation/ENG-05/CONTRAT_DEBRIEF_v1_2.md'), F_E51 = path.join(DEPOT, 'preparation/ENG-05/CONTRAT_DEBRIEF_v1_1.md');
const F_GEL = path.join(COND, 'CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json');
const F_CAND = path.join(COND, 'V04_2R/candidat/workflow_conducteur_v0_4_2r_cand.json');

const res = []; let courant = '';
const groupe = g => { courant = g; };
const t = (nom, f) => { try { const r = f(); res.push({ groupe: courant, nom, ok: r !== false }); } catch (e) { res.push({ groupe: courant, nom, ok: false, detail: String(e && e.message || e).slice(0, 300) }); } };
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const j = v => JSON.stringify(v);
const egal = (a, b, m) => exige(j(a) === j(b), (m || 'différence') + ' : obtenu ' + j(a) + ', attendu ' + j(b));
const gele = o => { if (o && typeof o === 'object') { Object.values(o).forEach(gele); Object.freeze(o); } return o; };
const lignes = f => lire(f).split(/\r?\n/);
const evaluer = (e) => P.evaluerQuestion(Object.assign({ famille: 'technique', message: '', messages_fil: [], session: {}, ops_tour: [], questions_posees: [] }, e));
const demande = { demande: true, famille: 'technique', appel_ouverture: F.appelOuverture() };
// grand jeu : aucune compétence
const grandJeu = { demande: true, famille: 'technique', appel_ouverture: null };
const hist = (...t) => ({ historique: t.map(tour_id => ({ tour_id })) });
const opQ = tour => ({ op: 'question', id: 'q-' + tour, texte: 'Question synthétique du modèle ' + tour + ' ?' });
// entrée du marquage : tour 5, « q-5 » dans le delta, réponse servie avec question
const entreeMarque = plus => Object.assign({ comprehension_v04: true, tour_id: 5, session: {}, historique: [{ tour_id: 4 }], delta: [opQ(5)], decision: 'repondre_direct', forme: 'diagnostic', fil: { secteur: 'putting' }, demande: false, reponse_servie: 'Phrase synthétique ?' }, plus || {});
const tourGJ = (message, plus) => Object.assign({ message, fil: 'depart_driver', question_modele: 'Question synthétique du modèle ?', forme: 'diagnostic' }, plus || {});
const apres = (session, m) => H.fusionT3(session, m.delta);
const valeurs = s => s.questions.map(q => [q.id, q.reponse === undefined ? null : q.reponse]);

// ===================== TA-01 à TA-04 : AR-0 =====================
groupe('TA AR-0 répondre par défaut, approfondir sur besoin');
t('TA-01 question rendue et non filtrée : le diagnostic ouvre (ligne 11)', () => {
  const d = P.decider(F.entree('aide moi sur la variante', {}), demande);
  egal([d.ligne, d.decision, d.a_confirmer, d.ops], [11, 'ouvrir', true, []]); egal(d.appel, F.appelOuverture());
  const ev = evaluer({ question: F.questionRendue('Q-SYN-1'), message: 'aide moi sur la variante' });
  egal([ev.poser, ev.n_questions, ev.question_source, ev.troisieme_question, ev.garde_atteinte, ev.signaux], [true, 1, 'eos', false, false, []]);
  return egal(P.issueOuverture(ev), 'ouvrir');
});
t('TA-02 question rendue mais déjà connue : répondre directement, signal question_deja_connue', () => {
  const ev = evaluer({ question: F.questionRendue('Q-SYN-1'), message: 'aide moi, toujours la variante girafe' });
  egal([ev.poser, ev.motif, ev.conclure, ev.n_questions, ev.signaux], [false, 'deja_connue', true, 0, ['question_deja_connue']]);
  egal(ev.suite, { questions_posees: ['Q-SYN-1'], reponse: 'variante girafe', causes: ['C-SYN-GIRAFE'] });
  return egal(P.issueOuverture(ev), 'repondre_direct');
});
t('TA-03 aucune question rendue par la compétence : répondre directement', () => {
  for (const q of [null, undefined, {}, { id: 'Q-SYN-1' }]) { const ev = evaluer({ question: q, message: 'aide moi' }); egal([ev.poser, ev.motif, P.issueOuverture(ev), ev.signaux], [false, 'absente', 'repondre_direct', []]); }
  return true;
});
t('TA-04 grand jeu (aucune compétence) : aucun appel, répondre ; compte lisible sur les seules questions marquées (v1.3 §1.3)', () => {
  const d = P.decider(F.entree('aide moi sur la variante', {}), { demande: true, famille: 'technique', appel_ouverture: null, fil: { secteur: 'depart_driver' } });
  egal([d.ligne, d.decision, d.appel, d.ops, d.n_questions, d.compte_motif, d.question_source], [11, 'repondre_direct', null, [], 0, null, 'aucune']);
  const compter = (questions, plus) => { const c = P.compterQuestions(Object.assign({ famille: 'technique', competence: false, secteur: 'depart_driver', tour_id: 9, session: { questions } }, plus || {})); return [c.n, c.lisible, c.motif, c.source]; };
  egal(compter([{ id: 'q-1' }, { id: 'q-2' }]), [0, true, null, 'modele'], 'sans marque, rien n\'est compté ni deviné');
  const m = { secteur: 'depart_driver' };
  egal(compter([F.questionModele(1, m), F.questionModele(2, m)]), [2, true, null, 'modele']);
  egal(compter([F.questionModele(1, m, { reponse: 'non posée' }), F.questionModele(2, { secteur: 'depart_driver', clos: true }), F.questionModele(3, { secteur: 'depart_driver', relance: true }), F.questionModele(4, { secteur: 'putting' })]), [0, true, null, 'modele'], 'non posée, close, relance, autre secteur');
  egal(compter([F.questionModele(1, { secteur: 'bunker' })], { secteur: 'petit_jeu' }), [1, true, null, 'modele'], 'bunker compté comme petit jeu');
  return egal(compter([F.questionModele(1, m)], { secteur: null }), [null, false, 'secteur_absent', 'modele']);
});

// ===================== TA-05 à TA-07 : AR-1 =====================
groupe('TA AR-1 filtre du connu');
t('TA-05 sur le message : une seule réponse appariée filtre ; deux réponses ou une négation ne filtrent pas', () => {
  const q = F.questionRendue('Q-SYN-2');
  const ev = evaluer({ question: q, message: 'la variante zèbre' });
  egal([ev.motif, ev.filtre_connu, ev.appariee.reponse, ev.suite.causes], ['deja_connue', { applique: true, source: 'message' }, 'variante zèbre', ['C-SYN-ZEBRE']]);
  egal(evaluer({ question: q, message: 'zèbre ou girafe' }).poser, true, 'deux réponses');
  egal(evaluer({ question: q, message: 'rien de tout cela' }).poser, true, 'aucune réponse');
  egal(evaluer({ question: q, message: 'zèbre, pas girafe' }).appariee.reponse, 'variante zèbre', 'négation retirée (CS l. 113)');
  return egal(evaluer({ question: q, message: 'zèbre, non pardon, girafe' }).appariee.reponse, 'variante girafe', 'autocorrection : la partie après le dernier marqueur');
});
t('TA-06 sur les messages précédents du fil : les deux derniers seulement, le plus récent d\'abord, le message du tour prime', () => {
  const q = F.questionRendue('Q-SYN-2');
  const ev = evaluer({ question: q, message: 'aide moi', messages_fil: ['la variante girafe', 'autre propos'] });
  egal([ev.motif, ev.filtre_connu], ['deja_connue', { applique: true, source: 'messages_precedents' }]);
  egal(evaluer({ question: q, message: 'aide moi', messages_fil: ['la variante girafe', 'propos un', 'propos deux'] }).poser, true, 'troisième message en arrière ignoré');
  egal(evaluer({ question: q, message: 'aide moi', messages_fil: ['la variante girafe', 'la variante zèbre'] }).appariee.reponse, 'variante zèbre', 'le plus récent');
  return egal(evaluer({ question: q, message: 'zèbre', messages_fil: ['girafe'] }).filtre_connu.source, 'message');
});
t('TA-07 sur une réponse de session du même diagnostic (et seulement lui)', () => {
  const q = F.questionRendue('Q-SYN-3');
  const session = { questions: [F.questionEos('Q-SYN-1', { reponse: 'variante girafe' })] };
  const ev = evaluer({ question: q, message: 'aide moi', session, questions_posees: ['Q-SYN-1'] });
  egal([ev.motif, ev.filtre_connu, ev.suite.questions_posees], ['deja_connue', { applique: true, source: 'session' }, ['Q-SYN-1', 'Q-SYN-3']]);
  egal(evaluer({ question: q, message: 'aide moi', session, questions_posees: ['Q-SYN-9'] }).poser, true, 'autre diagnostic');
  for (const v of ['sans réponse', 'sans réponse : il redemande l\'exercice', 'ne sait pas', 'abandon', 'décision du joueur', 'demande directe', 'remplacée', 'non posée', 'refus : pas d\'exercice de girafe', 'exercice servi : girafe'])
    egal(evaluer({ question: q, message: 'aide moi', session: { questions: [F.questionEos('Q-SYN-1', { reponse: v })] }, questions_posees: ['Q-SYN-1'] }).filtre_connu.applique, false, 'fermeture « ' + v + ' » non lue comme réponse');
  const ouverte = { questions: [F.questionEos('Q-SYN-1')] };
  return egal(evaluer({ question: q, message: 'aide moi', session: ouverte, ops_tour: [{ op: 'repondre', question_id: 'Q-SYN-1', valeur: 'variante zèbre' }], questions_posees: ['Q-SYN-1'] }).filtre_connu.source, 'session', 'réponse enregistrée au tour');
});

// ===================== TA-09 à TA-11 : AR-3 =====================
groupe('TA AR-3 cible deux, troisième sous conditions, garde');
const sessionRepondue = (v1, v2) => ({ questions: [F.questionEos('Q-SYN-1', { reponse: v1 }), F.questionEos('Q-SYN-2', { reponse: v2, posees: ['Q-SYN-1'] })] });
const q3 = () => F.questionRendue('Q-SYN-3', F.autres('lama', 'tapir'));
t('TA-09 deux questions : la première et la deuxième sont posées, aucune n\'est dite « troisième »', () => {
  const a = evaluer({ question: F.questionRendue('Q-SYN-1') , message: 'aide moi' });
  const b = evaluer({ question: q3(), message: 'aide moi', session: { questions: [F.questionEos('Q-SYN-1', { reponse: 'variante zèbre' })] }, questions_posees: ['Q-SYN-1'] });
  egal([a.poser, a.n_questions, a.troisieme_question], [true, 1, false]);
  egal([b.poser, b.n_questions, b.troisieme_question, b.garde_atteinte], [true, 2, false, false]);
  return egal([P.QUESTIONS_CIBLE, P.QUESTIONS_GARDE], [2, 3]);
});
t('TA-10 troisième permise après deux réponses ; refusée après « ne sait pas », impatience ou décision', () => {
  const posees = ['Q-SYN-1', 'Q-SYN-2'];
  const ok = evaluer({ question: q3(), message: 'variante girafe', session: sessionRepondue('variante zèbre', 'variante girafe'), questions_posees: posees });
  egal([ok.poser, ok.n_questions, ok.troisieme_question, ok.garde_atteinte, ok.signaux], [true, 3, true, false, []]);
  for (const [s, msg, motif] of [[sessionRepondue('ne sait pas', 'variante girafe'), 'suite', 'ne_sait_pas'], [sessionRepondue('variante zèbre', 'ne sait pas'), 'suite', 'ne_sait_pas'],
    [sessionRepondue('variante zèbre', 'variante girafe'), 'aucune idée', 'ne_sait_pas'], [sessionRepondue('variante zèbre', 'variante girafe'), 'va droit au but', 'impatience'],
    [sessionRepondue('demande directe', 'variante girafe'), 'suite', 'impatience'], [sessionRepondue('variante zèbre', 'variante girafe'), 'je préfère travailler le module castor', 'decision'],
    [sessionRepondue('variante zèbre', 'décision du joueur'), 'suite', 'decision']]) {
    const ev = evaluer({ question: q3(), message: msg, session: s, questions_posees: posees });
    egal([ev.poser, ev.motif, ev.conclure, ev.troisieme_question, ev.n_questions, ev.garde_atteinte], [false, 'troisieme_refusee:' + motif, true, false, 2, false]);
  }
  const op = evaluer({ question: q3(), message: 'suite', session: sessionRepondue('variante zèbre', undefined), ops_tour: [{ op: 'repondre', question_id: 'Q-SYN-2', valeur: 'ne sait pas' }], questions_posees: posees });
  return egal(op.motif, 'troisieme_refusee:ne_sait_pas', 'fermeture du tour');
});
t('TA-11 garde : jamais de quatrième question (EOS et débrief) ; question déjà posée refusée ; « non posée » non comptée', () => {
  const posees = ['Q-SYN-1', 'Q-SYN-2', 'Q-SYN-3'];
  const ev = evaluer({ question: F.questionRendue('Q-SYN-4', F.autres('koala', 'morse')), message: 'suite', questions_posees: posees });
  egal([ev.poser, ev.motif, ev.garde_atteinte, ev.conclure, ev.n_questions, ev.signaux], [false, 'garde', true, true, 3, ['garde_atteinte']]);
  const deb = P.evaluerQuestion({ famille: 'debrief', question: F.questionRendue('Q-SYN-4'), message: 'suite', messages_fil: [], session: {}, fil: [{ question: 'a', reponse: null }, { question: 'b', reponse: 'ZEB' }, { question: 'c', reponse: null }] });
  egal([deb.poser, deb.motif, deb.garde_atteinte, deb.n_questions], [false, 'garde', true, 3]);
  const redite = evaluer({ question: F.questionRendue('Q-SYN-1'), message: 'suite', questions_posees: ['Q-SYN-1'] });
  egal([redite.poser, redite.motif, redite.signaux], [false, 'deja_posee', ['question_deja_posee']]);
  const c = P.compterQuestions({ famille: 'technique', competence: true, session: { questions: [F.questionEos('Q-SYN-2', { reponse: 'non posée' })] }, questions_posees: posees });
  return egal(c.n, 2);
});
t('TA-11 (harnais) : une compétence qui rend toujours une question n\'en fait jamais poser plus de trois', () => {
  const r = (n, a, b) => F.questionRendue('Q-SYN-' + n, F.autres(a, b));
  const tours = [
    { message: 'aide moi', opts: demande, resultat: r(1, 'lama', 'tapir') },
    { message: 'option lama', resultat: r(2, 'koala', 'morse') },
    { message: 'option koala', resultat: r(3, 'bison', 'renard') },
    { message: 'option bison', resultat: r(4, 'otarie', 'panda') },
    { message: 'option otarie', resultat: r(5, 'lynx', 'chacal') },
  ];
  const { journal, session } = H.jouer(P, tours);
  egal(journal.map(x => x.decision), ['ouvrir', 'poursuivre', 'poursuivre', 'poursuivre', 'aucune']);
  egal(journal.map(x => x.posee), [true, true, true, false, false]);
  egal(journal.map(x => x.n_questions).slice(0, 4), [1, 2, 3, 3]);
  egal([journal[2].troisieme, journal[3].motif, journal[3].garde_atteinte, journal[3].ouvertes], [true, 'garde', true, 0]);
  return egal(session.questions.map(q => q.reponse), ['option lama', 'option koala', 'option bison']);
});

// ===================== TA-16 : AR-6 =====================
groupe('TA AR-6 ne sait pas et test');
t('TA-16 « ne sait pas » : fermée « ne sait pas », appel sans réponse et sans reposer (forme CS l. 138), observation ou conclusion', () => {
  for (const msg of ['je ne sais pas', 'Je sais pas', 'aucune idée', "j'en sais rien", 'pas remarqué', "je n'ai pas fait attention"]) {
    const d = P.decider(F.entree(msg, { questions: [F.questionEos('Q-SYN-2', { posees: ['Q-SYN-1'], causes_precedentes: ['C-SYN-0'] })], faits: [{ cle: 'index', valeur: 18 }] }));
    egal([d.ligne, d.decision, d.reponse], [8, 'ne_sait_pas', 'ne_sait_pas'], msg);
    egal(d.ops, [{ op: 'repondre', question_id: 'Q-SYN-2', valeur: 'ne sait pas' }]);
    egal(d.appel.parametres, { intention: 'sentrainer', symptome: 'PUT-SYN', causes: ['C-SYN-0'], questions_posees: ['Q-SYN-1', 'Q-SYN-2'], index: 18 });
    egal(d.consigne, { conclure: false, observer_ou_conclure: true, lire_reponse: false });
  }
  return true;
});
t('TA-16 résultat d\'un test annoncé plus tard, question restée ouverte : lu comme sa réponse (CONT-P3-b)', () => {
  const d = P.decider(F.entree("j'ai essayé : 3 sur 5 variante girafe", { questions: [F.questionEos('Q-SYN-1')] }));
  egal([d.ligne, d.decision, d.ops], [6, 'poursuivre', [{ op: 'repondre', question_id: 'Q-SYN-1', valeur: 'variante girafe' }]]);
  return egal(d.appel.parametres.causes, ['C-SYN-GIRAFE']);
});
t('TA-16 (harnais) : au tour « ne sait pas », aucune question n\'est posée (v1.3 §2) ; plus tard la troisième est refusée', () => {
  const tours = [
    { message: 'aide moi', opts: demande, resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
    { message: 'aucune idée', resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
  ];
  const a = H.jouer(P, tours);
  egal([a.journal[1].decision, a.journal[1].posee, a.journal[1].motif, a.journal[1].ouvertes], ['ne_sait_pas', false, 'sortie', 0]);
  const nsp = { message: 'aucune idée', resultat: F.questionRendue('Q-SYN-2', F.autres('koala', 'morse')) };
  const b = H.jouer(P, [tours[0], nsp, { message: 'option koala', resultat: F.questionRendue('Q-SYN-3', F.autres('bison', 'renard')) }]);
  egal([b.journal[1].posee, b.journal[1].motif, b.journal[2].decision, b.session.questions.length], [false, 'sortie', 'aucune', 1]);
  const c = H.jouer(P, [tours[0], nsp, { message: 'option lama', resultat: F.questionRendue('Q-SYN-2', F.autres('koala', 'morse')) }, { message: 'option koala', resultat: F.questionRendue('Q-SYN-3', F.autres('bison', 'renard')) }]);
  // v1.4 L-4 (§4, « tests modifiés ») : après l'essai relu par la ligne 10 bis, la deuxième question reste posée, la troisième est refusée, motif « observation »
  egal([c.journal[2].ligne, c.journal[2].posee, c.journal[3].posee, c.journal[3].motif, c.journal[3].troisieme, c.journal[3].decision_troisieme], ['10 bis', true, false, 'troisieme_refusee:observation', false, 'refusee:observation']);
  egal(c.session.questions[0].diag.observe, true);
  return egal(c.session.questions[0].reponse, 'option lama');
});

// ===================== TA-17 à TA-19 : AR-8 =====================
groupe('TA AR-8 sorties naturelles');
const sessionQ = () => ({ questions: [F.questionEos('Q-SYN-2', { posees: ['Q-SYN-1'] })] });
t('TA-17 DIRECT : fermée « demande directe », suite appelée avec le fil connu, conclure', () => {
  for (const msg of ['dis-moi juste quoi faire', "Dis moi ce qu'il faut faire", 'donne-moi un exercice', 'donne moi juste la solution', 'va droit au but', 'sans question stp', 'arrête de me poser des trucs']) {
    const d = P.decider(F.entree(msg, sessionQ()));
    egal([d.ligne, d.decision, d.consigne.conclure], [3, 'sortie:directe', true], msg);
    egal(d.ops, [{ op: 'repondre', question_id: 'Q-SYN-2', valeur: 'demande directe' }]);
    egal([d.appel.capacite, d.appel.parametres.questions_posees, d.appel.parametres.causes], ['eos.consulter', ['Q-SYN-1', 'Q-SYN-2'], null]);
  }
  const sans = P.decider(F.entree('donne moi un exercice', {}), demande);
  egal([sans.decision, sans.ops, sans.appel, sans.consigne.conclure], ['sortie:directe', [], null, true], 'sans diagnostic ouvert : aucune question ouverte, aucun appel ajouté');
  const r = P.decider(F.entree('variante girafe, dis moi juste quoi faire', sessionQ()));
  egal(r.ops, [{ op: 'repondre', question_id: 'Q-SYN-2', valeur: 'variante girafe' }], 'v1.3 A-3 : la fermeture porte la réponse');
  egal([r.appel.parametres.causes, r.appel.parametres.questions_posees], [['C-SYN-GIRAFE'], ['Q-SYN-1', 'Q-SYN-2']], 'v1.3 A-3 : causes transmises');
  return egal([r.ligne, r.decision], [3, 'sortie:directe'], 'la ligne 3 précède la ligne 6');
});
t('TA-18 DECISION : fermée « décision du joueur », aucun appel ajouté, appels de « (base) » intacts', () => {
  for (const msg of ['je préfère travailler le module lama', 'je vais plutôt bosser le module lama', 'je veux plutôt voir le module lama', "j'ai décidé de me concentrer sur le module lama"]) {
    const x = gele(F.entree(msg, sessionQ(), { appels: [{ competence: 'eos', capacite: 'eos.rechercher', parametres: {} }] }));
    const d = P.decider(x);
    egal([d.ligne, d.decision, d.appel, d.suite], [2, 'sortie:decision', null, null], msg);
    egal(d.ops, [{ op: 'repondre', question_id: 'Q-SYN-2', valeur: 'décision du joueur' }]);
  }
  return true;
});
t('TA-19 CHANGEMENT : sujet explicite ou compétence sans lien : en sommeil, aucune opération, aucun appel', () => {
  const tete = P.decider(F.entree('et un propos libre', sessionQ()));
  egal([tete.ligne, tete.decision, tete.etat_apres], [9, 'lecture_modele', 'active'], 'v1.3 A-2 : « et » en tête ne suspend jamais seul');
  const cas = [['sinon, autre propos', []], ['au fait, autre propos', []], ['autre question', []],['mes chiffres synthétiques ?', [{ competence: 'data', capacite: 'data.repartition_scores', parametres: {} }]],
    ['la date synthétique ?', [{ competence: 'calendrier', capacite: 'calendrier.rechercher', parametres: {} }]], ['un propos sur le bunker', [{ competence: 'eos', capacite: 'eos.consulter', parametres: { symptome: 'PJ-SYN' } }]]];
  for (const [msg, appels] of cas) { const d = P.decider(F.entree(msg, sessionQ(), { appels })); egal([d.ligne, d.decision, d.ops, d.appel, d.etat_apres], [4, 'suspendre', [], null, 'sommeil'], msg); }
  const meme = P.decider(F.entree('un propos libre', sessionQ(), { appels: [{ competence: 'eos', capacite: 'eos.consulter', parametres: { symptome: 'PUT-SYN' } }] }));
  egal(meme.decision, 'lecture_modele', 'appel EOS du même secteur : lié');
  const { session, journal } = H.jouer(P, [{ message: 'au fait, autre propos' }], sessionQ());
  return egal([journal[0].decision, session.questions[0].reponse === undefined], ['suspendre', true]);
});

// ===================== autres lignes de §B6.2 =====================
groupe('L1 autres lignes de §B6.2');
t('ligne 1 : clôture ou ARRET avec question ouverte : « abandon », aucun appel ; sans question, « merci » n\'a aucun effet', () => {
  for (const x of [F.entree('merci', sessionQ(), { lecture_code: { L: { cloture: true } } }), F.entree('laisse tomber', sessionQ()), F.entree('pas besoin de débrief', sessionQ())]) {
    const d = P.decider(x); egal([d.ligne, d.decision, d.appel, d.ops[0].valeur], [1, 'sortie:abandon', null, 'abandon']);
  }
  return egal(P.decider(F.entree('merci', {}, { lecture_code: { L: { cloture: true } } })).decision, 'aucune');
});
t('ligne 6 : réponse appariée, forme R-8 (CS l. 137), après le dernier marqueur ; nombre en type « nombre »', () => {
  const d = P.decider(F.entree('plutôt la variante zèbre', sessionQ()));
  egal([d.ligne, d.decision, d.reponse, d.n_questions], [6, 'poursuivre', 'code', 2]);
  egal(d.appel.parametres, { intention: 'sentrainer', symptome: 'PUT-SYN', causes: ['C-SYN-ZEBRE'], questions_posees: ['Q-SYN-1', 'Q-SYN-2'], index: null });
  const n = P.decider(F.entree('environ 4 fois', { questions: [F.questionDebrief('de-8', 8, { type_reponse: 'nombre', reponses: [] })] }, { historique: [{ tour_id: 8 }] }));
  return egal([n.decision, n.ops[0].valeur, n.appel, n.suite.fil], ['poursuivre', '4', null, [{ question: 'QR-de-8', reponse: '4' }]]);
});
t('ligne 7 : « en fait non » corrige la réponse précédente (EOS et débrief)', () => {
  const session = { questions: [F.questionEos('Q-SYN-1', { reponse: 'variante zèbre' }), F.questionEos('Q-SYN-2', { posees: ['Q-SYN-1'], reponses: F.autres('lama', 'tapir') })] };
  const d = P.decider(F.entree('en fait non, plutôt la variante girafe', session));
  egal([d.ligne, d.decision, d.appel.parametres.causes, d.appel.parametres.questions_posees], [7, 'corriger', ['C-SYN-GIRAFE'], ['Q-SYN-1']]);
  egal(d.ops, [{ op: 'repondre', question_id: 'Q-SYN-2', valeur: 'remplacée' }, { op: 'repondre', question_id: 'Q-SYN-1', valeur: 'variante girafe' }]);
  const q = F.questionDebrief('de-8', 8, { reponses: [{ reponse: 'option lama', code: 'LAM' }], fil: [{ question: 'QR-A', reponse: 'ZEB' }], posees: ['QR-A'], prec: { question: 'QR-A', reponses: [{ reponse: 'variante zèbre', code: 'ZEB' }, { reponse: 'variante girafe', code: 'GIR' }] } });
  const b = P.decider(F.entree('en fait non, la variante girafe', { questions: [q] }, { historique: [{ tour_id: 8 }] }));
  return egal([b.decision, b.appel, b.suite.fil], ['corriger', null, [{ question: 'QR-A', reponse: 'GIR' }]]);
});
t('ligne 9 : réponse non appariée : lecture par le modèle, aucun appel, aucune opération', () => {
  const d = P.decider(F.entree('cela dépend des jours', sessionQ()));
  egal([d.ligne, d.decision, d.appel, d.ops, d.relances, d.consigne.lire_reponse], [9, 'lecture_modele', null, [], 0, true]);
  return egal(P.decider(F.entree('cela dépend', { questions: [F.questionEos('Q-SYN-1', { relances: 1 })] })).relances, 1);
});
t('lignes 5, 10, 12 (débrief, interface [H-P1]) : recommencer, remplacer, reprendre, relire, sommeil', () => {
  const s = () => ({ questions: [F.questionDebrief('de-7', 7, { posees: ['QR-A'], fil: [{ question: 'QR-A', reponse: 'ZEB' }] })] });
  const h = { historique: [{ tour_id: 7 }, { tour_id: 8 }] };
  egal(P.decider(F.entree('on recommence le débrief depuis le début', s(), h)).decision, 'recommencer');
  egal(P.decider(F.entree('un autre débrief', s(), h), { cible_nouvelle: true }).decision, 'remplacer');
  const r = P.decider(F.entree('revenons au débrief', s(), h));
  egal([r.ligne, r.decision, r.appel, r.suite], [10, 'reprendre', null, { questions_posees: ['QR-A'], fil: [{ question: 'QR-A', reponse: 'ZEB' }] }]);
  const v = P.decider(F.entree('variante girafe', s(), h));
  egal([v.ligne, v.decision, v.etat_apres, v.ops], [12, 'aucune', 'sommeil', []], 'en sommeil : une réponse courte n\'est pas lue');
  const c = P.decider(F.entree('débrief de ma partie', {}), { demande: true, famille: 'debrief', conclusion_a_relire: [{ question: 'QR-A', reponse: 'ZEB' }] });
  egal([c.ligne, c.decision], [10, 'relire_conclusion']);
  return egal(P.decider(F.entree('propos libre', {})).ligne, 12);
});
t('P-1 : au tour où RK-9 s\'applique, la question du modèle est marquée et compte pour la première (v1.3 §1.2 : la marque remplace « rk9 »)', () => {
  const session = { questions: [F.questionModele(8)] };
  const c = P.compterQuestions({ famille: 'technique', competence: true, secteur: 'putting', session, questions_posees: [] });
  egal([c.n, c.source], [1, 'modele']);
  egal(P.compterQuestions({ famille: 'technique', competence: true, secteur: 'putting', session: { questions: [{ id: 'q-8' }] }, questions_posees: [] }).n, 0, 'sans marque');
  const marquerRk9 = forme => P.marquer(entreeMarque({ forme, rk9: { appliquee: true } }));
  for (const f of ['diagnostic', 'clarification', 'conseil', 'explication', 'analyse', null]) exige(marquerRk9(f).delta[0].diag, 'RK-9 marquée, forme ' + f);
  exige(!marquerRk9('echange').delta[0].diag, 'sauf « echange »');
  const ev = evaluer({ question: F.questionRendue('Q-SYN-1'), message: 'aide moi', secteur: 'putting', session });
  return egal([ev.n_questions, ev.question_source], [2, 'eos']);   // v1.4 L-11 : « question_source » désigne la question proposée
});

// ===================== TA-25 à TA-30 : marque et compte (v1.3 §1) =====================
groupe('TA v1.3 marque « diag » et compte');
t('TA-25 grand jeu : deux questions marquées, n = 2 ; troisième sous conditions ; au-delà, garde_atteinte et question gardée', () => {
  const lu = s => ({ reponse_comprise: { statut: s, valeur: '' } });
  const a = H.jouer(P, [tourGJ('aide moi sur la variante', { opts: grandJeu }), tourGJ('cela dépend', lu('autre')), tourGJ('toujours pareil', lu('reponse')), tourGJ('encore', lu('reponse'))]);
  egal(a.journal.map(x => x.decision), ['repondre_direct', 'lecture_modele', 'lecture_modele', 'lecture_modele']);
  egal(a.journal.map(x => x.marque_n), [1, 2, 3, 4]);
  egal(a.journal.map(x => x.decision_n), [0, 1, 2, 3]);
  egal([a.journal[2].decision_troisieme, a.journal[2].decision_garde, a.journal[2].marque_garde], ['permise', false, false]);
  egal([a.journal[3].decision_garde, a.journal[3].conclure, a.journal[3].marque_garde], [true, true, true]);
  egal(a.session.questions.map(q => [q.id, !!q.diag]), [['q-1', true], ['q-2', true], ['q-3', true], ['q-4', true]], 'la question posée au-delà de la garde reste enregistrée (AR-12)');
  const b = H.jouer(P, [tourGJ('aide moi', { opts: grandJeu }), tourGJ('cela dépend', lu('autre')), tourGJ('je ne sais pas', { question_modele: null, forme: null })]);
  egal([b.journal[2].decision, b.journal[2].decision_n, b.journal[2].decision_troisieme], ['ne_sait_pas', 2, 'refusee:ne_sait_pas']);
  const c = H.jouer(P, [tourGJ('aide moi', { opts: grandJeu }), tourGJ('cela dépend', lu('ne_sait_pas')), tourGJ('cela dépend', lu('autre'))]);
  return egal([c.journal[2].decision_n, c.journal[2].decision_troisieme], [2, 'refusee:ne_sait_pas']);
});
t('TA-26 marquage : « diagnostic » marquée ; « clarification », « echange », question de calendrier non marquées ; « forme » absente selon §1.2', () => {
  const m = plus => P.marquer(gele(entreeMarque(plus)));
  const ok = m({ fil: { secteur: 'bunker' } });
  egal(ok.delta[0].diag, F.diag(5, { secteur: 'bunker' }));
  egal([ok.n_questions, ok.compte_motif, ok.clotures, ok.reemissions], [1, null, [], []]);
  for (const forme of ['clarification', 'echange', 'conseil', 'explication', 'analyse']) exige(!m({ forme, demande: true }).delta[0].diag, forme);
  const calendrier = { op: 'question', id: 'q-5', texte: 'Question synthétique de date ?' };
  exige(!m({ delta: [calendrier], forme: null, fil: null }).delta[0].diag, 'calendrier, hors fil');
  exige(!m({ delta: [calendrier], forme: null }).delta[0].diag, 'calendrier, sans demande ni diagnostic ouvert');
  exige(m({ forme: null, demande: true }).delta[0].diag, 'forme absente, demande d\'aide');
  exige(m({ forme: null, session: { questions: [F.questionModele(4)] } }).delta[0].diag, 'forme absente, suite d\'un diagnostic ouvert');
  exige(!m({ forme: null, session: { questions: [F.questionModele(4, { secteur: 'fers' })] } }).delta[0].diag, 'diagnostic ouvert d\'un autre secteur');
  exige(!m({ forme: null, session: { questions: [F.questionModele(4, { clos: true })] } }).delta[0].diag, 'diagnostic clos');
  const eos = { op: 'question', id: 'Q-SYN-1', cle: 'eos_diagnostic', texte: 'Libellé synthétique ?', reponses: F.reponses(), symptome: 'PUT-SYN', secteur: 'putting' };
  const comp = m({ delta: [eos, opQ(5)] });
  egal([comp.delta[0].diag, !!comp.delta[1].diag, comp.n_questions], [F.diag(5, { origine: 'eos' }), false, 0], 'question de compétence au tour : EOS marquée, non comptée ; « q-<tour> » non marquée');
  const sans = m({ fil: null });
  egal([!!sans.delta[0].diag, sans.n_questions, sans.compte_motif], [false, null, 'secteur_absent']);
  const eteint = m({ comprehension_v04: false, delta: [eos, opQ(5)] });
  return egal([eteint.delta, eteint.reemissions, eteint.clotures], [[eos, opQ(5)], [], []], 'drapeau éteint : aucune marque');
});
t('TA-27 conclusion : « clos » ; nouveau souci du même secteur : n = 0 ; « suspendre » et « ne_sait_pas » ne closent pas', () => {
  const session = gele({ questions: [F.questionModele(3, {}, { reponse: 'répondue', fiche: 'FICHE-SYN' }), F.questionModele(4)] });
  const m = plus => P.marquer(entreeMarque(Object.assign({ session, delta: [], decision: 'lecture_modele', forme: 'conseil', reponse_servie: 'Phrase synthétique.' }, plus)));
  for (const forme of ['conseil', 'analyse', null]) {
    const r = m({ forme }), s = apres(session, r);
    egal(s.questions.map(q => q.diag.clos), [true, true], 'forme ' + forme);
    egal(P.compterQuestions({ famille: 'technique', competence: false, secteur: 'putting', tour_id: 6, session: s }).n, 0);
  }
  for (const plus of [{ decision: 'suspendre' }, { decision: 'ne_sait_pas' }, { forme: 'diagnostic' }, { forme: 'clarification' }, { reponse_servie: 'Phrase synthétique ?' }, { fil: { secteur: 'fers' } }]) egal(m(plus).reemissions, [], j(plus));
  for (const decision of ['sortie:abandon', 'sortie:decision', 'sortie:directe']) egal(m({ decision, question_id: 'q-4', reponse_servie: 'Phrase ?', forme: null }).reemissions.map(r => r.diag.clos), [true, true], decision);
  const r = m({ identite_autorisee: false });
  egal(r.reemissions[0], { op: 'question', id: 'q-3', texte: 'Question synthétique du modèle 3 ?', diag: F.diag(3, { clos: true }), reponse: 'répondue' }, 'même id, mêmes champs, réponse comprise, sans « fiche »');
  egal(m({ fiche: 'FICHE-SYN-2' }).reemissions[0].fiche, 'FICHE-SYN-2', '« fiche » réapposée seulement si elle est fournie');
  const h = H.jouer(P, [tourGJ('aide moi', { opts: grandJeu }), tourGJ('cela dépend', { question_modele: null, forme: 'conseil' }), tourGJ('aide moi encore', { opts: grandJeu })]);
  return egal([h.journal[1].marque_n, h.journal[2].decision, h.journal[2].decision_n, h.journal[2].marque_n], [0, 'repondre_direct', 0, 1]);
});
t('TA-28 digression, autre secteur, retour : compte conservé, question répondue non reposée', () => {
  const a = H.jouer(P, [tourGJ('aide moi', { opts: grandJeu }), tourGJ('cela dépend', { reponse_comprise: { statut: 'autre' } }),
    tourGJ('au fait, autre propos', { fil: 'bunker', secteur_message: 'bunker' }), tourGJ('revenons à la variante', { secteur_message: 'depart_driver' })]);
  egal(a.journal.map(x => x.marque_n), [1, 2, 1, 3]);
  egal(a.session.questions[0].reponse, 'répondue');
  const b = H.jouer(P, [
    { message: 'aide moi', opts: demande, resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
    { message: 'option lama', resultat: F.questionRendue('Q-SYN-2', F.autres('koala', 'morse')) },
    { message: 'au fait, un propos sur le bunker', fil: 'bunker', secteur_message: 'bunker', appels: [F.appelEosBase('PJ-SYN')] },
    { message: 'revenons à la variante', resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
  ]);
  egal(b.journal.map(x => x.decision), ['ouvrir', 'poursuivre', 'suspendre', 'reprendre']);
  egal([b.journal[3].appel.parametres.questions_posees, b.journal[3].posee, b.journal[3].motif, b.journal[3].decision_n], [['Q-SYN-1'], false, 'deja_posee', 1]);
  return egal(b.session.questions[0].reponse, 'option lama');
});
t('TA-29 P-1 : tour RK-9, puis tour suivant avec EOS : compte additionné, sans double compte', () => {
  const a = H.jouer(P, [
    { message: 'aide moi', opts: demande, resultat: null, rk9: true, forme: 'clarification', question_modele: 'Question synthétique du modèle ?' },
    { message: 'cela dépend', appels: [F.appelEosBase()], resultat: F.questionRendue('Q-SYN-1'), message_court: true },
    { message: 'variante zèbre', resultat: F.questionRendue('Q-SYN-2', F.autres('lama', 'tapir')) },
  ]);
  egal([a.journal[0].marque_n, a.journal[1].decision, a.journal[1].posee, a.journal[1].n_questions], [1, 'lecture_modele', true, 2]);
  egal([a.journal[2].decision, a.journal[2].decision_n, a.journal[2].n_questions, a.journal[2].troisieme], ['poursuivre', 2, 3, true]);
  return egal(valeurs(a.session), [['q-1', 'répondue'], ['Q-SYN-1', 'variante zèbre'], ['Q-SYN-2', null]]);
});
t('TA-30 sans tour_id : aucune marque, « tour_id_absent »', () => {
  const eos = { op: 'question', id: 'Q-SYN-1', cle: 'eos_diagnostic', texte: 'Libellé synthétique ?', reponses: F.reponses(), secteur: 'putting' };
  for (const tour_id of [null, undefined]) {
    const m = P.marquer(entreeMarque({ tour_id, historique: [], delta: [opQ('x'), eos] }));
    egal([!!m.delta[0].diag, !!m.delta[1].diag, m.n_questions, m.compte_motif], [false, false, null, 'tour_id_absent']);
  }
  const c = P.compterQuestions({ famille: 'technique', competence: false, secteur: 'putting', tour_id: null, session: {} });
  egal([c.n, c.motif], [null, 'tour_id_absent']);
  const d = P.decider(F.entree('aide moi', {}, { tour_id: null }), Object.assign({ fil: 'putting' }, grandJeu));
  egal([d.decision, d.n_questions, d.compte_motif], ['repondre_direct', null, 'tour_id_absent']);
  const a = H.jouer(P, [tourGJ('aide moi', { opts: grandJeu, sans_tour_id: true })]);
  return egal([a.session.questions[0].id, !!a.session.questions[0].diag, a.journal[0].compte_motif], ['q-x', false, 'tour_id_absent']);
});

// ===================== TA-31 à TA-39 : arbitrages A-1 à A-7, sorties, ligne 10 ter, §1.5 =====================
groupe('TA v1.3 arbitrages et clôtures');
const eosM = (tour, plus, d) => ({ questions: [F.questionEosMarquee('Q-SYN-1', tour, plus, d)] });
t('TA-31 A-1 : EOS active puis en sommeil ; « cela dépend », « je ne sais pas » non lus ; réponse appariée lue ; retour à la ligne 10', () => {
  const dec = (msg, h, opts, plus) => P.decider(F.entree(msg, eosM(7), Object.assign({}, h, plus || {})), opts);
  egal([dec('cela dépend', hist(7)).decision, dec('je ne sais pas', hist(7)).decision], ['lecture_modele', 'ne_sait_pas']);
  for (const msg of ['cela dépend', 'je ne sais pas', 'au fait, autre propos', 'en fait non, rien']) { const d = dec(msg, hist(7, 8)); egal([d.ligne, d.decision, d.etat_apres, d.ops, d.appel], [12, 'aucune', 'sommeil', [], null], msg); }
  egal(dec('merci', hist(7, 8), {}, { lecture_code: { L: { cloture: true } } }).decision, 'aucune', 'clôture simple');
  egal([dec('laisse tomber', hist(7, 8)).decision, dec('je préfère travailler le module lama', hist(7, 8)).decision], ['sortie:abandon', 'sortie:decision']);
  const direct = dec('va droit au but', hist(7, 8));
  egal([direct.decision, direct.ops, direct.appel, direct.consigne.conclure], ['sortie:directe', [], null, true], 'ligne 3 sans effet sur la question en sommeil');
  egal([dec('variante girafe', hist(7, 8)).ligne, dec('variante girafe', hist(7, 8)).decision], [6, 'poursuivre']);
  egal([dec('revenons à la question', hist(7, 8)).ligne, dec('revenons à la question', hist(7, 8)).decision], [10, 'reprendre']);
  egal(dec('aide moi', hist(7, 8), { demande: true, famille: 'technique', secteur_message: 'putting' }).decision, 'reprendre', 'secteur nommé avec demande');
  egal(dec('un propos', hist(7, 8), { secteur_message: 'putting' }).decision, 'aucune', 'secteur nommé sans demande');
  egal(dec('aide moi', hist(7, 8), { demande: true, famille: 'technique', secteur_message: 'fers' }).ligne, 11, 'demande sur un autre secteur');
  egal(dec('cela dépend', {}).decision, 'lecture_modele', 'sans tour_id : active');
  egal(P.decider(F.entree('cela dépend', sessionQ(), hist(7, 8))).decision, 'lecture_modele', 'sans marque : active');
  const s = gele(eosM(7)), m = P.marquer(entreeMarque({ tour_id: 8, session: s, historique: [{ tour_id: 7 }], delta: [], decision: 'lecture_modele', question_id: 'Q-SYN-1', reponse_comprise: { statut: 'aucune' }, forme: 'diagnostic' }));
  const s2 = apres(s, m);
  egal([s2.questions[0].relances, s2.questions[0].diag.tour, s2.questions[0].reponse], [1, 8, undefined], 'reformulation réémise avec le tour courant');
  return egal(P.decider(F.entree('cela dépend', s2, hist(7, 8))).relances, 1);
});
t('TA-32 A-2 : « et … » apparié : « poursuivre » ; « et » avec autre secteur sans réponse : « suspendre » ; second tour d\'AR-QR-13', () => {
  const dec = (msg, opts, plus) => P.decider(F.entree(msg, eosM(7), Object.assign(hist(7), plus || {})), opts);
  egal(dec('et la variante girafe').decision, 'poursuivre');
  egal(dec('et pour le bunker', { secteur_message: 'bunker' }).decision, 'suspendre');
  egal(dec('et la variante girafe', { secteur_message: 'bunker' }).decision, 'poursuivre', 'autre secteur, réponse appariée');
  const data = { appels: [{ competence: 'data', capacite: 'data.repartition_scores', parametres: {} }] };
  const p = dec('et la variante girafe', {}, data);
  egal([p.decision, p.appel.capacite], ['poursuivre', 'eos.consulter']);
  egal(dec('et mes chiffres synthétiques', {}, data).decision, 'suspendre');
  egal(dec('sinon la variante girafe').decision, 'suspendre', 'marqueur fort');
  const a = H.jouer(P, [tourGJ('Au drive, mes balles partent à droite', { opts: grandJeu }), tourGJ('et elles tournent encore à droite', { reponse_comprise: { statut: 'autre' } })]);
  return egal([a.journal[1].decision, a.journal[1].decision_n, a.journal[1].marque_n], ['lecture_modele', 1, 2]);
});
t('TA-33 A-3 : réponse et demande d\'exercice au même message : « sortie:directe », réponse gardée, appel « eos » conservé', () => {
  const x = gele(F.entree('variante girafe, donne-moi un exercice', eosM(7), Object.assign(hist(7), { appels: [F.appelEosBase()] })));
  const d = P.decider(x);
  egal([d.decision, d.ops, d.reponse, d.appel.parametres.causes], ['sortie:directe', [{ op: 'repondre', question_id: 'Q-SYN-1', valeur: 'variante girafe' }], 'code', ['C-SYN-GIRAFE']]);
  const deb = P.decider(F.entree('surtout la variante girafe, donne-moi un exercice', { questions: [F.questionDebrief('de-8', 8)] }, Object.assign(hist(8), { appels: [F.appelEosBase()] })));
  egal([deb.decision, deb.ops[0].valeur, deb.appel, deb.suite.fil], ['sortie:directe', 'variante girafe', null, [{ question: 'QR-de-8', reponse: 'GIR' }]], 'variante de TD-33');
  const som = P.decider(F.entree('variante girafe, donne-moi un exercice', eosM(7), hist(7, 8)));
  return egal([som.decision, som.ops[0].valeur, som.appel.parametres.causes], ['sortie:directe', 'variante girafe', ['C-SYN-GIRAFE']], 'question en sommeil appariée');
});
t('TA-34 A-4 : résultat annoncé après « ne sait pas » relu (ligne 10 bis) ; hors conditions, aucun effet', () => {
  const s = () => eosM(7, { reponse: 'ne sait pas' });
  const dec = (msg, session, plus, opts) => P.decider(F.entree(msg, session, Object.assign(hist(7, 8), plus || {})), opts);
  const d = dec('finalement la variante girafe', s());
  egal([d.ligne, d.decision, d.ops, d.reponse, d.remplace_appel_eos], ['10 bis', 'poursuivre', [{ op: 'repondre', question_id: 'Q-SYN-1', valeur: 'variante girafe' }], 'code', true]);
  egal([d.appel.parametres.causes, d.appel.parametres.questions_posees], [['C-SYN-GIRAFE'], ['Q-SYN-1']]);
  const msg = 'finalement la variante girafe';
  const rien = [
    dec(msg, s(), hist(6, 8)), dec(msg, eosM(7, { reponse: 'ne sait pas' }, { clos: true })), dec('au fait, la variante girafe', s()),
    dec(msg, s(), { appels: [{ competence: 'data', capacite: 'data.repartition_scores', parametres: {} }] }), dec(msg, s(), { appels: [F.appelEosBase('PJ-SYN')] }),
    dec(msg, s(), {}, { secteur_message: 'bunker' }), dec('cela dépend', s()),
    dec(msg, { questions: [...s().questions, F.questionEosMarquee('Q-SYN-2', 7, { reponse: 'option lama', reponses: F.autres('lama', 'tapir') })] }),
    dec(msg, { questions: [F.questionEos('Q-SYN-1', { reponse: 'ne sait pas' })] }),
    dec(msg, { questions: [F.questionModele(7, {}, { reponse: 'ne sait pas' })] }),
  ];
  rien.forEach((r, i) => egal([r.decision, r.ops, r.appel], ['aucune', [], null], 'hors conditions ' + i));
  const actif = dec('cela dépend', { questions: [...s().questions, F.questionEosMarquee('Q-SYN-2', 8, { reponses: F.autres('lama', 'tapir') })] });
  return egal(actif.decision, 'lecture_modele', 'une question active l\'emporte');
});
t('TA-35 A-5 : relance de « (base) » : « sortie:directe », aucune opération ajoutée, aucune question ; compte comme impatience', () => {
  const ops_code = [{ op: 'repondre', question_id: 'Q-SYN-1', valeur: P.RELANCE_BASE }];
  const d = P.decider(F.entree('je veux un exercice', eosM(7), Object.assign(hist(7), { ops_code, appels: [F.appelEosBase()] })));
  egal([d.ligne, d.decision, d.ops, d.appel, d.consigne.conclure], ['3 bis', 'sortie:directe', [], null, true]);
  const ev = evaluer({ question: F.questionRendue('Q-SYN-9', F.autres('lama', 'tapir')), decision: d.decision, message: 'je veux un exercice' });
  egal([ev.poser, ev.motif], [false, 'sortie']);
  const tard = evaluer({ question: F.questionRendue('Q-SYN-3', F.autres('lama', 'tapir')), message: 'suite', session: { questions: [F.questionEos('Q-SYN-1', { reponse: P.RELANCE_BASE }), F.questionEos('Q-SYN-2', { reponse: 'variante zèbre' })] }, questions_posees: ['Q-SYN-1', 'Q-SYN-2'] });
  egal(tard.motif, 'troisieme_refusee:impatience');
  return exige(lignes(F_CS)[128].includes('valeur: \'sans réponse : il redemande l\\\'exercice\''), 'CS l. 129');
});
t('TA-36 A-7 : « variante girafe plutôt » apparié (message entier, réponse unique) ; autres marqueurs inchangés', () => {
  const dec = msg => P.decider(F.entree(msg, sessionQ()));
  egal([dec('variante girafe plutôt').decision, dec('variante girafe plutôt').ops[0].valeur], ['poursuivre', 'variante girafe']);
  egal(dec('zèbre plutôt la girafe').ops[0].valeur, 'variante girafe', 'un mot utile suit : après le marqueur');
  egal(dec('zèbre ou girafe plutôt').decision, 'lecture_modele', 'deux réponses : non apparié');
  for (const msg of ['variante girafe, pardon', 'variante girafe je veux dire', 'variante girafe non pardon']) { egal(dec(msg).decision, 'lecture_modele', msg); egal(P.apresMarqueur(msg), '', msg); }
  return egal(P.apresMarqueur('girafe plutôt'), 'girafe plutôt');
});
t('TA-37 aux quatre décisions de sortie, aucune question rendue n\'est posée, comptée ni marquée posée', () => {
  for (const decision of ['sortie:abandon', 'sortie:decision', 'sortie:directe', 'ne_sait_pas']) {
    const ev = evaluer({ question: F.questionRendue('Q-SYN-3', F.autres('lama', 'tapir')), decision, message: 'suite', questions_posees: ['Q-SYN-1'] });
    egal([ev.poser, ev.motif, ev.n_questions, ev.troisieme_question, ev.suite, ev.signaux], [false, 'sortie', 1, false, null, []], decision);
  }
  for (const [msg, decision] of [['laisse tomber', 'sortie:abandon'], ['je préfère travailler le module lama', 'sortie:decision'], ['va droit au but', 'sortie:directe'], ['aucune idée', 'ne_sait_pas']]) {
    const a = H.jouer(P, [{ message: 'aide moi', opts: demande, resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) }, { message: msg, appels: [F.appelEosBase()], resultat: F.questionRendue('Q-SYN-2', F.autres('koala', 'morse')) }]);
    egal([a.journal[1].decision, a.journal[1].posee, a.journal[1].motif, a.session.questions.length], [decision, false, 'sortie', 1], msg);
  }
  return true;
});
t('TA-38 ligne 10 ter : question EOS fermée par la lecture du modèle, appel au tour suivant ; « autre » : « sans réponse », sans causes ni reformulation', () => {
  const lire8 = (rc, plus) => { const s = gele(eosM(7)); const x = F.entree('cela dépend', s, Object.assign(hist(7), { tour_id: 8 })); const d = P.decider(x);
    const m = P.marquer(entreeMarque(Object.assign({ tour_id: 8, session: s, historique: x.historique, delta: d.ops, decision: d.decision, question_id: d.question_id, reponse_comprise: rc, forme: 'clarification' }, plus || {})));
    return { d, m, s: apres(s, m) }; };
  const suite = (s, msg, opts, plus) => P.decider(F.entree(msg || 'bien', s, Object.assign(hist(7, 8), plus || {})), opts);
  const a = lire8({ statut: 'reponse', valeur: 'variante girafe' });
  egal([a.d.decision, a.d.appel, a.s.questions[0].reponse, a.s.questions[0].diag.differe], ['lecture_modele', null, 'variante girafe', true]);
  const n = suite(a.s);
  egal([n.ligne, n.decision, n.reponse, n.appel.parametres.causes, n.appel.parametres.questions_posees, n.ops], ['10 ter', 'poursuivre', 'modele', ['C-SYN-GIRAFE'], ['Q-SYN-1'], []]);
  // v1.4 L-5 point 1 (§4, « tests modifiés ») : « differe » ne tombe plus sans appel ; le marquage du tour 10 ter reçoit « question_id »
  const tour9 = plus => apres(a.s, P.marquer(entreeMarque(Object.assign({ tour_id: 9, session: a.s, historique: [{ tour_id: 7 }, { tour_id: 8 }], delta: [], forme: 'diagnostic' }, plus))));
  egal(tour9({ decision: 'aucune' }).questions[0].diag.differe, true, 'sans appel, « differe » reste');
  const rendu = tour9({ decision: n.decision, question_id: n.question_id });
  egal([rendu.questions[0].diag.differe, rendu.questions[0].reponse], [false, 'variante girafe']);
  egal(suite(rendu).decision, 'aucune', 'un seul appel');
  for (const rc of [{ statut: 'autre', valeur: 'texte libre synthétique' }, { statut: 'reponse', valeur: 'texte libre synthétique' }]) {
    const b = lire8(rc), nb = suite(b.s);
    egal([b.s.questions[0].reponse, b.s.questions[0].relances, b.s.questions[0].diag.differe], ['sans réponse', undefined, true]);
    egal([nb.ligne, nb.decision, nb.appel.parametres.causes, nb.reponse], ['10 ter', 'poursuivre', null, 'aucune']);
    exige(!j(b.m.delta).includes('texte libre'), 'aucun texte libre en session');
  }
  egal(suite(a.s, 'au fait, autre propos').decision, 'aucune', 'le joueur n\'y reste pas');
  egal(suite(a.s, 'bien', { secteur_message: 'bunker' }).decision, 'aucune', 'autre secteur');
  const clos = lire8({ statut: 'reponse', valeur: 'variante girafe' }, { forme: 'conseil', reponse_servie: 'Phrase synthétique.' });
  egal([clos.s.questions[0].diag.clos, suite(clos.s).decision], [true, 'aucune'], 'diagnostic clos');
  const nsp = lire8({ statut: 'ne_sait_pas' });
  return egal([nsp.s.questions[0].reponse, nsp.s.questions[0].diag.differe], ['ne sait pas', false]);
});
t('TA-39 §1.5 : fermeture « répondue » (jamais lue comme une réponse), relance unique non comptée, puis « sans réponse »', () => {
  const s = gele({ questions: [F.questionModele(4)] });
  const m = plus => P.marquer(entreeMarque(Object.assign({ session: s, delta: [], decision: 'lecture_modele' }, plus)));
  for (const plus of [{ reponse_comprise: { statut: 'reponse', valeur: 'x' } }, { reponse_comprise: { statut: 'autre' } }, { message_court: true }]) egal(m(plus).clotures, [{ op: 'repondre', question_id: 'q-4', valeur: 'répondue' }], j(plus));
  egal(m({ reponse_comprise: { statut: 'ne_sait_pas' } }).clotures[0].valeur, 'ne sait pas');
  for (const plus of [{ reponse_comprise: { statut: 'aucune' }, message_court: true }, { message_court: false }, { message_court: true, decision: 'suspendre' }]) egal(m(plus).clotures, [], j(plus));
  egal(m({ historique: [{ tour_id: 4 }, { tour_id: 5 }], tour_id: 6, message_court: true }).clotures, [], 'question non active');
  exige(P.FERMETURES.includes('répondue'), 'liste');
  egal(P.filtreConnu({ reponses: [{ reponse: 'répondue' }] }, { famille: 'technique', secteur: 'putting', message: '', session: { questions: [F.questionModele(4, {}, { reponse: 'répondue' })] } }).applique, false);
  const a = H.jouer(P, [tourGJ('aide moi', { opts: grandJeu }), tourGJ('pourquoi cela', { reponse_comprise: { statut: 'aucune' } }), tourGJ('encore pourquoi', { reponse_comprise: { statut: 'aucune' } })]);
  egal(a.session.questions.map(q => q.diag.relance), [false, true, false]);
  egal(a.journal.map(x => x.marque_n), [1, 1, 2]);
  egal([a.journal[1].ouvertes, a.journal[2].decision, a.journal[2].decision_n], [0, 'lecture_modele', 1]);
  return egal(valeurs(a.session), [['q-1', 'sans réponse'], ['q-2', 'sans réponse'], ['q-3', null]]);
});

// ===================== TA-40 à TA-46 : CONTRAT_DEBRIEF v1.4 (E-1, L-3, L-4, L-5, L-11, L-10) =====================
groupe('TA v1.4 portée des fermetures et arbitrages');
const drive = { secteur: 'depart_driver' };
const gjDrive = Object.assign({ fil: 'depart_driver' }, grandJeu);
const rc = (statut, valeur) => ({ reponse_comprise: { statut, valeur: valeur || '' } });
const ailleurs = (reponse, plusDiag) => F.questionEosMarquee('Q-SYN-1', 3, { reponse }, plusDiag);   // putting
const driveDeux = (...avant) => ({ questions: [...avant, F.questionModele(11, drive, { reponse: 'répondue' }), F.questionModele(12, drive)] });
const l9 = session => { const d = P.decider(F.entree('cela dépend', session, Object.assign(hist(11, 12), { tour_id: 13 })), { fil: 'depart_driver' }); return [d.ligne, d.n_questions, d.troisieme]; };
const evDrive = (session, plus) => evaluer(Object.assign({ question: q3(), message: 'suite', secteur: 'depart_driver', session }, plus || {}));
t('TA-40 E-1, ligne 9 : un « ne sait pas » ou une demande directe d\'un autre secteur ou d\'un diagnostic clos n\'est pas lu', () => {
  for (const v of ['ne sait pas', 'demande directe']) {
    const hors = [ailleurs(v, { clos: true }), ailleurs(v), F.questionEos('Q-SYN-1', { reponse: v }), F.questionModele(3, {}, { reponse: v }), F.questionModele(3, { secteur: 'depart_driver', clos: true }, { reponse: v }),
      ailleurs(v, { secteur: 'depart_driver', clos: true }), F.questionEos('Q-SYN-1', { reponse: v, secteur: 'depart_driver' })];
    for (const q of hors) {
      egal(l9(driveDeux(q)), [9, 2, 'permise'], 'non lu : ' + j([q.id, q.diag || null, v]));
      const ev = evDrive(driveDeux(q));
      egal([ev.poser, ev.troisieme_question, ev.motif], [true, true, null], 'évaluation, non lu : ' + j([q.id, q.diag || null, v]));
    }
    const motif = v === 'ne sait pas' ? 'ne_sait_pas' : 'impatience';
    for (const q of [ailleurs(v, { secteur: 'depart_driver' }), F.questionModele(3, { secteur: 'depart_driver', relance: true }, { reponse: v })]) {
      egal(l9(driveDeux(q)), [9, 2, 'refusee:' + motif], 'même secteur non clos : lu');
      egal(evDrive(driveDeux(q)).motif, 'troisieme_refusee:' + motif);
    }
  }
  const bunker = { questions: [F.questionModele(3, { secteur: 'bunker', relance: true }, { reponse: 'ne sait pas' }), F.questionModele(11, { secteur: 'petit_jeu' }, { reponse: 'répondue' }), F.questionModele(12, { secteur: 'petit_jeu' })] };
  return egal(P.decider(F.entree('cela dépend', bunker, Object.assign(hist(11, 12), { tour_id: 13 })), { fil: 'petit_jeu' }).troisieme, 'refusee:ne_sait_pas', 'bunker compté comme petit jeu');
});
t('TA-40 E-1, ligne 11 : secteur de la demande, jamais celui d\'une question en sommeil d\'un autre secteur', () => {
  const deux = [F.questionModele(11, drive, { reponse: 'répondue' }), F.questionModele(12, drive, { reponse: 'répondue' })];
  const l11 = (questions, opts) => { const d = P.decider(F.entree('aide moi', { questions }, Object.assign(hist(11, 12, 13), { tour_id: 14 })), Object.assign({}, gjDrive, opts || {})); return [d.ligne, d.n_questions, d.troisieme]; };
  for (const v of ['ne sait pas', 'demande directe']) {
    for (const q of [ailleurs(v, { clos: true }), ailleurs(v), F.questionModele(3, {}, { reponse: v })]) egal(l11([q, ...deux]), [11, 2, 'permise'], 'autre secteur ou clos');
    const sommeil = F.questionEosMarquee('Q-SYN-2', 4, { posees: ['Q-SYN-1'] });
    egal(l11([F.questionEos('Q-SYN-1', { reponse: v }), sommeil, ...deux], { secteur_message: 'depart_driver' }), [11, 2, 'permise'], 'question EOS en sommeil au putting, chaîne non lue');
    egal(l11([F.questionModele(3, {}, { reponse: v }), F.questionModele(4), ...deux], { secteur_message: 'depart_driver' }), [11, 2, 'permise'], 'question du modèle en sommeil au putting');
    egal(l11([ailleurs(v, { secteur: 'depart_driver', clos: true }), ...deux]), [11, 2, 'permise'], 'même secteur, clos');
  }
  egal(l11([F.questionModele(3, { secteur: 'depart_driver', relance: true }, { reponse: 'ne sait pas' }), ...deux]), [11, 2, 'refusee:ne_sait_pas'], 'même secteur non clos');
  return egal(l11([F.questionModele(3, { secteur: 'depart_driver', relance: true }, { reponse: 'demande directe' }), ...deux]), [11, 2, 'refusee:impatience']);
});
t('TA-41 L-3, EOS : « ne sait pas », conclusion sans « ? » : le diagnostic reste ouvert et le résultat est relu', () => {
  const tours = [
    { message: 'aide moi', opts: demande, resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
    { message: 'aucune idée' },
    { message: 'ok je vais tester', forme: 'conseil' },
    { message: 'option lama' },
  ];
  const avant = H.jouer(P, tours.slice(0, 3));
  egal([avant.journal[2].decision, avant.session.questions[0].diag.clos, avant.session.questions[0].reponse], ['aucune', false, 'ne sait pas']);
  const a = H.jouer(P, tours);
  egal([a.journal[3].ligne, a.journal[3].appel.parametres.causes], ['10 bis', ['C-SYN-lama']]);
  const lu = P.marquer(entreeMarque({ tour_id: 8, session: eosM(7), historique: [{ tour_id: 7 }], delta: [], decision: 'lecture_modele', question_id: 'Q-SYN-1', reponse_comprise: { statut: 'ne_sait_pas' }, forme: 'conseil', reponse_servie: 'Phrase synthétique.' }));
  return egal(apres(eosM(7), lu).questions[0].diag.clos, false, '« ne sait pas » lu par le modèle au tour de la conclusion');
});
t('TA-41 L-3, grand jeu : compte conservé ; contre-épreuves : sortie, tour hors historique, conclusion après 10 bis, réponse plus récente', () => {
  const muet = forme => ({ question_modele: null, forme });
  const a = H.jouer(P, [tourGJ('aide moi', { opts: grandJeu }), tourGJ('cela dépend', rc('autre')), tourGJ('je ne sais pas', muet(null)), tourGJ('ok je vais tester', muet('conseil')), tourGJ('résultat synthétique', Object.assign({ opts: { famille: 'technique' } }, muet('analyse')))]);   // sans question ni demande, la famille vient de l'appelant
  egal(a.session.questions.map(q => q.diag.clos), [false, false]);
  egal([a.journal[3].marque_n, a.journal[4].decision_n, a.journal[4].marque_n], [2, 2, 2]);
  const conclure = (session, plus) => apres(session, P.marquer(entreeMarque(Object.assign({ tour_id: 9, session, historique: [{ tour_id: 7 }, { tour_id: 8 }], delta: [], decision: 'aucune', forme: 'conseil', reponse_servie: 'Phrase synthétique.' }, plus || {})))).questions.map(q => q.diag.clos);
  egal(conclure(eosM(7, { reponse: 'ne sait pas' })), [false], 'témoin');
  egal(conclure(eosM(7, { reponse: 'ne sait pas' }), { decision: 'sortie:directe', forme: null }), [true], 'sortie');
  egal(conclure(eosM(7, { reponse: 'ne sait pas' }), { historique: [{ tour_id: 8 }] }), [true], 'tour hors historique');
  egal(conclure(eosM(7, { reponse: 'ne sait pas' }), { decision: 'poursuivre', question_id: 'Q-SYN-1', delta: [{ op: 'repondre', question_id: 'Q-SYN-1', valeur: 'variante girafe' }] }), [true], 'conclusion après 10 bis');
  return egal(conclure({ questions: [F.questionModele(6, {}, { reponse: 'ne sait pas' }), F.questionModele(7, {}, { reponse: 'répondue' })] }), [true, true], 'la dernière question n\'est pas « ne sait pas »');
});
t('TA-42 L-4, une question : après 10 bis, une deuxième est permise, la troisième refusée (motif « observation »)', () => {
  const tours = [
    { message: 'aide moi', opts: demande, resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
    { message: 'aucune idée' },
    { message: 'option lama', resultat: F.questionRendue('Q-SYN-2', F.autres('koala', 'morse')) },
    { message: 'option koala', resultat: F.questionRendue('Q-SYN-3', F.autres('bison', 'renard')) },
  ];
  const a = H.jouer(P, tours);
  egal(a.journal.map(x => x.posee), [true, false, true, false]);
  egal([a.journal[2].n_questions, a.journal[3].motif, a.journal[3].decision_troisieme], [2, 'troisieme_refusee:observation', 'refusee:observation']);
  return egal(a.session.questions.map(q => q.diag.observe === true), [true, false]);
});
t('TA-42 L-4, deux questions : refus au tour même ; « observe » réémis et conservé ; ligne 7 sans « observe »', () => {
  const s = gele({ questions: [F.questionEosMarquee('Q-SYN-1', 6, { reponse: 'variante zèbre' }), F.questionEosMarquee('Q-SYN-2', 7, { reponse: 'ne sait pas', posees: ['Q-SYN-1'], reponses: F.autres('lama', 'tapir') })] });
  const x = F.entree('option lama', s, Object.assign(hist(7, 8), { tour_id: 9 }));
  const d = P.decider(x);
  egal([d.ligne, d.n_questions, d.troisieme], ['10 bis', 2, 'refusee:observation']);
  const e = { question: F.questionRendue('Q-SYN-3', F.autres('bison', 'renard')), message: 'option lama', secteur: 'putting', session: s, questions_posees: d.appel.parametres.questions_posees };
  egal(evaluer(Object.assign({ decision: d.decision, ops_tour: d.ops }, e)).motif, 'troisieme_refusee:observation');
  const m = P.marquer(entreeMarque({ tour_id: 9, session: s, historique: x.historique, delta: d.ops, decision: d.decision, question_id: d.question_id }));
  egal(m.reemissions.map(r => [r.id, r.diag.observe, r.reponse]), [['Q-SYN-2', true, 'option lama']]);
  const s2 = apres(s, m);
  egal(evaluer(Object.assign({}, e, { session: s2 })).motif, 'troisieme_refusee:observation', 'au tour suivant');
  const clos = apres(s2, P.marquer(entreeMarque({ tour_id: 10, session: s2, historique: [{ tour_id: 9 }], delta: [], decision: 'aucune', forme: 'conseil', reponse_servie: 'Phrase synthétique.' })));
  egal(clos.questions.map(q => [q.diag.clos, q.diag.observe === true]), [[true, false], [true, true]]);
  const c7 = { questions: [F.questionEosMarquee('Q-SYN-1', 6, { reponse: 'ne sait pas' }), F.questionEosMarquee('Q-SYN-2', 7, { posees: ['Q-SYN-1'], reponses: F.autres('lama', 'tapir') })] };
  const y = F.entree('en fait non, la variante girafe', c7, Object.assign(hist(7), { tour_id: 8 })), d7 = P.decider(y);
  egal([d7.ligne, d7.decision], [7, 'corriger']);
  const m7 = P.marquer(entreeMarque({ tour_id: 8, session: c7, historique: y.historique, delta: d7.ops, decision: d7.decision, question_id: d7.question_id }));
  return exige(!j(m7.delta).includes('observe'), 'la ligne 7 ne pose pas « observe »');
});
// EOS lue par le modèle au tour 8 ; « avecQuestion » : le modèle pose sa propre question au même tour
const lecture8 = avecQuestion => { const s = eosM(7); const x = F.entree('cela dépend', s, Object.assign(hist(7), { tour_id: 8 })), d = P.decider(x);
  return apres(s, P.marquer(entreeMarque({ tour_id: 8, session: s, historique: x.historique, delta: avecQuestion ? [...d.ops, opQ(8)] : d.ops, decision: d.decision, question_id: d.question_id, reponse_comprise: { statut: 'reponse', valeur: 'variante girafe' }, forme: 'diagnostic' }))); };
const tourDe = (session, tour, message, opts, plus, marquage) => {
  const x = F.entree(message, session, Object.assign({ tour_id: tour, historique: Array.from({ length: tour - 7 }, (z, i) => ({ tour_id: 7 + i })) }, plus || {})), d = P.decider(x, opts);
  const m = P.marquer(entreeMarque(Object.assign({ tour_id: tour, session, historique: x.historique, delta: d.ops, decision: d.decision, question_id: d.question_id, appel: d.appel, forme: 'diagnostic', fil: (opts && opts.fil) ? { secteur: opts.fil } : { secteur: 'putting' } }, marquage || {})));
  return { d, s: apres(session, m) };
};
t('TA-43 L-5 points 1 et 2 : « q-<tour> » active après la lecture : 10 ter avec les causes ; lignes 4 et 8 devant, « differe » conservé', () => {
  const s = lecture8(true);
  egal([s.questions[0].reponse, s.questions[0].diag.differe, s.questions[0].diag.tour, s.questions[1].id], ['variante girafe', true, 8, 'q-8']);
  const a = tourDe(s, 9, 'cela dépend', {}, {}, { message_court: true });
  egal([a.d.ligne, a.d.decision, a.d.question_id, a.d.ops, a.d.consigne.lire_reponse, a.d.appel.parametres.causes], ['10 ter', 'poursuivre', 'Q-SYN-1', [], true, ['C-SYN-GIRAFE']]);
  egal([a.d.n_questions, a.d.troisieme], [2, 'permise']);
  egal([a.s.questions[0].diag.differe, a.s.questions[1].reponse], [false, 'répondue'], 'appel fait ; « q-<tour> » fermée selon §1.5');
  const suspendu = tourDe(s, 9, 'au fait, autre propos', {});
  egal([suspendu.d.ligne, suspendu.s.questions[0].diag.differe], [4, true]);
  const nsp = tourDe(s, 9, 'je ne sais pas', {}, {}, { forme: null });
  egal([nsp.d.ligne, nsp.d.appel, nsp.s.questions[0].diag.differe, nsp.s.questions[1].reponse], [8, null, true, 'ne sait pas']);
  const retour = tourDe(nsp.s, 10, 'revenons à la question', {});
  egal([retour.d.ligne, retour.d.appel.parametres.causes], ['10 ter', ['C-SYN-GIRAFE']], 'appel conservé');
  return egal(retour.s.questions[0].diag.differe, false);
});
t('TA-43 L-5 points 1 et 3 : digression puis demande : appel fait une seule fois ; sans condition, aucun appel ; clos : aucun appel', () => {
  const s = lecture8(false);
  const dig = tourDe(s, 9, 'un propos sur le bunker', { secteur_message: 'bunker', fil: 'bunker' });
  egal([dig.d.appel, dig.s.questions[0].diag.differe], [null, true]);
  const rien = tourDe(dig.s, 10, 'un propos', {});
  egal([rien.d.decision, rien.d.appel, rien.s.questions[0].diag.differe], ['aucune', null, true], 'aucune des quatre conditions');
  egal(tourDe(dig.s, 10, 'aide moi', Object.assign({ fil: 'fers' }, demande)).d.ligne === '10 ter', false, 'demande sur un autre secteur');
  const dem = tourDe(rien.s, 11, 'aide moi', Object.assign({ fil: 'putting' }, demande));
  egal([dem.d.ligne, dem.d.appel.parametres.causes, dem.s.questions[0].diag.differe], ['10 ter', ['C-SYN-GIRAFE'], false]);
  const encore = tourDe(dem.s, 12, 'aide moi', Object.assign({ fil: 'putting' }, demande));
  egal(encore.d.ligne, 11, 'un seul appel');
  const l11 = tourDe(dig.s, 10, 'au fait, aide moi', Object.assign({ fil: 'putting' }, demande));
  egal([l11.d.ligne, l11.d.decision, l11.s.questions[0].diag.differe], [11, 'ouvrir', false], 'ligne 11 avec un appel sur le secteur : usage');
  egal(tourDe(dig.s, 10, 'au fait, aide moi', Object.assign({}, grandJeu, { fil: 'putting' })).s.questions[0].diag.differe, true, 'ligne 11 sans appel : « differe » reste');
  const clos = tourDe(dig.s, 10, 'un propos', {}, {}, { forme: 'conseil', reponse_servie: 'Phrase synthétique.' });
  egal([clos.s.questions[0].diag.clos, clos.s.questions[0].diag.differe], [true, false]);
  return egal(tourDe(clos.s, 11, 'revenons à la question', {}).d.appel, null, 'clos : aucun appel');
});
const connu = (plus, plusDiag) => ({ questions: [F.questionEosMarquee('Q-SYN-1', 3, Object.assign({ reponse: 'variante girafe' }, plus || {}), plusDiag)] });
const l11 = (session, appel, opts) => P.decider(F.entree('aide moi', session, hist(7, 8)), Object.assign({ demande: true, famille: 'technique', fil: 'putting', appel_ouverture: appel === undefined ? F.appelOuverture() : appel }, opts || {}));
t('TA-44 L-5 point 4, même symptôme : identifiants et causes transmis, question comptée et non reproposée', () => {
  const s = gele(connu()), d = l11(s);
  egal([d.ligne, d.decision, d.n_questions, d.compte_motif, d.question_source], [11, 'ouvrir', 1, null, 'eos']);
  egal(d.appel.parametres, { intention: 'sentrainer', symptome: 'PUT-SYN', index: null, questions_posees: ['Q-SYN-1'], causes: ['C-SYN-GIRAFE'] });
  egal(d.suite, { questions_posees: ['Q-SYN-1'], fil: null });
  const avec = F.appelOuverture(); avec.parametres.causes = ['C-SYN-0'];
  egal(l11(s, gele(avec)).appel.parametres.causes, ['C-SYN-0'], 'causes de l\'appel conservées');
  const ev = evaluer({ question: F.questionRendue('Q-SYN-1'), message: 'aide moi', secteur: 'putting', session: s, questions_posees: d.suite.questions_posees });
  egal([ev.poser, ev.motif], [false, 'deja_posee']);
  for (const x of [connu({}, { clos: true }), connu({}, { secteur: 'fers' }), { questions: [F.questionEos('Q-SYN-1', { reponse: 'variante girafe' })] }, connu({ reponse: 'non posée' })]) {
    const n = l11(x);
    egal([n.suite, n.appel], [null, F.appelOuverture()], 'hors du diagnostic');
  }
  const a = H.jouer(P, [
    { message: 'aide moi', opts: demande, resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
    { message: 'option lama', forme: 'diagnostic' },   // pas une conclusion : le diagnostic reste ouvert
    { message: 'au fait, un propos sur le bunker', fil: 'bunker', secteur_message: 'bunker' },
    { message: 'aide moi', opts: demande, resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
  ]);
  return egal([a.journal[3].ligne, a.journal[3].posee, a.journal[3].motif, a.journal[3].appel.parametres.causes], [11, false, 'deja_posee', ['C-SYN-lama']]);
});
t('TA-44 L-5 point 4, autre symptôme : paramètres inchangés, « deja_posee » et AR-1 actifs', () => {
  const autre = F.appelOuverture(); autre.parametres.symptome = 'PUT-SYN-B';
  const s = gele(connu()), d = l11(s, gele(autre));
  egal([d.appel, d.suite, d.n_questions], [autre, { questions_posees: ['Q-SYN-1'], fil: null }, 1]);
  const e = plus => evaluer(Object.assign({ message: 'aide moi', secteur: 'putting', session: s, questions_posees: d.suite.questions_posees }, plus));
  egal(e({ question: F.questionRendue('Q-SYN-1') }).motif, 'deja_posee');
  const r = e({ question: F.questionRendue('Q-SYN-3') });
  return egal([r.motif, r.filtre_connu], ['deja_connue', { applique: true, source: 'session' }]);
});
t('TA-45 L-11 : question EOS proposée après une question du modèle : « eos », compte inchangé', () => {
  const session = { questions: [F.questionModele(8)] };
  const ev = evaluer({ question: F.questionRendue('Q-SYN-1'), message: 'aide moi', secteur: 'putting', session });
  egal([ev.poser, ev.n_questions, ev.question_source], [true, 2, 'eos']);
  egal(P.compterQuestions({ famille: 'technique', competence: true, secteur: 'putting', session, questions_posees: [] }).source, 'modele', 'le compte garde sa description');
  const deb = P.evaluerQuestion({ famille: 'debrief', question: F.questionRendue('Q-SYN-1'), message: 'suite', messages_fil: [], session: {}, fil: [] });
  egal(deb.question_source, 'debrief');
  return egal(evaluer({ question: null, secteur: 'putting', session }).question_source, 'aucune');
});
t('TA-46 L-10 : un retour qui nomme un autre secteur ne reprend pas la question en sommeil', () => {
  const dec = (msg, opts) => { const d = P.decider(F.entree(msg, eosM(7), hist(7, 8)), opts); return [d.ligne, d.decision, d.ops.length]; };
  egal(dec('revenons au bunker', { secteur_message: 'bunker' }), [12, 'aucune', 0]);
  egal(dec('revenons au bunker', Object.assign({ secteur_message: 'bunker', fil: 'bunker' }, grandJeu)), [11, 'repondre_direct', 0]);
  egal(dec('revenons à la question', {}), [10, 'reprendre', 1], 'sans secteur nommé : inchangé');
  return egal(dec('revenons au putting', { secteur_message: 'putting' }), [10, 'reprendre', 1]);
});

// ===================== recopies et contrat =====================
groupe('L1 recopies et listes fermées');
const srcModule = lire(FICHIER_MODULE), lignesModule = srcModule.split(/\r?\n/);
const codeGele = JSON.parse(lire(F_GEL)).nodes.find(n => n.name === 'Comprendre et sélectionner').parameters.jsCode;
t('« apparier » : bloc CS l. 110-114 recopié à l\'identique (extrait et nœud gelé), ligne citée', () => {
  const cs = lignes(F_CS).slice(109, 114);
  exige(cs[0].startsWith('const kgNorm') && cs[4].startsWith('const apparier'), 'lignes 110-114 inattendues');
  const i = lignesModule.indexOf(cs[0]); exige(i > 0, 'ligne 110 absente');
  egal(lignesModule.slice(i, i + 5), cs);
  exige(lignesModule[i - 1].includes('CS l. 110-114'), 'citation absente');
  return exige(codeGele.split('\n').join('\n').includes(cs.join('\n')), 'nœud gelé');
});
t('autres recopies : CS l. 88, l. 115, l. 214 identiques ; normalisation équivalente à CS l. 9', () => {
  const cs = lignes(F_CS);
  exige(cs[87].includes(String(P.RECOPIES.RE_VEUT_EXERCICE)), 'l. 88');
  exige(lignesModule.includes(cs[114]), 'l. 115');
  exige(cs[213].includes(String(P.RECOPIES.SUJET_EXPLICITE_A)) && cs[213].includes(String(P.RECOPIES.SUJET_EXPLICITE_B)), 'l. 214');
  exige(cs[8].startsWith('const n = '), 'l. 9');
  const origine = new Function('msg', cs[8] + ' return n;');
  for (const m of ["Éà l'été, 2.5 m ? Non-pardon…", 'ÇA  ne  va pas ! 100%', 'je n’ai pas', 'œuf ñ ü §', '']) egal(P.normaliser(m), origine(m), m);
  return true;
});
t('motifs : chaque expression du contrat (§B6.1, v1.1 §B4.1) est présente telle quelle dans le module', () => {
  const motif = (f, code) => { const l = lignes(f).find(x => x.startsWith('| `' + code + '` |')); exige(l, code); const m = /`\/(.+?)\/`/.exec(l); exige(m, code + ' sans expression'); return '/' + m[1] + '/'; };
  for (const c of ['DIRECT', 'NE_SAIT_PAS']) exige(srcModule.includes(motif(F_E5, c)), c);
  for (const c of ['ARRET', 'DECISION', 'RECOMMENCER', 'RETOUR', 'NOMBRE']) exige(srcModule.includes(motif(F_E51, c)), c);
  const debrief = lire(path.join(COND, 'V04_2R/src/debrief_v04.js'));
  for (const r of [P.RECOPIES.NEGATION_A, P.RECOPIES.NEGATION_B]) exige(debrief.includes(String(r)), 'NEGATION');
  return true;
});
t('marqueurs forts (v1.3 §2, A-2) : CS l. 214 sans « et », même liste que le contrat', () => {
  egal(P.RECOPIES.SUJET_FORT_A.source, P.RECOPIES.SUJET_EXPLICITE_A.source.replace('et |', ''));
  const l = lignes(path.join(DEPOT, 'preparation/ENG-05/CONTRAT_DEBRIEF_v1_3.md')).find(x => x.startsWith('| **A-2**'));
  for (const m of ['sinon', 'autre chose', 'changeons', 'parlons', 'au fait', 'rien a voir']) exige(l.includes('`' + m + '`') && P.lireMotifs(m + ' propos').SUJET_EXPLICITE, m);
  for (const m of ['autre question', 'autre sujet']) exige(l.includes('`' + m + '`') && P.lireMotifs('un propos, ' + m + ' pour toi').SUJET_EXPLICITE, m);
  return egal(P.lireMotifs('et un propos').SUJET_EXPLICITE, false);
});
t('liste fermée des décisions = colonne « decision » de §B6.2', () => {
  const l = lignes(F_E5), i = l.findIndex(x => x.startsWith('### B6.2')), vues = [];
  for (const x of l.slice(i, i + 20)) if (/^\| \d+ \|/.test(x)) { const c = x.split('|'); for (const m of c[c.length - 2].matchAll(/`([^`]+)`/g)) vues.push(m[1]); }
  return egal([...vues].sort(), [...P.DECISIONS].sort());
});

// ===================== TA-23 : pureté =====================
groupe('TA pureté et déterminisme');
const interdits = ['Da' + 'te', '\\$e' + 'nv', '\\$n' + 'ow', 'req' + 'uire\\s*\\(', 'pro' + 'cess', 'fet' + 'ch', 'global' + 'This', 'Math\\.ran' + 'dom', 'perfor' + 'mance', 'setTime' + 'out', 'setInter' + 'val', 'https?://', 'getWorkflowStaticData', 'Intl\\.'];
t('TA-23 module sans horloge, sans réseau, sans environnement, sans dépendance (lecture du code, hors commentaires)', () => {
  const code = lignesModule.filter(l => !l.startsWith('//')).join('\n');
  for (const m of interdits) exige(!new RegExp('(^|[^A-Za-z_])' + m).test(code), 'motif interdit : ' + m);
  return true;
});
t('TA-23 chargé dans un contexte isolé sans horloge, ni chargeur de modules, ni hasard : mêmes sorties', () => {
  const ctx = vm.createContext({});
  vm.runInContext('Da' + 'te = undefined; Math.random = undefined;', ctx);
  vm.runInContext('var module = { exports: {} };\n' + srcModule, ctx);
  const a = F.entree('variante zèbre', sessionQ());
  egal(JSON.parse(j(ctx.module.exports.decider(JSON.parse(j(a))))), JSON.parse(j(P.decider(a))));
  return true;
});
t('TA-23 aucune entrée modifiée (entrées gelées) et deux exécutions identiques', () => {
  const messages = ['variante zèbre', 'je ne sais pas', 'dis moi juste quoi faire', 'je préfère travailler le module lama', 'au fait', 'laisse tomber', 'en fait non, girafe', 'cela dépend', ''];
  const une = () => messages.map(m => { const x = gele(F.entree(m, sessionQ())), o = gele(F.appelOuverture());
    return [P.decider(x, gele({ demande: true, famille: 'technique', appel_ouverture: o })), P.evaluerQuestion(gele({ famille: 'technique', question: F.questionRendue('Q-SYN-9'), message: m, messages_fil: ['x'], session: sessionQ(), ops_tour: [], questions_posees: ['Q-SYN-1', 'Q-SYN-2'] }))]; });
  return egal(une(), une());
});

// ===================== L2 : harnais =====================
groupe('L2 harnais multitours et fusion T3');
t('fusion T3 du harnais = preparation/K2/campagnes/noeuds/mesurer.js l. 9-26, à l\'identique', () => {
  const src = lignes(F_T3).slice(8, 26), h = lignes(path.join(__dirname, 'harnais_multitours.js'));
  const i = h.indexOf(src[0]); exige(i > 0, 'ligne 9 absente');
  return egal(h.slice(i, i + 18), src);
});
t('six tours synthétiques : question, réponse, suspension, réponse libre non lue en sommeil (v1.3 A-1), résultat, clôture ; au plus une question ouverte ; deux exécutions identiques', () => {
  const tours = () => [
    { message: 'aide moi', opts: demande, resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
    { message: 'option lama', resultat: F.questionRendue('Q-SYN-2', F.autres('koala', 'morse')) },
    { message: 'au fait, autre propos' },
    { message: 'cela dépend des jours' },
    { message: 'option morse', resultat: null },
    { message: 'merci', cloture: true },
  ];
  const a = H.jouer(P, tours()), b = H.jouer(P, tours());
  egal(a, b);
  egal(a.journal.map(x => x.decision), ['ouvrir', 'poursuivre', 'suspendre', 'aucune', 'poursuivre', 'aucune']);
  egal(a.journal.map(x => x.ouvertes), [1, 1, 1, 1, 0, 0]);
  return egal(a.session.questions.map(q => [q.id, q.reponse]), [['Q-SYN-1', 'option lama'], ['Q-SYN-2', 'option morse']]);
});

// ===================== D-1 : forme de « q-<tour> » (preuve par exécution du code du candidat, en lecture) =====================
groupe('D-1 relevé : forme de q-<tour>');
const cand = JSON.parse(lire(F_CAND));
const sortie = cand.nodes.find(n => n.name === 'Sortie').parameters.jsCode.split('\n');
const ligneQ = sortie.find(l => l.startsWith('if (statut === \'ok\' && /\\?\\s*$/'));
const ligneNettoyage = sortie.find(l => l.startsWith('for (const d of delta) if (d.sujet_id === undefined)'));
function qTour(x, reponse) {
  const delta = [];
  new Function('statut', 'fz', 'delta', 'x', 'court', ligneQ + '\n' + ligneNettoyage)('ok', { reponse }, delta, x, (s, n) => String(s).slice(0, n));
  return delta;
}
t('candidat 0da0d185… : q-<tour> = { op, id, texte, sujet_id seulement si un sujet existe } ; ni cle, ni secteur, ni tour, ni fil', () => {
  egal(sha(fs.readFileSync(F_CAND)), '0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0');
  exige(ligneQ && ligneNettoyage, 'lignes de « Sortie » introuvables');
  egal(qTour({ tour_id: 4, sujet_id: 2 }, 'Phrase. Question synthétique ?'), [{ op: 'question', id: 'q-4', texte: 'Question synthétique ?', sujet_id: 2 }]);
  egal(qTour({ tour_id: 4, sujet_id: null }, 'Question synthétique ?'), [{ op: 'question', id: 'q-4', texte: 'Question synthétique ?' }]);
  return egal(qTour({ sujet_id: undefined }, 'Question synthétique ?')[0].id, 'q-x');
});
t('code gelé « Comprendre et sélectionner » : une demande au grand jeu sans compétence ne pose aucun sujet (sujet_id absent, ou hérité d\'un autre thème)', () => {
  const run = session => { const x = { valide: true, message: 'Au drive, mes balles partent à droite', tour_id: 4, session, historique: [], identite: { data_autorisee: false, motif: 'synthetique' }, simulation: {} };
    return new Function('$', codeGele)(() => ({ first: () => ({ json: x }) }))[0].json; };
  const neuf = run({}), herite = run({ sujet: { id: 7, theme: 'calendrier', libelle: 'synthétique', cles: [] }, dernier_sujet_id: 7 });
  for (const s of [neuf, herite]) egal([s.appels.length, s.ops_code.filter(o => o.op === 'sujet').length], [0, 0]);
  return egal([neuf.sujet_id, herite.sujet_id], [null, 7]);
});

// ===================== bilan =====================
const attendus = ['TA-01', 'TA-02', 'TA-03', 'TA-04', 'TA-05', 'TA-06', 'TA-07', 'TA-09', 'TA-10', 'TA-11', 'TA-16', 'TA-17', 'TA-18', 'TA-19', 'TA-23',
  'TA-25', 'TA-26', 'TA-27', 'TA-28', 'TA-29', 'TA-30', 'TA-31', 'TA-32', 'TA-33', 'TA-34', 'TA-35', 'TA-36', 'TA-37', 'TA-38', 'TA-39',
  'TA-40', 'TA-41', 'TA-42', 'TA-43', 'TA-44', 'TA-45', 'TA-46'];
const absents = attendus.filter(id => !res.some(r => r.nom.startsWith(id + ' ')));
const echecs = res.filter(r => !r.ok);
const bilan = { suite: 'v0.4.3 L1-L2', total: res.length, reussis: res.length - echecs.length, echecs: echecs.length, ignores: 0, identifiants_attendus: attendus.length, identifiants_absents: absents,
  empreintes: { module: sha(fs.readFileSync(FICHIER_MODULE)), harnais: sha(fs.readFileSync(path.join(__dirname, 'harnais_multitours.js'))), fixtures: sha(fs.readFileSync(path.join(__dirname, 'fixtures_synthetiques_ta.js'))), tests: sha(fs.readFileSync(__filename)) },
  resultats: res };
const texte = res.map(r => (r.ok ? 'OK    ' : 'ECHEC ') + '[' + r.groupe + '] ' + r.nom + (r.detail ? ' -> ' + r.detail : '')).join('\n')
  + '\n\n' + bilan.reussis + ' / ' + bilan.total + ' ; échecs ' + bilan.echecs + ' ; ignorés 0 ; identifiants TA exigés ' + (attendus.length - absents.length) + ' / ' + attendus.length + '\n';
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_HORS_LIGNE_L1_L2.txt'), texte);
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_HORS_LIGNE_L1_L2.json'), JSON.stringify(bilan, null, 1) + '\n');
console.log(texte);
console.log('Node ' + process.version);
process.exit(echecs.length || absents.length ? 1 : 0);
