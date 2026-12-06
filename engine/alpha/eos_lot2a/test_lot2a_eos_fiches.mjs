import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  SECTEURS_EOS,
  PASSERELLE_WORKFLOW_ID,
  APPELS_WORKFLOW_ID,
  DEFAULT_EOS_FICHES_PLACEHOLDER,
  EOS_MEMBRE_TECHNIQUE,
  sha256Pure,
  empreinteFicheEos,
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
  const base = {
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
    ...overrides,
  };
  return {
    ...base,
    sha256: overrides.sha256 ?? empreinteFicheEos(base),
  };
}

console.log('=== Tests hors ligne — Lot 2A restreint (conseil_fiches seul) ===');

// 1. SHA-256 pure JS vs Node crypto
test('sha256Pure identique a node:crypto (ASCII, accents UTF-8, vide, fiche canonique)', () => {
  const samples = [
    '',
    'hello world',
    'DEP_01|1|valide|Éviter le slice à l’impact — été, cœur, naïve, façade|Ne pas conclure trop tôt.',
    'PUT_03|2|valide|Dosage des longs putts : rythme régulier €|',
  ];
  for (const s of samples) {
    const expected = crypto.createHash('sha256').update(s, 'utf8').digest('hex');
    assert.equal(sha256Pure(s), expected, `Mismatch for: ${s}`);
  }
});

// 2. Static SQL gate checks
test('SQL 01_nils_consultation_eos_lot2a : securite, lecture seule, catalogue ferme, 10 secteurs', () => {
  const sql = fs.readFileSync(path.join(SQL_DIR, '01_nils_consultation_eos_lot2a_NON_APPLIQUEE.sql'), 'utf8');
  assert.match(sql, /create schema nils_consultation;/i);
  assert.match(sql, /security definer/i);
  assert.match(sql, /set search_path = public, pg_temp/i);
  assert.match(sql, /set_config\('transaction_read_only',\s*'on',\s*true\)/i);
  assert.match(sql, /p_fonction is distinct from 'conseil_fiches_lire'/i);
  assert.match(sql, /where cf\.statut = 'valide'/i);
  assert.match(sql, /least\(greatest\(\(a->>'limite'\)::int,\s*1\),\s*3\)/i);
  assert.match(sql, /revoke all on schema nils_consultation from public, anon, authenticated, service_role;/i);
  assert.match(sql, /grant execute on function nils_consultation\.consulter\(text, text, jsonb\) to nils_engine;/i);
  const sqlNoComments = sql.replace(/--[^\n]*/g, '');
  assert.doesNotMatch(sqlNoComments, /\b(insert into|update\s+public\.|delete from|truncate\s+|kg_consulter)\b/i);
  for (const sec of SECTEURS_EOS) {
    assert.ok(sql.includes(`'${sec}'`), `Secteur manquant dans SQL : ${sec}`);
  }
});

test('SQL 01b retour arriere + 02 test refus presents et propres', () => {
  const ret = fs.readFileSync(path.join(SQL_DIR, '01b_nils_consultation_eos_lot2a_RETOUR.sql'), 'utf8');
  assert.match(ret, /drop schema if exists nils_consultation cascade;/i);
  assert.doesNotMatch(ret, /drop schema.*engine/i);
  const tSql = fs.readFileSync(path.join(SQL_DIR, '02_test_refus_eos_lot2a.sql'), 'utf8');
  assert.match(tSql, /T1_kg_consulter_refuse/);
  assert.match(tSql, /T2_uuid_membre_refuse/);
  assert.match(tSql, /T3_identite_args_refusee/);
  assert.match(tSql, /rollback;/i);
});

// 3. EOS Fiches workflow tests
const eosWf = buildEosFichesWorkflow();
const codePrepEos = eosWf.nodes.find(n => n.name === 'Préparer requête EOS').parameters.jsCode;
const codeFmtEos = eosWf.nodes.find(n => n.name === 'Formater CC-2').parameters.jsCode;

test('EOS Fiches workflow : inactif, availableInMCP=false, callerIds = Appels uniquement, Passerelle ciblee', () => {
  assert.equal(eosWf.active, false);
  assert.equal(eosWf.settings.availableInMCP, false);
  assert.equal(eosWf.settings.callerPolicy, 'workflowsFromAList');
  assert.equal(eosWf.settings.callerIds, APPELS_WORKFLOW_ID);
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
  const f1 = makeValidFiche({ code: 'DEP_01', secteur: 'depart' });
  const f2 = makeValidFiche({ code: 'DEP_02', secteur: 'depart', dit: 'Deuxieme fiche depart valide.' });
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

test('EOS Fiches Formater CC-2 : vide et indisponible propres', () => {
  const vide = runN8nCode(
    codeFmtEos,
    { ok: true, mode: 'L', resultat: { fiches: [], total: 0 } },
    { 'Préparer requête EOS': { _meta: { capacite: 'eos.rechercher' } } }
  )[0].json;
  assert.equal(vide.statut, 'vide');

  const indisp = runN8nCode(
    codeFmtEos,
    { ok: false, erreur: 'base_indisponible' },
    { 'Préparer requête EOS': { _meta: { capacite: 'eos.rechercher' } } }
  )[0].json;
  assert.equal(indisp.statut, 'indisponible');
  assert.equal(indisp.resultat, null);
});

test('EOS Fiches Formater CC-2 : rejet SHA-256 altere, statut != valide, >3 fiches, fuite UUID', () => {
  const ctx = { 'Préparer requête EOS': { _meta: { capacite: 'eos.rechercher' } } };

  // SHA-256 altere
  const badSha = makeValidFiche({ sha256: '0'.repeat(64) });
  assert.equal(runN8nCode(codeFmtEos, { ok: true, resultat: { fiches: [badSha] } }, ctx)[0].json.statut, 'erreur');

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

test('Appels patch avec placeholder : eos.rechercher reste bloque tant que ID non renseigne', () => {
  const patchedPlaceholder = patchAppelsLot2a(appelsRef, DEFAULT_EOS_FICHES_PLACEHOLDER);
  const codePrep = patchedPlaceholder.nodes.find(n => n.name === 'Préparer les appels').parameters.jsCode;
  const res = runN8nCode(codePrep, {
    t0: 1000,
    budget_ms: 25000,
    identite: { data_autorisee: true, session_fanzone: 'sess-1', compte: 'abc' },
    appels: [{ competence: 'eos', capacite: 'eos.rechercher', parametres: { question: 'slice' } }],
  })[0].json;
  assert.equal(res.bloque, 'non_isole_en_recette');
  assert.equal(res.eos_fiches, false);
});

const TEST_EOS_WF_ID = 'EosFichesLot2aId1';
const appelsPatched = patchAppelsLot2a(appelsRef, TEST_EOS_WF_ID);
const codePrepAppels = appelsPatched.nodes.find(n => n.name === 'Préparer les appels').parameters.jsCode;
const codeLireAppels = appelsPatched.nodes.find(n => n.name === 'Lire la réponse').parameters.jsCode;

test('Appels Préparer les appels : eos.rechercher ouvert (zero identite), eos.consulter FERME, calendrier intact', () => {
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
      { competence: 'data', capacite: 'data.dossier', parametres: {} },
    ],
  });

  const [rRech, rCons, rCal, rData] = out.map(x => x.json);

  // eos.rechercher : ouvert, zero identite
  assert.equal(rRech.bloque, null);
  assert.equal(rRech.workflow_id, TEST_EOS_WF_ID);
  assert.equal(rRech.eos_fiches, true);
  assert.equal(rRech.personnelle, false);
  assert.equal(rRech.cc1.capacite, 'eos.rechercher');
  assert.equal(rRech.cc1.budget.appels_llm_max, 0);
  assert.equal(JSON.stringify(rRech.cc1).includes('11111111'), false);
  assert.equal(JSON.stringify(rRech.cc1).includes('sess-kris'), false);
  assert.equal(JSON.stringify(rRech.cc1).includes('kris-compte'), false);

  // eos.consulter : FERME (Lot 2A restreint)
  assert.equal(rCons.bloque, 'non_isole_en_recette');
  assert.equal(rCons.workflow_id, null);
  assert.equal(rCons.eos_fiches, false);

  // calendrier : non-regression intacte
  assert.equal(rCal.bloque, null);
  assert.equal(rCal.workflow_id, 'YruyAHdECJrL0ir5');
  assert.equal(rCal.eos_fiches, false);

  // data : toujours ferme
  assert.equal(rData.bloque, 'non_isole_en_recette');
});

test('Appels Lire la réponse : re-verifie SHA-256, decoupe passages <= 1080 car, ne_pas_citer, rejette alteration', () => {
  const longText = 'Conseil golfique detaille '.repeat(60).trim(); // > 1400 chars
  const f1 = makeValidFiche({ code: 'PUT_15', secteur: 'putting', dit: 'Trois putts : doser la vitesse.' });
  const cc2Valide = {
    v: 1,
    capacite: 'eos.rechercher',
    statut: 'ok',
    resultat: {
      fiches: [
        { ...f1, titre: 'putting', texte: longText, integrite: 'conforme' },
      ],
    },
    conclusions_interdites: ['citer un code de fiche'],
    trace: { appels_llm: 0 },
  };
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

  const ok = runN8nCode(codeLireAppels, cc2Valide, { 'Temps restant': tempsRestant })[0].json;
  assert.equal(ok.motif, null);
  assert.equal(ok.cc2.statut, 'ok');
  assert.deepEqual(ok.cc2.ne_pas_citer, ['PUT_15']);
  assert.equal(ok.eos_fiches.integrite_revérifiée, true);
  assert.ok(ok.cc2.resultat.passages.length >= 2, 'Le texte long doit etre decoupe en >= 2 passages');
  for (const p of ok.cc2.resultat.passages) {
    assert.ok(p.texte.length <= 1080, `Passage depasse 1080 car (${p.texte.length})`);
    assert.equal(p.source, 'fiche_eos');
    assert.equal(p.id, 'PUT_15');
    assert.equal(p.liberte, 'reformulable_sens_garde');
  }

  // Alteration sur dit apres calcul SHA-256 -> rejet
  const cc2Altere = JSON.parse(JSON.stringify(cc2Valide));
  cc2Altere.resultat.fiches[0].dit = 'Texte altere malveillant';
  const ko = runN8nCode(codeLireAppels, cc2Altere, { 'Temps restant': tempsRestant })[0].json;
  assert.equal(ko.cc2.statut, 'erreur');
  assert.equal(ko.motif, 'fiche_non_conforme_integrite_lot2a');
  assert.equal(ko.cc2.resultat, null);
  assert.equal(ko.eos_fiches.integrite_revérifiée, false);
});

console.log(`\nTOTAL : ${passed}/${passed} PASS (0 echec)`);
