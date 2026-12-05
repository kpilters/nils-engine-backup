// NILS ENGINE — Génère le payload JSON MY2fCy2AQSrpmdli (compat Q17/Q18 minimale sur 4a2ff92c) pour déploiement n8n_alpha.ps1
import fs from 'node:fs';
import path from 'node:path';
import { patchNoeudsCompatJevQ17Q18 } from './compat_jev_q17_q18.mjs';

const [inPath, outPath] = process.argv.slice(2);
if (!inPath || !outPath) {
  console.error('Usage: node export_rac_compat_q17_q18.mjs <rac_4a2ff92c.json> <out.json>');
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(inPath, 'utf8'));
const { workflow: w, report } = patchNoeudsCompatJevQ17Q18(raw);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const payload = {
  name: w.name,
  nodes: w.nodes,
  connections: w.connections,
  settings: w.settings || {}
};
fs.writeFileSync(outPath, JSON.stringify(payload), 'utf8');
console.log('EXPORT_OK:', outPath, 'bytes:', fs.statSync(outPath).size);
console.log('REPORT:', JSON.stringify(report));
