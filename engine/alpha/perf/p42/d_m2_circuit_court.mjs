// NILS ENGINE — P4.2 / D-M2 : Règle commune d'autorisation du circuit court + protection K3 en rédaction composite
// Principe générique : un circuit court n'est autorisé que s'il satisfait intégralement la demande du joueur.
// Aucune liste d'expressions. En cas de doute ou sans JEV -> passage par la rédaction.

/**
 * Courte déclaration par compétence de ce qu'elle peut satisfaire seule.
 * Appliquée au Calendrier aujourd'hui, sans exception propre à lui ni cadre lourd.
 * Les seuils JEV sont des hypothèses qualifiées par banc.
 */
export const DECLARATIONS_CIRCUIT_COURT = {
  calendrier: {
    themes_satisfaits: ['competitions'],
    besoin_signal: 'besoin_calendrier',
    seuil_besoin: 0.70,
    seuil_confiance_theme: 0.75,
    seuil_theme_secondaire: 0.20,
    seuil_bascule_besoin: 0.25,
    signaux_hors_portee: [
      'mental',
      'technique',
      'regles',
      'merite',
      'data',
      'materiel',
      'debrief',
      'synthese',
      'programme'
    ]
  }
};

/**
 * Règle commune d'éligibilité au circuit court.
 * Retourne { autorise: boolean, motif: string }.
 */
export function evaluerCircuitCourt({ resultats, qualification, lecture_code }) {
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
  if (!lecture_code || !lecture_code.demande_simple) {
    return { autorise: false, motif: 'demande_non_simple_amont' };
  }

  // En cas d'absence de JEV -> toujours passer par la rédaction
  const ans = qualification && qualification.ok && qualification.answers ? qualification.answers : null;
  if (!ans || !ans.theme) {
    return { autorise: false, motif: 'sans_jev_redaction' };
  }

  // Vérification de la satisfaction intégrale selon la déclaration de la compétence
  const themeChoice = ans.theme.choice;
  const themeConf = Number(ans.theme.confidence ?? 0);
  const probs = ans.theme.probabilities && typeof ans.theme.probabilities === 'object' ? ans.theme.probabilities : {};

  if (!decl.themes_satisfaits.includes(themeChoice)) {
    return { autorise: false, motif: 'theme_hors_declaration:' + String(themeChoice) };
  }
  if (themeConf < decl.seuil_confiance_theme) {
    return { autorise: false, motif: 'confiance_theme_insuffisante:' + themeConf.toFixed(2) };
  }
  for (const [th, p] of Object.entries(probs)) {
    if (!decl.themes_satisfaits.includes(th) && Number(p) >= decl.seuil_theme_secondaire) {
      return { autorise: false, motif: 'theme_secondaire:' + th + ':' + Number(p).toFixed(2) };
    }
  }
  if (decl.besoin_signal) {
    const scoreBesoin = Number((ans[decl.besoin_signal] && ans[decl.besoin_signal].noul) ?? 0);
    if (scoreBesoin < decl.seuil_besoin) {
      return { autorise: false, motif: 'signal_besoin_insuffisant:' + scoreBesoin.toFixed(2) };
    }
  }

  // Doute sur bascule de besoin / compétence au sein du même fil
  const bascProbs = (ans.bascule && ans.bascule.probabilities) || {};
  if (Number(bascProbs.besoin || 0) >= decl.seuil_bascule_besoin || Number(bascProbs.competence || 0) >= decl.seuil_bascule_besoin) {
    return { autorise: false, motif: 'bascule_besoin_detectee' };
  }

  // Signaux hors portée de la compétence dans lecture_code.L
  const L = lecture_code.L || {};
  for (const sig of decl.signaux_hors_portee) {
    if (L[sig]) return { autorise: false, motif: 'signal_hors_portee:' + sig };
  }

  return { autorise: true, motif: 'satisfaction_integrale:' + comp };
}

/**
 * Protection K3 : retire toute donnée Calendrier protégée (liens mailto, emails, téléphones)
 * avant transmission du prompt au modèle de rédaction en cas de réponse composite.
 */
export function expurgerDonneesProtegeesK3(texte) {
  let s = String(texte || '');
  // Liens markdown mailto (ex. [✉️](mailto:...)) -> mention neutre sans adresse
  s = s.replace(/\[[^\]]*\]\(mailto:[^)]+\)/gi, '');
  // Adresses email brutes
  s = s.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[contact club]');
  // Numéros de téléphone français/internationaux
  s = s.replace(/(?:\+33|0033|0)\s?[1-9](?:[\s.-]?\d{2}){4}\b/g, '[téléphone club]');
  return s.replace(/[ \t]{2,}/g, ' ');
}
