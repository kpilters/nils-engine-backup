import crypto from 'node:crypto';
import fs from 'node:fs';
import { patchCalendrierSaisons } from './lot_saisons_p43.mjs';

const IN_DIR = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/scratch/sprint1_bis_compl';
const OUT_DIR = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/scratch/lot_saisons_p43';
fs.mkdirSync(OUT_DIR, { recursive: true });

const calBase = JSON.parse(fs.readFileSync(`${IN_DIR}/calendrier_sprint1_bis_compl.json`, 'utf8'));
const calOut = patchCalendrierSaisons(calBase);

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const calPath = `${OUT_DIR}/calendrier_saisons_p43.json`;
const calStr = JSON.stringify(calOut, null, 2);
fs.writeFileSync(calPath, calStr, 'utf8');

const byName = new Map(calBase.nodes.map(n => [n.name, JSON.stringify(n)]));
const changed = calOut.nodes.filter(n => byName.get(n.name) !== JSON.stringify(n)).map(n => n.name);
const apNode = calOut.nodes.find(n => n.name === 'Appel calendrier1');
fs.writeFileSync(`${OUT_DIR}/cal_appel.txt`, apNode.parameters.jsCode, 'utf8');

console.log('EXPORT CALENDRIER SAISONS:', calPath, 'bytes=' + Buffer.byteLength(calStr), 'sha256=' + sha(calStr));
console.log('  changed nodes:', changed, 'Appel calendrier1 bytes=' + Buffer.byteLength(apNode.parameters.jsCode));
