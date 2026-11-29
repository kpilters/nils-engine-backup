-- LOT 2a (C-9) — application atomique auto-verifiee. NON APPLIQUE. Ne PAS lancer sans GO distinct de Kris ET sans resolution de R-2a-1 (voir essai du 28/11 : REVOKE nu = sans effet sous postgres).
-- Principe : revoke, puis verification du droit effectif ; si mnemo_nuit a encore EXECUTE, exception -> rollback complet ("C-9 non applique").
begin;
set local lock_timeout = '3s';
revoke execute on function public.carnet_oublier(text,text,text[],bigint) from mnemo_nuit_appel;
do $$ begin
  if has_function_privilege('mnemo_nuit','public.carnet_oublier(text,text,text[],bigint)','EXECUTE') then
    raise exception 'C-9 non applique : mnemo_nuit a encore EXECUTE sur carnet_oublier(4)';
  end if;
  if not has_function_privilege('service_role','public.carnet_oublier(text,text,text[],bigint)','EXECUTE') then
    raise exception 'C-9 : service_role a perdu EXECUTE (inattendu)';
  end if;
  if not has_function_privilege('mnemo_nuit','public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)','EXECUTE') then
    raise exception 'C-9 : mnemo_nuit a perdu carnet_oublier_ligne (inattendu)';
  end if;
  if (select md5(string_agg(p.oid::regprocedure::text||':'||pg_get_userbyid(p.proowner)||':'||coalesce(p.proacl::text,''),'|' order by p.oid::regprocedure::text))
        from pg_proc p where p.pronamespace='public'::regnamespace and p.proname<>'carnet_lire_pour_tour') <> 'dc43dfd16843766e62b4c380fb6d71f4' then
    raise exception 'C-9 : acl_fonctions different de dc43dfd1... (attendu)';
  end if;
end $$;
commit;
