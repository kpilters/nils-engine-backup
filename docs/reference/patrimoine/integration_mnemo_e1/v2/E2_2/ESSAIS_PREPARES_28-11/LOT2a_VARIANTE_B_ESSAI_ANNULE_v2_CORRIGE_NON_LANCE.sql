-- LOT 2a (C-9) — VARIANTE B, ESSAI ANNULÉ, VERSION v2 CORRIGÉE (C-B1 à C-B7 du verdict SECURITY complément A).
-- STATUT : version modifiée par CORE, NON ratifiée en tant que fichier. NON LANCÉE. À relire par SECURITY (comparaison avec C-B1…C-B7) avant tout GO d'essai.
-- Environnement : EOS Recette obaggzabonueuzgwxmja uniquement. Session : postgres, un seul bloc DO (une seule transaction implicite).
-- Interdits : COMMIT, membership persistante, changement permanent de rôle. Le bloc se termine TOUJOURS par une exception : rollback forcé ; le résultat est lu dans le message.
-- Avant : relevé commun (00_RELEVE_COMMUN) + E1-13 v2. Après le rollback : mêmes relevés, valeurs identiques (voir dossier d'essai).
-- Historique : le REVOKE nu sous postgres est sans effet (essai du 28/11, R-2a-1) ; la variante B passe par une membership transitoire SET TRUE, INHERIT FALSE, ADMIN FALSE.
do $essai$
declare
  r jsonb := '{}'::jsonb;
  ko text[] := '{}';
  f4  constant text := 'public.carnet_oublier(text,text,text[],bigint)';
  f9  constant text := 'public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)';
  q_mh constant text := $q$select md5(string_agg(roleid::regrole||':'||member::regrole||':'||grantor::regrole||':'||admin_option||':'||inherit_option||':'||set_option,'|' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text)) from pg_auth_members$q$;
  q_mn constant text := $q$select count(*)::text from pg_auth_members$q$;
  q_acl constant text := $q$select md5(string_agg(p.oid::regprocedure::text||':'||p.proowner::regrole::text||':'||coalesce(p.proacl::text,''),'|' order by p.oid::regprocedure::text)) from pg_proc p where p.pronamespace='public'::regnamespace and p.proname<>'carnet_lire_pour_tour'$q$;
  q_def constant text := $q$select md5(coalesce(string_agg(defaclrole::regrole::text||':'||defaclnamespace::text||':'||defaclobjtype::text||':'||defaclacl::text,'|' order by defaclrole::regrole::text, defaclnamespace::text, defaclobjtype::text, defaclacl::text),'')) from pg_default_acl$q$;
  q_rol constant text := $q$select md5(string_agg(concat_ws(':',rolname,rolsuper,rolinherit,rolcreaterole,rolcreatedb,rolcanlogin,rolreplication,rolconnlimit,rolvaliduntil,rolbypassrls,rolconfig::text),'|' order by rolname)) from pg_roles$q$;
  mh0 text; mn0 text; mh1 text; mn1 text; mh2 text; mn2 text;
  a0 text; a1 text; d0 text; d1 text; ro0 text; ro1 text;
  nb_diff int; liste_diff text;
begin
  perform set_config('lock_timeout','3s',true);                       -- C-B6 : lock_timeout 3 s conservé
  -- ===== AVANT
  execute q_mh into mh0; execute q_mn into mn0; execute q_acl into a0; execute q_def into d0; execute q_rol into ro0;
  create temp table acl_avant on commit drop as
    select p.oid::regprocedure::text as f, coalesce(p.proacl::text,'') as a from pg_proc p where p.pronamespace='public'::regnamespace;
  r := r || jsonb_build_object('avant', jsonb_build_object('memberships_n', mn0, 'memberships_md5', mh0, 'acl_fonctions', a0,
        'nuit_execute_carnet_oublier4', has_function_privilege('mnemo_nuit', f4, 'EXECUTE'),
        'service_role_execute_carnet_oublier4', has_function_privilege('service_role', f4, 'EXECUTE'),
        'nuit_execute_oublier_ligne9', has_function_privilege('mnemo_nuit', f9, 'EXECUTE'),
        'postgres_SET_proprietaire', pg_has_role('postgres','mnemo_carnet_proprietaire','SET'),
        'postgres_USAGE_proprietaire', pg_has_role('postgres','mnemo_carnet_proprietaire','USAGE')));
  if mn0 <> '45' or mh0 <> '5de1c4eaa9979cf054b29759d9f14386' or a0 <> '8325ba702a392ea3416bc26e5d75768b' then ko := ko || 'ETAT_INITIAL_NON_CONFORME'; end if;
  if pg_has_role('postgres','mnemo_carnet_proprietaire','SET') then ko := ko || 'SET_DEJA_VRAI_AVANT'; end if;

  begin
    -- ===== C-B1 : membership transitoire minimale (aucun héritage des droits du propriétaire, pas d'option d'administration)
    execute 'grant mnemo_carnet_proprietaire to postgres with inherit false, set true, admin false';
    execute q_mn into mn1; execute q_mh into mh1;
    r := r || jsonb_build_object('fenetre', jsonb_build_object('memberships_n', mn1, 'memberships_md5', mh1,
          'postgres_SET', pg_has_role('postgres','mnemo_carnet_proprietaire','SET'),
          'postgres_USAGE', pg_has_role('postgres','mnemo_carnet_proprietaire','USAGE')));
    -- C-B4 : assertions de fenêtre
    if mn1 <> '46' then ko := ko || 'FENETRE_46_LIGNES_ATTENDUES'; end if;
    if not pg_has_role('postgres','mnemo_carnet_proprietaire','SET') then ko := ko || 'SET_FAUX_APRES_GRANT'; end if;
    if pg_has_role('postgres','mnemo_carnet_proprietaire','USAGE') then ko := ko || 'USAGE_VRAI_APRES_GRANT_(heritage_non_voulu)'; end if;
    -- REVOKE sous le rôle propriétaire (octroyant de l'ACL)
    execute 'set local role mnemo_carnet_proprietaire';
    execute 'revoke execute on function public.carnet_oublier(text,text,text[],bigint) from mnemo_nuit_appel';
    execute 'reset role';
    r := r || jsonb_build_object('revoke_sous_role_proprietaire', 'sans_erreur', 'role_actif_apres_reset', current_user::text);
    if current_user::text <> 'postgres' then ko := ko || 'ROLE_ACTIF_APRES_RESET_NON_POSTGRES'; end if;
    -- C-B3 : bloc de contrôles de l'application atomique (quatre contrôles)
    execute q_acl into a1;
    if has_function_privilege('mnemo_nuit', f4, 'EXECUTE')     then ko := ko || 'C3_nuit_a_encore_EXECUTE_carnet_oublier4'; end if;
    if not has_function_privilege('service_role', f4, 'EXECUTE') then ko := ko || 'C3_service_role_a_perdu_EXECUTE'; end if;
    if not has_function_privilege('mnemo_nuit', f9, 'EXECUTE')  then ko := ko || 'C3_nuit_a_perdu_carnet_oublier_ligne9'; end if;
    if a1 <> 'dc43dfd16843766e62b4c380fb6d71f4'                  then ko := ko || 'C3_acl_fonctions_different_de_dc43dfd1'; end if;
    r := r || jsonb_build_object('apres_revoke', jsonb_build_object('acl_fonctions', a1,
          'nuit_execute_carnet_oublier4', has_function_privilege('mnemo_nuit', f4, 'EXECUTE'),
          'service_role_execute_carnet_oublier4', has_function_privilege('service_role', f4, 'EXECUTE'),
          'nuit_execute_oublier_ligne9', has_function_privilege('mnemo_nuit', f9, 'EXECUTE')));
    -- ===== C-B2 : retrait de la ligne de membership par postgres (octroyant postgres). INTERDIT : re-GRANT « à l'identique ».
    execute 'revoke mnemo_carnet_proprietaire from postgres';
    execute q_mn into mn2; execute q_mh into mh2;
    r := r || jsonb_build_object('apres_retrait_membership', jsonb_build_object('memberships_n', mn2, 'memberships_md5', mh2,
          'postgres_SET', pg_has_role('postgres','mnemo_carnet_proprietaire','SET'),
          'postgres_USAGE', pg_has_role('postgres','mnemo_carnet_proprietaire','USAGE')));
    if mn2 <> '45' or mh2 <> '5de1c4eaa9979cf054b29759d9f14386' then ko := ko || 'C-B2_45_LIGNES_5de1c4ea_NON_RETROUVES'; end if;
    if pg_has_role('postgres','mnemo_carnet_proprietaire','SET')   then ko := ko || 'C-B4_SET_VRAI_APRES_REVOKE'; end if;
    if pg_has_role('postgres','mnemo_carnet_proprietaire','USAGE') then ko := ko || 'C-B4_USAGE_VRAI_APRES_REVOKE'; end if;
    -- C-B5 : absence d'effet sur les autres rôles et fonctions
    execute 'select count(*), string_agg(b.f, '' ; '') from acl_avant b join (select p.oid::regprocedure::text f, coalesce(p.proacl::text,'''') a from pg_proc p where p.pronamespace=''public''::regnamespace) c using (f) where b.a <> c.a' into nb_diff, liste_diff;
    execute q_def into d1; execute q_rol into ro1;
    r := r || jsonb_build_object('C-B5', jsonb_build_object('fonctions_dont_acl_change', nb_diff, 'liste', liste_diff,
          'default_acl_inchange', d0 = d1, 'attributs_roles_inchanges', ro0 = ro1,
          'nb_fonctions_avant', (select count(*) from acl_avant),
          'nb_fonctions_apres', (select count(*) from pg_proc p where p.pronamespace='public'::regnamespace)));
    if nb_diff <> 1 or liste_diff not like '%carnet_oublier(text,text,text[],bigint)' then ko := ko || 'C-B5_ACL_CHANGEE_AILLEURS_QUE_carnet_oublier4'; end if;
    if d0 <> d1 then ko := ko || 'C-B5_pg_default_acl_modifie'; end if;
    if ro0 <> ro1 then ko := ko || 'C-B5_attributs_de_roles_modifies'; end if;
  exception when others then
    begin execute 'reset role'; exception when others then null; end;
    ko := ko || ('EXCEPTION_'||sqlstate||'_'||sqlerrm);
  end;

  r := r || jsonb_build_object('conditions_d_arret_declenchees', to_jsonb(ko), 'verdict_essai', case when cardinality(ko)=0 then 'CONFORME' else 'ARRET_ET_RESTITUTION' end);
  raise exception 'RESULTAT_ESSAI_2A_VARIANTE_B_v2 %', r::text;     -- C-B6 : rollback forcé, aucune écriture persistante
end $essai$;
-- ===== APRÈS LE ROLLBACK (autre requête) : rejouer 00_RELEVE_COMMUN et E1-13 v2.
-- Attendu : acl_fonctions 8325ba70…, memberships 45 / 5de1c4ea…, 57 tours, 3 qualifications, séquence 88, corps/contraintes inchangés.
-- C-B7 : si memberships = 46 après le rollback -> INCIDENT BLOQUANT, arrêt et restitution immédiate à SECURITY.
