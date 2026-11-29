-- LOT 2a (C-9) — preuve catalogue + octroyant, en TRANSACTION ANNULÉE. NON LANCÉ (aucun test avant ratification SECURITY + GO de Kris).
-- Session CORE = postgres (membre de mnemo_carnet_proprietaire SANS inherit ni SET : REVOKE possiblement refusé -> verdict à lire dans le résultat).
-- Aucun appel de carnet_oublier. Aucune donnée touchée. Rollback final obligatoire.
begin;
create temp table res(k text, v text);
insert into res select 'acl_avant', proacl::text from pg_proc where oid='public.carnet_oublier(text,text,text[],bigint)'::regprocedure;
insert into res select 'nuit_avant', has_function_privilege('mnemo_nuit','public.carnet_oublier(text,text,text[],bigint)','EXECUTE')::text;
do $$ begin
  revoke execute on function public.carnet_oublier(text,text,text[],bigint) from mnemo_nuit_appel;
  insert into res values ('revoke','execute_ok');
exception when others then insert into res values ('revoke','REFUSE: '||sqlstate||' '||sqlerrm);
end $$;
insert into res select 'acl_apres', proacl::text from pg_proc where oid='public.carnet_oublier(text,text,text[],bigint)'::regprocedure;
insert into res select 'nuit_apres_carnet_oublier(4)', has_function_privilege('mnemo_nuit','public.carnet_oublier(text,text,text[],bigint)','EXECUTE')::text;   -- attendu false
insert into res select 'nuit_oublier_ligne(9)', has_function_privilege('mnemo_nuit','public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)','EXECUTE')::text;  -- true
insert into res select 'nuit_consolider', has_function_privilege('mnemo_nuit','public.carnet_consolider(text,text,text,bigint,text,text,text,integer,jsonb,jsonb)','EXECUTE')::text;      -- true
insert into res select 'nuit_ligne_verifier', has_function_privilege('mnemo_nuit','public.nils_ordre_ligne_verifier(text,text,text,bigint)','EXECUTE')::text;                                 -- true
insert into res select 'nuit_ligne_oubli', has_function_privilege('mnemo_nuit','public.nils_ordre_ligne_oubli(text,text,text,bigint)','EXECUTE')::text;                                       -- false
insert into res select 'nuit_appliquer', has_function_privilege('mnemo_nuit','public.nils_ordre_appliquer(text,text,text,text,text,bigint,integer,text,text)','EXECUTE')::text;               -- false
insert into res select 'nuit_objectif_declarer', has_function_privilege('mnemo_nuit','public.objectif_declarer(text,text,text,jsonb)','EXECUTE')::text;                                      -- false
insert into res select 'service_role_garde', has_function_privilege('service_role','public.carnet_oublier(text,text,text[],bigint)','EXECUTE')::text;                                        -- true
insert into res select 'acl_fonctions_md5', md5(string_agg(p.oid::regprocedure::text||':'||pg_get_userbyid(p.proowner)||':'||coalesce(p.proacl::text,''),'|' order by p.oid::regprocedure::text))
  from pg_proc p where p.pronamespace='public'::regnamespace and p.proname<>'carnet_lire_pour_tour';   -- attendu dc43dfd16843766e62b4c380fb6d71f4 si le REVOKE a abouti
select * from res order by 1;
rollback;
-- Après rollback : relancer la ligne acl_fonctions_md5 hors transaction : doit redonner 8325ba702a392ea3416bc26e5d75768b.
