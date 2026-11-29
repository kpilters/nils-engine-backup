-- LOT 2f (r1, 28/11, arbitrage N-1) — ESSAI ANNULÉ : retrait de EXECUTE sur engagement_changer_statut(8 arguments) à service_role. PRÉPARÉ, NON LANCÉ, NON RATIFIÉ. AUCUN REVOKE PERSISTANT.
-- Remplacement des usages légitimes : P8 engagement_changer_statut(7 arguments) (L6 r6/r7) ; le bloc s'arrête si P8 n'est pas installée et exécutable par service_role.
-- Inventaire des appelants (lecture seule, 28/11) : 0 fonction de public ; orchestrateur de production v2.9.56, agent v1.9.79, appelant E1, Appels v0.1.13-mem, conducteur v0.3.2-mem : 0 référence ;
--   pg_stat_statements : service_role 1 appel historique (origine non identifiée : W3, fonctions Edge et ~110 autres workflows non relus en contenu) -> inventaire à compléter avant tout GO.
-- Propriétaire de la fonction : nils_ordre_proprietaire ; postgres en est déjà membre avec SET (constat CORE) : aucune membership transitoire, memberships inchangées (45).
-- Forme : un seul bloc DO terminé TOUJOURS par une exception. Ne se joue qu'après 2a, 2a-ter et l'installation de P8.
do $essai$
declare
  f8 constant text := 'public.engagement_changer_statut(text,text,text,text,jsonb,text,bigint,integer)';
  f7 constant text := 'public.engagement_changer_statut(text,text,text,text,text,bigint,integer)';
  mn0 bigint; mn1 bigint; nb_diff int; liste_diff text; r jsonb;
begin
  perform set_config('lock_timeout','3s',true);
  if to_regprocedure(f7) is null or not has_function_privilege('service_role', f7, 'EXECUTE') then raise exception 'ARRET : P8 (7 arguments) absente ou non executable par service_role'; end if;
  if not has_function_privilege('service_role', f8, 'EXECUTE') then raise exception 'ARRET : service_role n a deja plus EXECUTE sur la surcharge a 8 arguments'; end if;
  if not pg_has_role('postgres','nils_ordre_proprietaire','SET') then raise exception 'ARRET : postgres sans SET sur nils_ordre_proprietaire'; end if;
  select count(*) into mn0 from pg_auth_members;
  create temp table acl_avant on commit drop as select p.oid::regprocedure::text as f, coalesce(p.proacl::text,'') as a from pg_proc p where p.pronamespace='public'::regnamespace;
  set local role nils_ordre_proprietaire;
  revoke execute on function public.engagement_changer_statut(text,text,text,text,jsonb,text,bigint,integer) from service_role;
  reset role;
  if has_function_privilege('service_role', f8, 'EXECUTE') then raise exception '2f non applique'; end if;
  if not has_function_privilege('service_role', f7, 'EXECUTE') then raise exception '2f : P8 perdue'; end if;
  select count(*) into mn1 from pg_auth_members;
  execute 'select count(*), string_agg(b.f, '' ; '') from acl_avant b join (select p.oid::regprocedure::text f, coalesce(p.proacl::text,'''') a from pg_proc p where p.pronamespace=''public''::regnamespace) c using (f) where b.a <> c.a' into nb_diff, liste_diff;
  r := jsonb_build_object('acl_modifiees', nb_diff, 'liste', liste_diff, 'memberships_avant', mn0, 'memberships_apres', mn1,
       'verdict', case when nb_diff = 1 and liste_diff like '%engagement_changer_statut(text,text,text,text,jsonb,text,bigint,integer)' and mn0 = mn1 then 'CONFORME' else 'ARRET' end);
  raise exception 'RESULTAT_ESSAI_2F %', r::text;   -- rollback forcé
end $essai$;
