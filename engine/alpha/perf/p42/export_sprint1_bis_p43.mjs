// NILS ENGINE — Export hors ligne des 2 workflows candidats du Sprint 1 bis (Calendrier + RAC)
// Bases actives : Calendrier fbf8f572, RAC 58cdc5b3 — 0 publication, 0 appel payant.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  patchValiderSprint1Bis,
  patchV04ValidationSprint1Bis,
  patchComprendreEtSelectionnerSprint1Bis,
  patchGardeOubliDeltaSprint1Bis,
  patchGardeCalendrierParasiteSprint1Bis,
  patchCalendrierParametresSprint1Bis,
  patchCalendrierAppelSprint1Bis,
  patchCalendrierSortieCC2Sprint1Bis
} from './lot_sprint1_bis_p43.mjs';

const [calIn, racIn, outDir] = process.argv.slice(2);
if (!calIn || !racIn || !outDir) {
  console.error('Usage: node export_sprint1_bis_p43.mjs <cal> <rac> <outDir>');
  process.exit(1);
}

const sha = s => crypto.createHash('sha256').update(String(s || ''), 'utf8').digest('hex').slice(0, 16);
const loadWf = p => JSON.parse(fs.readFileSync(p, 'utf8')).workflow;
const clone = o => JSON.parse(JSON.stringify(o));

function writeAndCheck(origWf, patches, filePath, label) {
  const w = clone(origWf);
  const byName = Object.fromEntries(w.nodes.map(n => [n.name, n]));
  const changed = [];
  for (const [nm, fn, args] of patches) {
    const before = byName[nm].parameters.jsCode;
    const after = fn(before);
    new Function(...args, after);
    byName[nm].parameters.jsCode = after;
    changed.push({ node: nm, sha_before: sha(before), sha_after: sha(after), bytes: after.length });
  }
  if (w.nodes.length !== origWf.nodes.length) throw new Error(`${label}: nb noeuds modifié`);
  if (JSON.stringify(w.connections) !== JSON.stringify(origWf.connections)) throw new Error(`${label}: connexions modifiées`);
  const creds = wf => wf.nodes.map(n => [n.name, n.credentials || null]);
  if (JSON.stringify(creds(w)) !== JSON.stringify(creds(origWf))) throw new Error(`${label}: credentials modifiés`);

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify({ name: w.name, nodes: w.nodes, connections: w.connections, settings: w.settings || {} }), 'utf8');
  console.log(`${label}: OK (${w.nodes.length} noeuds, ${fs.statSync(filePath).size} octets) -> ${filePath}`);
  console.log(`  DIFFS: ${JSON.stringify(changed)}`);
}

writeAndCheck(loadWf(calIn), [
  ['Paramètres calendrier1', patchCalendrierParametresSprint1Bis, ['$']],
  ['Appel calendrier1', patchCalendrierAppelSprint1Bis, ['$', '$input']],
  ['Sortie (CC-2)', patchCalendrierSortieCC2Sprint1Bis, ['$', '$input']]
], path.join(outDir, 'calendrier_sprint1_bis.json'), 'CAL_SPRINT1_BIS');

writeAndCheck(loadWf(racIn), [
  ['Valider', patchValiderSprint1Bis, ['$json', '$']],
  ['Valider la reprise', patchValiderSprint1Bis, ['$json', '$']],
  ['v0.4 Validation et restitution', patchV04ValidationSprint1Bis, ['$input', '$']],
  ['Comprendre et sélectionner', patchComprendreEtSelectionnerSprint1Bis, ['$input', '$']],
  ['Garde oubli delta', patchGardeOubliDeltaSprint1Bis, ['$input', '$']],
  ['Garde calendrier parasite', patchGardeCalendrierParasiteSprint1Bis, ['$input', '$']]
], path.join(outDir, 'rac_sprint1_bis.json'), 'RAC_SPRINT1_BIS');
