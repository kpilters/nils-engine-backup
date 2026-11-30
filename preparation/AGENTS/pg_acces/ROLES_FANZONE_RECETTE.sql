-- ROLES_FANZONE_RECETTE.sql : roles PostgreSQL de POSEIDON pour FANZONE RECETTE (mission PG-ACCES, SEC-NE-27 R1 a R8, decision D-112).
-- A executer par Kris, dans l'editeur SQL du projet FanZone de RECETTE, en tant que postgres. Il s'arrete de lui-meme hors recette (R1).
-- Aucun mot de passe dans ce fichier : il est pose ensuite par les instructions ALTER ROLE du script pg_acces_preparer.ps1 (P18).
-- Relancer ce fichier sur un projet qui a deja les roles echoue (CREATE ROLE) : lancer d'abord ROLES_FANZONE_RECETTE_RETOUR.sql.
-- Echeance VALID UNTIL : une seule date, 2027-02-28 23:59:59+00 (N2 de SEC-NE-27b) ; la cle n8n expire a cette date au plus tard.
-- Les listes de schemas et de tables ci-dessous sont EXPLICITES (R5, R6) ; un schema ou une table absent est ignore avec un NOTICE.
-- S1 (SEC-NE-27b) : aucun CREATE sur public ; le seul schema de creation est nils_m, cree ici (appartient a postgres) s'il n'existe pas.
-- S2 : les fonctions creees par le role d'ecriture n'ont pas d'EXECUTE par defaut pour PUBLIC. S3 : l'ecriture ne porte que sur des tables de base (relkind r ou p).
-- Limite : une table avec RLS activee et sans politique pour ces roles s'affiche vide pour eux (ils ne contournent pas la RLS).

BEGIN;

-- R1 : garde. Ce fichier ne peut pas s'appliquer en production ni sur l'autre projet.
DO $nils_r1$
BEGIN
  IF pg_catalog.to_regclass('public.nils_environnement_recette') IS NULL THEN
    RAISE EXCEPTION 'R1 : public.nils_environnement_recette est absent : ce n est pas un projet de recette. Arret, rien n a ete modifie.';
  END IF;
  IF pg_catalog.to_regclass('public.nils_lecture_contexte') IS NULL OR pg_catalog.to_regclass('supervision.ia_tarifs') IS NOT NULL THEN
    RAISE EXCEPTION 'R1 : ce projet n a pas l identite de FanZone (public.nils_lecture_contexte present, supervision.ia_tarifs absent). Arret.';
  END IF;
END
$nils_r1$;

-- R2 : creation des roles, sans mot de passe, sans attribut dangereux, avec echeance.
CREATE ROLE nils_poseidon_lecture LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 3 VALID UNTIL '2027-02-28 23:59:59+00';
CREATE ROLE nils_poseidon_ecriture LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 3 VALID UNTIL '2027-02-28 23:59:59+00';

-- R4 : delais au niveau du role ; lecture seule par defaut pour le role de lecture.
ALTER ROLE nils_poseidon_lecture SET statement_timeout = '60s';
ALTER ROLE nils_poseidon_lecture SET lock_timeout = '5s';
ALTER ROLE nils_poseidon_lecture SET idle_in_transaction_session_timeout = '60s';
ALTER ROLE nils_poseidon_lecture SET default_transaction_read_only = on;
ALTER ROLE nils_poseidon_ecriture SET statement_timeout = '300s';
ALTER ROLE nils_poseidon_ecriture SET lock_timeout = '5s';
ALTER ROLE nils_poseidon_ecriture SET idle_in_transaction_session_timeout = '60s';

-- S1 : schema de creation dedie du role d'ecriture (appartient a postgres ; le role n'y a que USAGE et CREATE, accordes plus bas).
CREATE SCHEMA IF NOT EXISTS nils_m AUTHORIZATION postgres;

-- R5 : lecture sur une liste explicite de schemas de travail (inventaire ENG-04) ; privileges par defaut pour les tables futures.
-- R6 : les droits de lecture, plus CREATE sur les schemas ou des objets sont crees, plus INSERT, UPDATE, DELETE sur les tables synthetiques listees.
DO $nils_r5$
DECLARE
  v_schema text;
  v_tables text;
  v_schemas_lecture text[] := ARRAY['public', 'supervision', 'analytics', 'resultats', 'fanzone', 'club', 'merite', 'nils_m'];
  v_schemas_creation text[] := ARRAY['nils_m'];
  v_tables_synthetiques text[] := ARRAY['public.nils_lecture_contexte'];
BEGIN
  FOREACH v_schema IN ARRAY v_schemas_lecture LOOP
    IF pg_catalog.to_regnamespace(v_schema) IS NULL THEN
      RAISE NOTICE 'R5 : schema % absent, ignore', v_schema;
      CONTINUE;
    END IF;
    EXECUTE format('GRANT USAGE ON SCHEMA %I TO nils_poseidon_lecture, nils_poseidon_ecriture', v_schema);
    EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA %I TO nils_poseidon_lecture, nils_poseidon_ecriture', v_schema);
    EXECUTE format('ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA %I GRANT SELECT ON TABLES TO nils_poseidon_lecture, nils_poseidon_ecriture', v_schema);
    BEGIN
      EXECUTE format('ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture IN SCHEMA %I GRANT SELECT ON TABLES TO nils_poseidon_lecture', v_schema);
    EXCEPTION WHEN insufficient_privilege THEN
      RAISE WARNING 'R5 : privileges par defaut du role d ecriture non poses pour le schema % (droit insuffisant). A traiter avant la premiere migration.', v_schema;
    END;
  END LOOP;
  -- S2 : pas d'EXECUTE par defaut pour PUBLIC sur les fonctions creees par le role d'ecriture.
  BEGIN
    EXECUTE 'ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC';
  EXCEPTION WHEN insufficient_privilege THEN
    RAISE WARNING 'R6 : EXECUTE par defaut non retire pour le role d ecriture. Migration M-00 obligatoire avant toute autre.';
  END;
  FOREACH v_schema IN ARRAY v_schemas_creation LOOP
    IF pg_catalog.to_regnamespace(v_schema) IS NULL THEN
      RAISE NOTICE 'R6 : schema % absent, ignore', v_schema;
      CONTINUE;
    END IF;
    EXECUTE format('GRANT CREATE ON SCHEMA %I TO nils_poseidon_ecriture', v_schema);
    EXECUTE format('GRANT USAGE ON ALL SEQUENCES IN SCHEMA %I TO nils_poseidon_ecriture', v_schema);
  END LOOP;
  FOREACH v_tables IN ARRAY v_tables_synthetiques LOOP
    -- S3 : table de base seulement (une vue modifiable ecrirait dans sa table sous-jacente avec les droits de son proprietaire).
    IF pg_catalog.to_regclass(v_tables) IS NULL
       OR (SELECT c.relkind FROM pg_catalog.pg_class c WHERE c.oid = pg_catalog.to_regclass(v_tables)) NOT IN ('r', 'p') THEN
      RAISE NOTICE 'R6 : % absente ou n est pas une table de base, ignoree', v_tables;
      CONTINUE;
    END IF;
    EXECUTE format('GRANT INSERT, UPDATE, DELETE ON TABLE %s TO nils_poseidon_ecriture', v_tables);
  END LOOP;
END
$nils_r5$;

-- R5 : aucun droit sur les schemas techniques (retrait explicite de tout droit direct, sans effet s'il n'y en a pas).
DO $nils_r5b$
DECLARE
  v_schema text;
  v_interdits text[] := ARRAY['auth', 'storage', 'vault', 'net', 'cron', 'pgsodium', 'supabase_functions', 'realtime', 'graphql', 'graphql_public', 'pgbouncer', 'supabase_migrations'];
BEGIN
  FOREACH v_schema IN ARRAY v_interdits LOOP
    IF pg_catalog.to_regnamespace(v_schema) IS NOT NULL THEN
      EXECUTE format('REVOKE ALL ON SCHEMA %I FROM nils_poseidon_lecture, nils_poseidon_ecriture', v_schema);
    END IF;
  END LOOP;
END
$nils_r5b$;

COMMIT;
-- Suite : lancer pg_acces_preparer.ps1 (P18), coller les instructions ALTER ROLE dans l'editeur, puis l'operation verifier (R8).
