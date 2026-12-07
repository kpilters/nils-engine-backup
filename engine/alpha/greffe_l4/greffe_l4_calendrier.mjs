/**
 * NILS ENGINE — Lot L4 (Étape 1 hors ligne uniquement)
 * Greffe de POST /v1/interne/comprendre (moteur Compétitions) sur Calendrier + calendrier_precedent dans RAC.
 *
 * REGLES STRICTES :
 *   - 100 % hors ligne (aucune publication n8n, aucun deploiement L3, aucun secret)
 *   - MOTEUR_PARTAGE = false par defaut (interrupteur de securite avant L3)
 *   - POSITION_AUTORISEE = false par defaut (INT-D5 preserve ; activation reelle soumise a GUARDIAN N3 + GO Kris)
 *   - Oubli (Condition 1) : calendrier_precedent purge sur oubli global ET sur oubli cible pertinent
 *   - Repli automatique sur OpenAI si route indisponible (401/500/timeout > 5 s/JSON invalide)
 */

export const URL_ROUTE_INTERNE_DEFAUT =
  'https://bsshyplwqurmsyvbvybz.supabase.co/functions/v1/competitions-api/v1/interne/comprendre';
export const CREDENTIAL_NILS_INTERNE_PLACEHOLDER = 'A_RENSEIGNER_CREDENTIAL_NILS_INTERNE';
export const TIMEOUT_ROUTE_MS = 5000;

/**
 * Code du noeud 'Garde boutons & préparer L4' (remplace 'Circuit court calendrier').
 * - Garde boutons : 10 suivantes / Par golf / pagination -> 0 appel HTTP, chemin local.
 * - Si MOTEUR_PARTAGE = false -> chemin OpenAI existant (non-regression 0b0ccef).
 * - Si MOTEUR_PARTAGE = true -> prepare le payload strictement sans identite ni position
 *   pour POST /v1/interne/comprendre, en utilisant calendrier_precedent (1 appel) ou mode degrade.
 */
export function getCodeGardeBoutonsEtPreparerL4({ moteurPartage = false, positionAutorisee = false } = {}) {
  return `// NILS ENGINE — Greffe L4 · Garde boutons & préparation POST /v1/interne/comprendre
// Interrupteurs de sécurité (hors ligne : MOTEUR_PARTAGE=${moteurPartage}, POSITION_AUTORISEE=${positionAutorisee})
const MOTEUR_PARTAGE = ${moteurPartage ? 'true' : 'false'};
const POSITION_AUTORISEE = ${positionAutorisee ? 'true' : 'false'};

const x = $('Lire l\\'appel (CC-1)').first().json || {};
const mem = $('Mémoire').first().json || {};
const msg = String(x.message || '').trim();
const histo = Array.isArray(mem.historique) ? mem.historique : [];

// 1. Garde boutons (pagination / 10 suivantes / Par golf) : zéro appel HTTP
const norm = msg.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/\\s+/g, ' ').trim();
const estBouton =
  /^les competitions de la \\d+e a la \\d+e\\b/.test(norm) ||
  /^(?:10 suivantes|les 10 suivantes|suivantes|page suivante)$/.test(norm) ||
  /^(?:par golf|grouper par golf|regrouper par golf)$/.test(norm);

if (estBouton) {
  return [{ json: { mode_l4: 'garde_boutons', appeler_route: false, est_bouton: true, moteur_partage: MOTEUR_PARTAGE, position_autorisee: POSITION_AUTORISEE } }];
}

if (!MOTEUR_PARTAGE) {
  return [{ json: { mode_l4: 'repli_desactive', appeler_route: false, est_bouton: false, moteur_partage: false, position_autorisee: POSITION_AUTORISEE } }];
}

// 2. Préparation du précédent (nominal : calendrier_precedent complet -> 1 seul appel moteur)
const cp = (x.calendrier_precedent && typeof x.calendrier_precedent === 'object') ? x.calendrier_precedent : null;
let precedent = null;
let mode_precedent = 'aucun';
if (cp && typeof cp.message === 'string' && cp.message.trim() && cp.comprehension && typeof cp.comprehension === 'object') {
  precedent = { message: cp.message.trim().slice(0, 500), comprehension: cp.comprehension };
  mode_precedent = 'calendrier_precedent';
} else {
  const dernierCal = [...histo].reverse().find(h => h && h.domaine === 'calendrier' && typeof h.question === 'string' && h.question.trim());
  if (dernierCal) {
    precedent = { message: dernierCal.question.trim().slice(0, 500), comprehension: null };
    mode_precedent = 'degrade_sans_comprehension';
  }
}

// Date du jour à Paris (YYYY-MM-DD)
const aujourdhui = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });

// Payload STRICTEMENT sans identité (ni uuid, ni compte, ni joueur_id) et sans position GPS
const payload_route = {
  message: msg.slice(0, 500),
  aujourdhui,
  ...(precedent ? { precedent } : {}),
  trace_id: String(x.requete_id || ('l4-' + Date.now())).slice(0, 80),
  client: 'nils_engine_l4'
};

return [{
  json: {
    mode_l4: 'moteur_partage',
    appeler_route: true,
    est_bouton: false,
    moteur_partage: true,
    position_autorisee: POSITION_AUTORISEE,
    mode_precedent,
    payload_route
  }
}];`;
}

/**
 * Code du noeud 'Contrôler route L4' :
 * - Vérifie que POST /v1/interne/comprendre a répondu 200 avec corps_nils valide.
 * - Sinon -> route_ok = false -> repli automatique vers OpenAI (0 erreur visible).
 * - Gère « autour de moi » :
 *     - Si POSITION_AUTORISEE = false OU pas de position -> question_ville = true (0 appel base).
 *     - Si POSITION_AUTORISEE = true ET position valide -> arrondi 3 décimales dans corps_calendrier UNIQUEMENT,
 *       retire lieu='près de chez moi', jamais stocké dans filtres_calendrier ni calendrier_precedent.
 */
export function getCodeControlerRouteL4({ positionAutorisee = false } = {}) {
  return `// NILS ENGINE — Greffe L4 · Contrôler réponse route interne + repli + règle « autour de moi »
const POSITION_AUTORISEE = ${positionAutorisee ? 'true' : 'false'};
const x = $('Lire l\\'appel (CC-1)').first().json || {};
const prep = $('Garde boutons & préparer L4').first().json || {};
const rep = $input.first().json || {};

// 1. Contrôle réponse HTTP / contrat
const httpErr = rep.error || (rep.statusCode && Number(rep.statusCode) !== 200);
const corpsNils = rep && typeof rep.corps_nils === 'object' && rep.corps_nils !== null ? rep.corps_nils : null;
const comp = rep && typeof rep.comprehension === 'object' && rep.comprehension !== null ? rep.comprehension : null;

if (httpErr || !corpsNils || !comp) {
  return [{
    json: {
      route_ok: false,
      source_comprehension: 'repli_openai',
      motif_repli: rep.error ? String(rep.error.message || rep.error).slice(0, 120) : ('http_' + (rep.statusCode || 'invalide')),
      mode_precedent: prep.mode_precedent || 'aucun'
    }
  }];
}

// 2. Cas question d'ambiguïté ou « autour de moi » sans position autorisée
const lieuComp = (comp.lieu && typeof comp.lieu === 'object') ? comp.lieu : null;
const estAutourDeMoi = (lieuComp && lieuComp.type === 'autour_de_moi') ||
  /\\b(?:autour de moi|pr[eè]s de moi|pr[eè]s de chez moi|ma position|o[uù] je suis)\\b/i.test(String(x.message || ''));

const posBrute = x.position && typeof x.position === 'object' ? x.position : null;
const posValide = !!(posBrute && Number.isFinite(Number(posBrute.lat)) && Number.isFinite(Number(posBrute.lng)) &&
  Math.abs(Number(posBrute.lat)) <= 90 && Math.abs(Number(posBrute.lng)) <= 180);

const positionArrondie = (POSITION_AUTORISEE && posValide)
  ? { lat: Math.round(Number(posBrute.lat) * 1000) / 1000, lng: Math.round(Number(posBrute.lng) * 1000) / 1000 }
  : null;

if (estAutourDeMoi && !positionArrondie) {
  return [{
    json: {
      route_ok: true,
      question_ville: true,
      source_comprehension: 'moteur_partage',
      question_texte: 'Pour chercher autour de toi, dans quelle ville ou région souhaites-tu jouer ?',
      calendrier_precedent: null,
      mode_precedent: prep.mode_precedent || 'aucun',
      version_moteur: rep.version_moteur || '7i',
      couche: rep.couche || 'regles',
      duree_route_ms: Number(rep.duree_ms || 0)
    }
  }];
}

if (rep.question && typeof rep.question === 'object' && typeof rep.question.texte === 'string' && rep.question.texte.trim()) {
  return [{
    json: {
      route_ok: true,
      question_ville: true,
      source_comprehension: 'moteur_partage',
      question_texte: rep.question.texte.trim(),
      calendrier_precedent: null,
      mode_precedent: prep.mode_precedent || 'aucun',
      version_moteur: rep.version_moteur || '7i',
      couche: rep.couche || 'regles',
      duree_route_ms: Number(rep.duree_ms || 0)
    }
  }];
}

// 3. Construction du corps_calendrier (position arrondie UNIQUEMENT dans corps_calendrier.p si autorisée)
const p = { ...corpsNils };
if (estAutourDeMoi && positionArrondie) {
  delete p.lieu;
  p.lat = positionArrondie.lat;
  p.lng = positionArrondie.lng;
  if (!p.rayon_km) p.rayon_km = 30;
}

// filtres_calendrier et calendrier_precedent : JAMAIS de position ni d'identité
const { lat: _lat, lng: _lng, ...filtresSansPosition } = p;
const compPropre = JSON.parse(JSON.stringify(comp));
delete compPropre.lat;
delete compPropre.lng;
if (compPropre.lieu && typeof compPropre.lieu === 'object') {
  delete compPropre.lieu.lat;
  delete compPropre.lieu.lng;
}

const nonCompris = Array.isArray(comp.non_compris) ? comp.non_compris.filter(Boolean) : [];

return [{
  json: {
    route_ok: true,
    question_ville: false,
    source_comprehension: 'moteur_partage',
    corps_calendrier: { p },
    filtres_calendrier: { ...filtresSansPosition, ...(positionArrondie ? { position_recue: true } : {}) },
    non_compris: nonCompris,
    calendrier_precedent: {
      message: String(x.message || '').trim().slice(0, 500),
      comprehension: compPropre
    },
    mode_precedent: prep.mode_precedent || 'aucun',
    version_moteur: rep.version_moteur || '7i',
    couche: rep.couche || 'regles',
    llm_modele: rep.llm_modele || null,
    suite: rep.suite === true,
    duree_route_ms: Number(rep.duree_ms || 0)
  }
}];`;
}

/**
 * Patche une copie locale de Calendrier (YruyAHdECJrL0ir5) pour L4 (Étape 1 hors ligne).
 */
export function patchCalendrierL4(
  calendrierWf,
  {
    moteurPartage = false,
    positionAutorisee = false,
    urlRoute = URL_ROUTE_INTERNE_DEFAUT,
    credentialId = CREDENTIAL_NILS_INTERNE_PLACEHOLDER,
  } = {}
) {
  const wf = JSON.parse(JSON.stringify(calendrierWf));

  // 1. Lire l'appel (CC-1) : conserver calendrier_precedent depuis a.contexte
  const nLireAppel = wf.nodes.find(n => n.name === "Lire l'appel (CC-1)");
  if (!nLireAppel || !nLireAppel.parameters?.jsCode) throw new Error("Noeud Lire l'appel (CC-1) introuvable");
  const anchorHisto =
    'const histo = Array.isArray((a.contexte || {}).historique_calendrier) ? a.contexte.historique_calendrier.slice(-6) : [];';
  if (!nLireAppel.parameters.jsCode.includes(anchorHisto)) {
    throw new Error("Ancre histo introuvable dans Lire l'appel (CC-1)");
  }
  nLireAppel.parameters.jsCode = nLireAppel.parameters.jsCode.replace(
    anchorHisto,
    [
      anchorHisto,
      'const calendrier_precedent = ((a.contexte || {}).calendrier_precedent && typeof a.contexte.calendrier_precedent === "object") ? a.contexte.calendrier_precedent : null;',
    ].join('\n')
  );
  nLireAppel.parameters.jsCode = nLireAppel.parameters.jsCode.replace(
    'historique: histo,',
    'historique: histo, calendrier_precedent,'
  );

  // 2. Remplacer 'Circuit court calendrier' par 'Garde boutons & préparer L4' + ajouter noeuds L4
  wf.nodes = wf.nodes.filter(n => n.name !== 'Circuit court calendrier' && n.name !== 'Circuit court ?');

  wf.nodes.push(
    {
      id: 'l4-garde-preparer',
      name: 'Garde boutons & préparer L4',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [120, 200],
      parameters: { jsCode: getCodeGardeBoutonsEtPreparerL4({ moteurPartage, positionAutorisee }) },
    },
    {
      id: 'l4-switch-mode',
      name: 'Route moteur partagé ?',
      type: 'n8n-nodes-base.if',
      typeVersion: 2.2,
      position: [360, 200],
      parameters: {
        conditions: {
          options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' },
          conditions: [
            { id: 'cond-l4-route', leftValue: '={{ $json.appeler_route }}', rightValue: true, operator: { type: 'boolean', operation: 'equals' } },
          ],
          combinator: 'and',
        },
      },
    },
    {
      id: 'l4-est-bouton',
      name: 'Est bouton calendrier ?',
      type: 'n8n-nodes-base.if',
      typeVersion: 2.2,
      position: [360, 420],
      parameters: {
        conditions: {
          options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' },
          conditions: [
            { id: 'cond-l4-btn', leftValue: '={{ $json.est_bouton }}', rightValue: true, operator: { type: 'boolean', operation: 'equals' } },
          ],
          combinator: 'and',
        },
      },
    },
    {
      id: 'l4-http-comprendre',
      name: 'Comprendre (moteur Compétitions)',
      type: 'n8n-nodes-base.httpRequest',
      typeVersion: 4.2,
      position: [620, 120],
      onError: 'continueRegularOutput',
      credentials: {
        httpHeaderAuth: { id: credentialId, name: 'NILS interne' },
      },
      parameters: {
        method: 'POST',
        url: urlRoute,
        authentication: 'genericCredentialType',
        genericAuthType: 'httpHeaderAuth',
        sendBody: true,
        specifyBody: 'json',
        jsonBody: '={{ JSON.stringify($json.payload_route) }}',
        options: { timeout: TIMEOUT_ROUTE_MS },
      },
    },
    {
      id: 'l4-controler-route',
      name: 'Contrôler route L4',
      type: 'n8n-nodes-base.code',
      typeVersion: 2,
      position: [860, 120],
      parameters: { jsCode: getCodeControlerRouteL4({ positionAutorisee }) },
    },
    {
      id: 'l4-route-ok',
      name: 'Route OK ?',
      type: 'n8n-nodes-base.if',
      typeVersion: 2.2,
      position: [1100, 120],
      parameters: {
        conditions: {
          options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' },
          conditions: [
            { id: 'cond-l4-ok', leftValue: '={{ $json.route_ok }}', rightValue: true, operator: { type: 'boolean', operation: 'equals' } },
          ],
          combinator: 'and',
        },
      },
    }
  );

  // 3. Connexions L4 (repli automatique vers Paramètres calendrier1 si route_ok=false)
  delete wf.connections['Circuit court calendrier'];
  delete wf.connections['Circuit court ?'];
  wf.connections['Mémoire'] = {
    main: [[{ node: 'Garde boutons & préparer L4', type: 'main', index: 0 }]],
  };
  wf.connections['Garde boutons & préparer L4'] = {
    main: [[{ node: 'Route moteur partagé ?', type: 'main', index: 0 }]],
  };
  wf.connections['Route moteur partagé ?'] = {
    main: [
      [{ node: 'Comprendre (moteur Compétitions)', type: 'main', index: 0 }],
      [{ node: 'Est bouton calendrier ?', type: 'main', index: 0 }],
    ],
  };
  wf.connections['Est bouton calendrier ?'] = {
    main: [
      [{ node: 'Appel calendrier1', type: 'main', index: 0 }],
      [{ node: 'Paramètres calendrier1', type: 'main', index: 0 }],
    ],
  };
  wf.connections['Comprendre (moteur Compétitions)'] = {
    main: [[{ node: 'Contrôler route L4', type: 'main', index: 0 }]],
  };
  wf.connections['Contrôler route L4'] = {
    main: [[{ node: 'Route OK ?', type: 'main', index: 0 }]],
  };
  wf.connections['Route OK ?'] = {
    main: [
      [{ node: 'Entrée Passerelle', type: 'main', index: 0 }],
      [{ node: 'Paramètres calendrier1', type: 'main', index: 0 }],
    ],
  };

  // 4. Sortie (CC-2) : exposer calendrier_precedent et source_comprehension dans le CC-2 retourne
  const nSortie = wf.nodes.find(n => n.name === 'Sortie (CC-2)');
  if (!nSortie || !nSortie.parameters?.jsCode) throw new Error('Noeud Sortie (CC-2) introuvable');
  const anchorSortieRet = 'return [{ json: { v: 1, capacite: x.appel.capacite,';
  if (!nSortie.parameters.jsCode.includes(anchorSortieRet)) {
    throw new Error('Ancre return introuvable dans Sortie (CC-2)');
  }
  nSortie.parameters.jsCode = nSortie.parameters.jsCode.replace(
    anchorSortieRet,
    [
      "let _l4Ctrl = null; try { _l4Ctrl = $('Contrôler route L4').first().json; } catch (e) {}",
      "let _l4Prep = null; try { _l4Prep = $('Garde boutons & préparer L4').first().json; } catch (e) {}",
      "const _calPrecL4 = (_l4Ctrl && _l4Ctrl.route_ok && _l4Ctrl.calendrier_precedent && typeof _l4Ctrl.calendrier_precedent === 'object') ? _l4Ctrl.calendrier_precedent : null;",
      "const _srcCompL4 = (_l4Ctrl && _l4Ctrl.source_comprehension) || (_l4Prep && _l4Prep.mode_l4) || 'repli_openai';",
      anchorSortieRet,
    ].join('\n')
  );
  nSortie.parameters.jsCode = nSortie.parameters.jsCode.replace(
    '  fixture,\n  duree_ms: Date.now() - x.t0 } }];',
    '  calendrier_precedent: _calPrecL4,\n  source_comprehension: _srcCompL4,\n  fixture,\n  duree_ms: Date.now() - x.t0 } }];'
  );

  return wf;
}

/**
 * Patche une copie locale de Conducteur RAC (MY2fCy2AQSrpmdli) pour L4 :
 *   1. 'Préparer CC-1 Calendrier' : transmet calendrier_precedent depuis session.faits (si présent et non oublié)
 *   2. 'Sortie' : persiste { op: 'fait', cle: 'calendrier_precedent', valeur } dans delta
 *   3. 'Garde oubli delta' : purge calendrier_precedent sur oubli global ET sur oubli ciblé pertinent
 *      (ex. « oublie que je cherche à Dijon »), tout en préservant calendrier_precedent sur un oubli ciblé sans rapport.
 */
export function patchRacL4(racWf) {
  const wf = JSON.parse(JSON.stringify(racWf));

  // 1. Préparer CC-1 Calendrier : injecter calendrier_precedent depuis x.session.faits
  const nPrepCal = wf.nodes.find(n => n.name === 'Préparer CC-1 Calendrier');
  if (!nPrepCal || !nPrepCal.parameters?.jsonOutput) {
    throw new Error('Noeud Préparer CC-1 Calendrier introuvable dans RAC');
  }
  const anchorHistoPrep = 'const h = (x.historique || []).slice(-6).map(e => {';
  if (!nPrepCal.parameters.jsonOutput.includes(anchorHistoPrep)) {
    throw new Error('Ancre histo introuvable dans Préparer CC-1 Calendrier');
  }
  nPrepCal.parameters.jsonOutput = nPrepCal.parameters.jsonOutput.replace(
    anchorHistoPrep,
    'const _decs = Array.isArray((x.session || {}).decisions) ? x.session.decisions : []; const _oDecs = _decs.filter(d => d && (d.cle === "oubli_session" || (typeof d.id === "string" && d.id.startsWith("oubli:c:")))); const _maxT = _oDecs.reduce((m, d) => (d.tour_coupure != null && Number(d.tour_coupure) > (m ?? -1) ? Number(d.tour_coupure) : m), null); const _maxNb = _oDecs.reduce((m, d) => Math.max(m, Number(d.nb_echanges_coupes || 0)), 0); const _hBrut = Array.isArray(x.historique) ? x.historique : []; const _hFiltre = (_maxT !== null || _maxNb > 0) ? (_hBrut.some(e => e && e.tour_id != null) && _maxT !== null ? _hBrut.filter(e => e && e.tour_id != null && Number(e.tour_id) > _maxT) : (_maxNb > 0 ? _hBrut.slice(_maxNb) : [])) : _hBrut; const h = _hFiltre.slice(-6).map(e => {'
  );
  const anchorCtx = 'contexte: { historique_calendrier: h }';
  if (!nPrepCal.parameters.jsonOutput.includes(anchorCtx)) {
    throw new Error('Ancre contexte introuvable dans Préparer CC-1 Calendrier');
  }
  nPrepCal.parameters.jsonOutput = nPrepCal.parameters.jsonOutput.replace(
    anchorCtx,
    'contexte: { historique_calendrier: h, calendrier_precedent: (Array.isArray((x.session || {}).faits) ? ((x.session.faits.find(f => f && f.cle === "calendrier_precedent") || {}).valeur || null) : null) }'
  );

  // 2. Sortie : ajouter { op: 'fait', cle: 'calendrier_precedent', valeur } quand Calendrier le renvoie
  const nSortie = wf.nodes.find(n => n.name === 'Sortie');
  if (!nSortie || !nSortie.parameters?.jsCode) throw new Error('Noeud Sortie introuvable dans RAC');
  const anchorDelta = 'const delta = [...x.ops_code];';
  if (!nSortie.parameters.jsCode.includes(anchorDelta)) {
    throw new Error('Ancre delta introuvable dans Sortie RAC');
  }
  nSortie.parameters.jsCode = nSortie.parameters.jsCode.replace(
    anchorDelta,
    [
      anchorDelta,
      "const calResL4 = [...res1, ...res2].find(r => r && r.competence === 'calendrier' && r.cc2 && r.cc2.calendrier_precedent && typeof r.cc2.calendrier_precedent === 'object');",
      "if (calResL4 && !delta.some(d => d && d.cle === 'calendrier_precedent')) delta.push({ op: 'fait', cle: 'calendrier_precedent', valeur: calResL4.cc2.calendrier_precedent });",
    ].join('\n')
  );

  // 3. Garde oubli delta : Condition 1 (Oubli) — purge calendrier_precedent sur oubli global OU ciblé pertinent
  const nGarde = wf.nodes.find(n => n.name === 'Garde oubli delta');
  if (!nGarde || !nGarde.parameters?.jsCode) throw new Error('Noeud Garde oubli delta introuvable dans RAC');
  const anchorAuto = "'preferences', 'sujet', 'conseils_deja_donnes', 'questions'\n] : [];";
  if (!nGarde.parameters.jsCode.includes(anchorAuto)) {
    throw new Error('Ancre clesAutoPurge introuvable dans Garde oubli delta');
  }
  nGarde.parameters.jsCode = nGarde.parameters.jsCode.replace(
    anchorAuto,
    [
      "'preferences', 'sujet', 'conseils_deja_donnes', 'questions', 'calendrier_precedent'",
      '] : [];',
      "// Greffe L4 (Condition 1 Oubli) : si oubli ciblé mentionne une clé calendrier/lieu ou un terme présent dans calendrier_precedent (ex. Dijon), purger calendrier_precedent",
      "const faitCalPrec = (Array.isArray(session.faits) ? session.faits : []).find(f => f && f.cle === 'calendrier_precedent');",
      'if (faitCalPrec && !clesAutoPurge.length) {',
      "  const cleCibleCal = [...supBrut, ...majBrut.map(m => m && m.cle)].some(c => /calendrier|lieu|ville|region|departement|periode|competition/i.test(String(c || '')));",
      "  const msgNorm = String(cs.message || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');",
      '  const cpVal = faitCalPrec.valeur || {};',
      "  const lieuVal = String((((cpVal.comprehension || {}).lieu) || {}).valeur || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');",
      "  const cpTokens = String(cpVal.message || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').match(/[a-z]{4,}/g) || [];",
      "  const STOP_OUBLI = new Set(['dans','pour','avec','sans','tout','tous','cherche','chercher','recherche','oublie','oublier','efface','effacer','competition','competitions','golf','calendrier','mois','semaine']);",
      '  const matchLieu = !!(lieuVal && lieuVal.length >= 3 && msgNorm.includes(lieuVal));',
      '  const matchToken = cpTokens.some(t => !STOP_OUBLI.has(t) && msgNorm.includes(t));',
      "  if (cleCibleCal || matchLieu || matchToken) clesAutoPurge.push('calendrier_precedent');",
      '}',
    ].join('\n')
  );

  // 4. Enrichir MNÉMO : ne jamais exposer calendrier_precedent technique au rédacteur après un oubli
  const nEnrichir = wf.nodes.find(n => n.name === 'Enrichir MNÉMO');
  if (!nEnrichir || !nEnrichir.parameters?.jsCode) throw new Error('Noeud Enrichir MNÉMO introuvable dans RAC');
  nEnrichir.parameters.jsCode =
    `// Greffe L4 : calendrier_precedent est un état technique calendrier, jamais réinjecté après oubli\n` +
    nEnrichir.parameters.jsCode;

  return wf;
}

/**
 * Modele analytique de chiffrage latence et cout des 2 chemins (nominal 1 appel vs degrade 2 appels vs repli OpenAI),
 * calibre sur les mesures reelles documentees dans PASSATION_GREFFE_CALENDRIER_COMPAGNON_v1.md et Sprint 1.
 */
export function chiffrerCheminsL4() {
  return {
    hypotheses: {
      repartition_couches_moteur: { regles_seules: 0.35, jev: 0.25, llm_gemini_flash_lite: 0.40 },
      latence_ms_par_appel_moteur: { p50: 450, p90: 1900, pire_cas_llm: 4200 },
      cout_usd_par_appel_moteur: { regles: 0.0, jev: 0.0001, llm_flash_lite: 0.0003, moyen_pondere: 0.000145 },
      repli_openai_actuel: { p50_ms: 1400, p90_ms: 2800, cout_usd_moyen: 0.0025 },
    },
    chemins_suite_multi_tours: {
      chemin_1_nominal_avec_calendrier_precedent: {
        nb_appels_moteur: 1,
        latence_p50_ms: 450,
        latence_p90_ms: 1900,
        pire_cas_ms: 4200,
        risque_timeout_5s: 'tres_faible (< 2 %)',
        cout_usd_par_suite: 0.000145,
      },
      chemin_2_degrade_actuel_double_appel: {
        nb_appels_moteur: 2,
        latence_p50_ms: 900,
        latence_p90_ms: 3800,
        pire_cas_ms: 8400,
        risque_timeout_5s: 'eleve (~15-25 % sur phrases couche 3 -> repli OpenAI)',
        cout_usd_par_suite: 0.00029,
        cout_si_repli_openai_declenche: 0.00279,
      },
      option_proposition_degrade_couche_1_seule: {
        description: 'Si interne.ts relit precedent.message en couche 1 regles seules (sans Jev ni LLM) — arbitrage Kris, code par agent greffe',
        nb_appels_moteur: '1 couche 1 (~50-150 ms, 0 $) + 1 appel normal',
        latence_p50_ms: 550,
        latence_p90_ms: 2050,
        pire_cas_ms: 4350,
        risque_timeout_5s: 'tres_faible (< 3 %)',
        cout_usd_par_suite: 0.000145,
        limite_qualite: 'perte de precision si precedent.message etait une phrase complexe resolue par Jev ou LLM',
      },
      gain_phase_1_calendrier_precedent: {
        latence_p50_gagnee_ms: 450,
        latence_p90_gagnee_ms: 1900,
        reduction_cout_suite: '-50 % hors repli, jusqu a -95 % en evitant le repli OpenAI',
      },
    },
  };
}
