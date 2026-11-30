// Assemble le workflow candidat v0.4.2-cand à partir de l'export GELÉ (lu, jamais modifié). Sortie : ../candidat/
// Usage : node assembler_candidat.js <export_gele.json>
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SRC = path.join(__dirname, '..', 'src');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const gele = fs.readFileSync(process.argv[2]);
const w = JSON.parse(gele);
const MODULES = { './normaliseurs.js': 'normaliseurs.js', './drapeaux.js': 'drapeaux.js', './aiguillage.js': 'aiguillage.js', './validation_propositions.js': 'validation_propositions.js', './restitution.js': 'restitution.js', './schema_propositions.js': 'schema_propositions.js', './controle_contexte.js': 'controle_contexte.js', './selection_v04.js': 'selection_v04.js', './chiffres_v04.js': 'chiffres_v04.js', './debrief_v04.js': 'debrief_v04.js' };
const prelude = noms => {
  let p = '// ---- modules v0.4 intégrés (sources : V04_1/src, empreintes dans MANIFESTE) ----\nconst __mods = {};\nconst __req = n => { if (!(n in __mods)) throw new Error("V04 : module absent " + n); return __mods[n]; };\n';
  for (const n of noms) { const src = fs.readFileSync(path.join(SRC, MODULES[n]), 'utf8'); p += `(function () { const module = { exports: {} }; const require = __req;\n${src}\n__mods[${JSON.stringify(n)}] = module.exports; })();\n`; }
  return p + '// ---- fin des modules ----\n';
};
const NOEUDS = {
  'Comprendre et sélectionner': { f: 'n_selection.js', m: ['./drapeaux.js', './selection_v04.js', './debrief_v04.js'] },
  'v0.4 Aiguillage': { f: 'n_aiguillage.js', m: ['./drapeaux.js', './aiguillage.js'] },
  'v0.4 Sortie (terminal)': { f: 'n_sortie_aiguillage.js', m: [] },
  'Préparer la rédaction': { f: 'n_preparer_redaction.js', m: ['./drapeaux.js', './normaliseurs.js', './validation_propositions.js', './schema_propositions.js', './controle_contexte.js'] },
  'v0.4 Validation et restitution': { f: 'n_validation.js', m: ['./drapeaux.js', './aiguillage.js', './normaliseurs.js', './validation_propositions.js', './restitution.js', './selection_v04.js', './chiffres_v04.js', './debrief_v04.js'] }
};
const codeNoeud = nm => { const d = NOEUDS[nm]; return (d.m.length ? prelude(d.m) : '') + fs.readFileSync(path.join(SRC, 'noeuds', d.f), 'utf8'); };
const byName = Object.fromEntries(w.nodes.map(n => [n.name, n]));
const modeleCode = byName['Préparer la rédaction'];
const modeleIf = byName['Appel valide ?'];
const uid = s => { const h = sha('nils-v04-' + s); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const pos = (nm, dx, dy) => [byName[nm].position[0] + dx, byName[nm].position[1] + dy];
// 0. ENG-06 : renommage du nœud gelé « Comprendre et sélectionner » en « (base) » (code, id, paramètres identiques) ; le nouveau nœud v0.4 prend le nom d'origine
const BASE = 'Comprendre et sélectionner (base)';
byName['Comprendre et sélectionner'].name = BASE; byName[BASE] = byName['Comprendre et sélectionner']; delete byName['Comprendre et sélectionner'];
{ const Cx = w.connections; Cx[BASE] = Cx['Comprendre et sélectionner']; delete Cx['Comprendre et sélectionner'];
  for (const k of Object.keys(Cx)) for (const br of (Cx[k].main || [])) for (const e of (br || [])) if (e.node === 'Comprendre et sélectionner') e.node = BASE; }
// 1. renommage du nœud gelé « Préparer la rédaction » (code identique)
const RENOMME = 'Préparer la rédaction (carnet)';
byName['Préparer la rédaction'].name = RENOMME; byName[RENOMME] = byName['Préparer la rédaction'];
const C = w.connections;
C[RENOMME] = C['Préparer la rédaction']; delete C['Préparer la rédaction'];
for (const k of Object.keys(C)) for (const br of (C[k].main || [])) for (const e of (br || [])) if (e.node === 'Préparer la rédaction') e.node = RENOMME;
// 2. nouveaux nœuds
const code = (nm, p) => ({ parameters: { jsCode: codeNoeud(nm) }, id: uid(nm), name: nm, type: modeleCode.type, typeVersion: modeleCode.typeVersion, position: p });
const iff = JSON.parse(JSON.stringify(modeleIf));
iff.name = 'v0.4 Aiguillage seul ?'; iff.id = uid(iff.name); iff.position = pos(BASE, 120, 220);
iff.parameters.conditions.conditions[0].leftValue = '={{ $json.v04_terminal === true }}';
iff.parameters.conditions.conditions[0].id = uid('cond-terminal');
w.nodes.push(code('Comprendre et sélectionner', pos(BASE, 0, 110)), code('v0.4 Aiguillage', pos(BASE, 0, 220)), iff, code('v0.4 Sortie (terminal)', pos(BASE, 240, 440)),
  code('Préparer la rédaction', pos(RENOMME, 0, 220)), code('v0.4 Validation et restitution', pos('Mémoire (delta et mesures)', 0, 220)));
// 3. connexions
const lien = (de, vers, br = 0) => { C[de] = C[de] || { main: [] }; while (C[de].main.length <= br) C[de].main.push([]); C[de].main[br] = [{ node: vers, type: 'main', index: 0 }]; };
const suiv = de => C[de].main[0][0].node;
const apresComprendre = suiv(BASE);                                    // « Appel valide ? »
lien(BASE, 'Comprendre et sélectionner'); lien('Comprendre et sélectionner', 'v0.4 Aiguillage'); lien('v0.4 Aiguillage', 'v0.4 Aiguillage seul ?');
lien('v0.4 Aiguillage seul ?', 'v0.4 Sortie (terminal)', 0); lien('v0.4 Aiguillage seul ?', apresComprendre, 1);
const apresCarnet = suiv(RENOMME);                                    // « Moteur OpenAI ? (rédaction) »
lien(RENOMME, 'Préparer la rédaction'); lien('Préparer la rédaction', apresCarnet);
const apresMemoire = suiv('Mémoire (delta et mesures)');              // « C5 ombre (mesures) »
lien('Mémoire (delta et mesures)', 'v0.4 Validation et restitution'); lien('v0.4 Validation et restitution', apresMemoire);
// 4. identité du candidat : distinct, inactif, aucun appelant autorisé
const cand = { name: 'NILS — Conducteur v0.4.2-cand (RECETTE, inactif)', nodes: w.nodes, connections: C,
  settings: { ...w.settings, callerPolicy: 'workflowsFromAList', callerIds: '' }, active: false };
const out = path.join(__dirname, '..', 'candidat'); fs.mkdirSync(out, { recursive: true });
const txt = JSON.stringify(cand, null, 2);
fs.writeFileSync(path.join(out, 'workflow_conducteur_v0_4_2_cand.json'), txt);
const codes = Object.fromEntries(Object.keys(NOEUDS).map(n => [n, codeNoeud(n)]));
fs.writeFileSync(path.join(out, 'codes_noeuds_v04.json'), JSON.stringify(codes, null, 2));
console.log(JSON.stringify({ source_sha256: sha(gele), candidat_sha256: sha(txt), octets: Buffer.byteLength(txt), noeuds: cand.nodes.length, liens: { apresComprendre, apresCarnet, apresMemoire } }, null, 1));
