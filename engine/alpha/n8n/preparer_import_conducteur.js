'use strict';
// NILS ENGINE — Alpha (Cycle 2 + Cycle 3 JEV) : prépare le workflow Conducteur RAC prêt à importer
// dans n8n Hostinger (dossier NILS-ENGINE) depuis le candidat assemblé local.
// N'affiche jamais le contenu de l'export gelé ni de données personnelles.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const RACINE = path.resolve(__dirname, '..', '..', '..');
const SOURCE = path.join(
  RACINE,
  'engine',
  'conducteur',
  'V04_2R_RAC',
  'candidat',
  'workflow_conducteur_v0_4_2r_rac_cand.json'
);
const SORTIE = process.argv[2] || 'C:\\NILS\\zeus-lab\\import_n8n\\conducteur_rac_cycle2_3_jev.json';

const ALPHA = Object.freeze({
  workflowName: 'NILS ENGINE — Conducteur RAC',
  credentials: {
    fanzone: { id: 'CiMKYSe43tzFZTSE', name: 'FanZone — nils_passerelle' },
    eos: { id: 'zmKFyaQHxy9PRjZH', name: 'EOS — nils_engine' },
    openai: { id: 'WSQpdzVhUBRiXYDs', name: 'OpenAI NILS recette' }
  },
  subworkflows: {
    appels: 'o0MVV1XOixXN3S18'
  }
});

function main() {
  if (!fs.existsSync(SOURCE)) {
    throw new Error('Candidat introuvable : ' + SOURCE);
  }
  const wf = JSON.parse(fs.readFileSync(SOURCE, 'utf8'));
  const patches = { fanzone: 0, eos: 0, openai: 0, appels: 0 };

  wf.name = ALPHA.workflowName;
  wf.active = false;

  for (const node of wf.nodes || []) {
    if (node.name === "Sceller l'identité (lecture seule)" && node.type === 'n8n-nodes-base.postgres') {
      node.credentials = { ...(node.credentials || {}), postgres: { ...ALPHA.credentials.fanzone } };
      patches.fanzone += 1;
    } else if (node.name === 'Comptes de test (lecture seule)' && node.type === 'n8n-nodes-base.postgres') {
      node.credentials = { ...(node.credentials || {}), postgres: { ...ALPHA.credentials.eos } };
      patches.eos += 1;
    }
    if (node.credentials && node.credentials.openAiApi) {
      node.credentials = { ...node.credentials, openAiApi: { ...ALPHA.credentials.openai } };
      patches.openai += 1;
    }
    if (
      (node.name === 'Appels (initial)' || node.name === 'Appels (complément)') &&
      node.type === 'n8n-nodes-base.executeWorkflow'
    ) {
      node.parameters = {
        ...(node.parameters || {}),
        workflowId: { __rl: true, mode: 'id', value: ALPHA.subworkflows.appels }
      };
      patches.appels += 1;
    }
  }

  if (patches.fanzone !== 1 || patches.eos !== 1 || patches.openai < 2 || patches.appels !== 2) {
    throw new Error('Patch incomplet : ' + JSON.stringify(patches));
  }

  const settings = {
    ...(wf.settings || {}),
    callerPolicy: 'workflowsFromSameOwner',
    saveDataSuccessExecution: 'all',
    saveDataErrorExecution: 'all',
    saveManualExecutions: true,
    availableInMCP: true
  };
  delete settings.callerIds;
  wf.settings = settings;

  const txt = JSON.stringify(wf, null, 2) + '\n';
  if (/A_RENSEIGNER/.test(txt)) {
    throw new Error('Emplacement A_RENSEIGNER encore présent après patch');
  }

  fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
  fs.writeFileSync(SORTIE, txt, 'utf8');

  const sha256 = crypto.createHash('sha256').update(txt, 'utf8').digest('hex');
  console.log(
    JSON.stringify(
      {
        sortie: SORTIE,
        name: wf.name,
        noeuds: wf.nodes.length,
        octets: Buffer.byteLength(txt, 'utf8'),
        sha256,
        patches,
        settings: {
          callerPolicy: wf.settings.callerPolicy,
          saveDataSuccessExecution: wf.settings.saveDataSuccessExecution,
          saveDataErrorExecution: wf.settings.saveDataErrorExecution,
          saveManualExecutions: wf.settings.saveManualExecutions,
          availableInMCP: wf.settings.availableInMCP
        }
      },
      null,
      2
    )
  );
}

main();
