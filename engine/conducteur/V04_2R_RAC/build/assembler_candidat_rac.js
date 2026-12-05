// INT-D6 (voie G, preparation/SOURCES/INT-CONV.md §3 ; D-458) — assemble le candidat conducteur de raccordement à partir du SEUL export gelé et des sources du dépôt.
// Reprend la transformation de V04_2R/build/assembler_candidat.js (non lancé, non modifié) et pose les trois codes RAC au profil ci-dessous.
// Aucun accès à V04_2R_RC/candidat (D-394). Aucun réseau, aucun envoi. N'affiche aucun contenu de nœud : l'export porte des données qui ne se recopient pas ailleurs.
// Sortie : ../candidat/workflow_conducteur_v0_4_2r_rac_cand.json — LOCALE, NON COMMITÉE (../candidat/.gitignore).
// Usage : node assembler_candidat_rac.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = require('./assembler_noeuds.js');
const AV = require('../src/avenant_gardes.js');
const AVI = require('../src/avenant_identite.js');
const INTERDITS = [/\$env/, /process\./, /child_process/, /helpers\.httpRequest/, /\$vars/, /\bimport\s*\(/i, /\bfetch\s*\(/i, /\beval\s*\(/i];
const RAC = path.join(__dirname, '..'), E = path.join(RAC, '..');
const SRC = path.join(E, 'V04_2R', 'src');
const GEL = path.join(E, 'CONDUCTEUR_28-11', 'GEL_C5_v0_1_1');
const EXPORT = path.join(GEL, 'export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json');
const EMPREINTES = path.join(GEL, 'SHA256_GEL_C5_v0_1_1.txt');
const SORTIE = path.join(RAC, 'candidat', 'workflow_conducteur_v0_4_2r_rac_cand.json');
const NOM = 'NILS — Conducteur v0.4.2-r-rac-cand (INTÉGRATION, inactif)';
const sha = b => crypto.createHash('sha256').update(b).digest('hex');

// profil proposé (INT-CONV §3) : tout changement donne un autre candidat et demande un avis neuf (§5)
const PROFIL = Object.freeze({ pluriel_calendrier: 'actif', relance_calendrier: 'actif', boutons_calendrier: 'actif', merite_repli: 'actif', restitution_gabarit: 'actif', merite_soi: 'desactive' });
const ALLUMES = Object.freeze(Object.fromEntries(Object.entries(PROFIL).filter(([, v]) => v === 'actif')));
// réglages imposés : appelants vides, aucune conservation d'exécution, connecteur des agents coupé (INT-CONV §5 point 4 ; l'export gelé le laisse ouvert)
const REGLAGES = Object.freeze({ callerPolicy: 'workflowsFromAList', callerIds: '', saveDataSuccessExecution: 'none', saveDataErrorExecution: 'none', saveManualExecutions: false, saveExecutionProgress: false, availableInMCP: false });

// ---- nœuds v0.4 repris tels quels des sources V04_2R ----
const prelude = noms => {
  let p = '// ---- modules v0.4 intégrés (sources : V04_1/src, empreintes dans MANIFESTE) ----\nconst __mods = {};\nconst __req = n => { if (!(n in __mods)) throw new Error("V04 : module absent " + n); return __mods[n]; };\n';
  for (const n of noms) { const src = fs.readFileSync(path.join(SRC, n + '.js'), 'utf8'); p += `(function () { const module = { exports: {} }; const require = __req;\n${src}\n__mods[${JSON.stringify('./' + n + '.js')}] = module.exports; })();\n`; }
  return p + '// ---- fin des modules ----\n';
};
const RI = ['drapeaux', 'sha256_pur', 'blocs_v04', 'redaction_v04'];
const V042R = {
  'v0.4 Aiguillage': { f: 'n_aiguillage.js', m: ['drapeaux', 'aiguillage', 'selection_v04', 'comprehension_v04'] },
  'v0.4 Sortie (terminal)': { f: 'n_sortie_aiguillage.js', m: [] },
  'Requête OpenAI (rédaction)': { f: 'n_requete_openai.js', etape: 'rédaction', m: RI },
  'Requête OpenAI (reprise)': { f: 'n_requete_openai.js', etape: 'reprise', m: RI }
};
function codeV042r(nom) {
  const d = V042R[nom];
  let src = fs.readFileSync(path.join(SRC, 'noeuds', d.f), 'utf8');
  if (d.etape) src = src.split('@@ETAPE@@').join(d.etape);
  return (d.m.length ? prelude(d.m) : '') + src;
}
// les sept nœuds Code v0.4 : trois codes RAC au profil, quatre codes V04_2R
function codesCandidat() {
  const c = {};
  for (const [nom, code] of Object.entries(A.codes())) c[nom] = A.allumer(code, ALLUMES);
  for (const nom of Object.keys(V042R)) c[nom] = codeV042r(nom);
  for (const [nom, code] of Object.entries(c)) for (const re of INTERDITS) if (re.test(code)) throw new Error('fragment interdit ' + re + ' : ' + nom);
  return c;
}

function exportGele() {
  const b = fs.readFileSync(EXPORT);
  const ligne = fs.readFileSync(EMPREINTES, 'utf8').split(/\r?\n/).find(l => l.trim().endsWith(path.basename(EXPORT)));
  if (!ligne || ligne.trim().split(/\s+/)[0] !== sha(b)) throw new Error('export gelé : empreinte différente de celle du gel, assemblage refusé');
  let w;
  try { w = JSON.parse(b); } catch (e) { throw new Error('export gelé : JSON illisible'); }   // le message d'origine citerait le contenu
  return w;
}

function construire() {
  const w = exportGele();
  const codes = codesCandidat();
  const byName = Object.fromEntries(w.nodes.map(n => [n.name, n]));
  const C = w.connections;
  const exige = nom => { if (!byName[nom]) throw new Error('nœud gelé absent : ' + nom); return byName[nom]; };
  // AV-IDENTITE (D-483, D-485) : les deux lectures d'identité gelées, sur leurs seuls « parameters.query » et « credentials ».
  for (const nom of AVI.NOEUDS) { const g = exige(nom), n = AVI.appliquer(nom, g); g.parameters = n.parameters; g.credentials = n.credentials; }
  // AV-GARDES (D-466) : le même fragment dans les deux gardes, sur leur seul « jsCode ». Aucun autre nœud gelé ne change (renommages mis à part).
  const fragments = AV.NOEUDS.map(nom => { const r = AV.appliquer(exige(nom).parameters.jsCode); byName[nom].parameters.jsCode = r.code; return r.neuf; });
  if (fragments[0] !== fragments[1]) throw new Error('avenant gardes : fragment différent d\'une garde à l\'autre');
  for (const re of INTERDITS) if (re.test(fragments[0])) throw new Error('fragment interdit ' + re + ' : avenant gardes');
  const modeleCode = exige('Préparer la rédaction'), modeleIf = exige('Appel valide ?');
  const uid = s => { const h = sha('nils-v04-' + s); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
  const pos = (nm, dx, dy) => [byName[nm].position[0] + dx, byName[nm].position[1] + dy];
  // renommage d'un nœud gelé : nom seul ; connexions entrantes et sortantes suivent
  const renommer = (ancien, nouveau) => {
    exige(ancien).name = nouveau; byName[nouveau] = byName[ancien]; delete byName[ancien];
    if (C[ancien]) { C[nouveau] = C[ancien]; delete C[ancien]; }
    for (const k of Object.keys(C)) for (const br of (C[k].main || [])) for (const e of (br || [])) if (e.node === ancien) e.node = nouveau;
  };
  const BASE = 'Comprendre et sélectionner (base)', CARNET = 'Préparer la rédaction (carnet)';
  const MEM_R = 'Requête OpenAI (rédaction) (mémoire)', MEM_P = 'Requête OpenAI (reprise) (mémoire)';
  renommer('Comprendre et sélectionner', BASE); renommer('Préparer la rédaction', CARNET); renommer('Requête OpenAI (rédaction)', MEM_R); renommer('Requête OpenAI (reprise)', MEM_P);
  const code = (nm, p) => ({ parameters: { jsCode: codes[nm] }, id: uid(nm), name: nm, type: modeleCode.type, typeVersion: modeleCode.typeVersion, position: p });
  const iff = JSON.parse(JSON.stringify(modeleIf));
  iff.name = 'v0.4 Aiguillage seul ?'; iff.id = uid(iff.name); iff.position = pos(BASE, 120, 220);
  iff.parameters.conditions.conditions[0].leftValue = '={{ $json.v04_terminal === true }}';
  iff.parameters.conditions.conditions[0].id = uid('cond-terminal');
  w.nodes.push(code('Comprendre et sélectionner', pos(BASE, 0, 110)), code('v0.4 Aiguillage', pos(BASE, 0, 220)), iff, code('v0.4 Sortie (terminal)', pos(BASE, 240, 440)),
    code('Préparer la rédaction', pos(CARNET, 0, 220)), code('v0.4 Validation et restitution', pos('Mémoire (delta et mesures)', 0, 220)),
    code('Requête OpenAI (rédaction)', pos(MEM_R, 0, 220)), code('Requête OpenAI (reprise)', pos(MEM_P, 0, 220)));
  const lien = (de, vers, br = 0) => { C[de] = C[de] || { main: [] }; while (C[de].main.length <= br) C[de].main.push([]); C[de].main[br] = [{ node: vers, type: 'main', index: 0 }]; };
  const suiv = de => C[de].main[0][0].node;
  const apresComprendre = suiv(BASE);
  lien(BASE, 'Comprendre et sélectionner'); lien('Comprendre et sélectionner', 'v0.4 Aiguillage'); lien('v0.4 Aiguillage', 'v0.4 Aiguillage seul ?');
  lien('v0.4 Aiguillage seul ?', 'v0.4 Sortie (terminal)', 0); lien('v0.4 Aiguillage seul ?', apresComprendre, 1);
  const apresCarnet = suiv(CARNET);
  lien(CARNET, 'Préparer la rédaction'); lien('Préparer la rédaction', apresCarnet);
  const apresMemoire = suiv('Mémoire (delta et mesures)');
  lien('Mémoire (delta et mesures)', 'v0.4 Validation et restitution'); lien('v0.4 Validation et restitution', apresMemoire);
  const apresMemR = suiv(MEM_R), apresMemP = suiv(MEM_P);
  lien(MEM_R, 'Requête OpenAI (rédaction)'); lien('Requête OpenAI (rédaction)', apresMemR);
  lien(MEM_P, 'Requête OpenAI (reprise)'); lien('Requête OpenAI (reprise)', apresMemP);
  // candidat neuf : seuls ces champs sont repris (ni identifiant, ni version, ni données épinglées ou statiques de l'export)
  const cand = { name: NOM, nodes: w.nodes, connections: C, settings: { ...w.settings, ...REGLAGES }, active: false };
  return { cand, txt: JSON.stringify(cand, null, 2) };
}

module.exports = { construire, codesCandidat, codeV042r, exportGele, PROFIL, ALLUMES, REGLAGES, NOM, V042R, EXPORT, SORTIE };

if (require.main === module) {
  const { cand, txt } = construire();
  fs.writeFileSync(SORTIE, txt);
  console.log(JSON.stringify({ sortie: SORTIE, candidat_sha256: sha(txt), octets: Buffer.byteLength(txt), noeuds: cand.nodes.length, actif: cand.active, appelants: cand.settings.callerIds, profil: PROFIL }, null, 1));
}
