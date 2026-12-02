// NILS — conducteur v0.4.3 : tests HORS LIGNE des lots L1 (module approfondir_v04) et L2 (harnais multitours).
// Critères (PLAN_V043_v1 §3) : TA-01 à TA-07, TA-09 à TA-11, TA-16 à TA-19, TA-23 : 0 échec, 0 ignoré. Fixtures SYNTHÉTIQUES. Aucun réseau, aucun modèle, aucune base.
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
t('TA-04 grand jeu (aucune compétence) : aucun appel, répondre ; compte non lisible (P-2), jamais deviné', () => {
  const d = P.decider(F.entree('aide moi sur la variante', {}), { demande: true, famille: 'technique', appel_ouverture: null });
  egal([d.ligne, d.decision, d.appel, d.ops, d.n_questions, d.compte_motif, d.question_source], [11, 'repondre_direct', null, [], null, 'p2_non_lisible', 'aucune']);
  const c = P.compterQuestions({ famille: 'technique', competence: false, session: { questions: [{ id: 'q-1' }, { id: 'q-2' }] } });
  return egal([c.n, c.lisible, c.motif, c.source], [null, false, 'p2_non_lisible', 'modele']);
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
t('TA-16 (harnais) : après « ne sait pas », la question n\'est pas reposée et la troisième est refusée', () => {
  const tours = [
    { message: 'aide moi', opts: demande, resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
    { message: 'aucune idée', resultat: F.questionRendue('Q-SYN-1', F.autres('lama', 'tapir')) },
  ];
  const a = H.jouer(P, tours);
  egal([a.journal[1].decision, a.journal[1].posee, a.journal[1].motif, a.journal[1].ouvertes], ['ne_sait_pas', false, 'deja_posee', 0]);
  const b = H.jouer(P, [tours[0], { message: 'aucune idée', resultat: F.questionRendue('Q-SYN-2', F.autres('koala', 'morse')) }, { message: 'option koala', resultat: F.questionRendue('Q-SYN-3', F.autres('bison', 'renard')) }]);
  return egal([b.journal[1].posee, b.journal[2].posee, b.journal[2].motif], [true, false, 'troisieme_refusee:ne_sait_pas']);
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
  return egal(P.decider(F.entree('variante girafe, dis moi juste quoi faire', sessionQ())).decision, 'sortie:directe', 'la ligne 3 précède la ligne 6');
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
  const cas = [['au fait, autre propos', []], ['autre question', []], ['mes chiffres synthétiques ?', [{ competence: 'data', capacite: 'data.repartition_scores', parametres: {} }]],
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
t('P-1 : au tour où RK-9 s\'applique, la question du modèle compte pour la première (source « modele »)', () => {
  const c = P.compterQuestions({ famille: 'technique', competence: true, session: {}, questions_posees: [], rk9: { appliquee: true, question_modele_posee: true } });
  egal([c.n, c.source], [1, 'modele']);
  egal(P.compterQuestions({ famille: 'technique', competence: true, session: {}, questions_posees: [], rk9: { appliquee: true, question_modele_posee: false } }).n, 0);
  const ev = evaluer({ question: F.questionRendue('Q-SYN-1'), message: 'aide moi', rk9: { appliquee: true, question_modele_posee: true } });
  return egal([ev.n_questions, ev.question_source], [2, 'modele']);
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
t('six tours synthétiques : question, réponse, suspension, réponse libre, résultat, demande directe ; au plus une question ouverte ; deux exécutions identiques', () => {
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
  egal(a.journal.map(x => x.decision), ['ouvrir', 'poursuivre', 'suspendre', 'lecture_modele', 'poursuivre', 'aucune']);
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
const attendus = ['TA-01', 'TA-02', 'TA-03', 'TA-04', 'TA-05', 'TA-06', 'TA-07', 'TA-09', 'TA-10', 'TA-11', 'TA-16', 'TA-17', 'TA-18', 'TA-19', 'TA-23'];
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
