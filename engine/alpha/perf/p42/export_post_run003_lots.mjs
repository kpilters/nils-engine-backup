// NILS ENGINE — Export & contrôle hors ligne des 3 lots post-RUN_003 (préparation uniquement, 0 publication)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { patchComprendreEtSelectionnerAxe3, patchComplementAxe3 } from './lot1_axe3_competences_jev.mjs';
import { patchParametresCalendrierAxe1, patchAppelCalendrierAxe1, patchSortieCC2Axe1 } from './lot2_axe1_fidelite_calendrier.mjs';
import { patchComprendreEtSelectionnerAxe2, patchEnrichirMnemoAxe1Et2 } from './lot3_axe2_reprise_contextuelle.mjs';

const [racIn, calIn, outDir] = process.argv.slice(2);
if (!racIn || !calIn || !outDir) {
  console.error('Usage: node export_post_run003_lots.mjs <rac_0e529d14.json> <cal_479b3f13.json> <outDir>');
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
  // Vérifier intégrité structurelle : nb nœuds, connexions, credentials inchangés
  if (w.nodes.length !== origWf.nodes.length) throw new Error(`${label}: nb noeuds modifié`);
  if (JSON.stringify(w.connections) !== JSON.stringify(origWf.connections)) throw new Error(`${label}: connexions modifiées`);
  const creds = wf => wf.nodes.map(n => [n.name, n.credentials || null]);
  if (JSON.stringify(creds(w)) !== JSON.stringify(creds(origWf))) throw new Error(`${label}: credentials modifiés`);

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify({ name: w.name, nodes: w.nodes, connections: w.connections, settings: w.settings || {} }), 'utf8');
  console.log(`${label}: OK (${w.nodes.length} noeuds, ${fs.statSync(filePath).size} octets) -> ${filePath}`);
  console.log(`  DIFFS: ${JSON.stringify(changed)}`);
}

const racOrig = loadWf(racIn);
const calOrig = loadWf(calIn);

// 1. Lot 1 (Axe 3) seul sur RAC 0e529d14
writeAndCheck(racOrig, [
  ['Comprendre et sélectionner', patchComprendreEtSelectionnerAxe3, ['$input', '$']],
  ['Complément ?', patchComplementAxe3, ['$input', '$', '$runIndex']]
], path.join(outDir, 'rac_lot1_axe3.json'), 'LOT1_RAC_AXE3');

// 2. Lot 2 (Axe 1) seul sur Calendrier 479b3f13
writeAndCheck(calOrig, [
  ['Paramètres calendrier1', patchParametresCalendrierAxe1, ['$']],
  ['Appel calendrier1', patchAppelCalendrierAxe1, ['$', '$input']],
  ['Sortie (CC-2)', patchSortieCC2Axe1, ['$', '$input']]
], path.join(outDir, 'calendrier_lot2_axe1.json'), 'LOT2_CAL_AXE1');

// 3. Lot 3 (Axe 2) seul sur RAC 0e529d14 (qualifiable/réversible seul)
writeAndCheck(racOrig, [
  ['Comprendre et sélectionner', patchComprendreEtSelectionnerAxe2, ['$input', '$']],
  ['Enrichir MNÉMO', patchEnrichirMnemoAxe1Et2, ['$input', '$']]
], path.join(outDir, 'rac_lot3_axe2_seul.json'), 'LOT3_RAC_AXE2_SEUL');

// 4. RAC combiné Lot 1 + Lot 3 (pour déploiement final après validation)
writeAndCheck(racOrig, [
  ['Comprendre et sélectionner', c => patchComprendreEtSelectionnerAxe2(patchComprendreEtSelectionnerAxe3(c)), ['$input', '$']],
  ['Complément ?', patchComplementAxe3, ['$input', '$', '$runIndex']],
  ['Enrichir MNÉMO', patchEnrichirMnemoAxe1Et2, ['$input', '$']]
], path.join(outDir, 'rac_lot1_lot3_combine.json'), 'LOT1_LOT3_RAC_COMBINE');
