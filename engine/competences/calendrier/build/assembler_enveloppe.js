// INT-D5 — Assemble la copie adaptée de l'enveloppe Calendrier. Hors ligne : lit l'export déposé, écrit un fichier inactif.
// Usage : node assembler_enveloppe.js "<export déposé de l'enveloppe Calendrier>"
// Les nœuds non listés dans ADAPTATIONS sont repris tels quels (même sérialisation JSON, indentation 2).
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..');
const lire = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const SORTIE = path.join(racine, 'candidat', 'NILS_ENGINE_Calendrier_passerelle.workflow.json');
const MODULE = path.join(racine, '..', '..', 'passerelle', 'src', 'passerelle_cc2.js');

const MODIFIES = ['Lire la requête', 'Paramètres calendrier1', 'Comprendre le calendrier (Claude)1', 'Appel calendrier1', 'Calendrier (Fanzone)1', 'Sortie (CC-2)', 'Panne simulée (banc)', 'Note'];
const NOUVEAUX = ['Contrôle serveur', 'Entrée Passerelle', 'Entrée prête ?', 'Retour Passerelle'];
const NOM_MODELE = 'Comprendre le calendrier (OpenAI)';
const NOTE = '## NILS PILOTE — Compétence Calendrier, copie adaptée (INT-D5, INT-V11, AV-IDENTITE)\nCopie de l enveloppe de banc v0.1. Lecture par la Passerelle de consultation (base fanzone, fonction calendrier). Filtres lus par un modèle OpenAI.\nInactive. Aucune écriture. Réglages à renseigner : nœud « Contrôle serveur » (compte, tarif), identifiant OpenAI, identifiant de la Passerelle, appelants.';
// Reprise sans l'export : à partir d'une copie déjà assemblée, seuls changent les deux codes de « src » touchés par AV-IDENTITE et la note.
// Tout autre nœud est repris tel quel (même sérialisation). Fichier non reproductible à l'octet par cette voie : refus.
const REPRIS = Object.freeze({ 'Contrôle serveur': 'n_controle_serveur.js', 'Sortie (CC-2)': 'n_sortie_cc2.js' });
function reprendre(texteCopie) {
  const w = JSON.parse(texteCopie);
  if (JSON.stringify(w, null, 2) !== texteCopie) throw new Error('copie assemblée : sérialisation inattendue, reprise refusée');
  const exige = nom => { const l = w.nodes.filter(n => n.name === nom); if (l.length !== 1) throw new Error('nœud attendu absent : ' + nom); return l[0]; };
  for (const [nom, fichier] of Object.entries(REPRIS)) exige(nom).parameters.jsCode = source(fichier);
  exige('Note').parameters.content = NOTE;
  return JSON.stringify(w, null, 2);
}

function blocModule() {
  return '// ---- module INT-D1 repris tel quel (engine/passerelle/src/passerelle_cc2.js) : début ----\n'
    + 'const PASSERELLE = (() => { const module = { exports: {} };\n' + lire(MODULE).replace(/\n+$/, '') + '\nreturn module.exports; })();\n'
    + '// ---- module INT-D1 : fin ----';
}
function source(nom) {
  const code = lire(path.join(racine, 'src', nom)).replace(/\n$/, '');
  return code.includes('//@@MODULE_PASSERELLE@@') ? code.replace('//@@MODULE_PASSERELLE@@', () => blocModule()) : code;
}
// Remplacement ciblé dans le code d'origine : l'ancre doit exister exactement une fois.
function remplacer(code, avant, apres, nom) {
  const n = code.split(avant).length - 1;
  if (n !== 1) throw new Error(`ancre ${nom} : ${n} occurrence(s)`);
  return code.replace(avant, () => apres);
}
function remplacerPlage(code, debut, fin, apres, nom) {
  for (const x of [debut, fin]) if (code.split(x).length - 1 !== 1) throw new Error(`ancre ${nom} : plage non unique`);
  const i = code.indexOf(debut), j = code.indexOf(fin);
  if (j < i) throw new Error(`ancre ${nom} : plage inversée`);
  return code.slice(0, i) + apres + code.slice(j + fin.length);
}

function lireRequete(code) {
  return remplacer(code, 'position: x.position || null', 'position: null /* INT-D5 : position jamais transmise */', 'position');
}

function parametres(code) {
  let c = code;
  c = remplacer(c, "const avant = histo.filter(h => h.quand === 'session').slice(-2).map(h => `- ${String(h.question || '').slice(0, 200)}`).join('\\n');",
    `// INT-D5 (K3, X-2) : seules les 2 dernières questions marquées « calendrier » ; une entrée sans marque de domaine n'est jamais envoyée.
const masquer = s => String(s || '')
  .replace(/[^\\s@<>()]+@[^\\s@<>()]+\\.[a-z]{2,}/gi, '[contact]')
  .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '[identifiant]')
  .replace(/-?\\b\\d{1,3}\\.\\d{3,}\\s*[,; ]\\s*-?\\d{1,3}\\.\\d{3,}/g, '[position]')
  .replace(/(?:\\+|\\b00)\\d{2,3}[ .-]?(?:\\(0\\)[ .-]?)?\\d(?:[ .-]?\\d{2}){4}\\b/g, '[contact]')
  .replace(/\\b0[1-9](?:[ .-]?\\d{2}){4}\\b/g, '[contact]')
  .replace(/\\b\\d{6,}\\b/g, '[identifiant]');
const avant = histo.filter(h => h && h.quand === 'session' && h.domaine === 'calendrier').slice(-2).map(h => \`- \${masquer(h.question).slice(0, 200)}\`).join('\\n');`, 'historique');
  c = remplacer(c, "const MODELE_CALENDRIER = 'claude-haiku-5-5';", "const reglages = $('Contrôle serveur').first().json.config;   // INT-D5 : modèle OpenAI (R-3)\nconst MODELE_CALENDRIER = reglages.modele;", 'modele');
  c = remplacer(c, 'Son message : ${req.message}`;', 'Son message : ${masquer(req.message)}`;', 'message');
  c = remplacerPlage(c, '    model: MODELE_CALENDRIER, max_tokens: 400,', "    messages: [{ role: 'user', content: user }],",
    `    model: MODELE_CALENDRIER, max_output_tokens: reglages.max_sortie, store: false,
    instructions: system,
    tools: [{ type: 'function', name: 'chercher_calendrier', description: 'Filtres de recherche dans le calendrier des compétitions (fédérales et de club).',
      strict: false, parameters: { type: 'object', additionalProperties: false, required: ['perimetre', 'intention'], properties: props } }],
    tool_choice: { type: 'function', name: 'chercher_calendrier' }, parallel_tool_calls: false,
    input: [{ role: 'user', content: user }],`, 'requete');
  return c;
}

function appelCalendrier(code) {
  let c = code;
  c = remplacer(c, "const bloc = Array.isArray(r.content) ? r.content.find(b => b.type === 'tool_use' && b.name === 'chercher_calendrier') : null;",
    `// INT-D5 (C-a, M-c) : seuls les arguments de l'outil imposé sont lus ; tout texte libre du modèle est ignoré.
const sortieOutil = Array.isArray(r.output) ? r.output.find(b => b && b.type === 'function_call' && b.name === 'chercher_calendrier') : null;
const bloc = (() => { if (!sortieOutil) return null; try { const v = JSON.parse(sortieOutil.arguments); return v && typeof v === 'object' && !Array.isArray(v) ? { input: v } : null; } catch (e) { return null; } })();`, 'outil');
  c = remplacer(c, "const p = { action: 'rechercher', membre: req.fanzone_uuid || null, limite: 10 };", "const p = { action: 'rechercher', limite: 10 };   // INT-D5 : le membre est imposé par la porte, jamais posé ici", 'membre');
  c = remplacer(c, "  corps_calendrier: { p: { ...(posOk ? { ...p, position } : p), ...(req.fiche_id ? { fiche: req.fiche_id } : {}) } },   // la position et la fiche affichée ne vont qu'à la base",
    '  corps_calendrier: { p },   // INT-D5 : ni identité, ni fiche, ni position', 'corps');
  return c;
}

const champ = id => ({ id, displayName: id, required: false, defaultMatch: false, display: true, canBeUsedToMatch: true, type: id === 'args' ? 'object' : 'string' });
const codeNode = (id, name, position, jsCode) => ({ parameters: { jsCode }, id, name, type: 'n8n-nodes-base.code', typeVersion: 2, position });

function assembler(texteSource) {
  const w = JSON.parse(texteSource);
  if (w.pinData && Object.keys(w.pinData).length) throw new Error('pinData non vide');
  if (w.staticData && Object.keys(w.staticData).length) throw new Error('staticData non vide');
  const parNom = new Map(w.nodes.map(n => [n.name, n]));
  for (const nom of MODIFIES) if (!parNom.has(nom)) throw new Error('nœud attendu absent : ' + nom);
  const interdits = [w.id, w.versionId, (w.meta || {}).instanceId];
  for (const n of w.nodes) {
    for (const c of Object.values(n.credentials || {})) interdits.push(c.id);
    const h = String((n.parameters || {}).url || '').match(/\/\/([a-z0-9]{15,})\.supabase/); if (h) interdits.push(h[1]);
  }
  const note = parNom.get('Note');
  for (const m of String(note.parameters.content).match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi) || []) interdits.push(m);

  const nodes = w.nodes.map(n => {
    if (!MODIFIES.includes(n.name)) return n;
    if (n.name === 'Lire la requête') return { ...n, parameters: { ...n.parameters, jsCode: lireRequete(n.parameters.jsCode) } };
    if (n.name === 'Paramètres calendrier1') return { ...n, parameters: { ...n.parameters, jsCode: parametres(n.parameters.jsCode) } };
    if (n.name === 'Appel calendrier1') return { ...n, parameters: { ...n.parameters, jsCode: appelCalendrier(n.parameters.jsCode) } };
    if (n.name === 'Comprendre le calendrier (Claude)1') return {
      parameters: { method: 'POST', url: 'https://api.openai.com/v1/responses', authentication: 'predefinedCredentialType', nodeCredentialType: 'openAiApi',
        sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify($json.requete_calendrier) }}', options: { timeout: 20000 } },
      id: n.id, name: NOM_MODELE, type: n.type, typeVersion: n.typeVersion, retryOnFail: false, position: n.position,
      credentials: { openAiApi: { id: 'A_RENSEIGNER_ID_IDENTIFIANT_OPENAI', name: 'A_RENSEIGNER_IDENTIFIANT_OPENAI' } }, onError: 'continueRegularOutput' };
    if (n.name === 'Calendrier (Fanzone)1') return {
      parameters: { workflowId: { __rl: true, value: 'A_RENSEIGNER_ID_PASSERELLE', mode: 'id' },
        workflowInputs: { mappingMode: 'defineBelow', value: { base: '={{ $json.entree.base }}', compte: '={{ $json.entree.compte }}', fonction: '={{ $json.entree.fonction }}', args: '={{ $json.entree.args }}' },
          matchingColumns: [], schema: ['base', 'compte', 'fonction', 'args'].map(champ), attemptToConvertTypes: false, convertFieldsToString: false },
        mode: 'once', options: { waitForSubWorkflow: true } },
      id: n.id, name: n.name, type: 'n8n-nodes-base.executeWorkflow', typeVersion: 1.2, alwaysOutputData: true, position: [2368, 208], onError: 'continueRegularOutput' };
    if (n.name === 'Sortie (CC-2)') return { ...n, parameters: { ...n.parameters, jsCode: source('n_sortie_cc2.js') }, position: [3088, 208] };
    if (n.name === 'Panne simulée (banc)') return codeNode(n.id, n.name, n.position, source('n_panne_banc.js'));
    return { ...n, parameters: { ...n.parameters, height: 220, content: NOTE } };
  });
  // « Réponse calendrier1 » garde ses octets ; seuls des nœuds adaptés sont déplacés pour faire place aux nouveaux.
  const cond = JSON.parse(JSON.stringify(parNom.get('Appel valide ?').parameters));
  cond.conditions.conditions[0].id = 'int-d5-entree-prete';
  cond.conditions.conditions[0].leftValue = '={{ $json.pret }}';
  nodes.push(
    codeNode('int-d5-controle-serveur', 'Contrôle serveur', [352, 480], source('n_controle_serveur.js')),
    codeNode('int-d5-entree-passerelle', 'Entrée Passerelle', [1920, 400], source('n_entree_passerelle.js')),
    { parameters: cond, id: 'int-d5-entree-prete-if', name: 'Entrée prête ?', type: 'n8n-nodes-base.if', typeVersion: 2, position: [2144, 400] },
    codeNode('int-d5-retour-passerelle', 'Retour Passerelle', [2592, 400], source('n_retour_passerelle.js')));

  const lien = node => ({ node, type: 'main', index: 0 });
  const vers = (...sorties) => ({ main: sorties.map(s => [lien(s)]) });
  const connections = {};
  for (const [k, v] of Object.entries(w.connections)) connections[k === 'Comprendre le calendrier (Claude)1' ? NOM_MODELE : k] = v;
  connections["Lire l'appel (CC-1)"] = vers('Contrôle serveur');
  connections['Contrôle serveur'] = vers('Appel valide ?');
  connections['Paramètres calendrier1'] = vers(NOM_MODELE);
  connections['Appel calendrier1'] = vers('Entrée Passerelle');
  connections['Entrée Passerelle'] = vers('Entrée prête ?');
  connections['Entrée prête ?'] = vers('Calendrier (Fanzone)1', 'Retour Passerelle');
  connections['Calendrier (Fanzone)1'] = vers('Retour Passerelle');
  connections['Retour Passerelle'] = vers('Réponse calendrier1');

  const cible = {
    // Nom hors du préfixe « NILS ENGINE — » (ateliers accessibles aux outils des agents) : la copie portera l'association alias -> compte.
    name: 'NILS PILOTE — Compétence Calendrier (Passerelle) — copie adaptée INT-D5',
    nodes, pinData: {}, connections, active: false,
    settings: { executionOrder: w.settings.executionOrder, binaryMode: w.settings.binaryMode, executionTimeout: w.settings.executionTimeout,
      saveManualExecutions: false, saveDataSuccessExecution: 'none', saveDataErrorExecution: 'none', saveExecutionProgress: false,
      callerPolicy: 'workflowsFromAList', callerIds: 'A_RENSEIGNER_ids_appelants', availableInMCP: false },
    nodeGroups: [], tags: []
  };
  const texte = JSON.stringify(cible, null, 2);
  for (const v of interdits) if (v && texte.includes(v)) throw new Error('valeur d origine encore présente dans la copie');
  if (/supabase\.(co|in)|api\.anthropic|supabaseApi|anthropicApi/.test(texte)) throw new Error('référence d accès d origine encore présente');
  return texte;
}

module.exports = { assembler, reprendre, REPRIS, NOTE, source, MODIFIES, NOUVEAUX, NOM_MODELE, SORTIE, MODULE, blocModule };

if (require.main === module) {
  if (!process.argv[2]) throw new Error('chemin de l export requis (ou --reprise)');
  const texte = process.argv[2] === '--reprise' ? reprendre(fs.readFileSync(SORTIE, 'utf8')) : assembler(fs.readFileSync(process.argv[2], 'utf8'));
  fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
  fs.writeFileSync(SORTIE, texte);
  console.log('écrit', SORTIE, JSON.parse(texte).nodes.length, 'nœuds');
}
