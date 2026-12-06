// NILS ENGINE — Post-RUN_003 Lot 1 (Axe 3 : Sollicitation des compétences pilotée par JEV)
// Préparation hors ligne uniquement — aucune publication, aucun appel payant.
// Règles MOA :
// - UNE SEULE fonction de décision (evaluerPolitiqueCompetencesJev), appelée après raccord_v04.selectionner
//   et consommée (sans duplication) par « Complément ? » via x.jev_politique_competences.
// - S'appuie UNIQUEMENT sur les réponses JEV existantes et les seuils déjà présents dans RAC (0.75 et 0.30),
//   sans aucun nouveau seuil.
// - JEV gelé (d0b8f2ae), parachute lexical conservé quand JEV est absent/inactif.
// - Complément refusé : jamais de promesse de recherche livrée (garanti avec Garde oubli delta Lot A).

export function buildPolitiqueJevSnippet() {
  return [
    '// Post-RUN_003 Lot 1 (Axe 3) : fonction unique de décision compétences JEV (sans nouveau seuil : 0.75 et 0.30 existants)',
    'function evaluerPolitiqueCompetencesJev(qualification) {',
    '  const inactif = { actif: false, toutes_interdites: false, competences_interdites: [], seule_autorisee: null, motif: null };',
    '  if (!qualification || typeof qualification !== "object") return inactif;',
    '  if (qualification.qualifie !== true && qualification.ok !== true) return inactif;',
    '  const ans = qualification.answers && typeof qualification.answers === "object" ? qualification.answers : null;',
    '  if (!ans) return inactif;',
    '  const themeObj = ans.theme && typeof ans.theme === "object" ? ans.theme : null;',
    '  const theme = themeObj ? themeObj.choice : null;',
    '  const themeConf = Number((themeObj && themeObj.confidence) ?? 0);',
    '  const demObj = ans.demande && typeof ans.demande === "object" ? ans.demande : null;',
    '  const dem = demObj ? demObj.choice : null;',
    '  const demConf = Number((demObj && demObj.confidence) ?? 0);',
    '  const besCal = Number((ans.besoin_calendrier && ans.besoin_calendrier.noul) ?? 0);',
    '  const interdites = [];',
    '  let toutesInterdites = false;',
    '  let seuleAutorisee = null;',
    '  let motif = null;',
    '  // 1. Aucune demande actionnable (ex. hors_golf, humeur, remarque sans question) avec confiance existante >= 0.75',
    '  if (dem === "aucune" && demConf >= 0.75) {',
    '    toutesInterdites = true;',
    '    motif = "jev:demande_aucune";',
    '  } else if (themeConf >= 0.75) {',
    '    if (theme === "hors_golf" || theme === "humeur") {',
    '      toutesInterdites = true;',
    '      motif = "jev:theme_" + theme;',
    '    } else if (theme !== "competitions" && besCal < 0.30) {',
    '      interdites.push("calendrier");',
    '      motif = "jev:calendrier_hors_theme";',
    '    } else if (theme === "competitions" && dem === "factuelle_unique" && demConf >= 0.75) {',
    '      seuleAutorisee = "calendrier";',
    '      motif = "jev:calendrier_factuelle_unique";',
    '    }',
    '  }',
    '  return { actif: true, toutes_interdites: toutesInterdites, competences_interdites: interdites, seule_autorisee: seuleAutorisee, motif };',
    '}',
    'function appliquerPolitiqueCompetencesJev(jsonObj, pol) {',
    '  if (!jsonObj || !pol || !pol.actif) return { ...jsonObj, jev_politique_competences: pol || null };',
    '  const appelsInit = Array.isArray(jsonObj.appels) ? jsonObj.appels : [];',
    '  let appels = appelsInit;',
    '  if (pol.toutes_interdites) {',
    '    appels = [];',
    '  } else {',
    '    if (pol.competences_interdites.length) {',
    '      appels = appels.filter(ap => !(ap && pol.competences_interdites.includes(ap.competence)));',
    '    }',
    '    if (pol.seule_autorisee && appels.some(ap => ap && ap.competence === pol.seule_autorisee) && appels.length > 1) {',
    '      appels = appels.filter(ap => ap && ap.competence === pol.seule_autorisee);',
    '    }',
    '  }',
    '  const mod = appels.length !== appelsInit.length;',
    '  const lc = (mod && jsonObj.lecture_code) ? {',
    '    ...jsonObj.lecture_code,',
    '    demande_simple: (appels.length === 1 && appels[0].competence === "calendrier"),',
    '    registre: appels.length ? jsonObj.lecture_code.registre : "conseil"',
    '  } : jsonObj.lecture_code;',
    '  return { ...jsonObj, appels, lecture_code: lc, jev_politique_competences: pol };',
    '}'
  ].join('\n');
}

export function patchComprendreEtSelectionnerAxe3(jsCode) {
  const anchor = 'return sortie;';
  const idx = jsCode.lastIndexOf(anchor);
  if (idx === -1) throw new Error('Anchor "return sortie;" introuvable dans Comprendre et sélectionner');
  const snippet = [
    buildPolitiqueJevSnippet(),
    'if (D.d.qualification === true && a.v04 && a.v04.qualification) {',
    '  try {',
    '    const polJev = evaluerPolitiqueCompetencesJev(a.v04.qualification);',
    '    sortie = [{ json: appliquerPolitiqueCompetencesJev(sortie[0].json, polJev) }];',
    '  } catch (e) { /* politique JEV indisponible : parachute conservé */ }',
    '}',
    'return sortie;'
  ].join('\n');
  return jsCode.slice(0, idx) + snippet + jsCode.slice(idx + anchor.length);
}

export function patchComplementAxe3(jsCode) {
  const anchor = "decision.motif = deja.includes(cap) ? 'deja_appelee'";
  if (!jsCode.includes(anchor)) throw new Error('Anchor decision.motif introuvable dans Complément ?');
  const replacement = [
    "const polJev = x && x.jev_politique_competences && x.jev_politique_competences.actif ? x.jev_politique_competences : null;",
    "  const refuseParJev = !!(polJev && (polJev.toutes_interdites || (Array.isArray(polJev.competences_interdites) && polJev.competences_interdites.includes(comp)) || (polJev.seule_autorisee && polJev.seule_autorisee !== comp)));",
    "  decision.motif = deja.includes(cap) ? 'deja_appelee'",
    "    : refuseParJev ? 'refuse_par_jev'"
  ].join('\n');
  return jsCode.replace(anchor, replacement);
}
