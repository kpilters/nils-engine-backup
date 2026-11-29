-- TESTS LOT 2 — NON EXÉCUTÉS. À lancer uniquement après validation SECURITY, en transaction ANNULÉE, sous fixtures SYNTH-E2 (jamais R2/R2G).
-- Chaque bloc : begin; <application du sous-lot>; <scénario>; <assertions>; rollback;
-- Les identifiants (:membre, :fiche, :tour_ancien, :tour_recent, :emp) sont ceux des fixtures SYNTH-E2 que MEMORY insérera (nommage déposé 27/11).

-- (scénarios exécutables : voir LOT2a_2d_TESTS_EXECUTABLES…sql ; les lignes ci-dessous restent le plan d ensemble)
-- T2a-1 (N-1) frontière préservée sur rejeu ancien : registre ligne:<emp> avec oubli_tour_id = :tour_recent ; appeler nils_ordre_ligne_oubli(:membre,:fiche,:emp,:tour_ancien) avec demande_oubli valide sur :tour_ancien
--        attendu : retour 'absente' ; oubli_tour_id / oubli_op / maj_le INCHANGÉS (comparer avant/après).
-- T2a-2 aucune qualification : retour 'absente', registre inchangé (avant : frontière effacée).
-- T2a-3 tour inconnu / autre membre / autre fiche / empreinte invalide : 'absente', registre inchangé.
-- T2a-4 chemin normal : demande_oubli valide, ordre supérieur : 'inscrite', frontière posée (oubli_tour_id = tour).
-- T2a-5 doublon d'un rejeu identique : 'inscrite' (comportement inchangé).
-- T2a-6 carnet_oublier_ligne (9 args) de bout en bout : ligne retirée, carnet_oublis inséré, journal frontiere = 'absente' SANS effacement de frontière ; ligne non réadmise (carnet_consolider refuse ; nils_ordre_ligne_verifier refuse).

-- T2b-1 begin read only; set local role mnemo_nuit; select public.carnet_oublier(:membre,:fiche,null,null); -> permission denied ; aucune écriture.
-- T2b-2 has_function_privilege('mnemo_nuit', carnet_oublier(...), 'EXECUTE') = false ; pour carnet_oublier_ligne(9 args), carnet_consolider(10 args) = true.
-- T2b-3 proacl carnet_oublier = {mnemo_carnet_proprietaire=X/..., service_role=X/...}.
-- T2b-4 service_role conserve l'EXECUTE (hors périmètre).

-- T2c-1 oubli par clés [k1] puis objectif_declarer(:membre,:fiche,'k1',...) : exception engagement_oublie_non_redeclarable ; engagements et carnet_engagement_cles inchangés.
-- T2c-2 oubli sans clés (tout) : tombstones pour toutes les clés existantes ; rejeu de chacune refusé.
-- T2c-3 clé jamais oubliée : objectif_declarer fonctionne comme avant (true, version+1).
-- T2c-4 appel direct sous service_role (set local role service_role) : même refus.
-- T2c-5 INSERT direct dans carnet_engagement_cles sous owner : même refus (trigger).
-- T2c-6 autre fiche / autre membre avec la même clé : non bloqué (portée exacte couple membre+fiche, pas d'élargissement au compte).
-- T2c-7 effet de bord : carnet_oublier ciblé renvoie le même entier qu'avant ; journal inchangé dans sa forme.

-- T2d-1 delete from nils_orch_tours where id = :tour_avec_demande_oubli : exception tour_porteur_demande_oubli_non_supprimable ; qualification toujours présente.
-- T2d-2 tour sans demande_oubli (qualification 'declaration' ou aucune) : suppression et cascade comme avant.
-- T2d-3 tour avec demande_oubli d'un membre présent dans nils_comptes_supprimes : suppression autorisée.
-- T2d-4 cascade depuis la suppression d'un autre tour : inchangée.

-- Preuves communes avant/après chaque sous-lot : SQL_E1-13 v2 (dix egal_*), 57 tours / seq 88 / 40 lignes mnemo_v_tours (md5 28b9f1ec…6c7e) inchangés.
