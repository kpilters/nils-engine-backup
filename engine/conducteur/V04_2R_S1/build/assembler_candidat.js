// Assemble le workflow candidat v0.4.2-r-cand (ENG-09, étapes 1 et 2 : lots L, R, P, C, B) à partir de l'export GELÉ (lu, jamais modifié). Sortie : ../candidat/
// Usage : node assembler_candidat.js <export_gele.json>
// HYB-S1 : copie de l'assembleur de V04_2R, plus le module releve_v04.js et un nom de workflow distinct (v0.4.2-r-s1-cand). Noms de fichiers du candidat inchangés.
// Renommages de nœuds gelés (code, identifiant et paramètres identiques) : « Comprendre et sélectionner » → « (base) » et « Préparer la rédaction » → « (carnet) » (déjà acceptés, v0.4.1),
// et, K3-1 (D-103) : « Requête OpenAI (rédaction) » → « … (mémoire) », « Requête OpenAI (reprise) » → « … (mémoire) ». Les nœuds v0.4 prennent les noms d'origine : tout nœud gelé qui les lit par leur nom lit donc le nœud v0.4.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SRC = path.join(__dirname, '..', 'src');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const gele = fs.readFileSync(process.argv[2]);
const w = JSON.parse(gele);
const MODULES = { './normaliseurs.js': 'normaliseurs.js', './drapeaux.js': 'drapeaux.js', './aiguillage.js': 'aiguillage.js', './validation_propositions.js': 'validation_propositions.js', './restitution.js': 'restitution.js', './schema_propositions.js': 'schema_propositions.js', './controle_contexte.js': 'controle_contexte.js', './selection_v04.js': 'selection_v04.js', './chiffres_v04.js': 'chiffres_v04.js', './debrief_v04.js': 'debrief_v04.js', './comprehension_v04.js': 'comprehension_v04.js',
  './sha256_pur.js': 'sha256_pur.js', './blocs_v04.js': 'blocs_v04.js', './redaction_v04.js': 'redaction_v04.js', './provenance_v04.js': 'provenance_v04.js', './latence_v04.js': 'latence_v04.js', './effort_v04.js': 'effort_v04.js', './releve_v04.js': 'releve_v04.js' };
const prelude = noms => {
  let p = '// ---- modules v0.4 intégrés (sources : V04_1/src, empreintes dans MANIFESTE) ----\nconst __mods = {};\nconst __req = n => { if (!(n in __mods)) throw new Error("V04 : module absent " + n); return __mods[n]; };\n';
  for (const n of noms) { const src = fs.readFileSync(path.join(SRC, MODULES[n]), 'utf8'); p += `(function () { const module = { exports: {} }; const require = __req;\n${src}\n__mods[${JSON.stringify(n)}] = module.exports; })();\n`; }
  return p + '// ---- fin des modules ----\n';
};
const RI = ['./drapeaux.js', './sha256_pur.js', './blocs_v04.js', './redaction_v04.js', './releve_v04.js'];
const NOEUDS = {
  'Comprendre et sélectionner': { f: 'n_selection.js', m: ['./drapeaux.js', './selection_v04.js', './debrief_v04.js', './comprehension_v04.js'] },
  'v0.4 Aiguillage': { f: 'n_aiguillage.js', m: ['./drapeaux.js', './aiguillage.js', './selection_v04.js', './comprehension_v04.js'] },
  'v0.4 Sortie (terminal)': { f: 'n_sortie_aiguillage.js', m: [] },
  'Préparer la rédaction': { f: 'n_preparer_redaction.js', m: ['./drapeaux.js', './selection_v04.js', './comprehension_v04.js', './normaliseurs.js', './validation_propositions.js', './schema_propositions.js', './controle_contexte.js', './sha256_pur.js', './blocs_v04.js', './redaction_v04.js', './releve_v04.js'] },
  'Requête OpenAI (rédaction)': { f: 'n_requete_openai.js', etape: 'rédaction', m: RI },
  'Requête OpenAI (reprise)': { f: 'n_requete_openai.js', etape: 'reprise', m: RI },
  'v0.4 Effort (banc) (rédaction)': { f: 'n_effort.js', etape: 'rédaction', m: ['./drapeaux.js', './effort_v04.js'] },
  'v0.4 Effort (banc) (reprise)': { f: 'n_effort.js', etape: 'reprise', m: ['./drapeaux.js', './effort_v04.js'] },
  'v0.4 Validation et restitution': { f: 'n_validation.js', m: ['./drapeaux.js', './aiguillage.js', './normaliseurs.js', './validation_propositions.js', './restitution.js', './selection_v04.js', './chiffres_v04.js', './debrief_v04.js', './comprehension_v04.js', './sha256_pur.js', './blocs_v04.js', './redaction_v04.js', './provenance_v04.js', './latence_v04.js', './releve_v04.js'] }
};
const codeNoeud = nm => { const d = NOEUDS[nm]; let src = fs.readFileSync(path.join(SRC, 'noeuds', d.f), 'utf8'); if (d.etape) src = src.split('@@ETAPE@@').join(d.etape); return (d.m.length ? prelude(d.m) : '') + src; };
const byName = Object.fromEntries(w.nodes.map(n => [n.name, n]));
const modeleCode = byName['Préparer la rédaction'];
const modeleIf = byName['Appel valide ?'];
const uid = s => { const h = sha('nils-v04-' + s); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const pos = (nm, dx, dy) => [byName[nm].position[0] + dx, byName[nm].position[1] + dy];
const C = w.connections;
// renommage d'un nœud gelé : nom seul (code, identifiant, paramètres, position inchangés) ; connexions entrantes et sortantes suivent
const renommer = (ancien, nouveau) => {
  byName[ancien].name = nouveau; byName[nouveau] = byName[ancien]; delete byName[ancien];
  if (C[ancien]) { C[nouveau] = C[ancien]; delete C[ancien]; }
  for (const k of Object.keys(C)) for (const br of (C[k].main || [])) for (const e of (br || [])) if (e.node === ancien) e.node = nouveau;
};
// 0. ENG-06 : « Comprendre et sélectionner » → « (base) » ; 1. « Préparer la rédaction » → « (carnet) » ; 1 bis. K3-1 : les deux requêtes v0.3.2-mem → « (mémoire) »
const BASE = 'Comprendre et sélectionner (base)', CARNET = 'Préparer la rédaction (carnet)';
const MEM_R = 'Requête OpenAI (rédaction) (mémoire)', MEM_P = 'Requête OpenAI (reprise) (mémoire)';
renommer('Comprendre et sélectionner', BASE); renommer('Préparer la rédaction', CARNET); renommer('Requête OpenAI (rédaction)', MEM_R); renommer('Requête OpenAI (reprise)', MEM_P);
// 2. nouveaux nœuds
const code = (nm, p) => ({ parameters: { jsCode: codeNoeud(nm) }, id: uid(nm), name: nm, type: modeleCode.type, typeVersion: modeleCode.typeVersion, position: p });
const iff = JSON.parse(JSON.stringify(modeleIf));
iff.name = 'v0.4 Aiguillage seul ?'; iff.id = uid(iff.name); iff.position = pos(BASE, 120, 220);
iff.parameters.conditions.conditions[0].leftValue = '={{ $json.v04_terminal === true }}';
iff.parameters.conditions.conditions[0].id = uid('cond-terminal');
w.nodes.push(code('Comprendre et sélectionner', pos(BASE, 0, 110)), code('v0.4 Aiguillage', pos(BASE, 0, 220)), iff, code('v0.4 Sortie (terminal)', pos(BASE, 240, 440)),
  code('Préparer la rédaction', pos(CARNET, 0, 220)), code('v0.4 Validation et restitution', pos('Mémoire (delta et mesures)', 0, 220)),
  code('Requête OpenAI (rédaction)', pos(MEM_R, 0, 220)), code('Requête OpenAI (reprise)', pos(MEM_P, 0, 220)),
  code('v0.4 Effort (banc) (rédaction)', pos('Garde budget (rédaction)', 0, 220)), code('v0.4 Effort (banc) (reprise)', pos('Garde budget (reprise)', 0, 220)));
// 3. connexions
const lien = (de, vers, br = 0) => { C[de] = C[de] || { main: [] }; while (C[de].main.length <= br) C[de].main.push([]); C[de].main[br] = [{ node: vers, type: 'main', index: 0 }]; };
const suiv = de => C[de].main[0][0].node;
const apresComprendre = suiv(BASE);                                    // « Appel valide ? »
lien(BASE, 'Comprendre et sélectionner'); lien('Comprendre et sélectionner', 'v0.4 Aiguillage'); lien('v0.4 Aiguillage', 'v0.4 Aiguillage seul ?');
lien('v0.4 Aiguillage seul ?', 'v0.4 Sortie (terminal)', 0); lien('v0.4 Aiguillage seul ?', apresComprendre, 1);
const apresCarnet = suiv(CARNET);                                      // « Moteur OpenAI ? (rédaction) »
lien(CARNET, 'Préparer la rédaction'); lien('Préparer la rédaction', apresCarnet);
const apresMemoire = suiv('Mémoire (delta et mesures)');              // « C5 ombre (mesures) »
lien('Mémoire (delta et mesures)', 'v0.4 Validation et restitution'); lien('v0.4 Validation et restitution', apresMemoire);
const apresMemR = suiv(MEM_R), apresMemP = suiv(MEM_P);                // « Garde budget (rédaction) » et « Garde budget (reprise) »
lien(MEM_R, 'Requête OpenAI (rédaction)'); lien('Requête OpenAI (rédaction)', apresMemR);
lien(MEM_P, 'Requête OpenAI (reprise)'); lien('Requête OpenAI (reprise)', apresMemP);
// ENG-09 lot B (voie G1, L-7) : « v0.4 Effort (banc) » entre chaque garde budgétaire et l'appel HTTP
for (const e of ['rédaction', 'reprise']) { const g = 'Garde budget (' + e + ')', n = 'v0.4 Effort (banc) (' + e + ')', http = suiv(g); lien(g, n); lien(n, http); }
// 4. identité du candidat : distinct, inactif, aucun appelant autorisé
const cand = { name: 'NILS — Conducteur v0.4.2-r-s1-cand (RECETTE, inactif)', nodes: w.nodes, connections: C,
  settings: { ...w.settings, callerPolicy: 'workflowsFromAList', callerIds: '' }, active: false };
const out = path.join(__dirname, '..', 'candidat'); fs.mkdirSync(out, { recursive: true });
const txt = JSON.stringify(cand, null, 2);
fs.writeFileSync(path.join(out, 'workflow_conducteur_v0_4_2r_cand.json'), txt);
const codes = Object.fromEntries(Object.keys(NOEUDS).map(n => [n, codeNoeud(n)]));
fs.writeFileSync(path.join(out, 'codes_noeuds_v04.json'), JSON.stringify(codes, null, 2));
console.log(JSON.stringify({ source_sha256: sha(gele), candidat_sha256: sha(txt), octets: Buffer.byteLength(txt), noeuds: cand.nodes.length, liens: { apresComprendre, apresCarnet, apresMemoire, apresMemR, apresMemP } }, null, 1));
