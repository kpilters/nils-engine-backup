-- LOT 1 bis — mnemo_v_tours : exclusion des anciennes fixtures R2, R2G et FICHE-CORE (40 -> 0 tour visible). NON APPLIQUÉ.
-- Prérequis (tous requis) : lots 2a, 2b, 2d appliqués ; AUCUNE fixture SYNTH-E2 persistante (elles sont déposées APRÈS ce lot, pour conserver la preuve 40 → 0) ; confirmation de Kris que R2/R2G ne sont plus rejoués (faite le 27/11) ;
-- GO distinct de Kris. Aucune donnée touchée : seules des lignes de la vue disparaissent ; tours, carnets, journaux, registre, qualifications restent intacts (preuves conservées).
-- Définition = lot 1 (inchangée, même ordre de colonnes) + huit critères COALESCE-protégés supplémentaires.
create or replace view public.mnemo_v_tours as
 SELECT t.id, t.membre_id, t.cree_le, t.message, t.reponse, t.statut, t.fiche_id, t.session_id
   FROM nils_orch_tours t LEFT JOIN carnet_joueur j ON j.membre_id = t.membre_id AND j.fiche_id = t.fiche_id
  WHERE t.fiche_id IS NOT NULL AND COALESCE(t.masque_memoire, false) = false AND (j.oubli_avant IS NULL OR t.cree_le > j.oubli_avant)
    AND COALESCE(NOT (t.id BETWEEN 9100001 AND 9100099), true) AND COALESCE(t.session_id !~* '^s-e1-', true)
    AND COALESCE(t.membre_id !~* '^synth-e1-', true) AND COALESCE(t.fiche_id !~* '^synth-e1-', true)
    AND COALESCE(t.session_id !~* '^synth-e1-', true)
    -- lot 1 bis
    AND COALESCE(NOT (t.id BETWEEN 41 AND 88), true)
    AND COALESCE(NOT (t.id BETWEEN 9000001 AND 9000099), true)
    AND COALESCE(t.membre_id !~* '^synth-mem-r2', true)
    AND COALESCE(t.membre_id !~* '^synth-core-mem-', true)
    AND COALESCE(t.fiche_id !~* '^synth-fiche-', true)
    AND COALESCE(t.fiche_id !~* '^fiche-core-', true)
    AND COALESCE(t.session_id !~* '^synth-mem-r2', true)
    AND COALESCE(t.session_id !~* '^synth-core-mem-', true);
