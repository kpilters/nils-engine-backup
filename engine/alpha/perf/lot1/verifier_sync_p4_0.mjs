// NILS ENGINE — P4.0 : Preuve déterministe nœud par nœud de synchronisation sources dépôt <-> exports publiés post-Lot 1
// Lecture seule sur les sauvegardes, aucune publication n8n, aucun changement fonctionnel.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { applyLot1OverlayRac, applyLot1OverlayCalendrier, applyLot1OverlayBanc } from './overlays_lot1.mjs';

const ROOT = 'c:/NILS/nils-engine';
const REF_DIR = path.join(ROOT, 'engine/alpha/backups/lot1_ref_20261205');
const POST_DIR = path.join(ROOT, 'engine/alpha/backups/lot1_post_20261205');

function canon(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(canon);
  const out = {};
  for (const k of Object.keys(v).sort()) {
    if (v[k] === undefined) continue;
    out[k] = canon(v[k]);
  }
  return out;
}

function normParams(p, type) {
  const c = canon(p || {});
  if (c && typeof c === 'object') {
    const copy = { ...c };
    // n8n UI omits empty options: {} on some Postgres nodes and adds default mode: 'runOnceForAllItems' on Code nodes
    if (copy.options && typeof copy.options === 'object' && Object.keys(copy.options).length === 0) delete copy.options;
    if (type === 'n8n-nodes-base.code' && copy.mode === 'runOnceForAllItems') delete copy.mode;
    if (type === 'n8n-nodes-base.code' && copy.language === 'javaScript') delete copy.language;
    return copy;
  }
  return c;
}

function normConn(conn) {
  const out = {};
  for (const k of Object.keys(conn || {}).sort()) {
    out[k] = { main: (conn[k].main || []).map(br => (br || []).map(e => ({ node: e.node, type: e.type, index: e.index }))) };
  }
  return out;
}

function compareWorkflow(label, generated, published) {
  const gBy = Object.fromEntries(generated.nodes.map(n => [n.name, n]));
  const pBy = Object.fromEntries(published.nodes.map(n => [n.name, n]));
  const diffs = [];

  for (const nm of Object.keys(pBy)) {
    if (!gBy[nm]) diffs.push(`MISSING_IN_GEN:${nm}`);
  }
  for (const nm of Object.keys(gBy)) {
    if (!pBy[nm]) diffs.push(`EXTRA_IN_GEN:${nm}`);
  }
  let matchedNodes = 0;
  for (const nm of Object.keys(pBy)) {
    if (!gBy[nm]) continue;
    const g = gBy[nm], p = pBy[nm];
    const nd = [];
    if (g.type !== p.type) nd.push(`type:${g.type}!=${p.type}`);
    if (g.typeVersion !== p.typeVersion) nd.push(`tv:${g.typeVersion}!=${p.typeVersion}`);
    if (!!g.disabled !== !!p.disabled) nd.push(`disabled:${!!g.disabled}!=${!!p.disabled}`);
    if (JSON.stringify(normParams(g.parameters, g.type)) !== JSON.stringify(normParams(p.parameters, p.type))) {
      // Ignore pure cosmetic stickyNote content formatting if any
      if (p.type !== 'n8n-nodes-base.stickyNote') nd.push('parameters');
    }
    if (nd.length) diffs.push(`NODE[${nm}]:${nd.join(',')}`);
    else matchedNodes++;
  }

  const gConn = JSON.stringify(normConn(generated.connections));
  const pConn = JSON.stringify(normConn(published.connections));
  if (gConn !== pConn) diffs.push('CONNECTIONS_MISMATCH');

  for (const k of ['callerPolicy', 'callerIds', 'saveDataSuccessExecution', 'saveDataErrorExecution']) {
    const gv = generated.settings?.[k] ?? null;
    const pv = published.settings?.[k] ?? null;
    if (k === 'callerIds' && published.settings?.callerPolicy === 'workflowsFromSameOwner') continue;
    if (gv !== pv) diffs.push(`SETTING[${k}]:${gv}!=${pv}`);
  }

  return { label, totalNodes: published.nodes.length, matchedNodes, connectionsIdentical: gConn === pConn, diffs, ok: diffs.length === 0 };
}

// 1. Rebuild Conducteur RAC from repo sources (assembler_candidat_rac + preparer_import_conducteur + Lot 1 overlay)
const tmpRac = path.join(ROOT, 'engine/conducteur/V04_2R_RAC/candidat/_tmp_p4_0_rac.json');
execSync(`"${process.execPath}" "${path.join(ROOT, 'engine/conducteur/V04_2R_RAC/build/assembler_candidat_rac.js')}"`, { stdio: 'pipe' });
execSync(`"${process.execPath}" "${path.join(ROOT, 'engine/alpha/n8n/preparer_import_conducteur.js')}" "${tmpRac}"`, { stdio: 'pipe' });
const racRepoBase = JSON.parse(fs.readFileSync(tmpRac, 'utf8'));
fs.unlinkSync(tmpRac);
const racGen = applyLot1OverlayRac(racRepoBase);
const racPub = JSON.parse(fs.readFileSync(path.join(POST_DIR, 'MY2fCy2AQSrpmdli_Conducteur_RAC_post_lot1.json'), 'utf8'));

// 2. Rebuild Calendrier from pre-Lot 1 ref + Lot 1 P2-A overlay
const calRef = JSON.parse(fs.readFileSync(path.join(REF_DIR, 'YruyAHdECJrL0ir5_Calendrier.json'), 'utf8'));
const calGen = applyLot1OverlayCalendrier(calRef);
const calPub = JSON.parse(fs.readFileSync(path.join(POST_DIR, 'YruyAHdECJrL0ir5_Calendrier_post_lot1.json'), 'utf8'));

// 3. Rebuild Banc QUALYS from pre-Lot 1 ref + Lot 1 P3 overlay
const bancRef = JSON.parse(fs.readFileSync(path.join(REF_DIR, '1P0PhmPrmG4oVqoM_Banc_QUALYS.json'), 'utf8'));
const bancGen = applyLot1OverlayBanc(bancRef);
const bancPub = JSON.parse(fs.readFileSync(path.join(POST_DIR, '1P0PhmPrmG4oVqoM_Banc_QUALYS_post_lot1.json'), 'utf8'));

const results = [
  compareWorkflow('Conducteur RAC (MY2fCy2AQSrpmdli / d855d0c4)', racGen, racPub),
  compareWorkflow('Calendrier (YruyAHdECJrL0ir5 / eec6f90a)', calGen, calPub),
  compareWorkflow('Banc QUALYS (1P0PhmPrmG4oVqoM / 15b850ed)', bancGen, bancPub)
];

console.log(JSON.stringify({ p4_0_all_green: results.every(r => r.ok), total_nodes_verified: results.reduce((s, r) => s + r.matchedNodes, 0), results }, null, 2));
if (!results.every(r => r.ok)) process.exit(1);
