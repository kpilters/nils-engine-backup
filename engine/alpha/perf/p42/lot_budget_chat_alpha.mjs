// NILS ENGINE — Lot Budget simplifié (Sprint 1 / P4.3)
// Directive MOA : plus aucune contrainte budgétaire cumulée bloquante (ni Chat, ni QUALYS, ni NIC).
// - Cumul informatif partout : enveloppe indicative unique (défaut 10 $ chez l'appelant, zéro chiffre cumulé dans RAC).
// - Alertes à 80 %, 100 %, 150 % du seuil indicatif + mesure détaillée par tour, campagne et sprint.
// - cout_inconnu : alerte informative non bloquante.
// - Protections techniques par tour (plafond_tour_usd = 0,25 $, budget_ms, bail, 1 reprise, 1 complément, anti-doublon,
//   tarifs, appels indirects, config modèle) : 100 % inchangées et strictement bloquantes.

export const SEUIL_INDICATIF_DEFAUT_USD = 10;

export function patchChatParametresPilote(jsCode) {
  let out = jsCode;
  const envLine = "  enveloppe_usd: 5,                           // dépense totale admise sur les tours conservés ; null : refus";
  if (!out.includes(envLine)) throw new Error('Anchor enveloppe_usd introuvable dans Chat / Paramètres pilote');
  out = out.replace(
    envLine,
    "  enveloppe_usd: 10,                             // seuil cumulé indicatif (non bloquant, alertes 80/100/150 %)"
  );

  const guard5 = "if (CONFIG.enveloppe_usd > 5) return non('enveloppe_superieure_a_la_garde');";
  if (!out.includes(guard5)) throw new Error('Anchor guard 5 introuvable dans Chat / Paramètres pilote');
  out = out.replace(guard5, "// Cumul informatif uniquement : aucune coupure sur enveloppe_usd ; protections par tour conservées");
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
    "const seuil = p.reglages.enveloppe_usd;",
    "const depense = l.lecture.depense_usd;",
    "const ratio = seuil > 0 ? depense / seuil : 0;",
    "const ratioBps = Math.round(ratio * 10000);",
    "const palier = ratioBps >= 15000 ? '150%' : ratioBps >= 10000 ? '100%' : ratioBps >= 8000 ? '80%' : null;",
    "const alerte_budget = (palier || l.lecture.cout_inconnu) ? {",
    "  seuil_indicatif_usd: +seuil.toFixed(4),",
    "  depense_usd: +depense.toFixed(6),",
    "  ratio_pct: Math.round(ratio * 100),",
    "  palier,",
    "  cout_inconnu: !!l.lecture.cout_inconnu",
    "} : null;",
    "const restant = Math.max(0, seuil - depense);",
    "const plafond_usd = p.reglages.plafond_tour_usd;",
    "const client_msg_id = ETAT.cleMessage(l.lecture.version, p.message);",
    "const r = ETAT.preparerReservation(p.contexte, { message: p.message, client_msg_id });",
    "if (r.refus) return non(r.refus);",
    "return [{ json: { pret: true, client_msg_id, restant_usd: restant, plafond_usd, alerte_budget,",
    "  historique: ETAT.historiqueConducteur(l.lecture.historique, p.reglages.historique_reponses), requete: r.requete } }];"
  ].join('\n');
  return jsCode.replace(anchor, repl);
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
    "    if (alerteBudget.palier) notes.push('palier ' + alerteBudget.palier + ' du seuil indicatif atteint (' + alerteBudget.depense_usd.toFixed(2) + ' $ / ' + alerteBudget.seuil_indicatif_usd.toFixed(2) + ' $)');",
    "    if (alerteBudget.cout_inconnu) notes.push('coût d’un tour précédent inconnu (suivi informatif)');",
    "    if (notes.length) outTxt = String(outTxt || '').trimEnd() + '\\n\\n[Info budget : ' + notes.join(' · ') + ']';",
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
    "// Garde technique par tour uniquement : plus aucun plafond cumulé bloquant dans RAC (cumul informatif partout).",
    "var plafondPasse = nb(g.plafond_passe_usd, 'plafond_passe_usd'), depensePasse = nb(g.depense_passe_usd, 'depense_passe_usd'), restant = nb(g.restant_usd, 'restant_usd'), env = nb(g.enveloppe_usd, 'enveloppe_usd');"
  ].join('\n');
  out = out.replace(anchor1, repl1);

  const anchor2 = "if (depensePasse + engage + prevu > restant) stop('l\\'appel dépasserait le restant de l\\'enveloppe');";
  if (!out.includes(anchor2)) throw new Error('Anchor 2 introuvable dans RAC / Garde budget');
  const repl2 = "var cumulIndicatifDepasse = (depensePasse + engage + prevu > restant);";
  out = out.replace(anchor2, repl2);

  const anchor3 = "item.garde_budget_resultat = { etape: ETAPE, ok: true, go_ref: g.go_ref,";
  if (!out.includes(anchor3)) throw new Error('Anchor 3 introuvable dans RAC / Garde budget');
  out = out.replace(
    anchor3,
    "item.garde_budget_resultat = { etape: ETAPE, ok: true, cumul_indicatif_depasse: cumulIndicatifDepasse, enveloppe_indicative_usd: env, go_ref: g.go_ref,"
  );
  return out;
}

export function patchBancPreparerTourQualys(jsCode) {
  const anchor = "    go_ref: 'ALPHA-PERMANENT', enveloppe_usd: 5, restant_usd: 4.5, plafond_passe_usd: 0.25, depense_passe_usd: 0,";
  if (!jsCode.includes(anchor)) throw new Error('Anchor garde_budget introuvable dans Banc QUALYS / Préparer tour QUALYS');
  const repl = [
    "    go_ref: String(b.go_ref || 'ALPHA-PERMANENT'),",
    "    enveloppe_usd: (typeof b.enveloppe_usd === 'number' && Number.isFinite(b.enveloppe_usd) && b.enveloppe_usd > 0) ? b.enveloppe_usd : 10,",
    "    restant_usd: (typeof b.restant_usd === 'number' && Number.isFinite(b.restant_usd) && b.restant_usd >= 0) ? b.restant_usd : ((typeof b.enveloppe_usd === 'number' && Number.isFinite(b.enveloppe_usd) && b.enveloppe_usd > 0) ? b.enveloppe_usd : 10),",
    "    plafond_passe_usd: (typeof b.plafond_passe_usd === 'number' && Number.isFinite(b.plafond_passe_usd) && b.plafond_passe_usd > 0) ? b.plafond_passe_usd : 0.25,",
    "    depense_passe_usd: (typeof b.depense_passe_usd === 'number' && Number.isFinite(b.depense_passe_usd) && b.depense_passe_usd >= 0) ? b.depense_passe_usd : 0,"
  ].join('\n');
  return jsCode.replace(anchor, repl);
}
