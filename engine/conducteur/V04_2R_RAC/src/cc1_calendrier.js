// NILS — RAC-D4 partie A : construction du CC-1 du Calendrier (preparation/RACCORD/RAC-A1c.md §2 et §5 ; voies prudentes X-1, X-2, X-7).
// Module PUR, CommonJS, sans dépendance. Ne modifie jamais ses entrées. AUCUN nœud ne l'appelle : il prépare la future version d'« Appels » (absente du dépôt).
// X-1 : le « session_id » du CC-1 est la session d'IDENTITÉ (identite.session_fanzone). Le « session_id » conversationnel de la requête n'est jamais lu.
// X-2 : l'historique du Calendrier est transmis tel quel, 6 échanges au plus, tous domaines (v1 synthétique ; filtrage par domaine à concevoir avant donnée réelle).
// X-7 : aucun membre n'est écrit dans le CC-1, donc aucune valeur par défaut. « fanzone_uuid » : correspondance non établie, non écrit. Suffixe de fiche : non ajouté en v1.
'use strict';
const VERSION_CC1_CALENDRIER = 'nils.v04.cc1_calendrier@1';
const HISTORIQUE_MAX = 6;
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const refus = motif => ({ cc1: null, refus: { statut: 'refus', motif } });

// requete : demande transmise à « Appels » ({ identite, historique_calendrier, … }) ; appel : l'appel Calendrier choisi ({ parametres: { message } }).
// Rendu : { cc1, refus: null } ou { cc1: null, refus: { statut: 'refus', motif } }. Refus : AUCUN appel.
function construireCC1Calendrier(requete, appel) {
  try {
    const id = requete.identite;
    if (!isObj(id) || id.data_autorisee !== true || typeof id.session_fanzone !== 'string' || id.session_fanzone === '') return refus('identite_non_prouvee');
    const h = Array.isArray(requete.historique_calendrier) ? requete.historique_calendrier.slice(-HISTORIQUE_MAX) : [];
    return { cc1: {
      session_id: id.session_fanzone,
      joueur: { joueur_id: id.joueur_id ?? null },
      parametres: { message: appel.parametres.message },
      contexte: { historique_calendrier: JSON.parse(JSON.stringify(h)) }
    }, refus: null };
  } catch (e) { return refus('construction_impossible'); }
}

module.exports = { VERSION_CC1_CALENDRIER, HISTORIQUE_MAX, construireCC1Calendrier };
