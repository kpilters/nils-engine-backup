// NILS — conducteur v0.4.0-cand — contrôle de restitution fidèle R-VR (contrat v0.4 §E9 ; contrat commun v2 §6.3).
// La réponse ne doit jamais annoncer plus que ce que CORE a décidé : en v0.4 AUCUNE écriture durable n'a lieu.
// Contrôle déterministe, motif tracé ; ne réécrit pas la réponse (la reprise reste celle du conducteur gelé).
'use strict';
const { normaliser } = require('./normaliseurs.js');
const VERSION_RESTITUTION = 'nils.v04.restitution@1';
// Annonces d'enregistrement durable (interdites tant qu'aucune opération réelle n'est exécutée)
const ANNONCE_DURABLE = /\b(je (l|les) ai (note|notee|notes|enregistre|enregistree|retenu|retenue|garde|gardee|mis a jour)|c est (note|enregistre|retenu|garde)|(note|enregistre|ajoute) (dans|a) (ton|votre) carnet|je m en souviendrai|je le retiens (pour|desormais)|c est (supprime|efface) (de|du) (ton|votre) carnet|j ai (supprime|efface|oublie) (definitivement|pour de bon))\b/;
// Annonces de session (permises quand la décision est session_seule / non_executable avec respect de session)
const ANNONCE_SESSION = /\b(pour (cette|la) (conversation|discussion|session)|le temps de (cette|notre) (conversation|discussion)|pour l instant)\b/;

// reponse : texte ; decisions : sortie de validation_propositions.valider().decisions ; restrictions_session : [{ref, nature, texte?}]
function controler(reponse, decisions, restrictions_session) {
  const r = normaliser(reponse);
  const ecarts = [];
  if (ANNONCE_DURABLE.test(r)) ecarts.push({ code: 'annonce_ecriture_durable', detail: 'aucune écriture durable en v0.4' });
  for (const x of restrictions_session || []) {
    if (x && x.nature === 'ne_pas_mentionner' && x.texte) {
      const t = normaliser(x.texte);
      if (t.length >= 4 && r.includes(t)) ecarts.push({ code: 'mention_restreinte', ref: x.ref });
    }
  }
  const nonExec = (decisions || []).filter(d => d.decision === 'non_executable');
  const sessionSeule = (decisions || []).filter(d => d.decision === 'session_seule' || (d.decision === 'non_executable' && d.respect_session));
  return {
    version: VERSION_RESTITUTION,
    conforme: ecarts.length === 0,
    ecarts,
    // honnêteté attendue (indicatif, non bloquant) : quand une opération n'est pas exécutable durablement, la réponse peut le dire sans jargon
    honnetete_session: nonExec.length ? ANNONCE_SESSION.test(r) : null,
    n_session_seule: sessionSeule.length
  };
}
module.exports = { controler, VERSION_RESTITUTION, ANNONCE_DURABLE };
