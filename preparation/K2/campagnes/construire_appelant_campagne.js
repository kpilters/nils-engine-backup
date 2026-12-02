// NILS S2-CAMPAGNES — construit l'appelant de campagne (workflow n8n à webhook) à partir de ./noeuds/*.js, hors ligne.
// Écrit dans le dossier du script : workflow_appelant_campagne.json, codes_noeuds_campagne.json, EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt.
// Aucun réseau, aucune connexion à n8n. Usage : node construire_appelant_campagne.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const sha = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const noeud = f => fs.readFileSync(path.join(__dirname, 'noeuds', f), 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '');
const uuid = s => { const h = sha('nils-campagne-appelant|' + s); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const code = (name, file, position, extra) => Object.assign({ parameters: { mode: 'runOnceForAllItems', language: 'javaScript', jsCode: noeud(file) }, name, type: 'n8n-nodes-base.code', typeVersion: 2, position }, extra || {});
const si = (name, expr, position) => ({ parameters: { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' }, conditions: [{ leftValue: expr, operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' } }, name, type: 'n8n-nodes-base.if', typeVersion: 2.2, position });
const table = { __rl: true, mode: 'id', value: "={{ $('Paramètres (à renseigner par Kris)').first().json.table_registre_id }}" };

const WEBHOOK = 'Webhook campagne', PARAM = 'Paramètres (à renseigner par Kris)', GARDE = 'Garde campagne', GOK = 'Garde ok ?', REG = 'Lire registre', TAR = 'Lire tarifs (lecture seule)', PREP = 'Préparer l\'appel',
  AUT = 'Appel autorisé ?', ENT = 'Entrée du conducteur', COND = 'Conducteur visé (candidat v0.4.1)', MES = 'Mesurer', INS = 'Inscrire registre', REPT = 'Répondre (tour)', REPR = 'Répondre (refus)';
const nodes = [
  { parameters: { httpMethod: 'POST', path: 'A_REMPLACER_PAR_UN_CHEMIN_NON_DEVINABLE', authentication: 'headerAuth', responseMode: 'responseNode', options: {} }, name: WEBHOOK, type: 'n8n-nodes-base.webhook', typeVersion: 2, position: [0, 300],
    credentials: { httpHeaderAuth: { name: 'NILS Campagne - jeton' } } },
  code(PARAM, 'parametres.js', [220, 300]),
  code(GARDE, 'garde.js', [440, 300]),
  si(GOK, '={{ $json.ok === true }}', [660, 300]),
  { parameters: { resource: 'row', operation: 'get', dataTableId: table, returnAll: true }, name: REG, type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [880, 200], alwaysOutputData: true },
  { parameters: { operation: 'executeQuery', query: 'select motif, entree, sortie, cache_lecture, cache_ecriture, depuis from supervision.ia_tarifs order by motif, depuis desc nulls last;' },
    name: TAR, type: 'n8n-nodes-base.postgres', typeVersion: 2.6, position: [1100, 200], credentials: { postgres: { name: 'NILS EOS Recette - n8n' } }, executeOnce: true },
  code(PREP, 'preparer.js', [1320, 200]),
  si(AUT, '={{ $json.ok === true }}', [1540, 200]),
  code(ENT, 'entree.js', [1760, 120]),
  { parameters: { source: 'database', workflowId: { __rl: true, mode: 'id', value: "={{ $('Paramètres (à renseigner par Kris)').first().json.conducteur_id }}" }, mode: 'once', workflowInputs: { mappingMode: 'passThrough' }, options: { waitForSubWorkflow: true } },
    name: COND, type: 'n8n-nodes-base.executeWorkflow', typeVersion: 1.2, position: [1980, 120], onError: 'continueRegularOutput' },
  code(MES, 'mesurer.js', [2200, 120]),
  { parameters: { resource: 'row', operation: 'insert', dataTableId: table, columns: { mappingMode: 'defineBelow', value: {
      evenement: '={{ $json.ligne.evenement }}', campagne: '={{ $json.ligne.campagne }}', enveloppe: '={{ $json.ligne.enveloppe }}', go_ref: '={{ $json.ligne.go_ref }}', session_id: '={{ $json.ligne.session_id }}', tour_id: '={{ $json.ligne.tour_id }}',
      cout_usd: '={{ $json.ligne.cout_usd }}', cout_mesure_usd: '={{ $json.ligne.cout_mesure_usd }}', cout_calcule_usd: '={{ $json.ligne.cout_calcule_usd }}', cout_estime_usd: '={{ $json.ligne.cout_estime_usd }}', cout_inconnu_n: '={{ $json.ligne.cout_inconnu_n }}',
      statut: '={{ $json.ligne.statut }}', horodatage: '={{ $json.ligne.horodatage }}' } } },
    name: INS, type: 'n8n-nodes-base.dataTable', typeVersion: 1.1, position: [2420, 120] },
  { parameters: { respondWith: 'json', responseBody: "={{ JSON.stringify($('Mesurer').first().json.reponse) }}", options: {} }, name: REPT, type: 'n8n-nodes-base.respondToWebhook', typeVersion: 1.1, position: [2640, 120] },
  { parameters: { respondWith: 'json', responseBody: '={{ JSON.stringify($json.reponse) }}', options: {} }, name: REPR, type: 'n8n-nodes-base.respondToWebhook', typeVersion: 1.1, position: [1760, 400] },
];
for (const n of nodes) n.id = uuid(n.name);
const lien = (a, b, i) => ({ node: b, type: 'main', index: 0 });
const connections = {
  [WEBHOOK]: { main: [[lien(0, PARAM)]] }, [PARAM]: { main: [[lien(0, GARDE)]] }, [GARDE]: { main: [[lien(0, GOK)]] },
  [GOK]: { main: [[lien(0, REG)], [lien(0, REPR)]] },
  [REG]: { main: [[lien(0, TAR)]] }, [TAR]: { main: [[lien(0, PREP)]] }, [PREP]: { main: [[lien(0, AUT)]] },
  [AUT]: { main: [[lien(0, ENT)], [lien(0, REPR)]] },
  [ENT]: { main: [[lien(0, COND)]] }, [COND]: { main: [[lien(0, MES)]] }, [MES]: { main: [[lien(0, INS)]] }, [INS]: { main: [[lien(0, REPT)]] },
};
const wf = { name: 'NILS — Appelant de campagne candidat v0.4.1 (inactif, non exécuté)', nodes, connections, active: false, settings: { executionOrder: 'v1', availableInMCP: false, saveDataSuccessExecution: 'all', saveDataErrorExecution: 'all', saveManualExecutions: true } /* D-113 (remplace B1 de SEC-NE-19) : journalisation des executions exigee (all, all, true) ; le jeton y reste conserve (limite acceptee par Kris) */, pinData: {}, tags: [] };
fs.writeFileSync(path.join(__dirname, 'workflow_appelant_campagne.json'), JSON.stringify(wf, null, 2) + '\n');
const codes = {}; for (const n of nodes) if (n.type === 'n8n-nodes-base.code') codes[n.name] = n.parameters.jsCode;
fs.writeFileSync(path.join(__dirname, 'codes_noeuds_campagne.json'), JSON.stringify(codes, null, 1) + '\n');
fs.writeFileSync(path.join(__dirname, 'EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt'), Object.keys(codes).map(k => `${sha(codes[k])}  ${k}`).join('\n') + '\n');
console.log('noeuds :', nodes.length, '| noeuds de code :', Object.keys(codes).length);
console.log('sha256 workflow_appelant_campagne.json :', sha(fs.readFileSync(path.join(__dirname, 'workflow_appelant_campagne.json'), 'utf8')));
