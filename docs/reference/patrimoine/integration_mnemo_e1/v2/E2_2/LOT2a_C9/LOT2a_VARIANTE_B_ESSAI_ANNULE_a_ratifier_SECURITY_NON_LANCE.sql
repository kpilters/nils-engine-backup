-- LOT 2a — VARIANTE B, ESSAI ANNULE UNIQUEMENT. NON LANCE : en attente de ratification de CETTE variante exacte par SECURITY (GO de Kris 28/11 01:06, conditionnel).
-- Interdits : membership persistante, changement permanent de role, application durable. Le script se termine par une exception : rollback force, resultat lu dans le message.
-- Etat d'origine releve : postgres membre de mnemo_carnet_proprietaire avec inherit=false, set=false, admin=true ; l'ACL de la fonction a pour octroyant mnemo_carnet_proprietaire.
do $$
declare r jsonb := '{}'; f text := 'public.carnet_oublier(text,text,text[],bigint)'; m0 text; m1 text; a0 text; a1 text;
  q_m text := $q$select md5(string_agg(roleid::regrole||'>'||member::regrole||':'||grantor::regrole||':'||inherit_option||set_option||admin_option,'|' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text)) from pg_auth_members$q$;
  q_a text := $q$select md5(string_agg(p.oid::regprocedure::text||':'||pg_get_userbyid(p.proowner)||':'||coalesce(p.proacl::text,''),'|' order by p.oid::regprocedure::text)) from pg_proc p where p.pronamespace='public'::regnamespace and p.proname<>'carnet_lire_pour_tour'$q$;
begin
  execute q_m into m0; execute q_a into a0;
  r := r || jsonb_build_object('membership_md5_avant', m0, 'acl_md5_avant', a0, 'nuit_avant', has_function_privilege('mnemo_nuit',f,'EXECUTE'));
  begin
    grant mnemo_carnet_proprietaire to postgres with set true;               -- transitoire (annule par le rollback)
    r := r || jsonb_build_object('grant_transitoire','ok');
    set local role mnemo_carnet_proprietaire;
    revoke execute on function public.carnet_oublier(text,text,text[],bigint) from mnemo_nuit_appel;
    reset role;
    r := r || jsonb_build_object('revoke_sous_role_proprietaire','sans_erreur');
  exception when others then
    reset role;
    r := r || jsonb_build_object('variante_b','ECHEC '||sqlstate||' '||sqlerrm);
  end;
  execute q_a into a1;
  r := r || jsonb_build_object('acl_md5_dans_transaction', a1, 'attendu', 'dc43dfd16843766e62b4c380fb6d71f4',
     'nuit_apres', has_function_privilege('mnemo_nuit',f,'EXECUTE'), 'service_role_garde', has_function_privilege('service_role',f,'EXECUTE'),
     'nuit_oublier_ligne9', has_function_privilege('mnemo_nuit','public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)','EXECUTE'));
  execute q_m into m1; r := r || jsonb_build_object('membership_md5_dans_transaction', m1);
  raise exception 'RESULTAT_ESSAI_2A_VARIANTE_B %', r::text;      -- rollback force ; relever ensuite acl_fonctions (8325ba70...) et membership md5 (= avant)
end $$;
