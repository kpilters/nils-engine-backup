// NILS ENGINE — P4.2 / D-M1 : Hiérarchie sémantique (JEV net > indices lexicaux en repli secondaire) + Parachute incertitude
// Principe :
// - Si JEV est net (theme.confidence >= seuil provisoire 0.75) : les indices lexicaux bruts ne contredisent jamais JEV.
// - Si JEV hésite (< 0.75) ou est indisponible : les indices lexicaux restent actifs en filet de sécurité secondaire.
// - Si une incertitude persiste (theme ou demande < 0.75) : consigne de clarification ciblée (Niveau 3).

export const SEUIL_CONFIANCE_PROVISOIRE = 0.75;
export const SEUIL_BESOIN_CAL_MIN = 0.30;

/**
 * Filtre les appels lexicaux issus de « Comprendre et sélectionner (base) » selon la hiérarchie sémantique JEV.
 * Retourne { appels, filtre_motif }.
 */
export function filtrerAppelsHierarchieSemantique({ appels, qualification }) {
  const liste = Array.isArray(appels) ? appels : [];
  const ans = qualification && qualification.ok && qualification.answers ? qualification.answers : null;

  // JEV absent ou incertain -> filet de sécurité lexical secondaire intégralement conservé
  if (!ans || !ans.theme || Number(ans.theme.confidence ?? 0) < SEUIL_CONFIANCE_PROVISOIRE) {
    return { appels: liste, filtre_motif: !ans ? 'repli_lexical_sans_jev' : 'repli_lexical_jev_incertain' };
  }

  const theme = ans.theme.choice;
  const besCal = Number((ans.besoin_calendrier && ans.besoin_calendrier.noul) ?? 0);
  const dem = ans.demande || null;
  let out = [...liste];
  const motifs = [];

  // 1. D-M1 : JEV net hors compétitions et sans besoin calendrier -> retirer tout appel calendrier lexical parasite
  if (theme !== 'competitions' && besCal < SEUIL_BESOIN_CAL_MIN) {
    const avant = out.length;
    out = out.filter(a => !(a && a.competence === 'calendrier'));
    if (out.length < avant) motifs.push('hierarchie:calendrier_lexical_ecarte');
  }

  // 2. E2E-2 : JEV net sur compétitions en demande factuelle unique -> retirer les appels hors-calendrier lexicaux (ex. eos sur mention contextuelle)
  if (
    theme === 'competitions' &&
    dem &&
    dem.choice === 'factuelle_unique' &&
    Number(dem.confidence ?? 0) >= SEUIL_CONFIANCE_PROVISOIRE
  ) {
    const avant = out.length;
    out = out.filter(a => a && a.competence === 'calendrier');
    if (out.length < avant) motifs.push('hierarchie:hors_calendrier_lexical_ecarte');
  }

  return { appels: out, filtre_motif: motifs.length ? motifs.join('+') : 'conserve' };
}

/**
 * Détermine si le parachute conversationnel de clarification (Niveau 3) doit être signalé au rédacteur.
 */
export function detecterIncertitudeJev(qualification) {
  const ans = qualification && qualification.ok && qualification.answers ? qualification.answers : null;
  if (!ans || !ans.theme) return false;
  // Niveau 2 (multi-intentions nettes) : compréhension complexe mais claire, pas d'incertitude
  if (ans.demande && ans.demande.choice === 'multiples' && Number(ans.demande.confidence ?? 0) >= SEUIL_CONFIANCE_PROVISOIRE) {
    return false;
  }
  if (Number(ans.theme.confidence ?? 0) < SEUIL_CONFIANCE_PROVISOIRE) return true;
  if (ans.demande && Number(ans.demande.confidence ?? 0) < SEUIL_CONFIANCE_PROVISOIRE) return true;
  if (ans.demande && ans.demande.choice === 'sans_demande_explicite') return true;
  return false;
}
