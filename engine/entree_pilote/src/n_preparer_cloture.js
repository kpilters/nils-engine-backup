// INT-D7 — Sortie du conducteur : validation du delta par la base (engine.tour_valider, jeton) ou libération (engine.tour_liberer).
// Coût : jetons mesurés x tarif, ventilé par entrée « etape » et « competence » (AV-GARDES §3) ; mesure absente : coût inconnu, consigné (le tour suivant est refusé).
//@@MODULE_ETAT@@
const p = $('Paramètres pilote').first().json;
const r = $('Lire la réservation').first().json.reservation;
const T = $('Préparer la lecture').first().json.tarif;
const TI = $('Préparer la lecture').first().json.tarifs_indirects;
const o = $input.first().json || {};
const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const liberer = motif => [{ json: { valider: false, motif, requete: ETAT.preparerLiberation(p.contexte, r).requete } }];
if (o.error !== undefined) return liberer('erreur_conducteur');
if (typeof o.statut !== 'string' || o.statut === 'refus' || o.statut === 'appel_invalide' || o.statut === 'erreur') return liberer('conducteur_sans_reponse');
const rf = estObjet(o.reponse_fanzone) ? o.reponse_fanzone : {};
const reponse = typeof rf.reponse === 'string' && rf.reponse ? rf.reponse : (typeof rf.texte === 'string' ? rf.texte : '');
if (!reponse) return liberer('reponse_vide');
const jr = estObjet(o.journal) ? o.journal : {};
let inconnu = !Array.isArray(jr.appels);
const appels = [];
const positif = v => typeof v === 'number' && Number.isFinite(v) && v > 0;
const sansCache = v => v === null || v === undefined || v === 0;
// AV-GARDES §6.2 : coût d'un appel de compétence aux conditions A-1 à A-5 des gardes (« mesure » tient lieu de « jetons_mesures »,
// tarifs = ceux fournis au conducteur). Nombre : coût connu (0 sans appel de modèle) ; null : coût inconnu.
const coutCompetence = a => {
  if (/embedding/i.test(String(a.modele || ''))) return null;
  // erreur d'exécution de la copie : « appels_llm » = 0 sans modèle, alors qu'un appel a pu partir (§4.4).
  if (String(a.capacite || '').startsWith('calendrier.') && String(a.motif || '').startsWith('cc2_invalide')) return null;
  if ((a.appels_llm === 0 || a.appels_llm === undefined || a.appels_llm === null) && !a.modele) return 0;
  const t = estObjet(TI) && typeof a.modele === 'string' && a.modele !== '' && Object.prototype.hasOwnProperty.call(TI, a.modele) ? TI[a.modele] : null;
  const j = a.jetons;
  if (a.appels_llm !== 1 || a.modele_source !== 'competence' || a.mesure !== true || !estObjet(t) || !positif(t.entree) || !positif(t.sortie)
    || !estObjet(j) || !positif(j.entree) || !positif(j.sortie) || !sansCache(j.cache_lecture) || !sansCache(j.cache_ecriture)) return null;
  return (j.entree * t.entree + j.sortie * t.sortie) / 1e6;
};
// E-Z1 (QUAL-INT) : le conducteur marque « mesure » une réponse sans usage, jetons à 0 ; 0 jeton en entrée ou en sortie : coût inconnu, jamais 0.
const coutEtape = a => {
  const j = a.jetons || {};
  const ok = [j.entree, j.sortie].every(positif) && [j.cache_lecture, j.cache_ecriture].every(v => v === null || v === undefined || (typeof v === 'number' && v >= 0));
  if (a.mesure !== true || !ok) return null;
  return (j.entree * T.entree + (j.cache_lecture || 0) * T.cache_lu + (j.cache_ecriture || 0) * T.cache_ecrit + j.sortie * T.sortie) / 1e6;
};
// AV-GARDES §3 : chaque coût connu est porté une seule fois, par son entrée (appel et compétence) ; l'entrée « cout » ne porte que le marqueur.
// Ne vaut que pour un tour validé (un tour libéré n'écrit aucun journal).
for (const a of (Array.isArray(jr.appels) ? jr.appels : []).filter(estObjet)) {
  if (a.type !== 'etape' && a.type !== 'competence') continue;
  const c = a.type === 'etape' ? coutEtape(a) : coutCompetence(a);
  if (c === null) inconnu = true;
  const e = a.type === 'etape' ? { type: 'etape', capacite: a.etape, duree_ms: a.duree_ms } : { type: 'competence', capacite: a.capacite, statut: a.statut, duree_ms: a.duree_ms, appels_llm: a.appels_llm };
  appels.push(c === null ? e : { ...e, cout_usd: c });
}
// « journalReduit » garde 40 entrées, entrée « cout » comprise : au-delà, la somme conservée serait incomplète.
if (appels.length > 39) inconnu = true;
appels.unshift({ type: 'cout', cout_usd: 0, ...(inconnu ? { cout_inconnu: true } : {}) });
const v = ETAT.preparerValidation(p.contexte, r, { delta: o.delta, reponse,
  journal: { methode: jr.methode, domaine: (o.traces || {}).registre, ui_type: rf.type, moteur: 'openai', duree_ms: jr.duree_ms, appels } });
if (v.refus) return liberer(v.refus);
return [{ json: { valider: true, motif: null, reponse, requete: v.requete } }];
