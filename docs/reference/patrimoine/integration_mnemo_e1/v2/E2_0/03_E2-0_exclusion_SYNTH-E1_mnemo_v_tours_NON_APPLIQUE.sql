-- ============================================================================
-- NILS E2-0 / Livrable 3 — Exclusion de SYNTH-E1 de la vue de consolidation
-- STATUT : PROJET, NON APPLIQUÉ, NON EXÉCUTÉ. À soumettre à SECURITY.
-- Base visée : EOS Recette. Aucune exécution sans GO distinct. Aucune nuit Mnémo avant preuve.
--
-- RELEVÉ DU 27/11/2026 (lecture seule, sur l'objet réel) :
--   public.mnemo_v_tours : propriétaire postgres, reloptions NULL, SELECT accordé à
--   mnemo_lecture et mnemo_ecriture (et droits complets à postgres et service_role).
--   Définition actuelle : filtre seulement fiche_id non nul, masque_memoire faux,
--   et oubli_avant. AUCUNE exclusion de SYNTH-E1.
--   Lignes visibles : 54, dont
--     14 tours E1 (9100001 à 9100018) pour les membres SYNTH-E1-A et SYNTH-E1-B
--         (15 tours E1 existent ; 1 est déjà hors vue : fiche nulle ou masqué),
--      8 tours FICHE-CORE (9000001 à 9000008),
--     30 tours SYNTH-FICHE (essais R2, R2G, SECURITY, ids 41 à 88),
--      2 autres (ids 44 et 76).
--   Les 14 tours E1 sont donc consolidables par une nuit Mnémo dès aujourd'hui.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- A. Vue corrigée : mêmes colonnes, même ordre, mêmes droits (CREATE OR REPLACE VIEW
--    conserve propriétaire et privilèges). Ajout d'une exclusion explicite.
--    Trois critères indépendants, pour ne pas dépendre d'un seul nom :
--      - plage d'identifiants réservée aux fixtures E1 ;
--      - sessions dont le nom commence par s-e1- ;
--      - membres, fiches ou sessions portant le préfixe SYNTH-E1 (insensible à la casse).
--    Les comptes d'E2 (SYNTH-E2-*) ne sont PAS exclus.
-- ---------------------------------------------------------------------------
create or replace view public.mnemo_v_tours as
 select t.id,
        t.membre_id,
        t.cree_le,
        t.message,
        t.reponse,
        t.statut,
        t.fiche_id,
        t.session_id
   from public.nils_orch_tours t
   left join public.carnet_joueur j
          on j.membre_id = t.membre_id and j.fiche_id = t.fiche_id
  where t.fiche_id is not null
    and coalesce(t.masque_memoire, false) = false
    and (j.oubli_avant is null or t.cree_le > j.oubli_avant)
    and not (t.id between 9100001 and 9100099)
    and t.session_id !~* '^s-e1-'
    and t.membre_id  !~* '^synth-e1-'
    and t.fiche_id   !~* '^synth-e1-'
    and t.session_id !~* '^synth-e1-';

-- NOTE de forme : la définition réelle est lue dans pg_get_viewdef ; avant exécution,
-- comparer la sortie de pg_get_viewdef à ce texte (colonnes, ordre, jointure) et
-- produire un DIFF.

-- ---------------------------------------------------------------------------
-- B. Preuve à produire après application (lecture seule, sous le login de nuit R2-12)
--    Attendu : 0 ligne E1 visible ; total = 54 - 14 = 40 (si rien d'autre n'a bougé).
-- ---------------------------------------------------------------------------
-- select count(*) as e1_visibles
--   from public.mnemo_v_tours
--  where id between 9100001 and 9100099
--     or session_id ~* '^s-e1-' or membre_id ~* '^synth-e1-' or fiche_id ~* '^synth-e1-';
-- select count(*) as total_vue from public.mnemo_v_tours;
-- Les mêmes comptages sous les logins mnemo_lecture, mnemo_ecriture et mnemo_nuit
-- (nombre de lignes VISIBLES, pas seulement le privilège).

-- ---------------------------------------------------------------------------
-- C. Effets à vérifier avant application
--    1. carnet_lire_pour_tour lit nils_orch_tours directement, pas cette vue : le banc E1
--       (lecture) n'est pas affecté. À confirmer par un test hors modèle.
--    2. E1-13 v2 : la définition de la vue n'est pas dans les dix indicateurs connus ;
--       les droits (acl_tables) doivent rester égaux. Rejouer E1-13 avant et après.
--    3. Les 38 tours d'essais R2 / R2G / FICHE-CORE restent visibles : ils ont déjà été
--       consolidés par les nuits R2G. DÉCISION À PRENDRE (SECURITY et Kris) : les exclure
--       aussi, ou les garder tels quels. Je ne les exclus pas ici (hors demande).
--    4. Limite : une exclusion par motif de nom dépend de la discipline de nommage.
--       Alternative plus robuste, plus lourde : colonne ou table d'exclusion
--       (exclu_consolidation) posée à la création du tour. Non retenue à ce stade.
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- D. Retour arrière : recréer la vue avec la définition actuelle
-- ---------------------------------------------------------------------------
-- create or replace view public.mnemo_v_tours as
--  select t.id, t.membre_id, t.cree_le, t.message, t.reponse, t.statut, t.fiche_id, t.session_id
--    from (public.nils_orch_tours t
--          left join public.carnet_joueur j on ((j.membre_id = t.membre_id) and (j.fiche_id = t.fiche_id)))
--   where ((t.fiche_id is not null) and (coalesce(t.masque_memoire, false) = false)
--          and ((j.oubli_avant is null) or (t.cree_le > j.oubli_avant)));
