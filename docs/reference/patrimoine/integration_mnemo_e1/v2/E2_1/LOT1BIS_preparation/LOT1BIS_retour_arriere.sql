-- Retour arrière lot 1 bis = définition du lot 1 appliquée le 27/11/2026 (40 tours visibles).
create or replace view public.mnemo_v_tours as
 SELECT t.id, t.membre_id, t.cree_le, t.message, t.reponse, t.statut, t.fiche_id, t.session_id
   FROM nils_orch_tours t LEFT JOIN carnet_joueur j ON j.membre_id = t.membre_id AND j.fiche_id = t.fiche_id
  WHERE t.fiche_id IS NOT NULL AND COALESCE(t.masque_memoire, false) = false AND (j.oubli_avant IS NULL OR t.cree_le > j.oubli_avant)
    AND COALESCE(NOT (t.id BETWEEN 9100001 AND 9100099), true) AND COALESCE(t.session_id !~* '^s-e1-', true)
    AND COALESCE(t.membre_id !~* '^synth-e1-', true) AND COALESCE(t.fiche_id !~* '^synth-e1-', true)
    AND COALESCE(t.session_id !~* '^synth-e1-', true);
