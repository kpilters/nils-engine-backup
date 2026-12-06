/**
 * NILS ENGINE — Lot 2A restreint (conseil_fiches seul, 10 secteurs, hors ligne)
 *
 * Genere les 3 candidats de workflows n8n hors ligne sans aucune publication :
 *   1. NILS ENGINE — EOS Fiches (Lot 2A)     : nouveau workflow inactif (0 LLM, zero identite)
 *   2. Passerelle (TQj1bKR4fn6kao6t)         : ajout de l'appelant EOS Fiches dans callerIds
 *   3. Appels (o0MVV1XOixXN3S18)             : ouverture eos.rechercher uniquement + controle schema strict
 *
 * Regles strictes :
 *   - eos.consulter (kg_consulter) reste FERME ('non_isole_en_recette')
 *   - Zero identite joueur transmise (ni compte, ni joueur_id, ni session_id)
 *   - Porte de pertinence : score_mots >= 1 obligatoire (0 fiche si aucun mot-cle pertinent, meme secteur fourni)
 *   - Zero SHA-256 : controle par role lecture seule + statut='valide' + schema strict + anti-UUID
 *   - Codes de fiches toujours places dans ne_pas_citer
 */

export const SECTEURS_EOS = Object.freeze([
  'conditions',
  'depart',
  'entrainement',
  'fers',
  'materiel_physique',
  'mental',
  'petit_jeu',
  'putting',
  'regles',
  'strategie',
]);

export const MOTS_VIDES_EOS = Object.freeze([
  'les','des','une','pour','dans','avec','sans','sur','par','est','sont','que','qui',
  'quoi','comment','pourquoi','quand','quel','quelle','quels','quelles','mon','mes',
  'ton','tes','son','ses','nos','vos','leur','leurs','mais','donc','plus','moins',
  'tres','très','tout','tous','toute','toutes','fait','faire','etre','être','avoir',
  'peux','peut','veut','veux','faut','doit','dois','suis','ete','été','cette','cet',
  'cela','ca','ça','comme','aussi','alors','bien','mal','trop','peu','assez','toujours',
  'jamais','souvent','parfois','beaucoup','vraiment','juste','apres','après','avant',
  'pendant','depuis','entre','vers','chez','contre','sous','dont','ou','où',
  'golf','golfeur','balle','balles','coup','coups','jeu','jouer','joue','partie',
  'parcours','trou','trous','club','clubs','conseil','conseils','question','aide',
  'aider','probleme','problème','problemes','problèmes','ameliorer','améliorer',
  'travailler','travail','corps','main','mains','tete','tête','fois','jour','jours',
]);

export const PASSERELLE_WORKFLOW_ID = 'TQj1bKR4fn6kao6t';
export const APPELS_WORKFLOW_ID = 'o0MVV1XOixXN3S18';
export const DEFAULT_EOS_FICHES_PLACEHOLDER = 'A_RENSEIGNER_ID_EOS_FICHES';
export const EOS_MEMBRE_TECHNIQUE = 'pilote-eos-ro';

/**
 * Miroir JS de la porte de pertinence SQL (01_nils_consultation_eos_lot2a_NON_APPLIQUEE.sql)
 * utilise uniquement par les tests hors ligne pour verifier :
 *   - filtrage mots vides,
 *   - correspondance par mot entier (jamais sous-chaine),
 *   - score_mots >= 1 obligatoire meme si secteur fourni.
 */
export function simulerPortePertinenceSql(fiches, args = {}) {
  const stopSet = new Set(MOTS_VIDES_EOS);
  const secteur = args.secteur ? String(args.secteur).trim().toLowerCase() : null;
  if (secteur && !SECTEURS_EOS.includes(secteur)) {
    return { ok: false, erreur: 'secteur_non_autorise', resultat: null };
  }
  const limite = Math.min(Math.max(Number(args.limite) || 3, 1), 3);

  let mots = [];
  if (Array.isArray(args.mots)) {
    mots = [...new Set(
      args.mots
        .map(v => String(v).trim().toLowerCase())
        .filter(v => /^[a-z0-9àâäéèêëîïôöùûüç]{3,30}$/.test(v) && !stopSet.has(v))
    )].slice(0, 8);
  } else {
    const q = String(args.question || '').slice(0, 300).toLowerCase();
    const matches = q.match(/[a-z0-9àâäéèêëîïôöùûüç]{3,30}/g) || [];
    mots = [...new Set(matches.filter(m => !stopSet.has(m)))].slice(0, 8);
  }

  if (mots.length === 0) {
    return { ok: true, mode: 'L', resultat: { fiches: [], total: 0, secteur } };
  }

  const scored = fiches
    .filter(cf => cf.statut === 'valide' && SECTEURS_EOS.includes(cf.secteur) && (!secteur || cf.secteur === secteur))
    .map(cf => {
      const text = [cf.dit || '', (cf.leviers || []).join(' '), cf.levier_decrit || ''].join(' ').toLowerCase();
      const tokens = new Set(text.split(/[^a-z0-9àâäéèêëîïôöùûüç]+/).filter(Boolean));
      let score = 0;
      for (const kw of mots) {
        const sing = kw.length >= 4 && kw.endsWith('s') ? kw.slice(0, -1) : null;
        if (tokens.has(kw) || (sing && tokens.has(sing)) || tokens.has(kw + 's')) score++;
      }
      return { ...cf, score_mots: score };
    })
    .filter(cf => cf.score_mots >= 1)
    .sort((a, b) => b.score_mots - a.score_mots || (a.ordre ?? 9999) - (b.ordre ?? 9999) || a.code.localeCompare(b.code))
    .slice(0, limite);

  return { ok: true, mode: 'L', resultat: { fiches: scored, total: scored.length, secteur } };
}

/**
 * Code du noeud 'Préparer requête EOS' dans le workflow NILS ENGINE — EOS Fiches (Lot 2A).
 */
export function getCodePreparerRequeteEos() {
  return `// NILS ENGINE — EOS Fiches (Lot 2A restreint) · Préparer requête EOS
// Zero identite joueur transmise. Seule la fonction conseil_fiches_lire est appelee via Passerelle.
const SECTEURS = ${JSON.stringify(SECTEURS_EOS)};
const ALIAS_SECTEUR = {
  putt: 'putting', putting: 'putting', green: 'putting',
  chip: 'petit_jeu', chipping: 'petit_jeu', approche: 'petit_jeu', approches: 'petit_jeu',
  bunker: 'petit_jeu', wedge: 'petit_jeu', wedging: 'petit_jeu', petit_jeu: 'petit_jeu', 'petit jeu': 'petit_jeu',
  drive: 'depart', driver: 'depart', tee: 'depart', depart: 'depart', 'départ': 'depart', slice: 'depart', hook: 'depart',
  fer: 'fers', fers: 'fers', hybride: 'fers', bois: 'fers',
  strategie: 'strategie', 'stratégie': 'strategie', tactique: 'strategie', parcours: 'strategie',
  mental: 'mental', stress: 'mental', confiance: 'mental', pression: 'mental', routine: 'mental',
  entrainement: 'entrainement', 'entraînement': 'entrainement', practice: 'entrainement', seance: 'entrainement',
  conditions: 'conditions', vent: 'conditions', pluie: 'conditions', pente: 'conditions', lie: 'conditions', rough: 'conditions',
  materiel: 'materiel_physique', 'matériel': 'materiel_physique', materiel_physique: 'materiel_physique', physique: 'materiel_physique',
  regles: 'regles', 'règles': 'regles', regle: 'regles', 'règle': 'regles', drop: 'regles', penalite: 'regles'
};

const cc1 = $input.first().json || {};
const p = (cc1.parametres && typeof cc1.parametres === 'object') ? cc1.parametres : {};
const question = String(p.question || p.message || '').trim().slice(0, 300);
const themeBrut = String(p.secteur || p.theme || '').trim().toLowerCase();

let secteur = null;
if (SECTEURS.includes(themeBrut)) secteur = themeBrut;
else if (ALIAS_SECTEUR[themeBrut]) secteur = ALIAS_SECTEUR[themeBrut];
else if (question) {
  const qNorm = question.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, ' ');
  const DETECT = [
    [/\\b(putt|putting|putter|3 putts|trois putts)\\b/, 'putting'],
    [/\\b(chip|chipping|approche|approches|bunker|sable|wedge|wedging|lob|petit jeu|scrambling)\\b/, 'petit_jeu'],
    [/\\b(drive|driver|mise en jeu|depart|slice|hook)\\b/, 'depart'],
    [/\\b(fer|fers|fer [3-9]|hybride|bois de parcours|contact de balle|gratte|tope)\\b/, 'fers'],
    [/\\b(strategie|tactique|gestion de parcours|club choisi|risque|layup)\\b/, 'strategie'],
    [/\\b(mental|stress|pression|confiance|concentration|routine|colere|trac)\\b/, 'mental'],
    [/\\b(entrainement|practice|seance|planifier|progresser)\\b/, 'entrainement'],
    [/\\b(vent|pluie|pente|rough|lie|froid|humide|conditions)\\b/, 'conditions'],
    [/\\b(materiel|shaft|loft|grip|fitting|echauffement|physique|dos|fatigue)\\b/, 'materiel_physique'],
    [/\\b(regle|regles|drop|penalite|hors limite|balle provisoire|obstruction)\\b/, 'regles']
  ];
  const hit = DETECT.find(([re]) => re.test(qNorm));
  if (hit) secteur = hit[1];
}

const args = { question, limite: 3 };
if (secteur) args.secteur = secteur;

return [{
  json: {
    base: 'eos',
    compte: '${EOS_MEMBRE_TECHNIQUE}',
    fonction: 'conseil_fiches_lire',
    args,
    _meta: { capacite: cc1.capacite || 'eos.rechercher', secteur }
  }
}];`;
}

/**
 * Code du noeud 'Formater CC-2' dans le workflow NILS ENGINE — EOS Fiches (Lot 2A).
 * Controle strict du schema retour : statut='valide', 10 secteurs, score_mots >= 1, <= 3 fiches, anti-UUID.
 */
export function getCodeFormaterCc2Eos() {
  return `// NILS ENGINE — EOS Fiches (Lot 2A restreint) · Formater CC-2 + controle schema strict
const SECTEURS = ${JSON.stringify(SECTEURS_EOS)};
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

const req = $('Préparer requête EOS').first().json || {};
const capacite = (req._meta && req._meta.capacite) || 'eos.rechercher';
const p = $input.first().json || {};

if (p.error || p.ok !== true) {
  const err = String(p.erreur || (p.error && (p.error.message || p.error)) || 'passerelle_indisponible').slice(0, 120);
  return [{
    json: {
      v: 1,
      capacite,
      statut: 'indisponible',
      resultat: null,
      limites: ['lot_2a_conseil_fiches_seul'],
      manques: ['eos_indisponible:' + err],
      conclusions_interdites: ['toute affirmation tirée de cette capacité'],
      conclusions_autorisees: [],
      trace: { appels_llm: 0, source: 'eos_fiches_lot2a', erreur: err }
    }
  }];
}

const brutes = Array.isArray((p.resultat || {}).fiches) ? p.resultat.fiches : [];
if (brutes.length === 0) {
  return [{
    json: {
      v: 1,
      capacite,
      statut: 'vide',
      resultat: { fiches: [], total: 0 },
      ne_pas_citer: [],
      limites: ['lot_2a_conseil_fiches_seul', 'aucune_fiche_eos_correspondante'],
      manques: [],
      conclusions_interdites: ['inventer une fiche ou une source NILS'],
      conclusions_autorisees: [],
      trace: { appels_llm: 0, source: 'eos_fiches_lot2a', nb_fiches: 0 }
    }
  }];
}

if (brutes.length > 3) {
  return [{
    json: {
      v: 1,
      capacite,
      statut: 'erreur',
      resultat: null,
      limites: ['lot_2a_conseil_fiches_seul'],
      manques: ['schema_plafond_fiches_depasse'],
      conclusions_interdites: ['toute affirmation tirée de cette capacité'],
      conclusions_autorisees: [],
      trace: { appels_llm: 0, source: 'eos_fiches_lot2a', nb_fiches: brutes.length }
    }
  }];
}

const fiches = [];
for (const f of brutes) {
  if (!f || typeof f !== 'object') {
    return [{ json: { v: 1, capacite, statut: 'erreur', resultat: null, limites: [], manques: ['schema_fiche_eos_invalide'], conclusions_interdites: ['toute affirmation tirée de cette capacité'], conclusions_autorisees: [], trace: { appels_llm: 0, source: 'eos_fiches_lot2a' } } }];
  }
  const code = String(f.code || '');
  const secteur = String(f.secteur || '');
  const version = Number(f.version);
  const statut = String(f.statut || '');
  const scoreMots = Number(f.score_mots);
  const dit = String(f.dit || '');
  const aNePasConclure = String(f.a_ne_pas_conclure || '');

  const valide =
    /^[A-Z0-9_-]{2,40}$/.test(code) &&
    SECTEURS.includes(secteur) &&
    Number.isInteger(version) && version >= 1 &&
    statut === 'valide' &&
    Number.isInteger(scoreMots) && scoreMots >= 1 &&
    !UUID_RE.test(JSON.stringify(f));

  if (!valide) {
    return [{
      json: {
        v: 1,
        capacite,
        statut: 'erreur',
        resultat: null,
        limites: ['lot_2a_conseil_fiches_seul'],
        manques: ['schema_fiche_eos_invalide'],
        conclusions_interdites: ['toute affirmation tirée de cette capacité'],
        conclusions_autorisees: [],
        trace: { appels_llm: 0, source: 'eos_fiches_lot2a', code_rejete: code || null }
      }
    }];
  }

  const parties = [];
  if (dit) parties.push(dit.trim());
  if (f.levier_decrit) parties.push('Levier : ' + String(f.levier_decrit).trim());
  else if (Array.isArray(f.leviers) && f.leviers.length) parties.push('Leviers : ' + f.leviers.join(', '));
  if (f.action_possible) parties.push('Action : ' + String(f.action_possible).trim());
  if (aNePasConclure) parties.push('Attention (ne pas conclure) : ' + aNePasConclure.trim());
  const texte = parties.join(' ').trim() || dit || code;

  fiches.push({
    code,
    secteur,
    version,
    statut,
    score_mots: scoreMots,
    titre: secteur,
    texte,
    integrite: 'conforme'
  });
}

const codes = fiches.map(f => f.code);
return [{
  json: {
    v: 1,
    capacite,
    statut: 'ok',
    resultat: { fiches, total: fiches.length },
    ne_pas_citer: codes,
    limites: ['lot_2a_conseil_fiches_seul'],
    manques: [],
    conclusions_interdites: [
      'citer un code de fiche EOS ou mentionner une fiche interne',
      'presenter une hypothese comme un diagnostic etabli'
    ],
    conclusions_autorisees: ['appuyer le conseil sur les leviers des fiches validees'],
    trace: { appels_llm: 0, source: 'eos_fiches_lot2a', nb_fiches: fiches.length }
  }
}];`;
}

/**
 * Construit le workflow complet NILS ENGINE — EOS Fiches (Lot 2A), inactif par defaut (INT-D5).
 */
export function buildEosFichesWorkflow() {
  return {
    name: 'NILS ENGINE — EOS Fiches (Lot 2A)',
    active: false,
    nodes: [
      {
        id: 'eos-entree',
        name: 'Entrée',
        type: 'n8n-nodes-base.executeWorkflowTrigger',
        typeVersion: 1.1,
        position: [0, 0],
        parameters: { inputSource: 'passthrough' },
      },
      {
        id: 'eos-preparer',
        name: 'Préparer requête EOS',
        type: 'n8n-nodes-base.code',
        typeVersion: 2,
        position: [260, 0],
        parameters: { jsCode: getCodePreparerRequeteEos() },
      },
      {
        id: 'eos-passerelle',
        name: 'Appeler Passerelle EOS',
        type: 'n8n-nodes-base.executeWorkflow',
        typeVersion: 1.2,
        position: [520, 0],
        onError: 'continueRegularOutput',
        parameters: {
          workflowId: {
            __rl: true,
            mode: 'id',
            value: PASSERELLE_WORKFLOW_ID,
          },
          workflowInputs: {
            mappingMode: 'passThrough',
          },
          options: {
            waitForSubWorkflow: true,
          },
        },
      },
      {
        id: 'eos-formater',
        name: 'Formater CC-2',
        type: 'n8n-nodes-base.code',
        typeVersion: 2,
        position: [780, 0],
        parameters: { jsCode: getCodeFormaterCc2Eos() },
      },
    ],
    connections: {
      'Entrée': {
        main: [[{ node: 'Préparer requête EOS', type: 'main', index: 0 }]],
      },
      'Préparer requête EOS': {
        main: [[{ node: 'Appeler Passerelle EOS', type: 'main', index: 0 }]],
      },
      'Appeler Passerelle EOS': {
        main: [[{ node: 'Formater CC-2', type: 'main', index: 0 }]],
      },
    },
    settings: {
      executionOrder: 'v1',
      availableInMCP: false,
      binaryMode: 'separate',
      timezone: 'Europe/Paris',
      saveDataErrorExecution: 'all',
      saveDataSuccessExecution: 'all',
      callerPolicy: 'workflowsFromAList',
      callerIds: APPELS_WORKFLOW_ID,
    },
  };
}

/**
 * Patche Passerelle (TQj1bKR4fn6kao6t) pour autoriser l'appelant EOS Fiches dans callerIds.
 * Ne touche aucun noeud, aucune requete SQL, aucun credential.
 */
export function patchPasserelleLot2a(passerelleWf, eosFichesId = DEFAULT_EOS_FICHES_PLACEHOLDER) {
  const wf = JSON.parse(JSON.stringify(passerelleWf));
  const current = String((wf.settings && wf.settings.callerIds) || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (!current.includes(eosFichesId)) current.push(eosFichesId);
  wf.settings = {
    ...(wf.settings || {}),
    callerPolicy: 'workflowsFromAList',
    callerIds: current.join(','),
  };
  return wf;
}

/**
 * Patche Appels (o0MVV1XOixXN3S18) pour Lot 2A restreint :
 *   1. 'Préparer les appels' : ouvre WF.eos UNIQUEMENT pour capacite === 'eos.rechercher'
 *      (eos.consulter reste bloque 'non_isole_en_recette'), zero identite dans CC-1, eos_fiches: true.
 *   2. 'Lire la réponse' : remplace MANIF = {} par controle strict du schema retour
 *      (statut='valide', 10 secteurs, score_mots >= 1, <= 3 fiches, anti-UUID) + decoupage
 *      passages <= 1 080 car. + ne_pas_citer.
 */
export function patchAppelsLot2a(appelsWf, eosFichesId = DEFAULT_EOS_FICHES_PLACEHOLDER) {
  const wf = JSON.parse(JSON.stringify(appelsWf));

  // --- Patch 1 : Préparer les appels ---
  const nPrep = wf.nodes.find(n => n.name === 'Préparer les appels');
  if (!nPrep || !nPrep.parameters || typeof nPrep.parameters.jsCode !== 'string') {
    throw new Error('Noeud Préparer les appels introuvable dans Appels');
  }
  let prep = nPrep.parameters.jsCode;

  const anchorId = "const ID_COPIE_CALENDRIER = 'YruyAHdECJrL0ir5';";
  if (!prep.includes(anchorId)) throw new Error('Ancre ID_COPIE_CALENDRIER introuvable dans Préparer les appels');
  prep = prep.replace(
    anchorId,
    `${anchorId}\nconst ID_COPIE_EOS_FICHES = '${eosFichesId}'; // Lot 2A restreint : eos.rechercher uniquement (conseil_fiches seul)`
  );

  const anchorWf = "const idCalendrier = renseigne(ID_COPIE_CALENDRIER) ? ID_COPIE_CALENDRIER : null;\nconst c = $input.first().json;\nconst WF = { calendrier: idCalendrier, data: null, eos: null, recherche: null, debrief: null, regles: null, merite: null };\nconst RECETTE_IDS = idCalendrier ? [idCalendrier] : [];";
  if (!prep.includes(anchorWf)) throw new Error('Ancre WF/RECETTE_IDS introuvable dans Préparer les appels');
  prep = prep.replace(
    anchorWf,
    [
      'const idCalendrier = renseigne(ID_COPIE_CALENDRIER) ? ID_COPIE_CALENDRIER : null;',
      'const idEosFiches = renseigne(ID_COPIE_EOS_FICHES) ? ID_COPIE_EOS_FICHES : null;',
      'const c = $input.first().json;',
      'const WF = { calendrier: idCalendrier, data: null, eos: idEosFiches, recherche: null, debrief: null, regles: null, merite: null };',
      'const RECETTE_IDS = [idCalendrier, idEosFiches].filter(Boolean);',
    ].join('\n')
  );

  const anchorLoop = "  const calendrier = a.competence === 'calendrier';\n  const fx = fxDe(a);\n  const personnelle = PERSONNELLES.includes(a.competence);\n  // Aucune fixture n'est servie par cette version : l'enveloppe qui les recevait (EOS) est coupée.\n  const wf = fx ? null : (WF[a.competence] || null);";
  if (!prep.includes(anchorLoop)) throw new Error('Ancre boucle wf introuvable dans Préparer les appels');
  prep = prep.replace(
    anchorLoop,
    [
      "  const calendrier = a.competence === 'calendrier';",
      "  const eosRechercher = a.competence === 'eos' && a.capacite === 'eos.rechercher';",
      '  const fx = fxDe(a);',
      '  const personnelle = PERSONNELLES.includes(a.competence);',
      "  // Lot 2A restreint : seul eos.rechercher est ouvert sur WF.eos ; eos.consulter reste ferme ('non_isole_en_recette').",
      "  const wf = fx ? null : (a.competence === 'eos' ? (eosRechercher ? WF.eos : null) : (WF[a.competence] || null));",
    ].join('\n')
  );

  const anchorRet = "  return { json: { n: i + 1, competence: a.competence, capacite: a.capacite, justification: a.justification || null, complement: !!a.complement, workflow_id: wf, cc1, fixture_cc2: null, eos_fiches: false,";
  if (!prep.includes(anchorRet)) throw new Error('Ancre return eos_fiches introuvable dans Préparer les appels');
  prep = prep.replace(
    anchorRet,
    [
      '  if (eosRechercher && !bloque) {',
      "    cc1 = { v: 1, requete_id: 'appels:' + Number(c.t0 || 0) + ':' + (i + 1) + (c.tour ? ':' + c.tour : ''), capacite: 'eos.rechercher', but: a.justification || null,",
      '      chaine, profondeur: 1, sujet_id: null, budget: { ms: 8000, appels_llm_max: 0 },',
      "      parametres: { question: String((a.parametres || {}).question || (a.parametres || {}).message || '').slice(0, 500), theme: String((a.parametres || {}).theme || (a.parametres || {}).secteur || '').slice(0, 60) } };",
      '  }',
      '  return { json: { n: i + 1, competence: a.competence, capacite: a.capacite, justification: a.justification || null, complement: !!a.complement, workflow_id: wf, cc1, fixture_cc2: null, eos_fiches: eosRechercher && !bloque,',
    ].join('\n')
  );
  nPrep.parameters.jsCode = prep;

  // --- Patch 2 : Lire la réponse ---
  const nLire = wf.nodes.find(n => n.name === 'Lire la réponse');
  if (!nLire || !nLire.parameters || typeof nLire.parameters.jsCode !== 'string') {
    throw new Error('Noeud Lire la réponse introuvable dans Appels');
  }
  let lire = nLire.parameters.jsCode;

  const anchorManif = "const MANIF = {}; // A_CONSERVER_MANIFESTE_EOS : ligne retirée du fichier dérivé (identifiants) ; à l'écran, le nœud n'est pas touché";
  if (!lire.includes(anchorManif)) throw new Error('Ancre MANIF introuvable dans Lire la réponse');
  lire = lire.replace(
    anchorManif,
    `// Lot 2A restreint : controle strict du schema retour (statut='valide', 10 secteurs, score_mots>=1, anti-UUID ; sans SHA-256)\nconst SECTEURS_EOS = ${JSON.stringify(SECTEURS_EOS)};\nconst UUID_EOS_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;`
  );

  const anchorCheck =
    "  const conforme = fl.length > 0 && fl.every(f => f && MANIF[f.code] && f.fiche_id === MANIF[f.code][0] && f.sha256 === MANIF[f.code][1] && f.integrite === 'conforme' && typeof f.texte === 'string' && f.texte.length > 0);\n  if (!conforme) ficheErr = 'fiche_non_conforme_au_manifeste';";
  if (!lire.includes(anchorCheck)) throw new Error('Ancre conforme MANIF introuvable dans Lire la réponse');
  lire = lire.replace(
    anchorCheck,
    [
      '  const conforme = fl.length > 0 && fl.length <= 3 && fl.every(f => {',
      "    if (!f || typeof f !== 'object') return false;",
      "    if (typeof f.code !== 'string' || !/^[A-Z0-9_-]{2,40}$/.test(f.code)) return false;",
      "    if (f.statut !== 'valide' || !SECTEURS_EOS.includes(f.secteur)) return false;",
      '    if (!Number.isInteger(Number(f.version)) || Number(f.version) < 1) return false;',
      '    if (!Number.isInteger(Number(f.score_mots)) || Number(f.score_mots) < 1) return false;',
      "    if (f.integrite !== 'conforme' || typeof f.texte !== 'string' || f.texte.length === 0) return false;",
      '    if (UUID_EOS_RE.test(JSON.stringify(f))) return false;',
      '    return true;',
      '  });',
      "  if (!conforme) ficheErr = 'fiche_non_conforme_schema_lot2a';",
    ].join('\n')
  );

  nLire.parameters.jsCode = lire;
  return wf;
}
