// NILS ENGINE — P4.2 / D-M1 : construction du payload RAC depuis un export frais + inspection du Banc
import fs from 'node:fs';
import path from 'node:path';
import {
  patchComprendreEtSelectionnerP42_DM1,
  buildEnrichirMnemoP42_DM1,
  buildGardeOubliDeltaP42_DM1
} from './overlays_p42.mjs';

const [racPath, bancPath, outPath] = process.argv.slice(2);
if (!racPath || !bancPath || !outPath) {
  console.error('Usage: node build_rac_dm1.mjs <rac_export.json> <banc_export.json> <out_rac_dm1.json>');
  process.exit(1);
}

const racRaw = JSON.parse(fs.readFileSync(racPath, 'utf8'));
const w = racRaw.workflow || racRaw;
console.log('RAC:', w.id, 'versionId:', w.versionId, 'activeVersionId:', w.activeVersionId, 'sameAsDraft:', w.activeVersion?.sameAsDraft);
if (w.activeVersionId !== '86bdab0b-974f-49d2-a083-d0bb5f82137c') {
  console.error('STOP: activeVersionId RAC inattendu:', w.activeVersionId);
  process.exit(2);
}

const bancRaw = JSON.parse(fs.readFileSync(bancPath, 'utf8'));
const bw = bancRaw.workflow || bancRaw;
console.log('BANC:', bw.id, 'versionId:', bw.versionId, 'active:', bw.active);
const ptq = bw.nodes.find(n => n.name === 'Préparer tour QUALYS');
console.log('--- Préparer tour QUALYS ---');
console.log(ptq ? ptq.parameters.jsCode : 'ABSENT');
const ifNode = bw.nodes.find(n => n.name === 'If');
console.log('--- Banc If ---');
console.log(ifNode ? JSON.stringify(ifNode.parameters) : 'ABSENT');

const byName = Object.fromEntries(w.nodes.map(n => [n.name, n]));
const refs = w.nodes
  .filter(n => JSON.stringify(n.parameters || {}).includes('Comprendre et sélectionner'))
  .map(n => n.name);
console.log('NODES REFERENCING Comprendre et sélectionner:', refs);
const csOrig = byName['Comprendre et sélectionner'].parameters.jsCode;
const csNew = patchComprendreEtSelectionnerP42_DM1(csOrig);
if (csNew === csOrig) {
  console.error('STOP: patchComprendreEtSelectionnerP42_DM1 na rien modifié');
  process.exit(3);
}
byName['Comprendre et sélectionner'].parameters.jsCode = csNew;
byName['Enrichir MNÉMO'].parameters.jsCode = buildEnrichirMnemoP42_DM1();
byName['Garde oubli delta'].parameters.jsCode = buildGardeOubliDeltaP42_DM1();

for (const nm of ['Comprendre et sélectionner', 'Enrichir MNÉMO', 'Garde oubli delta']) {
  new Function('$input', '$', byName[nm].parameters.jsCode);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
const payload = {
  name: w.name,
  nodes: w.nodes,
  connections: w.connections,
  settings: w.settings || {}
};
fs.writeFileSync(outPath, JSON.stringify(payload), 'utf8');
console.log('RAC_DM1_WRITTEN_OK:', outPath, 'bytes:', fs.statSync(outPath).size);
