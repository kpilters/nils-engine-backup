'use strict';

/**
 * essais_n8n.js — Tests hors ligne de assembler_n8n.js et workflows/purge.json.
 * Utilise UNIQUEMENT des workflows inventes (jamais de conducteur candidat ni d'export gele).
 * Execute avec le Node epingle : C:\NILS\outils-externes\node-v22.22.3\node.exe
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const {
  PREFIXE_NOM,
  appliquerReglagesWorkflow,
  estDansDossier,
} = require('./assembler_n8n.js');

let passes = 0;
let echecs = 0;

function test(nom, fn) {
  try {
    fn();
    passes += 1;
    process.stdout.write(`[OK] ${nom}\n`);
  } catch (err) {
    echecs += 1;
    process.stdout.write(`[KO] ${nom} : ${err.message}\n`);
  }
}

function creerWorkflowInvente() {
  return {
    name: 'Ancien nom hors prefixe',
    nodes: [
      {
        id: 'n1',
        name: 'Webhook Banc',
        type: 'n8n-nodes-base.webhook',
        typeVersion: 2,
        webhookId: 'OLD-WH-ID-999',
        position: [100, 100],
        parameters: {
          path: 'nils-engine-banc-conversation',
          authentication: 'headerAuth',
        },
        credentials: {
          httpHeaderAuth: {
            id: 'OLD_CRED_WH',
            name: 'Ancien Jeton',
          },
        },
      },
      {
        id: 'n2',
        name: 'Parametrage',
        type: 'n8n-nodes-base.code',
        typeVersion: 2,
        position: [300, 100],
        parameters: {
          jsCode:
            "const compte = '<MON_COMPTE>';\nconst fiche = '<MA_FICHE>';\nconst tarifs = '<TARIFS_JSON>';\nconst identite_imposee_porte = true;\nreturn [{ json: { ok: true } }];",
        },
      },
      {
        id: 'n3',
        name: 'Appel Conducteur',
        type: 'n8n-nodes-base.executeWorkflow',
        typeVersion: 1.1,
        position: [500, 100],
        parameters: {
          source: 'database',
          workflowId: {
            __rl: true,
            mode: 'id',
            value: 'OLD_WF_TARGET',
          },
        },
      },
      {
        id: 'n4',
        name: 'Base EOS',
        type: 'n8n-nodes-base.postgres',
        typeVersion: 2.5,
        position: [700, 100],
        parameters: {
          operation: 'executeQuery',
          query: 'select 1;',
        },
        credentials: {
          postgres: {
            id: 'OLD_CRED_EOS',
            name: 'Ancien EOS',
          },
        },
      },
    ],
    connections: {
      'Webhook Banc': { main: [[{ node: 'Parametrage', type: 'main', index: 0 }]] },
    },
    settings: {
      availableInMCP: true,
      callerPolicy: 'any',
      cleInconnueApi: 'a_retirer',
    },
  };
}

// ----------------------------------------------------------------- Tests purge.json

test('purge.json : structure, nom, requete exacte, MCP coupe, D-113', () => {
  const cheminPurge = path.join(__dirname, 'workflows', 'purge.json');
  const purge = JSON.parse(fs.readFileSync(cheminPurge, 'utf8'));
  assert.equal(purge.name, PREFIXE_NOM + 'Purge');
  assert.ok(Array.isArray(purge.nodes));
  assert.equal(purge.nodes.length, 2);

  const trig = purge.nodes.find((n) => n.type === 'n8n-nodes-base.scheduleTrigger');
  const pg = purge.nodes.find((n) => n.type === 'n8n-nodes-base.postgres');
  assert.ok(trig, 'scheduleTrigger attendu');
  assert.ok(pg, 'postgres attendu');
  assert.equal(pg.parameters.query, 'select engine.purger();');
  assert.equal(pg.credentials.postgres.name, 'EOS \u2014 nils_engine');
  assert.equal(purge.settings.availableInMCP, false);
  assert.equal(purge.settings.saveDataSuccessExecution, 'all');
  assert.equal(purge.settings.saveDataErrorExecution, 'all');
  assert.equal(purge.settings.saveManualExecutions, true);
  assert.notEqual(purge.settings.callerPolicy, 'any');
  assert.ok(purge.connections[trig.name], 'connexion depuis scheduleTrigger attendue');
});

test('purge.json : assemblage avec valeurs fictives conforme', () => {
  const cheminPurge = path.join(__dirname, 'workflows', 'purge.json');
  const purge = JSON.parse(fs.readFileSync(cheminPurge, 'utf8'));
  const r = appliquerReglagesWorkflow(purge, {
    credentials: {
      postgres: { id: 'CRED_ALPHA_EOS_01', name: 'EOS \u2014 nils_engine' },
    },
    ids_origine_interdits: ['A_COMPLETER_CRED_EOS'],
  });
  assert.equal(r.conforme, true);
  assert.equal(r.nb_noeuds, 2);
  assert.equal(r.nb_ecarts, 1);
  assert.match(r.sha256, /^[0-9a-f]{64}$/);
  assert.equal(r.workflow.nodes[1].credentials.postgres.id, 'CRED_ALPHA_EOS_01');
});

// ----------------------------------------------------------------- Tests assembler_n8n.js

test('assembler_n8n : applique tous les ecarts admis du par. 3.2 sur workflow invente', () => {
  const wf = creerWorkflowInvente();
  const valeurs = {
    nom: PREFIXE_NOM + 'Banc conversation',
    credentials: {
      'httpHeaderAuth:OLD_CRED_WH': { id: 'NEW_CRED_WH', name: 'Banc \u2014 Jeton Alpha' },
      'postgres:OLD_CRED_EOS': { id: 'NEW_CRED_EOS', name: 'EOS \u2014 nils_engine' },
    },
    cibles_executeWorkflow: {
      'Appel Conducteur': { id: 'NEW_WF_COND', name: PREFIXE_NOM + 'Conducteur' },
    },
    webhookIds: {
      'Webhook Banc': 'NEW-WH-ID-001',
    },
    appelants: {
      callerPolicy: 'workflowsFromAList',
      callerIds: ['WF_CALLER_1'],
    },
    cles_reglages_retirees: ['cleInconnueApi'],
    compte: 'COMPTE-FICTIF-SECRET-999',
    fiche: 'FICHE-FICTIVE-SECRET-888',
    tarifs: { entree: 0.15, sortie: 0.6 },
    identite_imposee_porte: false,
    ids_origine_interdits: ['OLD_CRED_WH', 'OLD_CRED_EOS', 'OLD_WF_TARGET', 'OLD-WH-ID-999'],
  };

  const r1 = appliquerReglagesWorkflow(wf, valeurs);
  const r2 = appliquerReglagesWorkflow(wf, valeurs);

  assert.equal(r1.conforme, true);
  assert.equal(r1.nb_noeuds, 4);
  assert.ok(r1.nb_ecarts >= 10);
  assert.equal(r1.sha256, r2.sha256, 'determinisme SHA-256');
  assert.equal(r1.workflow.name, PREFIXE_NOM + 'Banc conversation');
  assert.equal(r1.workflow.nodes[0].webhookId, 'NEW-WH-ID-001');
  assert.equal(r1.workflow.nodes[0].credentials.httpHeaderAuth.id, 'NEW_CRED_WH');
  assert.equal(r1.workflow.nodes[2].parameters.workflowId.value, 'NEW_WF_COND');
  assert.equal(r1.workflow.nodes[3].credentials.postgres.id, 'NEW_CRED_EOS');
  assert.equal(r1.workflow.settings.availableInMCP, false);
  assert.equal(r1.workflow.settings.callerPolicy, 'workflowsFromAList');
  assert.equal(r1.workflow.settings.callerIds, 'WF_CALLER_1');
  assert.equal(Object.prototype.hasOwnProperty.call(r1.workflow.settings, 'cleInconnueApi'), false);
  assert.ok(r1.workflow.nodes[1].parameters.jsCode.includes('COMPTE-FICTIF-SECRET-999'));
  assert.ok(r1.workflow.nodes[1].parameters.jsCode.includes('FICHE-FICTIVE-SECRET-888'));
  assert.ok(r1.workflow.nodes[1].parameters.jsCode.includes('identite_imposee_porte = false'));
});

test('assembler_n8n : refuse nom sans prefixe NILS ENGINE — ', () => {
  const wf = creerWorkflowInvente();
  const r = appliquerReglagesWorkflow(wf, {
    appelants: { callerPolicy: 'none' },
  });
  assert.equal(r.conforme, false);
  assert.ok(r.motifs_refus.includes('NOM_SANS_PREFIXE'));
});

test('assembler_n8n : refuse callerPolicy any', () => {
  const wf = creerWorkflowInvente();
  const r = appliquerReglagesWorkflow(wf, {
    nom: PREFIXE_NOM + 'Test',
    appelants: { callerPolicy: 'any' },
  });
  assert.equal(r.conforme, false);
  assert.ok(r.motifs_refus.includes('CALLER_POLICY_ANY'));
});

test('assembler_n8n : refuse identifiant d origine residuel', () => {
  const wf = creerWorkflowInvente();
  const r = appliquerReglagesWorkflow(wf, {
    nom: PREFIXE_NOM + 'Test',
    appelants: { callerPolicy: 'none' },
    ids_origine_interdits: ['OLD_WF_TARGET'],
  });
  assert.equal(r.conforme, false);
  assert.ok(r.motifs_refus.includes('ID_ORIGINE_RESIDUEL'));
});

test('assembler_n8n : refuse webhook sans authentification headerAuth', () => {
  const wf = {
    name: PREFIXE_NOM + 'Test Webhook',
    nodes: [
      {
        id: 'w1',
        name: 'WH',
        type: 'n8n-nodes-base.webhook',
        parameters: { path: 'x', authentication: 'none' },
      },
    ],
    connections: {},
    settings: { callerPolicy: 'none' },
  };
  const r = appliquerReglagesWorkflow(wf, {});
  assert.equal(r.conforme, false);
  assert.ok(r.motifs_refus.includes('WEBHOOK_SANS_AUTH'));
});

test('assembler_n8n : refuse chatTrigger sans authentification ou hors NILS ENGINE — Chat', () => {
  const wfSansAuth = {
    name: PREFIXE_NOM + 'Chat',
    nodes: [
      {
        id: 'c1',
        name: 'Chat',
        type: '@n8n/n8n-nodes-langchain.chatTrigger',
        parameters: { public: true, authentication: 'none' },
      },
    ],
    connections: {},
    settings: { callerPolicy: 'none' },
  };
  const r1 = appliquerReglagesWorkflow(wfSansAuth, {});
  assert.equal(r1.conforme, false);
  assert.ok(r1.motifs_refus.includes('CHAT_SANS_AUTH'));

  const wfHorsChat = {
    name: PREFIXE_NOM + 'Autre',
    nodes: [
      {
        id: 'c1',
        name: 'Chat',
        type: '@n8n/n8n-nodes-langchain.chatTrigger',
        parameters: { public: true, authentication: 'n8nUserAuth' },
      },
    ],
    connections: {},
    settings: { callerPolicy: 'none' },
  };
  const r2 = appliquerReglagesWorkflow(wfHorsChat, {});
  assert.equal(r2.conforme, false);
  assert.ok(r2.motifs_refus.includes('CHAT_HORS_WORKFLOW_CHAT'));

  const wfChatOk = {
    name: PREFIXE_NOM + 'Chat',
    nodes: [
      {
        id: 'c1',
        name: 'Chat',
        type: '@n8n/n8n-nodes-langchain.chatTrigger',
        parameters: { public: true, authentication: 'n8nUserAuth' },
      },
    ],
    connections: {},
    settings: { callerPolicy: 'none' },
  };
  const r3 = appliquerReglagesWorkflow(wfChatOk, {});
  assert.equal(r3.conforme, true);
});

test('assembler_n8n CLI : sortie hors depot, aucune fuite de contenu ni de donnee personnelle', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nils-assembler-test-'));
  try {
    const fEntree = path.join(tmpDir, 'source.json');
    const fValeurs = path.join(tmpDir, 'valeurs.json');
    const fSortie = path.join(tmpDir, 'sortie.json');

    fs.writeFileSync(fEntree, JSON.stringify(creerWorkflowInvente(), null, 2), 'utf8');
    fs.writeFileSync(
      fValeurs,
      JSON.stringify({
        nom: PREFIXE_NOM + 'Test CLI',
        credentials: {
          'httpHeaderAuth:OLD_CRED_WH': { id: 'CRED_WH_OK', name: 'Jeton' },
          'postgres:OLD_CRED_EOS': { id: 'CRED_EOS_OK', name: 'EOS' },
        },
        cibles_executeWorkflow: {
          'Appel Conducteur': 'WF_COND_OK',
        },
        appelants: { callerPolicy: 'none' },
        compte: 'SECRET_COMPTE_PERSONNEL_XYZ',
        fiche: 'SECRET_FICHE_PERSONNELLE_ABC',
        identite_imposee_porte: false,
      }),
      'utf8'
    );

    const script = path.join(__dirname, 'assembler_n8n.js');
    const proc = spawnSync(
      process.execPath,
      [script, '--entree', fEntree, '--valeurs', fValeurs, '--sortie', fSortie],
      { encoding: 'utf8' }
    );

    assert.equal(proc.status, 0, `code attendu 0, recu ${proc.status}: ${proc.stdout}`);
    assert.equal(proc.stderr, '');
    assert.ok(!proc.stdout.includes('SECRET_COMPTE_PERSONNEL_XYZ'), 'aucune fuite du compte');
    assert.ok(!proc.stdout.includes('SECRET_FICHE_PERSONNELLE_ABC'), 'aucune fuite de la fiche');
    assert.ok(!proc.stdout.includes('jsCode'), 'aucune fuite de contenu de noeud');
    assert.ok(!proc.stdout.includes('select 1'), 'aucune fuite SQL');

    const json = JSON.parse(proc.stdout.trim());
    assert.deepEqual(Object.keys(json).sort(), [
      'conforme',
      'motifs_refus',
      'nb_ecarts',
      'nb_noeuds',
      'sha256',
    ]);
    assert.equal(json.conforme, true);
    assert.equal(json.nb_noeuds, 4);
    assert.match(json.sha256, /^[0-9a-f]{64}$/);
    assert.ok(fs.existsSync(fSortie), 'fichier sortie cree hors depot');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('assembler_n8n CLI : refuse valeurs ou sortie dans le depot', () => {
  const script = path.join(__dirname, 'assembler_n8n.js');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nils-assembler-refus-'));
  try {
    const fEntree = path.join(tmpDir, 'source.json');
    fs.writeFileSync(fEntree, JSON.stringify(creerWorkflowInvente()), 'utf8');

    const dansDepot = path.join(__dirname, 'interdit_dans_depot.json');
    const proc = spawnSync(
      process.execPath,
      [script, '--entree', fEntree, '--valeurs', dansDepot, '--sortie', dansDepot],
      { encoding: 'utf8' }
    );
    assert.equal(proc.status, 2);
    const json = JSON.parse(proc.stdout.trim());
    assert.equal(json.conforme, false);
    assert.ok(json.motifs_refus.includes('VALEURS_DANS_DEPOT'));
    assert.ok(json.motifs_refus.includes('SORTIE_DANS_DEPOT'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('estDansDossier : detecte correctement le depot', () => {
  assert.equal(estDansDossier('C:\\NILS\\nils-engine\\engine\\alpha\\x.json', 'C:\\NILS\\nils-engine'), true);
  assert.equal(estDansDossier('C:\\Temp\\valeurs.json', 'C:\\NILS\\nils-engine'), false);
});

process.stdout.write(`\nBilan essais_n8n.js : ${passes} reussi(s), ${echecs} echec(s).\n`);
process.exit(echecs === 0 ? 0 : 1);
