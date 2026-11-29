-- NILS E2 — LOT 1 — preuves en lecture seule. À exécuter AVANT puis APRÈS l'application, par CORE.
-- Blocs 1 et 2 : une fois sous CHACUN des trois vrais logins mnemo_lecture, mnemo_ecriture, mnemo_nuit (sortie capturée avec current_user).
-- Bloc 3 : sous un rôle administrateur de lecture (comparaison d'ensembles). Aucun INSERT/UPDATE/DELETE.

-- 1. Identité de la session et comptage de la vue
select current_user as login, session_user as session, count(*) as lignes_vue from public.mnemo_v_tours;
--   attendu avant : 54 ; après : 40, sous chacun des trois logins.

-- 2. Empreinte de l'ensemble d'identifiants visibles (comparer au fichier d'ids)
select count(*) n, md5(string_agg(id::text, ',' order by id)) md5_ids, string_agg(id::text, ',' order by id) ids from public.mnemo_v_tours;
--   avant : 54, md5 8c61f667da9e0d17d69f009f60850f39 (= LOT1_ids_avant.txt)
--   après : 40, md5 28b9f1eca875db86f8a3c26d876c6c7e (liste sans retour à la ligne) ; ids = avant moins les 14 ids E1 ci-dessous.
--   Les 14 invisibles : 9100001,9100002,9100003,9100004,9100005,9100006,9100010,9100011,9100013,9100014,9100015,9100016,9100017,9100018.

-- 3. Rien n'est supprimé ni modifié ; vue : définition, colonnes, ACL
select (select count(*) from public.nils_orch_tours) as tours_total,           -- attendu 57 avant et après
       (select last_value from public.nils_orch_tours_id_seq) as seq,          -- attendu 88
       (select count(*) from public.nils_orch_tours where id between 9100001 and 9100099) as tours_e1_presents; -- attendu 15 avant et après
select pg_get_userbyid(c.relowner) proprietaire, c.relacl::text acl, c.reloptions::text
  from pg_class c where c.oid='public.mnemo_v_tours'::regclass;
--   attendu inchangé : postgres ; {postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres,mnemo_lecture=r/postgres,mnemo_ecriture=r/postgres} ; NULL
select string_agg(attname||':'||format_type(atttypid,atttypmod), ', ' order by attnum) colonnes
  from pg_attribute where attrelid='public.mnemo_v_tours'::regclass and attnum>0 and not attisdropped;
--   attendu : id:bigint, membre_id:text, cree_le:timestamp with time zone, message:text, reponse:text, statut:text, fiche_id:text, session_id:text
select md5(pg_get_viewdef('public.mnemo_v_tours'::regclass, true)) md5_definition;  -- avant : valeur d'origine ; après : valeur du correctif (à noter)

-- 4. Non-exclusion de SYNTH-E2 et des NULL : à tester en transaction annulée (GO distinct), jamais en base réelle :
--    begin; insert d'un tour synth-e2 avec fiche UUID minuscule et d'un tour non synth avec membre_id NULL et fiche non nulle ;
--    la vue doit montrer les deux ; rollback;  (aucune ligne ne doit persister : contrôler tours_total = 57 après).

-- 5. E1-13 v2 : exécuter E1_B3/SQL_E1-13_empreintes_avant_apres_lot_LECTURE_SEULE_v2.sql avant et après.
--    Attendu : les 8 empreintes de données identiques (carnets, oublis, clés, tours, état, origine, ACL tables, ACL fonctions),
--    journal 49, registre 18, signaux 0, séquence 88, ACL de la vue identique.
