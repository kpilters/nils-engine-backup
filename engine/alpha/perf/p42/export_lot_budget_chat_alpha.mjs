// NILS ENGINE — Export hors ligne des 3 workflows du Lot Budget (Chat, RAC, Banc QUALYS)
// Préparation hors ligne uniquement — 0 publication, 0 appel payant.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  patchChatParametresPilote,
  patchChatPreparerReservation,
  patchChatConstruireAppel,
  patchChatPreparerCloture,
  patchChatRepondre,
  patchRacGardeBudget,
  patchBancPreparerTourQualys
} from './lot_budget_chat_alpha.mjs';

const [chatIn, racIn, bancIn, outDir] = process.argv.slice(2);
if (!chatIn || !racIn || !bancIn || !outDir) {
  console.error('Usage: node export_lot_budget_chat_alpha.mjs <chat.json> <rac.json> <banc.json> <outDir>');
  process.exit(1);
}

const sha = s => crypto.createHash('sha256').update(String(s || ''), 'utf8').digest('hex').slice(0, 16);
const loadWf = p => JSON.parse(fs.readFileSync(p, 'utf8')).workflow;
const clone = o => JSON.parse(JSON.stringify(o));

function writeAndCheck(origWf, patches, filePath, label) {
  const w = clone(origWf);
  const byName = Object.fromEntries(w.nodes.map(n => [n.name, n]));
  const changed = [];
  for (const [nm, fn] of patches) {
    const before = byName[nm].parameters.jsCode;
    const after = fn(before);
    new Function('$input', '$', after);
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

writeAndCheck(loadWf(chatIn), [
  ['Paramètres pilote', patchChatParametresPilote],
  ['Préparer la réservation', patchChatPreparerReservation],
  ["Construire l'appel", patchChatConstruireAppel],
  ['Préparer la clôture', patchChatPreparerCloture],
  ['Répondre', patchChatRepondre]
], path.join(outDir, 'chat_budget_informatif.json'), 'CHAT_BUDGET');

writeAndCheck(loadWf(racIn), [
  ['Garde budget (rédaction)', patchRacGardeBudget],
  ['Garde budget (reprise)', patchRacGardeBudget]
], path.join(outDir, 'rac_budget_modes.json'), 'RAC_BUDGET');

writeAndCheck(loadWf(bancIn), [
  ['Préparer tour QUALYS', patchBancPreparerTourQualys]
], path.join(outDir, 'banc_qualys_budget_7usd.json'), 'BANC_BUDGET');
