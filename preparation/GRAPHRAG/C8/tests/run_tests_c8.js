// Tests de développement (DEVOS) des deux codes modifiés de C8, hors ligne, sur données entièrement inventées.
// Usage : node run_tests_c8.js [copie_de_lecture_C8.json]
// Avec la copie : comparaisons avant / après (seuls les codes des deux nœuds sont lus). Sans elle : ces cas sont comptés « non exécutés ».
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const N = path.join(__dirname, '..', 'noeuds');
const RECOPIE = require(path.join(__dirname, '..', '..', '..', '..', 'engine', 'conducteur', 'V04_2R_RC', 'src', 'recopie_v04.js'));
const codeLire = fs.readFileSync(path.join(N, 'lire_appel_cc1.js'), 'utf8');
const codeSortie = fs.readFileSync(path.join(N, 'sortie_cc2.js'), 'utf8');

const lire = (code, e) => new Function('$input', '$', code)({ first: () => ({ json: e }) }, null)[0].json;
const sortie = (code, a, rows) => new Function('$input', '$', code)(
  { all: () => rows.map(json => ({ json })) },
  nom => { if (nom === "Lire l'appel (CC-1)") return { first: () => ({ json: a }) }; throw new Error('nœud absent'); })[0].json;
const appel = (parametres, extra) => ({ v: 1, capacite: 'eos.consulter', requete_id: 'r-fictif', sujet_id: null, chaine: ['banc'], joueur: { membre_id: 'banc-fictif' }, parametres, ...(extra || {}) });
const base = { intention: 'sentrainer', symptome: 'PUT-97' };
const cc2 = (r, fiche, code) => sortie(code || codeSortie, lire(codeLire, appel(base)), [{ r, fiche }]);
const exercices = (rows, code) => sortie(code || codeSortie, lire(codeLire, appel({ cause: 'CA-FICTIF' }, { capacite: 'eos.exercices' })), [{ r: rows }]);

// ---- fixtures inventées ----
const T = {
  question: 'Le zorglub violet roule-t-il avant ou après le troisième lampion fictif ?',
  reponse: 'le zorglub violet part toujours vers la gauche du lampion',
  sans: 'aucune de ces propositions inventées ne me concerne vraiment ici',
  cause: 'Le zorglub violet hésite devant le lampion avant de repartir de travers',
  message: 'message inventé rattaché à la cause fictive du zorglub hésitant',
  nom: 'La ronde des sept lampions autour du zorglub endormi',
  consigne: 'Pose sept lampions en rond puis fais rouler le zorglub vers chacun sans te presser',
  dispositif: 'un tapis imaginaire couvert de lampions posés à intervalles réguliers et fictifs',
  critere: 'cinq zorglubs sur sept arrivent au pied du lampion visé sans le toucher',
  facile: 'garde seulement trois lampions très proches du zorglub de départ fictif',
  difficile: 'ferme un œil imaginaire et change de lampion à chaque nouveau zorglub lancé',
};
const FICHE = { consigne: T.consigne, dispositif: T.dispositif, materiel: [], materiel_texte: null, difficulte: 1, lieu: ['maison'], niveau: [], duree_min: 5, critere_reussite: T.critere, variante_facile: T.facile, variante_difficile: T.difficile };
const QUESTION = { action: 'question', question_id: 'Q-FICTIF-01', libelle: T.question, reponses: [{ reponse: T.reponse, causes: ['CA-FICTIF'] }, { reponse: T.sans, causes: [] }], questions_restantes: 1 };
const CAUSE = { cause: 'CA-FICTIF', libelle: T.cause, etat_cause: 'renforcee', hypothese_prudente: false };
const EXERCICE = { ...CAUSE, regles: { message: T.message }, action: 'exercice', exercice: { id: 'EX-PUT-97', nom: T.nom, variante: 'standard', historique: 'jamais essayé', niveau_joueur: null }, autres_candidats: 1 };
const EXPLICATION = { ...CAUSE, action: 'explication', leviers: ['LV-FICTIF'], exercice_disponible: true };
const LISTE = [{ exercice_id: 'EX-PUT-97', libelle: T.nom, rang: 1, variante: 'standard', historique: 'jamais essayé', fiche: FICHE },
  { exercice_id: 'EX-PUT-98', libelle: 'Le second manège inventé', rang: 2, variante: 'facile', historique: 'jamais essayé', fiche: FICHE }];

let ok = 0, ko = 0, nonExec = 0;
const t = (nom, f) => { try { f(); ok++; console.log('OK  ' + nom); } catch (e) { ko++; console.log('KO  ' + nom + ' : ' + e.message.split('\n')[0]); } };
const sourcesConformes = (s, ids) => {
  assert.deepStrictEqual(s.map(z => z.id), ids);
  for (const z of s) {
    assert.deepStrictEqual(Object.keys(z).sort(), ['champs', 'id', 'publique', 'restitution_autorisee']);
    assert.strictEqual(z.publique, false); assert.strictEqual(z.restitution_autorisee, false);
    assert.ok(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,39}$/.test(z.id));
    assert.ok(Array.isArray(z.champs) && z.champs.length && z.champs.every(c => /^[a-z_]+$/.test(c)));
  }
};
const horsConteneurs = o => { const c = { ...o }; delete c.resultat; delete c.explications; delete c.prescriptions; return JSON.stringify(c); };
const aucunTexteHors = o => { for (const v of Object.values(T)) assert.ok(!horsConteneurs(o).includes(v), 'texte du graphe hors conteneur'); };

// ---- Lire l'appel ----
t('L-01 causes [] reste un tableau vide ({}), appel valide (G-5)', () => { const a = lire(codeLire, appel({ ...base, causes: [] })); assert.strictEqual(a.valide, true); assert.strictEqual(a.params[2], '{}'); assert.ok(a.sql.includes("nullif($3,'')::text[]")); });
t("L-02 causes absent, nul ou '' : NULL en base (paramètre vide)", () => { for (const p of [base, { ...base, causes: null }, { ...base, causes: '' }, { ...base, causes: undefined }]) assert.strictEqual(lire(codeLire, appel(p)).params[2], ''); });
t('L-03 causes non vides inchangées, liste tronquée à 12', () => { assert.strictEqual(lire(codeLire, appel({ ...base, causes: ['CA-FICTIF', 'CA-AUTRE'] })).params[2], '{"CA-FICTIF","CA-AUTRE"}'); assert.strictEqual(lire(codeLire, appel({ ...base, causes: Array(15).fill('CA-FICTIF') })).params[2].split(',').length, 12); });
t('L-04 causes mal formées ou non tableau : refus classé', () => { assert.deepStrictEqual(lire(codeLire, appel({ ...base, causes: ['pas un code'] })).motifs, ['identifiant_invalide']); assert.deepStrictEqual(lire(codeLire, appel({ ...base, causes: 'CA-FICTIF' })).motifs, ['liste_invalide']); });
t('L-05 questions_posees et materiel vides : inchangés (paramètre vide)', () => { const a = lire(codeLire, appel({ ...base, questions_posees: [], materiel: [] })); assert.strictEqual(a.params[3], ''); assert.strictEqual(a.params[7], ''); });
t('L-06 intention hors liste, code mal formé, membre pilote : refus classé', () => { assert.deepStrictEqual(lire(codeLire, appel({ ...base, intention: 'jouer' })).motifs, ['intention_invalide']); assert.deepStrictEqual(lire(codeLire, appel({ ...base, symptome: 'xx' })).motifs, ['symptome_invalide']); assert.deepStrictEqual(lire(codeLire, appel(base, { joueur: { membre_id: 'pilote-fictif' } })).motifs, ['membre_invalide']); });

// ---- Sortie ----
t('S-01 question : une source (la question), droits fermés, aucune prescription, resultat non réécrit', () => { const o = cc2(QUESTION, null); assert.strictEqual(o.statut, 'ok'); assert.deepStrictEqual(o.resultat, QUESTION); sourcesConformes(o.sources, ['Q-FICTIF-01']); assert.deepStrictEqual(o.prescriptions, []); assert.deepStrictEqual(o.actions, []); aucunTexteHors(o); });
t('S-02 exercice : sources cause et exercice ; une prescription aux huit champs lus', () => { const o = cc2(EXERCICE, FICHE); assert.strictEqual(o.statut, 'ok'); assert.deepStrictEqual(o.resultat, EXERCICE); sourcesConformes(o.sources, ['CA-FICTIF', 'EX-PUT-97']); assert.deepStrictEqual(o.sources[0].champs, ['libelle', 'message']); assert.ok(['libelle', 'consigne', 'critere_reussite', 'lieu'].every(c => o.sources[1].champs.includes(c))); assert.ok(!o.sources[1].champs.includes('materiel_texte') && !o.sources[1].champs.includes('niveau')); assert.strictEqual(o.prescriptions.length, 1); const p = o.prescriptions[0]; assert.deepStrictEqual([p.nom, p.consigne, p.dispositif, p.critere_reussite, p.variante_facile, p.variante_difficile, p.lieu, p.duree_min], [T.nom, T.consigne, T.dispositif, T.critere, T.facile, T.difficile, ['maison'], 5]); aucunTexteHors(o); });
t('S-03 listes vides de la fiche : nulles, rien d\'inventé', () => { const p = cc2(EXERCICE, { ...FICHE, lieu: [] }).prescriptions[0]; assert.strictEqual(p.lieu, null); assert.strictEqual(p.niveau, null); assert.strictEqual(p.materiel, null); });
t('S-04 exercice sans fiche jointe (nulle, absente ou sans consigne) : partiel, aucune prescription', () => { for (const f of [null, undefined, { ...FICHE, consigne: '' }]) { const o = cc2(EXERCICE, f); assert.strictEqual(o.statut, 'partiel'); assert.deepStrictEqual(o.prescriptions, []); assert.deepStrictEqual(o.manques, ['fiche_exercice_absente']); assert.strictEqual(o.couverture, 'aucune'); assert.deepStrictEqual(o.sources.map(z => z.id), ['CA-FICTIF', 'EX-PUT-97']); } });
t('S-05 explication, rien_a_proposer, renvoi_secteur : source cause, aucune prescription', () => { for (const r of [EXPLICATION, { ...CAUSE, action: 'rien_a_proposer' }, { ...CAUSE, action: 'renvoi_secteur', secteurs: ['secteur fictif'] }]) { const o = cc2(r, null); assert.strictEqual(o.statut, 'ok'); sourcesConformes(o.sources, ['CA-FICTIF']); assert.deepStrictEqual(o.prescriptions, []); aucunTexteHors(o); } assert.ok(cc2({ ...CAUSE, action: 'renvoi_secteur', secteurs: ['x'] }, null).sources[0].champs.includes('renvoi')); });
t('S-06 silence et sans_cause : vide, aucune source, manques en code seul', () => { for (const [action, motif] of [['silence', 'motif en clair inventé'], ['sans_cause', 'autre motif en clair inventé']]) { const o = cc2({ action, motif }, null); assert.strictEqual(o.statut, 'vide'); assert.deepStrictEqual(o.sources, []); assert.deepStrictEqual(o.manques, [action]); assert.deepStrictEqual(o.prescriptions, []); assert.ok(!horsConteneurs(o).includes('motif en clair')); } });
t('S-07 eos.exercices : liste ordonnée, une source par exercice, variantes hors conteneur retirées', () => { const o = exercices(LISTE); assert.strictEqual(o.statut, 'ok'); sourcesConformes(o.sources, ['EX-PUT-97', 'EX-PUT-98']); assert.deepStrictEqual(o.prescriptions.map(p => p.rang), [1, 2]); assert.deepStrictEqual(o.variantes, []); aucunTexteHors(o); });
t('S-08 eos.exercices : fiche absente (partiel, prescription non fabriquée) ; liste vide', () => { const o = exercices([LISTE[0], { ...LISTE[1], fiche: null }]); assert.strictEqual(o.statut, 'partiel'); assert.deepStrictEqual(o.prescriptions.map(p => p.id), ['EX-PUT-97']); assert.deepStrictEqual(o.sources[1].champs, ['libelle']); assert.deepStrictEqual(o.manques, ['fiche_exercice_absente']); const s = exercices([{ ...LISTE[0], fiche: null }]); assert.strictEqual(s.statut, 'partiel'); assert.deepStrictEqual(s.prescriptions, []); const v = exercices([]); assert.strictEqual(v.statut, 'vide'); assert.deepStrictEqual(v.sources, []); assert.deepStrictEqual(v.manques, ['aucun_exercice_pour_cette_cause']); });
t('S-09 pannes et refus : statut classé, aucun contenu, aucune source', () => { const a = lire(codeLire, appel(base)); for (const [m, s] of [['canceling statement due to statement timeout', 'indisponible'], ['function does not exist', 'indisponible'], ['permission denied', 'erreur']]) { const o = sortie(codeSortie, a, [{ error: { message: m } }]); assert.strictEqual(o.statut, s); assert.deepStrictEqual([o.resultat, o.sources, o.prescriptions], [null, [], []]); } const r = sortie(codeSortie, lire(codeLire, appel({ ...base, intention: 'jouer' })), [{}]); assert.strictEqual(r.statut, 'refus'); assert.deepStrictEqual([r.resultat, r.sources], [null, []]); });

// ---- compatibilité avec le contrôle de recopie du candidat conducteur (module du dépôt, inchangé) ----
const tour = (capacite, o, reponse) => RECOPIE.controler({ resultats_initial: [{ competence: 'eos', capacite, cc2: o }], resultats_complement: [], passages_meta: (o.explications || []).map(p => ({ id: p.id || p.ref_id || null, source: p.source || p.type || null })), messages_joueur: ['question fictive'], reponse_brute: reponse, sortie: { statut: 'ok', reponse_fanzone: { type: 'conseil', reponse }, delta: [], journal: {} } });
const CAS = [['question', 'eos.consulter', () => cc2(QUESTION, null), T.question], ['exercice', 'eos.consulter', () => cc2(EXERCICE, FICHE), T.consigne], ['explication', 'eos.consulter', () => cc2(EXPLICATION, null), T.cause], ['liste', 'eos.exercices', () => exercices(LISTE), T.critere]];
for (const [nom, cap, f, texte] of CAS) t('R-' + nom + ' : non restituable ; suite recopiée en repli ; reformulation servie ; trace sans texte', () => { const o = f(); assert.strictEqual(RECOPIE.restituable({ competence: 'eos', capacite: cap, cc2: o }), false); const r = tour(cap, o, 'Voici : ' + texte); assert.strictEqual(r.decision, 'repli'); assert.ok(!JSON.stringify(r.trace).includes('zorglub')); assert.strictEqual(tour(cap, o, 'Essaie un petit jeu tranquille chez toi.').decision, 'aucune'); });

// ---- avant / après, sur la copie de lecture ----
const copie = process.argv[2];
const NOMS_C = ['C-01 défaut G-5 reproduit sur la copie : causes [] converti en vide (NULL)', 'C-02 « Lire l\'appel » : sortie identique pour tout autre appel', 'C-03 écart reproduit sur la copie : sources sans droit, sans identifiant de nœud ; question hors conteneur', 'C-04 « Sortie » : eos.rechercher, refus et pannes identiques ; resultat du graphe identique'];
if (!copie) { for (const n of NOMS_C) { nonExec++; console.log('NE  ' + n); } } else {
  let w = JSON.parse(fs.readFileSync(copie, 'utf8')); if (!w.nodes) w = w.data || w.workflow;
  const code = nom => w.nodes.find(n => n.name === nom).parameters.jsCode;
  const avantL = code("Lire l'appel (CC-1)"), avantS = code('Sortie (CC-2)');
  const net = o => { const c = JSON.parse(JSON.stringify(o)); delete c.t0; delete c.duree_ms; for (const s of c.sources || []) delete s.lu_le; return c; };
  t(NOMS_C[0], () => assert.strictEqual(lire(avantL, appel({ ...base, causes: [] })).params[2], ''));
  t(NOMS_C[1], () => {
    const liste = [appel(base), appel({ ...base, causes: null }), appel({ ...base, causes: '' }), appel({ ...base, causes: ['CA-FICTIF'] }), appel({ ...base, causes: ['mauvais'] }), appel({ ...base, causes: 'x' }), appel({ ...base, intention: 'jouer', causes: 'x', lieu: 'lune' }),
      appel({ cause: 'CA-FICTIF' }, { capacite: 'eos.exercices' }), appel({ question: 'question inventée', theme: 'putting' }, { capacite: 'eos.rechercher' }), appel(base, { simulation: 'delai' }), appel(base, { simulation: 'indisponible' })];
    for (const e of liste) assert.deepStrictEqual(net(lire(codeLire, e)), net(lire(avantL, e)));
  });
  t(NOMS_C[2], () => { const o = cc2(EXERCICE, FICHE, avantS); assert.ok(o.sources.every(z => z.id === undefined && z.restitution_autorisee === undefined)); assert.ok(horsConteneurs(cc2(QUESTION, null, avantS)).includes(T.question)); assert.strictEqual(cc2(EXERCICE, null, avantS).prescriptions.length, 1); });
  t(NOMS_C[3], () => {
    const rech = lire(codeLire, appel({ question: 'question inventée' }, { capacite: 'eos.rechercher' }));
    const passages = [{ similarite: 0.6, source: 'video', ref_id: 'v-fictif', texte: 'passage inventé', interdits: [] }];
    const refus = lire(codeLire, appel({ ...base, intention: 'jouer' }));
    for (const [a, rows] of [[rech, passages], [rech, []], [refus, [{}]], [lire(codeLire, appel(base)), [{ error: { message: 'timeout' } }]], [lire(codeLire, appel(base)), [{ error: 'texte seul' }]], [lire(codeLire, appel(base)), [{}]]]) assert.deepStrictEqual(net(sortie(codeSortie, a, rows)), net(sortie(avantS, a, rows)));
    // seule différence voulue dans les prescriptions : une liste vide devient nulle
    const videsNuls = l => l.map(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Array.isArray(v) && !v.length ? null : v])));
    for (const [r, f] of [[QUESTION, null], [EXERCICE, FICHE], [EXPLICATION, null]]) { const x = cc2(r, f), y = cc2(r, f, avantS); y.prescriptions = videsNuls(y.prescriptions); for (const k of ['resultat', 'explications', 'prescriptions', 'statut', 'couverture', 'liberte', 'fiabilite', 'limites', 'conclusions_interdites']) assert.deepStrictEqual(x[k], y[k], k); }
  });
}
console.log(`\n${ok} réussis, ${ko} échecs, ${nonExec} non exécutés`);
process.exitCode = ko ? 1 : 0;
