// Assemble le candidat V2-RECOPIE à partir du candidat v0.4.2-r-cand (0da0d185…, lu, jamais modifié) : seul le code de « v0.4 Validation et restitution » change
// (modules v0.4 de V04_2R inchangés, plus recopie_v04.js, et src/noeuds/n_validation.js de ce dossier). Écrit aussi le fichier destiné à « modifier » sur
// l'emplacement stable et les lignes PROPOSÉES pour CODES_ADMIS_E15.txt. Aucun réseau, aucun envoi.
// Usage : node assembler_candidat.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), BASE = path.join(R, '..', 'V04_2R');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const SHA_BASE = '0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0';
const NOEUD = 'v0.4 Validation et restitution';
const APPELANT = '4U4zWJNCNq1GNvk3';
const baseBrut = fs.readFileSync(path.join(BASE, 'candidat/workflow_conducteur_v0_4_2r_cand.json'));
if (sha(baseBrut) !== SHA_BASE) throw new Error('candidat de base inattendu : ' + sha(baseBrut));
const base = JSON.parse(baseBrut);
const MODULES = ['drapeaux', 'aiguillage', 'normaliseurs', 'validation_propositions', 'restitution', 'selection_v04', 'chiffres_v04', 'debrief_v04', 'sha256_pur', 'blocs_v04', 'redaction_v04', 'provenance_v04', 'latence_v04'].map(n => [n, path.join(BASE, 'src', n + '.js')]);
// même préambule que V04_2R/build/assembler_candidat.js (vérifié ci-dessous en reconstruisant le code de base à l'octet)
const prelude = mods => {
  let p = '// ---- modules v0.4 intégrés (sources : V04_1/src, empreintes dans MANIFESTE) ----\nconst __mods = {};\nconst __req = n => { if (!(n in __mods)) throw new Error("V04 : module absent " + n); return __mods[n]; };\n';
  for (const [n, f] of mods) { const src = fs.readFileSync(f, 'utf8'); p += `(function () { const module = { exports: {} }; const require = __req;\n${src}\n__mods[${JSON.stringify('./' + n + '.js')}] = module.exports; })();\n`; }
  return p + '// ---- fin des modules ----\n';
};
const noeudBase = base.nodes.find(n => n.name === NOEUD);
if (prelude(MODULES) + fs.readFileSync(path.join(BASE, 'src/noeuds/n_validation.js'), 'utf8') !== noeudBase.parameters.jsCode) throw new Error('reconstruction du code de base différente : sources de V04_2R modifiées ?');
const code = prelude([...MODULES, ['recopie_v04', path.join(R, 'src/recopie_v04.js')]]) + fs.readFileSync(path.join(R, 'src/noeuds/n_validation.js'), 'utf8');
const cand = JSON.parse(baseBrut);
cand.name = 'NILS — Conducteur v0.4.2-r-rc-cand (RECETTE, inactif)';
cand.nodes.find(n => n.name === NOEUD).parameters.jsCode = code;
const out = path.join(R, 'candidat'); fs.mkdirSync(out, { recursive: true });
const txt = JSON.stringify(cand, null, 2);
fs.writeFileSync(path.join(out, 'workflow_conducteur_v0_4_2r_rc_cand.json'), txt);
const codes = JSON.parse(fs.readFileSync(path.join(BASE, 'candidat/codes_noeuds_v04.json')));
codes[NOEUD] = code;
fs.writeFileSync(path.join(out, 'codes_noeuds_v04.json'), JSON.stringify(codes, null, 2));
// Fichier de « modifier » : les quatre clés émises par n8n_acces (E9). Réglages = les neuf clés rendues par l'emplacement (V2-EMPL §4, sans « binaryMode »),
// conservation D-113, availableInMCP false, appelant unique.
const reglages = { ...cand.settings, callerPolicy: 'workflowsFromAList', callerIds: APPELANT, availableInMCP: false, saveDataSuccessExecution: 'all', saveDataErrorExecution: 'all', saveManualExecutions: true };
delete reglages.binaryMode;
const attendus = { saveExecutionProgress: false, executionTimeout: 150, executionOrder: 'v1' };
for (const [k, v] of Object.entries(attendus)) if (reglages[k] !== v) throw new Error('réglage différent de V2-EMPL : ' + k);
if (Object.keys(reglages).length !== 9) throw new Error('neuf réglages attendus : ' + Object.keys(reglages).join(','));
const empl = JSON.stringify({ name: 'NILS ENGINE — Conducteur emplacement stable', nodes: cand.nodes, connections: cand.connections, settings: reglages }, null, 2);
fs.writeFileSync(path.join(out, 'emplacement_7DOJzipKe6FNqAPJ_modifier.json'), empl);
// Lignes proposées pour CODES_ADMIS_E15.txt (à ajouter seulement après qualification QUALYS et présence du candidat sur main)
const tag = 'v0.4.2-r-rc:' + sha(txt);
const lignes = cand.nodes.filter(n => n.parameters && typeof n.parameters.jsCode === 'string' && /\brequire\s*\(/i.test(n.parameters.jsCode)).map(n => sha(Buffer.from(n.parameters.jsCode, 'utf8')) + '  ' + n.name + '  ' + tag);
fs.writeFileSync(path.join(R, 'CODES_E15_PROPOSES.txt'), ['# PROPOSITION (non appliquee) pour preparation/K2/n8n_acces/CODES_ADMIS_E15.txt -- candidat V2-RECOPIE, fichier ' + sha(txt) + '.',
  '# A ajouter seulement apres qualification par QUALYS et presence du candidat sur main. Seule la ligne "' + NOEUD + '" porte une empreinte nouvelle.', ...lignes].join('\n') + '\n');
console.log(JSON.stringify({ base_sha256: SHA_BASE, candidat_sha256: sha(txt), octets: Buffer.byteLength(txt), noeuds: cand.nodes.length, code_validation_sha256: sha(Buffer.from(code, 'utf8')), emplacement_sha256: sha(empl), emplacement_octets: Buffer.byteLength(empl), codes_a_require: lignes.length }, null, 1));
