// NILS — INT-D1 / INT-D2 : données INVENTÉES (fixture: true). Aucun identifiant réel, aucun nom de personne, aucune donnée réelle.
// Calendrier : « calendrierSansMembre » et « calendrierPerimetre » suivent la forme établie par INT-C1 §1 (aucun membre rendu), valeurs inventées.
// Les autres formes métier sont supposées, jamais constatées ; « calendrierInvente » (porteur d'un membre) ne sert qu'aux chemins de contrôle d'un membre rendu.
'use strict';
const COMPTE = '00000000-0000-4000-8000-0000000000f1';
const AUTRE = '00000000-0000-4000-8000-0000000000f2';
const MEMBRE_EOS = 'membre-invente-01';
const SENTINELLE = 'SENTINELLE-MESSAGE-7Q2X';

const identite = o => ({ fixture: true, mode: 'compte_pilote', compte: COMPTE, session_fanzone: 'fz-' + COMPTE, joueur_id: null, membre_eos: MEMBRE_EOS,
  data_autorisee: true, verifiee_par: 'double_du_banc', ...(o || {}) });

// Élément brut tel que le rendrait un nœud Postgres : { r: <jsonb de consulter> } ou { error } / { message }.
const brutOk = (fonction, resultat, mode = 'L') => ({ fixture: true, r: { ok: true, fonction, mode, resultat } });
const brutRefus = (fonction, erreur, message) => ({ fixture: true, r: { ok: false, fonction, erreur, ...(message ? { message } : {}) } });
const calendrierInvente = (membre = COMPTE) => ({ fixture: true, total: 1, filtres: { membre }, epreuves: [{ nom: 'Trophée inventé', date: '2099-01-01' }] });
// INT-C1 §1, sans « perimetre » : bloc fédéral à la racine.
const calendrierSansMembre = () => ({ statut: 'ok', total: 1, categorie_filtre: null, deja_jouees: 0, facettes: {},
  epreuves: [{ nom: 'Trophée inventé', date_debut: '2099-01-01', date_fin: '2099-01-02', golf: 'Golf Fictif' }],
  derniere_edition: null, autres_familles: null, fenetre: { du: '2099-01-01', au: '2099-01-31' }, couverture_jusqu_au: '2099-06-30', hors_couverture: false, filtres: {} });
// INT-C1 §1, avec « perimetre » : blocs et « contexte ».
const calendrierPerimetre = () => ({ statut: 'ok', perimetre: 'club',
  club: { statut: 'ok', golf: { nom: 'Golf Fictif' }, total: 1, competitions: [{ nom: 'Coupe inventée', date_debut: '2099-01-01', date_fin: '2099-01-01', golf: 'Golf Fictif' }],
    repartition: {}, facettes: {}, contacts_golfs: [], fenetre: { du: '2099-01-01', au: '2099-01-31' }, couverture: {}, filtres: {} },
  contexte: { club: 'Golf Fictif', club_connu: true, a_une_fiche: true, ligue: 'Ligue inventée' } });

// vecteur inventé, déterministe
const vecteur = (n, decimales) => Array.from({ length: n }, (_, i) => { const x = Math.sin(i + 1) / 7; return decimales === undefined ? x : Number(x.toFixed(decimales)); });

// Catalogue du paquet CORE (migration 01, l. 158-163 ; migration 02, l. 156-157).
const CATALOGUE = {
  fanzone: ['calendrier', 'analyse_carte', 'referentiels', 'mes_fiches', 'merite_contexte', 'index_joue', 'index_par_mois', 'index_par_type', 'classements',
    'points_merite', 'mes_tournois', 'mes_tournois_bilan', 'evolution', 'evolution_parties', 'forme_moment', 'analyse_epreuve', 'aller_retour_tournoi',
    'gros_trous', 'cout_gros_trous', 'tour1_tour2', 'ou_je_perds', 'repere_index', 'referentiel_carte_score', 'dossier_epreuve', 'lecture_contexte',
    'merite', 'requete', 'dossier', 'carte_tour', 'records', 'repartition_scores', 'zone_score', 'lecture_index', 'trajet_index', 'dossier_joueur'],
  eos: ['conseil_referentiel', 'kg_consulter', 'kg_apparier', 'kg_graphe_actif', 'conseil_contenus']
};

module.exports = { COMPTE, AUTRE, MEMBRE_EOS, SENTINELLE, identite, brutOk, brutRefus, calendrierInvente, calendrierSansMembre, calendrierPerimetre, vecteur, CATALOGUE };
