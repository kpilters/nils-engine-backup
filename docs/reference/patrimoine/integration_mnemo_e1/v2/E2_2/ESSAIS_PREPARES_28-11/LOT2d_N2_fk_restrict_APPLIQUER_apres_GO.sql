-- LOT 2d (N-2) — clé étrangère des qualifications en ON DELETE RESTRICT (solution SECURITY du 27/11). NON APPLIQUÉ.
-- À exécuter SOUS postgres (propriétaire de nils_orch_tours ; nils_ordre_proprietaire n'a pas REFERENCES). Aucune nuit en cours. Aucun trigger.
-- Effet : supprimer un tour portant une qualification échoue visiblement ; aucune donnée, droit ou colonne modifié (3 lignes concernées).
begin;
set local lock_timeout = '3s';
alter table public.nils_tour_qualification drop constraint nils_tour_qualification_tour_id_fkey;
alter table public.nils_tour_qualification add constraint nils_tour_qualification_tour_id_fkey
  foreign key (tour_id) references public.nils_orch_tours(id) on delete restrict;
commit;
