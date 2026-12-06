import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  SECTEURS_EOS,
  PASSERELLE_WORKFLOW_ID,
  APPELS_WORKFLOW_ID,
  DEFAULT_EOS_FICHES_PLACEHOLDER,
  EOS_MEMBRE_TECHNIQUE,
  simulerPortePertinenceSql,
  buildEosFichesWorkflow,
  patchPasserelleLot2a,
  patchAppelsLot2a,
} from './lot2a_eos_fiches.mjs';

const ROOT = process.cwd();
const REF_DIR = path.join(ROOT, 'engine', 'alpha', 'backups', 'sprint1_ref_2026-12-06');
const SQL_DIR = path.join(ROOT, 'engine', 'alpha', 'eos_lot2a', 'sql');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

function runN8nCode(jsCode, inputJson, nodeLookup = {}) {
  const $input = {
    first: () => ({ json: inputJson }),
    all: () => (Array.isArray(inputJson) ? inputJson.map(j => ({ json: j })) : [{ json: inputJson }]),
  };
  const $ = name => ({
    first: () => ({ json: nodeLookup[name] }),
  });
  const fn = new Function('$input', '$', jsCode);
  return fn($input, $);
}

function makeValidFiche(overrides = {}) {
  return {
    code: 'DEP_01',
    secteur: 'depart',
    version: 1,
    statut: 'valide',
    dit: 'En cas de slice au driver, vérifier en priorité l’orientation de la face à l’impact.',
    leviers: ['face de club', 'chemin de club'],
    levier_decrit: 'Contrôler la face de club par rapport à la cible.',
    a_ne_pas_conclure: 'Ne pas conclure à un problème de grip sans vérifier la trajectoire initiale.',
    action_possible: 'Observer la direction de départ des 5 premières balles.',
    score_mots: 2,
    ordre: 1,
    ...overrides,
  };
}

console.log('=== Tests hors ligne — Lot 2A restreint (conseil_fiches seul, sans SHA-256) ===');

// 1. Static SQL gate checks (relevance gate + no SHA-256 + no substring position())
test('SQL 01_nils_consultation_eos_lot2a : lecture seule, catalogue ferme, score_mots >= 1, sans position() ni sha256', () => {
  const sql = fs.readFileSync(path.join(SQL_DIR, '01_nils_consultation_eos_lot2a_NON_APPLIQUEE.sql'), 'utf8');
  const sqlNoComments = sql.replace(/--[^\n]*/g, '');
  assert.match(sqlNoComments, /create schema nils_consultation;/i);
  assert.match(sqlNoComments, /security definer/i);
  assert.match(sqlNoComments, /set search_path = public, pg_temp/i);
  assert.match(sqlNoComments, /set_config\('transaction_read_only',\s*'on',\s*true\)/i);
  assert.match(sqlNoComments, /p_fonction is distinct from 'conseil_fiches_lire'/i);
  assert.match(sqlNoComments, /where cf\.statut = 'valide'/i);
  assert.match(sqlNoComments, /if cardinality\(v_mots\) = 0 then/i);
  assert.match(sqlNoComments, /where score_mots >= 1/i);
  assert.match(sqlNoComments, /regexp_split_to_array/i);
  assert.match(sqlNoComments, /revoke all on schema nils_consultation from public, anon, authenticated, service_role;/i);
  assert.match(sqlNoComments, /grant execute on function nils_consultation\.consulter\(text, text, jsonb\) to nils_engine;/i);
  assert.doesNotMatch(sqlNoComments, /\b(insert into|update\s+public\.|delete from|truncate\s+|kg_consulter|sha256|position\s*\()\b/i);
  for (const sec of SECTEURS_EOS) {
    assert.ok(sqlNoComments.includes(`'${sec}'`), `Secteur manquant dans SQL : ${sec}`);
  }
});

test('SQL 01b retour arriere + 02 test refus (dont T5 secteur seul = 0 fiche)', () => {
  const ret = fs.readFileSync(path.join(SQL_DIR, '01b_nils_consultation_eos_lot2a_RETOUR.sql'), 'utf8');
  assert.match(ret, /drop schema if exists nils_consultation cascade;/i);
  assert.doesNotMatch(ret, /drop schema.*engine/i);
  const tSql = fs.readFileSync(path.join(SQL_DIR, '02_test_refus_eos_lot2a.sql'), 'utf8');
  assert.match(tSql, /T1_kg_consulter_refuse/);
  assert.match(tSql, /T5_secteur_seul_0_fiche/);
  assert.match(tSql, /T5b_secteur_mot_hors_sujet_0_fiche/);
  assert.match(tSql, /T7_privileges_stricts/);
  assert.doesNotMatch(tSql, /sha256/i);
});

// 2. Porte de pertinence (secteur seul, mots vides, faux positifs sous-chaine)
test('Porte de pertinence : secteur seul SANS mot-cle correspondant renvoie 0 fiche (redacteur ne recoit rien)', () => {
  const corpus = [
    makeValidFiche({ code: 'DEP_01', secteur: 'depart', dit: 'En cas de slice au driver, vérifier la face.' }),
    makeValidFiche({ code: 'FER_01', secteur: 'fers', dit: 'Il est différent de fermer la face pour un fer 7.', leviers: ['contact'] }),
    makeValidFiche({ code: 'COND_01', secteur: 'conditions', dit: 'Souvent la balle monte trop.', leviers: ['trajectoire'] }),
  ];

  // Secteur seul sans question -> 0 fiche
  const r1 = simulerPortePertinenceSql(corpus, { secteur: 'depart', question: '' });
  assert.equal(r1.ok, true);
  assert.equal(r1.resultat.total, 0);
  assert.deepEqual(r1.resultat.fiches, []);

  // Secteur + uniquement mots vides / generiques golf -> 0 fiche
  const r2 = simulerPortePertinenceSql(corpus, { secteur: 'depart', question: 'Comment améliorer mon jeu de golf sur le parcours ?' });
  assert.equal(r2.ok, true);
  assert.equal(r2.resultat.total, 0);

  // Secteur + mot sans correspondance -> 0 fiche
  const r3 = simulerPortePertinenceSql(corpus, { secteur: 'depart', question: 'xylophone astrophysique' });
  assert.equal(r3.ok, true);
  assert.equal(r3.resultat.total, 0);

  // Faux positif sous-chaine bloque : 'vent' ne doit PAS matcher 'souvent'
  const r4 = simulerPortePertinenceSql(corpus, { secteur: 'conditions', question: 'jouer dans le vent' });
  assert.equal(r4.ok, true);
  assert.equal(r4.resultat.total, 0);

  // Correspondance exacte par mot entier -> 1 fiche avec score_mots >= 1
  const r5 = simulerPortePertinenceSql(corpus, { secteur: 'depart', question: 'je slice au driver' });
  assert.equal(r5.ok, true);
  assert.equal(r5.resultat.total, 1);
  assert.equal(r5.resultat.fiches[0].code, 'DEP_01');
  assert.ok(r5.resultat.fiches[0].score_mots >= 1);
});

// 3. EOS Fiches workflow tests
const eosWf = buildEosFichesWorkflow();
const codePrepEos = eosWf.nodes.find(n => n.name === 'Préparer requête EOS').parameters.jsCode;
const codeFmtEos = eosWf.nodes.find(n => n.name === 'Formater CC-2').parameters.jsCode;

test('EOS Fiches workflow : inactif, availableInMCP=false, callerIds = Appels uniquement, sans SHA-256', () => {
  assert.equal(eosWf.active, false);
  assert.equal(eosWf.settings.availableInMCP, false);
  assert.equal(eosWf.settings.callerPolicy, 'workflowsFromAList');
  assert.equal(eosWf.settings.callerIds, APPELS_WORKFLOW_ID);
  assert.doesNotMatch(JSON.stringify(eosWf), /sha256/i);
  const execNode = eosWf.nodes.find(n => n.type === 'n8n-nodes-base.executeWorkflow');
  assert.equal(execNode.parameters.workflowId.value, PASSERELLE_WORKFLOW_ID);
});

test('EOS Fiches Préparer requête : zero identite, compte technique fixe, 10 secteurs + detection auto', () => {
  for (const sec of SECTEURS_EOS) {
    const out = runN8nCode(codePrepEos, {
      capacite: 'eos.rechercher',
      identite: { joueur_id: '11111111-2222-4333-8444-555555555555', compte: 'secret@example.com' },
      parametres: { question: 'Ma question test', theme: sec },
    })[0].json;
    assert.equal(out.base, 'eos');
    assert.equal(out.compte, EOS_MEMBRE_TECHNIQUE);
    assert.equal(out.fonction, 'conseil_fiches_lire');
    assert.equal(out.args.secteur, sec);
    assert.equal(out.args.limite, 3);
    assert.equal(JSON.stringify(out).includes('11111111'), false);
    assert.equal(JSON.stringify(out).includes('secret@example.com'), false);
  }
  const auto = runN8nCode(codePrepEos, {
    capacite: 'eos.rechercher',
    parametres: { question: 'Pourquoi je fais un slice au driver ?', theme: '' },
  })[0].json;
  assert.equal(auto.args.secteur, 'depart');
});

test('EOS Fiches Formater CC-2 : nominal valide (1-3 fiches), ne_pas_citer, 0 LLM', () => {
  const f1 = makeValidFiche({ code: 'DEP_01', secteur: 'depart', score_mots: 2 });
  const f2 = makeValidFiche({ code: 'DEP_02', secteur: 'depart', score_mots: 1, dit: 'Deuxieme fiche depart valide.' });
  const cc2 = runN8nCode(
    codeFmtEos,
    { ok: true, mode: 'L', resultat: { fiches: [f1, f2], total: 2 } },
    { 'Préparer requête EOS': { _meta: { capacite: 'eos.rechercher', secteur: 'depart' } } }
  )[0].json;
  assert.equal(cc2.v, 1);
  assert.equal(cc2.statut, 'ok');
  assert.deepEqual(cc2.ne_pas_citer, ['DEP_01', 'DEP_02']);
  assert.equal(cc2.resultat.fiches.length, 2);
  assert.equal(cc2.resultat.fiches[0].integrite, 'conforme');
  assert.equal(cc2.trace.appels_llm, 0);
});

test('EOS Fiches Formater CC-2 : vide (0 fiche) et indisponible propres -> rien transmis au redacteur', () => {
  const vide = runN8nCode(
    codeFmtEos,
    { ok: true, mode: 'L', resultat: { fiches: [], total: 0 } },
    { 'Préparer requête EOS': { _meta: { capacite: 'eos.rechercher', secteur: 'depart' } } }
  )[0].json;
  assert.equal(vide.statut, 'vide');
  assert.deepEqual(vide.resultat.fiches, []);
  assert.deepEqual(vide.ne_pas_citer, []);

  const indisp = runN8nCode(
    codeFmtEos,
    { ok: false, erreur: 'base_indisponible' },
    { 'Préparer requête EOS': { _meta: { capacite: 'eos.rechercher' } } }
  )[0].json;
  assert.equal(indisp.statut, 'indisponible');
  assert.equal(indisp.resultat, null);
});

test('EOS Fiches Formater CC-2 : rejet score_mots = 0, statut != valide, >3 fiches, fuite UUID', () => {
  const ctx = { 'Préparer requête EOS': { _meta: { capacite: 'eos.rechercher' } } };

  // score_mots = 0 rejete
  const scoreZero = makeValidFiche({ score_mots: 0 });
  assert.equal(runN8nCode(codeFmtEos, { ok: true, resultat: { fiches: [scoreZero] } }, ctx)[0].json.statut, 'erreur');

  // statut brouillon
  const brouillon = makeValidFiche({ statut: 'brouillon' });
  assert.equal(runN8nCode(codeFmtEos, { ok: true, resultat: { fiches: [brouillon] } }, ctx)[0].json.statut, 'erreur');

  // > 3 fiches
  const four = [1, 2, 3, 4].map(i => makeValidFiche({ code: `DEP_0${i}` }));
  assert.equal(runN8nCode(codeFmtEos, { ok: true, resultat: { fiches: four } }, ctx)[0].json.statut, 'erreur');

  // UUID dans texte
  const uuidLeak = makeValidFiche({ dit: 'Joueur 11111111-2222-4333-8444-555555555555 slice' });
  assert.equal(runN8nCode(codeFmtEos, { ok: true, resultat: { fiches: [uuidLeak] } }, ctx)[0].json.statut, 'erreur');
});

// 4. Passerelle patch tests
const passerelleRef = JSON.parse(fs.readFileSync(path.join(REF_DIR, '07_passerelle_TQj1bKR4fn6kao6t.json'), 'utf8'));
test('Passerelle patch : ajoute callerId EOS Fiches sans toucher noeuds ni credentials', () => {
  const patched = patchPasserelleLot2a(passerelleRef, DEFAULT_EOS_FICHES_PLACEHOLDER);
  assert.equal(
    patched.settings.callerIds,
    `YruyAHdECJrL0ir5,WcoVpIX7S5ZWtOcS,${DEFAULT_EOS_FICHES_PLACEHOLDER}`
  );
  assert.deepEqual(patched.nodes, passerelleRef.nodes);
  assert.deepEqual(patched.connections, passerelleRef.connections);
});

// 5. Appels patch tests
const appelsRef = JSON.parse(fs.readFileSync(path.join(REF_DIR, '04_appels_o0MVV1XOixXN3S18.json'), 'utf8'));
const TEST_EOS_WF_ID = 'EosFichesLot2aId1';
const appelsPatched = patchAppelsLot2a(appelsRef, TEST_EOS_WF_ID);
const codePrepAppels = appelsPatched.nodes.find(n => n.name === 'Préparer les appels').parameters.jsCode;
const codeLireAppels = appelsPatched.nodes.find(n => n.name === 'Lire la réponse').parameters.jsCode;

test('Appels patch : sans sha256Pure, placeholder bloque, eos.rechercher ouvert, eos.consulter FERME', () => {
  assert.doesNotMatch(codeLireAppels, /sha256Pure/);
  const patchedPlaceholder = patchAppelsLot2a(appelsRef, DEFAULT_EOS_FICHES_PLACEHOLDER);
  const codePrepPh = patchedPlaceholder.nodes.find(n => n.name === 'Préparer les appels').parameters.jsCode;
  const ph = runN8nCode(codePrepPh, {
    t0: 1000,
    budget_ms: 25000,
    identite: { data_autorisee: true, session_fanzone: 'sess-1', compte: 'abc' },
    appels: [{ competence: 'eos', capacite: 'eos.rechercher', parametres: { question: 'slice' } }],
  })[0].json;
  assert.equal(ph.bloque, 'non_isole_en_recette');

  const out = runN8nCode(codePrepAppels, {
    t0: 1000,
    tour: 2,
    budget_ms: 25000,
    garde_budget: { tarifs_indirects: { 'gpt-6.2-sol': { entree: 1, sortie: 2 } } },
    identite: {
      data_autorisee: true,
      session_fanzone: 'sess-kris',
      joueur_id: '11111111-2222-4333-8444-555555555555',
      compte: 'kris-compte',
      sceau: { joueur_id: '11111111-2222-4333-8444-555555555555' },
    },
    historique_calendrier: [],
    appels: [
      { competence: 'eos', capacite: 'eos.rechercher', parametres: { question: 'Pourquoi je slice au driver ?', theme: 'depart' }, justification: 'tech' },
      { competence: 'eos', capacite: 'eos.consulter', parametres: { intention: 'sentrainer', symptome: 'PUT-00' }, justification: 'exo' },
      { competence: 'calendrier', capacite: 'calendrier.rechercher', parametres: { message: 'tournois en mai' }, justification: 'cal' },
    ],
  });
  const [rRech, rCons, rCal] = out.map(x => x.json);
  assert.equal(rRech.bloque, null);
  assert.equal(rRech.eos_fiches, true);
  assert.equal(rRech.cc1.sujet_id, null);
  assert.equal(rCons.bloque, 'non_isole_en_recette');
  assert.equal(rCal.bloque, null);
});

test('Appels Lire la réponse : schema strict, passages <= 1080 car, ne_pas_citer, statut vide passe 0 passage, rejet score_mots=0', () => {
  const longText = 'Conseil golfique detaille '.repeat(60).trim();
  const f1 = makeValidFiche({ code: 'PUT_15', secteur: 'putting', score_mots: 2 });
  const tempsRestant = {
    n: 1,
    competence: 'eos',
    capacite: 'eos.rechercher',
    eos_fiches: true,
    personnelle: false,
    t0: Date.now() - 50,
    ecoule_avant_ms: 0,
    budget_appel_ms: 12000,
  };

  // Nominal
  const ok = runN8nCode(
    codeLireAppels,
    {
      v: 1,
      capacite: 'eos.rechercher',
      statut: 'ok',
      resultat: { fiches: [{ ...f1, titre: 'putting', texte: longText, integrite: 'conforme' }] },
      conclusions_interdites: ['citer un code de fiche'],
      trace: { appels_llm: 0 },
    },
    { 'Temps restant': tempsRestant }
  )[0].json;
  assert.equal(ok.motif, null);
  assert.equal(ok.cc2.statut, 'ok');
  assert.deepEqual(ok.cc2.ne_pas_citer, ['PUT_15']);
  assert.ok(ok.cc2.resultat.passages.length >= 2);
  for (const p of ok.cc2.resultat.passages) assert.ok(p.texte.length <= 1080);

  // Statut vide (0 fiche suite a porte de pertinence) -> 0 passage transmis au redacteur
  const vide = runN8nCode(
    codeLireAppels,
    {
      v: 1,
      capacite: 'eos.rechercher',
      statut: 'vide',
      resultat: { fiches: [], total: 0 },
      ne_pas_citer: [],
      conclusions_interdites: ['inventer une fiche'],
      trace: { appels_llm: 0 },
    },
    { 'Temps restant': tempsRestant }
  )[0].json;
  assert.equal(vide.cc2.statut, 'vide');
  assert.equal((vide.cc2.resultat || {}).passages, undefined);

  // Rejet si score_mots = 0
  const ko = runN8nCode(
    codeLireAppels,
    {
      v: 1,
      capacite: 'eos.rechercher',
      statut: 'ok',
      resultat: { fiches: [{ ...f1, score_mots: 0, titre: 'putting', texte: 'abc', integrite: 'conforme' }] },
      conclusions_interdites: [],
      trace: { appels_llm: 0 },
    },
    { 'Temps restant': tempsRestant }
  )[0].json;
  assert.equal(ko.cc2.statut, 'erreur');
  assert.equal(ko.motif, 'fiche_non_conforme_schema_lot2a');
});

console.log(`\nTOTAL : ${passed}/${passed} PASS (0 echec)`);
