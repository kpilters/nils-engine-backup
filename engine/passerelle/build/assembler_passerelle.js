// NILS — INT-V11 : assemble NOTRE version de la Passerelle (v1.1 reçue de CORE + corrections M10). Hors ligne.
// Lit le JSON v1.1 du paquet CORE (jamais modifié), remplace des ancres ciblées (chacune présente une seule fois), écrit :
//   n8n/NILS_Passerelle_consultation_v1_1_nils.json   (candidat, inactif)
//   banc/copie_v11/controler.js, sortie.js            (copies des deux nœuds, lues par banc/banc_v11.js)
// Usage : node assembler_passerelle.js "<NILS_Passerelle_consultation_v1_1.json de CORE>"
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..');
const SORTIE = path.join(racine, 'n8n', 'NILS_Passerelle_consultation_v1_1_nils.json');
const COPIES = path.join(racine, 'banc', 'copie_v11');
const NOM = 'NILS — Passerelle de consultation (FanZone + EOS) v1.1 + M10';

function remplacer(code, avant, apres, nom) {
  const n = code.split(avant).length - 1;
  if (n !== 1) throw new Error(`ancre ${nom} : ${n} occurrence(s)`);
  return code.replace(avant, () => apres);
}

function controler(code) {
  let c = code;
  c = remplacer(c, [
    "const base = String(e.base || '').toLowerCase();",
    "const fonction = String(e.fonction || '');",
    "const identite = String(e.compte || '');",
    'let args = e.args;',
    "if (typeof args === 'string') { try { args = JSON.parse(args || '{}'); } catch (err) { args = null; } }",
    'if (args === undefined || args === null) args = {};',
  ].join('\n'), [
    '// NILS (M10) : base, fonction et compte ne sont admis qu\'en texte ; un tableau, un nombre ou un objet n\'est jamais converti.',
    "const texteSeul = v => typeof v === 'string' ? v : '';",
    'const base = texteSeul(e.base).toLowerCase();',
    'const fonction = texteSeul(e.fonction);',
    'const identite = texteSeul(e.compte);',
    '// NILS (M10) : arguments absents, nuls, vides ou illisibles : refus, jamais remplacés par {} (« {} » explicite reste admis).',
    'let args = e.args;',
    "if (typeof args === 'string') { try { args = JSON.parse(args); } catch (err) { args = null; } }",
  ].join('\n'), 'entrees');
  c = remplacer(c, "if (typeof args !== 'object' || Array.isArray(args)) return erreur('arguments_invalides');",
    "if (args === null || typeof args !== 'object' || Array.isArray(args)) return erreur('arguments_invalides');", 'arguments');
  return c;
}

function sortie(code) {
  const ancre = "if (brut.error || brut.message && !brut.r) r = { ok: false, erreur: 'base_indisponible', message: String(brut.error || brut.message).slice(0, 300) };";
  return remplacer(code, ancre, ancre + "\n// NILS (M10) : « r » nul, « null » en texte ou non objet : retour normalisé, jamais une exception.\nif (r === null || typeof r !== 'object' || Array.isArray(r)) r = { ok: false, erreur: 'reponse_illisible' };", 'sortie');
}

function assembler(texteSource) {
  const w = JSON.parse(texteSource);
  if (w.pinData && Object.keys(w.pinData).length) throw new Error('pinData non vide');
  if (w.staticData && Object.keys(w.staticData).length) throw new Error('staticData non vide');
  const noeud = nom => { const n = w.nodes.find(z => z.name === nom); if (!n) throw new Error('nœud attendu absent : ' + nom); return n; };
  noeud('Contrôler').parameters.jsCode = controler(noeud('Contrôler').parameters.jsCode);
  noeud('Sortie').parameters.jsCode = sortie(noeud('Sortie').parameters.jsCode);
  for (const n of w.nodes) for (const c of Object.values(n.credentials || {})) if (c.id !== 'A_RENSEIGNER') throw new Error('identifiant d accès inattendu dans la source');
  w.name = NOM;
  // INT-CONV §5 point 4 (proposé) : aucune conservation d'exécution ; la v1.1 de CORE ne coupait que les réussites.
  w.settings = { ...w.settings, saveDataSuccessExecution: 'none', saveDataErrorExecution: 'none', saveManualExecutions: false, saveExecutionProgress: false, availableInMCP: false };
  w.active = false;
  return JSON.stringify(w, null, 2) + '\n';
}

const code = (texte, nom) => JSON.parse(texte).nodes.find(n => n.name === nom).parameters.jsCode;

module.exports = { assembler, SORTIE, COPIES, NOM };

if (require.main === module) {
  if (!process.argv[2]) throw new Error('chemin du JSON v1.1 de CORE requis');
  const texte = assembler(fs.readFileSync(process.argv[2], 'utf8'));
  fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
  fs.mkdirSync(COPIES, { recursive: true });
  fs.writeFileSync(SORTIE, texte);
  fs.writeFileSync(path.join(COPIES, 'controler.js'), code(texte, 'Contrôler'));
  fs.writeFileSync(path.join(COPIES, 'sortie.js'), code(texte, 'Sortie'));
  console.log('écrit', SORTIE, 'et', COPIES);
}
