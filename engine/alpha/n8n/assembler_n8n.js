'use strict';

/**
 * assembler_n8n.js — Outil de reglage / assemblage des workflows n8n Alpha (CONTRAT_ALPHA par. 3.2).
 *
 * Regles strictes :
 *  - Lit un workflow source (--entree) et un fichier de valeurs HORS DEPOT (--valeurs).
 *  - Ecrit le workflow regle HORS DEPOT (--sortie).
 *  - Applique UNIQUEMENT les ecarts admis du par. 3.2 :
 *      credentials, cibles executeWorkflow, appelants (callerPolicy/callerIds),
 *      nom (prefixe "NILS ENGINE — "), reglages de conservation & MCP,
 *      cles de reglages retirees par l'API, webhookId, compte/fiche, tarifs, identite_imposee_porte.
 *  - N'affiche JAMAIS aucun contenu de noeud ni aucune donnee personnelle (compte, fiche, secret).
 *  - Sortie unique : { conforme, nb_noeuds, nb_ecarts, sha256, motifs_refus }.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DEPOT_RACINE = path.resolve('C:\\NILS\\nils-engine');
const PREFIXE_NOM = 'NILS ENGINE \u2014 ';
const NOM_WORKFLOW_CHAT = PREFIXE_NOM + 'Chat';
const TYPES_CHAT = '@n8n/n8n-nodes-langchain.chatTrigger';
const TYPE_WEBHOOK = 'n8n-nodes-base.webhook';
const TYPE_EXEC_WF = 'n8n-nodes-base.executeWorkflow';

function estDansDossier(chemin, dossier) {
  const c = path.resolve(chemin).toLowerCase();
  const d = path.resolve(dossier).toLowerCase();
  return c === d || c.startsWith(d.endsWith(path.sep) ? d : d + path.sep);
}

function sha256Texte(texte) {
  return crypto.createHash('sha256').update(texte, 'utf8').digest('hex');
}

function cloner(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function remplacerDansChaine(chaine, remplacements) {
  let out = chaine;
  let nb = 0;
  for (const [motif, valeur] of remplacements) {
    if (!motif || typeof valeur !== 'string') continue;
    if (out.includes(motif)) {
      out = out.split(motif).join(valeur);
      nb += 1;
    }
  }
  return { texte: out, nb };
}

function appliquerRemplacementsRecursifs(valeur, remplacements, compteur) {
  if (typeof valeur === 'string') {
    const r = remplacerDansChaine(valeur, remplacements);
    compteur.nb += r.nb;
    return r.texte;
  }
  if (Array.isArray(valeur)) {
    return valeur.map((item) => appliquerRemplacementsRecursifs(item, remplacements, compteur));
  }
  if (valeur && typeof valeur === 'object') {
    const res = {};
    for (const k of Object.keys(valeur)) {
      res[k] = appliquerRemplacementsRecursifs(valeur[k], remplacements, compteur);
    }
    return res;
  }
  return valeur;
}

function appliquerReglagesWorkflow(sourceWf, valeurs) {
  if (!sourceWf || typeof sourceWf !== 'object' || !Array.isArray(sourceWf.nodes)) {
    return {
      conforme: false,
      nb_noeuds: 0,
      nb_ecarts: 0,
      sha256: null,
      motifs_refus: ['WORKFLOW_SOURCE_INVALIDE'],
      workflow: null,
    };
  }
  const val = valeurs && typeof valeurs === 'object' ? valeurs : {};
  const wf = cloner(sourceWf);
  let nbEcarts = 0;

  // 1. Nom du workflow (prefixe NILS ENGINE — )
  if (typeof val.nom === 'string' && val.nom.length > 0 && wf.name !== val.nom) {
    wf.name = val.nom;
    nbEcarts += 1;
  }

  // Preparation des remplacements admis par. 3.2 (compte, fiche, tarifs, identite_imposee_porte)
  const remplacements = [];
  if (typeof val.compte === 'string' && val.compte.length > 0) {
    remplacements.push(['<MON_COMPTE>', val.compte]);
    remplacements.push(['A_COMPLETER_COMPTE', val.compte]);
  }
  if (typeof val.fiche === 'string' && val.fiche.length > 0) {
    remplacements.push(['<MA_FICHE>', val.fiche]);
    remplacements.push(['A_COMPLETER_FICHE', val.fiche]);
  }
  if (val.tarifs && typeof val.tarifs === 'object') {
    const tarifsJson = JSON.stringify(val.tarifs);
    remplacements.push(['<TARIFS_JSON>', tarifsJson]);
    remplacements.push(['A_COMPLETER_TARIFS', tarifsJson]);
  }

  const credMap = val.credentials && typeof val.credentials === 'object' ? val.credentials : {};
  const ciblesMap =
    val.cibles_executeWorkflow && typeof val.cibles_executeWorkflow === 'object'
      ? val.cibles_executeWorkflow
      : {};
  const webhookIdsMap =
    val.webhookIds && typeof val.webhookIds === 'object' ? val.webhookIds : {};

  // 2. Parcours des noeuds : credentials, cibles executeWorkflow, webhookId, compte/fiche/tarifs/identite_imposee_porte
  for (const noeud of wf.nodes) {
    if (!noeud || typeof noeud !== 'object') continue;

    // 2a. Credentials (par type + ancien id, ou par type seul)
    if (noeud.credentials && typeof noeud.credentials === 'object') {
      for (const credType of Object.keys(noeud.credentials)) {
        const entree = noeud.credentials[credType];
        if (!entree || typeof entree !== 'object') continue;
        const cleSpecifique = `${credType}:${entree.id || ''}`;
        const cibleCred = credMap[cleSpecifique] || credMap[credType];
        if (cibleCred && typeof cibleCred === 'object') {
          let modifie = false;
          if (typeof cibleCred.id === 'string' && entree.id !== cibleCred.id) {
            entree.id = cibleCred.id;
            modifie = true;
          }
          if (typeof cibleCred.name === 'string' && entree.name !== cibleCred.name) {
            entree.name = cibleCred.name;
            modifie = true;
          }
          if (modifie) nbEcarts += 1;
        }
      }
    }

    // 2b. Cibles executeWorkflow
    if (noeud.type === TYPE_EXEC_WF && noeud.parameters && typeof noeud.parameters === 'object') {
      const wfIdField = noeud.parameters.workflowId;
      const valeurActuelle =
        typeof wfIdField === 'string'
          ? wfIdField
          : wfIdField && typeof wfIdField === 'object' && typeof wfIdField.value === 'string'
            ? wfIdField.value
            : null;
      const nouvelleCible =
        ciblesMap[noeud.name] || (valeurActuelle ? ciblesMap[valeurActuelle] : null);
      if (nouvelleCible) {
        const nouvId = typeof nouvelleCible === 'string' ? nouvelleCible : nouvelleCible.id;
        const nouvNom = typeof nouvelleCible === 'object' ? nouvelleCible.name : undefined;
        if (typeof nouvId === 'string' && nouvId.length > 0) {
          if (typeof wfIdField === 'string') {
            if (wfIdField !== nouvId) {
              noeud.parameters.workflowId = nouvId;
              nbEcarts += 1;
            }
          } else if (wfIdField && typeof wfIdField === 'object') {
            let mod = false;
            if (wfIdField.value !== nouvId) {
              wfIdField.value = nouvId;
              mod = true;
            }
            if (typeof nouvNom === 'string' && wfIdField.cachedResultName !== nouvNom) {
              wfIdField.cachedResultName = nouvNom;
              mod = true;
            }
            if (mod) nbEcarts += 1;
          }
        }
      }
    }

    // 2c. webhookId des declencheurs web
    if (
      (noeud.type === TYPE_WEBHOOK || noeud.type === TYPES_CHAT) &&
      typeof webhookIdsMap[noeud.name] === 'string' &&
      webhookIdsMap[noeud.name].length > 0
    ) {
      if (noeud.webhookId !== webhookIdsMap[noeud.name]) {
        noeud.webhookId = webhookIdsMap[noeud.name];
        nbEcarts += 1;
      }
    }

    // 2d. Remplacements compte / fiche / tarifs dans parameters
    if (noeud.parameters && typeof noeud.parameters === 'object') {
      if (remplacements.length > 0) {
        const cpt = { nb: 0 };
        noeud.parameters = appliquerRemplacementsRecursifs(noeud.parameters, remplacements, cpt);
        nbEcarts += cpt.nb;
      }

      // 2e. identite_imposee_porte (booleen dans parameters ou dans jsCode)
      if (typeof val.identite_imposee_porte === 'boolean') {
        if (typeof noeud.parameters.identite_imposee_porte === 'boolean') {
          if (noeud.parameters.identite_imposee_porte !== val.identite_imposee_porte) {
            noeud.parameters.identite_imposee_porte = val.identite_imposee_porte;
            nbEcarts += 1;
          }
        }
        if (typeof noeud.parameters.jsCode === 'string') {
          const avant = noeud.parameters.jsCode;
          const apres = avant.replace(
            /(identite_imposee_porte\s*[:=]\s*)(true|false)\b/g,
            `$1${val.identite_imposee_porte ? 'true' : 'false'}`
          );
          if (apres !== avant) {
            noeud.parameters.jsCode = apres;
            nbEcarts += 1;
          }
        }
      }
    }
  }

  // 3. Reglages (settings) : MCP coupe, conservation D-113, appelants, cles retirees
  if (!wf.settings || typeof wf.settings !== 'object') {
    wf.settings = {};
  }

  const reglagesForces = [
    ['availableInMCP', false],
    ['saveDataSuccessExecution', 'all'],
    ['saveDataErrorExecution', 'all'],
    ['saveManualExecutions', true],
  ];
  for (const [cle, attendu] of reglagesForces) {
    if (wf.settings[cle] !== attendu) {
      wf.settings[cle] = attendu;
      nbEcarts += 1;
    }
  }

  if (val.appelants && typeof val.appelants === 'object') {
    if (
      typeof val.appelants.callerPolicy === 'string' &&
      wf.settings.callerPolicy !== val.appelants.callerPolicy
    ) {
      wf.settings.callerPolicy = val.appelants.callerPolicy;
      nbEcarts += 1;
    }
    if (typeof val.appelants.callerIds === 'string') {
      if (wf.settings.callerIds !== val.appelants.callerIds) {
        wf.settings.callerIds = val.appelants.callerIds;
        nbEcarts += 1;
      }
    } else if (Array.isArray(val.appelants.callerIds)) {
      const joined = val.appelants.callerIds.join(',');
      if (wf.settings.callerIds !== joined) {
        wf.settings.callerIds = joined;
        nbEcarts += 1;
      }
    }
  }

  if (Array.isArray(val.cles_reglages_retirees)) {
    for (const cle of val.cles_reglages_retirees) {
      if (typeof cle === 'string' && Object.prototype.hasOwnProperty.call(wf.settings, cle)) {
        delete wf.settings[cle];
        nbEcarts += 1;
      }
    }
  }

  // 4. Verification de conformite (jamais d'affichage de contenu)
  const motifs = verifierConformite(sourceWf, wf, val);
  const texteSortie = JSON.stringify(wf, null, 2) + '\n';
  const sha = sha256Texte(texteSortie);

  return {
    conforme: motifs.length === 0,
    nb_noeuds: wf.nodes.length,
    nb_ecarts: nbEcarts,
    sha256: sha,
    motifs_refus: motifs,
    workflow: wf,
    texteSortie,
  };
}

function verifierConformite(sourceWf, wf, val) {
  const motifs = [];

  if (wf.nodes.length !== sourceWf.nodes.length) {
    motifs.push('NB_NOEUDS_MODIFIE');
  }
  if (typeof wf.name !== 'string' || !wf.name.startsWith(PREFIXE_NOM)) {
    motifs.push('NOM_SANS_PREFIXE');
  }
  const s = wf.settings || {};
  if (s.availableInMCP !== false) {
    motifs.push('MCP_ACTIF');
  }
  if (s.callerPolicy === 'any') {
    motifs.push('CALLER_POLICY_ANY');
  }
  if (
    s.saveDataSuccessExecution !== 'all' ||
    s.saveDataErrorExecution !== 'all' ||
    s.saveManualExecutions !== true
  ) {
    motifs.push('CONSERVATION_D113_ABSENTE');
  }

  // Controle des declencheurs web (aucun declencheur web sans authentification)
  for (const n of wf.nodes) {
    if (!n || typeof n !== 'object') continue;
    const p = n.parameters && typeof n.parameters === 'object' ? n.parameters : {};
    const c = n.credentials && typeof n.credentials === 'object' ? n.credentials : {};
    if (n.type === TYPE_WEBHOOK) {
      if (p.authentication !== 'headerAuth' || !c.httpHeaderAuth || !c.httpHeaderAuth.id) {
        if (!motifs.includes('WEBHOOK_SANS_AUTH')) motifs.push('WEBHOOK_SANS_AUTH');
      }
    }
    if (n.type === TYPES_CHAT) {
      if (wf.name !== NOM_WORKFLOW_CHAT) {
        if (!motifs.includes('CHAT_HORS_WORKFLOW_CHAT')) motifs.push('CHAT_HORS_WORKFLOW_CHAT');
      }
      const auth = p.authentication;
      if (auth !== 'n8nUserAuth' && auth !== 'basicAuth') {
        if (!motifs.includes('CHAT_SANS_AUTH')) motifs.push('CHAT_SANS_AUTH');
      }
      if (auth === 'basicAuth' && (!c.httpBasicAuth || !c.httpBasicAuth.id)) {
        if (!motifs.includes('CHAT_BASIC_SANS_CRED')) motifs.push('CHAT_BASIC_SANS_CRED');
      }
    }
  }

  // Controle d'absence d'identifiants de l'instance d'origine
  const idsOrigine = Array.isArray(val && val.ids_origine_interdits)
    ? val.ids_origine_interdits.filter((x) => typeof x === 'string' && x.length > 0)
    : [];
  if (idsOrigine.length > 0) {
    const brut = JSON.stringify(wf);
    for (const idOrig of idsOrigine) {
      if (brut.includes(idOrig)) {
        if (!motifs.includes('ID_ORIGINE_RESIDUEL')) motifs.push('ID_ORIGINE_RESIDUEL');
        break;
      }
    }
  }

  return motifs;
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const k = argv[i];
    if (k === '--entree' || k === '--valeurs' || k === '--sortie') {
      args[k.slice(2)] = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

function executerCli(argv) {
  const args = parseArgs(argv);
  const motifs = [];

  if (!args.entree || !args.valeurs || !args.sortie) {
    const res = {
      conforme: false,
      nb_noeuds: 0,
      nb_ecarts: 0,
      sha256: null,
      motifs_refus: ['ARGUMENTS_MANQUANTS'],
    };
    process.stdout.write(JSON.stringify(res) + '\n');
    return 2;
  }

  if (estDansDossier(args.valeurs, DEPOT_RACINE)) {
    motifs.push('VALEURS_DANS_DEPOT');
  }
  if (estDansDossier(args.sortie, DEPOT_RACINE)) {
    motifs.push('SORTIE_DANS_DEPOT');
  }
  if (motifs.length > 0) {
    const res = {
      conforme: false,
      nb_noeuds: 0,
      nb_ecarts: 0,
      sha256: null,
      motifs_refus: motifs,
    };
    process.stdout.write(JSON.stringify(res) + '\n');
    return 2;
  }

  let sourceWf;
  let valeurs;
  try {
    sourceWf = JSON.parse(fs.readFileSync(args.entree, 'utf8'));
  } catch {
    const res = {
      conforme: false,
      nb_noeuds: 0,
      nb_ecarts: 0,
      sha256: null,
      motifs_refus: ['ENTREE_ILLISIBLE'],
    };
    process.stdout.write(JSON.stringify(res) + '\n');
    return 1;
  }

  try {
    valeurs = JSON.parse(fs.readFileSync(args.valeurs, 'utf8'));
  } catch {
    const res = {
      conforme: false,
      nb_noeuds: 0,
      nb_ecarts: 0,
      sha256: null,
      motifs_refus: ['VALEURS_ILLISIBLES'],
    };
    process.stdout.write(JSON.stringify(res) + '\n');
    return 1;
  }

  const r = appliquerReglagesWorkflow(sourceWf, valeurs);
  if (r.conforme) {
    fs.mkdirSync(path.dirname(path.resolve(args.sortie)), { recursive: true });
    fs.writeFileSync(args.sortie, r.texteSortie, 'utf8');
  }

  const sortiePublique = {
    conforme: r.conforme,
    nb_noeuds: r.nb_noeuds,
    nb_ecarts: r.nb_ecarts,
    sha256: r.sha256,
    motifs_refus: r.motifs_refus,
  };
  process.stdout.write(JSON.stringify(sortiePublique) + '\n');
  return r.conforme ? 0 : 2;
}

module.exports = {
  DEPOT_RACINE,
  PREFIXE_NOM,
  appliquerReglagesWorkflow,
  verifierConformite,
  estDansDossier,
  sha256Texte,
};

if (require.main === module) {
  const code = executerCli(process.argv.slice(2));
  process.exit(code);
}
