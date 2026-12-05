// NILS ENGINE — P4.2 / D-M2 + JEV jev_q18_alpha : Règle courte d'autorisation du circuit court + protection K3
// Séparation des rôles : JEV qualifie la structure intentionnelle (answers.demande) ; ENGINE choisit le chemin.
// Règle courte : circuit court seulement si la demande est factuelle, unique, nette et couverte par la compétence.
// Pas de condition sur un thème secondaire ni d'exception lexicale. Sans answers.demande ou en cas de doute -> rédaction.

export const CONTRAT_JEV_V2 = 'jev_q18_alpha';

export const QUESTION_JEV_DEMANDE = {
  type: 'choice',
  instructions:
    "Compte tenu de echanges_precedents et en_cours, quelle est la structure intentionnelle de message, indépendamment du nombre de thèmes évoqués ? Distingue l'attente réelle du golfeur des éléments de contexte qu'il mentionne.",
  criteria: {
    aucune:
      "Aucune demande explicite : salutation, remerciement, clôture, ressenti ou partage d'état sans attente d'information ni d'aide.",
    factuelle_unique:
      "Une seule attente factuelle simple qui vise uniquement une information objective à consulter ou filtrer, sans conseil, avis, comparaison ni seconde attente.",
    conseil_ou_jugement:
      "Une seule attente qui appelle un avis, une orientation, une comparaison, une explication, une méthode ou une aide à la décision.",
    multiples:
      "Plusieurs attentes distinctes dans le même message, qu'elles portent sur un seul thème ou sur plusieurs."
  }
};

/**
 * Courte déclaration par compétence de ce qu'elle peut satisfaire seule.
 * Appliquée au Calendrier aujourd'hui, sans exception propre à lui ni cadre lourd.
 */
export const DECLARATIONS_CIRCUIT_COURT = {
  calendrier: {
    themes_satisfaits: ['competitions'],
    besoin_signal: 'besoin_calendrier',
    seuil_besoin: 0.70,
    seuil_confiance_theme: 0.75,
    seuil_confiance_demande: 0.75,
    seuil_demande_concurrente: 0.20,
    seuil_bascule_besoin: 0.25
  }
};

/**
 * Règle commune courte d'éligibilité au circuit court.
 * Accepte l'ancien contrat JEV (jev_q17_alpha, sans answers.demande -> rédaction)
 * et le nouveau contrat (jev_q18_alpha, avec answers.demande).
 */
export function evaluerCircuitCourt({ resultats, qualification }) {
  const r = Array.isArray(resultats) ? resultats : [];
  if (r.length !== 1) return { autorise: false, motif: 'multi_ou_zero_competence' };
  const unique = r[0];
  const comp = unique && unique.competence;
  const decl = comp ? DECLARATIONS_CIRCUIT_COURT[comp] : null;
  if (!decl) return { autorise: false, motif: 'competence_sans_circuit_court' };

  const cc2 = unique.cc2 || {};
  if (!['ok', 'vide'].includes(cc2.statut) || !(cc2.texte_valide && cc2.texte_valide.texte)) {
    return { autorise: false, motif: 'resultat_inexploitable' };
  }

  // Sans JEV ou sans answers.demande (ex. ancien contrat jev_q17_alpha) -> rédaction
  const ans = qualification && qualification.ok && qualification.answers ? qualification.answers : null;
  if (!ans || !ans.theme || !ans.demande) {
    return { autorise: false, motif: !ans ? 'sans_jev_redaction' : 'sans_answers_demande_redaction' };
  }

  // 1. Factuelle, unique et nette
  const demChoice = ans.demande.choice;
  const demConf = Number(ans.demande.confidence ?? 0);
  const demProbs = ans.demande.probabilities && typeof ans.demande.probabilities === 'object' ? ans.demande.probabilities : {};
  if (demChoice !== 'factuelle_unique') {
    return { autorise: false, motif: 'demande_non_factuelle_unique:' + String(demChoice) };
  }
  if (demConf < decl.seuil_confiance_demande) {
    return { autorise: false, motif: 'confiance_demande_insuffisante:' + demConf.toFixed(2) };
  }
  if (
    Number(demProbs.multiples || 0) >= decl.seuil_demande_concurrente ||
    Number(demProbs.conseil_ou_jugement || 0) >= decl.seuil_demande_concurrente
  ) {
    return { autorise: false, motif: 'doute_demande_concurrente' };
  }

  // 2. Couverte par la compétence
  const themeChoice = ans.theme.choice;
  const themeConf = Number(ans.theme.confidence ?? 0);
  if (!decl.themes_satisfaits.includes(themeChoice)) {
    return { autorise: false, motif: 'theme_hors_declaration:' + String(themeChoice) };
  }
  if (themeConf < decl.seuil_confiance_theme) {
    return { autorise: false, motif: 'confiance_theme_insuffisante:' + themeConf.toFixed(2) };
  }
  if (decl.besoin_signal) {
    const scoreBesoin = Number((ans[decl.besoin_signal] && ans[decl.besoin_signal].noul) ?? 0);
    if (scoreBesoin < decl.seuil_besoin) {
      return { autorise: false, motif: 'signal_besoin_insuffisant:' + scoreBesoin.toFixed(2) };
    }
  }
  const bp = (ans.bascule && ans.bascule.probabilities) || {};
  if (Number(bp.besoin || 0) >= decl.seuil_bascule_besoin || Number(bp.competence || 0) >= decl.seuil_bascule_besoin) {
    return { autorise: false, motif: 'bascule_besoin_detectee' };
  }

  return { autorise: true, motif: 'satisfaction_integrale:' + comp };
}

/**
 * Protection K3 : retire toute donnée Calendrier protégée (liens mailto, emails, téléphones)
 * avant transmission du prompt au modèle de rédaction en cas de réponse composite.
 */
export function expurgerDonneesProtegeesK3(texte) {
  let s = String(texte || '');
  s = s.replace(/\[[^\]]*\]\(mailto:[^)]+\)/gi, '');
  s = s.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[contact club]');
  s = s.replace(/(?:\+33|0033|0)\s?[1-9](?:[\s.-]?\d{2}){4}\b/g, '[téléphone club]');
  return s.replace(/[ \t]{2,}/g, ' ');
}
