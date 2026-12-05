'use strict';
// NILS ENGINE — Alpha (ZEUS 2.0) : génère les workflows Alpha autorisés (Chat, Banc conversation,
// Banc refus, Appels) à partir du patrimoine existant, sans modifier aucune source et sans toucher
// au conducteur candidat.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const RACINE = path.resolve(__dirname, '..', '..', '..');
const SORTIE = path.join(__dirname, 'workflows');
fs.mkdirSync(SORTIE, { recursive: true });

const lireJson = rel => JSON.parse(fs.readFileSync(path.join(RACINE, rel), 'utf8'));
const lireTexte = rel => fs.readFileSync(path.join(RACINE, rel), 'utf8');
const ecrireJson = (nom, obj) => {
  const dest = path.join(SORTIE, nom);
  const txt = JSON.stringify(obj, null, 2) + '\n';
  fs.writeFileSync(dest, txt, 'utf8');
  return { nom, chemin: dest, sha256: crypto.createHash('sha256').update(txt, 'utf8').digest('hex'), noeuds: obj.nodes.length };
};

function normaliserReglagesAlpha(wf, callerPolicy = 'workflowsFromSameOwner') {
  wf.active = false;
  wf.settings = {
    ...(wf.settings || {}),
    executionOrder: 'v1',
    saveDataErrorExecution: 'all',
    saveDataSuccessExecution: 'all',
    saveManualExecutions: true,
    callerPolicy,
    availableInMCP: false,
  };
  delete wf.id;
  delete wf.versionId;
  delete wf.meta;
  delete wf.tags;
  return wf;
}

// 1. NILS ENGINE — Chat (variante Alpha permanente de l'entrée pilote)
function construireChat() {
  const wf = lireJson('engine/entree_pilote/candidat/NILS_PILOTE_entree_conversation.workflow.json');
  wf.name = 'NILS ENGINE — Chat';
  const trig = wf.nodes.find(n => n.type === '@n8n/n8n-nodes-langchain.chatTrigger');
  if (!trig) throw new Error('chatTrigger absent de entree_pilote');
  trig.parameters = {
    ...(trig.parameters || {}),
    public: true,
    authentication: 'n8nUserAuth',
    initialMessages: 'Bonjour ! Je suis NILS ENGINE (Alpha). Comment puis-je t’aider pour ton golf aujourd’hui ?',
    options: { ...(trig.parameters?.options || {}), responseMode: 'lastNode' },
  };
  trig.webhookId = 'A_RENSEIGNER_WEBHOOK_CHAT';

  const params = wf.nodes.find(n => n.name === 'Paramètres pilote');
  if (params && typeof params.parameters?.jsCode === 'string') {
    params.parameters.jsCode = params.parameters.jsCode
      .replace("go_ref: 'A_RENSEIGNER_GO'", "go_ref: 'ALPHA-PERMANENT'")
      .replace('enveloppe_usd: null', 'enveloppe_usd: 5')
      .replace('plafond_tour_usd: null', 'plafond_tour_usd: 0.25');
  }
  return normaliserReglagesAlpha(wf, 'none');
}

// 2. NILS ENGINE — Banc conversation (webhook headerAuth, même chaîne que Chat)
function construireBancConversation() {
  const wf = construireChat();
  wf.name = 'NILS ENGINE — Banc conversation';
  const idx = wf.nodes.findIndex(n => n.type === '@n8n/n8n-nodes-langchain.chatTrigger');
  const ancienNom = wf.nodes[idx].name;
  wf.nodes[idx] = {
    parameters: {
      httpMethod: 'POST',
      path: 'nils-engine-banc-conversation',
      authentication: 'headerAuth',
      responseMode: 'lastNode',
      options: {},
    },
    id: 'alpha-banc-conv-1',
    name: ancienNom,
    type: 'n8n-nodes-base.webhook',
    typeVersion: 2,
    position: wf.nodes[idx].position,
    webhookId: 'A_RENSEIGNER_WEBHOOK_BANC_CONVERSATION',
    credentials: {
      httpHeaderAuth: {
        id: 'A_RENSEIGNER_ID_CRED_JETON_BANC',
        name: 'Alpha — Jeton banc',
      },
    },
  };
  // Adapte la lecture du message et de la session depuis $input.first().json.body (identité reste constante serveur)
  const params = wf.nodes.find(n => n.name === 'Paramètres pilote');
  if (params && typeof params.parameters?.jsCode === 'string') {
    params.parameters.jsCode = params.parameters.jsCode
      .replace(
        "const message = typeof e.chatInput === 'string' ? e.chatInput.trim() : '';",
        "const src = (e && typeof e.body === 'object' && e.body !== null) ? e.body : e;\nconst message = typeof (src.message ?? src.chatInput) === 'string' ? String(src.message ?? src.chatInput).trim() : '';"
      )
      .replace(
        "const conv = typeof e.sessionId === 'string' ? e.sessionId.replace(/[^A-Za-z0-9._-]/g, '') : '';",
        "const convBrut = src.conversation ?? src.sessionId;\nconst conv = typeof convBrut === 'string' ? convBrut.replace(/[^A-Za-z0-9._-]/g, '') : '';"
      );
  }
  return normaliserReglagesAlpha(wf, 'none');
}

// 3. NILS ENGINE — Banc refus (webhook headerAuth, repris de NILS_PILOTE_banc_refus)
function construireBancRefus() {
  const wf = lireJson('engine/mise_en_service/banc/NILS_PILOTE_banc_refus.workflow.json');
  wf.name = 'NILS ENGINE — Banc refus';
  const idx = wf.nodes.findIndex(n => n.type === 'n8n-nodes-base.manualTrigger');
  if (idx === -1) throw new Error('manualTrigger absent de banc_refus');
  const ancienNom = wf.nodes[idx].name;
  wf.nodes[idx] = {
    parameters: {
      httpMethod: 'POST',
      path: 'nils-engine-banc-refus',
      authentication: 'headerAuth',
      responseMode: 'lastNode',
      options: {},
    },
    id: 'alpha-banc-refus-1',
    name: ancienNom,
    type: 'n8n-nodes-base.webhook',
    typeVersion: 2,
    position: wf.nodes[idx].position,
    webhookId: 'A_RENSEIGNER_WEBHOOK_BANC_REFUS',
    credentials: {
      httpHeaderAuth: {
        id: 'A_RENSEIGNER_ID_CRED_JETON_BANC',
        name: 'Alpha — Jeton banc',
      },
    },
  };
  return normaliserReglagesAlpha(wf, 'none');
}

// 4. NILS ENGINE — Appels (copie propre tirée de patch INT-D3 + noeuds/, cible Calendrier seule, 0 ancien appelant)
function construireAppels() {
  const wf = lireJson('engine/appels/patch/NILS_Appels_INT-D3.workflow.json');
  const codePreparer = lireTexte('engine/appels/noeuds/preparer_les_appels.js');
  const codeMemoire = lireTexte('engine/appels/noeuds/cible_memoire_e1.js');
  wf.name = 'NILS ENGINE — Appels';
  const nPrep = wf.nodes.find(n => n.name === 'Préparer les appels');
  const nMem = wf.nodes.find(n => n.name === 'Cible mémoire (E1)');
  if (!nPrep || !nMem) throw new Error('Noeuds Appels attendus absents');
  nPrep.parameters.jsCode = codePreparer;
  nMem.parameters.jsCode = codeMemoire;
  normaliserReglagesAlpha(wf, 'workflowsFromAList');
  wf.settings.callerIds = 'A_RENSEIGNER_ID_CONDUCTEUR';
  return wf;
}

const resultats = [
  ecrireJson('chat.json', construireChat()),
  ecrireJson('banc_conversation.json', construireBancConversation()),
  ecrireJson('banc_refus.json', construireBancRefus()),
  ecrireJson('appels.json', construireAppels()),
];

const codesAdmis = [
  '# CODES_ADMIS_ALPHA.txt — Modules/noeuds autorisés par E15 sur instance dédiée NILS ENGINE',
  '# Vérifié hors ligne. Aucun conducteur candidat ouvert ici.',
  'NILS ENGINE — Passerelle',
  'NILS ENGINE — Calendrier',
  'NILS ENGINE — Appels',
  'NILS ENGINE — Conducteur',
  'NILS ENGINE — Chat',
  'NILS ENGINE — Banc conversation',
  'NILS ENGINE — Banc refus',
  'NILS ENGINE — Purge',
  '',
].join('\n');
fs.writeFileSync(path.join(__dirname, 'CODES_ADMIS_ALPHA.txt'), codesAdmis, 'utf8');

console.log(JSON.stringify({ ok: true, generes: resultats.map(({ nom, noeuds, sha256 }) => ({ nom, noeuds, sha256 })) }, null, 2));
