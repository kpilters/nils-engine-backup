// NILS K2-V0-APPELANT — construit l'appelant V-0 à partir de la source P2-a, hors ligne.
// Lit : appelant_p2a_sdk.js, codes_noeuds_p2a.json, EMPREINTES_CODE_PAR_NOEUD.txt (P2-a). Écrit dans le dossier du script :
// appelant_v0_sdk.js, workflow_appelant_v0.json, codes_noeuds_v0.json, EMPREINTES_CODE_PAR_NOEUD_V0.txt.
// Aucun réseau, aucune connexion à n8n, aucun appel.
// Usage : node construire_appelant_v0.js [appelant_p2a_sdk.js] [codes_noeuds_p2a.json] [EMPREINTES_CODE_PAR_NOEUD.txt]
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const P2A_DIR = 'C:/NILS/nils-engine/docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/P2A_28-11/';
const srcP = process.argv[2] || P2A_DIR + 'appelant_p2a_sdk.js';
const codesP = process.argv[3] || P2A_DIR + 'codes_noeuds_p2a.json';
const empP = process.argv[4] || P2A_DIR + 'EMPREINTES_CODE_PAR_NOEUD.txt';
const OUT = __dirname;
const sha = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

let src = fs.readFileSync(srcP, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(a, b) {
  const k = src.split(a).length - 1;
  if (k !== 1) throw new Error('remplacement attendu 1 fois, trouvé ' + k + ' : ' + a.slice(0, 60));
  src = src.replace(a, () => b); n++;
}

// 1. Paramètres : identifiant du conducteur visé et deux tables propres à V-0
rep("// NILS P2-a — Paramètres du lancement. À RENSEIGNER PAR KRIS au moment du GO Cloud (aucune valeur par défaut exploitable : sans GO, la garde refuse).\\nreturn [{ json: { go_ref: '', mode: 'arret', plafond_usd: 3 } }];",
  "// NILS V-0 — Paramètres du lancement (appelant de recette du candidat v0.4, dérivé de P2-a). À RENSEIGNER PAR KRIS au moment du GO Cloud (aucune valeur par défaut exploitable : sans GO ou avec un identifiant non remplacé, la garde refuse).\\n// conducteur_id : A REMPLACER PAR L'IDENTIFIANT DU CANDIDAT IMPORTE (partie de l'adresse après /workflow/). Seul endroit où cet identifiant s'écrit. Jamais celui du gel.\\n// table_registre_id et table_rapports_id : identifiants des deux tables de données PROPRES à V-0 (registre et rapports), distinctes de celles de P2-a.\\nreturn [{ json: { go_ref: '', mode: 'arret', plafond_usd: 3, conducteur_id: 'A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE', table_registre_id: 'A_REMPLACER_PAR_ID_TABLE_REGISTRE_V0', table_rapports_id: 'A_REMPLACER_PAR_ID_TABLE_RAPPORTS_V0' } }];");

// 2. Garde : accepte et contrôle les trois identifiants, les transmet
rep("// NILS P2-a — Garde du lancement (appelant de banc isolé, 28/11). Aucun appel sans GO distinct de Kris.",
    "// NILS V-0 — Garde du lancement (appelant de recette du candidat v0.4, dérivé de P2-a). Aucun appel sans GO distinct de Kris.");
rep("const OK = ['go_ref', 'mode', 'plafond_usd'];", "const OK = ['go_ref', 'mode', 'plafond_usd', 'conducteur_id', 'table_registre_id', 'table_rapports_id'];");
rep("return [{ json: { go_ref: c.go_ref, plafond_usd: c.plafond_usd, conducteur: 'crSYXfMwpLb9zhEN' } }];",
    "const ID = /^[A-Za-z0-9]{10,40}$/;\\nfor (const k of ['conducteur_id', 'table_registre_id', 'table_rapports_id']) if (!ID.test(String(c[k] || ''))) refus(k + ' : identifiant n8n attendu (valeur a remplacer)');\\nif (c.conducteur_id === 'crSYXfMwpLb9zhEN') refus('conducteur_id : le conducteur gele ne se vise pas depuis V-0');\\nconst P2A_TABLES = ['7WP50lh2hvfuxOkn', 's1ba4ai3F5zZY1Fc'];\\nif (P2A_TABLES.includes(c.table_registre_id) || P2A_TABLES.includes(c.table_rapports_id)) refus('tables de P2-a interdites : registre et rapports de V-0 distincts');\\nif (c.table_registre_id === c.table_rapports_id) refus('registre et rapports : deux tables distinctes attendues');\\nreturn [{ json: { go_ref: c.go_ref, plafond_usd: c.plafond_usd, conducteur: c.conducteur_id, registre: c.table_registre_id, rapports: c.table_rapports_id } }];");

// 3. Tables de données : identifiants lus dans la sortie de la garde
const RL = k => "{ __rl: true, mode: 'id', value: expr(\"{{ $('Garde P2-a').first().json." + k + " }}\") }";
const REG = "{ __rl: true, mode: 'id', value: '7WP50lh2hvfuxOkn' }";
const cnt = src.split(REG).length - 1;
if (cnt !== 3) throw new Error('registre : 3 occurrences attendues, ' + cnt);
src = src.split(REG).join(RL('registre')); n++;
rep("{ __rl: true, mode: 'id', value: 's1ba4ai3F5zZY1Fc' }", RL('rapports'));

// 4. Conducteur visé : identifiant lu dans la sortie de la garde
rep("name: 'Conducteur gelé (C5 ombre)'", "name: 'Conducteur visé (candidat v0.4)'");
rep("workflowId: { __rl: true, mode: 'id', value: 'crSYXfMwpLb9zhEN' }", "workflowId: { __rl: true, mode: 'id', value: expr(\"{{ $('Garde P2-a').first().json.conducteur }}\") }");

// 5. Credential : nom seul, sans identifiant
rep("credentials: { postgres: { id: 'RnVmtAcnLn3TDf0f', name: 'NILS EOS Recette - n8n' } }", "credentials: { postgres: { name: 'NILS EOS Recette - n8n' } }");

// 6. Nom du workflow et du déclencheur
rep("workflow('p2a-appelant', 'NILS — Appelant banc P2-a (inactif, non exécuté)')", "workflow('v0-appelant', 'NILS — Appelant banc V-0 candidat v0.4 (inactif, non exécuté)')");
rep("name: 'Lancer P2-a'", "name: 'Lancer V-0'");

fs.writeFileSync(path.join(OUT, 'appelant_v0_sdk.js'), src);
console.log('groupes de remplacements appliqués :', n);

// Évaluation de la source avec un SDK factice (hors ligne) pour produire le JSON importable
const nodes = [], edges = [];
const wrap = (head, tail) => ({ head, tail, to(x) { edges.push({ from: tail, out: 0, to: x.head }); return wrap(head, x.tail); } });
function mkNode(kind, cfg) {
  const o = {
    kind, cfg,
    onTrue(c) { edges.push({ from: o, out: 0, to: c.head }); return o; },
    onFalse(c) { edges.push({ from: o, out: 1, to: c.head }); return o; },
    onDone(c) { edges.push({ from: o, out: 0, to: c.head }); return o; },
    onEachBatch(c) { edges.push({ from: o, out: 1, to: c.head }); return o; },
  };
  o.head = o; o.tail = o; o.to = x => { edges.push({ from: o, out: 0, to: x.head }); return wrap(o, x.tail); };
  nodes.push(o); return o;
}
const sdk = {
  workflow: (id, name) => ({ id, name }),
  node: c => mkNode('node', c), trigger: c => mkNode('trigger', c), ifElse: c => mkNode('if', c), splitInBatches: c => mkNode('split', c),
  nextBatch: b => ({ head: b, tail: b }), expr: s => '=' + s,
};
// workflow(id, name).add(lancer).to(...) : le SDK factice rend un objet portant add(), qui rend son argument ; le nom est lu sur la valeur d'entrée
let wfName = null;
const body = src.replace(/^import .*$/m, '').replace('export default workflow(', 'return workflow(');
new Function('workflow', 'node', 'trigger', 'ifElse', 'splitInBatches', 'nextBatch', 'expr', body)(
  (id, name) => { wfName = name; return { add: x => x }; }, sdk.node, sdk.trigger, sdk.ifElse, sdk.splitInBatches, sdk.nextBatch, sdk.expr);
const wf = { name: wfName };

const nameOf = o => o.cfg.config.name;
const typeOf = o => o.kind === 'split' ? 'n8n-nodes-base.splitInBatches' : o.kind === 'if' ? 'n8n-nodes-base.if' : o.cfg.type;
const uuid = s => { const h = sha('nils-v0-appelant|' + s); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const POS = {
  'Lancer V-0': [0, 300], 'Paramètres (à renseigner au GO)': [220, 300], 'Garde P2-a': [440, 300], 'Lire registre': [660, 300], 'Contrôle registre': [880, 300],
  'Inscrire démarrage': [1100, 300], 'Lire tarifs (lecture seule)': [1320, 300], 'Plan des 87 tours': [1540, 300], 'Un tour à la fois': [1760, 300],
  'Rapport': [1980, 120], 'Écrire rapport': [2200, 120], 'Inscrire fin': [2420, 120],
  'Appel': [1980, 480], 'Tour à jouer ?': [2200, 480], 'Conducteur visé (candidat v0.4)': [2420, 400], 'Valider': [2640, 480],
};
const jnodes = nodes.map(o => {
  const c = o.cfg.config; const nm = nameOf(o);
  const j = { parameters: JSON.parse(JSON.stringify(c.parameters || {})), id: uuid(nm), name: nm, type: typeOf(o), typeVersion: o.cfg.version, position: POS[nm] || [0, 0] };
  if (c.credentials) j.credentials = c.credentials;
  for (const k of ['onError', 'alwaysOutputData', 'executeOnce']) if (c[k] !== undefined) j[k] = c[k];
  return j;
});
// Entrée du .to(...) racine : lancer -> params ... déjà enregistrées par les appels .to ; vérification de la présence du déclencheur
const conns = {};
for (const e of edges) {
  const f = nameOf(e.from); conns[f] = conns[f] || { main: [] };
  while (conns[f].main.length <= e.out) conns[f].main.push([]);
  conns[f].main[e.out].push({ node: nameOf(e.to), type: 'main', index: 0 });
}
const wfJson = { name: wf.name, nodes: jnodes, connections: conns, active: false, settings: { executionOrder: 'v1', availableInMCP: false }, pinData: {}, tags: [] };
fs.writeFileSync(path.join(OUT, 'workflow_appelant_v0.json'), JSON.stringify(wfJson, null, 2) + '\n');

// Codes et empreintes par nœud
const codes = {}; for (const j of jnodes) if (j.type === 'n8n-nodes-base.code') codes[j.name] = j.parameters.jsCode;
fs.writeFileSync(path.join(OUT, 'codes_noeuds_v0.json'), JSON.stringify(codes, null, 1) + '\n');
const p2a = JSON.parse(fs.readFileSync(codesP, 'utf8'));
const empP2a = Object.fromEntries(fs.readFileSync(empP, 'utf8').split('\n').filter(Boolean).map(l => { const m = l.match(/^([0-9a-f]{64})\s+(.*)$/); return [m[2], m[1]]; }));
let ctl = 0; for (const k of Object.keys(p2a)) { if (sha(p2a[k]) !== empP2a[k]) throw new Error('empreinte P2-a incohérente : ' + k); ctl++; }
fs.writeFileSync(path.join(OUT, 'EMPREINTES_CODE_PAR_NOEUD_V0.txt'), Object.keys(codes).map(k => `${sha(codes[k])}  ${k}`).join('\n') + '\n');
console.log('empreintes P2-a recalculées = fichier :', ctl + '/' + Object.keys(p2a).length);
console.log('nœuds :', jnodes.length, '| nœuds de code :', Object.keys(codes).length, '| liens :', edges.length);
console.log('--- code de chaque nœud, avant (P2-a) -> après (V-0)');
for (const k of Object.keys(p2a)) console.log((sha(p2a[k]) === sha(codes[k] || '') ? 'IDENTIQUE ' : 'MODIFIE   ') + k + '  ' + sha(p2a[k]) + '  ->  ' + sha(codes[k]));
console.log('sha256 workflow_appelant_v0.json :', sha(fs.readFileSync(path.join(OUT, 'workflow_appelant_v0.json'), 'utf8')));
console.log('sha256 appelant_v0_sdk.js        :', sha(fs.readFileSync(path.join(OUT, 'appelant_v0_sdk.js'), 'utf8')));
