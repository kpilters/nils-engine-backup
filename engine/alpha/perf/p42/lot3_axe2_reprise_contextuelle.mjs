// NILS ENGINE — Post-RUN_003 Lot 3 (Axe 2 : Reprise contextuelle générique, bornée et respectueuse de l'oubli)
// Préparation hors ligne uniquement — aucune publication, aucun appel payant.
// Règles MOA :
// - Générique : retrouver le dernier message du joueur sur le même thème dans l'historique autorisé
//   après la coupure d'oubli ; le Calendrier en est le premier usage.
// - Pas de nouvel état en session.
// - Corrige aussi messagePrecedentCal (qui renvoyait l'aparté).
// - Déclenche sur le thème et l'incomplétude du message (pas sur un seuil fil < 0.60).
// - Remontée bornée (MAX_TOURS_REMONTEE = 6) ; si >= 2 référents distincts possibles après aparté -> clarification.
// - Aucun appel LLM supplémentaire par tour. JEV strictement gelé.

export function patchComprendreEtSelectionnerAxe2(jsCode) {
  // 1. Remplacer messagePrecedentCal(x) par la fonction générique retrouverReferentThematique(x, theme, opts)
  const mpStart = 'function messagePrecedentCal(x) {';
  const mpEnd = 'function relance(x) {';
  const iStart = jsCode.indexOf(mpStart);
  const iEnd = jsCode.indexOf(mpEnd);
  if (iStart === -1 || iEnd === -1 || iEnd <= iStart) {
    throw new Error('Bloc messagePrecedentCal introuvable dans Comprendre et sélectionner');
  }

  const genericRefBlock = [
    'const MAX_TOURS_REMONTEE = 6;',
    'const RE_THEMES_HISTORIQUE = {',
    '  calendrier: / (?:compet\\w*|tournois?|grands? prix|gp|epreuves?|calendriers?|coupes?|trophees?|scramble|stableford|match play|pro am|interclubs?) /,',
    '  merite: / (?:merite|classement national|mid amateur) /,',
    '  regles: / (?:regles?|penalite|balle perdue|hors limites|drop\\w*|obstacle) /,',
    '  data: / (?:cartes?|statistiques?|index|handicap|fairways?|gir|putts?) /',
    '};',
    'const RE_NON_LIEU = "(?:compet\\\\w*|tournois?|epreuves?|scramble|stableford|stroke|match|greensome|foursome|chapman|simple|equipes?|semaine|week|tout|tous|toutes|deux|trois|quatre|cinq|duo|solo|heure|heures|golf|practice|club house|general|particulier|priorite|detail|resume|bref)";',
    'const RE_LIEU_EXPLICITE = new RegExp(" (?:dans (?:le|la|les|l) |en |pres de |autour de |region |departement )(?!" + RE_NON_LIEU + "\\\\b)[a-z0-9]{2,}| (?:mon club|mon departement|toute la france) ");',
    'const RE_PERIODE_EXPLICITE = / (?:janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre|ce week end|week end prochain|semaine prochaine|cette semaine|ce mois|mois prochain|aujourd hui|demain|du \\d|202\\d) /;',
    'const RE_MARQUEUR_REPRISE = / (?:revenons|revenir|tout a l heure|dont on parlait|precedent|precedente|precedentes|uniquement|seulement|plutot|juste|aussi|sinon|finalement|meme mois|meme periode|meme lieu|pareil) |^(?:et |en |les |pour revenir )/;',
    'function _lireCoupureOubliLocal(session) {',
    '  const decs = Array.isArray(session && session.decisions) ? session.decisions : [];',
    '  let maxTour = null, maxNb = 0;',
    '  for (const d of decs) {',
    '    if (!d || typeof d !== "object") continue;',
    '    if (d.cle === "oubli_session" || (typeof d.id === "string" && d.id.startsWith("oubli:c:"))) {',
    '      if (d.tour_coupure != null && Number.isFinite(Number(d.tour_coupure))) { const t = Number(d.tour_coupure); if (maxTour === null || t > maxTour) maxTour = t; }',
    '      if (d.nb_echanges_coupes != null && Number.isFinite(Number(d.nb_echanges_coupes))) { const nb = Number(d.nb_echanges_coupes); if (nb > maxNb) maxNb = nb; }',
    '    }',
    '  }',
    '  return (maxTour !== null || maxNb > 0) ? { tour_coupure: maxTour, nb_echanges_coupes: maxNb } : null;',
    '}',
    'function _historiqueAutorise(x) {',
    '  const hist = liste(x && x.historique);',
    '  if (!hist.length) return [];',
    '  const c = _lireCoupureOubliLocal(x && x.session);',
    '  if (!c) return hist;',
    '  if (hist.some(h => h && h.tour_id != null) && c.tour_coupure !== null) {',
    '    return hist.filter(h => h && h.tour_id != null && Number(h.tour_id) > c.tour_coupure);',
    '  }',
    '  return c.nb_echanges_coupes > 0 ? hist.slice(c.nb_echanges_coupes) : [];',
    '}',
    'function estMessageIncompletPourTheme(theme, msg) {',
    '  const n = " " + normaliser(msg).trim() + " ";',
    '  if (theme === "calendrier") {',
    '    return !RE_LIEU_EXPLICITE.test(n) && !RE_PERIODE_EXPLICITE.test(n);',
    '  }',
    '  return false;',
    '}',
    '// Post-RUN_003 Lot 3 (Axe 2) : recherche générique du référent joueur sur le même thème dans l\'historique autorisé (post-oubli, borné, K3-safe).',
    'function retrouverReferentThematique(x, theme, opts) {',
    '  const o = opts || {};',
    '  const maxTours = Number.isFinite(o.maxTours) ? o.maxTours : MAX_TOURS_REMONTEE;',
    '  const reTheme = RE_THEMES_HISTORIQUE[theme];',
    '  if (!reTheme) return { statut: "aucun", message: null, candidats: [] };',
    '  const hAll = _historiqueAutorise(x);',
    '  const h = hAll.slice(-maxTours);',
    '  if (!h.length) return { statut: "aucun", message: null, candidats: [] };',
    '  const candidats = [];',
    '  const vus = new Set();',
    '  for (let i = 0; i < h.length; i++) {',
    '    const m = h[i] && typeof h[i].message === "string" ? h[i].message.trim() : "";',
    '    if (!m) continue;',
    '    const nm = normaliser(m).trim();',
    '    if (RE_ELLIPSE.test(nm) || RE_BOUTON.test(nm)) continue;',
    '    if (!reTheme.test(" " + nm + " ")) continue;',
    '    if (estMessageIncompletPourTheme(theme, m)) continue;',
    '    const key = nm.slice(0, 120);',
    '    if (!vus.has(key)) { vus.add(key); candidats.push(m.slice(0, 300)); }',
    '  }',
    '  if (candidats.length === 0) return { statut: "aucun", message: null, candidats: [] };',
    '  if (candidats.length === 1) return { statut: "unique", message: candidats[0], candidats };',
    '  // >= 2 référents distincts dans la fenêtre bornée :',
    '  // si suite immédiate sur le tout dernier échange du même thème, prendre le dernier ; sinon ambigu -> poser une question.',
    '  const dernier = h[h.length - 1];',
    '  const dernierMsg = dernier && typeof dernier.message === "string" ? dernier.message.trim() : "";',
    '  const dernierMemeTheme = !!(dernierMsg && reTheme.test(" " + normaliser(dernierMsg).trim() + " "));',
    '  if (o.estSuite === true && dernierMemeTheme) {',
    '    return { statut: "unique", message: candidats[candidats.length - 1], candidats };',
    '  }',
    '  return { statut: "ambigu", message: null, candidats };',
    '}',
    'function messagePrecedentCal(x) {',
    '  const res = retrouverReferentThematique(x, "calendrier", { estSuite: true });',
    '  return res.statut === "unique" ? res.message : null;',
    '}',
    ''
  ].join('\n');

  let out = jsCode.slice(0, iStart) + genericRefBlock + jsCode.slice(iEnd);

  // 2. Dans selectionnerJev : déclencher sur thème + incomplétude du message (ou fil === 'suite'), gérer statut === 'ambigu' sans appel Calendrier ni LLM supplémentaire
  const jevAnchor = [
    "    const estSuite = filChoice === 'suite';",
    "    const prev = estSuite ? messagePrecedentCal(x) : null;",
    "    const message = prev ? x.message + '\\n(Contexte précédent du joueur : ' + prev + ')' : x.message;"
  ].join('\n');
  if (!out.includes(jevAnchor)) {
    throw new Error('Anchor selectionnerJev introuvable dans Comprendre et sélectionner');
  }

  const jevRepl = [
    "    const estSuite = filChoice === 'suite';",
    "    const normMsgJev = ' ' + normaliser(x.message).trim() + ' ';",
    "    const estRepriseExplicite = themeChoice === 'competitions' && estMessageIncompletPourTheme('calendrier', x.message) && RE_MARQUEUR_REPRISE.test(normMsgJev);",
    "    const doitReprendre = estSuite || estRepriseExplicite;",
    "    const refCal = doitReprendre ? retrouverReferentThematique(x, 'calendrier', { estSuite }) : { statut: 'aucun', message: null, candidats: [] };",
    "    if (refCal.statut === 'ambigu') {",
    "      const clarif = { theme: 'calendrier', motif: 'referents_multiples', candidats_count: refCal.candidats.length, question: 'Tu fais référence à laquelle de tes recherches précédentes ? Précise-moi le lieu et la période que tu veux reprendre.' };",
    "      return { json: { ...x, clarification_referent: clarif, lecture_code: { ...x.lecture_code, demande_simple: false } }, applique: true };",
    "    }",
    "    const prev = refCal.statut === 'unique' ? refCal.message : null;",
    "    const message = prev ? x.message + '\\n(Contexte précédent du joueur : ' + prev + ')' : x.message;"
  ].join('\n');

  out = out.replace(jevAnchor, jevRepl);
  return out;
}

export function patchEnrichirMnemoAxe1Et2(jsCode) {
  // 1. Transmettre la consigne de clarification en cas d'ambiguïté de référent (Axe 2)
  // 2. Transmettre la distinction exécuté vs transmis si présente dans criteres_appliques (Axe 1, rétrocompatible 479b3f13)
  const anchor = 'req.messages[0].content = content;';
  if (!jsCode.includes(anchor)) throw new Error('Anchor Enrichir MNÉMO introuvable');

  const block = [
    '// Post-RUN_003 Lot 3 (Axe 2) : si ambiguïté sur deux référents thématiques récents, demander au joueur sans deviner',
    'try {',
    "  const cs = $('Comprendre et sélectionner').first().json || {};",
    '  if (cs.clarification_referent && cs.clarification_referent.motif === "referents_multiples") {',
    "    content = content + '\\n\\nAMBIGUÏTÉ DE REPRISE CONTEXTUELLE : deux recherches distinctes sur ce thème figurent dans l\\'historique récent. Ne devine pas et ne prétends pas avoir cherché : pose une question courte au joueur pour lui demander quel lieu et quelle période il souhaite reprendre.';",
    '  }',
    '} catch (e) {}',
    '// Post-RUN_003 Lot 2/3 (Axe 1 voie rédigée) : si executes/transmis présents dans criteres_appliques, rappeler la distinction stricte',
    'try {',
    "  const cv = $('Choisir la voie').first().json || {};",
    "  const calRes = Array.isArray(cv.resultats) ? cv.resultats.find(r => r && r.competence === 'calendrier' && r.cc2 && r.cc2.resultat && r.cc2.resultat.criteres_appliques) : null;",
    '  const ca = calRes ? calRes.cc2.resultat.criteres_appliques : null;',
    '  if (ca && (ca.executes || ca.transmis)) {',
    '    const ex = ca.executes || {};',
    '    const tr = ca.transmis || {};',
    "    content = content + '\\n\\nDISTINCTION STRICTE CALENDRIER : exécutés (écho Passerelle) = ' + JSON.stringify(ex) + ' ; transmis (soumis sans écho bloc) = ' + JSON.stringify(tr) + '. Ne présente JAMAIS un filtre transmis comme exécuté.';",
    '  }',
    '} catch (e) {}',
    anchor
  ].join('\n');

  return jsCode.replace(anchor, block);
}
