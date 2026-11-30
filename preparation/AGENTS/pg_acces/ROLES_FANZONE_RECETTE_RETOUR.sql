-- ROLES_FANZONE_RECETTE_RETOUR.sql : retour arriere de ROLES_FANZONE_RECETTE.sql (SEC-NE-27 R7). A executer par Kris, en tant que postgres, sur FANZONE RECETTE seulement.
-- Les objets crees par nils_poseidon_ecriture passent a postgres (REASSIGN), puis tous les droits des deux roles sont retires et les roles supprimes.
-- Si REASSIGN OWNED est refuse (droit insuffisant sur le role source), c'est une limite connue de PostgreSQL 16 sur Supabase : voir la fiche de seance.
BEGIN;

DO $nils_r1$
BEGIN
  IF pg_catalog.to_regclass('public.nils_environnement_recette') IS NULL THEN
    RAISE EXCEPTION 'R1 : public.nils_environnement_recette est absent : ce n est pas un projet de recette. Arret, rien n a ete modifie.';
  END IF;
END
$nils_r1$;

REASSIGN OWNED BY nils_poseidon_ecriture TO postgres;
DROP OWNED BY nils_poseidon_ecriture;
DROP OWNED BY nils_poseidon_lecture;
DROP ROLE nils_poseidon_ecriture;
DROP ROLE nils_poseidon_lecture;

COMMIT;
