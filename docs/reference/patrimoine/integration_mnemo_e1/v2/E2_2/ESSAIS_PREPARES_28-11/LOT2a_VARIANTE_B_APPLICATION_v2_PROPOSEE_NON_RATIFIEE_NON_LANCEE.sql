-- LOT 2a (C-9) — VARIANTE B, APPLICATION PERSISTANTE v2 (PROPOSITION CORE). NON RATIFIÉE. NON LANCÉE.
-- Cette version n'est PAS ratifiée : SECURITY n'a ratifié que la forme d'essai C-B1…C-B7 ; l'application persistante exige (1) un essai annulé conforme, (2) sa ratification de CE fichier, (3) un GO distinct de Kris.
-- Un seul bloc DO = une seule transaction (atomique) : toute assertion fausse lève une exception et annule tout, y compris le GRANT transitoire.
-- Interdit : re-GRANT « à l'identique » (C-B2), membership qui subsiste (C-B7). Vérifier après exécution : memberships 45 / 5de1c4ea…, acl_fonctions dc43dfd1….
do $application$
declare
  f4 constant text := 'public.carnet_oublier(text,text,text[],bigint)';
  f9 constant text := 'public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)';
  q_mh constant text := $q$select md5(string_agg(roleid::regrole||':'||member::regrole||':'||grantor::regrole||':'||admin_option||':'||inherit_option||':'||set_option,'|' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text)) from pg_auth_members$q$;
  q_acl constant text := $q$select md5(string_agg(p.oid::regprocedure::text||':'||p.proowner::regrole::text||':'||coalesce(p.proacl::text,''),'|' order by p.oid::regprocedure::text)) from pg_proc p where p.pronamespace='public'::regnamespace and p.proname<>'carnet_lire_pour_tour'$q$;
  mh text; mn bigint; a text;
begin
  perform set_config('lock_timeout','3s',true);
  -- préconditions : état d'origine exact
  execute q_acl into a; select count(*) into mn from pg_auth_members; execute q_mh into mh;
  if a <> '8325ba702a392ea3416bc26e5d75768b' or mn <> 45 or mh <> '5de1c4eaa9979cf054b29759d9f14386' then
    raise exception 'ARRET : etat initial non conforme (acl %, memberships %, md5 %)', a, mn, mh; end if;
  -- C-B1
  grant mnemo_carnet_proprietaire to postgres with inherit false, set true, admin false;
  if (select count(*) from pg_auth_members) <> 46 then raise exception 'ARRET : fenetre != 46 lignes'; end if;
  if not pg_has_role('postgres','mnemo_carnet_proprietaire','SET') or pg_has_role('postgres','mnemo_carnet_proprietaire','USAGE') then raise exception 'ARRET : SET/USAGE inattendus apres GRANT'; end if;
  set local role mnemo_carnet_proprietaire;
  revoke execute on function public.carnet_oublier(text,text,text[],bigint) from mnemo_nuit_appel;
  reset role;
  if current_user::text <> 'postgres' then raise exception 'ARRET : role actif apres reset = %', current_user; end if;
  -- C-B3 : quatre contrôles
  if has_function_privilege('mnemo_nuit', f4, 'EXECUTE') then raise exception 'C-9 non applique : mnemo_nuit a encore EXECUTE sur carnet_oublier(4)'; end if;
  if not has_function_privilege('service_role', f4, 'EXECUTE') then raise exception 'C-9 : service_role a perdu EXECUTE'; end if;
  if not has_function_privilege('mnemo_nuit', f9, 'EXECUTE') then raise exception 'C-9 : mnemo_nuit a perdu carnet_oublier_ligne(9)'; end if;
  execute q_acl into a;
  if a <> 'dc43dfd16843766e62b4c380fb6d71f4' then raise exception 'C-9 : acl_fonctions % different de dc43dfd1', a; end if;
  -- C-B2 : retrait de la ligne transitoire (octroyant postgres)
  revoke mnemo_carnet_proprietaire from postgres;
  select count(*) into mn from pg_auth_members; execute q_mh into mh;
  if mn <> 45 or mh <> '5de1c4eaa9979cf054b29759d9f14386' then raise exception 'INCIDENT : memberships % / % apres retrait (attendu 45 / 5de1c4ea)', mn, mh; end if;
  if pg_has_role('postgres','mnemo_carnet_proprietaire','SET') or pg_has_role('postgres','mnemo_carnet_proprietaire','USAGE') then raise exception 'INCIDENT : SET/USAGE encore vrais apres retrait'; end if;
end $application$;
-- Retour arrière (ré-octroi) : même méthode inversée sous GO distinct — grant de EXECUTE à mnemo_nuit_appel par le rôle propriétaire (set local role), puis retrait de la membership transitoire. Pas de variante hors transaction.
-- Preuves après application : 00_RELEVE_COMMUN, E1-13 v2 (acl_fonctions = dc43dfd1…, le reste inchangé), LOT2a_preuves_LECTURE_SEULE.sql, puis preuve W3 sous le vrai login mnemo_nuit (permission denied sur carnet_oublier(4)).
