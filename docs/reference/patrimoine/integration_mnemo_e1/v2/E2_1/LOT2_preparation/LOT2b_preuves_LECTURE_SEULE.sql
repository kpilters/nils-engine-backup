-- Preuves 2b (lecture seule), avant puis après. Chaque requête séparément. Sous le vrai login mnemo_nuit : bloc 4 d'E2P_01 (W3) + --vue / C-9 du vérificateur v2.4.
select has_function_privilege('mnemo_nuit','public.carnet_oublier(text,text,text[],bigint)','EXECUTE') carnet_oublier;                  -- avant true / après false
select has_function_privilege('mnemo_nuit','public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)','EXECUTE') oublier_ligne;  -- true / true
select has_function_privilege('mnemo_nuit','public.carnet_consolider(text,text,text,bigint,text,text,text,integer,jsonb,jsonb)','EXECUTE') consolider; -- true / true
select proacl::text from pg_proc where oid='public.carnet_oublier(text,text,text[],bigint)'::regprocedure;   -- après : {mnemo_carnet_proprietaire=X/…,service_role=X/…}
-- Empreinte ACL fonctions (formule E1-13 : propriétaire + ACL, fonctions publiques hors carnet_lire_pour_tour) : avant 8325ba702a392ea3416bc26e5d75768b ; après 2b seul dc43dfd16843766e62b4c380fb6d71f4.
