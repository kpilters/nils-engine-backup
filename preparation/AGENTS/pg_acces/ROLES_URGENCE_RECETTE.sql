-- ROLES_URGENCE_RECETTE.sql : arret d'urgence des roles de POSEIDON (SEC-NE-27 R7). A executer par Kris, en tant que postgres, dans le projet de RECETTE concerne
-- (EOS ou FanZone ; le meme fichier sert aux deux). Les roles ne peuvent plus se connecter et leurs sessions en cours sont terminees. Rien n'est supprime.
-- Pour reactiver : ALTER ROLE nils_poseidon_lecture LOGIN; et ALTER ROLE nils_poseidon_ecriture LOGIN;
BEGIN;

DO $nils_r1$
BEGIN
  IF pg_catalog.to_regclass('public.nils_environnement_recette') IS NULL THEN
    RAISE EXCEPTION 'R1 : public.nils_environnement_recette est absent : ce n est pas un projet de recette. Arret, rien n a ete modifie.';
  END IF;
END
$nils_r1$;

ALTER ROLE nils_poseidon_lecture NOLOGIN;
ALTER ROLE nils_poseidon_ecriture NOLOGIN;
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename IN ('nils_poseidon_lecture', 'nils_poseidon_ecriture') AND pid <> pg_backend_pid();

COMMIT;
