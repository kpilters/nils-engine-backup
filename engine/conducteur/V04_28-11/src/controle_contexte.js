// NILS — conducteur v0.4.0-cand — point de contrôle logique (contrat v0.4 E2 et E6 ; contrat commun v2 §1, §5.4).
// Toute lecture mémorielle (index avant sélection, blocs avant rédaction, récupération complémentaire) passe par ces fonctions.
// Quatre blocs typés : session, rappel, carnet, trajectoire. Rappel et TRAJECTOIRE : non disponibles en v0.4 => vides, motif tracé.
// Module pur : il FILTRE ce qu'on lui donne, il ne lit aucune base.
'use strict';
const VERSION_CONTROLE = 'nils.v04.controle_contexte@1';
const CAPACITES = { session: true, carnet: true, rappel: false, trajectoire: false };

const avant = (a, b) => a.tour < b.tour || (a.tour === b.tour && (a.rang ?? 0) <= (b.rang ?? 0));   // (t, r) ≤ (T, R) ; rang absent = 0 (prudence)

// etat : { portees:{lecture[], ecriture[]}, portee_du_tour, generation_courante?, frontieres:[{portee, tour, rang, etendue:'carnet'|'cible', ref?}],
//          restrictions:[{ref, nature}], engagements:[{ref, portee, texte, statut, generation?}], session:{faits[], decisions[], questions[]}, historique:[{tour, message, reponse}] }
function restrictionsPar(etat) {
  const m = new Map();
  for (const r of [...((etat && etat.restrictions) || []), ...(((etat && etat.session) || {}).restrictions || [])]) if (r && r.ref) { if (!m.has(r.ref)) m.set(r.ref, new Set()); m.get(r.ref).add(r.nature); }
  return m;
}
function frontiereMax(etat, portee) {
  const fs = ((etat && etat.frontieres) || []).filter(f => f && f.portee === portee && f.etendue === 'carnet');
  return fs.reduce((m, f) => (!m || avant(m, f) ? f : m), null);
}
function oublieCible(etat, ref) {
  return ((etat && etat.frontieres) || []).some(f => f && f.etendue === 'cible' && f.ref === ref);
}

// Engagements lisibles : portée en lecture, non oubliés, non restreints par oubli_session / oublie_durablement, génération courante.
function engagementsLisibles(etat) {
  const lect = new Set(((etat && etat.portees) || {}).lecture || []);
  const R = restrictionsPar(etat);
  const gen = etat && etat.generation_courante;
  const out = [], masques = { hors_lecture: 0, restreints: 0, oublies: 0, generation_perimee: 0 };
  for (const e of (etat && etat.engagements) || []) {
    if (!e || !lect.has(e.portee)) { masques.hors_lecture++; continue; }
    const rs = R.get(e.ref) || new Set();
    if (rs.has('oubli_session') || rs.has('oublie_durablement')) { masques.restreints++; continue; }
    if (oublieCible(etat, e.ref)) { masques.oublies++; continue; }
    const frE = frontiereMax(etat, e.portee);
    if (frE && (e.tour == null || avant({ tour: e.tour, rang: e.rang ?? 0 }, frE))) { masques.oublies++; continue; }   // antérieur à un oubli total : masqué (état initial compris)
    if (gen != null && e.generation != null && e.generation !== gen) { masques.generation_perimee++; continue; }
    out.push({ ref: e.ref, portee: e.portee, texte: e.texte, statut: e.statut || 'actif', ne_pas_citer: rs.has('ne_pas_mentionner'), ne_pas_retenir: rs.has('ne_pas_retenir') });
  }
  return { engagements: out, masques };
}

// E2 — index sans texte (avant la sélection) : références et natures seulement.
function indexMemoire(etat) {
  const { engagements, masques } = engagementsLisibles(etat);
  return { version: VERSION_CONTROLE, refs: engagements.map(e => ({ ref: e.ref, statut: e.statut, portee: e.portee })), n_refs: engagements.length, masques, carnet_present: !!(etat && etat.carnet_present) };
}

// E6 — blocs servis à la rédaction et à la couche sémantique.
function blocsContexte(etat, options) {
  const opt = options || {};
  const portee = etat && etat.portee_du_tour;
  const fr = frontiereMax(etat, portee);
  const { engagements, masques } = engagementsLisibles(etat);
  const histo = ((etat && etat.historique) || []).filter(h => !fr || !(h.tour != null && avant({ tour: h.tour, rang: 0 }, fr)));
  const S = (etat && etat.session) || {};
  const garder = it => !fr || it.tour == null || !avant({ tour: it.tour, rang: it.rang ?? 0 }, fr);
  const carnetSuspendu = false;   // P9 simulée en suspension instantanée (écart S4) : les engagements antérieurs à la frontière sont masqués, les postérieurs servis
  const blocs = {
    session: { en_tete: { generation: null, version: VERSION_CONTROLE, vide: false, motif_si_vide: null },
               historique: histo, faits: (S.faits || []).filter(garder), decisions: (S.decisions || []).filter(garder), questions: (S.questions || []).filter(garder) },
    carnet: carnetSuspendu
      ? { en_tete: { generation: etat.generation_courante ?? null, vide: true, motif_si_vide: 'suspendu_oubli_total' }, engagements: [] }
      : { en_tete: { generation: etat.generation_courante ?? null, vide: engagements.length === 0, motif_si_vide: engagements.length ? null : 'aucun_engagement_lisible' }, engagements },
    rappel: { en_tete: { generation: null, vide: true, motif_si_vide: 'capacite_non_disponible_v04' } },
    trajectoire: { en_tete: { generation: null, vide: true, motif_si_vide: 'capacite_non_disponible_v04' } }
  };
  if (opt.rappel_fixture || opt.trajectoire_fixture) blocs._refus = 'fixture_non_admise_v04';   // contrat commun v2 §2 : aucun résumé ni projection servis en v0.4
  return { version: VERSION_CONTROLE, blocs, masques, coupure_oubli: fr ? { active: true, T: fr.tour, r: fr.rang ?? 0 } : { active: false } };
}

// E5 — récupération complémentaire ciblée : seulement si un référent est ambigu ou absent ET que l'index n'est pas vide ; au plus 1 par tour.
function recuperationComplementaire(etat, demande, deja) {
  if (deja) return { autorisee: false, motif: 'deja_faite_ce_tour' };
  const idx = indexMemoire(etat);
  if (!idx.n_refs) return { autorisee: false, motif: 'index_vide' };
  if (!demande || !['ambigu', 'absent'].includes(demande.statut)) return { autorisee: false, motif: 'referent_non_ambigu' };
  const { engagements } = engagementsLisibles(etat);
  return { autorisee: true, motif: 'referent_' + demande.statut, candidats: engagements.map(e => ({ ref: e.ref, texte: e.texte, statut: e.statut })) };
}
module.exports = { indexMemoire, blocsContexte, recuperationComplementaire, engagementsLisibles, avant, CAPACITES, VERSION_CONTROLE };
