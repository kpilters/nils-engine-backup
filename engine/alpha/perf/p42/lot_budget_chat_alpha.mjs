// NILS ENGINE — Lot Budget (Dissociation pilotage budgétaire / Chat Alpha)
// Préparation hors ligne uniquement — 0 publication, 0 appel payant, 0 nouvelle table EOS.
// Règles MOA :
// 1. Cumul informatif accepté UNIQUEMENT pour profil === 'chat_alpha' (refus explicite sinon).
// 2. RAC ne contient plus aucun chiffre de plafond cumulé en dur et passe en 'strict' si mode_cumul est absent/illisible.
// 3. Alertes MOA au franchissement de 80 %, 100 % et 150 % du seuil (journalisées dans orch_tours.appels + nils.alerte_budget + note discrète).
// 4. Coût inconnu : alerte non bloquante dans Chat Alpha, bloquante dans les bancs.
// 5. Protections par tour (plafond_tour_usd = 0,25 $, tarifs, appels indirects, anti-boucle) 100 % inchangées et bloquantes.
// 6. Banc QUALYS : plafond strict relevé à 7 $ par défaut et lu depuis le lanceur (b.enveloppe_usd / b.restant_usd / b.plafond_passe_usd).

export function patchChatParametresPilote(jsCode) {
  let out = jsCode;
  const envLine = "  enveloppe_usd: 5,                           // dépense totale admise sur les tours conservés ; null : refus";
  if (!out.includes(envLine)) throw new Error('Anchor enveloppe_usd introuvable dans Chat / Paramètres pilote');
  out = out.replace(
    envLine,
    [
      "  profil_budget: 'chat_alpha',                   // profil budgétaire unique du Chat Alpha",
      "  mode_cumul: 'informatif',                      // cumul non bloquant en Chat Alpha (seuils d'alerte 80/100/150 %)",
      "  enveloppe_usd: 7,                              // seuil cumulé informatif (source unique pour le Chat Alpha)"
    ].join('\n')
  );

  const guard5 = "if (CONFIG.enveloppe_usd > 5) return non('enveloppe_superieure_a_la_garde');";
  if (!out.includes(guard5)) throw new Error('Anchor guard 5 introuvable dans Chat / Paramètres pilote');
  out = out.replace(guard5, "// Plafond cumulé piloté par CONFIG.enveloppe_usd (plus de garde codée en dur à 5 $)");

  const regAnchor = "reglages: { go_ref: CONFIG.go_ref, enveloppe_usd: CONFIG.enveloppe_usd, plafond_tour_usd: CONFIG.plafond_tour_usd, budget_ms: CONFIG.budget_ms,";
  if (!out.includes(regAnchor)) throw new Error('Anchor reglages introuvable dans Chat / Paramètres pilote');
  out = out.replace(
    regAnchor,
    "reglages: { go_ref: CONFIG.go_ref, profil_budget: CONFIG.profil_budget, mode_cumul: CONFIG.mode_cumul, enveloppe_usd: CONFIG.enveloppe_usd, plafond_tour_usd: CONFIG.plafond_tour_usd, budget_ms: CONFIG.budget_ms,"
  );
  return out;
}

export function patchChatPreparerReservation(jsCode) {
  const anchor = [
    "if (l.lecture.cout_inconnu) return non('cout_inconnu', 'Le coût d’un tour précédent n’est pas connu : cette conversation est arrêtée.');",
    "const restant = p.reglages.enveloppe_usd - l.lecture.depense_usd;",
    "if (!(restant > 0.05)) return non('enveloppe_epuisee', 'L’enveloppe de dépense est épuisée.');",
    "const client_msg_id = ETAT.cleMessage(l.lecture.version, p.message);",
    "const r = ETAT.preparerReservation(p.contexte, { message: p.message, client_msg_id });",
    "if (r.refus) return non(r.refus);",
    "return [{ json: { pret: true, client_msg_id, restant_usd: restant, plafond_usd: Math.min(p.reglages.plafond_tour_usd, restant),",
    "  historique: ETAT.historiqueConducteur(l.lecture.historique, p.reglages.historique_reponses), requete: r.requete } }];"
  ].join('\n');
  if (!jsCode.includes(anchor)) throw new Error('Anchor Préparer la réservation introuvable dans Chat');

  const repl = [
    "const estChatInformatif = p.reglages.profil_budget === 'chat_alpha' && p.reglages.mode_cumul === 'informatif';",
    "if (l.lecture.cout_inconnu && !estChatInformatif) return non('cout_inconnu', 'Le coût d’un tour précédent n’est pas connu : cette conversation est arrêtée.');",
    "const seuil = p.reglages.enveloppe_usd;",
    "const depense = l.lecture.depense_usd;",
    "const restantBrut = seuil - depense;",
    "if (!estChatInformatif && !(restantBrut > 0.05)) return non('enveloppe_epuisee', 'L’enveloppe de dépense est épuisée.');",
    "const ratio = seuil > 0 ? depense / seuil : 0;",
    "const ratioBps = Math.round(ratio * 10000);",
    "const palier = ratioBps >= 15000 ? '150%' : ratioBps >= 10000 ? '100%' : ratioBps >= 8000 ? '80%' : null;",
    "const alerte_budget = (palier || l.lecture.cout_inconnu) ? {",
    "  profil: p.reglages.profil_budget || 'chat_alpha',",
    "  mode_cumul: estChatInformatif ? 'informatif' : 'strict',",
    "  seuil_usd: +seuil.toFixed(4),",
    "  depense_usd: +depense.toFixed(6),",
    "  ratio_pct: Math.round(ratio * 100),",
    "  palier,",
    "  cout_inconnu: !!l.lecture.cout_inconnu",
    "} : null;",
    "const restant = estChatInformatif ? Math.max(0, restantBrut) : restantBrut;",
    "const plafond_usd = estChatInformatif ? p.reglages.plafond_tour_usd : Math.min(p.reglages.plafond_tour_usd, restant);",
    "const client_msg_id = ETAT.cleMessage(l.lecture.version, p.message);",
    "const r = ETAT.preparerReservation(p.contexte, { message: p.message, client_msg_id });",
    "if (r.refus) return non(r.refus);",
    "return [{ json: { pret: true, client_msg_id, restant_usd: restant, plafond_usd, alerte_budget,",
    "  historique: ETAT.historiqueConducteur(l.lecture.historique, p.reglages.historique_reponses), requete: r.requete } }];"
  ].join('\n');
  return jsCode.replace(anchor, repl);
}

export function patchChatConstruireAppel(jsCode) {
  const anchor = "garde_budget: { go_ref: p.reglages.go_ref, enveloppe_usd: p.reglages.enveloppe_usd, restant_usd: prep.restant_usd, plafond_passe_usd: prep.plafond_usd, depense_passe_usd: 0,";
  if (!jsCode.includes(anchor)) throw new Error('Anchor Construire l appel introuvable dans Chat');
  return jsCode.replace(
    anchor,
    "garde_budget: { go_ref: p.reglages.go_ref, profil: p.reglages.profil_budget || 'chat_alpha', mode_cumul: p.reglages.mode_cumul || 'strict', enveloppe_usd: p.reglages.enveloppe_usd, restant_usd: prep.restant_usd, plafond_passe_usd: prep.plafond_usd, depense_passe_usd: 0,"
  );
}

export function patchChatPreparerCloture(jsCode) {
  const anchor = "appels.unshift({ type: 'cout', cout_usd: 0, ...(inconnu ? { cout_inconnu: true } : {}) });";
  if (!jsCode.includes(anchor)) throw new Error('Anchor appels.unshift introuvable dans Chat / Préparer la clôture');
  const repl = [
    "const alerteBudget = (() => { try { return $('Préparer la réservation').first().json.alerte_budget || null; } catch (e) { return null; } })();",
    "appels.unshift({ type: 'cout', cout_usd: 0, ...(inconnu ? { cout_inconnu: true } : {}), ...(alerteBudget ? { alerte_budget: alerteBudget } : {}) });"
  ].join('\n');
  return jsCode.replace(anchor, repl);
}

export function patchChatRepondre(jsCode) {
  const anchor = "const rendre = (texte, motif, applique) => [{ json: { output: texte, nils: { motif, applique } } }];";
  if (!jsCode.includes(anchor)) throw new Error('Anchor rendre introuvable dans Chat / Répondre');
  const repl = [
    "const alerteBudget = (() => { try { return $('Préparer la réservation').first().json.alerte_budget || null; } catch (e) { return null; } })();",
    "const rendre = (texte, motif, applique) => {",
    "  let outTxt = texte;",
    "  if (applique && alerteBudget) {",
    "    const notes = [];",
    "    if (alerteBudget.palier) notes.push('palier ' + alerteBudget.palier + ' du seuil cumulé atteint (' + alerteBudget.depense_usd.toFixed(2) + ' $ / ' + alerteBudget.seuil_usd.toFixed(2) + ' $)');",
    "    if (alerteBudget.cout_inconnu) notes.push('coût d’un tour précédent inconnu (suivi non bloquant)');",
    "    if (notes.length) outTxt = String(outTxt || '').trimEnd() + '\\n\\n[Alerte budget Alpha : ' + notes.join(' · ') + ']';",
    "  }",
    "  return [{ json: { output: outTxt, nils: { motif, applique, ...(alerteBudget ? { alerte_budget: alerteBudget } : {}) } } }];",
    "};"
  ].join('\n');
  return jsCode.replace(anchor, repl);
}

export function patchRacGardeBudget(jsCode) {
  let out = jsCode;
  const anchor1 = [
    "var plafondPasse = nb(g.plafond_passe_usd, 'plafond_passe_usd'), depensePasse = nb(g.depense_passe_usd, 'depense_passe_usd'), restant = nb(g.restant_usd, 'restant_usd'), env = nb(g.enveloppe_usd, 'enveloppe_usd');",
    "if (env > 5) stop('enveloppe supérieure à 5 $');",
    "if (plafondPasse > restant) stop('plafond de la passe supérieur au restant de l\\'enveloppe');"
  ].join('\n');
  if (!out.includes(anchor1)) throw new Error('Anchor 1 introuvable dans RAC / Garde budget');

  const repl1 = [
    "// Dissociation budget : aucun chiffre de plafond cumulé codé en dur dans RAC ; strict par défaut si absent ou illisible.",
    "var profilBudget = typeof g.profil === 'string' ? g.profil.trim() : '';",
    "var modeBrut = typeof g.mode_cumul === 'string' ? g.mode_cumul.trim() : '';",
    "if (modeBrut === 'informatif' && profilBudget !== 'chat_alpha') stop('mode informatif refusé hors profil chat_alpha');",
    "var modeCumul = (modeBrut === 'informatif' && profilBudget === 'chat_alpha') ? 'informatif' : 'strict';",
    "var plafondPasse = nb(g.plafond_passe_usd, 'plafond_passe_usd'), depensePasse = nb(g.depense_passe_usd, 'depense_passe_usd'), restant = nb(g.restant_usd, 'restant_usd'), env = nb(g.enveloppe_usd, 'enveloppe_usd');",
    "if (!(env > 0)) stop('enveloppe nulle ou invalide');",
    "if (modeCumul === 'strict' && plafondPasse > restant) stop('plafond de la passe supérieur au restant de l\\'enveloppe');"
  ].join('\n');
  out = out.replace(anchor1, repl1);

  const anchor2 = "if (depensePasse + engage + prevu > restant) stop('l\\'appel dépasserait le restant de l\\'enveloppe');";
  if (!out.includes(anchor2)) throw new Error('Anchor 2 introuvable dans RAC / Garde budget');
  const repl2 = [
    "var cumulDepasse = (depensePasse + engage + prevu > restant);",
    "if (modeCumul === 'strict' && cumulDepasse) stop('l\\'appel dépasserait le restant de l\\'enveloppe');"
  ].join('\n');
  out = out.replace(anchor2, repl2);

  const anchor3 = "item.garde_budget_resultat = { etape: ETAPE, ok: true, go_ref: g.go_ref,";
  if (!out.includes(anchor3)) throw new Error('Anchor 3 introuvable dans RAC / Garde budget');
  out = out.replace(
    anchor3,
    "item.garde_budget_resultat = { etape: ETAPE, ok: true, profil: profilBudget || null, mode_cumul: modeCumul, cumul_depasse: cumulDepasse, go_ref: g.go_ref,"
  );
  return out;
}

export function patchBancPreparerTourQualys(jsCode) {
  const anchor = "    go_ref: 'ALPHA-PERMANENT', enveloppe_usd: 5, restant_usd: 4.5, plafond_passe_usd: 0.25, depense_passe_usd: 0,";
  if (!jsCode.includes(anchor)) throw new Error('Anchor garde_budget introuvable dans Banc QUALYS / Préparer tour QUALYS');
  const repl = [
    "    go_ref: String(b.go_ref || 'ALPHA-PERMANENT'),",
    "    profil: String(b.profil_budget || 'banc_qualys'),",
    "    mode_cumul: 'strict',",
    "    enveloppe_usd: (typeof b.enveloppe_usd === 'number' && Number.isFinite(b.enveloppe_usd) && b.enveloppe_usd > 0) ? b.enveloppe_usd : 7,",
    "    restant_usd: (typeof b.restant_usd === 'number' && Number.isFinite(b.restant_usd) && b.restant_usd >= 0) ? b.restant_usd : ((typeof b.enveloppe_usd === 'number' && Number.isFinite(b.enveloppe_usd) && b.enveloppe_usd > 0) ? b.enveloppe_usd : 7),",
    "    plafond_passe_usd: (typeof b.plafond_passe_usd === 'number' && Number.isFinite(b.plafond_passe_usd) && b.plafond_passe_usd > 0) ? b.plafond_passe_usd : 0.25,",
    "    depense_passe_usd: (typeof b.depense_passe_usd === 'number' && Number.isFinite(b.depense_passe_usd) && b.depense_passe_usd >= 0) ? b.depense_passe_usd : 0,"
  ].join('\n');
  return jsCode.replace(anchor, repl);
}
