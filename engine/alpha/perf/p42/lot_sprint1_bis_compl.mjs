// Lot Sprint 1 bis — Complément Calendrier & Trace (P4.3)
// 1. Calendrier — Circuit court calendrier : lit l'historique sur $('Mémoire') (au lieu de req.historique absent de Lire la requête).
// 2. RAC — Préparer CC-1 Calendrier : marque domaine='calendrier' sur les entrées calendrier (INT-D5 préservé : hors-calendrier reste null).
// 3. Calendrier — Sortie (CC-2) : sort [Filtres exécutés / transmis / Non filtré] du texte joueur vers trace.filtres (+ trace.corps_calendrier),
//    et ne garde qu'une seule [Note NILS : ...] lisible si contrainte non filtrable ou valeur par défaut changeant le résultat (club par défaut, fenêtre 30 jours).
// 4. RAC — Sortie : propage filtres et corps_calendrier dans tiers (journal.appels & traces.appels) pour QUALYS et NIC.

function replaceExact(src, target, repl, label) {
  if (!src.includes(target)) {
    throw new Error(`[lot_sprint1_bis_compl] Cible introuvable dans ${label}: ${target.slice(0, 120)}`);
  }
  return src.replace(target, () => repl);
}

export function patchCalendrierComplement(wf) {
  const out = structuredClone(wf);

  // 1. Circuit court calendrier : lire l'historique calendrier depuis $('Mémoire')
  const ccNode = out.nodes.find(n => n.name === 'Circuit court calendrier');
  if (!ccNode) throw new Error('Nœud "Circuit court calendrier" introuvable');
  const ccTarget = `const histo = Array.isArray(req.historique) ? req.historique : []; if (!n || histo.length > 0) return { _court_circuit: false };`;
  const ccRepl = `const histo = (() => { try { const h = $('Mémoire').first().json.historique; return Array.isArray(h) ? h : (typeof h === 'string' ? JSON.parse(h) : []); } catch (e) { return []; } })(); const aHistoCal = histo.some(h => h && h.quand === 'session' && h.domaine === 'calendrier'); if (!n || aHistoCal) return { _court_circuit: false };`;
  ccNode.parameters.jsonOutput = replaceExact(ccNode.parameters.jsonOutput, ccTarget, ccRepl, 'Circuit court calendrier');

  // 2. Sortie (CC-2) : sortir [Filtres ...] du texte joueur, une seule [Note NILS : ...] lisible, exposer trace.filtres & trace.corps_calendrier
  const cc2Node = out.nodes.find(n => n.name === 'Sortie (CC-2)');
  if (!cc2Node) throw new Error('Nœud "Sortie (CC-2)" introuvable');

  const transpTarget = `if (texteGabaritEff && criteresAppliques) {
  const porteeTxt = criteresAppliques.portee === 'club_par_defaut' ? 'club par défaut' : (criteresAppliques.portee === 'zone_geographique' ? 'zone géographique' : criteresAppliques.portee);
  const partsExec = [];
  if (executes.perimetre) partsExec.push('périmètre ' + executes.perimetre);
  if (executes.lieu) partsExec.push('lieu : ' + executes.lieu);
  if (executes.fenetre) partsExec.push('période ' + executes.fenetre.du + ' au ' + executes.fenetre.au);
  partsExec.push('portée : ' + porteeTxt);
  const partsTrans = [];
  if (!executes.fenetre && transmis.periode) partsTrans.push('période ' + transmis.periode);
  if (transmis.familles) partsTrans.push('type : ' + transmis.familles.join(', '));
  if (transmis.formes) partsTrans.push('forme : ' + transmis.formes.join(', '));
  if (transmis.formules) partsTrans.push('formule : ' + transmis.formules.join(', '));
  if (transmis.nb_trous) partsTrans.push(transmis.nb_trous + ' trous');
  if (transmis.mots) partsTrans.push('catégorie : ' + transmis.mots.join(', '));
  if (transmis.reservees) partsTrans.push('réservé : ' + (transmis.reservees === 'F' ? 'dames' : 'messieurs'));
  if (transmis.categorie_max != null) partsTrans.push('catégorie max : ' + transmis.categorie_max);
  let ligneTransp = '\\n\\n[Filtres exécutés : ' + partsExec.join(' · ') + ']';
  if (partsTrans.length) ligneTransp += '\\n[Filtres transmis : ' + partsTrans.join(' · ') + ']';
  if (filtresNonAppliques.length) ligneTransp += '\\n[Non filtré par le calendrier : ' + filtresNonAppliques.map(f => LIBELLES_NON_SUP[f] || f).join(', ') + ']';
  texteGabaritEff = texteGabaritEff.trimEnd() + ligneTransp;
}`;

  const transpRepl = `// P4.3 Sprint 1 bis (complément) : [Filtres ...] sortent du texte joueur vers la trace ;
// reste une seule note lisible [Note NILS : ...] quand une contrainte n'est pas filtrable ou qu'une valeur par défaut change le résultat.
if (texteGabaritEff && criteresAppliques) {
  const noteParts = [];
  const clubExplicite = /\\b(?:mon|au|du|le|notre)\\s+club\\b/.test(msgNormCal);
  if (criteresAppliques.portee === 'club_par_defaut' && !clubExplicite) {
    noteParts.push('recherche limitée à ton club par défaut');
  }
  const periodeDefaut30j = transmis && (transmis.periode === '30_jours' || (!transmis.periode && !(filtresEff.du && filtresEff.au)));
  if (periodeDefaut30j) {
    if (executes && executes.fenetre && executes.fenetre.du && executes.fenetre.au) {
      noteParts.push('période appliquée par défaut : du ' + executes.fenetre.du + ' au ' + executes.fenetre.au + ' (fenêtre de 30 jours)');
    } else {
      noteParts.push('fenêtre de 30 jours appliquée par défaut');
    }
  }
  if (filtresNonAppliques.length) {
    noteParts.push('non filtré par le calendrier : ' + filtresNonAppliques.map(f => LIBELLES_NON_SUP[f] || f).join(', '));
  }
  if (noteParts.length) {
    texteGabaritEff = texteGabaritEff.trimEnd() + '\\n\\n[Note NILS : ' + noteParts.join(' ; ') + '.]';
  }
}`;

  cc2Node.parameters.jsCode = replaceExact(cc2Node.parameters.jsCode, transpTarget, transpRepl, 'Sortie (CC-2) transparence');

  const traceTarget = `trace: { chaine: [...x.appel.chaine, 'competence.calendrier'], flags: issu.flags, statuts_source: issu.statuts, erreur: motif,`;
  const traceRepl = `trace: { chaine: [...x.appel.chaine, 'competence.calendrier'], flags: issu.flags, statuts_source: issu.statuts, erreur: motif,
    filtres: criteresAppliques,
    corps_calendrier: (appel && appel.corps_calendrier) ? appel.corps_calendrier : null,`;
  cc2Node.parameters.jsCode = replaceExact(cc2Node.parameters.jsCode, traceTarget, traceRepl, 'Sortie (CC-2) trace');

  return out;
}

export function patchRacComplement(wf) {
  const out = structuredClone(wf);

  // 1. Préparer CC-1 Calendrier : tagger domaine='calendrier' uniquement sur les tours calendrier (INT-D5)
  const prepNode = out.nodes.find(n => n.name === 'Préparer CC-1 Calendrier');
  if (!prepNode) throw new Error('Nœud "Préparer CC-1 Calendrier" introuvable');

  const prepTarget = `const h = (x.historique || []).slice(-6).map(e => ({ quand: 'session', question: e.message, reponse: e.reponse }));`;
  const prepRepl = `const RE_HISTO_CAL = /\\b(?:comp[eé]tition|comp[eé]titions|[eé]preuve|[eé]preuves|grand\\s+prix|grands\\s+prix|gp|troph[eé]e|scramble|scrambles|stableford|stablefords|greensome|foursome|chapman|pro[- ]?am|calendrier|coupe|tournoi|f[eé]d[eé]ral|f[eé]d[eé]rale|f[eé]d[eé]raux|classement|9\\s*trous|18\\s*trous)\\b|📅|Rien de publi[eé]|Filtres ex[eé]cut[eé]s|Golf\\s+[A-Z]/i; const h = (x.historique || []).slice(-6).map(e => { const estCal = e && (e.domaine === 'calendrier' || RE_HISTO_CAL.test(String(e.message || '') + ' ' + String(e.reponse || ''))); return { quand: 'session', domaine: estCal ? 'calendrier' : (e && e.domaine ? e.domaine : null), question: e.message, reponse: e.reponse }; });`;
  prepNode.parameters.jsonOutput = replaceExact(prepNode.parameters.jsonOutput, prepTarget, prepRepl, 'Préparer CC-1 Calendrier');

  // 2. Sortie : propager filtres et corps_calendrier dans tiers (journal.appels & traces.appels)
  const sortieNode = out.nodes.find(n => n.name === 'Sortie');
  if (!sortieNode) throw new Error('Nœud "Sortie" introuvable');

  const tiersTarget = `haiku_in: (((r.cc2 || {}).trace) || {}).tokens_in || 0, haiku_out: (((r.cc2 || {}).trace) || {}).tokens_out || 0 }));`;
  const tiersRepl = `haiku_in: (((r.cc2 || {}).trace) || {}).tokens_in || 0, haiku_out: (((r.cc2 || {}).trace) || {}).tokens_out || 0,
  ...(r.competence === 'calendrier' ? { filtres: (((r.cc2 || {}).trace) || {}).filtres || (((r.cc2 || {}).resultat) || {}).criteres_appliques || null, corps_calendrier: (((r.cc2 || {}).trace) || {}).corps_calendrier || null } : {}) }));`;
  sortieNode.parameters.jsCode = replaceExact(sortieNode.parameters.jsCode, tiersTarget, tiersRepl, 'Sortie tiers');

  return out;
}
