-- Preuves lot 1 bis (lecture seule). À exécuter AVANT et APRÈS ; chaque requête séparément (execute_sql ne rend que la dernière).
-- 1. Vue : attendu avant 40 / après n = 0 et md5_ids = NULL (string_agg sur zéro ligne) (tant qu'aucun tour SYNTH-E2 n'existe) ; après = nombre de tours SYNTH-E2 + tours réels.
select count(*) n, md5(string_agg(id::text, ',' order by id)) md5_ids from public.mnemo_v_tours;
-- 2. Ventilation par bloc (attendu après : R2 = R2G = CORE = 0, plages exclues = 0).
select count(*) filter (where membre_id ~* '^synth-mem-r2-') r2, count(*) filter (where membre_id ~* '^synth-mem-r2g-') r2g,
       count(*) filter (where membre_id ~* '^synth-core-mem-') core, count(*) filter (where id between 41 and 88 or id between 9000001 and 9000099 or id between 9100001 and 9100099) plages
  from public.mnemo_v_tours;
-- 3. Intégrité des données : inchangées (attendu 57 tours, séquence 88, 0 tour SYNTH-E2 tant que non déposé).
select count(*) tours, (select last_value from public.nils_orch_tours_id_seq) seq from public.nils_orch_tours;
-- 4. Droits et définition de la vue : propriétaire postgres, ACL {postgres, service_role, mnemo_lecture, mnemo_ecriture}, 8 colonnes dans le même ordre.
select pg_get_userbyid(relowner) proprietaire, relacl::text acl from pg_class where oid = 'public.mnemo_v_tours'::regclass;
select string_agg(attname, ',' order by attnum) colonnes from pg_attribute where attrelid = 'public.mnemo_v_tours'::regclass and attnum > 0 and not attisdropped;
-- 5. Comptages sous les trois logins : begin read only; set local role mnemo_lecture|mnemo_ecriture; select count(*) from public.mnemo_v_tours; (sans commit)
--    et sous le vrai login mnemo_nuit sur W3 (bloc 4 d'E2P_01, mode --vue lot1bis).
-- 6. E1-13 v2 : dix indicateurs egal_* inchangés (la vue n'entre dans aucun hachage d'ACL de fonctions/tables).

-- 7. Empreinte de définition de la vue (à ajouter à E1-13) : select md5(pg_get_viewdef('public.mnemo_v_tours'::regclass));  -- avant 1c418b26b143fb0274bcb433ec1085fb ; après e03d5763bb581ce10d84f3319dbfef63
