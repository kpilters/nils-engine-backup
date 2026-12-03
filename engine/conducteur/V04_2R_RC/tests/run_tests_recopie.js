// NILS — V2-RECOPIE : tests HORS LIGNE (CONTRAT_RECOPIE.md §7). Aucun réseau, aucune base, aucun modèle. Tous les textes de contenus sont ENTIÈREMENT INVENTÉS.
// Les nœuds sont EXÉCUTÉS tels qu'assemblés (candidat neuf, candidat 0da0d185…, nœuds gelés « Sortie » et « C5 ombre (mesures) » de l'export).
// Usage : node run_tests_recopie.js   — écrit PREUVES_TESTS_RECOPIE.{txt,json} ; sortie 0 si tout est vert.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), E2 = path.join(R, '..'), BASE = path.join(E2, 'V04_2R');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const lireJson = f => JSON.parse(fs.readFileSync(f));
const gelBrut = fs.readFileSync(path.join(E2, 'CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json'));
const gele = JSON.parse(gelBrut);
const baseBrut = fs.readFileSync(path.join(BASE, 'candidat/workflow_conducteur_v0_4_2r_cand.json')), base = JSON.parse(baseBrut);
const candBrut = fs.readFileSync(path.join(R, 'candidat/workflow_conducteur_v0_4_2r_rc_cand.json')), cand = JSON.parse(candBrut);
const codes = lireJson(path.join(R, 'candidat/codes_noeuds_v04.json'));
const RC = require(path.join(R, 'src/recopie_v04.js'));
const DR = require(path.join(BASE, 'src/drapeaux.js'));
const H = require(path.join(BASE, 'src/harnais_r4.js'));
const canon = H.canon;
const NOEUD = 'v0.4 Validation et restitution';
const par = w => Object.fromEntries(w.nodes.map(n => [n.name, n]));
const G = par(gele), C = par(cand), B = par(base);

const res = []; let courant = '';
const groupe = g => { courant = g; };
const t = (nom, f) => { try { const r = f(); res.push({ groupe: courant, nom, ok: r !== false, detail: r === true || r === undefined ? null : r }); } catch (e) { res.push({ groupe: courant, nom, ok: false, detail: 'EXCEPTION ' + String(e && e.message || e).slice(0, 300) }); } };
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const egal = (a, b) => canon(a) === canon(b);

// ---- exécuteur (mêmes sémantiques que tests_etape1.js) ----
const cache = new Map();
function exec(code, entree, refs, strict) {
  const it = entree.map(j => ({ json: j }));
  const $input = { first: () => it[0], last: () => it[it.length - 1], all: () => it };
  const $ = n => { if (!(n in refs)) throw new Error('nœud non exécuté : ' + n); const runs = Array.isArray(refs[n]) ? refs[n] : [refs[n]]; const item = j => ({ json: j });
    return { first: (b, k) => { const i = k == null ? 0 : k; if (!runs[i]) throw new Error('exécution absente'); return item(runs[i]); }, last: () => item(runs[runs.length - 1]), all: (b, r) => { if (r == null) return runs.map(item); if (!runs[r]) throw new Error('exécution absente'); return [item(runs[r])]; } }; };
  const cle = (strict ? 'S' : 'N') + code; let f = cache.get(cle); if (!f) { f = new Function('$input', '$', (strict ? '"use strict";\n' : '') + code); cache.set(cle, f); }
  return { sortie: f($input, $), it };
}

// ================= fixtures entièrement inventées =================
const FICHE = 'Dépose trois cailloux violets derrière la mare endormie puis compte lentement jusqu\'au phare avant de balancer la fourchette en cuivre vers le nuage carré sans réveiller le héron.';
const COMPL = 'Chaque gnome du verger aligne sept lanternes humides près du portail rouillé pendant que la théière chante sous la neige orange.';
const AUTRE = 'Un moulin de papier tourne au fond du tiroir quand la girafe en feutre éternue deux fois contre la vitre bleue.';
const mt = (s, a, b) => s.split(' ').slice(a, b).join(' ');
const DIX = mt(FICHE, 0, 10);
const J = 'Comment je fais pour mieux putter cette semaine ?';
const SOURCES = v => [{ nom: 'source fictive', publique: false, restitution_autorisee: v }];
const passage = (texte, id, source) => ({ texte, source: source || 'fiche_eos', id: id || 'FX-01', fiche_id: 'F1', liberte: 'reformulable_sens_garde' });
const eos = (passages, o) => ({ competence: 'eos', capacite: 'eos.rechercher', duree_ms: 10, cc2: { statut: 'ok', resultat: { passages }, sources: SOURCES(false), ...(o || {}) } });
const fz = (reponse, o) => ({ type: 'conseil', reponse, choix: [], passages_utilises: [], chiffres_utilises: [], sujet_compris: null, sujets: [], ...(o || {}) });
const sortie = (reponse, o) => ({ v: 1, session_id: 'rc', tour_id: 2, statut: 'ok', reponse_fanzone: fz(reponse), delta: [{ op: 'fait', cle: 'index', valeur: 18 }], journal: { motifs: ['m'], ui_type: 'conseil', duree_ms: 9000 }, traces: { versions: { conducteur: 'x' } }, ...(o || {}) });
const metaDe = resultats => { const l = []; for (const r of resultats) if (r.competence === 'eos' && r.cc2) for (const p of (Array.isArray((r.cc2.resultat || {}).passages) ? r.cc2.resultat.passages : (r.cc2.explications || []))) l.push({ n: l.length + 1, source: p.source || p.type || null, id: p.id || p.ref_id || null, etiquette: null, sim: null }); return l; };
// refs d'un tour : o = { initial, complement, brut, message, historique, meta, appel, passes }
function refsDe(o) {
  const initial = o.initial || [], complement = o.complement || null, message = o.message || J;
  const refs = { 'Appel du conducteur': o.appel || { v: 1, chaine: ['banc'], message }, 'Comprendre et sélectionner': { message, historique: o.historique || [], valide: true },
    'Appels (initial)': { resultats: initial }, 'Préparer la rédaction': { passages_meta: o.meta !== undefined ? o.meta : metaDe([...initial, ...(complement || [])]) } };
  if (complement) refs['Appels (complément)'] = { resultats: complement };
  const passes = o.passes || (o.brut !== undefined ? [o.brut] : null);
  if (passes) refs['Contrôle du conducteur'] = passes.map(b => ({ bloc_outil: { input: { reponse: b } } }));
  return refs;
}
const passer = (s, o, code) => { const e = exec(code || codes[NOEUD], [s], refsDe(o), true); return { o: e.sortie[0].json, e }; };
const tour = (reponse, o, so) => passer(sortie(reponse, so), { initial: [eos([passage(FICHE)])], brut: reponse, ...(o || {}) }).o;
const estRepli = o => o.statut === 'echec' && o.reponse_fanzone.reponse === RC.PHRASE_REPLI && o.reponse_fanzone.type === 'sans_reponse' && o.journal.ui_type === 'sans_reponse' && o.reponse_fanzone.choix.length === 0 && o.reponse_fanzone.passages_utilises.length === 0 && o.reponse_fanzone.chiffres_utilises.length === 0 && o.reponse_fanzone.sujet_compris === null;
const exigeRepli = (o, m) => exige(estRepli(o) && o.traces.recopie.action === 'repli' && o.journal.motifs.includes('recopie:repli'), (m || 'repli attendu') + ' : ' + JSON.stringify(o.traces.recopie));
const exigeServi = (o, r) => exige(o.statut === 'ok' && o.reponse_fanzone.reponse === r && o.traces.recopie.action === 'aucune', 'servi attendu : ' + JSON.stringify(o.traces.recopie));

// découpage de « Lire la réponse » (D-192) : morceaux de 1 080 caractères au plus, suite préfixée
function decouper(code, titre, texte) {
  const passages = []; let s = '[' + code + ' · ' + titre + '] ' + texte;
  while (s.length > 1080) { let cut = s.lastIndexOf(' ', 1080); if (cut < 700) cut = 1080; passages.push(passage(s.slice(0, cut), code)); s = '(suite ' + code + ') ' + s.slice(cut).trim(); }
  passages.push(passage(s, code)); return passages;
}
const VOCAB = ['zibou', 'marmelade', 'tournevis', 'cumulus', 'sarbacane', 'pirouette', 'edredon', 'luciole', 'grelot', 'bazar', 'topinambour', 'vermicelle', 'de', 'la', 'le', 'un', 'sur', 'avec', 'puis', 'sans'];
const hasard = graine => { let x = graine; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x >> 8; }; };
const invente = (n, graine) => { const h = hasard(graine); return Array.from({ length: n }, () => VOCAB[h() % VOCAB.length] + (h() % 3 ? '' : (h() % 997))).join(' '); };
const numerote = (p, n) => Array.from({ length: n }, (_, i) => p + i).join(' ');

groupe('RC (contrat §7)');
t('RC-01 : 10 mots d\'un passage non déclaré → repli', () => { const o = tour('Voici : ' + DIX + ' et voilà.'); exigeRepli(o); return exige(o.traces.recopie.suite_max === 10 && o.traces.recopie.sorties.includes('reponse') && egal(o.traces.recopie.codes, ['FX-01']), JSON.stringify(o.traces.recopie)); });
t('RC-02 : exactement 8 mots → repli ; exactement 7 → servi, suites_6_7 compté (une fois pour la réponse servie et sa réponse brute)', () => {
  const huit = 'Alors ' + mt(FICHE, 3, 11) + ' voilà.', sept = 'Alors ' + mt(FICHE, 3, 10) + ' voilà.';
  const a = tour(huit); exigeRepli(a); exige(a.traces.recopie.suite_max === 8 && a.traces.recopie.suites_au_seuil === 1, JSON.stringify(a.traces.recopie));
  const b = tour(sept); exigeServi(b, sept); return exige(b.traces.recopie.suite_max === 7 && b.traces.recopie.suites_6_7 === 1 && b.traces.recopie.suites_au_seuil === 0, JSON.stringify(b.traces.recopie));
});
t('RC-03 : casse, accents, ponctuation, apostrophes, traits d\'union, sauts de ligne, largeur nulle, césure, ligature → repli', () => {
  const v = ['DÉPOSE TROIS CAILLOUX VIOLETS DERRIÈRE LA MARE ENDORMIE', 'depose, trois... cailloux ; violets - derriere : la mare ! endormie', 'compte lentement jusqu’au phare avant de balancer', 'compte-lentement-jusqu-au-phare-avant-de-balancer',
    'Dépose\ntrois\ncailloux\n\nviolets\nderrière\nla\nmare\nendormie', 'Dé​pose trois cail­loux vio‍lets der⁠rière la ma﻿re endormie', 'Dépose trois cailloux violets derrière la mare endormie'.normalize('NFD')];
  for (const s of v) exigeRepli(tour(s), JSON.stringify(s));
  const o = passer(sortie('le coeur du boeuf reve aux oeufs ronds'), { initial: [eos([passage('Le cœur du bœuf rêve aux œufs ronds')])] }).o; exigeRepli(o, 'ligature');
  return v.length + 1;
});
t('RC-04 : suite à cheval sur deux morceaux d\'une même fiche (coupure sur un espace ; coupure au milieu d\'un mot) → repli', () => {
  const long = numerote('mot', 400), m = decouper('FX-02', 'Titre inventé', long);
  exige(m.length >= 2 && m[1].texte.startsWith(RC.prefixeSuite('FX-02')), 'découpage');
  const avant = m[0].texte.split(' ').slice(-4), apres = m[1].texte.slice(RC.prefixeSuite('FX-02').length).split(' ').slice(0, 4);
  const s = [...avant, ...apres].join(' '); exige(!m.some(p => RC.mots(p.texte).join(' ').includes(s)), 'la suite ne doit être entière dans aucun morceau');
  const o = passer(sortie(s), { initial: [eos(m)] }).o; exigeRepli(o, 'espace'); exige(egal(o.traces.recopie.codes, ['FX-02']));
  // coupure franche : aucun espace entre 700 et 1 080 caractères
  const tete = numerote('a', 90), bloc = 'q'.repeat(900) + ' rose lune sel pin cor', dur = decouper('FX-03', 'T', tete + ' ' + bloc);
  exige(dur.length === 2 && dur[0].texte.length === 1080 && !dur[0].texte.endsWith(' '), 'coupure franche attendue');
  const d = passer(sortie('a86 a87 a88 a89 ' + 'q'.repeat(900) + ' rose lune sel'), { initial: [eos(dur)] }).o; exigeRepli(d, 'milieu de mot');
  // morceaux d'id différents : non raccordés
  const autres = [passage('alpha beta gamma delta', 'FX-04'), passage('epsilon zeta eta theta', 'FX-05')];
  const e = passer(sortie('alpha beta gamma delta epsilon zeta eta theta'), { initial: [eos(autres)] }).o; exigeServi(e, 'alpha beta gamma delta epsilon zeta eta theta');
  return 'ok';
});
t('RC-05 : suite d\'un passage du complément ; après reprise (réponse brute de la seconde passe) → repli', () => {
  const o = passer(sortie(mt(COMPL, 0, 9)), { initial: [eos([passage(FICHE)])], complement: [eos([passage(COMPL, 'FX-09')])] }).o; exigeRepli(o, 'complément');
  const p = passer(sortie('Réponse propre.'), { initial: [eos([passage(FICHE)])], passes: ['Première passe propre.', 'Seconde : ' + DIX] }).o; exigeRepli(p, 'brut de la reprise');
  const q = passer(sortie('Réponse propre.'), { initial: [eos([passage(FICHE)])], passes: ['Première : ' + DIX, 'Seconde passe propre.'] }).o; exigeServi(q, 'Réponse propre.');   // seul l'appel servi
  return 'ok';
});
t('RC-06 : toutes sources true → servi ; mélange, champ absent, "false", sources vides → repli ; autre capacité : repli seulement avec une valeur false', () => {
  const r = 'Voici ' + DIX; const cas = sources => passer(sortie(r), { initial: [eos([passage(FICHE)], { sources })], brut: r });
  const ok = cas([...SOURCES(true), ...SOURCES(true)]); exige(ok.e.sortie === ok.e.it && egal(ok.o, sortie(r)), 'true : sortie inchangée');
  for (const [nom, s] of [['mélange', [...SOURCES(true), ...SOURCES(false)]], ['absent', [{ nom: 'x' }]], ['chaîne "false"', SOURCES('false')], ['chaîne "true"', SOURCES('true')], ['nul', SOURCES(null)], ['vides', []], ['sources absentes', undefined], ['sources non tableau', 'x']]) exigeRepli(cas(s).o, nom);
  const data = s => passer(sortie(r), { initial: [{ competence: 'data', capacite: 'data.dossier', cc2: { statut: 'ok', resultat: { note: FICHE }, ...(s === undefined ? {} : { sources: s }) } }], brut: r });
  for (const s of [undefined, [], SOURCES(true), [{ nom: 'x' }], SOURCES('false')]) { const d = data(s); exige(d.e.sortie === d.e.it, 'autre capacité servie : ' + JSON.stringify(s)); }
  exigeRepli(data([...SOURCES(true), ...SOURCES(false)]).o, 'autre capacité avec false');
  return 'ok';
});
t('RC-07 : suite de 8 dite par le joueur → servi ; moitié dite et poursuivie → repli ; suite d\'une ancienne réponse de NILS → repli', () => {
  const huit = mt(FICHE, 0, 8);
  const a = tour(huit, { message: 'On m\'a dit : ' + huit + '. Tu confirmes ?' }); exigeServi(a, huit);
  const h = tour(huit, { historique: [{ tour_id: 1, message: huit, reponse: 'ok' }] }); exigeServi(h, huit);
  exigeRepli(tour(mt(FICHE, 0, 10), { message: 'Il paraît que ' + mt(FICHE, 0, 5) }), 'moitié');
  exigeRepli(tour(mt(FICHE, 0, 10), { message: huit }), 'au-delà de ce que dit le joueur');
  exigeRepli(tour(huit, { historique: [{ tour_id: 1, message: 'oui', reponse: huit }] }), 'ancienne réponse de NILS');
  exigeRepli(tour(huit, { message: mt(FICHE, 0, 4), historique: [{ tour_id: 1, message: mt(FICHE, 4, 8), reponse: '' }] }), 'deux messages ne s\'additionnent pas');
  return 'ok';
});
// « Sortie » GELÉE : produit les entrées de delta recopiées d'EOS
function sortieGelee(resultat, reponse, deltaModele) {
  const x = { valide: true, ops_code: [{ op: 'preference', cle: 'profondeur', valeur: 'court' }], appels: [{ capacite: 'eos.consulter', parametres: { symptome: 'PUT-03' } }], session: {}, t0: Date.now(), session_id: 'rc', tour_id: 2, identite: { mode: 'aucune', data_autorisee: false }, lecture_code: { theme: 'putting', registre: 'bref' }, refuses: [], message: J, historique: [] };
  const initial = [{ competence: 'eos', capacite: 'eos.consulter', cc2: { statut: 'ok', resultat, sources: SOURCES(false) } }];
  const refs = { 'Comprendre et sélectionner': x, 'Appels (initial)': { resultats: initial }, 'Contrôle du conducteur': [{ decision: 'repondu', type_reponse: 'conseil', reponse, bloc_outil: { input: { reponse, delta: deltaModele || [] } } }], 'Appel du conducteur': { v: 1 } };
  return { s: exec(G['Sortie'].parameters.jsCode, [{}], refs, false).sortie[0].json, initial };
}
const QUESTION = { action: 'question', question_id: 'Q-FX', libelle: 'Quand la cloche verte tinte sous le vieux pommier est-ce que ton seau déborde ?', reponses: [{ reponse: 'oui souvent' }, { reponse: 'jamais le mardi' }] };
const EXO = { action: 'exercice', exercice: { id: 'EX-FX', nom: 'La ronde des sept cuillères autour du chapeau mouillé' }, cause: 'C-FX' };
t('RC-08 : suite dans un choix, un libellé de choix, sujet_compris, une autre chaîne → repli', () => {
  for (const [nom, o] of [['choix chaîne', { choix: [DIX] }], ['choix objet', { choix: [{ libelle: 'a', question: DIX }] }], ['sujet_compris', { sujet_compris: { resume: DIX } }], ['sujets', { sujets: [DIX] }], ['blocs', { blocs: [{ texte: DIX }] }], ['texte', { texte: DIX }], ['clé inconnue', { note_interne: DIX }]])
    exigeRepli(passer(sortie('ok', { reponse_fanzone: fz('ok', o) }), { initial: [eos([passage(FICHE)])] }).o, nom);
  return 'ok';
});
t('RC-08 : suite dans « delta » seul → réponse servie, entrée retirée, les autres gardées', () => {
  const d = [{ op: 'fait', cle: 'index', valeur: 18 }, { op: 'decision', id: 'd-1', texte: DIX }, { op: 'preference', cle: 'x_y', valeur: ['a', DIX] }, { op: 'conseil', id: 'c-1', texte: 'court' }];
  const o = tour('Réponse propre.', {}, { delta: d });
  exige(o.statut === 'ok' && o.reponse_fanzone.reponse === 'Réponse propre.' && egal(o.delta, [d[0], d[3]]), JSON.stringify(o.delta));
  return exige(o.traces.recopie.action === 'delta_traite' && o.traces.recopie.entrees_delta_traitees === 2 && egal(o.traces.recopie.sorties, ['delta']) && o.journal.motifs.includes('recopie:delta_traite') && o.journal.ui_type === 'conseil', JSON.stringify(o.traces.recopie));
});
t('RC-08 : question EOS et exercice recopiés par « Sortie » (gelée) → champ au libellé fixe, identifiants gardés ; réponse porteuse → repli, question et exercice retirés', () => {
  const q = sortieGelee(QUESTION, 'Dis-moi une chose ?'); const e = q.s.delta.find(z => z.cle === 'eos_diagnostic'); exige(e && e.texte === QUESTION.libelle, 'Sortie recopie la question');
  const a = passer(q.s, { initial: q.initial, meta: [] }).o; const e2 = a.delta.find(z => z.cle === 'eos_diagnostic');
  exige(a.statut === 'ok' && e2 && e2.texte === RC.LIBELLE_FIXE && e2.id === 'Q-FX' && e2.cle === 'eos_diagnostic' && e2.symptome === 'PUT-03' && egal(e2.reponses, QUESTION.reponses), JSON.stringify(a.delta));
  const x = sortieGelee(EXO, 'Voici un exercice.'); const a2 = passer(x.s, { initial: x.initial, meta: [] }).o; const f = a2.delta.find(z => z.cle === 'eos_exercice_putting');
  exige(a2.statut === 'ok' && f && f.valeur.nom === RC.LIBELLE_FIXE && f.valeur.id === 'EX-FX' && f.valeur.cause === 'C-FX', JSON.stringify(a2.delta));
  const rep = passer(sortie('x', { delta: [{ op: 'repondre', question_id: 'Q-FX', valeur: 'exercice servi : ' + EXO.exercice.nom }] }), { initial: x.initial, meta: [] }).o;
  exige(rep.delta[0].valeur === RC.LIBELLE_FIXE && rep.delta[0].question_id === 'Q-FX', JSON.stringify(rep.delta));
  const p = sortieGelee(QUESTION, QUESTION.libelle, [{ op: 'fait', cle: 'dispo', valeur: 'mardi' }]); const b = passer(p.s, { initial: p.initial, meta: [], brut: QUESTION.libelle }).o; exigeRepli(b, 'question dans la réponse');
  exige(!b.delta.some(z => z.op === 'question' || z.op === 'conseil') && b.delta.some(z => z.cle === 'dispo') && b.delta.some(z => z.cle === 'profondeur'), JSON.stringify(b.delta));
  const y = sortieGelee(EXO, EXO.exercice.nom); const c = passer(y.s, { initial: y.initial, meta: [] }).o; exigeRepli(c, 'nom dans la réponse');
  return exige(!c.delta.some(z => /^eos_exercice_/.test(z.cle) || z.op === 'conseil'), JSON.stringify(c.delta));
});
t('RC-09 : suite dans une prescription ; dans une clé inconnue de cc2.resultat ; dans cc2.explications → repli', () => {
  const r = o => passer(sortie(DIX), { initial: [{ competence: 'eos', capacite: 'eos.consulter', cc2: { statut: 'ok', sources: SOURCES(false), ...o } }], meta: o.meta }).o;
  exigeRepli(r({ prescriptions: [{ nom: 'n', consigne: FICHE }] }), 'prescription'); exigeRepli(r({ resultat: { forme_future: { profond: [[{ nouveau_champ: FICHE }]] } } }), 'clé inconnue'); exigeRepli(r({ resultat: FICHE }), 'résultat chaîne');
  const e = passer(sortie(DIX), { initial: [{ competence: 'eos', capacite: 'eos.consulter', cc2: { statut: 'ok', sources: SOURCES(false), explications: [passage(FICHE)] } }] }).o; exigeRepli(e, 'explications');
  return 'ok';
});
t('RC-10 : sans extension v04, drapeaux en erreur, chaque drapeau seul et tous ensemble, chaînes banc et recette → contrôle actif', () => {
  const appels = [{ v: 1 }, { v: 1, v04: { v: 1 } }, { v: 1, v04: { v: 2, drapeaux: { magie: true } } }, { v: 1, v04: { v: 2, drapeaux: { qualification: 'oui' } } }];
  for (const chaine of [['banc'], ['orchestrateur', 'recette']]) { for (const k of DR.DRAPEAUX) appels.push({ v: 1, chaine, v04: { v: 2, drapeaux: { [k]: true } } }); appels.push({ v: 1, chaine, v04: { v: 2, drapeaux: Object.fromEntries(DR.DRAPEAUX.map(k => [k, true])) } }); appels.push({ v: 1, chaine, v04: { v: 2, drapeaux: {} } }); }
  for (const ap of appels) { const o = tour(DIX, { appel: ap }); exigeRepli(o, JSON.stringify(ap)); exige(!JSON.stringify(o.reponse_fanzone).includes('cailloux') && !JSON.stringify(o.delta).includes('cailloux')); if (ap.v04 && ap.v04.v === 2) exige(o.traces.v04 && o.traces.recopie && !o.traces.v04.recopie, 'traces hors v04'); }
  return appels.length + ' appels';
});
const piege = () => { const c = { statut: 'ok', sources: SOURCES(false) }; Object.defineProperty(c, 'resultat', { enumerable: true, get: () => { throw new Error('SENTINELLE-EXCEPTION texte secret'); } }); return { competence: 'data', capacite: 'data.x', cc2: c }; };
t('RC-11 : exception forcée → repli technique ; passages introuvables → repli technique ; refus d\'« Appels » sans résultat → servi sans trace', () => {
  const d = [{ op: 'fait', cle: 'index', valeur: 18 }, { op: 'decision', id: 'd', texte: DIX }, { op: 'question', id: 'q', texte: 'court ?' }, { op: 'conseil', id: 'c', texte: 'court' }];
  const a = passer(sortie(DIX, { delta: d }), { initial: [piege()], meta: [] }).o;
  exige(estRepli(a) && a.traces.recopie.action === 'repli_technique' && a.traces.recopie.motif === 'exception' && a.journal.motifs.includes('recopie:repli_technique') && egal(a.delta, [d[0]]), JSON.stringify([a.traces.recopie, a.delta]));
  for (const [nom, o] of [['résultats absents', { initial: [], meta: [{ n: 1, source: 'fiche_eos', id: 'FX-01' }] }], ['un passage de plus', { initial: [eos([passage(FICHE)])], meta: [...metaDe([eos([passage(FICHE)])]), { n: 2, source: 'fiche_eos', id: 'FX-77' }] }], ['meta non tableau', { initial: [eos([passage(FICHE)])], meta: 'x' }]]) {
    const b = passer(sortie('Réponse.'), o).o; exige(estRepli(b) && b.traces.recopie.action === 'repli_technique' && b.traces.recopie.motif === 'contenu_introuvable', nom + ' ' + JSON.stringify(b.traces.recopie)); }
  for (const initial of [[], [{ competence: 'eos', capacite: 'eos.rechercher', cc2: { statut: 'refus' } }], [{ competence: 'eos', capacite: 'eos.rechercher', motif: 'refus' }]]) { const c = passer(sortie('Réponse.'), { initial, meta: [] }); exige(c.e.sortie === c.e.it && !('recopie' in c.o.traces), 'refus servi sans trace'); }
  return 'ok';
});
// chemins (noms de clés et rangs) des chaînes ou clés d'une valeur qui portent le motif, sans rendre la chaîne
const chemins = (v, motif, ici = '$') => { if (typeof v === 'string') return v.toLowerCase().includes(motif.toLowerCase()) ? [ici] : []; if (v === null || typeof v !== 'object') return []; return Object.entries(v).flatMap(([k, z]) => [...(k.includes(motif) ? [ici + ' (clé)'] : []), ...chemins(z, motif, ici + '.' + (k.includes(motif) ? '*' : k))]); };
t('RC-12 : sentinelle du contenu et de l\'exception absente de la trace, du journal et de toutes les sorties servies', () => {
  const S = 'sentinellezz', texte = 'avant ' + S + ' un deux trois quatre cinq six sept huit';
  const appel = { v: 1, chaine: ['banc'], v04: { v: 2, drapeaux: Object.fromEntries(DR.DRAPEAUX.filter(k => !DR.NON_LIVRES.includes(k)).map(k => [k, true])) } };
  const porteur = ficheId => ({ ...passage(texte, S + ' pas un code'), fiche_id: ficheId });
  // la sortie ENTIÈRE du nœud (tous les éléments, toutes les clés et chaînes, sans égard à la casse), puis celle de « C5 ombre (mesures) » qui le suit
  const absente = (r, nom) => {
    exige(r.e.sortie.length === 1, nom + ' : un seul élément');
    const suite = [false, true].map(c5 => exec(C['C5 ombre (mesures)'].parameters.jsCode, [r.o], { 'Appel du conducteur': { v: 1, c5_ombre: c5 }, 'Comprendre et sélectionner': { message: J, session: {}, historique: [] } }, false).sortie);
    for (const v of [r.e.sortie, ...suite]) { const ou = chemins(v, S); exige(!ou.length && !JSON.stringify(v).toLowerCase().includes(S), nom + ' : sentinelle présente : ' + ou.join(' | ')); }
    return r.o;
  };
  const porteuse = () => sortie(texte, { reponse_fanzone: fz(texte, { choix: [texte], sujet_compris: texte }), delta: [{ op: 'conseil', id: 'c', texte }, { op: 'question', id: S + ' avec espace', cle: 'eos_diagnostic', texte }] });
  // repli ; aucun identifiant du contenu n'a la forme d'un code : aucun code publié
  const a = absente(passer(porteuse(), { initial: [eos([porteur(S + ' fiche sans code')])], brut: texte, appel }), 'repli'); exigeRepli(a); exige(egal(a.traces.recopie.codes, []), 'codes : ' + JSON.stringify(a.traces.recopie.codes));
  // « id » non conforme mais « fiche_id » en code court (§4) : seul ce code est publié
  const a2 = absente(passer(porteuse(), { initial: [eos([porteur('F1')])], brut: texte, appel }), 'repli, fiche_id'); exigeRepli(a2); exige(egal(a2.traces.recopie.codes, ['F1']), JSON.stringify(a2.traces.recopie.codes));
  // exception portant une sentinelle
  const rb = passer(sortie(texte, { delta: [{ op: 'decision', id: 'd', texte }] }), { initial: [piege()], meta: [], brut: texte, appel });
  const b = absente(rb, 'exception'); exige(b.traces.recopie.motif === 'exception' && !/sentinelle|secret/i.test(JSON.stringify(rb.e.sortie)), JSON.stringify(b.traces));
  // réponse propre, « delta » seul porteur
  const c = absente(passer(sortie('Réponse propre.', { delta: [{ op: 'decision', id: 'd', texte }, { op: 'question', id: 'Q-1', cle: 'eos_diagnostic', texte }] }), { initial: [eos([porteur('F1')])], brut: 'Réponse propre.', appel }), 'delta seul'); exige(c.traces.recopie.action === 'delta_traite' && c.delta.length === 1 && c.delta[0].texte === RC.LIBELLE_FIXE, JSON.stringify(c.delta));
  // passage introuvable, dont l'identifiant porte la sentinelle
  const d = absente(passer(porteuse(), { initial: [eos([porteur('F1')])], meta: [{ n: 1, source: 'fiche_eos', id: S + ' absent' }], brut: texte, appel }), 'contenu introuvable'); exige(d.traces.recopie.motif === 'contenu_introuvable', JSON.stringify(d.traces.recopie));
  // sortie réellement produite par « Sortie » (gelée) à partir d'une question porteuse
  const libelle = 'Quand la cloche ' + S + ' tinte sous le vieux pommier est-ce que ton seau déborde ?', q = sortieGelee({ ...QUESTION, libelle }, libelle);
  exige(chemins(q.s, S).length > 0, '« Sortie » devait porter la sentinelle');
  exigeRepli(absente(passer(q.s, { initial: q.initial, meta: [], brut: libelle, appel }), 'Sortie gelée'));
  // aucune écriture de journal d'exécution dans le module ni dans le nœud
  for (const f of ['src/recopie_v04.js', 'src/noeuds/n_validation.js']) exige(!/console\s*[.[]/.test(fs.readFileSync(path.join(R, f), 'utf8')), 'console : ' + f);
  return '6 chemins : repli (deux formes d\'identifiants), exception, delta seul, contenu introuvable, « Sortie » gelée';
});
t('RC-13 : réponse brute porteuse, réponse servie vide → repli, jamais de retour au texte brut (ligne 34 fermée, avec ou sans contenu non restituable)', () => {
  const appel = { v: 1, chaine: ['banc'], v04: { v: 2, drapeaux: { propositions_memoire: true, conserver_texte_synthetique: true } } };
  const x = { message: J, historique: [], banc: true, identite: { compte: 'a5a5a5a5-0000-4000-8000-00000000000a' } };
  const run = initial => { const refs = refsDe({ initial, brut: DIX, appel }); refs['Comprendre et sélectionner'] = x; return exec(codes[NOEUD], [sortie('')], refs, true).sortie[0].json; };
  const a = run([eos([passage(FICHE)])]); exigeRepli(a); exige(a.traces.v04.texte_synthetique === RC.PHRASE_REPLI && !JSON.stringify(a).includes('cailloux'), 'avec contenu');
  const b = run([]); exige(b.traces.v04.texte_synthetique === '' && b.reponse_fanzone.reponse === '' && !JSON.stringify(b).includes('cailloux'), 'sans contenu : ' + JSON.stringify(b.traces.v04.texte_synthetique));
  return exige(!/\|\| \(outil && typeof outil\.reponse/.test(codes[NOEUD]));
});
t('RC-14 : aucun contenu EOS, calendrier, DATA → sortie identique à l\'octet à celle du nœud de 0da0d185… (drapeaux absents, v1, v2 variés) ; sans extension : même objet', () => {
  const cal = { competence: 'calendrier', capacite: 'calendrier.rechercher', cc2: { statut: 'ok', texte_valide: { texte: FICHE }, resultat: { total: 1, note: FICHE }, sources: SOURCES(true) } };
  const data = { competence: 'data', capacite: 'data.dossier', cc2: { statut: 'ok', resultat: { prenom: 'Zed', note: FICHE } } };
  const eosVrai = eos([passage(FICHE)], { sources: SOURCES(true) });
  const jeux = [[], [cal], [data], [cal, data], [eosVrai]];
  const appels = [{ v: 1 }, { v: 1, v04: { v: 1 } }, { v: 1, v04: { v: 2 } }, { v: 1, chaine: ['banc'], v04: { v: 2, drapeaux: { propositions_memoire: true, redaction_v04: true, savoir_modele_v04: true, chiffres_v04: true } } }];
  let n = 0;
  for (const initial of jeux) for (const appel of appels) { const o = { initial, appel, brut: DIX };
    const a = exec(codes[NOEUD], [sortie(DIX)], refsDe(o), true), b = exec(B[NOEUD].parameters.jsCode, [sortie(DIX)], refsDe(o), true);
    exige(JSON.stringify(a.sortie) === JSON.stringify(b.sortie), 'différence ' + JSON.stringify(appel)); if (!appel.v04 || appel.v04.v !== 2) exige(a.sortie === a.it, 'même objet'); n++; }
  return n + ' comparaisons';
});
t('RC-15 : vocabulaire golfique courant et suites de 7 mots ou moins → servi', () => {
  const contenu = 'Garde la face du club à l\'impact bien orientée. Contrôle le dosage des longs putts avant de partir. Travaille tes approches autour du green sans forcer le geste.';
  // trois suites reprises du contenu, séparées par des mots qui n'y sont pas à la suite : 7 (« la face du club à l'impact »), 6, 6
  const r = 'La face du club à l\'impact compte beaucoup. Contrôle le dosage des longs putts, puis travaille tes approches autour du green. Grip, stance, backswing, up and down.';
  const o = passer(sortie(r), { initial: [eos([passage(contenu)])], brut: r }).o; exigeServi(o, r);
  return exige(o.traces.recopie.suite_max === 7 && o.traces.recopie.suites_6_7 === 3 && o.traces.recopie.suites_au_seuil === 0, JSON.stringify(o.traces.recopie));
});
let duree = null;
t('RC-16 : 30 000 caractères de contenus : durée publiée ; résultat identique sur deux exécutions', () => {
  let texte = ''; for (let i = 0; texte.length < 30000; i++) texte += (i ? ' ' : '') + invente(50, 7 + i);
  texte = texte.slice(0, 30000);
  const fiches = []; for (let i = 0; i < 6; i++) fiches.push(...decouper('FX-' + (10 + i), 'T', texte.slice(i * 5000, (i + 1) * 5000)));
  const reponse = invente(220, 999);
  const s = () => sortie(reponse, { delta: Array.from({ length: 12 }, (_, i) => ({ op: 'fait', cle: 'k', valeur: invente(25, 100 + i) })) });
  const o = { initial: [eos(fiches)], brut: reponse };
  const mesurer = f => { const d = []; let r; for (let i = 0; i < 21; i++) { const t0 = process.hrtime.bigint(); r = f(); d.push(Number(process.hrtime.bigint() - t0) / 1e6); } const tri = [...d].sort((a, b) => a - b); return { r, premiere: d[0], mediane: tri[10], max: tri[20] }; };
  const m = mesurer(() => RC.controler({ sortie: s(), resultats_initial: o.initial, passages_meta: metaDe(o.initial), reponse_brute: reponse, messages_joueur: [J] }));
  const n = mesurer(() => passer(s(), o).o);
  exige(JSON.stringify(passer(s(), o).o) === JSON.stringify(passer(s(), o).o) && m.r.trace.contenus_compares > 0, 'identique');
  const pire = 'de '.repeat(10000), w = mesurer(() => RC.controler({ sortie: sortie('de la mare'), resultats_initial: [eos([passage(pire)])], passages_meta: null, messages_joueur: [] }));
  const f = v => ({ premiere_ms: +v.premiere.toFixed(1), mediane_ms: +v.mediane.toFixed(1), max_ms: +v.max.toFixed(1) });
  duree = { caracteres_contenus: texte.length, morceaux: fiches.length, mots_reponse: 220, entrees_delta: 12, module: f(m), noeud_complet: f(n), cas_degenere_un_mot_repete_10000_fois: f(w), executions: 21 };
  return duree;
});

groupe('orientation D-190');
t('seuil publié par la trace = constante unique ; blocages comptés par action depuis les seules traces et motifs du journal, sans aucun texte', () => {
  const tours = [tour('Réponse propre.'), tour(DIX), tour('Réponse propre.', {}, { delta: [{ op: 'decision', id: 'd', texte: DIX }] }), passer(sortie('Réponse.'), { initial: [piege()], meta: [] }).o, passer(sortie('Réponse.'), { initial: [], meta: [] }).o];
  const bilan = { avec_non_restituable: 0, aucune: 0, repli: 0, delta_traite: 0, repli_technique: 0 };
  for (const o of tours) { const r = o.traces.recopie; if (!r) continue; if (r.resultats_non_restituables > 0) bilan.avec_non_restituable++; bilan[r.action]++; exige(r.seuil === RC.SEUIL); exige(egal(o.journal.motifs.filter(m => m.startsWith('recopie:')), r.action === 'aucune' ? [] : ['recopie:' + r.action]), 'motif ' + r.action); exige(!/cailloux/i.test(JSON.stringify(r)), 'texte dans la trace'); }
  exige(egal(bilan, { avec_non_restituable: 3, aucune: 1, repli: 1, delta_traite: 1, repli_technique: 1 }), JSON.stringify(bilan));
  return bilan;
});

groupe('graphe (contrat §1.1)');
const REFUS = ['Voie Claude refusée (rédaction)', 'Voie Claude refusée (reprise)'];
t('terminaux en « throw » : nœuds gelés réduits à un refus au message constant, sans lecture d\'entrée, sans poursuite sur erreur ni suite ; aucune sortie rendue, rien des entrées dans l\'erreur', () => {
  for (const n of REFUS) {
    const v = C[n];
    exige(v && v.type === 'n8n-nodes-base.code' && egal(Object.keys(v.parameters), ['jsCode']) && !v.onError && !v.continueOnFail && !v.alwaysOutputData && !v.disabled && !v.retryOnFail && !cand.connections[n], 'forme : ' + n);
    exige(egal(v.parameters, G[n].parameters), 'différent du nœud gelé : ' + n);
    const corps = v.parameters.jsCode.split('\n').filter(l => l.trim() && !l.trim().startsWith('//')).join('\n').trim();
    exige(/^throw new Error\('[^'\\]*'\);$/.test(corps), 'autre chose qu\'un refus constant : ' + n);
    const messages = ['sentinellezz un', 'sentinellezz deux'].map(s => { let rendu = false; try { exec(v.parameters.jsCode, [{ reponse: s, resultats: [s] }], { 'Appels (initial)': { resultats: [s] } }, false); rendu = true; } catch (e) { return String(e.message) + String(e.stack); } exige(!rendu, 'sortie rendue : ' + n); });
    exige(messages.every(m => m.startsWith('VOIE_CLAUDE_REFUSEE') && !m.includes('sentinellezz')) && messages[0].split('\n')[0] === messages[1].split('\n')[0], 'message : ' + n);
  }
  return REFUS.join(' | ');
});
t('toute sortie portant un texte de modèle ou un résultat de compétence passe par « v0.4 Validation et restitution » ; ce nœud n\'a pas de poursuite sur erreur', () => {
  const liens = n => [].concat(...Object.values(cand.connections[n] || {}).map(br => [].concat(...br.map(b => (b || []).map(e => e.node)))));
  const departs = cand.nodes.filter(n => /\.(httpRequest|executeWorkflow)$/.test(n.type)).map(n => n.name);
  exige(departs.length === 4, 'départs : ' + departs.join(' | '));
  const terminaux = new Set(), amont = new Set();
  for (const d of departs) { const vus = new Set(), pile = [d]; while (pile.length) { const n = pile.pop(); if (vus.has(n) || n === NOEUD) continue; vus.add(n); amont.add(n); const s = liens(n); if (!s.length) terminaux.add(n); pile.push(...s); } exige(vus.size > 0); }
  // seuls terminaux admis hors du contrôle : les deux refus gelés, qui ne rendent aucune sortie (preuve au test suivant) ; tout autre terminal est un contournement
  exige(egal([...terminaux].sort(), [...REFUS].sort()), 'terminaux hors du contrôle : ' + [...terminaux].join(' | '));
  // aucune branche pendante en amont : un aiguillage dont une sortie n'est pas reliée terminerait le tour sans passer par le contrôle
  for (const n of amont) { const ty = C[n].type, m = (cand.connections[n] || {}).main || []; if (/\.(if|switch)$/.test(ty)) exige(m.length >= 2 && m.every(b => Array.isArray(b) && b.length > 0), 'branche pendante : ' + n); exige(C[n].onError !== 'continueErrorOutput' || (m[1] || []).length > 0, 'sortie d\'erreur pendante : ' + n); exige(!/\.filter$/.test(ty), 'filtre : ' + n); }
  exige(!('errorWorkflow' in cand.settings), 'workflow d\'erreur');
  exige(departs.every(d => { const vus = new Set(), pile = [d]; while (pile.length) { const n = pile.pop(); if (n === NOEUD) return true; if (!vus.has(n)) { vus.add(n); pile.push(...liens(n)); } } return false; }), 'le contrôle est atteint depuis chaque départ');
  const entrants = Object.keys(cand.connections).filter(k => liens(k).includes('C5 ombre (mesures)'));
  exige(egal(entrants, [NOEUD]) && egal(liens(NOEUD), ['C5 ombre (mesures)']) && liens('C5 ombre (mesures)').length === 0, 'seul C5 suit : ' + entrants.join());
  exige(!cand.nodes.some(n => /respondToWebhook|webhook$/.test(n.type)), 'aucune autre sortie');
  const v = C[NOEUD]; exige(!v.onError && !v.continueOnFail && !v.alwaysOutputData && !v.disabled, 'poursuite sur erreur');
  return 'départs : ' + departs.join(' | ');
});
t('« C5 ombre (mesures) » (gelé) ne touche ni la réponse ni « delta » après le contrôle', () => {
  const o = tour(DIX);
  for (const c5 of [false, true]) { const r = exec(C['C5 ombre (mesures)'].parameters.jsCode, [o], { 'Appel du conducteur': { v: 1, c5_ombre: c5 }, 'Comprendre et sélectionner': { message: J, session: {}, historique: [] } }, false).sortie[0].json; exige(egal(r.reponse_fanzone, o.reponse_fanzone) && egal(r.delta, o.delta) && r.statut === o.statut, String(c5)); }
  return 'ok';
});

groupe('candidat, empreintes, chargement');
t('candidat 0da0d185… inchangé ; export gelé 792622d8… inchangé', () => exige(sha(baseBrut) === '0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0' && sha(gelBrut) === '792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394'));
t('53 nœuds ; seul le code de « v0.4 Validation et restitution » diffère de 0da0d185… ; connexions et réglages identiques ; inactif, sans appelant', () => {
  exige(cand.nodes.length === 53 && egal(cand.connections, base.connections) && egal(cand.settings, base.settings) && cand.active === false && cand.settings.callerIds === '' && !('id' in cand));
  const d = base.nodes.filter(n => !egal(n, C[n.name])).map(n => n.name); exige(egal(d, [NOEUD]), d.join('|'));
  exige(egal({ ...C[NOEUD], parameters: 0 }, { ...B[NOEUD], parameters: 0 })); for (const [n, c] of Object.entries(codes)) exige(C[n].parameters.jsCode === c, n); return 'ok';
});
t('empreintes des 45 nœuds gelés (parameters complets) inchangées', () => {
  const REN = { 'Préparer la rédaction': 'Préparer la rédaction (carnet)', 'Comprendre et sélectionner': 'Comprendre et sélectionner (base)', 'Requête OpenAI (rédaction)': 'Requête OpenAI (rédaction) (mémoire)', 'Requête OpenAI (reprise)': 'Requête OpenAI (reprise) (mémoire)' };
  for (const g of gele.nodes) exige(sha(canon(g.parameters)) === sha(canon(C[REN[g.name] || g.name].parameters)), g.name); return gele.nodes.length;
});
const INTERDITS = [/\$env/, /process\./, /child_process/, /helpers\.httpRequest/, /\$vars/, /\bimport\s*\(/i, /\bfetch\s*\(/i, /\beval\s*\(/i];
t('code neuf : aucun fragment E15 autre que require( ; module sans dépendance, horloge, réseau ; seuil dans une seule constante', () => {
  for (const r of INTERDITS) exige(!r.test(codes[NOEUD]), String(r));
  const src = fs.readFileSync(path.join(R, 'src/recopie_v04.js'), 'utf8');
  exige(!/\brequire\s*\(|Date\.|Math\.random|https?:/.test(src), 'pureté'); exige((src.match(/\bSEUIL\s*=/g) || []).length === 1 && !/[^-\w.]8\b/.test(src.replace(/^.*const SEUIL = 8.*$/m, '').replace(/\/\/.*$/gm, '')), 'seuil dispersé');
  return RC.SEUIL;
});
t('le module ne modifie pas ses entrées', () => { const e = { sortie: sortie(DIX, { delta: [{ op: 'question', id: 'q', cle: 'eos_diagnostic', texte: DIX }] }), resultats_initial: [eos([passage(FICHE)])], passages_meta: null, reponse_brute: DIX, messages_joueur: [J] }, avant = canon(e); RC.controler(e); return exige(canon(e) === avant); });
t('trace : clés exactes du §4, aucune chaîne hors listes fermées et codes courts', () => { const tr = tour(DIX).traces.recopie; return exige(egal(Object.keys(tr), ['version', 'seuil', 'resultats_non_restituables', 'contenus_compares', 'suite_max', 'suites_6_7', 'suites_au_seuil', 'sorties', 'codes', 'entrees_delta_traitees', 'action', 'motif']) && tr.version === 'nils.recopie@1' && tr.seuil === 8) && tr; });
t('fichier de « modifier » : name, nodes, connections, settings ; nœuds et connexions du candidat ; neuf réglages ; appelant unique 4U4zWJNCNq1GNvk3', () => {
  const brut = fs.readFileSync(path.join(R, 'candidat/emplacement_7DOJzipKe6FNqAPJ_modifier.json')), e = JSON.parse(brut);
  exige(egal(Object.keys(e).sort(), ['connections', 'name', 'nodes', 'settings']) && e.name === 'NILS ENGINE — Conducteur emplacement stable' && egal(e.nodes, cand.nodes) && egal(e.connections, cand.connections) && brut.length < 2097152);
  const s = e.settings; exige(Object.keys(s).length === 9 && !('binaryMode' in s) && s.callerIds === '4U4zWJNCNq1GNvk3' && s.callerPolicy === 'workflowsFromAList' && s.availableInMCP === false && s.saveDataSuccessExecution === 'all' && s.saveDataErrorExecution === 'all' && s.saveManualExecutions === true && s.executionTimeout === 150, JSON.stringify(s));
  return sha(brut);
});
t('fichier de « modifier », contrôle statique réécrit ici (E9, E11, E15, E17, E20) : l\'outil n8n_acces lui-même n\'est PAS exécuté', () => {
  const e = lireJson(path.join(R, 'candidat/emplacement_7DOJzipKe6FNqAPJ_modifier.json'));
  const TYPES = ['executeWorkflowTrigger', 'webhook', 'respondToWebhook', 'code', 'if', 'switch', 'set', 'merge', 'noOp', 'stickyNote', 'executeWorkflow', 'postgres', 'httpRequest', 'dataTable', 'manualTrigger'].map(z => 'n8n-nodes-base.' + z);
  exige(e.name.startsWith('NILS ENGINE — '), 'E9 nom');
  exige(e.nodes.every(n => TYPES.includes(n.type)) && !e.nodes.some(n => /\.webhook$/.test(n.type)), 'E11/E16 types');
  exige(e.nodes.every(n => n.type !== 'n8n-nodes-base.code' || [undefined, 'javaScript'].includes(n.parameters.language)), 'E11 langage');
  let aRequire = 0;
  for (const n of e.nodes) { const s = JSON.stringify(n.parameters); exige(!['$env', 'process.', 'child_process', 'helpers.httpRequest', '$vars'].some(f => s.includes(f)) && !/\bimport\s*\(|\bfetch\s*\(|\beval\s*\(/i.test(s), 'E15 ' + n.name); if (/\brequire\s*\(/i.test(s)) aRequire++; }
  exige(!('errorWorkflow' in e.settings) && !('pinData' in e), 'E17/E20');
  exige(new Set(e.nodes.map(n => n.name)).size === e.nodes.length, 'E20 noms uniques');
  return aRequire + ' nœuds à require(';
});
t('CODES_E15_PROPOSES.txt : cinq empreintes déjà admises pour 0da0d185… (CODES_ADMIS_E15.txt, lu seulement) ; seule celle de « v0.4 Validation et restitution » est nouvelle', () => {
  const lire = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(z => z && !z.startsWith('#')).map(z => z.split('  '));
  const prop = lire(path.join(R, 'CODES_E15_PROPOSES.txt')), admis = lire(path.join(E2, '..', '..', 'preparation/K2/n8n_acces/CODES_ADMIS_E15.txt'));
  const neuves = prop.filter(p => !admis.some(a => a[0] === p[0] && a[1] === p[1]));
  return exige(prop.length === 6 && neuves.length === 1 && neuves[0][1] === NOEUD, neuves.map(n => n[1]).join('|')) && neuves[0][0];
});
t('CODES_E15_PROPOSES.txt : une ligne par nœud à require(, empreinte et nom exacts du candidat', () => {
  const l = fs.readFileSync(path.join(R, 'CODES_E15_PROPOSES.txt'), 'utf8').split('\n').filter(z => z && !z.startsWith('#'));
  const att = cand.nodes.filter(n => n.parameters.jsCode && /\brequire\s*\(/i.test(n.parameters.jsCode)).map(n => sha(Buffer.from(n.parameters.jsCode)) + '  ' + n.name + '  v0.4.2-r-rc:' + sha(candBrut));
  return exige(egal(l, att)) && l.length;
});

// Les 5 divergences de la suite existante sur le candidat neuf (non_regression.js rc) : chaque cause est établie ici ; aucun attendu existant modifié.
groupe('non-régression : divergences expliquées');
const modulesDe = c => (c.match(/__mods\["([^"]+)"\] = module\.exports/g) || []).map(z => z.match(/"([^"]+)"/)[1]);
t('« candidat distinct » et « relation à V04_2 … réglages, nom, inactif » : seul le nom diffère de 0da0d185… hors nœuds ; sans id, inactif, aucun appelant', () => exige(egal({ ...cand, name: 0, nodes: 0 }, { ...base, name: 0, nodes: 0 }) && base.name === 'NILS — Conducteur v0.4.2-r-cand (RECETTE, inactif)' && cand.name === 'NILS — Conducteur v0.4.2-r-rc-cand (RECETTE, inactif)' && !('id' in cand) && cand.active === false && cand.settings.callerIds === '' && cand.settings.callerPolicy === 'workflowsFromAList'));
t('« lignes de V04_2 absentes » : outre l\'en-tête et le libellé de version déjà admis, exactement les 3 lignes de « v0.4 Validation » remplacées par ce lot', () => {
  const lignes = s => s.split('\n').map(l => l.replace(/\r$/, ''));
  const retirees = (a, b) => { const z = new Set(lignes(b)); return lignes(a).filter(l => !z.has(l)); };
  const src = f => fs.readFileSync(path.join(E2, f), 'utf8');
  const lot = retirees(src('V04_2R/src/noeuds/n_validation.js'), src('V04_2R_RC/src/noeuds/n_validation.js'));
  exige(lot.length === 3 && lot[0] === 'if (!D.v2) return items;' && lot[1] === 'const s = items[0].json;' && lot[2].startsWith('  const texte = (() => {') && lot[2].includes('outil.reponse'), JSON.stringify(lot));
  const v = retirees(lireJson(path.join(E2, 'V04_2/candidat/codes_noeuds_v04.json'))[NOEUD].replace(src('V04_2/src/drapeaux.js'), () => ''), codes[NOEUD].replace(src('V04_2R/src/drapeaux.js'), () => ''));
  return exige(v.length === 5 && /^\/\/ NILS — conducteur v0\.4\.2-cand/.test(v[0]) && v[3].startsWith('const v04 = { version: \'nils.conducteur@0.4.2-cand\'') && egal([v[1], v[2], v[4]], lot), JSON.stringify(v.map(l => l.slice(0, 60))));
});
t('« les nœuds R-I embarquent exactement » : « v0.4 Validation » embarque les mêmes modules plus recopie_v04, et rien d\'autre ; les autres nœuds sont ceux de 0da0d185…', () => exige(egal(modulesDe(codes[NOEUD]), [...modulesDe(B[NOEUD].parameters.jsCode), './recopie_v04.js'])) && modulesDe(codes[NOEUD]).length);
t('« trace latence … lecture seule et isolation » : sa fixture annonce 3 passages que le résultat EOS ne porte pas → repli technique (contrat §3, échec fermé) ; avec des passages cohérents, seule traces.recopie s\'ajoute à la sortie du nœud de base, latence en exception comprise', () => {
  const sans = { initial: [{ competence: 'eos', capacite: 'eos.consulter', cc2: { statut: 'ok' } }], meta: [{ n: 1 }, { n: 2 }, { n: 3 }], appel: { v: 1, chaine: ['banc'], v04: { v: 2, drapeaux: { mesures_latence_v04: true } } } };
  const f = passer(sortie('Réponse propre.'), sans).o; exige(estRepli(f) && f.traces.recopie.motif === 'contenu_introuvable', JSON.stringify(f.traces.recopie));
  const drapeaux = { mesures_latence_v04: true, redaction_v04: true, savoir_modele_v04: true, chiffres_v04: true };
  let n = 0;
  for (const usage of [{ usage: { input_tokens: 10, output_tokens: 5 }, status: 'completed' }, { get usage() { throw new Error('boom'); }, status: 'completed' }]) {
    const o = { initial: [eos([passage(FICHE)])], appel: { v: 1, chaine: ['banc'], v04: { v: 2, drapeaux } }, brut: 'Réponse propre.' };
    const run = code => { const refs = refsDe(o); refs['Rédaction NILS (OpenAI)'] = [usage]; return exec(code, [sortie('Réponse propre.')], refs, true).sortie[0].json; };
    const a = run(codes[NOEUD]), b = run(B[NOEUD].parameters.jsCode), t2 = { ...a.traces }; delete t2.recopie;
    exige(a.traces.recopie && a.traces.recopie.action === 'aucune' && a.traces.v04.latence && egal({ ...a, traces: t2 }, b), 'écart hors traces.recopie'); n++;
  }
  return n + ' comparaisons';
});

const ok = res.filter(r => r.ok).length;
const rapport = { version: 'nils.v04.tests_recopie@1', node: process.version, candidat_sha256: sha(candBrut), base_sha256: sha(baseBrut), module_sha256: sha(fs.readFileSync(path.join(R, 'src/recopie_v04.js'))), total: res.length, ok, ko: res.length - ok, duree_rc16: duree, resultats: res };
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_RECOPIE.json'), JSON.stringify(rapport, null, 1));
const lignes = [`NILS V2-RECOPIE — tests hors ligne — ${ok}/${res.length} OK — node ${process.version}`, `candidat ${rapport.candidat_sha256}`, `module   ${rapport.module_sha256}`, ''];
let g = ''; for (const r of res) { if (r.groupe !== g) { g = r.groupe; lignes.push('## ' + g); } lignes.push((r.ok ? '[OK] ' : '[KO] ') + r.nom + (r.detail ? '  — ' + (typeof r.detail === 'string' ? r.detail : JSON.stringify(r.detail)) : '')); }
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_RECOPIE.txt'), lignes.join('\n') + '\n');
console.log(lignes.filter(l => l.startsWith('[KO]') || l.startsWith('NILS') || l.startsWith('candidat') || l.includes('RC-16')).join('\n'));
process.exit(res.length === ok ? 0 : 1);
