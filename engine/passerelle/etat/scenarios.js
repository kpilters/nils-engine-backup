// NILS — INT-V11 : scénarios de développement de l'état sur la migration 03, contre le double en mémoire. Données INVENTÉES.
// Aucun réseau ni base. La migration du paquet CORE est lue seulement (signatures). Lancement : node scenarios.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const A = require('./adaptateur_etat.js');
const { creerDouble } = require('./double_engine.js');

const MIGRATION = 'C:/NILS/depot_cartes/core/consultation/corrections/migrations/20261204_03_eos_engine_orchestration_tours_NON_APPLIQUEE.sql';
const MEMBRE = 'pilote-0000abcd';
const ALIAS = '0000abcd-0000-4000-8000-00000000a11a';
const FICHE = '00000000-0000-4000-8000-00000000f1c4';
const CTX = { membre: MEMBRE, session_id: 'eng-essai-0001', masques: [ALIAS] };
const SENT = 'SENTINELLE-INTERDITE';
const reponse = o => ({ delta: [{ op: 'fait', cle: 'sujet', valeur: 'calendrier' }], reponse: 'Réponse inventée', journal: { methode: 'essai', domaine: 'calendrier', ui_type: 'texte', duree_ms: 12, appels: [{ type: 'cout', cout_usd: 0.002 }] }, ...(o || {}) });
const tour = (depot, o) => A.traiterTour({ depot, contexte: CTX, message: 'Question inventée', appeler: async () => reponse(), ...(o || {}) });
const interdit = async () => assert.fail('aucun appel attendu');
const jouer = (d, r) => { assert.strictEqual(r.refus, null, r.refus); return d.executerSync(r.requete); };
const reserver = (d, cle, message = 'bonjour') => A.interpreterReservation(jouer(d, A.preparerReservation(CTX, { message, client_msg_id: cle })));
const valider = (d, r, o) => A.interpreterValidation(jouer(d, A.preparerValidation(CTX, r, reponse(o))), r);

test('cycle de la migration 03 : réserver, doublon en cours, file, jeton faux, valider, doublon terminé, tenter, libérer, relance', () => {
  const d = creerDouble();
  const m1 = reserver(d, 'm1');
  assert.deepStrictEqual([m1.etape, m1.version, m1.session.v], ['reserve', 0, 2]);
  assert.strictEqual(reserver(d, 'm1').etape, 'doublon_en_cours');
  const m2 = reserver(d, 'm2', 'suite');
  assert.deepStrictEqual([m2.etape, m2.devant], ['en_attente', 1]);
  assert.strictEqual(valider(d, { ...m1, jeton: FICHE }).motif, 'tour_perime');
  assert.strictEqual(d.photo().tours[0].statut, 'en_cours');
  assert.deepStrictEqual([valider(d, m1).applique, d.photo().etats[0].version], [true, 1]);
  const dt = reserver(d, 'm1');
  assert.deepStrictEqual([dt.etape, dt.reponse], ['doublon_termine', 'Réponse inventée']);
  const pris = A.interpreterReservation(jouer(d, A.preparerTentative(CTX, m2.tour_id)));
  assert.deepStrictEqual([pris.etape, pris.version, pris.session.faits.length], ['reserve', 1, 1]);
  assert.strictEqual(A.interpreterGeste(jouer(d, A.preparerLiberation(CTX, pris))), 'libere');
  assert.strictEqual(A.interpreterGeste(jouer(d, A.preparerLiberation(CTX, pris))), 'sans_effet');
  assert.strictEqual(reserver(d, 'm2', 'suite').etape, 'reserve');
});

test('bail expiré : validation périmée, ménage à la réservation suivante ; file trop ancienne expirée ; abandon', () => {
  let t = 1e12;
  const d = creerDouble({ horloge: () => t });
  const m1 = reserver(d, 'm1');
  const m2 = reserver(d, 'm2');
  assert.strictEqual(A.interpreterGeste(jouer(d, A.preparerAbandon(CTX, m2.tour_id))), 'abandonne');
  assert.strictEqual(A.interpreterGeste(jouer(d, A.preparerAbandon(CTX, m1.tour_id))), 'sans_effet');
  t += (A.BAIL_S + 1) * 1000;
  assert.strictEqual(valider(d, m1).motif, 'tour_perime');
  assert.strictEqual(reserver(d, 'm3').etape, 'reserve');
  assert.deepStrictEqual(d.photo().tours.map(x => x.statut), ['perime', 'expire', 'en_cours']);
});

test('fiche : inscrite une fois sur le tour en cours ; fiche invalide : aucune requête', () => {
  const d = creerDouble(), r = reserver(d, 'm1');
  assert.strictEqual(A.interpreterGeste(jouer(d, A.preparerInscriptionFiche(CTX, r.tour_id, FICHE))), 'inscrite');
  assert.strictEqual(A.interpreterGeste(jouer(d, A.preparerInscriptionFiche(CTX, r.tour_id, FICHE))), 'sans_effet');
  assert.strictEqual(d.photo().tours[0].fiche_id, FICHE);
  for (const f of [null, undefined, '', 'SYNTH', 42]) assert.strictEqual(A.preparerInscriptionFiche(CTX, r.tour_id, f).refus, 'fiche_invalide');
});

test('tours complets : état et version rendus par la base au tour suivant ; historique sans réponses par défaut', async () => {
  const d = creerDouble(), vus = [];
  const appeler = async e => { vus.push(e); return reponse(); };
  assert.deepStrictEqual([(await tour(d, { appeler })).version, (await tour(d, { appeler, message: 'Et ensuite ?', fiche: FICHE })).version], [1, 2]);
  assert.deepStrictEqual(Object.keys(vus[0]).sort(), ['historique', 'jeton', 'message', 'session', 'tour_id', 'version']);
  assert.deepStrictEqual([vus[0].version, vus[0].historique.length, vus[1].version, vus[1].session.faits[0].cle], [0, 0, 1, 'sujet']);
  assert.deepStrictEqual(vus[1].historique, [{ message: 'Question inventée', reponse: '', type_reponse: 'texte', registre: 'calendrier', tour_id: 1 }]);
  await tour(d, { appeler, avecReponses: true, message: 'Encore' });
  assert.strictEqual(vus[2].historique[1].reponse, 'Réponse inventée');
});

test('même message répété après validation : nouveau tour (la version a changé)', async () => {
  const d = creerDouble();
  let n = 0;
  const appeler = async () => { n++; return reponse(); };
  await tour(d, { appeler, message: 'oui' });
  assert.strictEqual((await tour(d, { appeler, message: 'oui' })).version, 2);
  assert.strictEqual(n, 2);
});

test('double envoi du même message : un seul appel, un seul tour', async () => {
  const d = creerDouble();
  let n = 0, ouvrir;
  const barriere = new Promise(r => { ouvrir = r; });
  const premier = tour(d, { appeler: async () => { n++; await barriere; return reponse(); } });
  await new Promise(r => setImmediate(r));
  const second = await tour(d, { appeler: interdit });
  assert.deepStrictEqual([second.motif, second.appele, second.message_joueur], ['doublon_en_cours', false, A.MESSAGES.doublon_en_cours]);
  ouvrir();
  assert.strictEqual((await premier).applique, true);
  assert.deepStrictEqual([n, d.photo().tours.length], [1, 1]);
});

test('autre message pendant un tour : file, une tentative, puis abandon sans appel', async () => {
  const d = creerDouble();
  reserver(d, 'bloquant');
  let attentes = 0;
  const r = await tour(d, { appeler: interdit, attendre: async () => { attentes++; } });
  assert.deepStrictEqual([r.motif, r.appele, attentes], ['occupe', false, 1]);
  assert.deepStrictEqual(d.photo().tours.map(x => x.statut), ['en_cours', 'expire']);
});

test('appel en échec ou résultat refusé : tour libéré ; le même message peut être renvoyé', async () => {
  const d = creerDouble();
  for (const [appeler, motif] of [[async () => { throw new Error(SENT); }, 'appel_en_echec'], [async () => null, 'resultat_invalide'],
    [async () => reponse({ delta: 'x' }), 'delta_invalide'], [async () => reponse({ delta: [{ sans: 'op' }] }), 'delta_invalide'], [async () => reponse({ reponse: 7 }), 'resultat_invalide']]) {
    const r = await tour(d, { appeler });
    assert.deepStrictEqual([r.motif, r.applique, r.liberation], [motif, false, 'libere'], motif);
    assert.ok(!JSON.stringify(d.photo()).includes(SENT));
  }
  assert.deepStrictEqual([d.photo().tours.length, d.photo().etats[0].version], [1, 0]);
  assert.strictEqual((await tour(d)).applique, true);
});

test('pannes : lecture ou réservation impossible : aucun appel ; écriture non confirmée : ni rejeu ni libération', async () => {
  for (const nom of ['lire', 'reserver']) {
    const d = creerDouble(); d.pannes[nom] = 'avant';
    const r = await tour(d, { appeler: interdit });
    assert.strictEqual(r.appele, false, nom);
  }
  for (const [mode, version] of [['avant', 0], ['apres', 1]]) {
    const d = creerDouble(); d.pannes.valider = mode;
    let n = 0;
    const r = await tour(d, { appeler: async () => { n++; return reponse(); } });
    assert.deepStrictEqual([r.applique, r.motif, r.rejouer, n, d.photo().etats[0].version], [false, 'ecriture_incertaine', false, 1, version]);
    assert.notStrictEqual(d.photo().tours[0].statut, 'echec');
  }
});

test('formes inattendues jamais tenues pour un succès', () => {
  for (const l of [undefined, [], [{}], [{ error: 'x' }], [{ r: null }], [{ r: '{x' }], [{ r: { resultat: 'reserve', tour_id: 1 } }]]) {
    assert.strictEqual(A.interpreterReservation(l).etape, 'illisible', JSON.stringify(l));
    assert.strictEqual(A.interpreterValidation(l, { tour_id: 1 }).applique, false);
  }
  assert.strictEqual(A.interpreterReservation([{ r: { resultat: 'inconnu', tour_id: 1 } }]).etape, 'sans_suite');
  assert.strictEqual(A.interpreterValidation([{ r: { resultat: 'valide', tour_id: 2, version: 1 } }], { tour_id: 1 }).motif, 'ecriture_incertaine');
  for (const l of [[], [{ error: 'x' }], [{ version: null, historique: [], depense_usd: 0, cout_inconnu: false }], [{ version: 0, historique: 'x', depense_usd: 0, cout_inconnu: false }], [{ version: 0, historique: [], depense_usd: null, cout_inconnu: false }]]) assert.strictEqual(A.interpreterLecture(l).ok, false, JSON.stringify(l));
});

test('contexte refusé : session d\'identité, membre ou alias dans l\'identifiant, formes invalides', () => {
  for (const [c, motif] of [[{ ...CTX, session_id: 'fz-' + FICHE }, 'session_porte_identite'], [{ ...CTX, session_id: 'eng-' + MEMBRE }, 'session_porte_identite'],
    [{ ...CTX, session_id: 'eng-' + ALIAS.toUpperCase() }, 'session_porte_identite'], [{ ...CTX, session_id: '' }, 'session_invalide'], [{ ...CTX, membre: '' }, 'membre_invalide'], [null, 'membre_invalide']]) {
    assert.deepStrictEqual(A.preparerLecture(c), { requete: null, refus: motif });
    assert.strictEqual(A.preparerReservation(c, { message: 'x', client_msg_id: 'a' }).refus, motif);
  }
  for (const m of ['', '   ', 'x'.repeat(3001), 5]) assert.strictEqual(A.preparerReservation(CTX, { message: m, client_msg_id: 'a' }).refus, 'message_invalide');
});

test('K3 : ni identité, ni identifiant, ni jeton, ni texte libre de journal dans ce qui est conservé', async () => {
  const d = creerDouble();
  await tour(d, { message: `Je suis ${ALIAS} alias ${MEMBRE} et ${FICHE}`, appeler: async () => reponse({ reponse: 'Pour ' + FICHE,
    delta: [{ op: 'fait', cle: 'x', valeur: 'compte ' + ALIAS }], journal: { methode: 'a b ' + SENT, moteur: ALIAS, lecture: SENT, plan: SENT, jeton: SENT, appels: [{ type: 'etape', note: SENT, capacite: FICHE }] } }) });
  const t = JSON.stringify(d.photo().tours);
  const e = JSON.stringify(d.photo().etats[0].session);
  for (const x of [ALIAS, FICHE, SENT]) assert.ok(!t.replace(/"membre_id":"[^"]*"|"jeton":"[^"]*"/g, '').includes(x), x);
  assert.ok(!e.includes(ALIAS) && e.includes('[identifiant]'));
  assert.ok(!t.replace(/"membre_id":"[^"]*"/g, '').includes(MEMBRE));
});

test('lecture : dépense cumulée et coût inconnu rendus', async () => {
  const d = creerDouble();
  await tour(d);
  await tour(d, { message: 'deux', appeler: async () => reponse({ journal: { appels: [{ cout_inconnu: true }] } }) });
  const l = A.interpreterLecture(jouer(d, A.preparerLecture(CTX))).lecture;
  assert.deepStrictEqual([l.version, l.depense_usd, l.cout_inconnu], [2, 0.002, true]);
});

test('purge : au plus 30 jours', async () => {
  let t = Date.UTC(2026, 0, 1);
  const d = creerDouble({ horloge: () => t });
  await tour(d);
  t += 31 * 86400000;
  for (const j of [31, 0, 1.5]) assert.strictEqual(A.preparerPurge(j).refus, 'duree_hors_limite');
  assert.deepStrictEqual(A.interpreterReservation(jouer(d, A.preparerPurge(30))).etape, 'illisible');
  assert.deepStrictEqual([d.photo().tours.length, d.photo().etats.length], [0, 0]);
});

test('requêtes : seuls engine.orch_* et les fonctions de 03 ; signatures conformes au fichier SQL ; paramètres en nombre exact', () => {
  const sql = fs.readFileSync(MIGRATION, 'utf8').replace(/\r\n/g, '\n');
  const signature = nom => {
    const m = sql.match(new RegExp('create function engine\\.' + nom + '\\(([^()]*)\\)\\s+returns'));
    assert.ok(m, nom);
    const args = m[1].split(',');
    return { total: args.length, requis: args.filter(a => !/\bdefault\b/i.test(a)).length };
  };
  assert.deepStrictEqual([signature('tour_reserver'), signature('tour_inscrire_fiche')], [{ total: 6, requis: 4 }, { total: 4, requis: 4 }]);
  for (const [nom, q] of Object.entries(A.REQUETES)) {
    assert.ok(!/engine\.(etat|sessions|journal|traces|objectifs)\b/.test(q), nom);
    assert.ok(!/\b(insert|update|delete)\b/i.test(q), nom + ' : aucune écriture directe');
    const f = q.match(/^select engine\.([a-z_]+)\((.*)\) as r$/);
    if (nom === 'lire') { assert.ok([...q.matchAll(/\bfrom (engine\.[a-z_]+)/g)].every(m => /^engine\.orch_(etat|tours)$/.test(m[1]))); continue; }
    const s = signature(f[1]), n = f[2].split(',').length;
    assert.ok(n >= s.requis && n <= s.total, `${nom} : ${n} paramètres pour ${s.requis}..${s.total}`);
  }
  const l = A.preparerLecture(CTX), r = { tour_id: 1, jeton: FICHE };
  for (const p of [l, A.preparerReservation(CTX, { message: 'm', client_msg_id: 'c' }), A.preparerTentative(CTX, 1), A.preparerValidation(CTX, r, reponse()), A.preparerLiberation(CTX, r), A.preparerAbandon(CTX, 1), A.preparerInscriptionFiche(CTX, 1, FICHE), A.preparerPurge()]) {
    const q = p.requete;
    assert.strictEqual(Math.max(...[...q.sql.matchAll(/\$(\d+)/g)].map(m => Number(m[1]))), q.params.length, q.nom);
    assert.ok(!q.sql.includes(MEMBRE) && !q.sql.includes(CTX.session_id));
  }
});
