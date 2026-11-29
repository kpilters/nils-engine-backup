do $outer$
declare
  s text := $inner$-- M1_01 : lecture securisee du carnet pour le conducteur (E1) -- EOS Recette UNIQUEMENT -- PROPOSITION, NON EXECUTEE
-- Auteur : CORE, 27/11/2026. A relire par SECURITY. Aucun mot de passe dans ce script.
-- v_test := true : tout est annule (TEST_ANNULE). Passer v_test a false UNIQUEMENT sur GO de Kris apres relecture SECURITY et essai annule conforme.
-- Cree : 3 roles, 3 policies de lecture, des droits de colonne, 1 fonction. Ne modifie aucune donnee, aucun droit existant, aucune fonction existante.
do $q$
declare
 v_test boolean := false;
 c_prop  constant text := 'nils_lecture_proprietaire';
 c_appel constant text := 'nils_lecture_appel';
 c_login constant text := 'nils_conducteur_lecture';
 mem0 text; mem1 text; nsp0 text; nsp1 text; acl0 text; acl1 text; fn0 text; fn1 text; pol0 text; pol1 text; npol0 int; npol1 int; car0 text; car1 text; cnt0 text; cnt1 text; rol0 text; rol1 text; v_acl text; v_n int; t text;
begin
 if to_regclass('public.nils_environnement_recette') is null or not exists (select 1 from public.nils_environnement_recette) then raise exception 'STOP : marqueur recette absent'; end if;
 if current_user <> 'postgres' then raise exception 'STOP : role initial inattendu : %', current_user; end if;
 if exists (select 1 from pg_roles where rolname in (c_prop, c_appel, c_login)) then raise exception 'STOP : un des roles existe deja'; end if;
 if to_regprocedure('public.carnet_lire_pour_tour(text,bigint,uuid)') is not null then raise exception 'STOP : la fonction existe deja'; end if;
 if exists (select 1 from pg_policies where policyname in ('carnet_joueur_lecture_conducteur','nils_orch_etat_lecture_conducteur','nils_orch_tours_lecture_conducteur')) then raise exception 'STOP : une policy existe deja'; end if;
 foreach t in array array['carnet_joueur','nils_orch_etat','nils_orch_tours'] loop
  if not exists (select 1 from pg_class c where c.oid = ('public.'||t)::regclass and pg_get_userbyid(c.relowner) = 'postgres' and c.relrowsecurity and not c.relforcerowsecurity) then raise exception 'STOP : table % : proprietaire ou RLS inattendus', t; end if;
 end loop;
 mem0 := (select coalesce(string_agg(roleid::regrole::text||':'||member::regrole::text||':'||grantor::regrole::text||':'||admin_option||inherit_option||set_option, ',' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text),'-') from pg_auth_members);
 nsp0 := (select nspacl::text from pg_namespace where nspname='public');
 rol0 := (select string_agg(rolname||':'||rolcanlogin||rolsuper||rolbypassrls||rolinherit, ',' order by rolname) from pg_roles);
 acl0 := (select md5(string_agg(c.relname||':'||pg_get_userbyid(c.relowner)||':'||coalesce(c.relacl::text,'')||':'||c.relrowsecurity||c.relforcerowsecurity, '|' order by c.relname)) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','m','S','p'));
 fn0 := (select md5(string_agg(p.oid::regprocedure::text||':'||p.proowner::regrole::text||':'||coalesce(p.proacl::text,''), '|' order by p.oid::regprocedure::text)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public');
 pol0 := (select coalesce(md5(string_agg(schemaname||'.'||tablename||'.'||policyname||cmd||roles::text||coalesce(qual,'')||coalesce(with_check,'')||permissive, '|' order by schemaname, tablename, policyname)),'-') from pg_policies);
 npol0 := (select count(*) from pg_policies);
 car0 := (select coalesce(string_agg(membre_id||'/'||fiche_id||'/'||version||'/'||curseur_lecture||'/'||md5(lignes::text||engagements::text), ';' order by membre_id, fiche_id),'-') from public.carnet_joueur);
 cnt0 := (select (select count(*) from public.carnet_oublis)||'/'||(select count(*) from public.carnet_engagement_cles)||'/'||(select count(*) from public.carnet_signaux)||'/'||(select count(*) from public.carnet_journal)||'/'||(select count(*) from public.carnet_a_confirmer)||'/'||(select count(*) from public.nils_ordre_registre)||'/'||(select count(*) from public.nils_ordre_evenements)||'/'||(select count(*) from public.nils_tour_qualification)||'/'||(select count(*) from public.nils_orch_tours)||'/'||(select count(*) from public.nils_orch_etat));
 -- roles
 create role nils_lecture_proprietaire nologin nosuperuser nocreatedb nocreaterole noinherit nobypassrls;
 create role nils_lecture_appel nologin nosuperuser nocreatedb nocreaterole noinherit nobypassrls;
 create role nils_conducteur_lecture login nosuperuser nocreatedb nocreaterole noreplication nobypassrls inherit connection limit 2;
 alter role nils_conducteur_lecture set statement_timeout = '10s';
 alter role nils_conducteur_lecture set lock_timeout = '5s';
 alter role nils_conducteur_lecture set idle_in_transaction_session_timeout = '30s';
 -- droits de colonne du proprietaire de la fonction (lecture seule, colonnes strictement necessaires)
 grant select (membre_id, fiche_id, lignes, engagements, version, curseur_lecture, maj_le) on public.carnet_joueur to nils_lecture_proprietaire;
 grant select (session_id, membre_id, tour_en_cours, jeton_tour, bail_jusqua) on public.nils_orch_etat to nils_lecture_proprietaire;
 grant select (id, session_id, membre_id, fiche_id, statut, jeton, masque_memoire) on public.nils_orch_tours to nils_lecture_proprietaire;
 create policy carnet_joueur_lecture_conducteur on public.carnet_joueur for select to nils_lecture_proprietaire using (true);
 create policy nils_orch_etat_lecture_conducteur on public.nils_orch_etat for select to nils_lecture_proprietaire using (true);
 create policy nils_orch_tours_lecture_conducteur on public.nils_orch_tours for select to nils_lecture_proprietaire using (true);
 -- creation de la fonction par son proprietaire (attribution temporaire de SET et de CREATE, restituees ensuite)
 grant nils_lecture_proprietaire to postgres with admin false, inherit false, set true granted by postgres;
 grant create on schema public to nils_lecture_proprietaire;
 set local role nils_lecture_proprietaire;
 execute $sql$
create function public.carnet_lire_pour_tour(p_session text, p_tour_id bigint, p_jeton uuid)
 returns jsonb
 language plpgsql
 stable
 security definer
 set search_path to ''
as $f$
declare
 v_etat record;
 v_tour record;
 v_fiche text;
 v_compte jsonb;
 v_carnet jsonb;
begin
 if p_session is null or p_tour_id is null or p_jeton is null or length(p_session) > 100 then
  return jsonb_build_object('ok', false, 'motif', 'requete_invalide');
 end if;
 select e.membre_id, e.tour_en_cours, e.jeton_tour, e.bail_jusqua into v_etat from public.nils_orch_etat e where e.session_id = p_session;
 if not found or v_etat.membre_id is null or v_etat.tour_en_cours is distinct from p_tour_id or v_etat.jeton_tour is distinct from p_jeton or v_etat.bail_jusqua is null or v_etat.bail_jusqua < clock_timestamp() then
  return jsonb_build_object('ok', false, 'motif', 'identite_refusee');
 end if;
 select t.membre_id, t.fiche_id into v_tour from public.nils_orch_tours t where t.id = p_tour_id and t.session_id = p_session and t.jeton = p_jeton and t.statut = 'en_cours';
 if not found or v_tour.membre_id is distinct from v_etat.membre_id then
  return jsonb_build_object('ok', false, 'motif', 'identite_refusee');
 end if;
 v_fiche := v_tour.fiche_id;
 if v_fiche is not null and v_fiche <> '_compte' and v_fiche !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
  return jsonb_build_object('ok', false, 'motif', 'fiche_non_canonique');
 end if;
 select jsonb_build_object(
   'fiche_id', c.fiche_id, 'version', c.version, 'curseur_lecture', c.curseur_lecture, 'maj_le', c.maj_le,
   'tours_non_consolides', (select jsonb_build_object('nombre', count(*), 'dernier_id', max(t.id)) from public.nils_orch_tours t where t.membre_id = c.membre_id and t.fiche_id = c.fiche_id and t.statut = 'termine' and not t.masque_memoire and t.id > c.curseur_lecture),
   'nb_lignes', jsonb_array_length(c.lignes), 'nb_engagements', jsonb_array_length(c.engagements), 'taille_caracteres', length(c.lignes::text) + length(c.engagements::text),
   'lignes', (select coalesce(jsonb_agg(jsonb_build_object('cle', x.l->>'cle', 'texte', x.l->>'texte', 'type_ligne', x.l->>'type_ligne', 'secteur', x.l->>'secteur', 'rubrique', x.l->>'rubrique', 'le', x.l->>'le', 'source', x.l->>'source', 'source_ids', x.l->'source_ids') order by x.ord), '[]'::jsonb) from jsonb_array_elements(c.lignes) with ordinality as x(l, ord) ),
   'engagements', (select coalesce(jsonb_agg(jsonb_build_object('cle', y.e->>'cle', 'texte', y.e->>'texte', 'statut', y.e->>'statut', 'statut_le', y.e->>'statut_le', 'statut_tour', y.e->'statut_tour') order by y.ord), '[]'::jsonb) from jsonb_array_elements(c.engagements) with ordinality as y(e, ord) )
  ) into v_compte
  from public.carnet_joueur c where c.membre_id = v_etat.membre_id and c.fiche_id = '_compte';
 if v_fiche is not null and v_fiche <> '_compte' then
  select jsonb_build_object(
    'fiche_id', c.fiche_id, 'version', c.version, 'curseur_lecture', c.curseur_lecture, 'maj_le', c.maj_le,
    'tours_non_consolides', (select jsonb_build_object('nombre', count(*), 'dernier_id', max(t.id)) from public.nils_orch_tours t where t.membre_id = c.membre_id and t.fiche_id = c.fiche_id and t.statut = 'termine' and not t.masque_memoire and t.id > c.curseur_lecture),
    'nb_lignes', jsonb_array_length(c.lignes), 'nb_engagements', jsonb_array_length(c.engagements), 'taille_caracteres', length(c.lignes::text) + length(c.engagements::text),
    'lignes', (select coalesce(jsonb_agg(jsonb_build_object('cle', x.l->>'cle', 'texte', x.l->>'texte', 'type_ligne', x.l->>'type_ligne', 'secteur', x.l->>'secteur', 'rubrique', x.l->>'rubrique', 'le', x.l->>'le', 'source', x.l->>'source', 'source_ids', x.l->'source_ids') order by x.ord), '[]'::jsonb) from jsonb_array_elements(c.lignes) with ordinality as x(l, ord) ),
    'engagements', (select coalesce(jsonb_agg(jsonb_build_object('cle', y.e->>'cle', 'texte', y.e->>'texte', 'statut', y.e->>'statut', 'statut_le', y.e->>'statut_le', 'statut_tour', y.e->'statut_tour') order by y.ord), '[]'::jsonb) from jsonb_array_elements(c.engagements) with ordinality as y(e, ord) )
   ) into v_carnet
   from public.carnet_joueur c where c.membre_id = v_etat.membre_id and c.fiche_id = v_fiche;
 end if;
 return jsonb_build_object('ok', true, 'contrat', 'carnet_lire_v1', 'fiche_courante', v_fiche, 'compte', v_compte, 'fiche', v_carnet, 'lu_le', clock_timestamp());
end
$f$
 $sql$;
 revoke all on function public.carnet_lire_pour_tour(text,bigint,uuid) from public;
 grant execute on function public.carnet_lire_pour_tour(text,bigint,uuid) to nils_lecture_appel;
 comment on function public.carnet_lire_pour_tour(text,bigint,uuid) is 'E1 : lecture seule du carnet (compte + fiche du tour). Identite deduite du tour reserve (session, tour, jeton). Aucune ecriture.';
 reset role;
 revoke create on schema public from nils_lecture_proprietaire;
 revoke nils_lecture_proprietaire from postgres granted by postgres;
 grant nils_lecture_appel to nils_conducteur_lecture with admin false, inherit true, set false;
 -- controles
 if current_user <> 'postgres' then raise exception 'ECHEC : role courant non restitue'; end if;
 mem1 := (select coalesce(string_agg(roleid::regrole::text||':'||member::regrole::text||':'||grantor::regrole::text||':'||admin_option||inherit_option||set_option, ',' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text),'-') from pg_auth_members where roleid::regrole::text not in (c_prop,c_appel,c_login) and member::regrole::text not in (c_prop,c_appel,c_login));
 if mem0 is distinct from mem1 then raise exception 'ECHEC : appartenances preexistantes modifiees'; end if;
 if exists (select 1 from pg_auth_members where roleid = c_prop::regrole and member = 'postgres'::regrole and (set_option or inherit_option)) then raise exception 'ECHEC : SET ou INHERIT de postgres sur % non retire', c_prop; end if;
 if (select count(*) from pg_auth_members where member = c_login::regrole) <> 1 or not exists (select 1 from pg_auth_members where member = c_login::regrole and roleid = c_appel::regrole and inherit_option and not set_option and not admin_option) then raise exception 'ECHEC : appartenances du login'; end if;
 nsp1 := (select nspacl::text from pg_namespace where nspname='public');
 if nsp0 is distinct from nsp1 then raise exception 'ECHEC : droits du schema public non restitues'; end if;
 rol1 := (select string_agg(rolname||':'||rolcanlogin||rolsuper||rolbypassrls||rolinherit, ',' order by rolname) from pg_roles where rolname not in (c_prop,c_appel,c_login));
 if rol0 is distinct from rol1 then raise exception 'ECHEC : roles preexistants modifies'; end if;
 acl1 := (select md5(string_agg(c.relname||':'||pg_get_userbyid(c.relowner)||':'||coalesce(c.relacl::text,'')||':'||c.relrowsecurity||c.relforcerowsecurity, '|' order by c.relname)) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','m','S','p'));
 if acl0 is distinct from acl1 then raise exception 'ECHEC : ACL, proprietaires ou RLS des tables modifies'; end if;
 fn1 := (select md5(string_agg(p.oid::regprocedure::text||':'||p.proowner::regrole::text||':'||coalesce(p.proacl::text,''), '|' order by p.oid::regprocedure::text)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname <> 'carnet_lire_pour_tour');
 if fn0 is distinct from fn1 then raise exception 'ECHEC : ACL ou proprietaires des fonctions preexistantes modifies'; end if;
 npol1 := (select count(*) from pg_policies);
 if npol1 <> npol0 + 3 then raise exception 'ECHEC : nombre de policies % -> %', npol0, npol1; end if;
 pol1 := (select coalesce(md5(string_agg(schemaname||'.'||tablename||'.'||policyname||cmd||roles::text||coalesce(qual,'')||coalesce(with_check,'')||permissive, '|' order by schemaname, tablename, policyname)),'-') from pg_policies where policyname not in ('carnet_joueur_lecture_conducteur','nils_orch_etat_lecture_conducteur','nils_orch_tours_lecture_conducteur'));
 if pol0 is distinct from pol1 then raise exception 'ECHEC : une policy preexistante a change'; end if;
 car1 := (select coalesce(string_agg(membre_id||'/'||fiche_id||'/'||version||'/'||curseur_lecture||'/'||md5(lignes::text||engagements::text), ';' order by membre_id, fiche_id),'-') from public.carnet_joueur);
 if car0 is distinct from car1 then raise exception 'ECHEC : carnets modifies'; end if;
 cnt1 := (select (select count(*) from public.carnet_oublis)||'/'||(select count(*) from public.carnet_engagement_cles)||'/'||(select count(*) from public.carnet_signaux)||'/'||(select count(*) from public.carnet_journal)||'/'||(select count(*) from public.carnet_a_confirmer)||'/'||(select count(*) from public.nils_ordre_registre)||'/'||(select count(*) from public.nils_ordre_evenements)||'/'||(select count(*) from public.nils_tour_qualification)||'/'||(select count(*) from public.nils_orch_tours)||'/'||(select count(*) from public.nils_orch_etat));
 if cnt0 is distinct from cnt1 then raise exception 'ECHEC : comptages modifies'; end if;
 -- attributs et droits des nouveaux objets
 if (select count(*) from pg_roles where rolname in (c_prop,c_appel,c_login) and (rolsuper or rolcreaterole or rolcreatedb or rolbypassrls or rolreplication)) <> 0 then raise exception 'ECHEC : attribut privilegie'; end if;
 if (select rolcanlogin from pg_roles where rolname = c_prop) or (select rolcanlogin from pg_roles where rolname = c_appel) or not (select rolcanlogin from pg_roles where rolname = c_login) then raise exception 'ECHEC : attributs de connexion'; end if;
 select a.proacl::text into v_acl from pg_proc a where a.oid = 'public.carnet_lire_pour_tour(text,bigint,uuid)'::regprocedure;
 if v_acl is distinct from '{nils_lecture_proprietaire=X/nils_lecture_proprietaire,nils_lecture_appel=X/nils_lecture_proprietaire}' then raise exception 'ECHEC : ACL de la fonction : %', v_acl; end if;
 if not (select p.prosecdef and p.provolatile = 's' and exists (select 1 from unnest(p.proconfig) x where x like 'search_path=%' and x not like '%public%') and pg_get_userbyid(p.proowner) = c_prop from pg_proc p where p.oid = 'public.carnet_lire_pour_tour(text,bigint,uuid)'::regprocedure) then raise exception 'ECHEC : definition de la fonction (definer, stable, search_path, proprietaire)'; end if;
 select count(*) into v_n from pg_attribute a where a.attacl is not null and exists (select 1 from aclexplode(a.attacl) x where x.grantee = c_prop::regrole);
 if v_n <> 19 then raise exception 'ECHEC : % colonnes accordees au proprietaire (19 attendues)', v_n; end if;
 if pg_has_role(c_login, 'service_role', 'member') or pg_has_role(c_login, 'mnemo_lecture', 'member') or pg_has_role(c_login, 'mnemo_ecriture', 'member') or pg_has_role(c_login, 'mnemo_nuit_appel', 'member') or pg_has_role(c_login, 'nils_ordre_proprietaire', 'member') or pg_has_role(c_login, 'mnemo_carnet_proprietaire', 'member') or pg_has_role(c_login, 'nils_core_qualification', 'member') or pg_has_role(c_login, c_prop, 'member') then raise exception 'ECHEC : le login est membre d''un role technique ou du proprietaire'; end if;
 for t in select c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','m','p') and (c.relname like 'carnet\_%' or c.relname like 'nils\_%' or c.relname like 'mnemo\_%') loop
  if has_table_privilege(c_login, ('public.'||t)::regclass, 'SELECT') or has_any_column_privilege(c_login, ('public.'||t)::regclass, 'SELECT,INSERT,UPDATE,REFERENCES') or has_table_privilege(c_login, ('public.'||t)::regclass, 'INSERT,UPDATE,DELETE,TRUNCATE,TRIGGER') then raise exception 'ECHEC : le login a un droit sur la table %', t; end if;
 end loop;
 for t in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and (p.proname like 'carnet\_%' or p.proname like 'nils\_%' or p.proname like 'objectif\_%' or p.proname like 'engagement\_%') and p.proname <> 'carnet_lire_pour_tour' and not (p.proname = 'nils_normaliser' and p.pronargs = 1) and not (p.proname = 'objectif_cellule_controle' and p.pronargs = 0) loop
  if has_function_privilege(c_login, t::regprocedure, 'EXECUTE') then raise exception 'ECHEC : le login peut executer %', t; end if;
 end loop;
 if has_schema_privilege(c_login, 'public', 'CREATE') then raise exception 'ECHEC : CREATE sur le schema public'; end if;
 if v_test then raise exception 'TEST_ANNULE : roles, 3 policies, droits de colonne et fonction crees puis annules ; policies % -> % ; appartenances, schema, roles, ACL, carnets et comptages identiques', npol0, npol1; end if;
end $q$;
$inner$;
begin
  if encode(sha256(convert_to(s,'UTF8')),'hex') <> 'c7887fed45cf787b6da15a9a9fe487594a7fbd8def97cac2e673d58ae13e0f04' then
    raise exception 'STOP : empreinte du texte recu differente de celle du fichier valide';
  end if;
  execute s;
end
$outer$;
