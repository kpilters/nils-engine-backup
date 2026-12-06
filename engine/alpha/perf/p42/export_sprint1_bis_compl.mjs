import crypto from 'node:crypto';
import fs from 'node:fs';
import { patchCalendrierComplement, patchRacComplement } from './lot_sprint1_bis_compl.mjs';

const IN_DIR = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/scratch/sprint1_bis_p43';
const OUT_DIR = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/scratch/sprint1_bis_compl';
fs.mkdirSync(OUT_DIR, { recursive: true });

const calBase = JSON.parse(fs.readFileSync(`${IN_DIR}/calendrier_sprint1_bis.json`, 'utf8'));
const racBase = JSON.parse(fs.readFileSync(`${IN_DIR}/rac_sprint1_bis.json`, 'utf8'));

const calOut = patchCalendrierComplement(calBase);
const racOut = patchRacComplement(racBase);

const sha = s => crypto.createHash('sha256').update(s).digest('hex');

const calPath = `${OUT_DIR}/calendrier_sprint1_bis_compl.json`;
const racPath = `${OUT_DIR}/rac_sprint1_bis_compl.json`;
const calStr = JSON.stringify(calOut, null, 2);
const racStr = JSON.stringify(racOut, null, 2);
fs.writeFileSync(calPath, calStr, 'utf8');
fs.writeFileSync(racPath, racStr, 'utf8');

function diffNodes(a, b) {
  const byName = new Map(a.nodes.map(n => [n.name, JSON.stringify(n)]));
  return b.nodes.filter(n => byName.get(n.name) !== JSON.stringify(n)).map(n => n.name);
}

console.log('EXPORT CALENDRIER:', calPath, 'bytes=' + Buffer.byteLength(calStr), 'sha256=' + sha(calStr));
console.log('  changed nodes:', diffNodes(calBase, calOut));
console.log('EXPORT RAC:', racPath, 'bytes=' + Buffer.byteLength(racStr), 'sha256=' + sha(racStr));
console.log('  changed nodes:', diffNodes(racBase, racOut));
