'use strict';
// INT-D3 — Assembleur : lit l'export « Appels » déposé (lecture seule), produit les codes à coller et le workflow dérivé (inactif, sans identifiant réel).
// Usage : node build\assembler_appels.js "<export>"
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RACINE = path.join(__dirname, '..');
const CC1 = path.join(RACINE, '..', 'conducteur', 'V04_2R_RAC', 'src', 'cc1_calendrier.js');
const NOEUDS = ['Appels du conducteur', 'Préparer les appels', 'Résultats', 'Temps restant', 'Budget épuisé ?', 'Sauté', 'Un appel à la fois', 'CC-1', 'Compétence', 'Lire la réponse', 'Sticky Note e2adae01', 'Cible mémoire (E1)'];
const MODIFIES = { 'Préparer les appels': 'preparer_les_appels.js', 'Cible mémoire (E1)': 'cible_memoire_e1.js' };
const NOTE = 'Sticky Note e2adae01';
const TEXTE_NOTE = '## NILS — Appels, version suivante (INT-D3)\nSeule cible ouverte : la copie Calendrier (Passerelle). Data, EOS, mémoire, débrief coupés (D-458). Recherche, règles, Mérite : cibles nulles. Aucune exécution conservée.';
const LIGNE_MANIF = 'const MANIF = {}; // A_CONSERVER_MANIFESTE_EOS : ligne retirée du fichier dérivé (identifiants) ; à l\'écran, le nœud n\'est pas touché';
const APPELANTS = 'A_CONSERVER_APPELANTS_EXISTANTS,A_RENSEIGNER_ID_CONDUCTEUR_RAC';
const CONSERVATION = { saveExecutionProgress: false, saveManualExecutions: false, saveDataErrorExecution: 'none', saveDataSuccessExecution: 'none' };

const exiger = (cond, motif) => { if (!cond) throw new Error('ARRET : ' + motif); };
const lf = s => s.replace(/\r\n/g, '\n');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const noeud = (w, nom) => { const n = w.nodes.find(x => x.name === nom); exiger(n, 'nœud absent : ' + nom); return n; };

function moduleCC1() {
  const s = lf(fs.readFileSync(CC1, 'utf8'));
  const a = s.indexOf('const VERSION_CC1_CALENDRIER'), b = s.indexOf('module.exports');
  exiger(a >= 0 && b > a, 'ancres du module CC-1');
  return s.slice(a, b).trimEnd();
}

function codes() {
  const lire = f => lf(fs.readFileSync(path.join(RACINE, 'src', f), 'utf8'));
  const p = lire(MODIFIES['Préparer les appels']);
  exiger(p.split('//@@MODULE_CC1@@').length === 2, 'ancre du module dans la source');
  return { 'Préparer les appels': p.replace('//@@MODULE_CC1@@', () => moduleCC1()), 'Cible mémoire (E1)': lire(MODIFIES['Cible mémoire (E1)']) };
}

// Identifiants réels de l'export : aucun ne doit subsister dans un livrable.
function identifiantsReels(w) {
  const ids = new Set([w.id, w.versionId, (w.meta || {}).instanceId, ...String((w.settings || {}).callerIds || '').split(',')]);
  for (const n of w.nodes) {
    ids.add(n.id);
    for (const m of String((n.parameters || {}).jsCode || (n.parameters || {}).content || '').matchAll(/(?<![A-Za-z0-9])(?=[A-Za-z0-9]*[A-Z])(?=[A-Za-z0-9]*[a-z])(?=[A-Za-z0-9]*[0-9])[A-Za-z0-9]{16}(?![A-Za-z0-9])/g)) ids.add(m[0]);
  }
  return [...ids].filter(Boolean).map(String);
}

function controlerPropre(texte, reels, quoi) {
  exiger(!reels.some(i => texte.includes(i)), 'identifiant réel dans ' + quoi);
  // Seul uuid admis : la valeur factice « 00000000-0000-4000-8000-… » du nœud inchangé « Lire la réponse » (simulation d'identité altérée au banc).
  exiger(!/(?!00000000-0000-4000-8000-)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(texte), 'uuid dans ' + quoi);
  exiger(!/https?:\/\//i.test(texte), 'URL dans ' + quoi);
}

function deriver(w) {
  exiger(w.pinData === undefined || Object.keys(w.pinData).length === 0, 'pinData non vide');
  exiger(w.staticData === undefined || w.staticData === null || Object.keys(w.staticData).length === 0, 'staticData non vide');
  exiger(w.nodes.length === NOEUDS.length && NOEUDS.every(n => w.nodes.some(x => x.name === n)), 'liste des nœuds de l\'export différente de la liste attendue');
  exiger(Object.entries(CONSERVATION).every(([k, v]) => w.settings[k] === v), 'conservation d\'exécution non coupée dans l\'export');
  const c = codes();
  const d = JSON.parse(JSON.stringify(w));
  delete d.id; delete d.versionId; delete d.meta; delete d.tags; delete d.nodeGroups;
  d.active = false;
  d.pinData = {};
  d.settings = { ...d.settings, availableInMCP: false, callerPolicy: 'workflowsFromAList', callerIds: APPELANTS };
  d.nodes.forEach((n, i) => { n.id = 'noeud-' + (i + 1); });
  for (const nom of Object.keys(MODIFIES)) noeud(d, nom).parameters.jsCode = c[nom];
  noeud(d, NOTE).parameters.content = TEXTE_NOTE;
  const lire = noeud(d, 'Lire la réponse');
  const lignes = lire.parameters.jsCode.split('\n');
  const k = lignes.findIndex(l => l.startsWith('const MANIF = {'));
  exiger(k >= 0, 'ligne du manifeste EOS introuvable');
  lignes[k] = LIGNE_MANIF;
  lire.parameters.jsCode = lignes.join('\n');
  return { derive: d, codes: c };
}

module.exports = { NOEUDS, MODIFIES, NOTE, LIGNE_MANIF, CONSERVATION, APPELANTS, codes, deriver, identifiantsReels, controlerPropre };

if (require.main === module) {
  const brut = fs.readFileSync(process.argv[2], 'utf8');
  const w = JSON.parse(brut);
  const { derive, codes: c } = deriver(w);
  const reels = identifiantsReels(w);
  const sortie = JSON.stringify(derive, null, 2) + '\n';
  controlerPropre(sortie, reels, 'workflow dérivé');
  for (const nom of Object.keys(MODIFIES)) controlerPropre(c[nom], reels, nom);
  fs.mkdirSync(path.join(RACINE, 'noeuds'), { recursive: true });
  fs.mkdirSync(path.join(RACINE, 'patch'), { recursive: true });
  const ecrire = (rel, texte) => { fs.writeFileSync(path.join(RACINE, rel), texte); console.log(sha(texte) + '  ' + rel + '  (' + (texte.split('\n').length - (texte.endsWith('\n') ? 1 : 0)) + ' lignes)'); };
  for (const [nom, f] of Object.entries(MODIFIES)) ecrire(path.join('noeuds', f), c[nom]);
  ecrire(path.join('patch', 'NILS_Appels_INT-D3.workflow.json'), sortie);
  console.log(sha(brut) + '  export source (non modifié)');
}
