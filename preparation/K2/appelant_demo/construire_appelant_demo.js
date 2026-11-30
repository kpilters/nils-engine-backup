// NILS K2-DEMO-APPELANT — construit l'appelant de démonstration du candidat v0.4.1 à partir de l'appelant V-0, hors ligne.
// Lit (sans les modifier) : ../appelant_v0/workflow_appelant_v0.json, ../appelant_v0/appelant_v0_sdk.js, ../appelant_v0/codes_noeuds_v0.json, et ./noeuds/*.js.
// Écrit dans le dossier du script : workflow_appelant_demo.json, appelant_demo_sdk.js, codes_noeuds_demo.json, EMPREINTES_CODE_PAR_NOEUD_DEMO.txt.
// Aucun réseau, aucune connexion à n8n, aucun appel. Usage : node construire_appelant_demo.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const V0 = path.join(__dirname, '..', 'appelant_v0');
const OUT = __dirname;
const sha = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const lire = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const noeud = f => lire(path.join(__dirname, 'noeuds', f)).replace(/\n$/, '');

const codesV0 = JSON.parse(lire(path.join(V0, 'codes_noeuds_v0.json')));
// Contrôle registre : code de V-0, seul le nom du nœud de garde et les libellés changent (comportement identique).
let ctrl = codesV0['Contrôle registre'];
const rep = (s, a, b) => { const k = s.split(a).length - 1; if (k < 1) throw new Error('remplacement introuvable : ' + a); return s.split(a).join(b); };
ctrl = rep(ctrl, "$('Garde P2-a')", "$('Garde démo')");
ctrl = rep(ctrl, 'P2A_REGISTRE', 'DEMO_REGISTRE');
ctrl = rep(ctrl, 'enveloppe P2-a de 3 USD epuisee', 'enveloppe de 3 USD epuisee');
ctrl = rep(ctrl, "// NILS P2-a — Contrôle du registre", "// NILS DEMO — Contrôle du registre (code de V-0, nœud de garde renommé)");

// Nouveaux codes, par ancien nom de nœud
const NOUVEAU = {
  'Paramètres (à renseigner au GO)': noeud('parametres.js'),
  'Garde P2-a': noeud('garde.js'),
  'Contrôle registre': ctrl,
  'Plan des 87 tours': noeud('plan.js'),
  'Appel': noeud('appel.js'),
  'Valider': noeud('valider.js'),
  'Rapport': noeud('rapport.js'),
};
// Noms : ancien -> nouveau
const NOMS = [['Lancer V-0', 'Lancer démo'], ['Garde P2-a', 'Garde démo'], ['Plan des 87 tours', 'Plan de démonstration'], ['Conducteur visé (candidat v0.4)', 'Conducteur visé (candidat v0.4.1)']];
const WF_ANCIEN = 'NILS — Appelant banc V-0 candidat v0.4 (inactif, non exécuté)', WF_NOUVEAU = 'NILS — Appelant de démonstration candidat v0.4.1 (inactif, non exécuté)';
const renomme = s => { for (const [a, b] of NOMS) s = s.split(a).join(b); return s.split(WF_ANCIEN).join(WF_NOUVEAU); };

// 1. JSON importable
const wf = JSON.parse(lire(path.join(V0, 'workflow_appelant_v0.json')));
let n = 0;
for (const nd of wf.nodes) if (NOUVEAU[nd.name] !== undefined) { nd.parameters.jsCode = NOUVEAU[nd.name]; n++; }
if (n !== Object.keys(NOUVEAU).length) throw new Error('nœuds de code remplacés : ' + n);
const uuid = s => { const h = sha('nils-demo-appelant|' + s); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const wf2 = JSON.parse(renomme(JSON.stringify(wf)));
for (const nd of wf2.nodes) nd.id = uuid(nd.name);
fs.writeFileSync(path.join(OUT, 'workflow_appelant_demo.json'), JSON.stringify(wf2, null, 2) + '\n');

// 2. Source lisible (SDK) : les littéraux jsCode des nœuds de code sont remplacés, puis les noms
let sdk = lire(path.join(V0, 'appelant_v0_sdk.js'));
function remplacerJsCode(src, nom, code) {
  const i = src.indexOf("name: '" + nom + "'");
  if (i < 0) throw new Error('nœud introuvable dans le SDK : ' + nom);
  const j = src.indexOf('jsCode: "', i); if (j < 0) throw new Error('jsCode introuvable : ' + nom);
  let p = j + 9; while (src[p] !== '"') p += src[p] === '\\' ? 2 : 1;
  return src.slice(0, j) + 'jsCode: ' + JSON.stringify(code) + src.slice(p + 1);
}
for (const [nom, code] of Object.entries(NOUVEAU)) sdk = remplacerJsCode(sdk, nom, code);
sdk = renomme(sdk).replace("workflow('v0-appelant'", "workflow('demo-appelant'");
fs.writeFileSync(path.join(OUT, 'appelant_demo_sdk.js'), sdk);

// 3. Codes et empreintes
const codes = {}; for (const nd of wf2.nodes) if (nd.type === 'n8n-nodes-base.code') codes[nd.name] = nd.parameters.jsCode;
fs.writeFileSync(path.join(OUT, 'codes_noeuds_demo.json'), JSON.stringify(codes, null, 1) + '\n');
fs.writeFileSync(path.join(OUT, 'EMPREINTES_CODE_PAR_NOEUD_DEMO.txt'), Object.keys(codes).map(k => `${sha(codes[k])}  ${k}`).join('\n') + '\n');
console.log('nœuds :', wf2.nodes.length, '| nœuds de code :', Object.keys(codes).length);
const anc = Object.fromEntries(Object.entries(codesV0).map(([k, v]) => [renomme(k), v]));
for (const k of Object.keys(codes)) console.log((anc[k] === codes[k] ? 'IDENTIQUE ' : 'MODIFIE   ') + k + '  ' + sha(codes[k]));
console.log('sha256 workflow_appelant_demo.json :', sha(fs.readFileSync(path.join(OUT, 'workflow_appelant_demo.json'), 'utf8')));
console.log('sha256 appelant_demo_sdk.js        :', sha(fs.readFileSync(path.join(OUT, 'appelant_demo_sdk.js'), 'utf8')));
