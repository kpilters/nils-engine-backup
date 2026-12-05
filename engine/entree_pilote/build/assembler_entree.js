// INT-D7 — Assemble l'entrée pilote (E-1 : déclencheur de conversation ; E-1b : déclencheur manuel). Hors ligne, fichiers inactifs.
// Lit (sans le modifier) l'appelant de démonstration pour en reprendre le nœud de tarifs et la forme d'appel du conducteur ;
// insère le module d'état (engine/passerelle/etat/adaptateur_etat.js, migration 03) sans modification.
// Usage : node assembler_entree.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..');
const lire = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const MODULE = path.join(racine, '..', 'passerelle', 'etat', 'adaptateur_etat.js');
const DEMO = path.join(racine, '..', '..', 'preparation', 'K2', 'appelant_demo', 'workflow_appelant_demo.json');
const SORTIES = {
  conversation: path.join(racine, 'candidat', 'NILS_PILOTE_entree_conversation.workflow.json'),
  manuelle: path.join(racine, 'candidat', 'NILS_PILOTE_entree_manuelle.workflow.json'),
};
const NOEUD_TARIFS = 'Lire tarifs (lecture seule)';
// INT-COR (fiche INT-FICHE, E-1) : la requête reprise ne rendait que la ligne « gpt-6.2-sol ». Elle rend aussi celle du nom de modèle
// rendu déclaré (modele_filtres_rendu), passé en paramètre ; la plus récente de chaque motif. Nom non déclaré : paramètre égal au premier motif.
const REQUETE_TARIFS_DEMO = "select motif, entree, sortie, cache_lecture, cache_ecriture from supervision.ia_tarifs where motif = 'gpt-6.2-sol' order by depuis desc nulls last limit 1;";
// AV-IDENTITE §2.3 (D-483) : les tarifs sont lus dans engine (EOS Production), avec l'identifiant de l'état ; seul le nom de table change.
const REQUETE_TARIFS = "select distinct on (motif) motif, entree, sortie, cache_lecture, cache_ecriture from engine.tarifs_modeles where motif in ('gpt-6.2-sol', $1) order by motif, depuis desc nulls last;";
const PARAMETRE_TARIFS = "={{ [$json.reglages.modele_filtres_rendu || 'gpt-6.2-sol'] }}";
const IDENTIFIANT_ENGINE = Object.freeze({ id: 'A_RENSEIGNER_ID_IDENTIFIANT_ENGINE', name: 'A_RENSEIGNER_IDENTIFIANT_EOS_nils_engine' });

function blocModule() {
  return '// ---- module d état repris tel quel (engine/passerelle/etat/adaptateur_etat.js) : début ----\n'
    + 'const ETAT = (() => { const module = { exports: {} };\n' + lire(MODULE).replace(/\n+$/, '') + '\nreturn module.exports; })();\n'
    + '// ---- module d état : fin ----';
}
function source(nom) {
  const code = lire(path.join(racine, 'src', nom)).replace(/\n$/, '').replace('//@@MODULE_ETAT@@', () => blocModule());
  if (code.includes('//@@')) throw new Error('marque non remplacée : ' + nom);
  return code;
}

function assembler(variante, texteDemo) {
  const demo = JSON.parse(texteDemo);
  const duDemo = nom => { const l = demo.nodes.filter(n => n.name === nom); if (l.length !== 1) throw new Error('nœud de démonstration : ' + nom); return l[0]; };
  const tarifs = duDemo(NOEUD_TARIFS);
  const conducteurDemo = demo.nodes.filter(n => n.type === 'n8n-nodes-base.executeWorkflow');
  if (conducteurDemo.length !== 1) throw new Error('nœud conducteur de démonstration non unique');
  const ETAT = require(MODULE);

  const nodes = [], connections = {};
  let x = 0;
  const ajouter = (name, type, typeVersion, parameters, extra) => { x += 220; nodes.push({ parameters, id: 'int-d7-' + (nodes.length + 1), name, type, typeVersion, position: [x, 300], ...(extra || {}) }); };
  const code = (name, fichier) => ajouter(name, 'n8n-nodes-base.code', 2, { jsCode: source(fichier) });
  const si = (name, expression) => ajouter(name, 'n8n-nodes-base.if', 2.2, { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
    conditions: [{ id: 'int-d7-' + (nodes.length + 1) + '-c', leftValue: '={{ ' + expression + ' }}', rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, options: {} });
  const continuer = { alwaysOutputData: true, onError: 'continueRegularOutput' };
  const base = (name, nom) => ajouter(name, 'n8n-nodes-base.postgres', 2.6, { operation: 'executeQuery', query: ETAT.REQUETES[nom], options: { queryReplacement: '={{ $json.requete.params }}' } },
    { credentials: { postgres: { ...IDENTIFIANT_ENGINE } }, retryOnFail: false, ...continuer });
  const lier = (de, ...sorties) => { connections[de] = { main: sorties.map(s => (Array.isArray(s) ? s : [s]).map(node => ({ node, type: 'main', index: 0 }))) }; };

  let declencheur;
  if (variante === 'conversation') {
    declencheur = 'Conversation';
    ajouter(declencheur, '@n8n/n8n-nodes-langchain.chatTrigger', 1.1, { public: false, options: {} });
    lier(declencheur, 'Paramètres pilote');
  } else if (variante === 'manuelle') {
    declencheur = 'Lancer à la main';
    ajouter(declencheur, 'n8n-nodes-base.manualTrigger', 1, {});
    code('Message saisi', 'n_message_manuel.js');
    lier(declencheur, 'Message saisi'); lier('Message saisi', 'Paramètres pilote');
  } else throw new Error('variante inconnue');

  code('Paramètres pilote', 'n_parametres.js');
  si('Réglages prêts ?', '$json.pret === true');
  if (tarifs.parameters.query !== REQUETE_TARIFS_DEMO) throw new Error('requête de tarifs de démonstration inattendue');
  const pt = JSON.parse(JSON.stringify(tarifs.parameters));
  pt.query = REQUETE_TARIFS;
  pt.options = { ...(pt.options || {}), queryReplacement: PARAMETRE_TARIFS };
  ajouter(NOEUD_TARIFS, tarifs.type, tarifs.typeVersion, pt,
    { credentials: { postgres: { ...IDENTIFIANT_ENGINE } }, executeOnce: true, retryOnFail: false, ...continuer });
  code('Préparer la lecture', 'n_preparer_lecture.js');
  si('Tarif lu ?', '$json.pret === true');
  base('Lire l\'état', 'lire');
  code('Préparer la réservation', 'n_preparer_reservation.js');
  si('Réserver ?', '$json.pret === true');
  base('Réserver le tour', 'reserver');
  code('Lire la réservation', 'n_lire_reservation.js');
  si('Réservé ?', '$json.reserve === true');
  si('Abandonner ?', '$json.abandonner === true');
  base('Abandonner le tour', 'abandonner');
  si('Fiche à inscrire ?', '$json.fiche === true');
  base('Inscrire la fiche', 'inscrire_fiche');
  code('Construire l\'appel', 'n_construire_appel.js');
  si('Appeler ?', '$json.v === 1');
  const c = JSON.parse(JSON.stringify(conducteurDemo[0].parameters));
  c.workflowId = { __rl: true, mode: 'id', value: 'A_RENSEIGNER_ID_CONDUCTEUR' };
  ajouter('Conducteur', conducteurDemo[0].type, conducteurDemo[0].typeVersion, c, { retryOnFail: false, ...continuer });
  code('Préparer la clôture', 'n_preparer_cloture.js');
  si('Valider ?', '$json.valider === true');
  base('Valider le tour', 'valider');
  base('Libérer le tour', 'liberer');
  code('Répondre', 'n_repondre.js');

  lier('Paramètres pilote', 'Réglages prêts ?');
  lier('Réglages prêts ?', NOEUD_TARIFS, 'Répondre');
  lier(NOEUD_TARIFS, 'Préparer la lecture');
  lier('Préparer la lecture', 'Tarif lu ?');
  lier('Tarif lu ?', 'Lire l\'état', 'Répondre');
  lier('Lire l\'état', 'Préparer la réservation');
  lier('Préparer la réservation', 'Réserver ?');
  lier('Réserver ?', 'Réserver le tour', 'Répondre');
  lier('Réserver le tour', 'Lire la réservation');
  lier('Lire la réservation', 'Réservé ?');
  lier('Réservé ?', 'Fiche à inscrire ?', 'Abandonner ?');
  lier('Abandonner ?', 'Abandonner le tour', 'Répondre');
  lier('Abandonner le tour', 'Répondre');
  lier('Fiche à inscrire ?', 'Inscrire la fiche', 'Construire l\'appel');
  lier('Inscrire la fiche', 'Construire l\'appel');
  lier('Construire l\'appel', 'Appeler ?');
  lier('Appeler ?', 'Conducteur', 'Libérer le tour');
  lier('Conducteur', 'Préparer la clôture');
  lier('Préparer la clôture', 'Valider ?');
  lier('Valider ?', 'Valider le tour', 'Libérer le tour');
  lier('Valider le tour', 'Répondre');
  lier('Libérer le tour', 'Répondre');

  const cible = {
    name: 'NILS PILOTE — Entrée de conversation (INT-D7' + (variante === 'manuelle' ? ', variante manuelle E-1b' : '') + ')',
    nodes, pinData: {}, connections, active: false,
    settings: { executionOrder: 'v1', executionTimeout: 120, saveManualExecutions: false, saveDataSuccessExecution: 'none', saveDataErrorExecution: 'none', saveExecutionProgress: false,
      callerPolicy: 'none', availableInMCP: false },
    nodeGroups: [], tags: []
  };
  const texte = JSON.stringify(cible, null, 2) + '\n';
  for (const n of demo.nodes) for (const cr of Object.values(n.credentials || {})) for (const v of [cr.id, cr.name]) if (v && texte.includes(v)) throw new Error('accès d origine présent');
  if (/https?:\/\/|supabase\.(co|in)|webhookId|n8n-nodes-base\.webhook/.test(texte)) throw new Error('URL ou webhook présent');
  return texte;
}

module.exports = { assembler, blocModule, SORTIES, DEMO, NOEUD_TARIFS, REQUETE_TARIFS, REQUETE_TARIFS_DEMO, PARAMETRE_TARIFS, IDENTIFIANT_ENGINE };

if (require.main === module) {
  const demo = fs.readFileSync(DEMO, 'utf8');
  for (const [variante, sortie] of Object.entries(SORTIES)) {
    const texte = assembler(variante, demo);
    fs.mkdirSync(path.dirname(sortie), { recursive: true });
    fs.writeFileSync(sortie, texte);
    console.log('écrit', sortie, JSON.parse(texte).nodes.length, 'nœuds');
  }
}
