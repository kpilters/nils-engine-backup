import crypto from 'node:crypto';
import fs from 'node:fs';
import { patchRacSprint1Ter } from './lot_sprint1_ter_p43.mjs';

const IN_DIR = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/scratch/sprint1_bis_compl';
const OUT_DIR = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/scratch/sprint1_ter_p43';
fs.mkdirSync(OUT_DIR, { recursive: true });

const racBase = JSON.parse(fs.readFileSync(`${IN_DIR}/rac_sprint1_bis_compl.json`, 'utf8'));
const racOut = patchRacSprint1Ter(racBase);

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const racPath = `${OUT_DIR}/rac_sprint1_ter.json`;
const racStr = JSON.stringify(racOut, null, 2);
fs.writeFileSync(racPath, racStr, 'utf8');

const byName = new Map(racBase.nodes.map(n => [n.name, JSON.stringify(n)]));
const changed = racOut.nodes.filter(n => byName.get(n.name) !== JSON.stringify(n)).map(n => n.name);

console.log('EXPORT RAC:', racPath, 'bytes=' + Buffer.byteLength(racStr), 'sha256=' + sha(racStr));
console.log('  changed nodes:', changed);
for (const name of changed) {
  const n = racOut.nodes.find(x => x.name === name);
  console.log('   ', name, JSON.stringify(n.parameters).length, 'bytes');
}
