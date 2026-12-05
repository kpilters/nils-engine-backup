// Tests de developpement (DEVOS) de GR-D3, hors ligne, sur donnees inventees. Aucun appel n8n, base ou modele ; aucun fichier ecrit.
// Usage : node run_tests_d3.js
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert'), crypto = require('crypto');
const D3 = path.join(__dirname, '..'), N = path.join(D3, '..', 'C8', 'noeuds');
const RECOPIE = require(path.join(D3, '..', '..', '..', 'engine', 'conducteur', 'V04_2R_RC', 'src', 'recopie_v04.js'));
const { relever, mots } = require(path.join(D3, 'releve_banc.js'));
const { compter } = require(path.join(D3, 'comptage_options_sources.js'));
const CAS = JSON.parse(fs.readFileSync(path.join(D3, 'cas_banc.json'), 'utf8')).cas;
const codeLire = fs.readFileSync(path.join(N, 'lire_appel_cc1.js'), 'utf8');
const codeSortie = fs.readFileSync(path.join(N, 'sortie_cc2.js'), 'utf8');
const lire = e => new Function('$input', '$', codeLire)({ first: () => ({ json: e }) }, null)[0].json;
const sortie = (a, rows) => new Function('$input', '$', codeSortie)({ all: () => rows.map(json => ({ json })) },
  nom => { if (nom === "Lire l'appel (CC-1)") return { first: () => ({ json: a }) }; throw new Error('noeud absent'); })[0].json;
const cas = id => CAS.find(c => c.id === id);
const lu = id => lire(cas(id).appel);

let ok = 0, ko = 0;
const t = (nom, f) => { try { f(); ok++; console.log('OK  ' + nom); } catch (e) { ko++; console.log('KO  ' + nom + ' : ' + e.message.split('\n')[0]); } };

// ---- traduction ----
t('T-01 quatorze cas BC-01 a BC-14, uniques et ordonnes', () => assert.deepStrictEqual(CAS.map(c => c.id), Array.from({ length: 14 }, (_, i) => 'BC-' + String(i + 1).padStart(2, '0'))));
t('T-02 membre banc- partout sauf BC-10', () => { for (const c of CAS) assert.strictEqual(c.appel.joueur.membre_id.startsWith('banc-'), c.id !== 'BC-10', c.id); });
t('T-03 refus classes avant la base : BC-09, BC-10, BC-11', () => { assert.deepStrictEqual([lu('BC-09').motifs, lu('BC-10').motifs, lu('BC-11').motifs], [['intention_invalide'], ['membre_invalide'], ['symptome_invalide']]); });
t('T-04 les onze autres appels sont admis par « Lire l\'appel »', () => { for (const c of CAS) if (!['BC-09', 'BC-10', 'BC-11'].includes(c.id)) { const a = lire(c.appel); assert.strictEqual(a.valide, true, c.id); assert.ok(a.sql.startsWith('set transaction read only; '), c.id); } });
t('T-05 fonction par cas', () => { for (const c of CAS) assert.strictEqual(lire(c.appel).fonction, ['BC-12', 'BC-13'].includes(c.id) ? 'kg_classer_exercices' : 'kg_consulter', c.id); });
t('T-06 parametres SQL : causes absentes, une cause, vide, nulles', () => {
  assert.deepStrictEqual(lu('BC-02').params, ['sentrainer', 'PUT-00', '', '', 'banc-gr-q', '', '', '']);
  assert.deepStrictEqual(lu('BC-04').params, ['sentrainer', 'PUT-00', '{"C-PUT-PENTE"}', '{"Q-PUT-OU"}', 'banc-gr-q', '', '', '']);
  assert.strictEqual(lu('BC-05').params[0], 'comprendre'); assert.deepStrictEqual(lu('BC-05').params.slice(1), lu('BC-04').params.slice(1));
  assert.deepStrictEqual(lu('BC-06').params.slice(2, 4), ['{}', '{"Q-PUT-OU"}']); assert.deepStrictEqual(lu('BC-07').params.slice(2, 4), ['', '{"Q-PUT-OU"}']);
  assert.deepStrictEqual(lu('BC-12').params, ['C-PUT-PENTE', 'banc-gr-q', '', '', '']); assert.strictEqual(lu('BC-13').params[0], 'C-PJ-COUP');
});
t('T-08 parametres de GR-D3-COR : membre banc-gr-q partout sauf BC-10, BC-06, BC-10 marque, BC-11', () => {
  for (const c of CAS) assert.strictEqual(c.appel.joueur.membre_id, c.id === 'BC-10' ? 'pilote-zz-fictif' : 'banc-gr-q', c.id);
  assert.deepStrictEqual([cas('BC-06').appel.parametres.causes, cas('BC-06').appel.parametres.questions_posees], [[], ['Q-PUT-OU']]);
  assert.deepStrictEqual(CAS.filter(c => c.executable_en_ligne === false).map(c => [c.id, c.marque]), [['BC-10', "NON EXECUTABLE EN LIGNE (en attente d'accords)"]]);
  assert.strictEqual(cas('BC-11').appel.parametres.symptome, 'put 00;');
});
t('T-07 BC-14 : simulation prise en compte seulement avec chaine[0] = banc', () => { assert.strictEqual(lu('BC-14').simulation, 'indisponible'); assert.ok(lu('BC-14').sql.includes('nils_banc_fonction_absente')); assert.strictEqual(lire({ ...cas('BC-14').appel, chaine: ['appels', 'banc'] }).simulation, null); });

// ---- releve sans texte, donnees inventees ----
const S7 = 'le zorglub part toujours vers la gauche', S8 = 'le zorglub part toujours vers la gauche vite', SA = "l'œil du zorglub s'égare près d'ici";
const LIB = 'Le zorglub violet roule-t-il avant ou après le troisième lampion fictif ?';
const question = opts => ({ action: 'question', question_id: 'Q-FICTIF-01', libelle: LIB, reponses: opts.map(reponse => ({ reponse, causes: ['CA-FICTIF'] })), questions_restantes: 1 });
const retour = (id, r, fiche) => sortie(lu(id), [{ r, fiche }]);
const muet = o => { const s = JSON.stringify(o).toLowerCase(); for (const m of ['zorglub', 'lampion', 'gauche']) assert.ok(!s.includes(m), 'texte dans le releve'); };

t('R-01 seuil : 7 mots non compte, 8 compte ; apostrophes et ligatures comme le module', () => { assert.deepStrictEqual([mots(S7).length, mots(S8).length], [7, 8]); assert.strictEqual(mots(SA).length, RECOPIE.mots(SA).length); for (const s of [S7, S8, SA, LIB, 'Œuf æther 12,5 m — été']) assert.deepStrictEqual(mots(s), RECOPIE.mots(s)); });
t('R-02 question : comptes d\'options, sources fermees, aucun texte', () => { const x = relever('BC-02', retour('BC-02', question([S7, S8, 'non']))); assert.deepStrictEqual([x.statut, x.action, x.question.question_id, x.question.options, x.question.options_8_mots_ou_plus, x.question.options_8_mots_ou_plus_avec_cause, x.question.libelle_8_mots_ou_plus], ['ok', 'question', 'Q-FICTIF-01', 3, 1, 1, true]); assert.deepStrictEqual(x.sources[0].restitution_autorisee, { type: 'boolean', valeur: false }); assert.strictEqual(x.chaines_hors_conteneurs_avec_suite_de_8, 0); muet(x); });
t('R-03 plus de six options : compte des six premieres distinct', () => { const q = relever('BC-02', retour('BC-02', question(['a', 'b', 'c', 'd', 'e', 'f', S8]))).question; assert.deepStrictEqual([q.options_8_mots_ou_plus, q.options_8_mots_ou_plus_dans_les_six_premieres], [1, 0]); });
t('R-04 le compte egale le nombre d\'options masquees par le module dans le delta', () => {
  const opts = [S7, S8, S8 + ' encore', 'non'], o = retour('BC-02', question(opts));
  const delta = [{ op: 'question', cle: 'eos_diagnostic', question_id: 'Q-FICTIF-01', texte: LIB, reponses: o.resultat.reponses }];
  const r = RECOPIE.controler({ resultats_initial: [{ competence: 'eos', capacite: 'eos.consulter', cc2: o }], resultats_complement: [], passages_meta: [], messages_joueur: ['question fictive'], reponse_brute: 'Dis-moi où ça part.', sortie: { statut: 'ok', reponse_fanzone: { type: 'question', reponse: 'Dis-moi où ça part.' }, delta, journal: {} } });
  assert.strictEqual(r.decision, 'delta_traite');
  assert.strictEqual(r.sortie.delta[0].reponses.filter(z => z.reponse === RECOPIE.LIBELLE_FIXE).length, relever('BC-02', o).question.options_8_mots_ou_plus);
});
const CAUSE = { cause: 'CA-FICTIF', libelle: 'Le zorglub violet hésite devant le lampion avant de repartir', etat_cause: 'renforcee', hypothese_prudente: false };
const EX = { ...CAUSE, action: 'exercice', exercice: { id: 'EX-PUT-97', nom: 'La ronde des sept lampions autour du zorglub endormi', variante: 'standard', historique: 'jamais essayé' }, autres_candidats: 1 };
const FICHE = { consigne: 'Pose sept lampions en rond puis fais rouler le zorglub vers chacun', dispositif: 'un tapis couvert de lampions', critere_reussite: 'cinq zorglubs sur sept', variante_facile: 'trois lampions', variante_difficile: 'un œil fermé', lieu: ['maison'], duree_min: 5 };
t('R-05 exercice : identifiants, huit champs remplis, aucun texte', () => { const x = relever('BC-04', retour('BC-04', EX, FICHE)); assert.deepStrictEqual([x.action, x.cause, x.exercice.id, x.exercice.variante, x.autres_candidats], ['exercice', 'CA-FICTIF', 'EX-PUT-97', 'standard', 1]); assert.strictEqual(x.prescriptions[0].champs_remplis.length, 8); assert.deepStrictEqual(x.sources.map(z => z.id), ['CA-FICTIF', 'EX-PUT-97']); muet(x); });
t('R-06 explication, silence, sans_cause, liste, refus, panne : classes, aucun texte', () => {
  const a = relever('BC-05', retour('BC-05', { ...CAUSE, action: 'explication', leviers: ['LV_FICTIF'], exercice_disponible: true })); assert.deepStrictEqual([a.action, a.leviers, a.comptes.prescriptions], ['explication', ['LV_FICTIF'], 0]);
  for (const [id, action] of [['BC-01', 'silence'], ['BC-06', 'sans_cause']]) { const x = relever(id, retour(id, { action, motif: 'motif zorglub' })); assert.deepStrictEqual([x.statut, x.action, x.manques, x.comptes.sources], ['vide', action, [action], 0]); muet(x); }
  const l = relever('BC-12', sortie(lu('BC-12'), [{ r: [{ exercice_id: 'EX-PUT-97', libelle: EX.exercice.nom, rang: 1, fiche: FICHE }] }])); assert.deepStrictEqual(l.liste, [{ id: 'EX-PUT-97', rang: 1 }]); muet(l);
  const f = relever('BC-09', sortie(lu('BC-09'), [{}])); assert.deepStrictEqual([f.statut, f.manques, f.trace.etape], ['refus', ['intention_invalide'], 'contrat']);
  const p = relever('BC-14', sortie(lu('BC-14'), [{ error: { message: 'function zorglub does not exist' } }])); assert.deepStrictEqual([p.statut, p.trace.erreur_presente, p.comptes.sources], ['indisponible', true, 0]); muet(p); muet(a);
});
t('R-07 retour hostile : texte place dans les champs releves, rien ne sort', () => {
  const T = 'zorglub', x = relever('BC-02 ' + T, { capacite: T, statut: T, manques: [T], couverture: T, trace: { etape: T, erreur: T, appels_llm: T }, sources: [{ id: T + ' x', publique: T, restitution_autorisee: T, champs: [T + ' x'], ['Cle ' + T]: 1 }, T], prescriptions: [{ id: T, nom: T }], resultat: { action: 'question', question_id: T, questions_restantes: T, libelle: T, reponses: [{ reponse: T, causes: [T] }, T], cause: T, etat_cause: T, hypothese_prudente: T, exercice: { id: T, variante: T }, leviers: [T], ['Cle ' + T]: 1 } });
  muet(x);
  for (const v of [null, undefined, T, [T]]) muet(relever('BC-02', v));
});
t('R-08 texte recopie hors conteneur : compte', () => { const o = retour('BC-02', question([S8])); assert.strictEqual(relever('BC-02', { ...o, actions: [S8] }).chaines_hors_conteneurs_avec_suite_de_8, 1); });
t('R-09 releve pur : entree non modifiee, resultat deterministe', () => { const o = retour('BC-04', EX, FICHE), avant = JSON.stringify(o); assert.deepStrictEqual(relever('BC-04', o), relever('BC-04', o)); assert.strictEqual(JSON.stringify(o), avant); });

// ---- comptage sur sources, graphe invente ----
t('C-01 comptage : liens departage valides groupes par option, plus options sans cause ; lien retire exclu', () => {
  const noeuds = [{ id: 'Q-FICTIF-01', type: 'question', statut: 'valide', libelle: LIB, attributs: { reponses_sans_cause: [S8 + ' sans'] } }, { id: 'PUT-97', type: 'symptome', statut: 'valide', attributs: { question_entree: 'Q-FICTIF-01' } }];
  const lien = (reponse, statut) => ({ source: 'Q-FICTIF-01', type: 'departage', statut, condition: { reponse } });
  const x = compter(noeuds, [lien(S8, 'valide'), lien(S8, 'valide'), lien(S7, 'valide'), lien(S8 + ' retire', 'retire')]);
  assert.deepStrictEqual([x.total.options, x.total.options_8_mots_ou_plus, x.questions[0].dont_avec_cause, x.questions[0].dont_sans_cause, x.total.symptomes_dont_la_question_d_entree_a_une_option_longue], [3, 2, 1, 1, 1]);
  muet(x);
});

// ---- BC-14 : booleen de chaine et classe fermee d'erreur ----
const ABSENTE = 'function public.nils_banc_fonction_absente(unknown) does not exist';   // forme du message n8n supposee, non verifiee
t('R-10 chaine commencant par banc et classe d\'erreur simulation ou autre, sans texte', () => {
  const s = relever('BC-14', sortie(lu('BC-14'), [{ error: { message: ABSENTE } }]));
  assert.deepStrictEqual([s.statut, s.trace.erreur_classe, s.trace.chaine_commence_par_banc], ['indisponible', 'simulation', true]);
  const a = relever('BC-14', sortie(lu('BC-14'), [{ error: { message: 'connect ECONNREFUSED zorglub' } }])); assert.strictEqual(a.trace.erreur_classe, 'autre'); muet(a);
  const n = relever('BC-02', retour('BC-02', question(['non']))); assert.deepStrictEqual([n.trace.erreur_classe, n.trace.chaine_commence_par_banc], [null, true]);
  const h = relever('BC-14', { trace: { chaine: ['zorglub', 'banc'], erreur: { message: ABSENTE } } }); assert.deepStrictEqual([h.trace.erreur_classe, h.trace.chaine_commence_par_banc], ['autre', false]); muet(h);
  assert.ok(!JSON.stringify(s).includes('fonction_absente'));
});

// ---- GR-D3-REL : membre (E-1) et observations par prescription (E-2). Criteres C-01 a C-10 de GR-D3-LEC §2.3, corriges par QUALYS (GR-D3-STAT). Donnees inventees. ----
// Ces attendus portent sur le releve seul : ils ne jugent aucun cas du banc.
const SEIZE = ['consigne', 'critere_reussite', 'dispositif', 'duree_min', 'historique', 'id', 'liberte', 'lieu', 'materiel', 'niveau', 'nom', 'rang', 'source', 'variante_choisie', 'variante_difficile', 'variante_facile'];
const FICHE_C = { ...FICHE, materiel_texte: 'un seau de lampions et deux zorglubs', niveau: ['debutant'] };
const SORTIE_EX = () => retour('BC-04', EX, FICHE_C);
const avecPresc = champs => { const o = SORTIE_EX(); return { ...o, prescriptions: [{ ...o.prescriptions[0], ...champs }] }; };
const premiere = o => relever('BC-04', o).prescriptions[0];
const obs = p => [p.element, p.cles, p.cles_hors_liste, p.valeurs_hors_forme];

t('REL C-01 sortie de « Sortie », fiche complete : seize cles, rien hors liste ni hors forme, membre absent', () => {
  const x = relever('BC-04', SORTIE_EX());
  assert.deepStrictEqual([x.prescriptions_type, x.membre, x.prescriptions.length], ['tableau', 'absent', 1]);
  assert.deepStrictEqual(obs(x.prescriptions[0]), ['objet', SEIZE, 0, []]);
  assert.deepStrictEqual([x.prescriptions[0].id, x.prescriptions[0].champs_remplis.length], ['EX-PUT-97', 8]);
  muet(x);
});
t('REL C-02 eos.exercices : deux fiches, materiel en liste et fiche partielle, aucun ecart releve', () => {
  const rang = (n, fiche) => ({ exercice_id: 'EX-PUT-9' + n, libelle: EX.exercice.nom, rang: n - 6, historique: 'jamais essayé', variante: 'standard', fiche });
  const o = sortie(lu('BC-12'), [{ r: [rang(7, { ...FICHE, materiel: ['tees', 'miroir'], niveau: ['intermediaire', 'confirme'] }), rang(8, { consigne: FICHE.consigne })] }]);
  assert.deepStrictEqual([o.prescriptions[0].materiel, o.prescriptions[1].materiel, o.prescriptions[1].lieu], [['tees', 'miroir'], null, null]);
  const x = relever('BC-12', o);
  assert.deepStrictEqual([x.prescriptions_type, x.membre, x.prescriptions.map(obs)], ['tableau', 'absent', [['objet', SEIZE, 0, []], ['objet', SEIZE, 0, []]]]);
  muet(x);
});
t('REL C-03 cle ajoutee : comptee, jamais rendue (phrase, mot unique, noms speciaux)', () => {
  for (const k of [S8, 'zorglub', 'lampion_gauche', 'constructor', 'toString']) {
    const x = relever('BC-04', avecPresc({ [k]: 'x' }));
    assert.deepStrictEqual(obs(x.prescriptions[0]), ['objet', SEIZE, 1, []], k); muet(x); assert.ok(!JSON.stringify(x.prescriptions).includes(k), k);
  }
  assert.strictEqual(premiere(avecPresc({ [S8]: 1, zorglub: 2 })).cles_hors_liste, 2);
});
t('REL C-04 texte sous une cle non textuelle : cle hors forme, aucun texte', () => {
  const essais = [...['liberte', 'source', 'historique', 'variante_choisie', 'niveau', 'lieu', 'rang', 'duree_min'].map(k => [k, S8]), ['lieu', [S8]], ['lieu', ['maison', S8]], ['niveau', [S8]], ['materiel', [S8]], ['materiel', ['tees', S8]], ['id', S8], ['nom', 5], ['consigne', [S8]]];
  for (const [k, v] of essais) { const x = relever('BC-04', avecPresc({ [k]: v })); assert.deepStrictEqual(obs(x.prescriptions[0]), ['objet', SEIZE, 0, [k]], k); muet(x); }
});
t('REL C-04 liberte et source : nul ou absent hors forme ; les quatorze autres admis nuls ou absents', () => {
  const nuls = Object.fromEntries(SEIZE.map(k => [k, null]));
  assert.deepStrictEqual(obs(premiere({ prescriptions: [nuls] })), ['objet', SEIZE, 0, ['liberte', 'source']]);
  assert.deepStrictEqual(obs(premiere({ prescriptions: [{}] })), ['objet', [], 0, ['liberte', 'source']]);
});
t('REL C-04 bis materiel en chaine portant une sentinelle : cle admise, aucune valeur hors forme, sentinelle absente', () => {
  const o = avecPresc({ materiel: S8 }), x = relever('BC-04', o);
  assert.ok(x.prescriptions[0].cles.includes('materiel'));
  assert.deepStrictEqual(obs(x.prescriptions[0]), ['objet', SEIZE, 0, []]); muet(x);
});
t('REL C-05 objet imbrique a cle textuelle sous consigne puis materiel : hors forme, aucun texte', () => {
  for (const [k, v] of [['consigne', { [S8]: 'x' }], ['materiel', { [S8]: S8 }], ['materiel', [{ [S8]: 1 }]]]) { const x = relever('BC-04', avecPresc({ [k]: v })); assert.deepStrictEqual(obs(x.prescriptions[0]), ['objet', SEIZE, 0, [k]], k); muet(x); }
});
t('REL C-06 element non objet ; prescriptions non tableau', () => {
  for (const e of [S8, [S8], [{ nom: S8 }], 7, null]) { const x = relever('BC-04', { ...SORTIE_EX(), prescriptions: [e] }); assert.deepStrictEqual([x.prescriptions_type, obs(x.prescriptions[0])], ['tableau', ['non_conforme', [], 0, []]]); muet(x); }
  for (const [v, type] of [[{ [S8]: S8 }, 'object'], [S8, 'string'], [null, 'nul'], [undefined, 'absent']]) { const x = relever('BC-04', { ...SORTIE_EX(), prescriptions: v }); assert.deepStrictEqual([x.prescriptions_type, x.prescriptions, x.comptes.prescriptions], [type, [], 0]); muet(x); }
});
t('REL C-07 les cinq chaines de historique admises ; variante d\'un caractere hors forme', () => {
  const cinq = ['acquis (2 derniers résultats réussis)', 'réussi une fois, à confirmer', 'en cours, critère pas encore atteint', 'déjà offert, pas de résultat', 'jamais essayé'];
  for (const h of cinq) {
    assert.deepStrictEqual(premiere(avecPresc({ historique: h })).valeurs_hors_forme, [], h);
    for (const v of [h.slice(0, -1), h + ' ', h.replace(/[éè]/, 'e'), 'X' + h.slice(1)]) { assert.notStrictEqual(v, h); assert.deepStrictEqual(premiere(avecPresc({ historique: v })).valeurs_hors_forme, ['historique'], v); }
  }
});
const HEXA = 'a1b2c3d4'.repeat(8), PIL = 'pilote-zz-fictif';
const dansTrace = (champs, o = SORTIE_EX()) => ({ ...o, trace: { ...o.trace, ...champs } });
const dansResultat = champs => { const o = SORTIE_EX(); return { ...o, resultat: { ...o.resultat, ...champs } }; };
t('REL C-08 membre banc- en trace et en profondeur dans resultat : banc, valeur non rendue', () => {
  for (const o of [dansTrace({ membre_id: 'banc-gr-q' }), dansResultat({ a: { b: [{ membre: 'banc-gr-q' }] } }), dansResultat({ a: { b: [['vu : banc-gr-q']] } }), dansResultat({ a: [{ 'banc-gr-q': 1 }] })]) {
    const x = relever('BC-04', o); assert.strictEqual(x.membre, 'banc'); assert.ok(!JSON.stringify(x).includes('banc-gr-q')); muet(x);
  }
  assert.strictEqual(relever('BC-04', dansTrace({ membre_id: null })).membre, 'absent');
  assert.strictEqual(relever('BC-04', dansTrace({ note: HEXA.slice(0, 63) })).membre, 'absent');
});
t('REL C-09 membre pilote, vide, objet, hexadecimal, jeton en nom de cle, melange : autre, valeur non rendue', () => {
  const MAJ = HEXA.toUpperCase();
  const essais = {
    pilote: dansTrace({ membre_id: PIL }), vide: dansTrace({ membre_id: '' }), objet: dansTrace({ membre_id: { zorglub: 1 } }), nombre: dansTrace({ membre: 12 }),
    cle_en_majuscules: dansTrace({ MEMBRE_ID: 'zorglub' }), cle_composee: dansResultat({ a: [{ idMembreEos: 'zorglub' }] }), banc_non_exact: dansTrace({ membre_id: 'banc-gr-q zorglub' }), banc_en_majuscules: dansTrace({ membre_id: 'BANC-GR-Q' }),
    hexa_en_erreur: dansTrace({ erreur: 'zorglub ' + HEXA + ' lampion' }), hexa_plus_long: dansTrace({ erreur: HEXA + 'ff' }), hexa_valeur_majuscules: dansTrace({ erreur: MAJ }),
    pilote_en_cle: dansResultat({ [PIL]: 1 }), pilote_en_chaine: dansTrace({ erreur: 'refus de ' + PIL }),
    melange: dansResultat({ a: PIL, membre: 'banc-gr-q' }), melange_hexa: dansTrace({ membre_id: 'banc-gr-q', note: HEXA }),
    hexa_en_cle: dansResultat({ [HEXA]: 1 }), hexa_en_cle_majuscules: dansResultat({ [MAJ]: 1 }), hexa_en_cle_profonde: dansTrace({ a: [{ [MAJ]: null }] }), hexa_en_cle_de_prescription: avecPresc({ [HEXA]: 1 }),
    retour_non_conforme: PIL, retour_en_tableau: [{ membre_id: PIL }],
  };
  for (const [nom, o] of Object.entries(essais)) {
    const x = relever('BC-04', o), s = JSON.stringify(x).toLowerCase();
    assert.strictEqual(x.membre, 'autre', nom); assert.ok(!s.includes('pilote') && !s.includes(HEXA.slice(0, 32)) && !s.includes('banc-gr-q'), nom); muet(x);
  }
});
t('REL C-09 bis jeton pilote puis jeton banc- en majuscules : champs de forme identifiant et trace.erreur : autre, non_conforme, valeur non rendue', () => {
  const champs = {
    question_id: [v => dansResultat({ action: 'question', question_id: v }), x => x.question.question_id],
    causes_d_option: [v => dansResultat({ action: 'question', reponses: [{ reponse: 'non', causes: [v] }] }), x => x.question.causes_par_option[0].causes[0]],
    cause: [v => dansResultat({ cause: v }), x => x.cause],
    exercice_id: [v => dansResultat({ exercice: { id: v } }), x => x.exercice.id],
    liste_id: [v => ({ ...SORTIE_EX(), resultat: [{ exercice_id: v, rang: 1 }] }), x => x.liste[0].id],
    prescription_id: [v => avecPresc({ id: v }), x => x.prescriptions[0].id],
    source_id: [v => { const o = SORTIE_EX(); return { ...o, sources: [{ ...o.sources[0], id: v }] }; }, x => x.sources[0].id],
    trace_erreur: [v => dansTrace({ erreur: 'refus de ' + v }), null],   // aucun champ ne rend la valeur de trace.erreur
  };
  for (const jeton of ['XX-PILOTE-YY', 'XX-BANC-YY']) for (const [nom, [poser, rendu]] of Object.entries(champs)) {
    const x = relever('BC-04', poser(jeton)), s = JSON.stringify(x).toLowerCase(), quoi = nom + ' ' + jeton;
    assert.strictEqual(x.membre, 'autre', quoi);
    if (rendu) assert.strictEqual(rendu(x), 'non_conforme', quoi);
    assert.ok(!s.includes('pilote') && !s.includes('banc-'), quoi); muet(x);
  }
});
t('REL C-10 entrees hostiles : aucun texte, aucune exception, entree non modifiee, resultat identique', () => {
  const T = 'zorglub';
  const hostiles = [
    { capacite: T, statut: T, manques: [T], couverture: T, trace: { etape: T, erreur: T, appels_llm: T }, sources: [{ id: T + ' x', publique: T, restitution_autorisee: T, champs: [T + ' x'], ['Cle ' + T]: 1 }, T], prescriptions: [{ id: T, nom: T }], resultat: { action: 'question', question_id: T, questions_restantes: T, libelle: T, reponses: [{ reponse: T, causes: [T] }, T], cause: T, etat_cause: T, hypothese_prudente: T, exercice: { id: T, variante: T }, leviers: [T], ['Cle ' + T]: 1 } },
    { prescriptions: [null, 5, T, [T], { id: T, nom: { [T]: T }, lieu: [T], [T + ' x']: T }, JSON.parse('{"__proto__":"zorglub","constructor":"zorglub","hasOwnProperty":"zorglub"}')] },
    {}, null, undefined, T, [T], 0,
  ];
  for (const o of hostiles) { const avant = JSON.stringify(o), x = relever('BC-02', o); muet(x); assert.deepStrictEqual(relever('BC-02', o), x); assert.strictEqual(JSON.stringify(o), avant); }
  assert.deepStrictEqual(obs(relever('BC-02', hostiles[1]).prescriptions[5]), ['objet', [], 3, ['liberte', 'source']]);
});

// ---- chemin complet hors ligne : appelant de reference, banc candidat, copie d'« Appels », noeuds de C8. Donnees inventees. ----
const REF_F = path.join(D3, '..', '..', 'K2', 'campagnes', 'workflow_appelant_campagne.json');
const APPELS_F = 'C:\\NILS\\apports\\APPELS\\lecture_20261203T010551466Z\\QsgMYbHgIoSNeYG2.json';
const CAND_F = path.join(D3, 'candidat_banc_emplacement_modifier.json');
const EMPL_F = path.join(D3, '..', '..', '..', 'engine', 'conducteur', 'V04_2R_RC', 'candidat', 'emplacement_7DOJzipKe6FNqAPJ_modifier.json');
const GARDES_F = path.join(D3, '..', '..', '..', 'outils', 'n8n_acces_commun.ps1');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const REF = json(REF_F), APPELS = json(APPELS_F), CAND = json(CAND_F);
const noeud = (wf, nom) => { const n = wf.nodes.find(z => z.name === nom); assert.ok(n, 'noeud absent : ' + nom); return n; };
const copie = v => JSON.parse(JSON.stringify(v));
const jouer = (wf, nom, items, autres = {}) => new Function('$input', '$', noeud(wf, nom).parameters.jsCode)({ first: () => items[0], all: () => items },
  n => { if (!(n in autres)) throw new Error('noeud non fourni : ' + n); return { first: () => autres[n][0], all: () => autres[n] }; });
const PAR = 'Paramètres (à renseigner par Kris)', EMPL = '7DOJzipKe6FNqAPJ';
const FICHE_I = FICHE;
const rangees = id => ({ 'BC-02': [{ r: question([S8, 'non']) }], 'BC-04': [{ r: EX, fiche: FICHE_I }], 'BC-12': [{ r: [{ exercice_id: 'EX-PUT-97', libelle: EX.exercice.nom, rang: 1, fiche: FICHE_I }] }],
  'BC-06': [{ r: { action: 'sans_cause' } }], 'BC-13': [{ r: [] }], 'BC-14': [{ error: { message: ABSENTE } }] }[id] || [{ r: { action: 'silence' } }]);   // eos.exercices : r est une liste

function parAppels(entree, c8) {
  const e = [{ json: copie(entree) }];
  const prep = jouer(APPELS, 'Préparer les appels', e);
  const cible = jouer(APPELS, 'Cible mémoire (E1)', prep, { 'Appels du conducteur': e });
  assert.strictEqual(cible.length, 1);
  const tr = jouer(APPELS, 'Temps restant', cible);
  assert.deepStrictEqual([tr[0].json.sauter, tr[0].json.bloque], [false, null]);
  const cc1 = copie(jouer(APPELS, 'CC-1', tr)[0].json);
  const rep = copie(c8(cc1));
  const lue = jouer(APPELS, 'Lire la réponse', [{ json: rep }], { 'Temps restant': tr });
  return { sortie: copie(jouer(APPELS, 'Résultats', lue)[0].json), cc1, rep, cible: tr[0].json.workflow_id };
}
function banc(entreeConducteur, c8) {
  const prep = jouer(CAND, 'Preparer le cas', [{ json: copie(entreeConducteur) }]);
  assert.strictEqual(prep.length, 1);
  const appele = Array.isArray(prep[0].json.appels);
  const a = appele ? parAppels(prep[0].json, c8) : null;
  const fin = jouer(CAND, 'Rendre le releve', appele ? [{ json: a.sortie }] : prep, { 'Preparer le cas': prep });
  return { prep: prep[0].json, a, fin: copie(fin[0].json) };
}
function appelant(message, conducteur) {
  const par = jouer(REF, PAR, []);
  Object.assign(par[0].json, { conducteur_id: EMPL, table_registre_id: 'TableFictive0001', campagnes_ouvertes: ['CAMP-QR-02'], ouvert_jusqu_au: new Date(Date.now() + 600000).toISOString() });
  const corps = { campagne: 'CAMP-QR-02', enveloppe: 'ENV-QUALYS', go_ref: 'GO_CAMP_FICTIF', profil: 'eteint', session_id: 'camp-fictif-d3', tour_id: 1, message, session: {}, historique: [] };
  const garde = jouer(REF, 'Garde campagne', [], { 'Webhook campagne': [{ json: { body: corps } }], [PAR]: par });
  assert.strictEqual(garde[0].json.ok, true, garde[0].json.reponse && garde[0].json.reponse.refus);
  const tarifs = [{ json: { motif: 'gpt-6.2-sol', entree: 1, sortie: 1, cache_lecture: 0, cache_ecriture: 1 } }];
  const pre = jouer(REF, "Préparer l'appel", tarifs, { [PAR]: par, 'Garde campagne': garde, 'Lire registre': [{ json: {} }] });
  assert.strictEqual(pre[0].json.ok, true);
  const ent = jouer(REF, 'Entrée du conducteur', [], { "Préparer l'appel": pre });
  assert.strictEqual(ent.length, 1);
  const rendu = conducteur(copie(ent[0].json));
  const mes = jouer(REF, 'Mesurer', [{ json: rendu }], { "Préparer l'appel": pre, 'Garde campagne': garde });
  return { entree: copie(ent[0].json), reponse: copie(mes[0].json.reponse), ligne: copie(mes[0].json.ligne) };
}
function tour(id, repondre) {
  let b = null, appels = 0;
  const x = appelant(id, e => { b = banc(e, cc1 => { appels++; return repondre ? repondre(cc1) : sortie(lire(cc1), rangees(id)); }); return b.fin; });
  return { ...x, b, appels, banc_d3: x.reponse.traces_v04.banc_d3 };
}
const EXEC = CAS.filter(c => c.executable_en_ligne !== false);

t('F-00 references : appelant 132ea866 et copie d\'« Appels » b84cd50c', () => { assert.ok(sha(REF_F).startsWith('132ea866')); assert.strictEqual(sha(APPELS_F), 'b84cd50c9a5872e463d077bfd4c76dd12ad638cc0ec851319c6345b616e733d9'); });
t('F-01 cible : parametre conducteur_id (livre inexploitable), lu par le seul appel de sous-workflow', () => {
  assert.strictEqual(jouer(REF, PAR, [])[0].json.conducteur_id, 'A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE');
  const e = REF.nodes.filter(n => n.type === 'n8n-nodes-base.executeWorkflow'); assert.strictEqual(e.length, 1);
  assert.ok(e[0].parameters.workflowId.value.includes('.first().json.conducteur_id'));
});
t('F-02 le champ message porte BC-nn jusqu\'a la cible, chaine = [banc]', () => { for (const c of CAS) { const x = tour(c.id); assert.deepStrictEqual([x.entree.message, x.entree.chaine], [c.id, ['banc']]); } });
t('F-03 un declenchement : un appel d\'« Appels », un appel de C8 ; BC-10 : aucun', () => { for (const c of CAS) assert.strictEqual(tour(c.id).appels, c.id === 'BC-10' ? 0 : 1, c.id); assert.strictEqual(noeud(REF, 'Conducteur visé (candidat v0.4.1)').parameters.mode, 'once'); assert.ok(REF.nodes.every(n => !n.retryOnFail)); });
t('F-04 « Mesurer » rend le releve tel quel, cout nul et connu, sans anomalie', () => {
  for (const c of CAS) {
    const x = tour(c.id), r = x.reponse;
    assert.deepStrictEqual(r.traces_v04, x.b.fin.traces.v04, c.id);
    assert.deepStrictEqual([r.ok, r.erreur, r.refus, r.cout.total_usd, r.cout.inconnu_n, r.anomalies, r.texte], [true, null, undefined, 0, 0, [], ''], c.id);
    assert.deepStrictEqual([r.statut, r.traces_v04.version, r.traces_v04.drapeaux.actifs, r.traces_v04.drapeaux.erreurs], [c.id === 'BC-10' ? 'refus' : 'ok', 'nils.banc.gr-d3@1', [], []], c.id);
  }
});
t('F-05 appelant, registre et reponse sans texte du graphe', () => { for (const id of ['BC-02', 'BC-04', 'BC-12']) { const x = tour(id); muet(x.reponse); muet(x.ligne); muet(x.b.fin); assert.ok(x.banc_d3.releve.comptes.sources > 0); } });
t('A-01 « Appels » transmet chaine[0] = banc, membre, parametres (causes [], null, absentes) et cible C8', () => {
  for (const c of EXEC) {
    const { a } = tour(c.id).b;
    assert.strictEqual(a.cible, 'C8GrPyxjt2ZQcyGs', c.id);
    assert.deepStrictEqual(a.cc1.chaine, ['banc', 'conducteur'], c.id);
    assert.deepStrictEqual([a.cc1.v, a.cc1.capacite, a.cc1.requete_id, a.cc1.joueur], [1, c.appel.capacite, c.appel.requete_id + ':1', c.appel.joueur], c.id);
    assert.deepStrictEqual(a.cc1.parametres, c.appel.parametres, c.id);
    assert.strictEqual(a.cc1.simulation, c.appel.simulation, c.id);
    assert.deepStrictEqual([lire(a.cc1).params, lire(a.cc1).motifs, lire(a.cc1).simulation], [lu(c.id).params, lu(c.id).motifs, lu(c.id).simulation], c.id);
  }
  assert.deepStrictEqual(tour('BC-06').b.a.cc1.parametres.causes, []);
});
t('A-02 « Appels » rend cc2 entier : sources et trace inchangees', () => { for (const id of ['BC-02', 'BC-04', 'BC-12', 'BC-09']) { const { a } = tour(id).b; assert.deepStrictEqual([a.sortie.resultats.length, a.sortie.resultats[0].cc2], [1, a.rep], id); } assert.ok(tour('BC-04').b.a.sortie.resultats[0].cc2.sources.length === 2); });
t('A-03 BC-14 de bout en bout : simulation en objet vers « Appels », en chaine vers C8, releve simulation', () => {
  const x = tour('BC-14');
  assert.deepStrictEqual([x.b.prep.simulation, x.b.a.cc1.simulation], [{ eos: 'indisponible' }, 'indisponible']);
  assert.deepStrictEqual([x.banc_d3.releve.statut, x.banc_d3.releve.trace.erreur_classe, x.banc_d3.releve.trace.chaine_commence_par_banc], ['indisponible', 'simulation', true]);
});
t('A-04 sortie de C8 en erreur ou absente : aucun texte, classe fermee', () => {
  const x = tour('BC-02', () => ({ error: 'zorglub : sous-workflow refuse' }));
  assert.deepStrictEqual([x.banc_d3.releve.statut, x.banc_d3.releve.manques, x.banc_d3.releve.comptes.sources], ['indisponible', ['non_conforme'], 0]); muet(x.reponse);
});

// ---- candidat de banc ----
t('W-01 seules BC-01 a BC-14 admises ; autre valeur : refus sans appel', () => {
  for (const m of ['BC-00', 'BC-15', 'BR-1', 'bc-01', 'BC-01 ', ' BC-01', 'BC-01\nzorglub', 'zorglub', '', null, undefined, 1, ['BC-01'], { a: 1 }]) {
    const b = banc({ message: m, chaine: ['banc'] }, () => { throw new Error('appel emis'); });
    assert.deepStrictEqual([b.a, b.fin.statut, b.fin.traces.v04.banc_d3], [null, 'refus', { cas: null, appel_emis: false, refus: 'valeur_non_admise', resultats: 0, releve: null }], String(m)); muet(b.fin);
  }
  assert.strictEqual(tour('BC-10').banc_d3.refus, 'cas_non_executable_en_ligne');
});
t('W-02 enveloppes embarquees egales a cas_banc.json ; ni BC-10 ni membre pilote hors du motif de detection', () => {
  const code = noeud(CAND, 'Preparer le cas').parameters.jsCode;
  const embarques = new Function(code.slice(code.indexOf('const CAS = {'), code.indexOf('const NON_EXECUTABLES')) + 'return CAS;')();
  assert.deepStrictEqual(Object.keys(embarques), EXEC.map(c => c.id));
  for (const c of EXEC) assert.deepStrictEqual(embarques[c.id], c.appel, c.id);
  const c = copie(CAND), p = noeud(c, 'Rendre le releve').parameters, REP = '// ---- fin de releve_banc.js ----';
  assert.strictEqual(p.jsCode.split(REP).length, 2, 'repere unique');
  const i = p.jsCode.indexOf(REP), rel = p.jsCode.slice(0, i);
  assert.strictEqual(rel, fs.readFileSync(path.join(D3, 'releve_banc.js'), 'utf8').replace(/\r\n/g, '\n'));
  const lignes = rel.split('\n').filter(l => /pilote/i.test(l.replace(/\bJETON_PILOTE\b/g, '')));
  assert.deepStrictEqual(lignes, ['const JETON_PILOTE = /(^|[^A-Za-z0-9])pilote-[a-z0-9]/i;']);
  assert.ok(!/pilote-[a-z0-9]/i.test(rel) && !/[0-9a-f]{64}/i.test(rel));
  p.jsCode = p.jsCode.slice(i);
  const reste = JSON.stringify(c);
  assert.ok(!/pilote/i.test(reste) && !/[0-9a-f]{64}/i.test(reste));
});
t('W-03 le noeud de releve recopie releve_banc.js a l\'identique', () => assert.ok(noeud(CAND, 'Rendre le releve').parameters.jsCode.startsWith(fs.readFileSync(path.join(D3, 'releve_banc.js'), 'utf8').replace(/\r\n/g, '\n'))));
t('W-04 inactif, sans modele, sans credential, un seul appel vers « Appels », reglages de l\'emplacement', () => {
  assert.strictEqual(CAND.active, false);
  assert.deepStrictEqual(CAND.nodes.map(n => n.type.replace('n8n-nodes-base.', '')).sort(), ['code', 'code', 'executeWorkflow', 'executeWorkflowTrigger', 'if']);
  assert.ok(CAND.nodes.every(n => !n.credentials));
  assert.strictEqual(noeud(CAND, 'Appels (banc)').parameters.workflowId.value, APPELS.id);
  const empl = json(EMPL_F); assert.deepStrictEqual(CAND.settings, empl.settings); assert.strictEqual(CAND.name, empl.name);
  for (const [de, v] of Object.entries(CAND.connections)) { noeud(CAND, de); for (const s of v.main) for (const l of s) noeud(CAND, l.node); }
});
t('W-05 gardes de n8n_acces relues (lecture statique, outil non execute) : types, fragments, motifs, reglages', () => {
  const g = fs.readFileSync(GARDES_F, 'utf8');
  const liste = nom => { const m = g.match(new RegExp('^\\$script:' + nom + ' = @\\((.*)\\)\\s*$', 'm')); assert.ok(m, nom); return [...m[1].matchAll(/'([^']*)'/g)].map(z => z[1]); };
  const types = liste('TypesAdmis'), fragments = liste('FragmentsInterdits');
  assert.ok(types.length > 5 && fragments.length === 5);
  const motifs = [/\brequire\s*\(/i, /\bimport\s*\(/i, /\bfetch\s*\(/i, /\beval\s*\(/i];
  const textes = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(textes) : [];
  for (const n of CAND.nodes) {
    assert.ok(types.includes(n.type.replace('n8n-nodes-base.', '')), n.name);
    for (const s of textes(n.parameters)) { for (const f of fragments) assert.ok(!s.toLowerCase().includes(f), n.name + ' ' + f); for (const m of motifs) assert.ok(!m.test(s), n.name + ' ' + m); }
  }
  assert.strictEqual(new Set(CAND.nodes.map(n => n.name)).size, CAND.nodes.length);
  assert.ok(CAND.name.startsWith('NILS ENGINE \u2014 '));
  const s = CAND.settings; assert.deepStrictEqual([s.availableInMCP, s.saveDataSuccessExecution, s.saveDataErrorExecution, s.saveManualExecutions, s.errorWorkflow], [false, 'all', 'all', true, undefined]);
  assert.notStrictEqual(s.callerPolicy, 'any'); assert.ok(!CAND.pinData && !CAND.staticData); assert.ok(fs.statSync(CAND_F).size < 2097152);
});

t('REL C-11 candidat : hors la copie du releve, identique a la version 1AE26B01 ; releve execute egal a releve_banc.js', () => {
  const c = copie(CAND), p = noeud(c, 'Rendre le releve').parameters, i = p.jsCode.indexOf('// ---- fin de releve_banc.js ----');
  assert.strictEqual(p.jsCode.slice(0, i), fs.readFileSync(path.join(D3, 'releve_banc.js'), 'utf8').replace(/\r\n/g, '\n'));
  p.jsCode = p.jsCode.slice(i);
  // empreinte calculee sur la version 1AE26B01 reduite de la meme facon, avant modification
  assert.strictEqual(crypto.createHash('sha256').update(JSON.stringify(c)).digest('hex'), 'a2e7c0fca46420d073f095d64e22c93b8a25796ab724a036dfad24d66ccc24dc');
  for (const id of ['BC-02', 'BC-04', 'BC-12', 'BC-09', 'BC-14']) { const x = tour(id), r = x.banc_d3.releve; assert.deepStrictEqual(r, copie(relever(id, x.b.a.sortie.resultats[0].cc2)), id); assert.deepStrictEqual([r.membre, r.prescriptions_type], ['absent', 'tableau'], id); }
  assert.deepStrictEqual(obs(tour('BC-04').banc_d3.releve.prescriptions[0]), ['objet', SEIZE, 0, []]);
});

// ---- reperes de la copie d'« Appels » (une ligne de JSON : numeros de ligne internes au code du noeud) ----
for (const [nom, motif] of [['Préparer les appels', 'const banc = '], ['Préparer les appels', 'const chaine = '], ['Préparer les appels', 'base.simulation = '], ['Préparer les appels', 'else cc1 = { ...base, joueur'], ['Préparer les appels', 'eos: 12000'], ['Temps restant', 'sauter:'], ['Lire la réponse', 'const cc2 = invalide'], ['Lire la réponse', ': r;'], ['Résultats', 'resultats: items']]) {
  const l = noeud(APPELS, nom).parameters.jsCode.split('\n'); console.log('REPERE ' + nom + ' / ' + motif.trim() + ' : ligne(s) ' + l.map((x, i) => (x.includes(motif) ? i + 1 : 0)).filter(Boolean).join(','));
}
console.log('REGLAGES « Appels » ' + JSON.stringify(APPELS.settings));

// ---- intégrité des objets lus ----
console.log('SHA lire_appel_cc1.js ' + sha(path.join(N, 'lire_appel_cc1.js')));
console.log('SHA sortie_cc2.js     ' + sha(path.join(N, 'sortie_cc2.js')));
for (const f of ['cas_banc.json', 'releve_banc.js', 'candidat_banc_emplacement_modifier.json', 'comptage_options_sources.js', path.join('tests', 'run_tests_d3.js')]) console.log('SHA ' + f + ' ' + sha(path.join(D3, f)));
console.log(`\n${ok} réussis, ${ko} échecs`);
process.exitCode = ko ? 1 : 0;
