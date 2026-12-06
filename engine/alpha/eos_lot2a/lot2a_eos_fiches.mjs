/**
 * NILS ENGINE — Lot 2A restreint (conseil_fiches seul, 10 secteurs, hors ligne)
 *
 * Genere les 3 candidats de workflows n8n hors ligne sans aucune publication :
 *   1. NILS ENGINE — EOS Fiches (Lot 2A)     : nouveau workflow inactif (0 LLM, zero identite)
 *   2. Passerelle (TQj1bKR4fn6kao6t)         : ajout de l'appelant EOS Fiches dans callerIds
 *   3. Appels (o0MVV1XOixXN3S18)             : ouverture eos.rechercher uniquement + controle integrite SHA-256 serveur
 *
 * Regles strictes :
 *   - eos.consulter (kg_consulter) reste FERME ('non_isole_en_recette')
 *   - Zero identite joueur transmise (ni compte, ni joueur_id, ni session_id)
 *   - Empreinte SHA-256 pure JS (sans dependance crypto/Buffer) alignee sur PostgreSQL sha256(convert_to(..., 'UTF8'))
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

export const PASSERELLE_WORKFLOW_ID = 'TQj1bKR4fn6kao6t';
export const APPELS_WORKFLOW_ID = 'o0MVV1XOixXN3S18';
export const DEFAULT_EOS_FICHES_PLACEHOLDER = 'A_RENSEIGNER_ID_EOS_FICHES';
export const EOS_MEMBRE_TECHNIQUE = 'pilote-eos-ro';

/**
 * Pure-JS UTF-8 SHA-256 (identique a PostgreSQL encode(sha256(convert_to(s, 'UTF8')), 'hex')).
 * Utilisable dans les noeuds Code n8n sans require('crypto') ni Buffer.
 */
export function sha256Pure(msg) {
  const utf8 = [];
  const str = String(msg ?? '');
  for (let i = 0; i < str.length; i++) {
    let c = str.charCodeAt(i);
    if (c < 0x80) utf8.push(c);
    else if (c < 0x800) utf8.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    else if ((c & 0xfc00) === 0xd800 && i + 1 < str.length && (str.charCodeAt(i + 1) & 0xfc00) === 0xdc00) {
      c = 0x10000 + ((c & 0x3ff) << 10) + (str.charCodeAt(++i) & 0x3ff);
      utf8.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    } else utf8.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
  }
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bitLen = utf8.length * 8;
  utf8.push(0x80);
  while (utf8.length % 64 !== 56) utf8.push(0);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  utf8.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
  const w = new Array(64);
  for (let off = 0; off < utf8.length; off += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = ((utf8[off + i * 4] << 24) | (utf8[off + i * 4 + 1] << 16) | (utf8[off + i * 4 + 2] << 8) | utf8[off + i * 4 + 3]) >>> 0;
    }
    for (let i = 16; i < 64; i++) {
      const s0 = (((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3)) >>> 0;
      const s1 = (((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10)) >>> 0;
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = (((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map(x => x.toString(16).padStart(8, '0')).join('');
}

/**
 * Calcule l'empreinte canonique d'une fiche conseil_fiches (alignee sur SQL 01_nils_consultation_eos_lot2a).
 */
export function empreinteFicheEos(f) {
  return sha256Pure(
    [
      String(f.code ?? ''),
      String(f.version ?? ''),
      String(f.statut ?? ''),
      String(f.dit ?? ''),
      String(f.a_ne_pas_conclure ?? ''),
    ].join('|')
  );
}

const SHA256_PURE_SOURCE = sha256Pure.toString().replace(/^export\s+/, '');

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
 */
export function getCodeFormaterCc2Eos() {
  return `// NILS ENGINE — EOS Fiches (Lot 2A restreint) · Formater CC-2 + verification integrite SHA-256
const SECTEURS = ${JSON.stringify(SECTEURS_EOS)};
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
${SHA256_PURE_SOURCE}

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
      manques: ['integrite_plafond_fiches_depasse'],
      conclusions_interdites: ['toute affirmation tirée de cette capacité'],
      conclusions_autorisees: [],
      trace: { appels_llm: 0, source: 'eos_fiches_lot2a', nb_fiches: brutes.length }
    }
  }];
}

const fiches = [];
for (const f of brutes) {
  if (!f || typeof f !== 'object') {
    return [{ json: { v: 1, capacite, statut: 'erreur', resultat: null, limites: [], manques: ['integrite_fiche_eos_invalide'], conclusions_interdites: ['toute affirmation tirée de cette capacité'], conclusions_autorisees: [], trace: { appels_llm: 0, source: 'eos_fiches_lot2a' } } }];
  }
  const code = String(f.code || '');
  const secteur = String(f.secteur || '');
  const version = Number(f.version);
  const statut = String(f.statut || '');
  const dit = String(f.dit || '');
  const aNePasConclure = String(f.a_ne_pas_conclure || '');
  const shaRecu = String(f.sha256 || '');

  const canon = [code, String(version), statut, dit, aNePasConclure].join('|');
  const shaAttendu = sha256Pure(canon);

  const valide =
    /^[A-Z0-9_-]{2,40}$/.test(code) &&
    SECTEURS.includes(secteur) &&
    Number.isInteger(version) && version >= 1 &&
    statut === 'valide' &&
    /^[0-9a-f]{64}$/.test(shaRecu) &&
    shaRecu === shaAttendu &&
    !UUID_RE.test(JSON.stringify(f));

  if (!valide) {
    return [{
      json: {
        v: 1,
        capacite,
        statut: 'erreur',
        resultat: null,
        limites: ['lot_2a_conseil_fiches_seul'],
        manques: ['integrite_fiche_eos_invalide'],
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
    titre: secteur,
    dit,
    a_ne_pas_conclure: aNePasConclure,
    texte,
    sha256: shaRecu,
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
 *   2. 'Lire la réponse' : remplace MANIF = {} par verification SHA-256 pure JS + statut='valide'
 *      + 10 secteurs + zero UUID + decoupage passages <= 1 080 car. + ne_pas_citer.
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
    `// Lot 2A restreint : verification d'integrite SHA-256 serveur (sans manifeste UUID en dur)\nconst SECTEURS_EOS = ${JSON.stringify(SECTEURS_EOS)};\nconst UUID_EOS_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;\n${SHA256_PURE_SOURCE}`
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
      "    if (f.integrite !== 'conforme' || typeof f.texte !== 'string' || f.texte.length === 0) return false;",
      "    if (typeof f.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(f.sha256)) return false;",
      '    if (UUID_EOS_RE.test(JSON.stringify(f))) return false;',
      "    const attendu = sha256Pure([f.code, String(f.version), f.statut, String(f.dit || ''), String(f.a_ne_pas_conclure || '')].join('|'));",
      '    return f.sha256 === attendu;',
      '  });',
      "  if (!conforme) ficheErr = 'fiche_non_conforme_integrite_lot2a';",
    ].join('\n')
  );

  nLire.parameters.jsCode = lire;
  return wf;
}
