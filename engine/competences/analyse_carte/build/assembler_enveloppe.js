// INT-D8 — Assemble la copie adaptée « data.analyse_carte ». Hors ligne : lit l'export déposé, écrit un fichier inactif.
// Usage : node assembler_enveloppe.js "<export déposé de la compétence DATA>"
// Assembleur nécessaire : la normalisation M2 est découpée dans l'export et insérée sans retouche.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..');
const lire = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const SORTIE = path.join(racine, 'candidat', 'NILS_ENGINE_DATA_analyse_carte_passerelle.workflow.json');
const MODULE = path.join(racine, '..', '..', 'passerelle', 'src', 'passerelle_cc2.js');

const IDENTIQUES = ['Appel de compétence', "Lire l'appel (CC-1)", 'Appel valide ?'];
const MODIFIES = ['Sortie (CC-2)', 'Sticky Note 5b6e3eb7'];
const RETIRES = ['Vérifier la fiche (lecture seule)', "Contrôler l'identité", 'Autorisé ?', 'Lire les données (lecture seule)'];
const NOUVEAUX = ['Contrôle serveur', 'Passerelle (analyse_carte)'];
const M2_DEBUT = '// ---- Normalisation M2 (carte)';
const M2_FIN = "const a = $('Lire l\\'appel (CC-1)').first().json;";

// Bloc M2 de l'export : du commentaire d'ouverture jusqu'à la première instruction qui le suit (exclue).
function blocM2(code) {
  for (const x of [M2_DEBUT, M2_FIN]) if (code.split(x).length - 1 !== 1) throw new Error('ancre M2 non unique');
  const i = code.indexOf(M2_DEBUT), j = code.indexOf(M2_FIN);
  if (j < i) throw new Error('ancres M2 inversées');
  return code.slice(i, j);
}
function blocModule() {
  return '// ---- module INT-D1 repris tel quel (engine/passerelle/src/passerelle_cc2.js) : début ----\n'
    + 'const PASSERELLE = (() => { const module = { exports: {} };\n' + lire(MODULE).replace(/\n+$/, '') + '\nreturn module.exports; })();\n'
    + '// ---- module INT-D1 : fin ----';
}
function source(nom, m2) {
  let code = lire(path.join(racine, 'src', nom)).replace(/\n$/, '');
  code = code.replace('//@@MODULE_PASSERELLE@@', () => blocModule());
  if (m2 !== undefined) code = code.replace('//@@NORMALISATION_M2@@\n', () => m2);
  if (code.includes('//@@')) throw new Error('marque non remplacée : ' + nom);
  return code;
}

const champ = id => ({ id, displayName: id, required: false, defaultMatch: false, display: true, canBeUsedToMatch: true, type: id === 'args' ? 'object' : 'string' });

function assembler(texteSource) {
  const w = JSON.parse(texteSource);
  if (w.pinData && Object.keys(w.pinData).length) throw new Error('pinData non vide');
  if (w.staticData && Object.keys(w.staticData).length) throw new Error('staticData non vide');
  const parNom = new Map(w.nodes.map(n => [n.name, n]));
  const attendus = [...IDENTIQUES, ...MODIFIES, ...RETIRES];
  if (w.nodes.length !== attendus.length || attendus.some(n => !parNom.has(n))) throw new Error('liste des nœuds d origine inattendue');

  const interdits = [w.id, w.versionId, (w.meta || {}).instanceId];
  for (const n of w.nodes) for (const c of Object.values(n.credentials || {})) interdits.push(c.id, c.name);
  const note = parNom.get('Sticky Note 5b6e3eb7');
  for (const m of String(note.parameters.content).match(/\b(?=[A-Za-z0-9]*\d)(?=[A-Za-z0-9]*[A-Z])[A-Za-z0-9]{16}\b/g) || []) interdits.push(m);

  const sortie = parNom.get('Sortie (CC-2)');
  const m2 = blocM2(sortie.parameters.jsCode);
  const nodes = [
    ...IDENTIQUES.slice(0, 2).map(n => parNom.get(n)),
    { parameters: { jsCode: source('n_controle_serveur.js') }, id: 'int-d8-controle-serveur', name: 'Contrôle serveur', type: 'n8n-nodes-base.code', typeVersion: 2, position: [448, 0] },
    { ...parNom.get('Appel valide ?'), position: [672, 0] },
    { parameters: { workflowId: { __rl: true, value: 'A_RENSEIGNER_ID_PASSERELLE', mode: 'id' },
        workflowInputs: { mappingMode: 'defineBelow', value: { base: '={{ $json.entree.base }}', compte: '={{ $json.entree.compte }}', fonction: '={{ $json.entree.fonction }}', args: '={{ $json.entree.args }}' },
          matchingColumns: [], schema: ['base', 'compte', 'fonction', 'args'].map(champ), attemptToConvertTypes: false, convertFieldsToString: false },
        mode: 'once', options: { waitForSubWorkflow: true } },
      id: 'int-d8-passerelle', name: 'Passerelle (analyse_carte)', type: 'n8n-nodes-base.executeWorkflow', typeVersion: 1.2, alwaysOutputData: true, position: [896, -96], onError: 'continueRegularOutput' },
    { ...sortie, parameters: { ...sortie.parameters, jsCode: source('n_sortie_cc2.js', m2) }, position: [1120, 0] },
    { ...note, parameters: { ...note.parameters, content: '## NILS ENGINE — Compétence DATA, analyse de carte, copie adaptée (INT-D8)\nSeule data.analyse_carte est raccordée, par la Passerelle de consultation (base fanzone). Les autres data.* rendent indisponible.\nInactive. Aucun modèle, aucune écriture. À renseigner : nœud « Contrôle serveur », identifiant de la Passerelle, appelant « Appels ».' } },
  ];
  // « Appel valide ? » : seule la position change ; ses paramètres restent ceux d'origine.
  const lien = node => ({ node, type: 'main', index: 0 });
  const vers = (...sorties) => ({ main: sorties.map(s => [lien(s)]) });
  const connections = {
    'Appel de compétence': vers("Lire l'appel (CC-1)"),
    "Lire l'appel (CC-1)": vers('Contrôle serveur'),
    'Contrôle serveur': vers('Appel valide ?'),
    'Appel valide ?': vers('Passerelle (analyse_carte)', 'Sortie (CC-2)'),
    'Passerelle (analyse_carte)': vers('Sortie (CC-2)'),
  };
  const cible = {
    name: 'NILS ENGINE — Compétence DATA, analyse de carte (Passerelle) — copie adaptée INT-D8',
    nodes, pinData: {}, connections, active: false,
    settings: { executionOrder: w.settings.executionOrder, binaryMode: w.settings.binaryMode, executionTimeout: w.settings.executionTimeout,
      saveManualExecutions: false, saveDataSuccessExecution: 'none', saveDataErrorExecution: 'none', saveExecutionProgress: false,
      callerPolicy: 'workflowsFromAList', callerIds: 'A_RENSEIGNER_ID_APPELS', availableInMCP: false },
    nodeGroups: [], tags: []
  };
  const texte = JSON.stringify(cible, null, 2);
  for (const v of interdits) if (v && texte.includes(v)) throw new Error('valeur d origine encore présente dans la copie');
  if (/n8n-nodes-base\.postgres|"credentials"|https?:\/\/|supabase/i.test(texte)) throw new Error('accès ou URL présent dans la copie');
  return texte;
}

module.exports = { assembler, blocM2, blocModule, IDENTIQUES, MODIFIES, RETIRES, NOUVEAUX, SORTIE, MODULE };

if (require.main === module) {
  if (!process.argv[2]) throw new Error('chemin de l export requis');
  const texte = assembler(fs.readFileSync(process.argv[2], 'utf8'));
  fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
  fs.writeFileSync(SORTIE, texte);
  console.log('écrit', SORTIE, JSON.parse(texte).nodes.length, 'nœuds');
}
