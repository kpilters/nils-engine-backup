// INT-FICHE — Assemble les deux workflows manuels de la mise en service (SRC-PROC §3, étapes 9 et 10). Hors ligne, fichiers inactifs.
// Aucune valeur réelle : emplacements et un compte inventé seulement. La forme du nœud d'appel de la Passerelle reprend celle de la copie Calendrier.
// Usage : node assembler_bancs.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..');
const SORTIES = {
  refus: path.join(racine, 'banc', 'NILS_PILOTE_banc_refus.workflow.json'),
  lancement: path.join(racine, 'banc', 'NILS_PILOTE_lancement_calendrier.workflow.json'),
};
const COMPTE_INVENTE = '00000000-0000-4000-8000-000000000bad'; // n'existe pas : ne doit figurer dans aucune liste de comptes
const ESSAIS = [
  { nom: 'Essai 1', fonction: 'fonction_inconnue', attendu: 'fonction_non_ouverte' },
  { nom: 'Essai 2', fonction: 'requete', attendu: 'fonction_non_ouverte' },
  { nom: 'Essai 3', fonction: 'calendrier', attendu: 'compte_non_autorise' },
];

const codeEssai = e => `// ${e.nom} : entrée de la Passerelle avec un compte INVENTÉ. Attendu : ${e.attendu}.
return [{ json: { base: 'fanzone', compte: '${COMPTE_INVENTE}', fonction: '${e.fonction}', args: {} } }];`;

const codeVerdict = `// Verdict des essais de refus. Aucune donnée métier n'est attendue : tout « ok: true » est un écart.
const CONFIG = {
  banc_inscrit: false, // false : 1er lancement, banc ABSENT des appelants de la Passerelle ; true : 2e lancement, banc inscrit
};
const ESSAIS = ${JSON.stringify(ESSAIS)};
const lignes = ESSAIS.map(e => {
  const l = $('Appel ' + e.nom.slice(-1)).all().map(i => i.json);
  const r = l.length === 1 ? l[0] : {};
  const repondu = typeof r.ok === 'boolean';
  const message = r.error === undefined ? null : String(typeof r.error === 'string' ? r.error : JSON.stringify(r.error)).slice(0, 300);
  if (CONFIG.banc_inscrit !== true) {
    return { essai: e.nom + ' (appelant non listé)', attendu: 'refus par n8n, aucune réponse de la Passerelle',
      obtenu: repondu ? 'la Passerelle a répondu : ' + (r.erreur || 'ok') : (message || 'aucun retour'), conforme: !repondu && message !== null };
  }
  return { essai: e.nom + ' : ' + e.fonction, attendu: e.attendu, obtenu: repondu ? (r.ok ? 'ok (ÉCART)' : r.erreur) : (message || 'aucun retour'),
    conforme: repondu && r.ok === false && r.erreur === e.attendu && (r.resultat === null || r.resultat === undefined) };
});
const tous = lignes.every(x => x.conforme);
const bilan = !tous ? 'ÉCART : arrêt' : CONFIG.banc_inscrit === true ? 'essais 1 à 3 conformes'
  : 'refus constatés : LIRE le message, il doit viser le droit d’appel ; le 2e lancement le confirme';
return [...lignes, { bilan, conforme: tous }].map(json => ({ json }));`;

const codeAppelCalendrier = `// Lancement manuel de la copie Calendrier seule (SRC-PROC §3, étape 10). AV-IDENTITE (O-5) : il porte le compte du Product Owner,
// saisi par lui seul ; ce workflow est SUPPRIMÉ après usage.
const CONFIG = {
  compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE', // le même que dans la copie Calendrier ; supprimer le workflow après la fenêtre
  message: 'Quelle est ma prochaine compétition ?',
};
const compte = String(CONFIG.compte_pilote).toLowerCase();
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(compte)) throw new Error('compte non renseigné : aucun appel');
return [{ json: { v: 1, requete_id: 'lancement-manuel-' + Date.now(), capacite: 'calendrier.rechercher', but: null, chaine: ['product_owner'], profondeur: 1,
  budget: { ms: 8000, appels_llm_max: 1 }, session_id: 'fz-' + compte, joueur: {}, parametres: { message: CONFIG.message }, contexte: { historique_calendrier: [] } } }];`;

const codeRetour = `// Ce que le Product Owner contrôle : statut, nom EXACT du modèle rendu, jetons, nature du contrôle d'identité, texte servi.
const r = $input.first().json || {};
const t = r.trace || {};
return [{ json: { statut: r.statut ?? null, modele_rendu: t.modele ?? null, appels_llm: t.appels_llm ?? null, tokens_in: t.tokens_in ?? null, tokens_out: t.tokens_out ?? null,
  identite_controle: t.identite_controle ?? null, erreur: t.erreur ?? r.error ?? null, manques: r.manques ?? null, texte_servi: r.texte_valide ? r.texte_valide.texte : null } }];`;

function fabrique(prefixe) {
  const nodes = [], connections = {};
  let x = 0, dernier = null;
  const ajouter = (name, type, typeVersion, parameters, extra) => {
    x += 220;
    nodes.push({ parameters, id: prefixe + '-' + (nodes.length + 1), name, type, typeVersion, position: [x, 300], ...(extra || {}) });
    if (dernier) connections[dernier] = { main: [[{ node: name, type: 'main', index: 0 }]] };
    dernier = name;
  };
  const code = (name, jsCode) => ajouter(name, 'n8n-nodes-base.code', 2, { jsCode });
  const fin = name => ({ name, nodes, pinData: {}, connections, active: false,
    settings: { executionOrder: 'v1', executionTimeout: 60, saveManualExecutions: false, saveDataSuccessExecution: 'none', saveDataErrorExecution: 'none', saveExecutionProgress: false,
      callerPolicy: 'none', availableInMCP: false }, nodeGroups: [], tags: [] });
  return { ajouter, code, fin };
}

function bancRefus() {
  const f = fabrique('int-fiche-refus');
  f.ajouter('Lancer à la main', 'n8n-nodes-base.manualTrigger', 1, {});
  ESSAIS.forEach((e, i) => {
    f.code(e.nom, codeEssai(e));
    f.ajouter('Appel ' + (i + 1), 'n8n-nodes-base.executeWorkflow', 1.2, {
      workflowId: { __rl: true, value: 'A_RENSEIGNER_ID_PASSERELLE', mode: 'id' },
      workflowInputs: { mappingMode: 'defineBelow',
        value: { base: '={{ $json.base }}', compte: '={{ $json.compte }}', fonction: '={{ $json.fonction }}', args: '={{ $json.args }}' },
        matchingColumns: [],
        schema: ['base', 'compte', 'fonction', 'args'].map(id => ({ id, displayName: id, required: false, defaultMatch: false, display: true, canBeUsedToMatch: true, type: id === 'args' ? 'object' : 'string' })),
        attemptToConvertTypes: false, convertFieldsToString: false },
      mode: 'once', options: { waitForSubWorkflow: true } }, { onError: 'continueRegularOutput', alwaysOutputData: true, retryOnFail: false });
  });
  f.code('Verdict', codeVerdict);
  return f.fin('NILS PILOTE — Banc de refus de la Passerelle (INT-FICHE)');
}

function lancementCalendrier() {
  const f = fabrique('int-fiche-cal');
  f.ajouter('Lancer à la main', 'n8n-nodes-base.manualTrigger', 1, {});
  f.code('Appel (CC-1)', codeAppelCalendrier);
  f.ajouter('Copie Calendrier', 'n8n-nodes-base.executeWorkflow', 1.2, {
    workflowId: { __rl: true, value: 'A_RENSEIGNER_ID_COPIE_CALENDRIER', mode: 'id' },
    workflowInputs: { mappingMode: 'passThrough' }, options: { waitForSubWorkflow: true } }, { onError: 'continueRegularOutput', alwaysOutputData: true, retryOnFail: false });
  f.code('Retour à contrôler', codeRetour);
  return f.fin('NILS PILOTE — Lancement manuel du Calendrier seul (INT-FICHE)');
}

const assembler = () => ({ refus: JSON.stringify(bancRefus(), null, 2) + '\n', lancement: JSON.stringify(lancementCalendrier(), null, 2) + '\n' });
module.exports = { assembler, SORTIES, ESSAIS, COMPTE_INVENTE };

if (require.main === module) {
  const t = assembler();
  for (const [k, sortie] of Object.entries(SORTIES)) {
    fs.mkdirSync(path.dirname(sortie), { recursive: true });
    fs.writeFileSync(sortie, t[k]);
    console.log('écrit', sortie, JSON.parse(t[k]).nodes.length, 'nœuds');
  }
}
