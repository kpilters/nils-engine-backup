// NILS — INT-V11 : essais de la Passerelle v1.1 (copie NILS, M10) et de l'alignement du raccord sur le catalogue v1.1.
// Hors ligne, base remplacée par des retours inventés. Le paquet CORE est lu seulement. Lancement : node essais_v11.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const A = require('../build/assembler_passerelle.js');
const B = require('../banc/banc_v11.js');
const F = require('../banc/retours_inventes.js');
const { CATALOGUE, construireEntree, versCC2 } = require('../src/passerelle_cc2.js');

const CORE = 'C:/NILS/depot_cartes/core/consultation/corrections/';
const texteCore = fs.readFileSync(CORE + 'n8n/NILS_Passerelle_consultation_v1_1.json', 'utf8');
const texteNils = fs.readFileSync(A.SORTIE, 'utf8');
const W = JSON.parse(texteNils), O = JSON.parse(texteCore);
const jsCode = (w, nom) => w.nodes.find(n => n.name === nom).parameters.jsCode;

const entree = o => ({ base: 'fanzone', compte: F.COMPTE, fonction: 'calendrier', args: {}, ...(o || {}) });
const interdit = () => { throw new Error('la base ne doit pas être appelée'); };
const refus = (o, code) => { const r = B.executer(entree(o), interdit); assert.deepStrictEqual([r.appels, r.sortie.ok, r.sortie.erreur, r.sortie.resultat], [0, false, code, null], String(JSON.stringify(o)).slice(0, 120)); };

test('fichier : produit par l\'assembleur ; seuls « Contrôler » et « Sortie » diffèrent de CORE ; inactif, sans conservation ni identifiant', () => {
  assert.strictEqual(texteNils, A.assembler(texteCore));
  assert.strictEqual(B.lire('controler.js'), jsCode(W, 'Contrôler'));
  assert.strictEqual(B.lire('sortie.js'), jsCode(W, 'Sortie'));
  for (const n of O.nodes) {
    const m = W.nodes.find(z => z.name === n.name);
    if (n.name === 'Contrôler' || n.name === 'Sortie') assert.notStrictEqual(m.parameters.jsCode, n.parameters.jsCode);
    else assert.deepStrictEqual(m, n, n.name);
  }
  assert.strictEqual(W.nodes.length, O.nodes.length);
  assert.deepStrictEqual(W.connections, O.connections);
  const s = W.settings;
  assert.deepStrictEqual([W.active, s.saveDataSuccessExecution, s.saveDataErrorExecution, s.saveManualExecutions, s.saveExecutionProgress, s.availableInMCP, s.callerPolicy, s.callerIds],
    [false, 'none', 'none', false, false, false, 'workflowsFromAList', 'A_RENSEIGNER_ids_ENGINE']);
  assert.ok(W.nodes.flatMap(n => Object.values(n.credentials || {})).every(c => c.id === 'A_RENSEIGNER'));
});

test('M10 : arguments absents, nuls, vides ou illisibles : refus sans appel', () => {
  for (const args of [undefined, null, '', ' ', 'null', '{cassé', 'undefined', '"x"', '5', '[1]', [], 5, true]) refus({ args }, 'arguments_invalides');
});
test('M10 : « {} » explicite, en objet ou en texte, reste admis', () => {
  for (const args of [{}, '{}', { date: '2026-11-01' }, '{"date":"2026-11-01"}']) assert.strictEqual(B.controler(entree({ args })).erreur, undefined);
});
test('M10 : base, fonction ou compte en tableau, nombre ou objet : refus', () => {
  refus({ base: ['fanzone'] }, 'base_inconnue');
  for (const fonction of [['calendrier'], { toString: 'x' }, 5, true, null]) refus({ fonction }, 'fonction_invalide');
  for (const compte of [[F.COMPTE], { id: F.COMPTE }, 5, null]) refus({ compte }, 'compte_invalide');
  refus({ base: 'eos', fonction: 'conseil_referentiel', compte: [F.MEMBRE_EOS] }, 'membre_invalide');
  refus({ base: 'eos', fonction: 'conseil_referentiel', compte: 12 }, 'membre_invalide');
});
test('M10 : « r » nul, « null » ou non objet : retour normalisé « reponse_illisible », jamais une exception', () => {
  for (const brut of [{ r: null }, { r: 'null' }, { r: 5 }, { r: [] }, { r: '"x"' }, { r: false }]) {
    const s = B.executer(entree(), () => brut).sortie;
    assert.deepStrictEqual([s.ok, s.erreur, s.resultat, s.mode], [false, 'reponse_illisible', null, null], JSON.stringify(brut));
  }
});
test('M10 : « r » nul avec erreur de nœud : base_indisponible conservé', () => {
  const s = B.executer(entree(), () => ({ r: null, error: 'x' })).sortie;
  assert.deepStrictEqual([s.ok, s.erreur], [false, 'base_indisponible']);
});

test('v1.1 : tour1_tour2 admis, tous les noms du catalogue passent le contrôle ; emb contrôlé à part', () => {
  for (const f of [...CATALOGUE.fanzone.L, ...CATALOGUE.fanzone.A]) assert.strictEqual(B.controler(entree({ fonction: f })).erreur, undefined, f);
  const eos = o => B.controler({ base: 'eos', compte: F.MEMBRE_EOS, fonction: 'conseil_contenus', ...o });
  assert.strictEqual(eos({ args: { emb: F.vecteur(1536) } }).erreur, undefined);
  assert.strictEqual(eos({ args: { emb: ['a'] } }).erreur, 'emb_invalide');
  assert.strictEqual(eos({ fonction: 'kg_consulter', args: { emb: F.vecteur(1536) } }).erreur, 'arguments_trop_longs');
});

test('v1.1 : « requete » absente de la porte (migration 01) et du catalogue du raccord', () => {
  const sql = fs.readFileSync(CORE + 'migrations/20261204_01_fanzone_nils_consultation_NON_APPLIQUEE.sql', 'utf8').replace(/\r\n/g, '\n');
  const noms = bloc => [...bloc.matchAll(/'([a-z0-9_]+)'/g)].map(m => m[1]);
  const choix = sql.slice(sql.indexOf('v_mode := case'), sql.indexOf('if v_mode is null'));
  const l = choix.slice(0, choix.indexOf("then 'L'")), a = choix.slice(choix.indexOf("then 'L'") + 8, choix.indexOf("then 'A'"));
  assert.deepStrictEqual(noms(l), [...CATALOGUE.fanzone.L]);
  assert.deepStrictEqual(noms(a), [...CATALOGUE.fanzone.A]);
  assert.ok(!/when 'requete'|nils_requete\(/.test(sql));
  assert.ok(![...CATALOGUE.fanzone.L, ...CATALOGUE.fanzone.A].includes('requete'));
});

test('raccord : chaque capacité vise une entrée ouverte au catalogue ; « requete » jamais atteinte', () => {
  for (const [capacite, fonction] of [['calendrier.x'], ['data.analyse_carte'], ['data.ou_je_perds'], ['data.repartition_scores'], ['data.dossier'], ['data.lecture_index'], ['data.lecture_index', 'trajet_index'], ['data.lecture_index', 'requete']]) {
    const r = construireEntree(F.identite(), { capacite, parametres: {}, fonction });
    assert.ok([...CATALOGUE.fanzone.L, ...CATALOGUE.fanzone.A].includes(r.entree.fonction), capacite);
    assert.notStrictEqual(r.entree.fonction, 'requete');
  }
});

test('raccord : chaîne avec la copie v1.1 : codes de la Passerelle traduits, jamais « ok »', () => {
  const e = construireEntree(F.identite(), { capacite: 'data.analyse_carte', parametres: {} }).entree;
  const ctx = { fixture: true, lu_le: '2026-12-04', restitution_autorisee: false, classer: () => ({ statut: 'ok' }) };
  const joue = (en, brut) => versCC2(B.executer(en, () => brut).sortie, e, ctx);
  assert.deepStrictEqual([joue(e, { r: null }).cc2.statut, joue(e, { r: null }).cc2.trace.code], ['indisponible', 'reponse_illisible']);
  assert.deepStrictEqual([joue({ ...e, args: '' }, {}).motif, joue({ ...e, compte: [e.compte] }, {}).cc2.statut], ['arguments_invalides', 'refus']);
  const emb = versCC2({ ok: false, base: 'fanzone', fonction: 'analyse_carte', erreur: 'emb_invalide' }, e, ctx);
  assert.deepStrictEqual([emb.cc2.statut, emb.motif, emb.cc2.trace.defaut_raccord], ['indisponible', 'emb_invalide', true]);
});
