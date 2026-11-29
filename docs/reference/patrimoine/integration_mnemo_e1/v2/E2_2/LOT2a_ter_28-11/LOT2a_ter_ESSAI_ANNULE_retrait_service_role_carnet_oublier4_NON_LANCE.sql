-- LOT 2a-ter (r1, 28/11) — ESSAI ANNULÉ : retrait de EXECUTE sur carnet_oublier(4) à service_role (verdict SECURITY v4 §4, décision 2). PRÉPARÉ, NON LANCÉ, NON RATIFIÉ. Aucun GO.
-- Forme : un seul bloc DO terminé TOUJOURS par une exception (résultat dans le message). Environnement : EOS Recette obaggzabonueuzgwxmja uniquement. Session postgres. UNE SEULE soumission.
-- Ne se joue qu'APRÈS 2a (acl_fonctions dc43dfd1…) et APRÈS installation effective du chemin de remplacement (P5 objectif_oublier, P6 engagements_oublier_tout, EXECUTE service_role) : le bloc le vérifie lui-même et s'arrête sinon.
-- Contrat associé : CORE, conducteur et W3 n'appellent jamais carnet_oublier(4) pour un engagement (en vigueur dès maintenant). Inventaire des appelants (workflows, fonctions Edge, W3) à fournir par CORE avant le GO : 0 attendu. Compteur lu : 0 appel service_role depuis le 25/11.
-- Conséquence nommée : service_role perd aussi l'oubli total des LIGNES du carnet par cette voie (aucune route de remplacement pour les lignes : point N-3 d'arbitrage ; carnet_oublier_ligne(9) reste à mnemo_nuit).
-- Limite nommée : service_role garde l'écriture directe sur registre, évènements et tours (R-S1, accepté) : la fermeture protège de l'erreur et du contournement accidentel, pas d'un détenteur malveillant du rôle. Aucune promesse supplémentaire au joueur.
-- Retour arrière (hors essai, sous GO distinct) : même méthode inversée (set local role mnemo_carnet_proprietaire ; grant execute ... to service_role ; retrait de la membership transitoire). Preuves après application : 00_RELEVE_COMMUN, E1-13 v2 (acl_fonctions = nouvelle valeur constatée par l'essai), LOT2a_preuves_LECTURE_SEULE.sql.
do $essai$
declare
  f4 constant text := 'public.carnet_oublier(text,text,text[],bigint)';
  f9 constant text := 'public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)';
  fp5 constant text := 'public.objectif_oublier(text,text,text,text,bigint,integer)';
  fp6 constant text := 'public.engagements_oublier_tout(text,text,bigint)';
  q_mh constant text := $q$select md5(string_agg(roleid::regrole||':'||member::regrole||':'||grantor::regrole||':'||admin_option||':'||inherit_option||':'||set_option,'|' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text)) from pg_auth_members$q$;
  q_acl constant text := $q$select md5(string_agg(p.oid::regprocedure::text||':'||p.proowner::regrole::text||':'||coalesce(p.proacl::text,''),'|' order by p.oid::regprocedure::text)) from pg_proc p where p.pronamespace='public'::regnamespace and p.proname<>'carnet_lire_pour_tour'$q$;
  q_def constant text := $q$select md5(coalesce(string_agg(defaclrole::regrole::text||':'||defaclnamespace::text||':'||defaclobjtype::text||':'||defaclacl::text,'|' order by defaclrole::regrole::text, defaclnamespace::text, defaclobjtype::text, defaclacl::text),'')) from pg_default_acl$q$;
  q_rol constant text := $q$select md5(string_agg(concat_ws(':',rolname,rolsuper,rolinherit,rolcreaterole,rolcreatedb,rolcanlogin,rolreplication,rolconnlimit,rolvaliduntil,rolbypassrls,rolconfig::text),'|' order by rolname)) from pg_roles$q$;
  mh text; mn bigint; a0 text; a1 text; d0 text; d1 text; ro0 text; ro1 text; nb_diff int; liste_diff text; r jsonb := '{}'::jsonb;
begin
  perform set_config('lock_timeout','3s',true);
  -- Préconditions : état APRÈS le lot 2a (acl_fonctions dc43dfd1…, memberships 45 / 5de1c4ea…) ; ce lot ne se joue jamais avant 2a.
  execute q_acl into a0; select count(*) into mn from pg_auth_members; execute q_mh into mh;
  if a0 <> 'dc43dfd16843766e62b4c380fb6d71f4' or mn <> 45 or mh <> '5de1c4eaa9979cf054b29759d9f14386' then
    raise exception 'ARRET : etat initial non conforme (acl %, memberships %, md5 %)', a0, mn, mh; end if;
  -- Condition de coordination (verdict SECURITY v4 §4) : le chemin de remplacement doit EXISTER et être appelable avant la fermeture.
  if to_regprocedure(fp5) is null or to_regprocedure(fp6) is null then raise exception 'ARRET : chemin de remplacement absent (P5 ou P6 non installee)'; end if;
  if not has_function_privilege('service_role', fp5, 'EXECUTE') or not has_function_privilege('service_role', fp6, 'EXECUTE') then raise exception 'ARRET : service_role sans EXECUTE sur P5/P6'; end if;
  if not has_function_privilege('service_role', f4, 'EXECUTE') then raise exception 'ARRET : service_role n a deja plus EXECUTE sur carnet_oublier(4) (lot deja applique ?)'; end if;
  if has_function_privilege('mnemo_nuit', f4, 'EXECUTE') then raise exception 'ARRET : mnemo_nuit a encore EXECUTE (lot 2a non applique)'; end if;
  execute q_def into d0; execute q_rol into ro0;
  create temp table acl_avant on commit drop as select p.oid::regprocedure::text as f, coalesce(p.proacl::text,'') as a from pg_proc p where p.pronamespace='public'::regnamespace;
  -- Même mécanique que 2a variante B (C-B1 à C-B7) : membership transitoire de postgres dans le rôle propriétaire, SET sans héritage ; retrait obligatoire avant la fin.
  grant mnemo_carnet_proprietaire to postgres with inherit false, set true, admin false;
  if (select count(*) from pg_auth_members) <> 46 then raise exception 'ARRET : fenetre != 46 lignes'; end if;
  if not pg_has_role('postgres','mnemo_carnet_proprietaire','SET') or pg_has_role('postgres','mnemo_carnet_proprietaire','USAGE') then raise exception 'ARRET : SET/USAGE inattendus apres GRANT'; end if;
  set local role mnemo_carnet_proprietaire;
  revoke execute on function public.carnet_oublier(text,text,text[],bigint) from service_role;
  reset role;
  if current_user::text <> 'postgres' then raise exception 'ARRET : role actif apres reset = %', current_user; end if;
  -- Contrôles : seule carnet_oublier(4) change ; service_role n'y a plus EXECUTE ; les autres voies restent
  if has_function_privilege('service_role', f4, 'EXECUTE') then raise exception '2a-ter non applique : service_role a encore EXECUTE'; end if;
  if has_function_privilege('mnemo_nuit', f4, 'EXECUTE') then raise exception '2a-ter : mnemo_nuit a regagne EXECUTE'; end if;
  if not has_function_privilege('mnemo_nuit', f9, 'EXECUTE') then raise exception '2a-ter : mnemo_nuit a perdu carnet_oublier_ligne(9)'; end if;
  if not has_function_privilege('service_role', fp5, 'EXECUTE') or not has_function_privilege('service_role', fp6, 'EXECUTE') then raise exception '2a-ter : service_role a perdu P5/P6'; end if;
  revoke mnemo_carnet_proprietaire from postgres;
  select count(*) into mn from pg_auth_members; execute q_mh into mh;
  if mn <> 45 or mh <> '5de1c4eaa9979cf054b29759d9f14386' then raise exception 'INCIDENT : memberships % / % apres retrait (attendu 45 / 5de1c4ea)', mn, mh; end if;
  if pg_has_role('postgres','mnemo_carnet_proprietaire','SET') or pg_has_role('postgres','mnemo_carnet_proprietaire','USAGE') then raise exception 'INCIDENT : SET/USAGE encore vrais apres retrait'; end if;
  -- C-B5 : aucune autre ACL de fonction, pg_default_acl et attributs de rôles inchangés
  execute 'select count(*), string_agg(b.f, '' ; '') from acl_avant b join (select p.oid::regprocedure::text f, coalesce(p.proacl::text,'''') a from pg_proc p where p.pronamespace=''public''::regnamespace) c using (f) where b.a <> c.a' into nb_diff, liste_diff;
  if nb_diff <> 1 or liste_diff not like '%carnet_oublier(text,text,text[],bigint)' then raise exception 'C-B5 : ACL changee ailleurs que carnet_oublier(4) (% fonction(s) : %)', nb_diff, liste_diff; end if;
  if (select count(*) from pg_proc p where p.pronamespace='public'::regnamespace) <> (select count(*) from acl_avant) then raise exception 'C-B5 : nombre de fonctions de public modifie'; end if;
  execute q_def into d1; execute q_rol into ro1;
  if d0 <> d1 then raise exception 'C-B5 : pg_default_acl modifie'; end if;
  if ro0 <> ro1 then raise exception 'C-B5 : attributs de roles modifies'; end if;
  execute q_acl into a1;
  r := jsonb_build_object('acl_avant', a0, 'acl_apres_a_constater', a1, 'acl_carnet_oublier4_apres', (select coalesce(proacl::text,'') from pg_proc where oid = to_regprocedure(f4)), 'memberships', mn);
  raise exception 'RESULTAT_ESSAI_2A_TER %', r::text;   -- rollback forcé : aucune écriture persistante (membership transitoire, revoke et table temporaire annulés)
end $essai$;
