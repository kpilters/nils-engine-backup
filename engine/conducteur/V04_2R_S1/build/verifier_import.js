// Après import manuel dans n8n : compare l'export du workflow importé au fichier candidat (noms, types, versions, paramètres, connexions, réglages).
// Usage : node verifier_import.js <export_n8n_du_candidat_importe.json> [candidat.json]   — sortie 0 si identique, 1 sinon. Aucun appel réseau.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(z => [z, x[z]])) : x));
const imp = JSON.parse(fs.readFileSync(process.argv[2]));
const cand = JSON.parse(fs.readFileSync(process.argv[3] || path.join(__dirname, '..', 'candidat', 'workflow_conducteur_v0_4_2r_cand.json')));
const vue = w => ({ noeuds: Object.fromEntries(w.nodes.map(n => [n.name, { type: n.type, typeVersion: n.typeVersion, parameters: n.parameters, credentials: n.credentials || null }])), connexions: w.connections,
  reglages: { callerPolicy: (w.settings || {}).callerPolicy, callerIds: (w.settings || {}).callerIds || '', executionTimeout: (w.settings || {}).executionTimeout, saveDataSuccessExecution: (w.settings || {}).saveDataSuccessExecution } });
const a = vue(imp), b = vue(cand), ecarts = [];
for (const nm of new Set([...Object.keys(a.noeuds), ...Object.keys(b.noeuds)])) if (canon(a.noeuds[nm]) !== canon(b.noeuds[nm])) ecarts.push('noeud:' + nm);
if (canon(a.connexions) !== canon(b.connexions)) ecarts.push('connexions');
if (canon(a.reglages) !== canon(b.reglages)) ecarts.push('reglages:' + canon(a.reglages));
if (imp.active !== false) ecarts.push('actif');
const empreintes = Object.fromEntries(Object.entries(a.noeuds).filter(([, n]) => n.parameters && n.parameters.jsCode).map(([k, n]) => [k, crypto.createHash('sha256').update(n.parameters.jsCode).digest('hex')]));
console.log(JSON.stringify({ identique: !ecarts.length, ecarts, id_n8n: imp.id || null, version_n8n: imp.versionId || null, noeuds: imp.nodes.length, empreintes_code: empreintes }, null, 1));
process.exit(ecarts.length ? 1 : 0);
