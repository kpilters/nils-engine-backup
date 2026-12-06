// NILS ENGINE — Sprint 1 / P4.3 (3 verrous de fiabilité conversationnelle)
// (a) Reprise sans référent après oubli (ou hors fenêtre) : demander le contexte au lieu de lancer une recherche par défaut.
// (b) Clarification sans promesse de filtre non supporté (Q-A2-2 : ne jamais dire « on se limite aux week-ends »).
// (c) Résultat vide sur période lointaine (fenetre_partielle) ou avec filtre de forme de jeu :
//     dire « rien de publié à ce jour pour cette période » au lieu de « pas de … ».

export function patchComprendreEtSelectionnerSprint1(jsCode) {
  const anchor = [
    "    if (refCal.statut === 'ambigu') {",
    "      const clarif = { theme: 'calendrier', motif: 'referents_multiples', candidats_count: refCal.candidats.length, question: 'Tu fais référence à laquelle de tes recherches précédentes ? Précise-moi le lieu et la période que tu veux reprendre.' };",
    "      return { json: { ...x, clarification_referent: clarif, lecture_code: { ...x.lecture_code, demande_simple: false } }, applique: true };",
    "    }"
  ].join('\n');
  if (!jsCode.includes(anchor)) {
    throw new Error('Anchor refCal.statut === ambigu introuvable dans Comprendre et sélectionner');
  }

  const repl = [
    anchor,
    "    // Sprint 1 (a) : si reprise explicite d'une recherche antérieure mais aucun référent disponible (ex. après oubli confirmé), demander le contexte au lieu d'une recherche club par défaut",
    "    const RE_REPRISE_ANAPHORE = / (?:revenons|revenir|tout a l heure|dont on parlait|precedent|precedente|precedentes|meme mois|meme periode|meme lieu) /;",
    "    if (refCal.statut === 'aucun' && estMessageIncompletPourTheme('calendrier', x.message) && RE_REPRISE_ANAPHORE.test(normMsgJev)) {",
    "      const clarif = { theme: 'calendrier', motif: 'referent_absent_apres_reprise', candidats_count: 0, question: 'Je n’ai pas de recherche précédente en mémoire à reprendre. Précise-moi le lieu et la période que tu veux consulter.' };",
    "      return { json: { ...x, clarification_referent: clarif, lecture_code: { ...x.lecture_code, demande_simple: false } }, applique: true };",
    "    }"
  ].join('\n');

  return jsCode.replace(anchor, repl);
}

export function patchEnrichirMnemoSprint1(jsCode) {
  const anchor = [
    "  if (cs.clarification_referent && cs.clarification_referent.motif === \"referents_multiples\") {",
    "    content = content + '\\n\\nAMBIGUÏTÉ DE REPRISE CONTEXTUELLE : deux recherches distinctes sur ce thème figurent dans l\\'historique récent. Ne devine pas et ne prétends pas avoir cherché : pose une question courte au joueur pour lui demander quel lieu et quelle période il souhaite reprendre.';",
    "  }"
  ].join('\n');
  if (!jsCode.includes(anchor)) {
    throw new Error('Anchor clarification_referent introuvable dans Enrichir MNÉMO');
  }

  const repl = [
    "  if (cs.clarification_referent && cs.clarification_referent.motif === \"referents_multiples\") {",
    "    content = content + '\\n\\nAMBIGUÏTÉ DE REPRISE CONTEXTUELLE : deux recherches distinctes sur ce thème figurent dans l\\'historique récent. Ne devine pas et ne prétends pas avoir cherché : pose une question courte au joueur pour lui demander quel lieu et quelle période il souhaite reprendre. INTERDICTION STRICTE : si le joueur mentionne un filtre non supporté par le calendrier (week-ends, jour de la semaine, tarif/green-fee, places disponibles, durée en jours, taille d\\'équipe), ne promets JAMAIS de l\\'appliquer (ne dis pas « on se limite aux week-ends ») ; précise au contraire que le calendrier ne filtre pas ce critère.';",
    "  } else if (cs.clarification_referent && cs.clarification_referent.motif === \"referent_absent_apres_reprise\") {",
    "    content = content + '\\n\\nREPRISE SANS RÉFÉRENT DISPONIBLE : le joueur fait référence à une recherche précédente qui n\\'est plus disponible (ou qui a été oubliée). Ne prétends pas te souvenir d\\'un lieu ou d\\'une période et ne lance pas de recherche par défaut : demande-lui simplement le lieu et la période qu\\'il souhaite consulter. Si le joueur mentionne un filtre non supporté (week-ends, tarif, places disponibles, taille d\\'équipe, durée en jours), précise aussi que le calendrier ne filtre pas ce critère.';",
    "  }"
  ].join('\n');

  return jsCode.replace(anchor, repl);
}

export function patchSortieCC2Sprint1(jsCode) {
  const anchor = "let texteGabaritEff = !enPanne && rep.reponse ? String(rep.reponse) : null;";
  if (!jsCode.includes(anchor)) {
    throw new Error('Anchor texteGabaritEff introuvable dans Sortie (CC-2)');
  }

  const repl = [
    anchor,
    "// Sprint 1 (c) : sur résultat vide en couverture partielle (période lointaine) ou avec filtre de forme de jeu, dire « rien de publié à ce jour pour cette période » au lieu de « pas de … »",
    "const estVidePartielOuForme = !enPanne && rechercheLue && total === 0 && (blocs.some(b => b && b.couverture && b.couverture.fenetre_partielle) || !!(transmis && Array.isArray(transmis.formes) && transmis.formes.length > 0));",
    "if (texteGabaritEff && estVidePartielOuForme) {",
    "  texteGabaritEff = texteGabaritEff.replace(/^(ℹ️\\s*)?Pas de\\s+([^.\\n]+)\\./m, '$1Rien de publié à ce jour pour cette période ($2).');",
    "}"
  ].join('\n');

  return jsCode.replace(anchor, repl);
}
