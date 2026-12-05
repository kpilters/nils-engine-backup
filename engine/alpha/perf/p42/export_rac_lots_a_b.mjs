// NILS ENGINE — Export JSON candidat MY2fCy2AQSrpmdli (Lots A + B sur cb9645af) pour import n8n (préparation hors ligne uniquement)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildEnrichirMnemoLotA, buildGardeOubliDeltaLotA } from './lot_a_fidelite_calendrier.mjs';
import { patchValiderLotB } from './lot_b_valider_volumes.mjs';

const [inPath, outPath] = process.argv.slice(2);
if (!inPath || !outPath) {
  console.error('Usage: node export_rac_lots_a_b.mjs <rac_cb9645af.json> <out.json>');
  process.exit(1);
}

const sha = s => crypto.createHash('sha256').update(String(s || ''), 'utf8').digest('hex').slice(0, 16);
const orig = JSON.parse(fs.readFileSync(inPath, 'utf8')).workflow;
const w = JSON.parse(JSON.stringify(orig));
const byName = Object.fromEntries(w.nodes.map(n => [n.name, n]));

const report = [];
for (const [nm, newCode] of [
  ['Enrichir MNÉMO', buildEnrichirMnemoLotA()],
  ['Garde oubli delta', buildGardeOubliDeltaLotA()],
  ['Valider', patchValiderLotB(byName['Valider'].parameters.jsCode)],
  ['Valider la reprise', patchValiderLotB(byName['Valider la reprise'].parameters.jsCode)]
]) {
  const before = byName[nm].parameters.jsCode;
  new Function(nm.startsWith('Valider') ? '$json' : '$input', '$', newCode);
  byName[nm].parameters.jsCode = newCode;
  report.push({ node: nm, sha_before: sha(before), sha_after: sha(newCode), bytes: newCode.length });
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({ name: w.name, nodes: w.nodes, connections: w.connections, settings: w.settings || {} }), 'utf8');
console.log('EXPORT_RAC_LOT_AB_OK:', outPath, 'bytes:', fs.statSync(outPath).size);
console.log('REPORT:', JSON.stringify(report));
