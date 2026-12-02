// NILS v0.4.2-r-cand — tests HORS LIGNE de l'ETAPE 2 d'ENG-09 (RV-1 / lot P v1.3, lot C v1 à v1.4, lot B v1 §7). Aucun réseau, aucune base, aucun modèle.
// Bibliothèque appelée par run_tests_hors_ligne.js (qui fournit « t » et « groupe ») : ne lance rien et n'écrit rien seule. Fixtures synthétiques seulement.
// Les nœuds gelés sont EXÉCUTÉS tels qu'exportés. Référence de l'étape 1 : reference_etape1/ (copie à l'octet du candidat 0da0d185… et de ses codes).
// Ne lit aucun corpus de qualification ni aucun fichier de cas.
'use strict';
module.exports = function ({ t, groupe }) {
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), E2 = path.join(R, '..');
const GEL = path.join(E2, 'CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const lire = p => fs.readFileSync(path.join(R, p));
const gele = JSON.parse(fs.readFileSync(GEL));
const candBrut = lire('candidat/workflow_conducteur_v0_4_2r_cand.json'), cand = JSON.parse(candBrut);
const ref1Brut = lire('tests/reference_etape1/workflow_conducteur_v0_4_2r_cand_etape1.json'), ref1 = JSON.parse(ref1Brut);
const codes = JSON.parse(lire('candidat/codes_noeuds_v04.json')), codes1 = JSON.parse(lire('tests/reference_etape1/codes_noeuds_v04_etape1.json'));
const M = n => require(path.join(R, 'src', n));
const PV = M('provenance_v04.js'), H = M('harnais_r4.js'), BA = M('banc_aig.js');
const canon = H.canon;
const egal = (a, b) => canon(a) === canon(b);
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const cache = new Map();
// refs[nom] = objet (une exécution) ou tableau (une par exécution) ; même sémantique que l'exécuteur de tests_etape1.js.
function exec(code, entree, refs, strict) {
  const it = entree.map(j => ({ json: j }));
  const $input = { first: () => it[0], last: () => it[it.length - 1], all: () => it };
  const $ = n => { if (!(n in refs)) throw new Error('nœud non exécuté : ' + n); const runs = Array.isArray(refs[n]) ? refs[n] : [refs[n]]; const item = j => ({ json: j });
    return { first: (b, k) => { const i = k == null ? 0 : k; if (!runs[i]) throw new Error('exécution absente'); return item(runs[i]); }, last: () => item(runs[runs.length - 1]), all: (b, r) => { if (r == null) return runs.map(item); if (!runs[r]) throw new Error('exécution absente'); return [item(runs[r])]; } }; };
  const cle = (strict ? 'S' : 'N') + code; let f = cache.get(cle); if (!f) { f = new Function('$input', '$', (strict ? '"use strict";\n' : '') + code); cache.set(cle, f); }
  return { sortie: f($input, $), it };
}
const G = Object.fromEntries(gele.nodes.map(n => [n.name, n]));
const appel = (d, chaine) => ({ v: 1, chaine: chaine || ['banc'], v04: { v: 2, drapeaux: d } });
const sortieSv = () => ({ v: 1, session_id: 's', tour_id: 3, statut: 'ok', reponse_fanzone: { type: 'texte', texte: 'Une réponse.' }, delta: [{ op: 'fait', cle: 'a' }], journal: { motifs: ['m'], duree_ms: 9000 }, traces: { versions: { conducteur: 'x' } } });

// ===================== RV-1 : provenance@2 (ENG-09 v1.3) =====================
groupe('Étape 2 — RV-1 : provenance@2 et couverture EOS (v1.3)');
const eosR = o => ({ competence: 'eos', capacite: 'eos.consulter', ...(o.complement ? { complement: true } : {}), cc2: { statut: o.statut || 'ok', resultat: { passages: o.passages || [], action: o.action, libelle: o.libelle }, prescriptions: o.prescriptions || [] } });
const PRESC = [{ nom: 'EXERCICE SYNTHETIQUE', consigne: 'consigne synthétique' }];
const prov = e => PV.tracerProvenance(e);
const dec = fond => ({ fond, statut: 'etabli' });
const nProv = (outil, resI, resC, d) => exec(codes['v0.4 Validation et restitution'], [sortieSv()], { 'Appel du conducteur': appel(d || { redaction_v04: true, savoir_modele_v04: true }), 'Comprendre et sélectionner': { appels: [], lecture_code: {} }, 'Contrôle du conducteur': [{ bloc_outil: { input: outil } }], 'Appels (initial)': { resultats: resI }, ...(resC ? { 'Appels (complément)': { resultats: resC } } : {}), 'Préparer la rédaction': [{ question_eos_permise: false }] }, true).sortie[0].json;
t('TP-06 fond eos, résultat EOS ok avec une prescription, aucun passage ni question → ok, prescriptions_servies 1, aucun motif', () => {
  const a = prov({ declaree: dec('eos'), resultats: [eosR({ action: 'exercice', prescriptions: PRESC })], passages_utilises: [], question_diagnostic: false });
  exige(a.coherence === 'ok' && a.eos.prescriptions_servies === 1 && a.couverture_eos === 'couvert', JSON.stringify(a));
  const o = nProv({ reponse: 'x', provenance: dec('eos'), passages_utilises: [] }, [eosR({ action: 'exercice', prescriptions: PRESC })]);
  return exige(o.traces.v04.provenance.coherence === 'ok' && o.journal.motifs.join() === 'm', o.journal.motifs.join());
});
t('TP-07 même cas, fond mixte → ok', () => exige(prov({ declaree: dec('mixte'), resultats: [eosR({ action: 'exercice', prescriptions: PRESC })], passages_utilises: [] }).coherence === 'ok'));
t('TP-08 fond eos, action exercice sans cc2.prescriptions → eos_sans_passage, prescriptions_servies 0, motif', () => {
  const o = nProv({ reponse: 'x', provenance: dec('eos'), passages_utilises: [] }, [eosR({ action: 'exercice' })]); const p = o.traces.v04.provenance;
  return exige(p.coherence === 'eos_sans_passage' && p.eos.prescriptions_servies === 0 && p.couverture_eos === 'non_couvert' && o.journal.motifs.join() === 'm,v04:provenance:eos_sans_passage', JSON.stringify(p));
});
t('TP-09 prescriptions dans un résultat au statut vide ou en erreur → eos_sans_passage, prescriptions_servies 0', () => { for (const statut of ['vide', 'erreur', 'refus', 'indisponible']) { const a = prov({ declaree: dec('eos'), resultats: [eosR({ statut, action: 'exercice', prescriptions: PRESC })], passages_utilises: [] }); exige(a.coherence === 'eos_sans_passage' && a.eos.prescriptions_servies === 0 && a.couverture_eos === 'non_couvert', statut); } return exige(prov({ declaree: dec('eos'), resultats: [eosR({ statut: 'partiel', prescriptions: PRESC })] }).coherence === 'ok', 'partiel'); });
t('TP-11 fond savoir_modele, prescription servie, aucun passage → ok (règle eos_ignore inchangée)', () => { const a = prov({ declaree: { fond: 'savoir_modele', statut: 'general' }, resultats: [eosR({ action: 'exercice', prescriptions: PRESC })] }); return exige(a.coherence === 'ok' && a.eos.prescriptions_servies === 1); });
t('TP-12 prescription dans le résultat du complément seulement, fond eos → ok ; la source complément est comptée', () => { const p = nProv({ reponse: 'x', provenance: dec('eos'), passages_utilises: [] }, [], [eosR({ complement: true, action: 'exercice', prescriptions: PRESC })]).traces.v04.provenance; return exige(p.coherence === 'ok' && p.eos.prescriptions_servies === 1, JSON.stringify(p)); });
t('TP-13 forme de la trace : version nils.v04.provenance@2, clés et sous-clés fermées, aucun texte ni identifiant d\'exercice', () => { const a = prov({ declaree: dec('eos'), resultats: [eosR({ prescriptions: [{ id: 'SENTINELLE-ID-7', nom: 'SENTINELLE-NOM-7' }] })] }); return exige(a.version === 'nils.v04.provenance@2' && egal(Object.keys(a), ['version', 'declaree', 'couverture_eos', 'eos', 'coherence']) && egal(Object.keys(a.eos), ['resultats', 'passages_utilises', 'question_diagnostic', 'prescriptions_servies']) && !JSON.stringify(a).includes('SENTINELLE')); });
t('TP-14 couverture : passage, prescription seule, question à libellé seule → couvert ; ok sans contenu utile, rien_a_proposer, question sans libellé → non_couvert ; aucun appel EOS → non_sollicite', () => {
  const c = r => prov({ declaree: dec('sans_objet'), resultats: r }).couverture_eos;
  exige(c([eosR({ passages: [{ texte: 'p' }] })]) === 'couvert' && c([eosR({ prescriptions: PRESC })]) === 'couvert' && c([eosR({ action: 'question', libelle: 'Q ?' })]) === 'couvert', 'couvert');
  for (const o of [{}, { action: 'rien_a_proposer' }, { action: 'question' }, { action: 'explication' }, { action: 'renvoi_secteur' }, { action: 'silence' }, { action: 'exercice' }]) exige(c([eosR(o)]) === 'non_couvert', JSON.stringify(o));
  exige(c([eosR({ statut: 'erreur', passages: [{ texte: 'p' }] })]) === 'non_couvert', 'erreur');
  return exige(c([]) === 'non_sollicite' && c([{ competence: 'calendrier', cc2: { statut: 'ok' } }]) === 'non_sollicite', 'non sollicité');
});

// ===================== lot C : outillage (chaîne gelée réelle puis nœuds v0.4) =====================
const CO = M('comprehension_v04.js'), AI = M('aiguillage.js');
const chaines = BA.charger(gele).codes;
const gel = (nom, entree, refs, runIndex) => { const it = entree.map(j => ({ json: j })); const $input = { first: () => it[0], last: () => it[it.length - 1], all: () => it };
  const $ = n => { if (!(n in refs)) throw new Error('nœud non exécuté : ' + n); const runs = [].concat(refs[n]); return { first: (b, k) => { const i = k == null ? 0 : k; if (!runs[i]) throw new Error('exécution absente'); return { json: runs[i] }; }, last: () => ({ json: runs[runs.length - 1] }), all: () => runs.map(j => ({ json: j })) }; };
  return new Function('$input', '$', '$runIndex', G[nom].parameters.jsCode)($input, $, runIndex || 0); };
const hist = (...msgs) => msgs.map((m, i) => ({ message: m, reponse: 'réponse synthétique', tour_id: i + 1 }));
const filF = (secteur, tour) => ({ cle: 'fil_technique', valeur: { secteur, domaine: 'technique', tour_id: tour || 1, source: 'cadrage' } });
const qM = (t_, texte) => ({ id: 'q-' + t_, texte: texte || 'Question synthétique ?' });
const EXO = () => ({ competence: 'eos', capacite: 'eos.consulter', cc2: { statut: 'ok', resultat: { action: 'exercice', exercice: { id: 'EX-SYN-1', nom: 'SENTINELLE-EXO' }, cause: 'SENTINELLE-CAUSE' }, prescriptions: [{ nom: 'SENTINELLE-EXO', consigne: 'SENTINELLE-CONSIGNE' }] } });
const QST = reponses => ({ competence: 'eos', capacite: 'eos.consulter', cc2: { statut: 'ok', resultat: { action: 'question', question_id: 'Q-SYN', libelle: 'Question EOS synthétique ?', reponses: (reponses || ['à gauche', 'à droite', 'court', 'long']).map(r => ({ reponse: r })) } } });
const COMP = { comprehension_v04: true };
// o : { message, hist: [messages précédents], faits, questions, decisions, drapeaux, resultats (liste, ou rien), outil, sujet, statut }
function tour(o) {
  const h = hist(...(o.hist || [])), tid = h.length + 1;
  const a = { v: 1, session_id: 'banc-e2-fixture', tour_id: tid, chaine: ['banc', 'e2'], message: o.message, historique: h, date_ref: '2026-11-28', session: { faits: o.faits || [], questions: o.questions || [], decisions: o.decisions || [] }, v04: { v: 2, drapeaux: o.drapeaux || COMP } };
  const base = BA.executerChaine(chaines, a)['Comprendre et sélectionner'][0];
  const sel = exec(codes['Comprendre et sélectionner'], [base], { 'Appel du conducteur': a, 'Comprendre et sélectionner (base)': base }, true).sortie[0].json;
  const resultats = o.resultats || [];
  const prepBase = gel('Préparer la rédaction (base)', [{}], { 'Comprendre et sélectionner': sel, 'Appels (initial)': { resultats } })[0].json;
  const carnet = gel('Préparer la rédaction', [prepBase], { 'Comprendre et sélectionner': sel, 'Appels (initial)': { resultats }, 'Lecture mémoire (décision)': { memoire_actif: false } })[0].json;
  const refsP = { 'Appel du conducteur': a, 'Comprendre et sélectionner (base)': base, 'Comprendre et sélectionner': sel, 'Appels (initial)': { resultats }, 'Préparer la rédaction (base)': prepBase };
  const prep = exec(codes['Préparer la rédaction'], [carnet], refsP, true).sortie[0].json;
  const s = { ...sortieSv(), tour_id: tid, statut: o.statut || 'ok', reponse_fanzone: { type: 'conseil', reponse: 'Une réponse.', sujet_compris: o.sujet || null }, delta: o.delta || [] };
  const v = exec(codes['v0.4 Validation et restitution'], [s], { ...refsP, 'Contrôle du conducteur': [{ bloc_outil: { input: o.outil || { reponse: 'Une réponse.' } } }], 'Préparer la rédaction': [prep] }, true).sortie[0].json;
  const message = prep.requete_anthropic.messages[0].content;
  const ligne = (message.split('\n').find(l => l.startsWith('LECTURE v0.4 (code, indicative) : ')) || null);
  return { a, base, sel, prep, carnet, v, c: v.traces.v04.comprehension, aig: v.traces.v04.aiguillage, message, ligne, eos: sel.appels.filter(z => z.competence === 'eos'), s5: sel.appels.find(z => String(z.justification).startsWith(CO.PREF_S5)) || null };
}
const sym = r => (r.s5 ? r.s5.parametres.symptome : null);
// fil putting avec question du modèle au tour précédent
const PUT = (message, extra) => tour({ message, hist: ['mon putting me coûte des coups'], faits: [filF('putting')], questions: [qM(1)], ...(extra || {}) });

// ===================== lot C : maillons 1 et 2 =====================
groupe('Étape 2 — Lot C : compréhension et fil (TC-01 à TC-10, TC-43 à TC-46)');
const lecture = m => { const t_ = tour({ message: m }); const ana = CO.comprendre(t_.base).ana; return { secteur: ana.secteur_message, demande: ana.demande, symptome: ana.symptome, fil: ana.fil, famille: ana.famille, tol: ana.tolerance_appliquee, texte: ana.message_tolerant }; };
const memeLecture = (faute, juste) => { const a = lecture(faute), b = lecture(juste); exige(a.tol > 0 && b.tol === 0, 'tolérance ' + a.tol + '/' + b.tol); exige(a.texte === b.texte && a.demande === true && egal({ ...a, tol: 0 }, { ...b, tol: 0 }), JSON.stringify([a, b])); return a.texte.trim(); };
t('TC-01 « corrriger » : même lecture que l\'orthographe correcte', () => memeLecture('j\'aimerais corrriger mes putts', 'j\'aimerais corriger mes putts'));
t('TC-02 « arete » : même lecture que « arrete »', () => memeLecture('arete de me laisser rater au putting', 'arrete de me laisser rater au putting'));
t('TC-03 « j\'aimera » : même lecture que « j\'aimerai »', () => memeLecture('j\'aimera mieux jouer au putting', 'j\'aimerai mieux jouer au putting'));
t('TC-04 faux positifs : des mots proches hors de la liste fermée ne sont pas corrigés et ne déclenchent rien', () => {
  for (const m of ['montre moi mon compte', 'le dossier est complet, voici la preuve', 'mes amis parlent de la rivière', 'à l\'arrêt je compte les coups', 'je travaille mardi, c\'est divers']) { const t_ = tour({ message: m }); const ana = CO.comprendre(t_.base).ana; exige(ana.tolerance_appliquee === 0 && ana.s6.applique === false && egal(t_.sel.appels, t_.base.appels), m + ' ' + ana.message_tolerant); }
  return 'ok'; });
t('TC-05 « je n\'arrive pas à », « arrêter de » : demande d\'aide reconnue, S-5 appelle eos.consulter', () => { for (const m of ['je n\'arrive pas à rentrer mes putts', 'arrêter de rater mes putts']) { const t_ = tour({ message: m }); exige(t_.base.appels.length === 0 && t_.s5 && sym(t_) === 'PUT-00' && t_.c.s5.motif === 'applique', m + ' ' + t_.c.s5.motif); } return 'ok'; });
t('TC-06 réponse courte reliée à q-<tour-1> ; une question plus ancienne n\'est pas « du tour précédent » ; identifiant q-<tour-1>-<rang> admis', () => {
  const h = ['bonjour', 'mon putting', 'je ne sais pas'];
  exige(tour({ message: 'des deux côtés', hist: h, questions: [qM(3)] }).c.lecture.reponse_a === 'question_modele', 'q-3');
  exige(tour({ message: 'des deux côtés', hist: h, questions: [{ id: 'q-3-2', texte: 'Quoi ?' }] }).c.lecture.reponse_a === 'question_modele', 'q-3-2');
  exige(tour({ message: 'des deux côtés', hist: h, questions: [qM(1)] }).c.lecture.reponse_a === null, 'q-1');
  exige(tour({ message: 'des deux côtés', hist: h, questions: [{ ...qM(3), reponse: 'oui' }] }).c.lecture.reponse_a === null, 'répondue');
  return exige(tour({ message: 'alors voici une phrase vraiment très longue qui dépasse largement le seuil de douze mots du message court', hist: h, questions: [qM(3)] }).c.lecture.reponse_a === null, 'long'); });
t('TC-07 fil issu du fait de session fil_technique (tous les secteurs, TX-3) ; un fait mal formé ou fermé est ignoré', () => { for (const s of CO.FIL_SECTEURS) exige(egal(tour({ message: 'à droite', faits: [filF(s)] }).c.lecture.fil, { secteur: s, source: 'fil_technique' }), s); for (const f of [filF('aucun'), { cle: 'fil_technique', valeur: 'putting' }, { cle: 'fil_technique', valeur: { secteur: 'putting' } }]) exige(tour({ message: 'à droite', faits: [f] }).c.lecture.fil === null, JSON.stringify(f)); return CO.FIL_SECTEURS.length; });
t('TC-08 fil issu de la question ouverte du tour précédent (sans fait de session)', () => exige(egal(tour({ message: 'à droite', hist: ['mon driver me gêne'], questions: [qM(1)] }).c.lecture.fil, { secteur: 'depart_driver', source: 'question_ouverte' })));
t('TC-09 rupture : changement de sujet explicite, clôture, émotion sans demande, autre secteur nommé', () => {
  const f = { faits: [filF('putting')] };
  exige(tour({ message: 'autre chose, on en est où ?', ...f }).c.lecture.fil === null, 'marqueur'); exige(tour({ message: 'merci c\'est clair', ...f }).c.lecture.fil === null, 'clôture'); exige(tour({ message: 'je suis dégoûté', ...f }).c.lecture.fil === null, 'émotion');
  return exige(egal(tour({ message: 'au driver ça va mal', ...f }).c.lecture.fil, { secteur: 'depart_driver', source: 'message' }), 'autre secteur'); });
t('TC-10 aiguillage@2 : demande technique au driver → conseil / technique ; drapeau éteint : aiguillage@1, conversation / libre (cause de DEF-07)', () => {
  const m = 'j\'aimerais arrêter de pousser mon driver', on = tour({ message: m }), off = tour({ message: m, drapeaux: { redaction_v04: true } });
  exige(on.aig.version === 'nils.v04.aiguillage@2' && on.aig.intention === 'conseil' && on.aig.domaine === 'technique', JSON.stringify([on.aig.intention, on.aig.domaine]));
  exige(off.v.traces.v04.aiguillage.version === 'nils.v04.aiguillage@1' && off.aig.domaine === 'libre' && off.aig.intention === 'conversation', 'éteint');
  return exige(egal(Object.keys(on.aig), Object.keys(off.aig)), 'format §9 inchangé'); });
t('TC-43 fil depart_driver ; « et elles tournent encore à droite » : fil conservé, lu comme une suite, message précédent du fil lisible', () => { const o = { message: 'et elles tournent encore à droite', hist: ['mon driver part à droite'], faits: [filF('depart_driver')], questions: [qM(1)] }; const r = tour(o), ana = CO.comprendre(r.base).ana; return exige(egal(r.c.lecture.fil, { secteur: 'depart_driver', source: 'fil_technique' }) && r.c.lecture.reponse_a === 'question_modele' && ana.precedents.length === 1 && ana.rupture === false, JSON.stringify(r.c.lecture)); });
t('TC-44 fil putting ; « et mon bunker ? » : fil putting rompu, nouveau fil bunker (source message), aucun message d\'avant la rupture lu', () => { const r = tour({ message: 'et mon bunker ?', hist: ['mes putts en descente'], faits: [filF('putting')], questions: [qM(1)] }), ana = CO.comprendre(r.base).ana; return exige(egal(r.c.lecture.fil, { secteur: 'bunker', source: 'message' }) && ana.precedents.length === 0 && r.c.indice_pente === null && r.c.lecture.reponse_a === null, JSON.stringify(r.c.lecture)); });
t('TC-45 « sinon … », « au fait … », « … autre question … » : fil rompu', () => { for (const m of ['sinon tu penses quoi', 'au fait dis moi', 'j\'ai une autre question pour toi']) { const r = tour({ message: m, hist: ['mes putts'], faits: [filF('putting')], questions: [qM(1)] }); exige(r.c.lecture.fil === null && r.c.lecture.reponse_a === null && !r.s5, m); } return 'ok'; });
t('TC-46 fil putting ; « et » en tête avec une compétence calendrier, sans secteur : fil conservé, reponse_a null, S-5 non appliquée', () => { const r = tour({ message: 'et c\'est quand la prochaine compétition ?', hist: ['mes putts'], faits: [filF('putting')], questions: [qM(1)] }); return exige(r.base.appels.some(z => z.competence === 'calendrier') && egal(r.c.lecture.fil, { secteur: 'putting', source: 'fil_technique' }) && r.c.lecture.reponse_a === null && !r.s5 && r.c.s5.motif === 'et_autre_competence', JSON.stringify([r.c.lecture, r.c.s5])); });

// ===================== lot C : S-5 et RK =====================
groupe('Étape 2 — Lot C : S-5 et règles K3-5 (TC-11 à TC-23)');
t('TC-11 S-5 sur un fil putting → eos.consulter, symptôme générique ; paramètres fermés ; thème, sujet, registre, lecture_code et refuses inchangés (R-SEL-1)', () => { const r = PUT('je veux corriger ça'); exige(r.base.appels.every(z => z.competence !== 'eos') && r.s5 && sym(r) === 'PUT-00' && egal(r.s5.parametres, { intention: 'sentrainer', symptome: 'PUT-00', index: null }) && r.s5.justification === 'v04 : fil technique putting', JSON.stringify([r.base.appels, r.c.s5])); return exige(egal({ ...r.sel, appels: 0 }, { ...r.base, appels: 0 }) && egal(r.sel.appels.slice(0, -1), r.base.appels), 'rien d\'autre'); });
const D12 = [['TC-12a', 'ils partent à 4 m', 'PUT-08', 'distance', '3_5m', false], ['TC-12b', 'mes putts courts de 4 m', 'PUT-03', 'mot', '3_5m', true], ['TC-12c', 'les putts courts, de 2 à 3 m', 'PUT-03', 'mot', 'chevauche', false], ['TC-12d', 'entre 1 et 3 mètres', 'PUT-00', 'generique', 'chevauche', false], ['TC-12e', 'à 8 m', 'PUT-00', 'generique', 'plus_5m', false]];
for (const [id, m, code, source, bande, conflit] of D12) t(id + ' « ' + m + ' » dans un fil putting → ' + code + ' (' + source + ', ' + bande + ')', () => { const r = PUT(m); return exige(sym(r) === code && egal(r.c.indice_distance, { present: true, bande, source_symptome: source, conflit }), JSON.stringify([sym(r), r.c.indice_distance, r.c.s5])); });
t('TC-12f « à 4 m » sans demande ni fil : aucun appel (RK-2)', () => { const r = tour({ message: 'à 4 m' }); return exige(!r.s5 && r.eos.length === 0 && r.c.s5.motif === 'sans_secteur'); });
t('TC-13 S-5 bloqué par un refus (actif, de secteur, ou du tour)', () => {
  exige(PUT('je veux corriger ça', { decisions: [{ id: 'refus-exercice', nature: 'refus', bloque: ['eos.exercices', 'eos.consulter'] }] }).c.s5.motif === 'refus', 'exercice');
  exige(PUT('je veux corriger ça', { decisions: [{ id: 'refus-conseil', nature: 'refus', bloque: ['eos'] }] }).c.s5.motif === 'refus', 'conseil');
  exige(PUT('je veux corriger ça', { decisions: [{ id: 'refus-exercice-putting', nature: 'refus', bloque: [] }] }).c.s5.motif === 'refus_secteur', 'secteur actif');
  const r = PUT('je veux corriger ça mais pas d\'exercice de putting'); return exige(!r.s5 && r.c.s5.motif === 'refus_secteur', r.c.s5.motif); });
t('TC-14 S-5 bloqué par une question eos_diagnostic ouverte du secteur (R-8 prime) ; reponse_a question_eos (TX-2)', () => { const r = PUT('je veux corriger ça', { questions: [qM(1), { id: 'Q-EOS', cle: 'eos_diagnostic', secteur: 'putting', symptome: 'PUT-00', texte: 'q', reponses: [{ reponse: 'zzzz' }] }] }); return exige(!r.s5 && r.c.s5.motif === 'question_eos_ouverte' && r.c.lecture.reponse_a === 'question_eos', JSON.stringify(r.c.s5)); });
t('TC-15 S-5 bloqué par un exercice déjà servi pour le même secteur et le même symptôme ; un autre symptôme ne bloque pas', () => { const f = s => ({ faits: [filF('putting'), { cle: 'eos_exercice_putting', valeur: { id: 'x', parametres: { symptome: s } } }] }); exige(PUT('je veux corriger ça', f('PUT-00')).c.s5.motif === 'exercice_servi', 'même'); return exige(PUT('je veux corriger ça', f('PUT-15')).c.s5.motif === 'applique', 'autre'); });
t('TC-16 plafond de 3 appels : S-5 n\'ajoute rien', () => { const r = PUT('je veux corriger ça'); const x = { ...r.base, appels: ['a', 'b', 'c'].map(k => ({ competence: 'calendrier', capacite: 'calendrier.' + k, parametres: {} })) }; const o = CO.comprendre(x); return exige(o.json === x && o.ana.s5.motif === 'plafond'); });
t('TC-17 contre-épreuve : sans fil ni demande, aucun appel, entrée rendue (même objet)', () => { const r = tour({ message: 'je pars en vacances demain' }); return exige(r.sel === r.base && !r.s5 && r.ligne === null, String(r.ligne)); });
t('TC-18 grand jeu : aucun appel ; couverture_eos non_couvert (comprehension et provenance)', () => { const r = tour({ message: 'j\'aimerais arrêter de slicer au driver', drapeaux: { ...COMP, redaction_v04: true, savoir_modele_v04: true }, outil: { reponse: 'x', provenance: { fond: 'savoir_modele', statut: 'general' } } }); return exige(r.eos.length === 0 && r.c.s5.motif === 'secteur_hors_eos' && r.c.couverture_eos === 'non_couvert' && r.v.traces.v04.provenance.couverture_eos === 'non_couvert', JSON.stringify([r.c.s5, r.v.traces.v04.provenance])); });
t('TC-19 ligne de lecture : insérée avant la phrase finale quand un fil ou une réponse courte est établi, absente sinon ; sans texte de session', () => {
  const r = PUT('je veux corriger ça'); exige(r.ligne === 'LECTURE v0.4 (code, indicative) : fil technique « putting » (fil_technique) ; message court, lu comme la réponse à ta question précédente.', String(r.ligne));
  exige(r.message === r.carnet.requete_anthropic.messages[0].content.replace('Réponds uniquement avec l\'outil « repondre ».', r.ligne + '\n\nRéponds uniquement avec l\'outil « repondre ».'), 'seule la ligne s\'ajoute');
  const z = tour({ message: 'bonjour à toi' }); return exige(z.ligne === null && z.message === z.carnet.requete_anthropic.messages[0].content, 'absente'); });
t('TC-20 fait fil_technique : écrit si certitude sure et domaine technique ; fermé (secteur aucun) quand le sujet change ; rien sinon ; au plus une opération ; fiche portée si identité autorisée ; ecritures_durables 0', () => {
  const sc = (secteur, domaine, certitude) => ({ secteur, domaine, certitude }), ops = r => r.v.delta.filter(z => z.cle === 'fil_technique');
  const a = tour({ message: 'mon driver', sujet: sc('depart_driver', 'technique', 'sure') }); exige(egal(ops(a), [{ op: 'fait', cle: 'fil_technique', valeur: { secteur: 'depart_driver', domaine: 'technique', tour_id: 1, source: 'cadrage' } }]) && a.c.fil_ecrit === true && a.v.traces.v04.ecritures_durables === 0, JSON.stringify(a.v.delta));
  for (const s of [sc('depart_driver', 'technique', 'probable'), sc('depart_driver', 'strategie', 'sure'), sc('aucun', 'technique', 'sure'), sc('partie', 'technique', 'sure'), null]) exige(ops(tour({ message: 'mon driver', sujet: s })).length === 0, JSON.stringify(s));
  const f = tour({ message: 'sinon, une autre question', faits: [filF('putting')], sujet: sc('aucun', 'autre', 'sure') }); exige(ops(f).length === 1 && ops(f)[0].valeur.secteur === 'aucun', 'fermeture');
  exige(ops(tour({ message: 'mes stats ?', faits: [filF('putting')], sujet: sc('aucun', 'chiffres', 'sure') })).length === 0, 'TX-4 : autre compétence, pas de fermeture');
  const m = tour({ message: 'mon driver', sujet: sc('depart_driver', 'technique', 'sure'), delta: [{ op: 'fait', cle: 'fil_technique', valeur: 'écrit par le modèle' }] }); exige(ops(m).length === 1 && ops(m)[0].valeur.source === 'cadrage', 'au plus une');
  exige(ops(tour({ message: 'mon driver', sujet: sc('depart_driver', 'technique', 'sure'), statut: 'echec' })).length === 0, 'échec');
  const id = CO.operationFil(CO.comprendre(a.base).ana, sc('fers', 'technique', 'sure'), {}, 4); return exige(id.valeur.tour_id === 4); });
const QRESP = { hist: ['mon putting me coûte des coups'], faits: [filF('putting')], questions: [qM(1)] };
t('TC-21 RK-7 (a) : question EOS à quatre réponses, message « ils partent à droite » → la ligne cite la réponse attendue « à droite », aucun texte du joueur', () => { const r = PUT('ils partent à droite', { resultats: [QST()] }); return exige(r.ligne.includes('; la question EOS a déjà une réponse dans ce qu\'il a dit : « à droite », ne la repose pas') && !r.ligne.includes('ils partent') && egal(r.c.deja_repondue, { appliquee: true, mode: 'apparie', source: 'message' }), String(r.ligne)); });
t('TC-22 RK-7 : deux réponses s\'apparient → pas de réponse citée (apparier exige une réponse unique) ; sans message précédent et message court : rien', () => { const r = tour({ message: 'comment faire au putting, à droite et court', resultats: [QST()] }); const ana = CO.comprendre(r.base).ana; const d = CO.dejaRepondue(ana, [QST()]); return exige(d.appliquee === false && d.reponse === null, JSON.stringify(d)); });
t('TC-23 RK-1 étendu à la pente : aucun paramètre EOS, aucun fait, aucune cause ne contient la distance ni la pente (tous les cas TC-12 et TC-31)', () => { for (const m of [...D12.map(z => z[1]), 'surtout en descente à 4 m']) { const r = PUT(m, { resultats: [QST()], sujet: { secteur: 'putting', domaine: 'technique', certitude: 'sure' } }); exige(egal(Object.keys(r.s5.parametres), ['intention', 'symptome', 'index']) && r.s5.parametres.index === null && egal(r.sel.ops_code, r.base.ops_code), m); const f = r.v.delta.filter(z => z.op === 'fait'); exige(f.length === 1 && egal(Object.keys(f[0].valeur), ['secteur', 'domaine', 'tour_id', 'source']) && !/descente|montee|distance/.test(JSON.stringify(f)), m + ' fait'); exige(!JSON.stringify(r.c).match(/\b4\b.*metre|à 4 m/), 'trace'); } return 'ok'; });

// ===================== transversalité =====================
groupe('Étape 2 — Lot C : transversalité et S-6 (TC-24 à TC-28)');
t('TC-24 TX-1 : lecture tracée pour tout message, avec ou sans compétence', () => { const a = tour({ message: 'merci, c\'est clair' }), b = tour({ message: 'c\'est quand ma prochaine compétision ?' }); return exige(a.c.lecture && b.c.lecture && b.c.lecture.tolerance_appliquee === 1 && a.c.version === 'nils.v04.comprehension@3'); });
t('TC-25 TX-2 : question du modèle sur une autre compétence, réponse « oui » → message court, reponse_a question_modele', () => { const r = tour({ message: 'oui', hist: ['les compétitions'], questions: [qM(1, 'Tu veux celles de ton département ?')] }); return exige(r.c.lecture.message_court === true && r.c.lecture.reponse_a === 'question_modele'); });
t('TC-26 fil fers, « à droite » : fil conservé, aiguillage technique, aucun appel EOS, non_couvert', () => { const r = tour({ message: 'à droite', faits: [filF('fers')], questions: [qM(1)], hist: ['mes fers'] }); return exige(r.c.lecture.fil.secteur === 'fers' && r.aig.domaine === 'technique' && r.aig.intention === 'conseil' && r.eos.length === 0 && r.c.couverture_eos === 'non_couvert'); });
t('TC-27 TX-4 : fil putting ; tour data ; « et comment je corrige ça ? » → fil putting conservé, S-5 possible', () => { const r = tour({ message: 'et comment je corrige ça ?', hist: ['mon putting', 'mes stats de putting ?'], faits: [filF('putting')] }); return exige(egal(r.c.lecture.fil, { secteur: 'putting', source: 'fil_technique' }) && r.s5 && sym(r) === 'PUT-00', JSON.stringify([r.c.lecture, r.c.s5, r.base.appels])); });
t('TC-28 TX-5 : fil depart_driver avec faute (« arete les push ») → conseil / technique', () => { const r = tour({ message: 'arete les push', faits: [filF('depart_driver')] }); return exige(r.aig.domaine === 'technique' && r.aig.intention === 'conseil' && r.c.lecture.tolerance_appliquee >= 1); });
t('S-6 : faute sur une demande de calendrier → même capacité que l\'orthographe correcte ; sur des données : sous identité autorisée seulement ; refus et plafond respectés ; refuses inchangé', () => {
  const f = tour({ message: 'c\'est quand ma prochaine compétision ?' }), j = tour({ message: 'c\'est quand ma prochaine compétition ?' });
  exige(egal(f.sel.appels.map(z => z.capacite), j.sel.appels.map(z => z.capacite)) && egal(f.c.s6, { applique: true, competences: ['calendrier'] }) && egal(j.c.s6, { applique: false, competences: [] }), JSON.stringify([f.sel.appels, j.sel.appels]));
  const d = tour({ message: 'donne moi mes statistques' }); exige(d.c.s6.applique === false && egal(d.sel.refuses, d.base.refuses), 'sans identité');
  const auth = { ...d.base, identite: { ...d.base.identite, data_autorisee: true } }; const o = CO.comprendre(auth); const ref = tour({ message: 'donne moi mes statistiques' });
  exige(o.ana.s6.competences.join() === 'data' && o.json.appels.map(z => z.capacite).join() === 'data.ou_je_perds', JSON.stringify(o.json.appels) + ' / ' + JSON.stringify(ref.base.appels));
  const bloque = CO.comprendre({ ...auth, session: { decisions: [{ id: 'refus-analyse', nature: 'refus', bloque: ['data'] }] } }); return exige(bloque.ana.s6.applique === false, 'refus'); });
t('S-5 et la base : une demande en mots de CS (« comment corriger mes putts ») obtient eos.rechercher de la base ; S-5 ne s\'applique alors pas (condition 2) : constat transmis à ATHÉNA', () => { const r = tour({ message: 'comment corriger mes putts' }); return exige(r.base.appels.map(z => z.capacite).join() === 'eos.rechercher' && !r.s5 && r.c.s5.motif === 'eos_deja_appele'); });

// ===================== v1.2 : pente, RK-7 (b), RK-9 =====================
groupe('Étape 2 — Lot C : pente, informations déjà fournies, RK-9 (TC-31 à TC-42, TP-10)');
t('TC-31 RK-6 : fil putting, « surtout en descente », question EOS : indice descente, complément pente, rappel RK-7 (b) ; aucun paramètre ni fait', () => { const r = PUT('surtout en descente', { resultats: [QST(['toujours du même côté', 'des deux côtés'])] }); return exige(r.c.indice_pente === 'descente' && r.ligne.includes('; avant de poser la question EOS, vérifie si ses messages de ce fil y répondent déjà ; si oui, ne la pose pas ; il a déjà précisé la pente : descente, à exploiter si c\'est utile') && !JSON.stringify(r.s5.parametres).includes('descente') && r.v.delta.length === 0, String(r.ligne)); });
t('TC-32 RK-6 : « mes putts en montée » sans mot de symptôme → PUT-00 (jamais PUT-04), indice montee', () => { const r = PUT('mes putts en montée'); return exige(sym(r) === 'PUT-00' && r.c.indice_pente === 'montee', JSON.stringify([sym(r), r.c.s5])); });
t('TC-33 RK-6 : pente dite deux messages plus tôt dans le même fil : présente ; après une rupture : null', () => { const o = { message: 'je veux corriger ça', faits: [filF('putting')], questions: [qM(2)] }; exige(tour({ ...o, hist: ['mes putts en descente', 'oui'] }).c.indice_pente === 'descente', 'avant'); return exige(tour({ ...o, hist: ['mes putts en descente', 'sinon, parlons de mon putting'] }).c.indice_pente === null, 'après'); });
t('TC-34 RK-6 : fil fers, « en montée » : aucun complément pente, aucun appel EOS', () => { const r = tour({ message: 'en montée', faits: [filF('fers')], questions: [qM(1)], hist: ['mes fers'] }); return exige(r.c.indice_pente === null && !r.ligne.includes('pente') && r.eos.length === 0); });
const RK9L = '; diagnostic non départagé : ne prescris pas d\'exercice à ce tour ; utilise d\'abord ce qu\'il a déjà dit, puis pose au plus une question qui départage';
const FIL0 = { message: 'j\'aimerais mieux jouer au putting' };
const sortieGelee = r => { const refs = { 'Comprendre et sélectionner': r.sel, 'Choisir la voie': { voie: 'redaction' }, 'Appels (initial)': { resultats: [EXO()] }, 'Contrôle du conducteur': { bloc_outil: { input: {} }, decision: 'repondu', reponse: 'Où part ta balle ?', type_reponse: 'conseil' }, 'Appel du conducteur': r.a }; return gel('Sortie', [{}], refs)[0].json; };
t('TC-35 / TC-12a RK-9, symptôme générique, EOS rend un exercice : exercice, cause et prescription absents du message et des champs de contrôle ; complément RK-9 ; rk9 appliquée, voie signale (V9-b)', () => {
  const r = tour({ ...FIL0, resultats: [EXO()] }); exige(r.base.appels.length === 0 && sym(r) === 'PUT-00', JSON.stringify(r.sel.appels));
  exige(r.carnet.requete_anthropic.messages[0].content.includes('SENTINELLE-EXO') && r.carnet.dossier_txt.includes('SENTINELLE-EXO') && r.carnet.passages_txt.includes('SENTINELLE-CONSIGNE'), 'témoin : la base transmet l\'exercice');
  exige(!/SENTINELLE/.test(r.message) && !/SENTINELLE/.test(r.prep.dossier_txt) && !/SENTINELLE/.test(r.prep.passages_txt) && r.message.includes('[eos.consulter] statut : ok') && r.ligne.endsWith(RK9L + '.'), r.message);
  exige(egal(r.c.rk9, { appliquee: true, voie: 'signale', motif: 'generique' }), JSON.stringify(r.c.rk9));
  // distance sans question du modèle au tour précédent (condition 5)
  const d = tour({ message: 'ils partent à 4 m', hist: ['mon putting'], faits: [filF('putting')], resultats: [EXO()] });
  return exige(egal(d.c.rk9, { appliquee: true, voie: 'signale', motif: 'distance' }) && !/SENTINELLE/.test(d.message), 'distance'); });
t('LC-3 (D-3) : le nœud GELÉ « Sortie », exécuté tel qu\'exporté, enregistre quand même eos_exercice_putting quand RK-9 a retenu l\'exercice ; au tour suivant S-5 est bloquée pour le même symptôme', () => {
  const r = tour({ ...FIL0, resultats: [EXO()] }); const f = sortieGelee(r).delta.find(z => z.cle === 'eos_exercice_putting'); exige(f && f.valeur.parametres.symptome === 'PUT-00', 'fait écrit');
  return exige(PUT('je veux corriger ça', { faits: [filF('putting'), { cle: f.cle, valeur: f.valeur }] }).c.s5.motif === 'exercice_servi', 'blocage'); });
t('TC-36 RK-9 : même entrée, EOS rend une question → non appliquée', () => { const r = tour({ ...FIL0, resultats: [QST()] }); return exige(r.c.rk9.appliquee === false && r.message.includes('QUESTION QU\'EOS DEMANDE') && !r.ligne.includes('diagnostic non départagé')); });
t('TC-37 RK-9 : tour suivant, réponse courte à la question du modèle, toujours générique, même exercice → non appliquée, exercice transmis (session sans fait d\'exercice : voir LC-3)', () => { const r = PUT('des deux côtés', { resultats: [EXO()] }); return exige(r.s5 && sym(r) === 'PUT-00' && r.c.rk9.appliquee === false && r.message.includes('SENTINELLE-EXO'), JSON.stringify([r.c.s5, r.c.rk9])); });
t('TC-38 RK-9 : « donne-moi un exercice pour mon putting » (base CS, sans S-5) → non appliquée ; appels et exercice identiques à v0.4.2', () => { const m = 'donne-moi un exercice pour mon putting', r = tour({ message: m, resultats: [EXO()] }), z = tour({ message: m, resultats: [EXO()], drapeaux: {} }); return exige(egal(r.sel.appels, r.base.appels) && !r.s5 && r.c.rk9.appliquee === false && r.message.replace(r.ligne + '\n\n', '') === z.message, String(r.ligne)); });
t('TC-39 RK-9 : entrée par un mot (« putts courts », PUT-03), EOS rend un exercice → non appliquée (RK-3)', () => { const r = PUT('mes putts courts', { resultats: [EXO()] }); return exige(sym(r) === 'PUT-03' && r.c.rk9.appliquee === false && r.message.includes('SENTINELLE-EXO'), JSON.stringify([sym(r), r.c.s5])); });
t('TC-40 RK-4 a′ : « mes longs putts » au tour précédent, puis « comment je corrige ? » → PUT-15, source mot_fil ; le mot du message du tour prime', () => { const o = { hist: ['mes longs putts'], faits: [filF('putting')], questions: [qM(1)] }; const r = tour({ message: 'comment je corrige ?', ...o }); exige(sym(r) === 'PUT-15' && r.c.indice_distance.source_symptome === 'mot_fil', JSON.stringify([sym(r), r.c])); return exige(sym(tour({ message: 'surtout les putts courts', ...o })) === 'PUT-03', 'message prime'); });
t('TC-41 RK-7 (b) : question sur le côté, message précédent « ils partent toujours à droite » : aucune réponse appariée, rappel présent, aucun texte du joueur dans la ligne', () => { const r = tour({ message: 'je veux corriger ça', hist: ['au putting ils partent toujours à droite'], faits: [filF('putting')], questions: [qM(1)], resultats: [QST(['toujours du même côté', 'des deux côtés'])] }); return exige(egal(r.c.deja_repondue, { appliquee: true, mode: 'rappel', source: null }) && !r.ligne.includes('partent') && !r.ligne.includes('droite'), String(r.ligne)); });
t('TC-42 RK-7 (b) : premier message du fil, court, avec question EOS → aucun complément', () => { const r = tour({ message: 'j\'aimerais mieux putter', resultats: [QST(['toujours du même côté', 'des deux côtés'])] }); return exige(r.s5 && r.c.deja_repondue.appliquee === false && !r.ligne.includes('question EOS'), JSON.stringify([r.c.s5, r.ligne])); });
t('TP-10 RK-9 appliquée au résultat porteur de la prescription (V9-b), fond eos → eos_sans_passage, prescriptions_servies 0, couverture couvert ; comprehension éteinte : condition vraie', () => { const outil = { reponse: 'x', provenance: { fond: 'eos', statut: 'etabli' }, passages_utilises: [] }; const r = tour({ ...FIL0, resultats: [EXO()], drapeaux: { ...COMP, redaction_v04: true, savoir_modele_v04: true }, outil }); const p = r.v.traces.v04.provenance; exige(p.coherence === 'eos_sans_passage' && p.eos.prescriptions_servies === 0 && p.couverture_eos === 'couvert' && r.c.couverture_eos === 'couvert', JSON.stringify(p)); const z = tour({ message: 'donne-moi un exercice pour mon putting', resultats: [EXO()], drapeaux: { redaction_v04: true, savoir_modele_v04: true }, outil }).v.traces.v04.provenance; return exige(z.coherence === 'ok' && z.eos.prescriptions_servies === 1, JSON.stringify(z)); });
t('RK-9 : un bloc EOS introuvable lève une exception (aucune prescription par défaut)', () => { const r = tour({ ...FIL0, resultats: [EXO()] }); const abime = { ...r.carnet, requete_anthropic: { ...r.carnet.requete_anthropic, messages: [{ role: 'user', content: 'sans bloc' }] } }; try { CO.appliquerLecture(abime, CO.comprendre(r.base).ana, [EXO()], []); } catch (e) { return exige(/RK-9/.test(e.message)); } throw new Error('aucune exception'); });
t('RK-9 au second passage (complément accepté) : l\'exercice reste retiré, le résultat du complément reste transmis', () => {
  const r = tour({ ...FIL0, resultats: [EXO()] });
  const compl = [{ competence: 'eos', capacite: 'eos.rechercher', complement: true, cc2: { statut: 'ok', resultat: { passages: [{ texte: 'PASSAGE-DU-COMPLEMENT' }] } } }];
  const refs = { 'Comprendre et sélectionner': r.sel, 'Appels (initial)': { resultats: [EXO()] }, 'Appels (complément)': { resultats: compl } };
  const prepBase = gel('Préparer la rédaction (base)', [{}], refs, 1)[0].json;
  const carnet = gel('Préparer la rédaction', [prepBase], { ...refs, 'Lecture mémoire (décision)': { memoire_actif: false } })[0].json;
  const o = exec(codes['Préparer la rédaction'], [carnet], { ...refs, 'Appel du conducteur': r.a, 'Comprendre et sélectionner (base)': r.base, 'Préparer la rédaction (base)': prepBase }, true).sortie[0].json, m = o.requete_anthropic.messages[0].content;
  return exige(o.tour_redaction === 2 && !/SENTINELLE/.test(m + o.dossier_txt + o.passages_txt) && m.includes('PASSAGE-DU-COMPLEMENT') && o.passages_txt.includes('PASSAGE-DU-COMPLEMENT') && m.includes('diagnostic non départagé'), m); });

// ===================== recopies, isolation, V-0 relatif à l'étape 1 =====================
groupe('Étape 2 — Lot C : recopies, isolation, forme de la trace');
t('recopies de CS vérifiées à l\'identique : l. 77-85 (table des symptômes), 90, 93, 94, 96 (déclencheurs), 110-114 (apparier), 27, 29, 67, 88, 89 (expressions)', () => { const cs = G['Comprendre et sélectionner'].parameters.jsCode.split('\n'), src = lire('src/comprehension_v04.js').toString('utf8');
  for (const i of [78, 79, 80, 81, 82, 83, 84]) exige(src.includes(cs[i - 1]), 'l. ' + i);
  for (const i of [110, 111, 112, 113, 114]) exige(src.includes(cs[i - 1]), 'l. ' + i);
  const re = i => cs[i - 1].match(/(?:t\(|const mSecteurRefus = n\.match\()(\/.*\/)\)/)[1];
  for (const i of [29, 67, 88, 89, 90, 93, 94, 96]) exige(src.includes(re(i)), 'expression l. ' + i);
  exige(src.includes(cs[26].match(/t\(\/\^(.*)\/\);/)[1]), 'l. 27');
  exige(/\(et \|sinon /.test(cs[213]) && src.includes('/^ (sinon |autre chose|changeons|parlons|au fait|rien a voir)/'), 'l. 214 : copie modifiée, « et » retiré'); return 'ok'; });
t('forme de la trace comprehension@3 : clés fermées, ordre, aucun texte, aucune valeur de distance, aucun identifiant ; ordre de traces.v04 : selection, comprehension, debrief, redaction, provenance, latence', () => { const r = PUT('SENTINELLEMOT à 4 m', { resultats: [QST()], drapeaux: { ...COMP, selection_v04: true, debrief_v04: true, redaction_v04: true, savoir_modele_v04: true, mesures_latence_v04: true }, outil: { reponse: 'x' } });
  exige(egal(Object.keys(r.c), ['version', 'lecture', 's5', 'couverture_eos', 'fil_ecrit', 'indice_distance', 'indice_pente', 'deja_repondue', 'rk9', 's6']) && egal(Object.keys(r.c.lecture), ['intention', 'domaine', 'secteur', 'trajectoire', 'message_court', 'reponse_a', 'fil', 'tolerance_appliquee']), JSON.stringify(Object.keys(r.c)));
  exige(!/SENTINELLE|Q-SYN|q-1|\b4\b/i.test(JSON.stringify(r.c)), JSON.stringify(r.c));
  const k = Object.keys(r.v.traces.v04); return exige(egal(k.slice(k.indexOf('selection')), ['selection', 'comprehension', 'debrief', 'redaction', 'provenance', 'latence']), k.join()); });
t('isolation : lecture illisible → entrée rendue, aucun appel ; trace comprehension en erreur sans effet sur les autres', () => { const x = { valide: true, message: 'x', lecture_code: { erreur: true }, appels: [], ops_code: [] }; exige(CO.comprendre(x).json === x && CO.comprendre(x).ana === null); const o = exec(codes['v0.4 Validation et restitution'], [sortieSv()], { 'Appel du conducteur': appel(COMP), 'Comprendre et sélectionner': { appels: [] } }, true).sortie[0].json; return exige(egal(o.traces.v04.comprehension, { version: 'nils.v04.comprehension@3', erreur: 'trace_indisponible' }) && egal(o.delta, sortieSv().delta)); });
t('module comprehension_v04 pur : ni horloge, ni réseau, ni dépendance', () => { const s = lire('src/comprehension_v04.js').toString('utf8'); return exige(!/Date\.now|new Date|require\(/.test(s)); });

// ===================== lot B : effort de raisonnement au banc (v1 §7, voie G1) =====================
groupe('Étape 2 — Lot B : effort bas au banc (TB-01 à TB-04)');
const EF = M('effort_v04.js');
const C55 = Object.fromEntries(cand.nodes.map(n => [n.name, n]));
const ra0 = () => ({ model: 'claude-sonnet-5-5', system: [{ type: 'text', text: 'CONSIGNE' }], tools: [{ name: 'repondre', description: 'Envoie la réponse de NILS au golfeur.', input_schema: { type: 'object', additionalProperties: false, required: ['type', 'reponse'], properties: { type: { type: 'string', enum: ['conseil'] }, reponse: { type: 'string' } } } }], tool_choice: { type: 'tool', name: 'repondre' }, messages: [{ role: 'user', content: 'MESSAGE DU GOLFEUR : « bonjour »\n\nRéponds uniquement avec l\'outil « repondre ».' }] });
const nomE = e => 'v0.4 Effort (banc) (' + e + ')';
// chaîne réelle : « (base) » et « (mémoire) » gelés → R-I (v0.4) → garde GELÉE de l'étape
function gardee(etape) {
  const rep = etape === 'reprise', nb = 'Requête OpenAI (' + etape + ') (base)', nm = 'Requête OpenAI (' + etape + ')';
  const b = exec(G[nb].parameters.jsCode, [{}], { [rep ? 'Préparer la reprise' : 'Préparer la rédaction']: { requete_anthropic: ra0() } }, false).sortie[0].json;
  const mem = exec(G[nm].parameters.jsCode, [b], { 'Préparer la rédaction': { memoire_tour: { actif: false } } }, false).sortie[0].json;
  const ri = exec(codes[nm], [mem], { 'Appel du conducteur': appel({}) }, true).sortie[0].json;
  return exec(G['Garde budget (' + etape + ')'].parameters.jsCode, [ri], { 'Appel du conducteur': { garde_budget: { go_ref: 'GO-TEST', enveloppe_usd: 3, restant_usd: 3, plafond_passe_usd: 1, depense_passe_usd: 0, tarif: { entree: 2.0, sortie: 8.0, cache_lu: 0.2, cache_ecrit: 2.5 }, mesure_a: new Date().toISOString() } }, [nm]: ri }, false).sortie[0].json;
}
const effort = (etape, j, d, chaine) => exec(codes[nomE(etape)], [j], { 'Appel du conducteur': appel(d, chaine) }, true);
const BAS = { effort_bas_banc: true };
t('topologie G1 : garde gelée → « v0.4 Effort (banc) » → appel HTTP, qui envoie $json.requete_openai ; nœud sans credential', () => { for (const [e, http] of [['rédaction', 'Rédaction NILS (OpenAI)'], ['reprise', 'Reprise (OpenAI)']]) { exige(cand.connections['Garde budget (' + e + ')'].main[0][0].node === nomE(e) && cand.connections[nomE(e)].main[0][0].node === http && C55[http].parameters.jsonBody === '={{ JSON.stringify($json.requete_openai) }}' && !C55[nomE(e)].credentials, e); } return 'ok'; });
t('V-0 : drapeau éteint, sans extension, v = 1, ou drapeaux en erreur : entrée rendue (même objet), rédaction et reprise', () => { let n = 0; for (const e of ['rédaction', 'reprise']) { const j = gardee(e); for (const a of [{ v: 1, chaine: ['banc'] }, { v: 1, chaine: ['banc'], v04: { v: 1, drapeaux: BAS } }, appel({}), appel({ effort_bas_banc: false }), appel({ ...BAS, magie: true })]) { const r = exec(codes[nomE(e)], [j], { 'Appel du conducteur': a }, true); exige(r.sortie === r.it, e + ' ' + JSON.stringify(a.v04)); n++; } } return n; });
t('TB-01 hors banc : refus au drapeau (drapeau_banc_seul) et entrée rendue : aucune requête en « low »', () => { for (const chaine of [['orchestrateur', 'recette'], ['orchestrateur'], []]) for (const e of ['rédaction', 'reprise']) { const j = gardee(e), r = effort(e, j, BAS, chaine); exige(r.sortie === r.it && j.requete_openai.reasoning.effort === 'medium', e + chaine.join()); } return exige(M('drapeaux.js').lireDrapeaux({ chaine: ['orchestrateur'], v04: { v: 2, drapeaux: BAS } }).erreurs[0] === 'drapeau_banc_seul:effort_bas_banc'); });
t('TB-02 au banc : seul reasoning.effort change ; le reste de la requête est identique à l\'octet près ; réserve de la garde inchangée (max_output_tokens 4000)', () => { for (const e of ['rédaction', 'reprise']) { const j = gardee(e), avant = JSON.stringify(j.requete_openai), r = effort(e, j, BAS).sortie[0].json; exige(JSON.stringify(r.requete_openai) === avant.replace('"effort":"medium"', '"effort":"low"') && JSON.stringify(j.requete_openai) === avant && r.requete_openai.max_output_tokens === 4000, e); exige(egal({ ...r, requete_openai: 0, effort_banc: 0 }, { ...j, requete_openai: 0, effort_banc: 0 }) && egal(r.effort_banc, { version: EF.VERSION_EFFORT, applique: true, garde_config: 'medium', effort_effectif: 'low' }), e + ' reste'); } return 'ok'; });
t('TB-03 requête non conforme à celle de la garde → CONFIG, aucun appel', () => { const j = gardee('rédaction'); const cas = [c => { c.requete_openai.model = 'x'; }, c => { c.requete_openai.reasoning.effort = 'high'; }, c => { c.requete_openai.reasoning.effort = 'low'; }, c => { delete c.requete_openai.reasoning; }, c => { c.requete_openai.max_output_tokens = 8000; }, c => { c.requete_openai.store = true; }, c => { delete c.garde_budget_resultat; }, c => { c.garde_budget_resultat.ok = false; }, c => { c.requete_openai.instructions += ' ajout après la garde'; }, c => { delete c.requete_openai; }]; cas.forEach((f, i) => { const c = JSON.parse(JSON.stringify(j)); f(c); let m = ''; try { effort('rédaction', c, BAS); } catch (er) { m = er.message; } exige(/^CONFIG : requête différente de celle validée par la garde budgétaire — aucun appel lancé$/.test(m), 'cas ' + i + ' : ' + m); }); return cas.length; });
t('TB-04 trace : effort_effectif low, effort_banc { applique, garde_config medium }, motif v04:effort_bas_banc ; sans latence : motif seul ; éteint : ni clé ni motif', () => {
  const e1 = effort('rédaction', gardee('rédaction'), BAS).sortie[0].json, p1 = effort('reprise', gardee('reprise'), BAS).sortie[0].json, q1 = gardee('rédaction'), q2 = gardee('reprise');
  const http = { model: 'm', status: 'completed', usage: { input_tokens: 10, output_tokens: 5, output_tokens_details: { reasoning_tokens: 1 } } };
  const refs = d => ({ 'Appel du conducteur': appel(d), 'Comprendre et sélectionner': { appels: [], lecture_code: {} }, 'Rédaction NILS (OpenAI)': [http], 'Reprise (OpenAI)': [http], 'Requête OpenAI (rédaction)': [q1], 'Requête OpenAI (reprise)': [q2], 'v0.4 Effort (banc) (rédaction)': [e1], 'v0.4 Effort (banc) (reprise)': [p1], 'Complément ?': [{ complement: {}, redaction_ms: 10 }], 'Préparer la reprise': { t_reprise_debut: Date.now() } });
  const v = d => exec(codes['v0.4 Validation et restitution'], [sortieSv()], refs(d), true).sortie[0].json;
  const o = v({ ...BAS, mesures_latence_v04: true }), a = o.traces.v04.latence.appels_modele;
  exige(a.length === 2 && a.every(z => z.effort_effectif === 'low' && egal(z.effort_banc, { applique: true, garde_config: 'medium' })) && a[0].contexte.octets_requete === Buffer.byteLength(JSON.stringify(e1.requete_openai)) && o.journal.motifs.join() === 'm,v04:effort_bas_banc', JSON.stringify([a, o.journal.motifs]));
  exige(v(BAS).journal.motifs.join() === 'm,v04:effort_bas_banc' && !('latence' in v(BAS).traces.v04), 'sans latence');
  const z = v({ mesures_latence_v04: true }); return exige(z.journal.motifs.join() === 'm' && z.traces.v04.latence.appels_modele.every(q => q.effort_effectif === 'medium' && !('effort_banc' in q)), 'éteint'); });

groupe('Étape 2 — comprehension_v04 et effort_bas_banc éteints : comparaison à l\'étape 1');
t('référence de l\'étape 1 : copie à l\'octet du candidat 0da0d185… ; ses codes e8d152b3…', () => exige(sha(ref1Brut) === '0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0' && sha(lire('tests/reference_etape1/codes_noeuds_v04_etape1.json')) === 'e8d152b3559938e738f247f5d6d41e97897b4658d20c10ce8606b5fec9eb88b7' && ref1.nodes.length === 53));
t('drapeaux de l\'étape 1 seuls (8 combinaisons valides ou non) × 8 tours avec résultats EOS : « Comprendre et sélectionner », « v0.4 Aiguillage », « Préparer la rédaction » identiques à l\'étape 1 ; « v0.4 Validation » identique hors traces.v04.provenance et le motif eos_sans_passage', () => {
  const MS = [['bonjour', []], ['comment corriger mes putts', [QST()]], ['donne-moi un exercice pour mon putting', [EXO()]], ['j\'aimerais mieux putter', [EXO()]], ['c\'est quand ma prochaine compétision ?', []], ['arete les push au driver', []], ['mes putts courts de 4 m', [QST()]], ['merci', []]];
  let n = 0; const ecarts = {};
  for (let k = 0; k < 8; k++) { const d = { redaction_v04: !!(k & 1), savoir_modele_v04: !!(k & 2), mesures_latence_v04: !!(k & 4) };
    for (const [message, resultats] of MS) { const a = { v: 1, session_id: 'banc-e2-cmp', tour_id: 2, chaine: ['banc'], message, historique: hist('mon putting'), session: { faits: [filF('putting')], questions: [qM(1)] }, date_ref: '2026-11-28', v04: { v: 2, drapeaux: d } };
      const base = BA.executerChaine(chaines, a)['Comprendre et sélectionner'][0];
      const sortieN = (cd, nom, e, refs) => { try { return exec(cd[nom], [e], refs, true).sortie; } catch (er) { return [{ json: 'EXC:' + String(er.message).slice(0, 80) }]; } };
      for (const nom of ['Comprendre et sélectionner', 'v0.4 Aiguillage']) exige(egal(sortieN(codes, nom, base, { 'Appel du conducteur': a, 'Comprendre et sélectionner (base)': base }), sortieN(codes1, nom, base, { 'Appel du conducteur': a, 'Comprendre et sélectionner (base)': base })), nom + ' ' + message);
      const prepBase = gel('Préparer la rédaction (base)', [{}], { 'Comprendre et sélectionner': base, 'Appels (initial)': { resultats } })[0].json;
      const refsP = { 'Appel du conducteur': a, 'Comprendre et sélectionner (base)': base, 'Comprendre et sélectionner': base, 'Appels (initial)': { resultats }, 'Préparer la rédaction (base)': prepBase };
      exige(egal(sortieN(codes, 'Préparer la rédaction', prepBase, refsP), sortieN(codes1, 'Préparer la rédaction', prepBase, refsP)), 'Préparer ' + message);
      const refsV = { ...refsP, 'Contrôle du conducteur': [{ bloc_outil: { input: { reponse: 'x', forme: 'conseil', provenance: { fond: 'eos', statut: 'etabli' }, passages_utilises: [] } } }], 'Préparer la rédaction': [{ question_eos_permise: false }] };
      const v2 = sortieN(codes, 'v0.4 Validation et restitution', sortieSv(), refsV)[0].json, v1 = sortieN(codes1, 'v0.4 Validation et restitution', sortieSv(), refsV)[0].json;
      const neutre = o => { const c = JSON.parse(JSON.stringify(o)); delete c.traces.v04.provenance; c.journal.motifs = c.journal.motifs.filter(m => m !== 'v04:provenance:eos_sans_passage'); return c; };
      exige(egal(neutre(v2), neutre(v1)), 'Validation ' + message);
      if (!egal(v2, v1)) { const p2 = v2.traces.v04.provenance, p1 = v1.traces.v04.provenance; exige(d.savoir_modele_v04 && d.redaction_v04 && p1.version === 'nils.v04.provenance@1' && p2.version === 'nils.v04.provenance@2', 'écart hors provenance'); ecarts[p1.coherence + '/' + p1.couverture_eos + ' → ' + p2.coherence + '/' + p2.couverture_eos] = true; }
      n++; } }
  return n + ' tours comparés ; écarts de provenance : ' + Object.keys(ecarts).join(' ; ');
});

};
