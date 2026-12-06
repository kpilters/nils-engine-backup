// Lot P4.3 Sprint 1 ter (minimal & générique, RAC uniquement — 2 petits nœuds)
// 1. S1B-054 (Garde calendrier parasite) : hors_golf à confiance élevée (seuil >= 0.75 existant, aucun nouveau seuil)
//    et aucun signal golf dans la demande -> retrait de l'appel calendrier.
// 2. CAL-10 (Préparer CC-1 Calendrier) :
//    - propage domaine='calendrier' aux suites elliptiques suivant immédiatement un tour calendrier (INT-D5 préservé) ;
//    - quand parametres.message porte "(Contexte précédent du joueur : ...)" sur un tour plus ancien que le dernier
//      tour calendrier de l'historique (ex. Dijon en juin -> En Bretagne plutôt -> Par golf), ajoute la précision
//      la plus récente pour que le dernier lieu/période prime toujours.
// Note CAL-07 : le bouton réel FanZone transmet déjà "Les compétitions de la 11e à la 20e ..." (decalage=10 vérifié),
// aucune modification de Calendrier nécessaire.

function replaceExact(src, target, repl, label) {
  if (!src.includes(target)) {
    throw new Error(`[lot_sprint1_ter_p43] Cible introuvable dans ${label}: ${target.slice(0, 120)}`);
  }
  return src.replace(target, () => repl);
}

export function patchRacSprint1Ter(wf) {
  const out = structuredClone(wf);

  // 1. Garde calendrier parasite : règle S1B-054 sans nouveau seuil
  const gcp = out.nodes.find(n => n.name === 'Garde calendrier parasite');
  if (!gcp) throw new Error('Nœud "Garde calendrier parasite" introuvable');
  const gcpTarget = `  if (theme !== 'competitions' && besCal < 0.30 && appels.some(ap => ap && ap.competence === 'calendrier')) {
    appels = appels.filter(ap => !(ap && ap.competence === 'calendrier'));
    mod = true;
  }`;
  const gcpRepl = `  const SIGNAL_GOLF = / (golf\\w*|ffgolf|club|parcours|green|putting|putt\\w*|swing|drive\\w*|wedge|fer|index|handicap|stableford|scramble|greensome|foursome|stroke ?play|match ?play|pro ?am|interclubs?|trous?|18t|9t|practice|birdie|par|bogey|bunker|fairway) /;
  const horsGolfPur = theme === 'hors_golf' && !SIGNAL_GOLF.test(norm);
  if (((theme !== 'competitions' && besCal < 0.30) || horsGolfPur) && appels.some(ap => ap && ap.competence === 'calendrier')) {
    appels = appels.filter(ap => !(ap && ap.competence === 'calendrier'));
    mod = true;
  }`;
  gcp.parameters.jsCode = replaceExact(gcp.parameters.jsCode, gcpTarget, gcpRepl, 'Garde calendrier parasite');

  // 2. Préparer CC-1 Calendrier : conserver le dernier tour calendrier (CAL-10)
  const prep = out.nodes.find(n => n.name === 'Préparer CC-1 Calendrier');
  if (!prep) throw new Error('Nœud "Préparer CC-1 Calendrier" introuvable');
  const prepTarget = `const h = (x.historique || []).slice(-6).map(e => { const estCal = e && (e.domaine === 'calendrier' || RE_HISTO_CAL.test(String(e.message || '') + ' ' + String(e.reponse || ''))); return { quand: 'session', domaine: estCal ? 'calendrier' : (e && e.domaine ? e.domaine : null), question: e.message, reponse: e.reponse }; }); return { v: 1, requete_id: 'cal-' + (x.t0 || Date.now()), session_id: id.session_fanzone, capacite: ap.capacite, but: ap.justification || null, chaine: [...(Array.isArray(x.chaine) ? x.chaine : []), 'conducteur'], profondeur: 1, profondeur_indicative: (x.lecture_code && x.lecture_code.registre) || 'bref', joueur: { fanzone_uuid: id.compte || null, joueur_id: id.joueur_id ?? null }, parametres: { message: (ap.parametres && ap.parametres.message) || x.message }, contexte: { historique_calendrier: h }, budget: { ms: 6000, appels_llm_max: 1 }, garde_budget: gb };`;

  const prepRepl = `let prevCal = false; const h = (x.historique || []).slice(-6).map(e => { const txt = String((e && e.message) || '') + ' ' + String((e && e.reponse) || ''); const estEllipse = prevCal && String((e && e.message) || '').trim().split(/\\s+/).length <= 8 && /\\b(?:en|dans|au|aux|sur|vers|pres|autour|plutot|et|seulement|uniquement|par)\\b/i.test(String((e && e.message) || '')); const estCal = !!(e && (e.domaine === 'calendrier' || RE_HISTO_CAL.test(txt) || estEllipse)); prevCal = estCal; return { quand: 'session', domaine: estCal ? 'calendrier' : (e && e.domaine ? e.domaine : null), question: e.message, reponse: e.reponse }; }); let msgCal = (ap.parametres && ap.parametres.message) || x.message; const dernierCal = [...h].reverse().find(e => e && e.domaine === 'calendrier' && String(e.question || '').trim()); if (dernierCal && /\\(Contexte pr[eé]c[eé]dent du joueur : [^)]+\\)$/.test(msgCal)) { const dq = String(dernierCal.question).trim(); if (dq && !msgCal.toLowerCase().includes(dq.toLowerCase())) { msgCal = msgCal.replace(/\\)$/, ' → précision la plus récente : ' + dq + ')'); } } return { v: 1, requete_id: 'cal-' + (x.t0 || Date.now()), session_id: id.session_fanzone, capacite: ap.capacite, but: ap.justification || null, chaine: [...(Array.isArray(x.chaine) ? x.chaine : []), 'conducteur'], profondeur: 1, profondeur_indicative: (x.lecture_code && x.lecture_code.registre) || 'bref', joueur: { fanzone_uuid: id.compte || null, joueur_id: id.joueur_id ?? null }, parametres: { message: msgCal }, contexte: { historique_calendrier: h }, budget: { ms: 6000, appels_llm_max: 1 }, garde_budget: gb };`;

  prep.parameters.jsonOutput = replaceExact(prep.parameters.jsonOutput, prepTarget, prepRepl, 'Préparer CC-1 Calendrier');

  return out;
}
