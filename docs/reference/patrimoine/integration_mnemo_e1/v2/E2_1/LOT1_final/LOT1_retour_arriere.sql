-- NILS E2 — LOT 1 — RETOUR ARRIÈRE : définition d'origine, relevée par pg_get_viewdef le 27/11/2026 (EOS Recette).
-- Propriétaire postgres et ACL conservés par CREATE OR REPLACE. La vue est sans état.
create or replace view public.mnemo_v_tours as
 SELECT t.id,
    t.membre_id,
    t.cree_le,
    t.message,
    t.reponse,
    t.statut,
    t.fiche_id,
    t.session_id
   FROM nils_orch_tours t
     LEFT JOIN carnet_joueur j ON j.membre_id = t.membre_id AND j.fiche_id = t.fiche_id
  WHERE t.fiche_id IS NOT NULL AND COALESCE(t.masque_memoire, false) = false AND (j.oubli_avant IS NULL OR t.cree_le > j.oubli_avant);
-- Contrôle : count(*) = 54 ; ensemble d'ids = LOT1_ids_avant.txt ; relacl identique.
